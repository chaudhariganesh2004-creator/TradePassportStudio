# Design System: TradePassport Maritime & Institutional Trade Desk

## 1. Visual Exploration & Direction Selection
Evaluated three distinct visual directions informed by peer research (**Stripe** product clarity, **Mercury** financial restraint, **Flexport** & **Maersk** maritime authority, **Linear** interaction precision, **Apple** material lighting, and **21st.dev** glossy controls & sliding segmented rails) and audited via **Taste Skill 2.6** (`style.mjs`, `button.mjs`, `look.mjs`) and **Google Stitch** (`projects/9673322920218870278` created via `stitch_StitchMCP`; note that Stitch screen-generation tools returned MCP auth/argument errors without the global CLI, so screen directions were evaluated locally with Taste Skill 2.6).

- **Direction A — Cinematic Maritime:** Deep ocean `#061B2D` canvas, unobstructed container-vessel photography, editorial Instrument Sans typography, tactile Container Orange `#C64E21` primary CTAs. *Strength:* Unmistakable trade identity and 5-second visual recognition.
- **Direction B — Institutional Fintech:** Calm Ice White `#FFFFFF` and Porcelain `#F4F7F9` surfaces, tabular financial comparisons, zero marketing clutter inside tables and reports. *Strength:* High readability and financial credibility for Indian MSMEs and banks.
- **Direction C — Contemporary Trade Terminal:** Glossy segmented role rails, precision search bezel, interactive 6-stage workflow transitions, consistent workspace chrome. *Strength:* Cohesive end-to-end product feel.

**Selected Direction:** Hybrid **Cinematic Maritime + Institutional Fintech Precision** (using Direction C's glossy interactive controls selectively on primary triggers).

## 2. Color Palette & Accessibility Tokens
All public pages and the operational workspace share one token set (`web/styles.css`):
- `--navy: #061B2D` (Midnight Navy — header, cinematic hero, finance calculator, workspace sidebar)
- `--ocean: #0A253C` / `--ocean-mid: #10324E` (Deep Ocean — dark surface gradients & active sidebar hover)
- `--ink: #132435` (Deep Ink — primary headings & body copy, >14:1 contrast on Ice White)
- `--slate: #4B5D70` (Ocean Slate — secondary body & metadata, >6.4:1 contrast on Porcelain)
- `--porcelain: #F4F7F9` (Porcelain — grouped editorial bands & workspace canvas)
- `--ice: #FFFFFF` (Ice White — report sheets, cards, data tables)
- `--mist: #DDE4EA` (Mist — crisp 1px structural dividers)
- `--orange: #C64E21` (Container Orange — sole commercial action accent; verified `4.65:1` contrast with `#FFFFFF` label via `taste-skill/scripts/button.mjs`)
- `--teal: #0E6B64` / `--teal-bg: #E5F5F2` (Harbor Teal — positive verification & status badges)
- `--amber: #8E4D0B` / `--amber-bg: #FFF3DF` (Caution status badges)

## 3. Typography System
- **Typeface:** Locally licensed variable **Instrument Sans** (`400–700`, `web/assets/instrument-sans/latin.woff2`), falling back to `Segoe UI Variable`, `Segoe UI`, `sans-serif`.
- **Hierarchy:** Responsive `clamp()` scales (`42–76px` hero display at `-0.05em` tracking and `1.04` leading; `28–42px` section headings; `16–19px` body at `1.58` leading and `62ch` max width).
- **Financial Rigor:** `font-variant-numeric: tabular-nums` enforced across all currency amounts, rates, APRs, and comparison tables.

## 4. Glossy Material & Motion System (21st.dev-Inspired, Native CSS/JS)
- **Creative Ratios:** Design variance `8/10`, Motion intensity `6/10`, Public density `4/10`, Workspace density `7/10`, Control glossiness `7/10`.
- **Selective Glossiness:** Applied strictly to primary Container Orange buttons (top specular rim `inset 0 1px 0 #ffffff5e`, single-pass hover reflection sweep, `1px` active press compression), the precision search bezel, sliding role selector rail, and service-selection modal. Calm flat surfaces remain on all financial tables and reports.
- **Motion Timings:** Button feedback `110ms`, hover `200ms`, role switching `320ms`, dialog entrance `260ms`, scroll reveals `520ms` using `cubic-bezier(0.22, 1, 0.36, 1)`. Zero infinite shimmer loops; full `@media (prefers-reduced-motion: reduce)` support.

## 5. Critical Pricing & Boundary Rules
- **Progressive Disclosure:** Zero exporter service prices (`₹499`, `₹999`, `₹5,999`) appear anywhere on public pages, nav, hero, About, Sample Report, or FAQ. Pricing appears **only** inside the contextual service chooser triggered after a valid importer search or explicit buyer-discovery/report intent.
- **Operating Boundaries:** Fictional sample records (`Harbourline Distribution Ltd`, Surat `ST-2048`, sample suppliers) are explicitly labeled. User-entered companies never receive fabricated financial figures.


## International sourcing

The importer starts with a product and destination. Use warm ivory, pine green and a serif headline to give the sourcing catalogue its own identity. Keep the shared logo, navigation and Instrument Sans for input labels. Show the three product examples with original illustrative photography, generated for this prototype. Sample profiles are fictional. The comparison lets a buyer set an order quantity, specify lead time and select inspection evidence for the brief.

## Button feedback

Primary buttons have a curved reflection and a thin inset highlight. A pointer moves the highlight, while a brief press and spring release confirm input. Touch and keyboard activation work without a pointer. Reduced motion turns off decorative movement. The interaction takes inspiration from the [21st Liquid Glass Button](https://21st.dev/%40pedro21062014/components/liquid-glass-button). The implementation uses local CSS and JavaScript.
