'use strict';

// The guide uses local answers. Chat messages never enter a case or a network request.
const exportGuide = (() => {
  const references = {
    dgft: ['DGFT • Foreign Trade Policy, chapter 2', 'https://content.dgft.gov.in/Website/dgftprod/4f665d2f-20cc-4887-ae6a-5ec912bc0d44/FTP2023_Chapter02.pdf#page=4'],
    iec: ['DGFT portal', sources.dgft],
    trade: ['Trade Finance Guide', 'https://www.trade.gov/report/trade-finance-guide'],
    m1: ['M1 NXT • FAQs', sources.m1]
  };
  const actions = {
    buyer: ['Check an importer', () => chooseService(queries.exporters)],
    report: ['See a sample report', () => navigate('report')],
    discovery: ['Find new buyers', () => openDiscoveryIntake()],
    documents: ['Review documents', () => financeStep(0)],
    finance: ['Open finance tools', () => navigate('finance')],
    providers: ['Compare providers', () => navigate('providers')],
    requests: ['View my drafts', () => navigate('requests')],
    support: ['Get personal assistance', () => chooseService(queries.exporters,1)]
  };
  const answers = {
    welcome: {
      text:'What are you working on? Ask a question or choose a starting point.',
      next:['How do I check a foreign buyer?', 'Which export documents do I need?', 'How does factoring work?', 'How do I find new buyers?']
    },
    start: {
      text:'Start with the product, destination and buyer. Check the product’s export policy and registration requirements with DGFT. Confirm the price, currency, delivery responsibilities and payment date in writing before preparing the shipment.',
      source:'iec', next:['How do I get an IEC?', 'Which documents do I need?']
    },
    iec: {
      text:'An IEC is an Importer Exporter Code issued by DGFT. Most goods exporters need one, with specified exemptions. Use the IEC service on the DGFT portal. Have your business PAN, address and bank details ready. Verify the current requirements for your entity there.',
      source:'iec', next:['Which export documents do I need?']
    },
    payments: {
      text:'With an advance, you collect before shipment. With a letter of credit, a bank pays against compliant documents. With open account, the buyer receives credit after shipment. Compare payment risk, bank charges and your cash needs, and confirm the terms with your bank and buyer.',
      source:'trade', next:['What is open account?', 'How does a letter of credit work?']
    },
    buyer: {
      text:'Match the legal name, registration number and address against the official register in the buyer’s country. Check recent supplier references, actual payment dates and unresolved disputes. Registration alone cannot establish ability to pay. The portal can prepare a research request. It has no live company or credit records.',
      action:'report', next:['What if records are missing?', 'How do I request a report?']
    },
    missing: {
      text:'Keep the payment history marked unknown. Ask for two recent supplier references and confirm any dispute was settled. If the evidence remains thin, discuss a deposit, smaller first order or letter of credit with your buyer and bank.',
      source:'trade', next:['How does a letter of credit work?', 'What should I ask the buyer?']
    },
    ask: {
      text:'Try this message. “Could you confirm your registered company name, registration country and payment terms? Please share two recent supplier references and confirm who will accept the invoice after delivery.” Use an independently verified contact channel.',
      action:'support', next:['How do I check a foreign buyer?']
    },
    terms: {
      text:'On open account, you ship before the buyer pays. For net 60, agree which event starts those 60 days. Check whether you can fund production and wait for settlement, then review the buyer’s history. Discuss a deposit, credit insurance or a letter of credit if the exposure is too high.',
      source:'trade', next:['What if records are missing?', 'How does factoring work?']
    },
    late: {
      text:'First confirm the agreed due date, delivery evidence and invoice acceptance. Ask for the reason for delay and a written payment date. Record any dispute. If a bank, factor or insurer is involved, check its notification deadlines promptly and contact it before changing the terms.',
      action:'documents', next:['What if the invoice and PO differ?']
    },
    lc: {
      text:'Under a letter of credit, a bank undertakes to pay against documents that comply with the stated terms. Review the document list, expiry, shipment date and presentation deadlines with your bank before dispatch. Ask for an amendment if you cannot meet a condition.',
      source:'trade', next:['What is open account?', 'What if the invoice and PO differ?']
    },
    documents: {
      text:'For goods shipped from India, start with the commercial invoice and packing list, the relevant transport document and the customs export declaration, such as a shipping bill. Compare these with the purchase order. Product, destination and transport rules can require extra documents.',
      source:'dgft', action:'documents', next:['What if the invoice and PO differ?', 'What is an airway bill?']
    },
    mismatch: {
      text:'Check the signed order and any agreed amendments. If the PO says 60 days and the invoice says 90, confirm the intended term with the buyer in writing. Have the issuer correct the affected record, keep the original and recheck the file before submitting.',
      action:'documents', next:['Which export documents do I need?']
    },
    transport: {
      text:'An air waybill records a shipment by air. A bill of lading is commonly used for sea freight. Check the consignee, shipment reference, date and package count against the invoice and packing list. Ask the carrier to resolve any discrepancy.',
      source:'dgft', action:'documents'
    },
    discover: {
      text:'Choose a product or HS category and a target market, then describe your capacity and minimum order. The buyer discovery service lets you prepare a prospecting request. Screen each prospective buyer before you offer credit.',
      action:'discovery', next:['How do I check a buyer?']
    },
    service: {
      text:'Enter the buyer’s legal company name to review the report and assistance options and fees. Add their country and any registration details to prepare a draft. The local prototype saves your request on this device. There is no live order or charge.',
      action:'buyer', next:['What is in a buyer report?', 'How do I find new buyers?']
    },
    factoring: {
      text:'In factoring, you assign an unpaid invoice to a factor, who may advance part of its value and collect from the buyer. In bill discounting, a financier provides early cash against an eligible bill. Ask who bears non-payment risk, what is deducted upfront and when the balance is released.',
      source:'m1', action:'finance', next:['How much cash will I get?', 'Does my buyer have to accept?']
    },
    cash: {
      text:'Start with invoice value × advance percentage. Subtract upfront charges and any packing credit recovered today. For example, a $12,000 invoice at 80% gives a $9,600 advance. After $250 upfront and $2,000 credit repayment, $7,350 remains today. Compare interest and later settlement separately.',
      action:'finance', next:['What is packing credit?', 'How do I compare offers?']
    },
    packing: {
      text:'Packing credit is pre-shipment finance for an export order. Ask your bank for the outstanding balance and how much it will recover from the invoice advance. In the comparison, enter the amount deducted now so that your cash estimate reflects the repayment.',
      action:'finance', next:['How much cash will I get?']
    },
    compare: {
      text:'Request written quotes for the same invoice and dates. Compare the advance, fees, interest period, packing credit adjustment, later settlement and recourse. First check which quote covers the cash you need today. Then compare total cost on those offers.',
      action:'finance', next:['How much cash will I get?', 'How do I apply?']
    },
    acceptance: {
      text:'Requirements vary. M1 NXT says the importer accepts invoice trade terms digitally. Confirm who is authorised to do that and ask the provider what evidence is required. If acceptance is missing, keep it pending and ask your bank about alternatives.',
      source:'m1', action:'providers', next:['How do I apply?']
    },
    routes: {
      text:'GIFT City’s international trade financing platforms connect participants with financiers. Check the provider’s buyer onboarding, invoice minimum, currency and acceptance requirements. Ask for written terms and compare them with your existing bank’s offer. Approval and pricing come from the provider.',
      source:'m1', action:'providers', next:['Does my buyer have to accept?', 'How do I apply?']
    },
    apply: {
      text:'Start with the invoice and shipment records. Resolve discrepancies, confirm prior financing and buyer acceptance, then compare provider terms. In Application, review the details and export a draft. Submit through the provider’s official channel. The portal prepares the file locally.',
      action:'documents', next:['What documents do I need?', 'How do I compare offers?']
    },
    privacy: {
      text:'The chat stays in this tab until you clear it or reload. The portal processes uploaded records in your browser. Saving a case stores confirmed fields on this computer. Use redacted examples and keep personal identifiers and bank details out of chat.',
      next:['How do I apply?']
    },
    drafts: {
      text:'Buyer research and assistance drafts appear in My requests on this device. Saved invoice cases are in the workspace under Invoices. Live tracking and lender decisions are available from the relevant provider.',
      action:'requests'
    },
    policy: {
      text:'I cannot verify a live tariff, licence, exchange rate or country-specific rule here. Check the exact product code, destination and date against the relevant customs authority and DGFT. For financing or foreign exchange quotes, ask your bank for current written terms.',
      source:'iec', next:['Which documents do I need?']
    },
    other: {
      text:'I don’t have a reliable answer for that question in my offline guide. Try a shorter question about one of these topics.',
      next:['Getting started with exports', 'Check a buyer', 'Shipping documents', 'Compare finance offers']
    }
  };

  // Specific questions take precedence over broad terms such as "buyer" and "invoice".
  const matches = [
    ['privacy', /privacy|private|confidential|secure|stored|delete my data/],
    ['policy', /\b(tariffs?|tax|gst|duties|duty|fx rate|exchange rate|hs code|hsn|restricted|prohibited|live rate|refunds?|licen[cs]e required)\b/],
    ['drafts', /my requests|saved case|saved draft|track my|application status/],
    ['iec', /\biec\b|import(?:er)? export(?:er)? code/],
    ['late', /overdue|non.?payment|late payment|pay(?:ing|s)? late|delayed payment|payment delay|hasn.t paid|has not paid|doesn.t pay|does not pay|fails to pay|not paying|refuses to pay|won.t pay|not paid|defaulted/],
    ['mismatch', /mismatch|discrepanc|conflict|differ\b|different (?:dates|terms|amounts|quantities|names)|do not match|doesn.t match|wrong quantity|correct my/],
    ['mismatch', /(?:order|invoice|po).*(?:60.*90|90.*60)/],
    ['acceptance', /accept(?:ance|s|ed|ing)? (the |my |an )?(?:invoice|bill)|buyer.*(accept|refuse|confirm)|importer.*accept|acknowledg/],
    ['missing', /missing (records|data|history|evidence)|no (payment |credit |trade )?(history|records|references)|records.*missing|no data|unavailable/],
    ['ask', /what (should|can|do) i ask|message (the|my) buyer|email (the|my) buyer/],
    ['service', /\b(?:get|buy|order|request)\b.{0,40}report|cost.*buyer|charges for (?:a |the )?report/],
    ['discover', /(find|search|discover|locate|reach|get|attract).{0,35}(buyers?|customers?|importers?|prospects?|leads?)|buyer discovery|new customers|prospecting/],
    ['service', /request (a |an )?(credit |buyer )?report|personal assistance|pricing|price|plans?\b|cost of (a |the )?report|report cost|how much.*report|report fee|your services/],
    ['payments', /methods? of payment|payment (methods?|options?|modes?)|safe(st)? (way to get paid|payment)|cash in advance|advance payment/],
    ['transport', /air ?way ?bill|\bawb\b|bill of lading|transport proof/],
    ['lc', /\blc\b|letter[s]? of credit/],
    ['documents', /\b(documents?|docs?|paperwork|shipping bill|packing list|commercial invoice|checklist|upload|purchase order|po)\b/],
    ['cash', /cash (today|now|available)|net (cash|proceeds)|how much (cash|money)|how much.*(receive|get|advance)|usable cash|advance amount/],
    ['packing', /packing credit|\b(epc|pcfc)\b|pre.?shipment (credit|financ)/],
    ['compare', /compar|cheapest|better offer|best (bank|quote|offer)|interest rate|apr\b|fees|financing cost|quotes?/],
    ['apply', /apply|application|submit|prepare a draft/],
    ['routes', /\b(itfs|ifsc|gift city|vayana|m1 ?nxt|financiers?|providers?|eligib\w*)\b|minimum invoice/],
    ['factoring', /factor(?:s|ing)?\b|discounting|invoice financ|trade financ|working capital|finance my|receivables|recourse/],
    ['terms', /net ?\d+|\d+ ?days?|open account|offer credit|payment terms|extend credit|credit period|advance payment/],
    ['buyer', /buyer|importer|creditworth|credit report|legitim|verify|fraud|scam|customer|genuine|credit check|payment history/],
    ['start', /start|first export|first shipment|how (can|do) i export|export process|step by step|new to export|beginner/],
    ['welcome', /^(hi|hello|hey|help|thanks|thank you|namaste|what can you do)\b/]
  ];
  function answer(question, previous) {
    const text = question.toLowerCase().replace(/[’']/g,"'").replace(/[-_]/g,' ').trim();
    let topic = matches.find(([,pattern]) => pattern.test(text))?.[0];
    if (/^(tell me more|what next|next|yes|example)\b/.test(text) && answers[previous]?.next) {
      return answer(answers[previous].next[0]);
    }
    if (previous==='buyer' && !topic && /how much|cost|charges|request it/.test(text)) topic='service';
    if (previous==='factoring' && !topic && /how much/.test(text)) topic='cash';
    return {topic:topic || 'other', ...answers[topic || 'other']};
  }
  return {answer, references, actions};
})();

function exportHelpLauncher() {
  return `<button type="button" class="askExport" aria-label="Ask about exports" aria-haspopup="dialog" aria-controls="tradeChat" onclick="openExportHelp()">
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" fill="currentColor">
      <path d="M18 5v5" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="18" cy="4.5" r="2.6" fill="#ffca78"/>
      <path d="M12 9h12a8 8 0 0 1 8 8v5a8 8 0 0 1-8 8H14l-7 4 .8-5.2A8 8 0 0 1 4 22v-5a8 8 0 0 1 8-8Z"/>
      <path d="M12.5 16v2.5m11-2.5v2.5M14 23q4 3.5 8 0" fill="none" stroke="var(--primary-dark)" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
  </button>`;
}

function openExportHelp() {
  const chat=$('tradeChat');
  if (!chat.hasChildNodes()) {
    chat.innerHTML=`<header>
      <div><h2 id="tradeChatTitle">Export assistant</h2><small>Offline guide · English</small></div>
      <button type="button" id="chatClear">Clear</button>
      <button type="button" id="chatClose" aria-label="Close chat">${icon('X')}</button>
    </header>
    <div id="chatLog" role="log" aria-label="Conversation" aria-live="polite"></div>
    <form id="chatForm">
      <div><input id="chatQuestion" type="text" maxlength="400" placeholder="Ask an export question…" aria-label="Export question" autocomplete="off" required>
      <button type="submit" aria-label="Send question">${icon('Send',17)}</button></div>
      <small>Keep buyer names and bank details out of chat.</small>
    </form>`;
    const log=$('chatLog'), input=$('chatQuestion');
    let lastTopic;
    function showAnswer(question) {
      const reply=exportGuide.answer(question || 'hello',lastTopic);
      lastTopic=reply.topic;
      log.querySelector('.chatPrompts')?.remove();
      const turn=document.createElement('div');
      const source=exportGuide.references[reply.source];
      const action=exportGuide.actions[reply.action];
      turn.innerHTML=`${question ? '<p class="chatUser">'+e(question)+'</p>' : ''}
        <div class="chatReply"><p>${e(reply.text)}</p>
          ${source ? link(source[0],source[1]) : ''}
          ${action ? '<button class="chatTask" type="button">'+action[0]+icon('ArrowRight',15)+'</button>' : ''}
        </div>
        <div class="chatPrompts">${(reply.next||[]).map(prompt=>`<button type="button">${e(prompt)}</button>`).join('')}</div>`;
      if(action)turn.querySelector('.chatTask').onclick=()=>{
        chat.close();
        if(document.body.classList?.contains('sideOpen'))toggleSide();
        action[1]();
      };
      turn.querySelectorAll('.chatPrompts button').forEach(button=>{
        button.onclick=()=>showAnswer(button.textContent);
      });
      log.append(turn);
      log.scrollTop=log.scrollHeight;
      input.focus({preventScroll:true});
    }
    $('chatForm').onsubmit=event=>{
      event.preventDefault();
      const question=input.value.trim();
      input.value='';
      if(question)showAnswer(question);
    };
    $('chatClear').onclick=()=>{
      input.value='';
      log.replaceChildren();
      lastTopic=null;
      showAnswer('');
    };
    $('chatClose').onclick=()=>chat.close();
    showAnswer('');
  }
  chat.showModal();
  $('chatQuestion').focus({preventScroll:true});
}

window.addEventListener('hashchange',()=>{
  if ($('tradeChat')?.open) $('tradeChat').close();
});
