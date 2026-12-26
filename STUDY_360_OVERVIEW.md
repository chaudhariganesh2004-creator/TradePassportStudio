# TradePassport product overview

## 1. Product decisions

| Decision | Reason | Interface |
| --- | --- | --- |
| Offer separate exporter and importer entry points | The starting information differs | Search by overseas company or by product |
| Show evidence behind creditworthiness | A legal name alone cannot establish payment behaviour | A fictional example shows references, financial indicators, dates and gaps. New names start a research request |
| Compare suppliers against a brief | Quality depends on intended use and required standards | Review samples, tests, quantities and lead times before requesting a quote |
| Connect order assistance with export finance | A shipment creates an invoice and working capital needs | Check documents, compare written offers and prepare an application |
| Give the exporter control of disclosure | Counterparty names may be commercially sensitive | Mask the buyer by default in outgoing drafts |

## 2. Service delivery

The exporter chooses a ₹499 report, ₹999 personal assistance for an order, or ₹5,999 for six months of buyer discovery and credit reports. The importer can request a quotation for a product-specific search. Drafts are local to the browser, while saved invoice cases use the local database.

Production delivery would require company data access, a maintained supplier directory, staff handling of sourcing and assistance requests, payments and financing-provider integrations. The prototype illustrates these decisions with sample records and manual quote entry.

## 3. Invoice workspace in `TradePassportStudio`

The local workspace uses Node.js, SQLite and browser PDF.js.

1. **Upgraded Financial & Eligibility Engine ([finance.js](web/finance.js), [cases.js](server/cases.js)):**
   - Added `Finance.recommendProduct()` (Factoring vs. Forfaiting vs. LC vs. Pre-export).
   - Added `Finance.evaluateRoutes()` covering Vayana (`$10k` minimum + recurring monthly math), M1NXT, India Exim Finserve, and Existing AD Bank.
   - Extended `Finance.quote()` with **Effective APR %**, **Order Gross Margin Share %**, and **conditional 2.75% DGFT subvention**.
   - Added `Finance.extract(raw, i, { allowMixed: true })` for Tally/GST `INR + USD` invoices with a manual-check warning.
   - Added validated `transport` (`courier`, `air`, `sea`, `none`) and `buyerChecks` persistence in SQLite.
2. **Upgraded Workspace & Visibility ([documents.js](web/documents.js), [eligibility.js](web/eligibility.js), [comparison.js](web/comparison.js), [application.js](web/application.js), [landing.js](web/landing.js), [ui.js](web/ui.js)):**
   - Added the **5th Transport Evidence (AWB / BoL)** check (`editTransport()`).
   - Added **WhatsApp-ready 1-bill audit** export (`copyAudit()`).
   - Added **EN | ગુજ | हिं** language switcher and **Plain-terms guide** modal (`glossary()`).
