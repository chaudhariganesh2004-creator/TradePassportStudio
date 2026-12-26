# TradePassport design

## Shared identity

Use the passport and globe mark in web/assets/tradepassport.svg. The public header, workspace and favicon embed the mark so they work with older local servers. The wordmark uses Instrument Sans. Use Georgia for the editorial headings on the home and sourcing pages and Instrument Sans with tabular figures for product screens.

## Colour

The public pages, service forms and workspace share the variables in web/styles.css. Pine green (#006555) identifies actions, links and selected controls. Use deep green (#073D36) for the workspace sidebar, dark ink (#112E2B) for headings, muted green (#506661) for descriptions and pale green (#E3F3ED) for supporting highlights. Keep white cards against the warm paper background. Reserve amber and red for warnings and errors.

## Homepage

Keep the three direct tool links beside the buyer search in the opening section. At narrow widths, place the tools before the sample report image. The whole sample card opens a fictional report. The three photos are local assets. The textile team image is an original generated illustration.

## Passport

Make both roles accessible from the passport page. Label self checks clearly. Only include details a user selects in each draft. The self check is descriptive and does not verify a business or make a credit decision.

## Pricing and examples
- **Progressive Disclosure:** Zero exporter service prices (`₹499`, `₹999`, `₹5,999`) appear anywhere on public pages, nav, hero, About, Sample Report, or FAQ. Pricing appears **only** inside the contextual service chooser triggered after a valid importer search or explicit buyer-discovery/report intent.
- **Operating Boundaries:** Fictional sample records (`Harbourline Distribution Ltd`, Surat `ST-2048`, sample suppliers) are explicitly labeled. User-entered companies never receive fabricated financial figures.


## International sourcing

The importer starts with a product and destination. Use warm ivory, pine green and a serif headline to match the homepage. Keep the shared logo, navigation and Instrument Sans for input labels. Show the three product examples with original illustrative photography, generated for this prototype. Sample profiles are fictional. The comparison lets a buyer set an order quantity, specify lead time and select inspection evidence for the brief.

## Button feedback

Primary buttons share the same green background. A pointer moves the highlight, while a brief press and spring release confirm input. Touch and keyboard activation work without a pointer. Reduced motion turns off decorative movement. The interaction takes inspiration from the [21st Liquid Glass Button](https://21st.dev/%40pedro21062014/components/liquid-glass-button). The implementation uses local CSS and JavaScript.
