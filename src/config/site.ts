export const SITE_CONFIG = {
  BRAND: 'Instant Curtain Cleaning',
  DOMAIN: 'https://instantcurtaincleaning.com.au',
  RAW_DOMAIN: 'instantcurtaincleaning.com.au',
  PHONE: '485934146',
  PHONE_HREF: 'tel:485934146',
  EMAIL: 'info@instantcurtaincleaning.com.au',
  ABN: '[CONFIRM]',
  AUTHOR: '[CONFIRM]',
  CRM: ['servicesofmark@gmail.com', 'rmbmaps2020@gmail.com'],
  CRM_ENDPOINT: '',
  GA4_ID: '',
  COLOURS: {
    primary: '#0F2A43',
    secondary: '#0B7F8A',
    secondaryDecor: '#12A5B3',
    cta: '#F28C28',
    ctaHover: '#E07B14',
    pageBg: '#F7F4EF',
    altSection: '#EAF4F5',
    cardBg: '#FFFFFF',
    bodyText: '#1B2733',
    mutedText: '#5B6B7A',
    border: '#D9E2E7',
  },
} as const;

export const PRICING_BLOCK = {
  HEADLINE: 'Curtain steam cleaning from $69 each*',
  WRITTEN_QUOTE: 'Onsite written quote before work starts*',
  MANDATORY_NOTE:
    '* Conditions apply. All prices, quotations, estimates, promotions, discounts, packages, and special offers are subject to Terms and Conditions and Australian Consumer Law (ACL) requirements. Prices and offers may be amended, varied, withdrawn, or cancelled prior to booking confirmation. By confirming a booking, the Customer acknowledges and accepts all applicable terms and conditions.',
} as const;

export const FORM_CHECKBOX_LABEL =
  'I accept the Terms and Conditions and the Booking Payment Cancellation Terms.';

export const CURTAIN_TYPE_CARDS = [
  {
    id: 'sheer-voile',
    title: 'Sheer and voile',
    summary:
      'Light, translucent fabrics assessed for tension, hem condition, and gentle steam extraction while hanging.',
    check: 'Hem stitching, sun-weakened fibres, and track glide tension.',
  },
  {
    id: 'lined',
    title: 'Lined curtains',
    summary:
      'Face fabric and backing lining inspected together so moisture levels stay controlled across both layers.',
    check: 'Lining attachment, seam stability, and condensation marks.',
  },
  {
    id: 'blockout',
    title: 'Blockout curtains',
    summary:
      'Coated and multi-pass blockout curtains checked closely on the reverse side before any steam work begins.',
    check: 'Acrylic or foam backing integrity, peeling, or heat cracks.',
  },
  {
    id: 'drapes-pleated',
    title: 'Drapes and pleated',
    summary:
      'Pinch-pleat, pencil-pleat, and S-fold drapes cleaned evenly down the vertical channels while suspended.',
    check: 'Pleat buckram stiffness, hook placement, and fabric weight.',
  },
  {
    id: 'eyelet-ring-top',
    title: 'Eyelet and ring-top',
    summary:
      'Metal or timber ring headings worked around gently so rings, rods, and upper folds stay aligned.',
    check: 'Eyelet ring finish, rod brackets, and heading fabric wear.',
  },
  {
    id: 'heavier-fabrics',
    title: 'Heavier fabrics',
    summary:
      'Velvet, thick linen blends, and interlined curtains are assessed on the day for suitability before quoting.',
    check: 'Pile direction, dye stability, and water-sensitivity limits.',
  },
] as const;

export const STATE_DIRECTORY = [
  { code: 'VIC', name: 'Victoria', url: '/curtain-cleaning/vic/' },
  { code: 'NSW', name: 'New South Wales', url: '/curtain-cleaning/nsw/' },
  { code: 'QLD', name: 'Queensland', url: '/curtain-cleaning/qld/' },
  { code: 'WA', name: 'Western Australia', url: '/curtain-cleaning/wa/' },
  { code: 'SA', name: 'South Australia', url: '/curtain-cleaning/sa/' },
  { code: 'ACT', name: 'Australian Capital Territory', url: '/curtain-cleaning/act/' },
] as const;
