'use strict';
const $=id=>document.getElementById(id);
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const inr=n=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const usd=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:2});
const btn=(text,action,cls='',ic='')=>`<button type="button" class="${cls}" onclick="${action}">${ic?icon(ic):''}${text}</button>`;
const link=(label,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="out">${label}${icon('ExternalLink',14)}</a>`;
const sources={
  vtx:'https://vayanatradexchange.com/faq/',m1:'https://www.m1nxt.com/faqs/',exim:'https://www.eximfinserve.in/faq.htm',
  uae:'https://u.ae/en/information-and-services/business/important-digital-services/verify-business-licences',
  dgft:'https://www.dgft.gov.in/',gift:'https://ifsca.gov.in/'
};
const brand=`<a href="#home" class="brand" aria-label="TradePassport home"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="40" height="40" aria-hidden="true"><rect x="3" y="1" width="38" height="42" rx="9" fill="#254fce"/><g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="22" cy="19" r="11.6"/><ellipse cx="22" cy="19" rx="5.1" ry="11.6"/><path d="M10.4 19h23.2M14 35h16"/></g><path fill="#ffbd63" stroke="#254fce" stroke-width="1.5" stroke-linejoin="round" d="M5 28Q19 26 33 11l-5-1 12-5-3 13-2-4Q23 30 5 28Z"/></svg><span>TradePassport</span></a>`;
const langCopy={
  en:{code:'EN',label:'English',
    stepHint:['Compare records, AWB/BoL dispatch proof and verify buyer identity before approaching a financier.','Check published provider rules, ticket-size gaps and payment instrument fit.','Compare usable cash against your target, including packing credit and APR.','Control what leaves your desk with a consent-first enquiry summary.']
  },
  gu:{code:'ગુજ',label:'ગુજરાતી સહાય',
    stepHint:['ફાઇનાન્સ માટે અરજી કરતા પહેલા બિલ, PO, પેકિંગ લિસ્ટ, AWB અને ખરીદદારનું લાઇસન્સ ચકાસો.','Vayana ($10,000), M1NXT અને બેંકના નિયમો મુજબ તમારું બિલ ક્યાં પાસ થશે તે જુઓ.','ફી અને પેકિંગ ક્રેડિટ બાદ કર્યા પછી હાથમાં મળતી રોકડ અને વ્યાજ ખર્ચની સરખામણી કરો.','તમારી સંમતિ વિના ખરીદદારની વિગત શેર થતી નથી. તૈયાર ડ્રાફ્ટ ડાઉનલોડ કરો.']
  },
  hi:{code:'हिं',label:'हिन्दी सहायता',
    stepHint:['आवेदन से पहले इनवॉइस, PO, पैकिंग लिस्ट, AWB और खरीदार का लाइसेंस जाँचें।','देखें कि $10,000 न्यूनतम सीमा, बायर स्वीकृति और प्रोडक्ट फिट के आधार पर कौन-सा विकल्प सही है।','फीस और पैकिंग क्रेडिट कटने के बाद मिलने वाली नकदी और असली ब्याज लागत की तुलना करें।','खरीदार का नाम आपकी सहमति के बिना साझा नहीं होता। तैयार सारांश डाउनलोड करें।']
  }
};
let lang='en',lastFocused=null;
const tLang=(k)=>langCopy[lang]?.[k]||langCopy.en[k];
function setLang(code){lang=langCopy[code]?code:'en';render()}
function langPicker(){
  return `<div class="langpick" role="group" aria-label="Language guide">${['en','gu','hi'].map(c=>`<button type="button" class="langbtn ${lang===c?'on':''}" onclick="setLang('${c}')">${langCopy[c].code}</button>`).join('')}</div>`;
}
function glossary(){
  modal('Plain-language trade finance guide',`<p>Simple meanings in English, ગુજરાતી અને हिन्दी so small exporters do not need a specialist finance team.</p>
  <div class="glossary">
  <div><b>Export Factoring (એક્સપોર્ટ ફેક્ટરિંગ / एक्सपोर्ट फैक्टरिंग)</b><p>Selling an open-account invoice (30–120 days) to get ~70–90% cash now; the rest is paid after the buyer settles, minus fees and interest.</p></div>
  <div><b>Forfaiting (ફોરફેટિંગ / फ़ॉरफ़ेटिंग)</b><p>Without-recourse discounting of a transferable payment instrument (accepted Bill of Exchange, Promissory Note or LC). A plain commercial invoice alone usually needs factoring instead.</p></div>
  <div><b>Packing Credit Adjustment (પેકિંગ ક્રેડિટ / पैकिंग क्रेडिट कटौती)</b><p>Pre-shipment export loan (PCFC/EPC) already taken from your bank is recovered first from post-shipment proceeds before cash reaches your account.</p></div>
  <div><b>Prior Assignment / Double Financing (ડબલ ફાઇનાન્સિંગ જોખમ)</b><p>Never finance the same export invoice with two lenders. Confirm your bank has no existing charge or lien before applying on an ITFS platform.</p></div>
  </div>`);
}
function importerModal(prefillName=''){
  const activeBuyer=s?.docs?.[0]?.buyer||prefillName||'Creek Textile Trading LLC';
  const bc=s?.buyerChecks||{registry:false,nameMatch:false,activityMatch:false,history:'repeat'};
  modal('Verify overseas importer',`<p>Check whether a specific overseas buyer is registered, active and consistent with your documents—not just a generic country risk score.</p>
  <form id="impPopForm">
  <div class="formgrid"><label>Importer legal name<input type="text" id="impName" value="${e(activeBuyer)}" maxlength="120" required></label>
  <label>Destination market<select id="impCountry"><option>United Arab Emirates (UAE)</option><option>Saudi Arabia</option><option>United Kingdom</option><option>United States</option><option>European Union</option></select></label></div>
  <div class="summary">
  <label class="check"><input type="checkbox" id="impReg" ${bc.registry?'checked':''}>Licence active in official destination registry (e.g. UAE DED / MoE)</label>
  <label class="check"><input type="checkbox" id="impMatch" ${bc.nameMatch?'checked':''}>Exact legal name matches Commercial Invoice & Purchase Order</label>
  <label class="check"><input type="checkbox" id="impAct" ${bc.activityMatch?'checked':''}>Registered business activity matches your export goods</label>
  </div>
  <div id="impOutcome">${note('Evidence-based check · No fabricated score','TradePassport never invents a live credit rating. Confirming these 3 checks gives financiers verifiable identity readiness.')}</div>
  <div class="actions">${link('Open UAE Official Registry',sources.uae)}<button type="submit" class="dark">${s?.docs?.[0]?'Save to current bill':'Start bill check with buyer'}</button></div>
  </form>`,()=>{
    const updateBadge=()=>{
      const done=[$('impReg').checked,$('impMatch').checked,$('impAct').checked].filter(Boolean).length;
      $('impOutcome').innerHTML=done===3
        ?note('3 / 3 Importer identity checks confirmed','Ready for bank or IFSC enquiry review. Formal buyer credit underwriting rests with the financier.','green')
        :note(done+' / 3 checks completed','Complete the official registry and document-name checks before accepting extended credit terms.',done?'':'warn');
    };
    ['impReg','impMatch','impAct'].forEach(id=>$(id).addEventListener('change',updateBadge));
    updateBadge();
    $('impPopForm').onsubmit=ev=>{
      ev.preventDefault();
      const name=$('impName').value.trim();
      const checks={registry:$('impReg').checked,nameMatch:$('impMatch').checked,activityMatch:$('impAct').checked,history:bc.history||'unknown'};
      if(s?.docs?.[0]){
        s.buyerChecks=checks;
        s.buyer=checks.registry&&checks.nameMatch&&checks.activityMatch;
        invalidate();closeModal();workspace();showMessage('Importer verification updated.');
      }else{
        closeModal();
        switchBill(()=>{begin(false);s.buyerChecks=checks;s.buyer=checks.registry&&checks.nameMatch&&checks.activityMatch;s.prefillBuyer=name;editDoc(0);});
      }
    };
  });
}
let s,step=0,toastTimer;
function invalidate(){if(s){s.consent=false;s.report=false}}
document.querySelector('.skip').onclick=ev=>{
  ev.preventDefault();
  const main=$('main');
  main.tabIndex=-1;main.focus();main.scrollIntoView();
};
function showMessage(msg){clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4000)}
function modal(title,body,init){
  lastFocused=typeof HTMLElement!=='undefined'&&document.activeElement instanceof HTMLElement?document.activeElement:null;
  const d=$('dialog');d.innerHTML=`<div class="row modalHead"><h2 id="dialogTitle">${title}</h2>${btn('Close','closeModal()','small','X')}</div>${body}`;
  if(!d.open)d.showModal();d.scrollTop=0;if(init)init();
}
function closeModal(){
  const d=$('dialog');
  if(d.open)d.close();
  if(lastFocused&&lastFocused.isConnected)lastFocused.focus({preventScroll:true});
}
$('dialog').addEventListener('close',()=>{if(lastFocused&&lastFocused.isConnected)lastFocused.focus({preventScroll:true})});
$('dialog').addEventListener('click',ev=>{if(ev.target===$('dialog')&&!ev.target.getBoundingClientRect().toJSON)return; if(ev.target===$('dialog')){let r=ev.target.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closeModal()}});
const pair=(k,v,css='')=>`<div class="pair ${css}"><span>${k}</span><b>${v}</b></div>`;
const tag=(str,kind='')=>`<span class="tag ${kind}">${str}</span>`;
const note=(title,body,kind='')=>`<div class="notice ${kind}">${icon(kind==='warn'?'TriangleAlert':kind==='green'?'CircleCheck':'Info',19)}<div><b>${title}</b>${body?'<p>'+body+'</p>':''}</div></div>`;
