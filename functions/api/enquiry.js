import { connect } from 'cloudflare:sockets';

const recipients = ['servicesofmark@gmail.com', 'rmbmaps2020@gmail.com'];
const address = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const types = new Set(['Sheer and voile', 'Lined', 'Blockout', 'Drapes and pleated', 'Eyelet and ring-top', 'Not sure']);
const bodyLimit = 32 * 1024;

function response(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

function mimeBase64(bytes) {
  const lines = [];
  for (let i = 0; i < bytes.length; i += 57) {
    lines.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 57))));
  }
  return lines.join('\r\n');
}

function message(from, replyTo, body) {
  const boundary = crypto.randomUUID();
  const headers = [
    `From: Instant Curtain Cleaning <${from}>`,
    `To: ${recipients.join(', ')}`,
    `Reply-To: ${replyTo}`,
    'Subject: Website curtain cleaning enquiry',
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${boundary}@${from.split('@')[1]}>`,
    'MIME-Version: 1.0',
  ];
  const text = ['Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', mimeBase64(new TextEncoder().encode(body))];
  return [...headers, ...text].join('\r\n');
}

async function relay(env, email) {
  const socket = connect({ hostname: 'smtp-relay.brevo.com', port: 465 }, { secureTransport: 'on' });
  const reader = socket.readable.getReader();
  const writer = socket.writable.getWriter();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let pending = '';

  async function expect(...allowed) {
    while (true) {
      const end = pending.indexOf('\r\n');
      if (end === -1) {
        const { done, value } = await reader.read();
        if (done || pending.length > 16384) throw new Error('SMTP response incomplete');
        pending += decoder.decode(value, { stream: true });
        continue;
      }
      const line = pending.slice(0, end);
      pending = pending.slice(end + 2);
      if (/^\d{3}-/.test(line)) continue;
      const code = /^([0-9]{3}) /.exec(line)?.[1];
      if (!allowed.includes(Number(code))) throw new Error('SMTP rejected the enquiry');
      return;
    }
  }

  async function command(line, ...allowed) {
    await writer.write(encoder.encode(`${line}\r\n`));
    await expect(...allowed);
  }

  let timer;
  try {
    await Promise.race([
      (async () => {
        await expect(220);
        await command('EHLO instantcurtaincleaning.com.au', 250);
        await command(`AUTH PLAIN ${btoa(`\0${env.SMTP_USERNAME}\0${env.SMTP_PASSWORD}`)}`, 235);
        await command(`MAIL FROM:<${env.SMTP_FROM}>`, 250);
        for (const recipient of recipients) await command(`RCPT TO:<${recipient}>`, 250, 251);
        await command('DATA', 354);
        await command(`${email}\r\n.`, 250);
      })(),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('SMTP timed out')), 15000); }),
    ]);
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
    writer.releaseLock();
    await socket.close().catch(() => {});
  }
}

export async function onRequestPost({ request, env }) {
  const origin = new URL(request.url).origin;
  if (request.headers.get('Origin') !== origin) return response(403);
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data;')) return response(415);

  // Bound the body before invoking the multipart parser, including chunked requests.
  let remaining = bodyLimit;
  const bounded = request.body?.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      remaining -= chunk.byteLength;
      if (remaining < 0) controller.error(new Error('Body too large'));
      else controller.enqueue(chunk);
    },
  }));
  let form;
  try {
    form = await new Response(bounded, { headers: { 'Content-Type': request.headers.get('Content-Type') } }).formData();
  } catch {
    return response(400);
  }

  const field = name => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  const name = field('name');
  const email = field('email');
  const phone = field('phone');
  const suburb = field('suburb');
  const postcode = field('postcode');
  const number = field('number_of_curtains');
  const type = field('curtain_type');
  const date = field('preferred_date');
  const notes = field('notes');

  if (field('website_url') || field('accept_terms') !== 'on' || !name || name.length > 120 ||
      email.length > 254 || !address.test(email) || !/^[+\d()\s-]{6,30}$/.test(phone) ||
      phone.replace(/\D/g, '').length < 6 || !suburb || suburb.length > 120 || !/^\d{4}$/.test(postcode) ||
      !/^\d{1,3}$/.test(number) || Number(number) < 1 || Number(number) > 200 || !types.has(type) ||
      (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) || notes.length > 4000) {
    return response(400);
  }

  if (!env.SMTP_USERNAME || !env.SMTP_PASSWORD || !address.test(env.SMTP_FROM || '')) return response(503);
  const body = [
    `Name: ${name}`, `Phone: ${phone}`, `Email: ${email}`, `Suburb: ${suburb} ${postcode}`,
    `Number of curtains: ${number}`, `Curtain type: ${type}`, `Preferred date: ${date || 'Not supplied'}`,
    'Booking terms accepted: Yes', '', 'Notes:', notes || 'Not supplied',
  ].join('\r\n');

  try {
    await relay(env, message(env.SMTP_FROM, email, body));
    if (request.headers.get('Accept')?.includes('text/html')) {
      return new Response(null, { status: 303, headers: { Location: '/thank-you/', 'Cache-Control': 'no-store' } });
    }
    return response(204);
  } catch {
    return response(502);
  }
}
