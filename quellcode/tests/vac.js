const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const U='http://localhost:8766/';const R={};
await p.clock.install({time:new Date('2026-12-14T20:00:00+01:00')});
await p.goto(U);await p.evaluate(()=>{localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true,home:{lat:54,lon:10},sites:[{n:"UW Kummerfeld"}],trig:{bt:"x",heim:"x"},lastBackup:new Date().toISOString()}));localStorage.setItem('azuw.entries','[]')});await p.reload();await p.waitForTimeout(800);
if(await p.locator('#sheet.on').count()) await p.click('#sheetX');
R.row=await p.locator('#bVac').innerText();
await p.click('#bVac');await p.waitForTimeout(300);await p.click('[data-w="2"]');R.info=await p.locator('#vInfo').innerText();
await p.fill('#vFrom','2026-12-15');await p.dispatchEvent('#vFrom','change');await p.fill('#vTo','2026-12-28');await p.dispatchEvent('#vTo','change');
await p.screenshot({path:'vac_sheet.png'});
await p.click('#vGo');await p.waitForTimeout(300);R.soon=await p.locator('#bVac').innerText();
const go=async(path,t)=>{await p.clock.setSystemTime(new Date(t));await p.goto(U+path);await p.waitForTimeout(900)};
const n=()=>p.evaluate(()=>E.length);
await go('arbeitsbeginn-auto/','2026-12-16T06:30:00+01:00');R.btVac=await n();R.sheetBt=await p.locator('#sheet.on').count();
await p.screenshot({path:'vac_today.png'});
await go('abfrage-morgens/','2026-12-16T06:00:00+01:00');R.z1Vac=await p.locator('#sheet.on').count();
await go('','2026-12-17T07:00:00+01:00');R.openVac=await p.locator('#sheet.on').count();
await p.evaluate(()=>{onPos({coords:{latitude:54.5,longitude:10}})});await p.waitForTimeout(300);R.gpsVac=await n();
R.hero=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');R.cta=await p.locator('#todayCta').innerHTML();
// Doch arbeiten
await p.click('#bStart');await p.waitForTimeout(300);R.manual=await n();await p.click('.site[data-n="__private"]');await p.waitForTimeout(200);
// nach Urlaub
await go('arbeitsbeginn-auto/','2026-12-29T06:30:00+01:00');R.after=await n();R.afterSheet=await p.locator('#sheetBody h3').first().textContent().catch(()=>'');
await p.evaluate(()=>{E=[];save()});
// vorzeitig beenden
await p.evaluate(()=>{S.vac={from:'2026-12-29',to:'2027-01-05'};S.vacLog=[{...S.vac}];save()});await go('','2026-12-31T10:00:00+01:00');
if(await p.locator('#sheet.on').count()) await p.click('#sheetX');
await p.click('#bVacEnd');await p.waitForTimeout(300);R.ended=await p.evaluate(()=>({vac:S.vac,log:S.vacLog}));
await p.click('nav button[data-v=set]');R.menu=await p.locator('[data-go=vac]').innerText();
console.log(JSON.stringify(R,null,1),errs);await b.close()})();
