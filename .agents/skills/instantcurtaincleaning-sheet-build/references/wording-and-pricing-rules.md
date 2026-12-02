# Wording, Pricing, Form & Truth Rules

Derived verbatim from Google Sheet tabs `Wording Rules`, `Master Prompt` (sections 6–9), and `QA Checklist`.

## Brand Tokens (`Settings`)

- `[BRAND]`: `Instant Curtain Cleaning`
- `[DOMAIN]`: `instantcurtaincleaning.com.au`
- `[PHONE]`: `485934146`
- `[EMAIL]`: `info@instantcurtaincleaning.com.au`
- `[CRM]`: `servicesofmark@gmail.com, rmbmaps2020@gmail.com`

## Strict Avoid List (Zero Hits Outside Mandatory Pricing Note)

Never use any of these in headings, body copy, SEO titles, meta descriptions, alt text, or JSON-LD:

- `Experts / expertise / expert` → use `curtain cleaning team` or `our team`
- `Compliance / compliant / comply / complies / complying` → remove
- `Reliable / reliability / rely / relies` and `affordable` → remove; describe what happens instead
- `Regulations / regulation / regulatory / regulated` → remove
- `Trained / train / training / trains`, `'experts trained'` → use `technician`
- `Skilled / skill / skills / skilfully` → use `familiar with` only where true
- `Experience / experienced / experiences`, `'years of experience'`, `'for over 15 years'` → use `operating since [year]` only if verifiable
- `Guarantee / guaranteed / guarantees / guaranteeing`, `'100%'`, `redo` → never use
- `Warranty / warranties / warranted` → never use
- `Eco-friendly / eco-friendliness` → remove
- `Licensed / license / licence / licensing`, `'licensed and certified technicians'` → remove
- `Certified / certify / certification / certifies`, named certification bodies (`IICRC`, etc.) → use `technician` or `service provider`
- `Protocols / safety protocols / standards / standardised`, `'Australian standards'`, `'EPA standards'` → remove
- `Guidelines / guideline` → remove
- `Satisfaction / satisfactory / satisfy / satisfied`, `'100% satisfaction'`, `'quality, trust and customer satisfaction'` → remove
- Any Australian state/city + `standards` / `regulator` / `EPA` / `association` → remove
- `Qualified / qualify / qualification(s)` → use `service background` only if true
- `Reputation / reputed / reputable / repute` → remove
- `Specialist / specialise / specialised / specialising / speciality / specializing` → use `focused on`
- `Knowledgeable / knowledge / know / knowing` → use `able to assist with`
- `Established company / well-established / establish / establishment` → remove
- `Never fails / fail / failing / failure` → remove
- `Quality assurance / quality / assured / assures` → remove
- `Fully insured / insurance / insured / insurer / insures` → remove
- `Follows Australian laws / follow / followed / following / law / legal` → remove (exception: mandatory ACL pricing note below)
- `AEPMA compliance / member / membership / members` → remove
- Any named regulator, association, accreditation, credential, or `accredited` → remove
- `Well-known` → use `operating locally` only if true
- `Long-lasting results / lasts / lasting`, `permanently / permanent / completely / complete` → remove
- `Promise / promised / promises / promising` → remove
- `Exceptional / exceptionally`, `diligent / diligently`, `renowned` → remove
- `Trusted / trust / trustworthy`, `'quality and trust'` → remove (`chosen by customers` only with real CRM reviews)
- `Effective / effectively / effectiveness` → remove
- `Care` (as a marketing claim) → remove
- `Best / top / No.1 / leading / 'leading the industry'` → remove
- `Proven results`, `'Australian owned'`, `'family-owned business'`, `'founding year'` → remove
- `Minimum call-out fee` → never mention
- `'Satisfied-customer'` or `'redo if not satisfied'` → never use
- `'Professional'` is allowed only beside a factual statement.

## Mandatory Pricing Block (Character-for-Character)

The **only** pricing wording allowed on the site:

> **Curtain steam cleaning from $69 each\***
>
> \* Conditions apply. All prices, quotations, estimates, promotions, discounts, packages, and special offers are subject to Terms and Conditions and Australian Consumer Law (ACL) requirements. Prices and offers may be amended, varied, withdrawn, or cancelled prior to booking confirmation. By confirming a booking, the Customer acknowledges and accepts all applicable terms and conditions.

Rules:
- Every price, offer, discount, or quotation mention carries `*` and displays the mandatory ACL note on the same page.
- **Never** include prices in SEO titles, meta descriptions, or blog posts.
- **No** price ranges, per-service price tables, or minimum call-out fee statements.

## Booking Form Rules

- Required fields: Name, Phone, Email, Suburb (with autocomplete from `data/suburbs-search.json`), Postcode, Number of curtains, Curtain type (`Sheer and voile`, `Lined`, `Blockout`, `Drapes and pleated`, `Eyelet and ring-top`, `Not sure`), Preferred date, Notes, Optional photo upload.
- Required Terms checkbox **directly below the submit area**:
  - Label: `I accept the Terms and Conditions and the Booking Payment Cancellation Terms.`
  - Must link to `/terms-and-conditions/` and `/payment-condition/`.
  - Form cannot submit without the checkbox ticked; redirect to `/thank-you/`.

## Truth Rules (Draft vs Publish Gate)

- Never invent local landmarks, reviews, ratings, job counts, years in business, or staff names.
- Place unknown business details (`ABN`, legal entity name, confirmed drying windows, etc.) inside `[CONFIRM ...]` or `[SUPPLY ...]` / `[PLACEHOLDER ...]` tags while in `draft` (`noindex, nofollow`) mode.
- Every `[CONFIRM]`, `[SUPPLY]`, and `[PLACEHOLDER]` **blocks publishing** (`Status` must stay `draft` until resolved).

## Mandatory Footer Disclaimer (Verbatim Legal Notice)

Every page includes this exact legal disclaimer at the bottom of `<footer class="site-footer">` (exempted verbatim from the body-copy avoid-list scan alongside the ACL note):

> **Disclaimer:** All information provided by us and our associated trading names through website content, marketing materials, emails, or verbal communication is for general reference only. Services are arranged and coordinated by us, and delivery may vary based on availability and scope. No guarantees, warranties, or representations apply unless expressly stated and agreed with the customer invoice and confirmed in writing on site with contractor before starting the job.

## Supplied Legal Contract Wording (`/terms-and-conditions/` & `/payment-condition/`)

The Conditions of Contract block (clauses `1`–`12`, **Operator Recommendations**, **IMPORTANT**, and **A SPECIAL INSTRUCTION ABOUT YOUR MATERIAL**) inside `.prose-card` on `/terms-and-conditions/` and the 10-clause **Terms & Conditions – Booking, Payment, Cancellation & Call-Out Charges** document inside `.prose-card` on `/payment-condition/` are business-supplied legal texts replacing `[SUPPLY]` and are exempted from marketing avoid-list checks.
