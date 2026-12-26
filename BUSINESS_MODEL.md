# TradePassport business model

## 1. Customers and services

TradePassport connects two customer journeys. Indian exporters research potential customers, assess overseas counterparties, prepare orders and compare post-shipment financing. International importers search for Indian suppliers by product and compare evidence against their purchasing requirements.

The portal is a local prototype. Company reports, supplier data and financing examples are illustrative. The following research notes describe earlier planning assumptions. Confirm provider rules, coverage and regulatory treatment before commercial use.

## 2. Research notes on export finance

1. **Documentation & Procedure Friction (Primary Pain Point):**
   - A DGFT trade finance study (500+ stakeholders) found **>85%** of surveyed exporters struggle with documentation, compliance, and fragmented information.
2. **The Small-Ticket Exclusion Gap:**
   - GIFT City ITFS platforms already serve SMEs (~90% of value in FY 2025–26, `$61M` across ~1,700 transactions), **but at an average transaction size of ~$35,882**.
   - Published minimums—such as Vayana TradeXchange's **US$10,000 minimum financed amount**—exclude standalone `$2,000–$8,000` MSME invoices (e.g., a `$4,000` bill at `80%` advance is only `$3,200`, `$6,800` short).
3. **Product Mismatch (Forfaiting vs. Export Factoring):**
   - Pure **forfaiting** requires transferable payment instruments (accepted Bills of Exchange, Promissory Notes, or LCs). Exporters who sell on **open account** (invoice-only) can explore **export factoring** or **AD bank post-shipment bill discounting**.
4. **Hidden Cash Shortfalls:**
   - Exporters often compare headline interest rates, ignoring upfront fees and **existing bank packing credit (PCFC/EPC)** that gets recovered first from post-shipment proceeds. A "cheaper" 80% advance can leave an immediate working-capital shortfall for the next order.

---

## 3. Competitive Positioning & Why We Are Different

We do **not** claim to be "India's first comparison platform." Established players already exist:
- **M1NXT & Vayana TradeXchange:** Regulated GIFT IFSC ITFS bidding/factoring marketplaces.
- **India Exim Finserve:** International factoring and receivables management.
- **trad (GIFT City):** Advertises country-level financing checks, factoring calculators, document checklists, and offer comparison.
- **LEXI:** AI-assisted export documentation.

### TradePassport's Differentiated USP: *Pre-Application Readiness & Gap Diagnosis*
| Capability | Existing Checklists / Platforms | TradePassport |
| :--- | :--- | :--- |
| **Document Check** | Manual tick-box checklists | **Cross-document reconciliation** (Invoice vs. PO vs. Packing List vs. Shipping Bill + 5th Transport AWB/BoL check) |
| **Buyer Check** | Country-level risk score or opaque internal review | **Evidence-based 3-point buyer identity checklist** (official registry active, legal name match, business activity match) — no fabricated credit scores |
| **Eligibility** | Generic "contact us" or single-platform rules | **Provider-specific gap diagnosis** showing exact `$10k` shortfall math, recurring monthly volume (`3–4+` bills), and product fit (Factoring vs. Forfaiting vs. LC vs. AD Bank) |
| **Cost Comparison** | Headline rate / net payout | **Working-capital-first comparison**: usable cash after PCFC/EPC recovery, effective APR %, order gross margin share, and conditional 2.75% DGFT subvention |
| **Accessibility** | English finance jargon | **English, ગુજરાતી (Gujarati), and हिन्दी (Hindi)** plain-language guidance + WhatsApp-ready 1-bill audit |

---

## 4. Service pricing

| Customer | Service | Price | Scope |
| --- | --- | --- | --- |
| Indian exporter | Counterparty credit report | ₹499 per company | Identity, payment behaviour, financial indicators and evidence gaps |
| Indian exporter | Personal assistance | ₹999 per order | Report, communication support, order closing and export documentation |
| Indian exporter | Buyer discovery | ₹5,999 for six months | Prospective buyers and creditworthiness reports over the term |
| International importer | Supplier sourcing | By quotation | Product specification, minimum order, quality evidence and delivery market |

The buyer discovery service needs an agreed research scope and report allowance before checkout. Supplier search fees depend on the brief. The invoice workspace models cash available after deductions and prepares a local application for the exporter to review.

## 5. Export finance workflow (`TradePassport Studio`)

1. **Step 1 — Verify Buyer & Documents:**
   - Upload/enter 4 core records (**Commercial Invoice, Purchase Order, Packing List, Shipping Bill**) + **5th Transport Evidence (Courier AWB / Airway Bill / BoL)**.
   - Auto-detect discrepancies (e.g., Invoice `90 days` vs. PO `60 days`; Invoice `2,000 m` vs. Packing List `1,900 m`).
   - Select payment instrument (`Open account`, `Bill of Exchange`, `LC`, or `Pre-export`) and monthly shipment frequency.
   - Complete the **3-point Buyer Identity Verification** (official registry check, legal name match, activity match).
2. **Step 2 — Diagnose Provider Eligibility & Gaps:**
   - Determine **Product Fit** (*Export Factoring* vs. *Forfaiting* vs. *LC Discounting* vs. *Pre-export Structuring*).
   - Evaluate 4 routes (**Vayana TradeXchange**, **M1NXT**, **India Exim Finserve**, **Existing AD Bank**) with exact shortfall math, prior-assignment (`PCFC/EPC`) double-financing guards, and buyer acknowledgement status.
   - Optional toggle for **conditional 2.75% DGFT Export Promotion Mission factoring subvention** (strictly illustrative; requires active IEC, Udyam, HS code, and non-duplication).
3. **Step 3 — Compare Usable Cash & Margin:**
   - Input FX rate, working-capital target (`₹`), packing credit to repay (`₹`), and order production cost (`₹`).
   - Compare 2 to 20 written quotes side-by-side (e.g., Existing Bank vs. Alternative/IFSC Factor) on **Usable Cash Today**, **Effective APR %**, **Order Gross Margin Share %**, and **Working-Capital Fit**.
4. **Step 4 — Application drafts and supporting records:**
   - Buyer legal name stays **masked until explicit opt-in consent**.
   - Export a **WhatsApp-ready 1-bill audit**, **Enquiry preview**, **Text summary**, or **Printable PDF**.

---

## 6. Intended operating boundaries

TradePassport operates strictly as an **exporter-facing technology and readiness layer** outside GIFT IFSC.

- **What TradePassport DOES:** Document cross-checking, buyer identity checklists, eligibility gap diagnosis, cost/APR comparison, and consent-first application packaging.
- **What TradePassport NEVER DOES:** Direct lending, purchasing receivables, holding/escrowing customer funds, running an independent financing auction, issuing credit ratings, or auto-broadcasting buyer/invoice data without consent.
- **Regulatory topics for review:**
  - **IFSCA (ITFS):** Leaves formal onboarding, bidding, and regulated operations to registered ITFS operators and IFSC institutions (avoiding the `$200,000` ITFS operator net-worth barrier).
  - **RBI (Digital Lending / Factoring):** Keeps exporter-paid SaaS/documentation fees separate from any lender-paid LSP/referral fees.
  - **FEMA (2026 Export/Import Regulations):** All export proceeds and discounting settlements flow strictly through Authorized Dealer (AD) banking channels.
  - **DPDP Act:** Explicit purpose-specific consent, local-first processing, and no unauthorized AI training on customer documents.
