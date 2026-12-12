const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept('LÖSCHEN'));
await p.goto('http://localhost:8766/');
await p.evaluate(()=>{const E=[];let d=new Date('2024-01-01T12:00:00');while(d<new Date('2026-12-11')){if(d.getDay()%6){const s=new Date(d);s.setHours(6,30);const e=new Date(d);e.setHours(16,15);E.push({id:'x'+E.length,date:s.toISOString().slice(0,10),start:s.toISOString(),end:e.toISOString(),site:'UW Test '+(E.length%40),extra:E.length%3?0:30,extraDone:true})}d.setDate(d.getDate()+1)}
localStorage.setItem('azuw.entries',JSON.stringify(E));localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,sites:[{n:'UW Test 1'}]}))});
await p.reload();await p.waitForTimeout(500);
const n=await p.evaluate(()=>E.length);const kb=await p.evaluate(()=>Math.round(localStorage.getItem('azuw.entries').length/1024));
let t=Date.now();await p.evaluate(()=>{for(let i=0;i<10;i++)render()});const r=(Date.now()-t)/10;
await p.click('nav button[data-v=hist]');t=Date.now();await p.waitForTimeout(50);const hr=await p.locator('#histList .day').count();
await p.click('nav button[data-v=export]');await p.click('[data-p=all]');
t=Date.now();const pdf=await p.evaluate(()=>new Promise(r=>{navigator.canShare=null;window.jspdf.jsPDF.API.save=function(){r(this.getNumberOfPages())};document.querySelector('#btnPdf').click()}));const pt=Date.now()-t;
console.log({n,kb,renderMs:r,histRows:hr,pdfPages:pdf,pdfMs:pt,errs});await b.close()})();
