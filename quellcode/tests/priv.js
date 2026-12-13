const {chromium,devices}=require('playwright');const U='http://localhost:8766/';const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,locale:'de-DE',timezoneId:'Europe/Berlin',acceptDownloads:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.clock.install({time:new Date('2026-12-14T06:40:00+01:00')});
await p.addInitScript(()=>{if(localStorage['azuw.settings'])return;localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true,home:{lat:54.32,lon:10.13},sites:[{n:"UW A"}],nav:0,askMorning:0,askEvening:1,eveningAt:"16:00",remindAbm:1,abmAt:"23:00",askTask:0}))});
const R={};const sheets=async()=>{for(let i=0;i<6;i++){await p.waitForTimeout(350);if(!(await p.locator('#sheet.on').count()))return;const h=await p.locator('#sheetBody h3').first().innerText();R.seen=(R.seen||[]).concat(h);
 if(/Meldesystem/.test(h))await p.click('#aYes');else if(/Feierabend .*✓/.test(h))await p.click('#pNo');else return;}};
// Tag 1: Privat weiter um 15:30 per Zeile
await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(600);await p.click('.site[data-n="UW A"]');await p.waitForTimeout(400);
await p.clock.setSystemTime(new Date('2026-12-14T15:30:00+01:00'));await p.goto(U);await p.waitForTimeout(600);
R.row=await p.locator('#bPriv').count();await p.click('#bPriv');await p.waitForTimeout(300);await p.screenshot({path:'priv_sheet.png'});R.info=await p.locator('#pvInfo').innerText();
await p.click('#pvOk');await sheets();R.d1=await p.evaluate(()=>{const e=E[E.length-1];return {end:hm(e.end),priv:e.priv}});
await p.screenshot({path:'priv_done.png'});R.hero=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');
// Ankunft zuhause 17:10 per Automation → nichts
await p.clock.setSystemTime(new Date('2026-12-14T17:10:00+01:00'));await p.goto(U+'feierabend/');await p.waitForTimeout(700);
R.homeToast=await p.locator('#toast').innerText();R.d1after=await p.evaluate(()=>({n:E.length,end:hm(E[E.length-1].end)}));
// Auto verbindet beim Heimweg → kein neuer Tag
await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(700);R.noNewDay=await p.evaluate(()=>E.length);
// Tag 2: vergessen → Korrektur im Feierabend-Dialog
await p.clock.setSystemTime(new Date('2026-12-15T06:30:00+01:00'));await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(600);await p.click('.site[data-n="UW A"]');await p.waitForTimeout(400);
await p.clock.setSystemTime(new Date('2026-12-15T14:50:00+01:00'));await p.evaluate(()=>{E[E.length-1].abgemeldet=new Date().toISOString();save()});
await p.clock.setSystemTime(new Date('2026-12-15T17:45:00+01:00'));await p.goto(U+'feierabend/');await p.waitForTimeout(800);
R.link=await p.locator('#pPriv').count();await p.click('#pPriv');await p.waitForTimeout(300);R.sug=await p.inputValue('#pvT');await p.screenshot({path:'priv_fix.png'});
await p.click('#pvOk');await p.waitForTimeout(500);R.after=await p.locator('#sheetBody h3').first().innerText();await p.click('#pNo');
R.d2=await p.evaluate(()=>{const e=E[E.length-1];return {end:hm(e.end),priv:e.priv}});
// Tag 3: „Schon zuhause?“ → privat
await p.clock.setSystemTime(new Date('2026-12-16T06:30:00+01:00'));await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(600);await p.click('.site[data-n="UW A"]');await p.waitForTimeout(400);
await p.clock.setSystemTime(new Date('2026-12-16T16:05:00+01:00'));await p.goto(U+'abfrage-nachmittags/');await p.waitForTimeout(800);
R.q=await p.locator('#sheetBody h3').first().innerText();await p.click('#qPriv');await p.waitForTimeout(300);await p.fill('#pvT','15:45');await p.click('#pvOk');await sheets();
R.d3=await p.evaluate(()=>{const e=E[E.length-1];return {end:hm(e.end),priv:e.priv}});
// Bearbeiten: Häkchen aus
await p.click('nav button[data-v=hist]');await p.click('#histSeg button[data-h=days]');await p.waitForTimeout(200);R.list=(await p.locator('#histList .day').first().innerText()).replace(/\n/g,' | ');
await p.locator('#histList .day').first().click();await p.waitForTimeout(300);R.chk=await p.isChecked('#ePriv');await p.click('#ePriv');await p.click('#eSave');R.unset=await p.evaluate(()=>E.find(e=>e.date==='2026-12-16').priv);
// CSV
await p.click('nav button[data-v=export]');await p.click('#presets [data-p=month]');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#btnCsv')]);R.csv=fs.readFileSync(await dl.path(),'utf8').split('\n').filter(l=>/1[456]\.12/.test(l)).map(l=>l.split(';').slice(-1)[0].trim());
console.log(JSON.stringify(R,null,1),errs);await b.close()})();
