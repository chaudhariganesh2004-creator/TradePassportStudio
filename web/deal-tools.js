'use strict';

// Monetary inputs and results in this pre-order worksheet are USD.
const dealDefaults = {
  buyer:'', value:14000, cost:11000, target:10000, credit:0, minimum:10000,
  advance:80, rate:9, fee:100, depositA:0, daysA:60, depositB:20, daysB:45
};
let dealDraft = {...dealDefaults};

function modelDeal(order, side) {
  const round = n => Math.round((n + Number.EPSILON)*100)/100;
  const days = order['days'+side], deposit = order['deposit'+side];
  const upfront = round(order.value*deposit/100);
  const unpaid = round(order.value-upfront);
  const quote = Finance.quote({value:unpaid,fx:1,days,credit:order.credit,need:order.target},
    {pct:order.advance,rate:order.rate,fee:order.fee,basis:360});
  const financed = quote.advance>0 && quote.advance>=order.minimum;
  const charges = financed ? quote.cost : 0;
  const cash = round(upfront + (financed ? quote.cash : -order.credit));
  return {
    deposit, days, upfront, unpaid, financed, advance:quote.advance,
    minimumGap:round(Math.max(0,order.minimum-quote.advance)),
    cash, gap:round(cash-order.target), later:financed?quote.later:unpaid,
    charges, profit:round(order.value-order.cost-charges)
  };
}

function dealInput(key,title,min=0,max=100000000,increment=.01){
  return num(key,title,dealDraft[key],min,max,increment);
}
function dealScreen(){
  shell('simulator',`<main class="wrap desk tools" id="main">
    <div class="row toolTitle"><div><h1>Export deal <em>simulator</em></h1>
      <p>Compare two sets of buyer terms before you sign. Use USD for all amounts.</p></div>
      ${btn('Reset example','resetDeal()','light small','RotateCcw')}</div>
    <div class="dealLayout">
      <form class="panel dealInputs" id="dealForm" oninput="repriceDeal()" onsubmit="event.preventDefault()">
        <h2>Order details</h2>
        <label>Buyer name (optional)<input type="text" name="buyer" maxlength="100" value="${e(dealDraft.buyer)}" placeholder="Company or alias"></label>
        <div class="formgrid">
          ${dealInput('value','Order value',1)}${dealInput('cost','Total order cost')}
          ${dealInput('target','Cash needed by dispatch') }${dealInput('credit','Loan repayment at dispatch')}
        </div>
        <h3>Buyer terms</h3>
        <div class="termInputs"><span></span><b>Deposit (%)</b><b>Balance due (days)</b>
        ${['A','B'].map(id=>`<strong>${id}</strong>
          ${dealInput('deposit'+id,'Option '+id+' deposit %',0,100)}
          ${dealInput('days'+id,'Option '+id+' credit days',1,730,1)}`).join('')}</div>
        <h3>Financing assumptions</h3>
        <div class="formgrid">
          ${dealInput('advance','Advance (%)',70,100,1)}${dealInput('minimum','Minimum advance')}
          ${dealInput('rate','Annual interest (%)',0,100)}${dealInput('fee','Upfront fee')}
        </div>
        <p class="muted">Illustrative terms. Replace the minimum and costs with a provider’s written terms.</p>
      </form>
      <section id="dealResults" aria-live="polite">${dealResults()}</section>
    </div>
  </main>`);
}
function resetDeal(){
  dealDraft={...dealDefaults};
  dealScreen();
}
function repriceDeal(){
  const form=$('dealForm');
  const draft=Object.fromEntries(new FormData(form));
  for(const key of Object.keys(dealDefaults)){
    if(key!=='buyer')draft[key]=Number(draft[key]);
  }
  if(!form.checkValidity()){
    $('dealResults').innerHTML=note('Check the order inputs','Fill in the highlighted fields within the allowed ranges to compare terms.','warn');
    return;
  }
  dealDraft=draft;
  $('dealResults').innerHTML=dealResults();
}
function dealResults(){
  const order=dealDraft;
  const options=['A','B'].map(side=>modelDeal(order,side));
  const delta=Math.round((options[0].cash-options[1].cash)*100)/100;
  const limit=Math.floor((1-order.minimum/(order.value*order.advance/100))*10000)/100;
  const summary=delta===0?'Both options leave the same cash at dispatch':
    `Option ${delta>0?'A':'B'} could leave ${usd(Math.abs(delta))} more at dispatch`;
  let reason='Compare the financing cost, cash target and remaining exposure to the buyer.';
  if (order.minimum>0 && limit<100){
    reason=limit<0?'Even at zero deposit, this order falls below the assumed minimum advance.':
      `A deposit above about ${limit.toFixed(2)}% reduces the remaining advance below ${usd(order.minimum)} at the assumed rate. Confirm what the provider will finance.`;
  }
  const metrics=[
    ['Buyer deposit',x=>usd(x.upfront)],['Balance to collect',x=>usd(x.unpaid)],
    ['Potential advance',x=>usd(x.advance)],
    ['Minimum check',x=>!x.unpaid?'Paid in full':x.financed?'Met':!x.advance?'No advance':usd(x.minimumGap)+' below'],
    ['Cash by dispatch',x=>usd(x.cash)],['Cash target',x=>x.gap===0?'Met exactly':usd(Math.abs(x.gap))+(x.gap<0?' short':' surplus')],
    ['Later settlement',x=>usd(x.later)],['Financing cost',x=>usd(x.charges)],['Profit after financing',x=>usd(x.profit)]
  ];
  return `<div class="dealFinding"><span>Cash comparison</span><h2>${summary}</h2><p>${reason}</p></div>
    <div class="panel outcome"><table><thead><tr><th scope="col">Order breakdown</th>
    ${options.map((x,i)=>`<th scope="col">Option ${'AB'[i]}<small>${x.deposit}% · ${x.unpaid?x.days+' days':'prepaid'}</small></th>`).join('')}</tr></thead>
    <tbody>${metrics.map(([label,format],i)=>`<tr class="${i===4?'focusCash':''}"><th scope="row">${label}</th>
      ${options.map(x=>`<td class="${(i===5&&x.gap<0)||(i===3&&!x.financed&&x.unpaid)||(i===8&&x.profit<0)?'gapWarning':''}">${format(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <div class="planChoices">${options.map((x,i)=>`<button class="${i?'light':'dark'}" onclick="negotiateDeal('${'AB'[i]}')">Discuss ${'AB'[i]} ${icon('ArrowRight',16)}</button>`).join('')}</div>
    <details><summary>Calculation and assumptions</summary>
    <p>Potential advance = unpaid balance × advance rate. Below the assumed minimum, no funding or financing fees are counted. Otherwise the model assumes funding at dispatch. Neither result indicates approval.</p>
    <p>Cash includes the deposit plus funding, less upfront fees and loan repayments due at dispatch. Compare it with your cumulative cash target. Interest is charged on the advance for the stated days on a 360-day basis and deducted at settlement. Profit assumes full payment, with order costs entered separately from fees. Taxes, currency movements and late payments are excluded.</p></details></div>`;
}

const negotiationChecks=[
  ['identity','Legal identity confirmed','Please confirm your registered company name, country and registration number.'],
  ['references','Recent payment references checked','Could you share two recent supplier references for similar payment terms?'],
  ['disputes','Open disputes clarified','Please confirm whether any delivery or invoice disputes remain unresolved and how they will be settled.'],
  ['acceptance','Invoice acceptance process agreed','Who will accept our invoice, and how soon after delivery will you confirm it in writing?'],
  ['timing','Payment trigger agreed','Please confirm which event starts the payment period and the due date.']
];
let discussion=null;
function negotiateDeal(side){
  discussion={side, order:{...dealDraft}, checks:{}};
  navigate('negotiation');
}
function negotiateBill(){
  if(!s?.docs[0])return;
  const d=s.docs[0], checks=s.buyerChecks||{};
  discussion={
    buyer:d.buyer, ref:d.ref, value:d.value, days:d.days,
    issues:Finance.issues(s.docs), records:structuredClone(s.docs),
    checks:{identity:!!(checks.registry&&checks.nameMatch&&checks.activityMatch),acceptance:s.ack}
  };
  navigate('negotiation');
}
function currentDiscussion(){
  if(!discussion) discussion={side:'A',order:{...dealDraft},checks:{}};
  if(discussion.order && JSON.stringify(discussion.order)!==JSON.stringify(dealDraft)){
    discussion={side:discussion.side,order:{...dealDraft},checks:{}};
  }
  return discussion;
}
function applicableQuestions(d){
  if(!d.order || modelDeal(d.order,d.side).unpaid)return negotiationChecks;
  return negotiationChecks.filter(([key])=>['identity','disputes'].includes(key));
}
function negotiationQuestions(d){
  const gaps=applicableQuestions(d).filter(([key])=>!d.checks[key]).map(([, ,question])=>question);
  if(d.issues){
    for(const issue of d.issues){
      const show=v=>issue.k==='value'?usd(v):issue.k==='days'?v+' days':String(v);
      gaps.unshift(`The invoice lists ${Finance.labels[issue.k].toLowerCase()} as ${show(issue.expected)}, while the ${Finance.names[issue.i].toLowerCase()} says ${show(issue.actual)}. Could you confirm the agreed value and arrange a correction if needed?`);
    }
  }else{
    const proposal=modelDeal(d.order,d.side);
    if(!proposal.unpaid)return gaps;
    if(proposal.gap<0)gaps.push('Would you consider a different deposit, staged payments or a shorter payment period? We can review revised terms together.');
  }
  return gaps;
}
function discussionMessage(d){
  const buyer=d.order?d.order.buyer:d.buyer;
  const p=d.order?modelDeal(d.order,d.side):null;
  const context=p?`our proposed order of ${usd(d.order.value)}`:`invoice ${d.ref} for ${usd(d.value)}`;
  let terms;
  if(!p) terms=`The invoice currently states ${d.days}-day terms.`;
  else if(!p.unpaid) terms='We propose full payment before shipment.';
  else if(!p.deposit) terms=`We propose full payment on ${p.days}-day terms.`;
  else terms=`We propose a ${p.deposit}% deposit (${usd(p.upfront)}) and the remaining ${usd(p.unpaid)} on ${p.days}-day terms.`;
  const questions=negotiationQuestions(d);
  return [`Dear ${buyer.trim()||'purchasing team'},`,`Could you confirm the terms for ${context}? ${terms}`,
    questions.map((q,i)=>(i+1)+'. '+q).join('\n'),'Please confirm the agreed terms in writing so we can update the order file.','Kind regards,\nExport team'].filter(Boolean).join('\n\n');
}
function saveNegotiation(){
  download('TradePassport-Questions.txt',discussionMessage(currentDiscussion()));
}
function discussionDraft(){
  const d=currentDiscussion();
  const count=negotiationQuestions(d).length;
  return `<header class="letterHeader">
      <div class="row"><span class="tradeLabel">Buyer message</span>${tag(count===1?'1 question':count+' questions','blue')}</div>
      <h2>Confirming ${d.order?'order terms':'invoice '+e(d.ref)}</h2>
      <p>To &nbsp; <b>${e((d.order?.buyer??d.buyer).trim()||'Purchasing team')}</b></p>
    </header>
    <pre class="dealLetter">${e(discussionMessage(d))}</pre>
    <div class="actions">${btn('Copy message','copyNegotiation()','dark','ClipboardCheck')}
    ${btn('Download','saveNegotiation()','light','Download')}</div>`;
}
async function copyNegotiation(){
  try{await navigator.clipboard.writeText(discussionMessage(currentDiscussion()));showMessage('Message copied.')}
  catch{showMessage('Clipboard unavailable. Select the text or download it.')}
}
function negotiationScreen(){
  const d=currentDiscussion(), p=d.order?modelDeal(d.order,d.side):null;
  const stale=d.records&&JSON.stringify(d.records)!==JSON.stringify(s?.docs);
  const controls=applicableQuestions(d);
  const confirmed=controls.filter(([key])=>d.checks[key]).length;
  shell('negotiation',`<main class="wrap desk tools negotiationDesk" id="main">
    <div class="toolTitle"><h1>Buyer negotiation <em>copilot</em></h1>
      <p>Tick confirmed details to remove those questions from the draft.</p></div>
    <div class="dealLayout">
      <div><section class="panel termsReview">
        <header class="orderSummary">
          <div class="row"><div><div class="tradeLabel">${p?'Option '+d.side:'Invoice '+e(d.ref)}</div>
          <h2>${usd(p?d.order.value:d.value)}</h2></div>${toolArtwork('negotiation')}</div>
          <p>${e((d.order?d.order.buyer:d.buyer)||'Buyer name not entered')}</p>
          <div class="paymentFacts">
            <span>${p?'Deposit':'Discrepancies'}<b>${p?p.deposit+'%':d.issues.length}</b></span>
            <span>${p?'Balance':'Quantity'}<b>${p?usd(p.unpaid):e(d.records[0].qty)}</b></span>
            <span>Terms<b>${p&&!p.unpaid?'Prepaid':(p?p.days:d.days)+' days'}</b></span>
          </div>
        </header>
        ${p?(p.gap<0?note(usd(-p.gap)+' cash shortfall','Your costs stay out of the message. Review the terms before confirming.','warn'):''):
        note(stale?'Previous invoice snapshot':d.issues.length+' discrepancies',stale?'Select the current bill below to refresh the questions.':'Questions use your recorded fields and buyer checks.',stale||d.issues.length?'warn':'green')}
        <div class="row checkHead"><h3>Confirmed details</h3><b id="confirmedCount">${confirmed} of ${controls.length}</b></div>
        <progress id="confirmedProgress" aria-label="Confirmed details" value="${confirmed}" max="${controls.length}"></progress>
        ${controls.map(([key,title])=>`<label class="check"><input type="checkbox" ${d.checks[key]?'checked':''} onchange="confirmDetail('${key}',this.checked)">${title}</label>`).join('')}
        <p class="muted">These checks only change this draft.</p>
      </section>
      <div class="actions">${btn('Edit deal',"navigate('simulator')",'text','Calculator')}
        ${s?.docs[0]?btn('Use current bill','negotiateBill()','text','FileText'):''}</div></div>
      <div><section class="panel" id="discussionDraft">${discussionDraft()}</section>
      <div class="actions">${p&&p.unpaid?btn('Start invoice review','billFromDeal()','dark','FilePlus2'):''}
      ${!p&&s?.docs[0]?btn('Review shipment','go(0)','dark','Files'):''}
      ${btn('Trade passport',"navigate('passport')",'light','ShieldCheck')}</div></div>
    </div>
  </main>`);
}
function confirmDetail(key,checked){
  const d=currentDiscussion(),controls=applicableQuestions(d);
  d.checks[key]=checked;
  const count=controls.filter(([k])=>d.checks[k]).length;
  $('confirmedProgress').value=count;
  $('confirmedCount').textContent=count+' of '+controls.length;
  $('discussionDraft').innerHTML=discussionDraft();
}
function billFromDeal(){
  const {order,side}=discussion, plan=modelDeal(order,side);
  switchBill(()=>begin(false,{
    prefill:plan.unpaid, prefillBuyer:order.buyer.trim(), prefillDays:plan.days,
    percent:order.advance, openInvoiceEditor:true
  }));
}
