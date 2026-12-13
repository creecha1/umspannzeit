const {chromium,devices}=require('playwright');const U='http://localhost:8766/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,locale:'de-DE',timezoneId:'Europe/Berlin'});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-21T06:40:00+01:00')});
await p.addInitScript(()=>{if(localStorage['azuw.settings'])return;
 localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,home:{lat:54.32,lon:10.13},sites:[{n:"UW Kummerfeld"},{n:"UW Audorf Süd"}],nav:0,askMorning:0,askEvening:0,vacLog:[{from:"2026-12-28",to:"2026-12-30"}]}));
 const E=[];for(const d of [1,2,3,4,7,8,9,10,11,14,15,16,17,18]){const k=`2026-12-${String(d).padStart(2,'0')}`;E.push({id:'x'+d,date:k,start:`${k}T06:30:00+01:00`,end:`${k}T15:${d%3?'45':'10'}:00+01:00`,site:d%2?"UW Kummerfeld":"UW Audorf Süd",task:d%4?"Stationskontrolle":undefined,extra:d%5?0:30})}
 localStorage.setItem('azuw.entries',JSON.stringify(E.map(e=>({...e,start:new Date(e.start).toISOString(),end:new Date(e.end).toISOString()}))));});
await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(700);
await p.click('.site[data-n="UW Kummerfeld"]');await p.waitForTimeout(500);await p.screenshot({path:'c_task.png'});
await p.click('.tchip[data-t="Trenner-/Erderwartung"]');await p.waitForTimeout(400);await p.screenshot({path:'c_heute.png',fullPage:true});
await p.click('nav button[data-v=hist]');await p.waitForTimeout(300);await p.locator('.cd[data-k="2026-12-25"]').click();await p.waitForTimeout(200);await p.screenshot({path:'c_cal.png',fullPage:true});
await p.locator('.cd[data-k="2026-12-17"]').click();await p.waitForTimeout(200);await p.screenshot({path:'c_cal2.png',fullPage:true});
await p.click('#calNext');await p.click('#calNext');await p.click('#calNext');await p.click('#calNext');await p.waitForTimeout(200);await p.screenshot({path:'c_cal_apr.png',fullPage:true});
await p.click('nav button[data-v=set]');await p.click('text=Zusatzfunktionen');await p.waitForTimeout(300);await p.screenshot({path:'c_set.png',fullPage:true});
await p.fill('#tkNew','Umbau Feld 3');await p.click('#tkAdd');await p.waitForTimeout(200);
console.log(await p.evaluate(()=>S.tasks), errs);await b.close()})();
