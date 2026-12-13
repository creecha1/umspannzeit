const {chromium,devices}=require('playwright');const U='http://localhost:8766/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,locale:'de-DE',timezoneId:'Europe/Berlin'});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.clock.install({time:new Date('2026-12-14T09:00:00+01:00')});
// altes Format: ein laufender Urlaub + Verlauf, alte Standard-Aufgaben
await p.addInitScript(()=>{if(localStorage['azuw.settings'])return;localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true,home:{lat:54.32,lon:10.13},sites:[{n:"UW A"}],nav:0,
 tasks:["Stationskontrolle","Wartung","Störungsbeseitigung","Schalthandlung","Prüfung / Messung","Begehung","Fremdfirma begleiten"],
 vac:{from:"2026-12-14",to:"2026-12-16"},vacLog:[{from:"2026-11-02",to:"2026-11-06"},{from:"2026-12-14",to:"2026-12-15"}]}))});
await p.goto(U);await p.waitForTimeout(700);
const R={};R.mig=await p.evaluate(()=>({vacs:S.vacs,old:S.vac===undefined&&S.vacLog===undefined,tasks:S.tasks}));
R.hero=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');
// zwei weitere Urlaube eintragen
await p.click('nav button[data-v=set]');await p.click('[data-go=vac]');await p.waitForTimeout(300);
R.list1=await p.locator('.vrow').count();
await p.click('#vNew');await p.waitForTimeout(200);R.preFrom=await p.inputValue('#vFrom');
await p.fill('#vFrom','2027-02-15');await p.fill('#vTo','2027-02-19');await p.dispatchEvent('#vTo','change');await p.click('#vGo');await p.waitForTimeout(200);
await p.click('[data-go=vac]');await p.waitForTimeout(200);await p.click('#vNew');await p.fill('#vFrom','2027-02-18');await p.fill('#vTo','2027-02-25');await p.dispatchEvent('#vTo','change');
R.clashInfo=await p.locator('#vInfo').innerText();await p.click('#vGo');await p.waitForTimeout(200);R.clashBlocked=await p.locator('#vGo').count();
await p.fill('#vFrom','2027-07-05');await p.fill('#vTo','2027-07-23');await p.dispatchEvent('#vTo','change');await p.click('#vGo');await p.waitForTimeout(200);
R.vacs=await p.evaluate(()=>S.vacs);
await p.click('[data-go=vac]');await p.waitForTimeout(200);R.list2=(await p.locator('#sheetBody').innerText()).replace(/\n/g,' | ');await p.screenshot({path:'vacs_list.png'});
await p.click('#sheetX');
// laufenden Urlaub beenden -> endet gestern -> heute normal
await p.click('nav button[data-v=today]');await p.click('#bVacEnd');await p.waitForTimeout(300);
R.afterEnd=await p.evaluate(()=>S.vacs);R.row=(await p.locator('#bVac').innerText()).replace(/\n/g,' | ');
// Februar: Automatik blockiert
await p.clock.setSystemTime(new Date('2027-02-16T06:30:00+01:00'));await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(700);
R.febEntries=await p.evaluate(()=>E.length);R.febHero=(await p.locator('#todayHero').innerText()).split('\n').slice(0,3).join(' | ');
// März: normal
await p.clock.setSystemTime(new Date('2027-03-02T06:30:00+01:00'));await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(700);R.marSheet=await p.locator('#sheetBody h3').first().innerText().catch(()=>'-');
// Kalender Juli
await p.goto(U);await p.waitForTimeout(500);if(await p.locator('#sheetX').isVisible())await p.click('#sheetX');
await p.click('nav button[data-v=hist]');for(let i=0;i<4;i++)await p.click('#calNext');await p.waitForTimeout(200);R.julVac=await p.locator('.cd.vac').count();
await p.click('#calPrev');await p.click('#calPrev');await p.click('#calPrev');await p.click('#calPrev');await p.click('#calPrev');await p.click('#calPrev');await p.click('#calPrev');await p.click('#calPrev');R.novVac=await p.locator('.cd.vac').count();
console.log(JSON.stringify(R,null,1),errs);await b.close()})();
