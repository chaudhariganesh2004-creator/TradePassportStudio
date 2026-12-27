'use strict';

// All counterparties, payment histories and registrations are fictional.
const demoProfiles={
  exporter:{complete:true,name:'Anika Patel',email:'anika@example.com',position:'Export manager',company:'Vitrana Ceramics',city:'Morbi',country:'India',registration:'DEMO-EX-104',product:'Ceramic tiles'},
  importer:{complete:true,name:'Omar Malik',email:'omar@example.com',position:'Procurement lead',company:'Creek Pacific Trading LLC',city:'Dubai',country:'United Arab Emirates',registration:'DEMO-IM-218',product:'Ceramic tiles'}
};
const buyerDirectory=[
  {id:'creek',name:'Creek Pacific Trading LLC',city:'Dubai',country:'United Arab Emirates',aliases:'UAE GCC',product:'Ceramic tiles',ref:'DEMO-IM-218',since:2015,terms:60,actual:63,onTime:10,disputes:0,ratio:1.38,follow:'Ask the buyer to confirm who approves invoices and when the payment period starts.'},
  {id:'harbourline',name:'Harbourline Distribution Ltd',city:'Manchester',country:'United Kingdom',aliases:'UK England',product:'Textiles',ref:'08419204',since:2013,terms:45,actual:52,onTime:8,disputes:1,ratio:1.15,follow:'Request evidence that the disputed balance was settled and two recent supplier references.'},
  {id:'strand',name:'Strand Building Materials BV',city:'Rotterdam',country:'Netherlands',aliases:'EU Holland',product:'Ceramic tiles',ref:'DEMO-NL-122',since:2010,terms:30,actual:30,onTime:12,disputes:0,ratio:1.72,follow:'Confirm order size and obtain a current registry extract before agreeing to credit.'},
  {id:'cove',name:'Cove Grain Merchants Pte Ltd',city:'Singapore',country:'Singapore',aliases:'Singapore',product:'Basmati rice',ref:'DEMO-SG-351',since:2018,terms:30,actual:46,onTime:5,disputes:2,ratio:0.86,follow:'Clarify both disputed invoices. Discuss a deposit or bank-backed terms before shipment.'},
  {id:'meridian',name:'Meridian Flow Supplies Inc',city:'Toronto',country:'Canada',aliases:'Ontario',product:'Industrial pumps',ref:'DEMO-CA-732',since:2012,terms:45,actual:45,onTime:11,disputes:0,ratio:1.51,follow:'Confirm the payment schedule and acceptance process for equipment tests.'}
];
if(typeof module!=='undefined')module.exports={demoProfiles,buyerDirectory};
