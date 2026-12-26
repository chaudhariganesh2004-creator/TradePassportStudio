/* TradePassport. Pure functions, no client data sent anywhere. */
'use strict';
const Finance = (() => {
  const cents = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const names = ['Commercial invoice','Purchase order','Packing list','Shipping bill'];
  const fields = [
    ['buyer','value','qty','days'],['buyer','value','qty','days'],['buyer','qty'],['buyer','value']
  ];
  const labels = {buyer:'Buyer name',value:'Bill value (USD)',qty:'Quantity (same unit across records)',days:'Credit period (days)'};
  const instruments = {
    open_account:'Open account (invoice only)',
    bill_of_exchange:'Accepted bill of exchange / promissory note',
    lc:'Deferred-payment letter of credit',
    unknown:'Not decided yet (pre-export stage)'
  };
  const transportModes = {
    none:'Not uploaded yet',
    courier:'Courier AWB (DHL / FedEx / Aramex / Express)',
    air:'Airway Bill (AWB)',
    sea:'Bill of Lading (BoL)'
  };
  function example(){
    const buyer='Creek Pacific Trading LLC';
    return [
      {buyer,value:4000,qty:2000,days:90,ref:'ST-2048',file:'Invoice ST-2048'},
      {buyer,value:4000,qty:2000,days:60,file:'Order CT-116'},
      {buyer,qty:1900,file:'Packing list PL-39'},
      {buyer,value:4000,file:'Shipping bill SB-451'}
    ];
  }
  function extract(raw,i,opts={}){
    const t=raw.replace(/\r/g,'\n').replace(/[ \t]+/g,' ');
    const capture=rx=>(t.match(rx)?.[1]||'').trim();
    const number=rx=>Number(capture(rx).replaceAll(',',''))||'';
    const usdLabelled=number(/(?:grand total|invoice (?:amount|total|value)|total (?:invoice )?(?:value|amount)|fob value|amount due|order value|total)\s*(?:\(USD\))?\s*[:=-]?\s*(?:USD|US\$|\$)\s*([\d,.]+)/i);
    const anyTotal=number(/(?:grand total|invoice (?:amount|total|value)|total (?:invoice )?(?:value|amount)|fob value|amount due|order value|total)\s*(?:\(USD\))?\s*[:=-]?\s*(?:USD|US)?\s*\$?\s*([\d,.]+)/i);
    const standaloneUsd=number(/(?:USD|US\$)\s*([\d,.]+)(?:\s*(?:only|total))?/i);
    const mixedCurrency=/USD|US\$|\$/i.test(t)&&/INR|₹|EUR|AED/i.test(t);
    const obj={
      buyer:capture(/(?:^|\n)\s*(?:buyer(?: name)?|bill to|consignee(?: name)?|importer|customer)\s*[:=-]?\s*([^\n]{1,120})/i),
      value:opts.allowMixed?(usdLabelled||standaloneUsd||(!/INR|₹|EUR|AED/i.test(t)?anyTotal:'')):anyTotal,
      qty:number(/(?:quantity|total qty|qty)\s*(?:\((?:m|mtrs?|metres|meters|pcs|units)\))?\s*[:=-]?\s*([\d,.]+)/i),
      days:number(/(?:payment terms|terms|credit period|usance|net)\s*[:=-]?\s*(?:net\s*)?(\d+)\s*(?:days?)?/i),
      ref:capture(/(?:invoice (?:no\.?|number|ref)|inv\.?\s*no\.?|invoice #)\s*[:=-]?\s*([A-Za-z0-9_/-]+)/i)
    };
    if(!opts.allowMixed && (!/USD|US\$|\$/i.test(t)||/INR|₹|EUR|AED/i.test(t))) obj.value='';
    const out=Object.fromEntries([...fields[i],...(i===0?['ref']:[])].map(k=>[k,obj[k]]));
    if(opts.allowMixed) out._mixed=mixedCurrency;
    return out;
  }
  function issues(docs){
    const a=docs[0], results=[];
    if(!a) return results;
    for(let i=1;i<4;i++){
      if(!docs[i])continue;
      for(const k of fields[i]){
        const clean=v=>k==='buyer'?String(v).trim().toLowerCase().replace(/\s+/g,' '):Number(v);
        if(clean(a[k])!==clean(docs[i][k]))results.push({i,k,actual:docs[i][k],expected:a[k]});
      }
    }
    return results;
  }
  function quote(b,q){
    // Inputs are INR equivalents except USD face value, INR/USD, percentage rates and days.
    const face=cents(b.value*b.fx), advance=cents(face*q.pct/100), reserve=cents(face-advance);
    const interest=cents(advance*q.rate*b.days/q.basis/100);
    const cost=cents(interest+q.fee);
    const bank=cents(advance-q.fee), cash=cents(bank-b.credit), later=cents(reserve-interest);
    const gap=cents(cash-b.need);
    const apr=advance>0&&b.days>0?cents(cost/advance*(q.basis/b.days)*100):0;
    const subventionSaving=b.subvention&&b.days>0?cents(advance*2.75*b.days/q.basis/100):0;
    const costAfterSubvention=cents(Math.max(0,cost-subventionSaving));
    return { ...q,face,advance,interest,cost,reserve,bank,cash,later,gap,apr,subventionSaving,costAfterSubvention,meets:gap>=0 };
  }
  function pick(rows){
    const valid=rows.filter(x=>x.meets).sort((a,b)=>a.cost-b.cost||b.cash-a.cash);
    return valid[0]?.id??null;
  }
  function decisionSummary(rows){
    if(!rows.length)return {bestFitId:null,lowestCostId:null,highestCashId:null};
    const byCost=[...rows].sort((a,b)=>a.cost-b.cost||b.cash-a.cash);
    const byCash=[...rows].sort((a,b)=>b.cash-a.cash||a.cost-b.cost);
    return {bestFitId:pick(rows),lowestCostId:byCost[0]?.id??null,highestCashId:byCash[0]?.id??null};
  }
  const vtx=(face,advance)=>({financing:cents(face*advance/100),required:cents(Math.ceil(1000000/advance*100)/100),passes:cents(face*advance/100)>=10000});
  function recommendProduct({instrument='open_account',days=90}={}){
    if(instrument==='bill_of_exchange'){
      return {
        primary:'Forfaiting',
        fit:'Transferable instrument',
        reason:'Accepted bills of exchange or promissory notes can qualify for without-recourse forfaiting, transferring covered buyer default risk to the financier.',
        note:'Confirm bank avalisation or buyer credit support before pricing.'
      };
    }
    if(instrument==='lc'){
      return {
        primary:'LC discounting',
        fit:'Letter of credit',
        reason:'A deferred-payment letter of credit is generally priced through LC discounting rather than open-account factoring.',
        note:'Confirm issuing bank acceptability and strict document compliance.'
      };
    }
    if(instrument==='unknown'){
      return {
        primary:'Pre-export structuring',
        fit:'Before contract sign-off',
        reason:'Decide payment instrument before shipping: open-account terms route to export factoring; adding an accepted bill of exchange enables forfaiting enquiries.',
        note:'Price financing cost into your export quote before committing to '+days+'-day credit.'
      };
    }
    return {
      primary:'Export factoring',
      fit:'Open-account receivable',
      reason:'For an open-account invoice, explore export factoring or ask your bank about bill discounting.',
      note:'Pure forfaiting usually requires an accepted bill of exchange, promissory note or LC.'
    };
  }
  function evaluateRoutes({value=0,percent=80,monthlyShipments=1,ack=false,assigned='unknown',docsComplete=false,instrument='open_account',transportReady=false}={}){
    const single=vtx(value,percent);
    const shipments=Math.max(1,Number(monthlyShipments)||1);
    const monthlyValue=cents(value*shipments);
    const monthlyAdvance=cents(monthlyValue*percent/100);
    const minBills=value>0?Math.ceil(10000/Math.max(value*percent/100,0.01)):0;
    const priorBlocked=assigned==='yes';
    const vtxStatus=priorBlocked?'blocked':single.passes?'conditional':'blocked';
    return [
      {
        id:'vtx',
        name:'Vayana TradeXchange',
        status:vtxStatus,
        badge:priorBlocked?'Prior claim flagged':single.passes?'Amount test met':'Below $10,000 minimum',
        reason:priorBlocked
          ?'Existing financing claim must be cleared before any ITFS submission.'
          :single.passes
            ?`Financed amount (${single.financing.toLocaleString('en-US',{style:'currency',currency:'USD'})}) meets the published US$10,000 minimum.`
            :`Single invoice advance at ${percent}% is $${single.financing.toLocaleString('en-US')} — $${cents(10000-single.financing).toLocaleString('en-US')} below the US$10,000 minimum.`,
        action:priorBlocked
          ?'Ask your bank for a written no-lien / release confirmation.'
          :single.passes
            ?'Confirm buyer onboarding, transport document and underwriting terms.'
            :`Across ${shipments} monthly bill${shipments>1?'s':''} ($${monthlyValue.toLocaleString('en-US')}), ${percent}% equals $${monthlyAdvance.toLocaleString('en-US')}. Ask whether a recurring or whole-turnover arrangement (${minBills}+ eligible bills) is permitted, or use another route.`,
        source:'Published Vayana FAQ',
        checked:'Checked 2026'
      },
      {
        id:'m1',
        name:'M1NXT',
        status:priorBlocked?'blocked':'conditional',
        badge:priorBlocked?'Prior claim flagged':ack&&docsComplete&&transportReady?'Ready for enquiry':!ack?'Buyer acceptance pending':!transportReady?'Transport AWB/BoL needed':'Records incomplete',
        reason:priorBlocked
          ?'Existing financing claim prevents duplicate discounting.'
          :!ack
            ?'M1NXT bidding requires formal participant onboarding and buyer acceptance of the invoice.'
            :!transportReady
              ?'Confirm Bill of Lading / Airway Bill / Courier AWB reference before submitting for financier review.'
              :'Invoice size, buyer country and creditworthiness still require M1NXT financier review.',
        action:priorBlocked
          ?'Clear prior assignment with your existing bank first.'
          :!ack
            ?'Confirm with the buyer that they will accept/acknowledge the receivable on the platform.'
            :'Submit prepared package to confirm ticket acceptance and indicative bidding.',
        source:'Published M1NXT FAQ',
        checked:'Checked 2026'
      },
      {
        id:'exim',
        name:'India Exim Finserve',
        status:priorBlocked?'blocked':'conditional',
        badge:priorBlocked?'Prior claim flagged':shipments>=2?'Recurring fit to verify':'Track record review',
        reason:priorBlocked
          ?'Receivable cannot be assigned twice.'
          :shipments>=2
            ?`${shipments} monthly shipments support recurring open-account export factoring (~80% indicative range), subject to buyer limit and packing-credit adjustment.`
            :'Export factoring typically assesses recurring sales history to the buyer and existing bank limits.',
        action:priorBlocked
          ?'Resolve prior bank claim before applying.'
          :'Prepare 6–12 months of buyer payment history and confirm any packing credit liquidation.',
        source:'Published Exim Finserve FAQ',
        checked:'Checked 2026'
      },
      {
        id:'bank',
        name:'Your current AD bank',
        status:priorBlocked?'blocked':docsComplete&&transportReady?'ready':'conditional',
        badge:priorBlocked?'Existing claim flagged':docsComplete&&transportReady?'Baseline quote ready':docsComplete?'Add AWB / BoL ref':'Complete file first',
        reason:priorBlocked
          ?'Your bank already holds or may hold a charge on this receivable.'
          :instrument==='lc'
            ?'AD bank post-shipment bill / LC discounting is often the fastest baseline when an existing limit is open.'
            :'Even small tickets (<$10,000) can be quoted under an existing post-shipment export limit with clear packing-credit adjustment.',
        action:priorBlocked
          ?'Confirm whether the receivable is already financed under PCFC/EPC or available for fresh discounting.'
          :'Obtain a written post-shipment quote (interest, upfront fees, FX spread, recourse) to benchmark against GIFT City offers.',
        source:'AD Bank FEMA & Trade workflow',
        checked:'Standard practice'
      }
    ];
  }
  return {names,fields,labels,instruments,transportModes,example,extract,issues,quote,pick,decisionSummary,vtx,recommendProduct,evaluateRoutes};
})();
if(typeof module!=='undefined')module.exports=Finance;
