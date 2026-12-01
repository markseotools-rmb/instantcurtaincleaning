# Design Colours & Tokens (`Settings` → `[COLOURS]`)

All CSS in `/assets/css/styles.css` and inline/SVG styling across every HTML page **must strictly use only these 11 hex values** from the Google Sheet `Settings` tab:

| Role | Colour Name | Hex | CSS Token | Where to Use (`Kahan use karna`) |
| :--- | :--- | :--- | :--- | :--- |
| Primary | Deep Navy | `#0F2A43` | `--color-primary` | Header, footer, headings (`h1..h4`), trust hero/CTA bands, navy text on Warm Amber buttons |
| Secondary | Fresh Teal (text/links) | `#0B7F8A` | `--color-secondary` | Text links, icons, hub tags/badges, eyebrow labels, step numbers |
| Secondary (decor) | Light Teal | `#12A5B3` | `--color-secondary-decor` | **Shapes and dividers ONLY — NEVER for text** (`sirf shapes aur dividers, text ke liye nahi`) |
| CTA | Warm Amber | `#F28C28` (hover `#E07B14`) | `--color-cta` / `--color-cta-hover` | Call Now, Book Online / Get Quote buttons **with `#0F2A43` Deep Navy text** (`navy text ke saath`) |
| Page background | Linen | `#F7F4EF` | `--color-bg` | Main page background, warm curtain-fabric tone (`main background, curtain fabric jaisa warm tone`) |
| Alt section | Soft Mist | `#EAF4F5` | `--color-alt` | Alternate sections, FAQ bands, process sections |
| Cards | White | `#FFFFFF` | `--color-card` | Service cards, suburb cards, feature cards, pricing block, form card |
| Body text | Ink | `#1B2733` | `--color-text` | Body paragraphs |
| Muted text | Slate | `#5B6B7A` | `--color-muted` | Captions, meta text, hints |
| Border | Mist Grey | `#D9E2E7` | `--color-border` | Card borders, form input borders, subtle dividers |

## Rules Enforced by `verify_sheet_compliance.py`

- **Zero off-palette hexes**: Do not introduce red (`#B42318`, `#FEF3F2`), off-cream (`#FFF7E6`), or external palette hexes in `/assets/css/styles.css` or HTML files. Use `#F7F4EF` / `#EAF4F5` with `#E07B14` / `#F28C28` border and `#0F2A43` text for banners and form error boxes.
- **No `#12A5B3` on text**: Only allowed inside SVG graphics, curtain-fold wave dividers, borders, and decorative dots/glows.
- **CTA buttons**: `.btn--cta`, `.mobile-sticky-bar__btn`, and `.floating-call` always pair `#F28C28` (`#E07B14` on hover) with `#0F2A43` navy text.
- **Typography**: `Fraunces` (display serif for headings `h1..h4` and `.brand__name`) + `Plus Jakarta Sans` (body sans).
- **Adjacent band contrast**: Alternate `.section` (`#F7F4EF`) and `.section--alt` (`#EAF4F5`), and keep SVG `.curtain-divider` wrapper `background-color` matched to the band above and `<path fill="...">` matched to the band below.
