# TradePassport Studio

A local Node.js and SQLite portal for Indian exporters and international importers.

## Launch on Windows

1. Extract all files from the ZIP. Keep the folders together.
2. Double-click **Install-GIFT.cmd** to copy the project into your Desktop folder under Project → GIFT Young Builder and launch it. Existing project files are never replaced. No administrator permission is requested.
3. For subsequent launches, double-click **Start.cmd** in the installed folder. You can also run Start.cmd directly from the extracted project if you prefer to leave the Desktop untouched.
4. Leave the terminal open. The launcher opens http://127.0.0.1:4388/ in your default browser. Press Ctrl+C in the terminal to stop the server.

Use Node.js 22.13 or later with built-in SQLite support. No npm install, keys, subscriptions or internet access are required. External reference links need a connection. Opening web/index.html directly cannot start the API.

## Evaluator walkthrough

Start with **Start.cmd** for the full local version. You can create a personal account using a test email and a unique password of at least ten characters. The two demo buttons need no password.

The company homepage, market map, sample buyer reports, supplier catalogue and finance information work without an account. Sign in for private work. A new personal account still requires personal and company details. Use fictional information in all demos. Anyone using the same browser profile can reopen them.

1. Choose **Try exporter demo** on the homepage. Anika at Vitrana Ceramics opens directly with saved reports, a repeat order review, a passport and a request draft. The local SQLite version also includes a sample invoice.
2. In the dashboard, search for **Ceramic tiles** or **UAE**. Choose **Creek Pacific Trading LLC**. The fictional record compares the agreed 60 days with an average payment of 63 days. Open the explanation for the illustrative risk level.
3. Open another buyer such as **Harbourline Distribution Ltd**. **Save report** adds a reference to your dashboard. **Download** saves a text summary. **Print / PDF** opens the browser print dialog. **Compare payment terms** uses the selected buyer and credit period in the simulator. The remaining figures are editable examples.
4. Use the account initial at the top right to sign out. Choose **Try importer demo** to open Omar's sourcing desk for Creek Pacific Trading LLC. Review his saved sourcing brief in **My requests**. Search for **Ceramic tiles** to compare suppliers including Vitrana Ceramics, then prepare a local sourcing brief.
5. Sign back into either demo to resume. Use the account initial to edit personal or company details. Changes to a private profile do not change the public sample directory.

Open **Market map** to compare up to three economies. Select a country on the map or in the full country list. Switch between OECD export-credit classifications and World Bank GDP growth. Choose **Save market** while signed in to track it in this browser. Country data is a dated snapshot, separate from all fictional buyer signals. See THIRD-PARTY.txt for sources. There is no Coface connection or live monitoring.

For a browser-only demo, open web/index.html or use the static site. Only the two demo roles are available there. Browser storage must be enabled. Personal registration, server sessions and SQLite invoice saving require the local server.

## Review a repeat order

On the exporter dashboard choose **Review an order** and **Try the example**, or open **Creek Pacific Trading LLC** and choose **Review this order**. Change the proposed deposit from $2,800 to $3,000 to see buyer exposure fall to $15,000. With an assumed 80% advance on the unpaid balance, potential financing is still $1,200 below the $10,000 example minimum. Confirm written terms with each provider.

Use **New review** for a redacted order without sample financial data. A missing limit stays unknown. Save a dated snapshot for follow-up. These records use SQLite by account in the local version and browser storage in the static preview. Each snapshot is independent. The next-check date flags it in the dashboard without sending reminders. Delete old snapshots only when you no longer need them. The private review includes internal figures. The buyer and financier drafts omit your internal credit ceiling. Always review a draft before sharing it.

## Design files

See [the editable Figma screens](https://www.figma.com/design/dFqQXoDrBti7fqIRGpm5ww/TradePassport?node-id=1-2) for the original design study, mobile view and exporter service dialog. The new importer catalogue is in web/sourcing.js and web/sourcing.css. The full working pages are in web/. See DESIGN.md for the colour, type, layout and motion decisions.

## Using the portal

- **Home** links directly to the export deal simulator, buyer negotiation copilot and reusable trade passport. Choose **For importers** for the product catalogue.
- **For exporters** searches five fictional companies. A matching legal name opens its creditworthiness summary without a pricing step. Other searches show matches or offer a research request draft. No live credit lookup runs.
- **For importers** opens a dedicated sourcing catalogue. Choose a sample product or enter a product and optional destination. Filter examples by order quantity and maximum lead time. Select quality checks to include in a local sourcing brief. Other products open a custom brief.
- **Trade finance** includes a gross advance estimator, a provider directory and an invoice workspace. Add a USD invoice, compare shipment fields, check provider requirements, then compare two to twenty written quotes. Select a quote to review and prepare an application draft.
- **My requests** lists service requests and application drafts in this browser. You can review, download or delete each draft. No payment or application is transmitted.
- **Invoices** holds saved invoice cases. Use New bill and Add invoice to try the sample PDF. Upload labelled text PDFs or TXT up to 5 MB. Extraction covers the first three PDF pages. Enter scanned or complex records manually. Use consistent units and review the extracted values.

## Compare financing routes

Open **My dashboard** and choose **Compare financing**. Change the payment period on the $4,000 sample invoice to see how interest affects the final payment. The comparison uses fictional terms for bank discounting and export factoring. Changing the period leaves the working invoice unchanged.

Select **Apply for trade finance** below the comparison. Enter a new invoice, review the current bill if available, or choose a sample scenario and an enquiry destination. Review the figures, then choose **Prepare application** to complete the local draft. Saved drafts appear in **My requests**. Nothing is sent to a provider.

The round chat button is available throughout the portal. The conversation stays in the current tab as you navigate and resets on reload.

## Try an export deal from Home or My workspace

1. Open **Deal simulator**. The editable example compares a $14,000 order with and without a deposit. Under the example terms, a 20% deposit reduces the potential advance to $8,960, below the assumed $10,000 minimum. Change the minimum to see how the cash comparison changes.
2. Choose **Discuss B**. The negotiation tool turns outstanding checks into questions. Check a completed item to remove its question. Review the message before copying or downloading it. **Start invoice review** carries the proposed unpaid balance and payment period into an editable form. Confirm them against the actual invoice.
3. Open **Trade passport** to save a self-reviewed exporter profile. For a user-entered bill, complete the document, transport, buyer, acknowledgement and prior financing checks to unlock reuse of the shipment summary. Select profile and shipment details separately on each application.

The simulator and negotiation worksheet reset on reload. Both passport profiles and saved drafts stay in this browser. Removing the profile leaves earlier drafts intact. Delete those separately in **My requests**. Use fictional or redacted examples.

## Create and reuse a trade passport

Choose **Reusable trade passport** on Home, select Exporter or Importer, then **Create passport**. Use sample details. The app compares the two entered legal names after normalising case, whitespace and Unicode. You confirm the record yourself. No registry, identity service or credit bureau is connected.

One ID per role is stored in the current browser and origin. Updating a profile keeps the same ID, country and registration. Removing it or clearing browser storage loses that ID. A previous exporter profile can still be used for financing and receives an ID when updated.

The optional credit self check counts payments due less those late or overdue over 12 months. It divides available cash by payments due in the next 30 days. Missing inputs or a zero denominator leave that measure unassessed. These descriptive checks do not predict default or decide access.

Each service draft has its own opt in. Buyer services use the exporter ID, sourcing briefs use the importer ID and financing drafts can include exporter registration and separately selected shipment evidence. Financial self check inputs stay out of drafts.

## Scope and privacy

The local prototype stores accounts, company profiles, saved report references and saved invoice cases in data/tradepassport.sqlite. Passwords are salted and hashed with scrypt. Local sessions last up to eight hours. Demo roles are stored separately and reopened through a browser cookie. Anyone using that browser can reopen the demos. Clearing the cookie removes access to those particular demo records.

Saved markets, trade passport self-checks and service drafts use account-specific browser storage on the current origin. They do not follow you to another browser. Pre-login invoice cases and browser entries are preserved but are not assigned to a new account. Original documents stay in browser memory. The database and browser storage are not encrypted by the application. Use fictional or redacted information. No application is sent to a lender. No database is included in the release.

The prototype has no live banking connections, independent buyer verification, automated underwriting, sanction checks or external submissions. All example companies and quotes are fictional. The comparison models factoring advances and is separate from provider screening. A provider must confirm product fit, amounts, recourse and final terms.

## Interface

Hover over the workspace navigation or focus a link with Tab to expand it. On a phone, use Menu and close with the X or Escape. The home page preview compares the simulator’s two default payment plans without changing your current inputs.

## Development

Run commands from the project root.

- npm start launches the local service at http://127.0.0.1:4387/
- npm run dev restarts Node on server changes. Reload the browser to see web changes.
- npm test runs the Node tests for finance, case validation, API, persistence and installer behavior.
- npm run build checks the portal scripts and assembles the app under dist.

The Windows launcher uses 4388 so a development instance on 4387 can remain open independently. If a port is busy, stop the other server or set TP_PORT to a free local port.

The server folder contains the HTTP app and database layer. The web folder contains browser components, financial formulas, PDF.js, the icon library, imagery and examples. The scripts folder contains the installer and build tools. See THIRD-PARTY.txt for licence details.

Reference links are available in Financing routes. Check current requirements directly with Vayana TradeXchange, M1NXT, India Exim Finserve and the relevant bank. No affiliation is implied.
