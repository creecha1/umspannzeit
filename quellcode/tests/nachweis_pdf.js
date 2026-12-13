const {chromium,devices}=require('playwright');const fs=require('fs');const U='http://localhost:8766/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin',acceptDownloads:true});
const p=await c.newPage();await p.clock.install({time:new Date('2026-12-28T10:00:00+01:00')});
await p.addInitScript(()=>{if(localStorage['azuw.settings'])return;localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,name:"Max Mustermann",pnr:"12345",home:{lat:54.32,lon:10.13},sites:[],nav:0,askMorning:0,askEvening:0}));
 const E=[];for(const d of [14,15,16,17,18,25]){const k=`2026-12-${d}`;E.push({id:'x'+d,date:k,start:new Date(`${k}T06:30:00+01:00`).toISOString(),end:new Date(`${k}T15:45:00+01:00`).toISOString(),site:"UW Kummerfeld",task:d%2?"Stationskontrolle":undefined,extra:0})}
 E[2].stops=[{n:"UW Kummerfeld",t:E[2].start,task:"Wartung"},{n:"UW Audorf Süd",t:new Date('2026-12-16T11:00:00+01:00').toISOString(),task:"Schalthandlung"}];E[2].site="UW Audorf Süd";
 localStorage.setItem('azuw.entries',JSON.stringify(E))});
await p.goto(U);await p.waitForTimeout(500);await p.click('nav button[data-v=export]');await p.click('#presets [data-p=month]');
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>{navigator.canShare=null;document.querySelector('#btnPdf').click()})]);fs.copyFileSync(await dl.path(),'cal.pdf');await b.close()})();
