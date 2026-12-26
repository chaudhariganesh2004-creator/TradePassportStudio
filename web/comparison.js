function loadExampleTerms(){
 if(!syncTerms())return;
 s.offers=seed(true).offers;s.sampleTerms=true;s.chosen=null;invalidate();workspace();
 showMessage('Using fictional rates. Edit offers to replace them.')
}
function offers(){return s.offers.map(q=>Finance.quote({...s,...s.docs[0]},q))}
function selected(){const rows=offers();return rows.find(q=>q.id===(s.chosen??Finance.pick(rows)))}
function compare(){
 const a=s.docs[0],rows=offers(),summary=Finance.decisionSummary(rows),best=summary.bestFitId,ch=selected();
 const grossOrderProfit=s.orderCost>0?Math.round(a.value*s.fx-s.orderCost):0;
 return `<section class="panel factors"><div class="row"><h2>${usd(a.value)} · ${a.days} days</h2>${tag(s.sampleTerms?'Illustrative terms':'Manual quotes','blue')}</div>
 <form id="settings" class="settings4" onsubmit="settings(event)">${num('fx','INR per US dollar',s.fx,0.01,1000,'0.0001')}${num('need','Cash needed (₹)',s.need,0,1e12)}${num('credit','Packing credit to repay (₹)',s.credit,0,1e12)}${num('orderCost','Order production cost (₹)',s.orderCost||0,0,1e12)}<button class="dark">Recalculate</button></form>
 <p class="muted">Compare your existing bank quote against an alternative or GIFT IFSC quote. Assumes identical settlement dates, currency and recourse conditions.</p></section>
 ${rows.length?cashChart(rows):''}<div class="row sectionhead"><h2>Financing scenarios</h2><div class="row"><label class="check inlinecheck"><input type="checkbox" ${s.subvention?'checked':''} onchange="s.subvention=this.checked;invalidate();workspace()">Indicative 2.75% DGFT subvention</label>${btn('Edit offers','editOffers()','light small','SlidersHorizontal')}</div></div>
 ${rows.length?`<div class="offergrid">${rows.map(q=>{
   const badges=[];
   if(q.id===summary.bestFitId)badges.push(tag('Fits cash need · Lowest cost','good'));
   else badges.push(tag(q.meets?'Meets need':'Below cash need',q.meets?'blue':'amber'));
   if(q.id===summary.lowestCostId&&q.id!==summary.bestFitId)badges.push(tag('Cheapest total cost'));
   if(q.id===summary.highestCashId&&rows.length>1&&rows.some(other=>other.cash!==q.cash))badges.push(tag('Most cash today','blue'));
   const marginShare=grossOrderProfit>0?Math.round(q.cost/grossOrderProfit*1000)/10:null;
   return `<article class="panel offer ${ch?.id===q.id?'chosen':''}"><div class="row"><h2>${e(q.name)}</h2><div class="row">${badges.join('')}</div></div>
 <div class="cash">${inr(q.cash)}<span>Usable now</span></div>
 <p class="${q.meets?'positive':'negative'}">${inr(Math.abs(q.gap))} ${q.meets?'above target':'shortfall'}</p>
 ${pair('Gross advance · '+q.pct+'%',inr(q.advance))}${pair('Upfront fees',inr(q.fee))}${pair('Packing credit repayment',inr(s.credit))}${pair('Interest · '+q.rate+'% p.a.',inr(q.interest))}
 ${pair('Effective annual cost (APR)',q.apr+'%')}${pair('Balance after buyer pays',inr(q.later))}${pair('Total financing cost',inr(q.cost),'total')}
 ${s.subvention?pair('After conditional 2.75% subvention',inr(q.costAfterSubvention)+' (saves '+inr(q.subventionSaving)+')'):''}
 ${marginShare!==null?pair('Share of order gross margin ('+inr(grossOrderProfit)+')',marginShare+'%'):''}
 ${btn(ch?.id===q.id?'Selected for review':'Select for review','choose('+q.id+')',ch?.id===q.id?'dark':'light',ch?.id===q.id?'Check':'')}</article>`}).join('')}</div>
 ${best!==null?note('Why '+e(rows.find(q=>q.id===best).name)+' fits', 'Of the offers meeting your working-capital target ('+inr(s.need)+'), this one has the lowest total cost ('+inr(rows.find(q=>q.id===best).cost)+', '+rows.find(q=>q.id===best).apr+'% APR). Compare non-payment recourse and FX spread separately.','green'):note('No quote meets the cash need','You can still select one to review, adjust the cash target, or negotiate a higher advance.','warn')}`:
 `<div class="empty panel">${icon('Scale',35)}<h3>Compare banks and factors</h3><p>Enter two or more written quotations (for example, your current AD bank and a GIFT City factor) to compare usable cash and total cost.</p>${btn('Add quotes','editOffers()','dark')} ${btn('Try sample terms','loadExampleTerms()','light')}</div>`}
 <details class="method"><summary>How we calculate the amounts ${icon('Plus')}</summary><p>Advance = USD invoice × exchange rate × advance %. Usable now = advance − upfront fees − outstanding packing credit. Interest = advance × annual rate × days ÷ the chosen day basis. Effective APR = (fees + interest) ÷ advance × (basis ÷ days) × 100. Later settlement = invoice value − advance − interest, assuming full payment on time. Optional DGFT 2.75% subvention is an illustrative estimate only and requires verified HS code, Udyam and non-duplication compliance. Excludes GST on fees, FX conversion spread and late fees.</p></details>
 ${bar('Prepare application',!!rows.length&&!ch)}`
}
function syncTerms(){
 const form=$('settings');
 if(!form)return true;
 if(!form.reportValidity())return false;
 const data=new FormData(form);
 for(const k of ['fx','need','credit','orderCost']){
   const val=+(data.get(k)||0);if(val!==s[k]){s[k]=val;s.chosen=null;invalidate()}
 }
 return true
}
function settings(ev){ev.preventDefault();if(!syncTerms())return;s.chosen=null;invalidate();workspace();showMessage('Cash comparison updated')}
function choose(id){if(!syncTerms())return;s.chosen=id;invalidate();workspace()}

function quoteFields(index,quote={}){
  const label=quote.name || ['Existing bank','Alternative factor'][index] || '';
  return `<div class="terms">
    ${field('name'+index,'Bank or financial institution',label)}
    ${num('pct'+index,'Advance (%)',quote.pct,1,100)}
    ${num('rate'+index,'Annual interest (%)',quote.rate,0,100)}
    ${num('fee'+index,'Upfront fees (₹)',quote.fee,0,1e10)}
    <label>Days per year<select name="basis${index}"><option>360</option><option ${quote.basis===365?'selected':''}>365</option></select></label>
    <button type="button" class="text removeQuote">Remove quote</button>
  </div>`;
}
function editOffers(){
  if(!syncTerms())return;
  const initial=s.offers.length?s.offers:[{},{}];
  modal('Compare financing quotes',`<p>Use written terms for the same invoice and settlement date. Enter upfront fees and interest due at settlement.</p>
    <form id="terms"><div class="formgrid" id="quotes">${initial.map((q,i)=>quoteFields(i,q)).join('')}</div>
    <div class="actions"><button type="button" id="addQuote" class="light">Add institution</button><button class="dark">Save comparison</button></div></form>`,()=>{
    const quotes=$('quotes');
    let nextIndex=initial.length;
    function updateButtons(){
      $('addQuote').disabled=quotes.childElementCount>=20;
      for(const button of quotes.querySelectorAll('.removeQuote')){
        button.hidden=quotes.childElementCount<=2;
      }
    }
    updateButtons();
    $('addQuote').onclick=()=>{
      quotes.insertAdjacentHTML('beforeend',quoteFields(nextIndex++));
      updateButtons();
      quotes.lastElementChild.querySelector('input').focus();
    };
    quotes.onclick=event=>{
      if(event.target.matches('.removeQuote')&&quotes.childElementCount>2){
        event.target.closest('.terms').remove();
        updateButtons();
      }
    };
    $('terms').onsubmit=ev=>{
      ev.preventDefault();
      s.offers=Array.from(quotes.children,(group,id)=>{
        const [name,pct,rate,fee,basis]=group.querySelectorAll('input,select');
        return {id,name:name.value.trim(),pct:+pct.value,rate:+rate.value,fee:+fee.value,basis:+basis.value};
      });
      s.sampleTerms=false;
      s.chosen=null;
      invalidate();
      closeModal();
      workspace();
    };
  });
}
