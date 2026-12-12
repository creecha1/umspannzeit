const {chromium,devices}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--lang=de-DE']});const ctx=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin',geolocation:{latitude:54.32,longitude:10.13},permissions:['geolocation','clipboard-read','clipboard-write']});
const p=await ctx.newPage();await p.clock.install({time:new Date('2026-12-14T06:41:00+01:00')});
const U='http://localhost:8765/',I='../handbuch/img/';
await p.goto(U);
await p.evaluate(()=>{
 const sites=[{n:'UW Audorf/Süd',o:'Osterrönfeld',lat:54.2855,lon:9.6935},{n:'UW Göhl',o:'Göhl',addr:'Göhl'},{n:'UW Siems',o:'Lübeck'},{n:'UW Kummerfeld',o:'Kummerfeld'},{n:'UW Heide/West',o:'Heide'},{n:'UW Brunsbüttel',o:'Brunsbüttel'}];
 localStorage.setItem('azuw.settings',JSON.stringify({name:'Max Mustermann',home:{lat:54.32,lon:10.13},firstRun:false,askMorning:1,sites,navApp:'apple',lastSites:['UW Audorf/Süd','UW Göhl'],trig:{bt:'2026-12-11T05:52:00Z',heim:'2026-12-11T15:31:00Z',z2:'2026-12-11T15:00:00Z'}}));
 const E=[];const sn=sites.map(s=>s.n);let k=0;
 for(let i=24;i>=1;i--){const d=new Date('2026-12-14T12:00:00+01:00');d.setDate(d.getDate()-i);if([0,6].includes(d.getDay()))continue;k++;
  const st=new Date(d);st.setHours(5+(k%2),[40,52,15,30,5][k%5],0,0);const en=new Date(st);en.setHours(15+(k%3),[10,35,50,20][k%4]);
  E.push({id:'d'+i,date:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,start:st.toISOString(),end:en.toISOString(),site:sn[k%6],extra:k%4?0:[30,45,60][k%3],extraDone:true,abgemeldet:en.toISOString()})}
 localStorage.setItem('azuw.entries',JSON.stringify(E));});
const shot=async n=>{await p.waitForTimeout(350);await p.addStyleTag({content:'.toast{display:none!important}'});await p.screenshot({path:I+n+'.png'})};
// Morgens: Abfrage
await p.goto(U);await p.waitForTimeout(900);await shot('moin');
await p.click('#qNow');await shot('ziel');
await p.click('.site[data-n="UW Audorf/Süd"]');await p.waitForTimeout(300);await shot('navi');
await p.click('#nNo');
await p.clock.setSystemTime(new Date('2026-12-14T10:15:00+01:00'));await p.goto(U);await p.waitForTimeout(600);await shot('laeuft');
await p.clock.setSystemTime(new Date('2026-12-14T16:05:00+01:00'));await p.goto(U+'?a=ende&src=heim');await p.waitForTimeout(500);await shot('abmelden');
await p.click('#aYes');await shot('ontop');await p.click('[data-m="30"]');
await p.click('nav button[data-v="hist"]');await shot('verlauf');
await p.click('nav button[data-v="export"]');await p.click('[data-p="lmonth"]');await shot('export');
await p.click('nav button[data-v="set"]');await shot('menu');
await p.click('[data-go="auto"]');await shot('automationen');
await p.click('[data-auto="bt"]');await p.click('#wSiri');await shot('assistent');
await p.goto(U);await p.click('nav button[data-v="set"]');await p.click('[data-go="rem"]');await shot('erinnerungen');await p.click('#setBack');await p.click('[data-go="nav"]');await shot('navset');await p.click('#setBack');await p.click('[data-go="sites"]');await shot('ziele');await p.click('.mi[data-i="0"]');await shot('zieldialog');await p.goto(U);await p.click('nav button[data-v="hist"]');await p.click('.day');await shot('bearbeiten');await p.goto(U);
// PDF-Beispiel
await p.click('nav button[data-v="export"]');await p.click('[data-p="lmonth"]');
const buf=await p.evaluate(()=>{navigator.canShare=null;return new Promise(r=>{window.jspdf.jsPDF.API.save=function(){r(Array.from(new Uint8Array(this.output('arraybuffer'))))};document.querySelector('#btnPdf').click()})});
require('fs').writeFileSync(I+'nachweis.pdf',Buffer.from(buf));await b.close()})();
