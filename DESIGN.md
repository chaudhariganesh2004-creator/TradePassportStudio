# TradePassport design

## Shared identity

Use the passport and globe mark in web/assets/tradepassport.svg. The public header, workspace and favicon embed the mark so they work with older local servers. The wordmark uses Instrument Sans. Use Georgia for the editorial headings on the home and sourcing pages and Instrument Sans with tabular figures for product screens.

## Colour

The public pages, service forms and workspace share variables in web/styles.css. Use cobalt (#254FCE) for primary actions and navy (#102448) for the workspace sidebar and dark backgrounds. Light blue, peach and mint distinguish simulation, negotiation and passport tools. Amber and red indicate warnings and errors.

## Homepage and workspace

Keep the three direct tool links beside the buyer search in the opening section. Narrow phone screens show the tools before the sample report image. The entire sample card opens the fictional report. The sunset harbour, finance desk and warehouse scenes are original generated illustrations stored locally.

The sidebar opens from 60 to 300 pixels on desktop hover or keyboard focus. Below 768 pixels it uses an overlay with a Close button and Escape support.

Buttons and tool cards have a soft highlight that follows the pointer. Keep hover movement under 3 pixels and disable motion for people who prefer reduced motion. The round chatbot button opens the export assistant.

## Passport

Make both roles accessible from the passport page. Label self checks clearly. Only include details a user selects in each draft. The self check is descriptive and does not verify a business or make a credit decision.

## Pricing and examples
- **Progressive Disclosure:** Zero exporter service prices (`₹499`, `₹999`, `₹5,999`) appear anywhere on public pages, nav, hero, About, Sample Report, or FAQ. Pricing appears **only** inside the contextual service chooser triggered after a valid importer search or explicit buyer-discovery/report intent.
- **Operating Boundaries:** Fictional sample records (`Harbourline Distribution Ltd`, Surat `ST-2048`, sample suppliers) are explicitly labeled. User-entered companies never receive fabricated financial figures.


## International sourcing

The importer starts with a product and destination. Use cobalt blue, navy and a serif headline to match the homepage. Keep the shared logo, navigation and Instrument Sans for input labels. Show the three product examples with original illustrative photography, generated for this prototype. Sample profiles are fictional. The comparison lets a buyer set an order quantity, specify lead time and select inspection evidence for the brief.

## Button feedback

Primary buttons share the same cobalt background. A pointer moves the highlight, while a brief press and spring release confirm input. Touch and keyboard activation work without a pointer. Reduced motion turns off decorative movement. The interaction takes inspiration from the [21st Liquid Glass Button](https://21st.dev/%40pedro21062014/components/liquid-glass-button). The implementation uses local CSS and JavaScript.
