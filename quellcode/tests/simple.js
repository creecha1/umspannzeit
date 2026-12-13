const {chromium,devices}=require('playwright');const U='http://localhost:8766/';const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,locale:'de-DE',timezoneId:'Europe/Berlin',acceptDownloads:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.clock.install({time:new Date('2026-12-14T07:00:00+01:00')});
// Bestand: Nutzer mit Trenner/Erder getrennt + eigener Aufgabe
await p.addInitScript(()=>{if(localStorage['azuw.settings'])return;localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true,home:{lat:54.32,lon:10.13},sites:[{n:"UW A"}],nav:0,tasksV:2,tasks:["Stationskontrolle","Trennerwartung","Erderwartung","Sicherheitsbegehung","Umbau Feld 3"]}));
 localStorage.setItem('azuw.entries',JSON.stringify([{id:'a',date:'2026-12-11',start:new Date('2026-12-11T06:30:00+01:00').toISOString(),end:new Date('2026-12-11T15:30:00+01:00').toISOString(),site:"UW A",task:"Stationskontrolle",extra:0}]))});
const R={};await p.goto(U);await p.waitForTimeout(900);if(await p.locator('#sheet.on').count())await p.click('#sheetX');R.tasks=await p.evaluate(()=>S.tasks);
// Einfach-Modus einschalten
await p.click('nav button[data-v=set]');await p.screenshot({path:'simple_set_off.png',fullPage:true});await p.evaluate(()=>document.querySelector('#sSimple').click());await p.waitForTimeout(300);
await p.screenshot({path:'simple_set_on.png',fullPage:true});R.menu=(await p.locator('#setRoot').innerText()).replace(/\n/g,' | ');
await p.click('nav button[data-v=today]');await p.waitForTimeout(200);await p.screenshot({path:'simple_idle.png',fullPage:true});R.idle=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');R.idleRows=await p.locator('#todayBox .trow').count();
await p.click('#bStart');await p.waitForTimeout(500);R.sheetAfterStart=await p.locator('#sheetBody h3').first().innerText();await p.click('.site[data-n="UW A"]');await p.waitForTimeout(500);R.taskSheet=await p.locator('#sheetBody h3').first().innerText();await p.click('.tchip[data-t="Trenner-/Erderwartung"]');await p.waitForTimeout(500);R.navSheet=await p.locator('#sheet.on').count();await p.screenshot({path:'simple_run.png',fullPage:true});R.run=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');R.runRows=(await p.locator('#todayBox').innerText()).replace(/\n/g,' | ');
// Automation wird ignoriert
await p.clock.setSystemTime(new Date('2026-12-14T16:00:00+01:00'));await p.goto(U+'feierabend/');await p.waitForTimeout(600);R.autoIgnored=await p.evaluate(()=>!!openEntry());R.toast=await p.locator('#toast').innerText();
await p.goto(U+'abfrage-nachmittags/');await p.waitForTimeout(600);R.noSheet=await p.locator('#sheet.on').count();
await p.click('#bEnd');await p.waitForTimeout(500);R.sheetAfterEnd=await p.locator('#sheet.on').count();await p.screenshot({path:'simple_done.png',fullPage:true});R.done=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');
await p.click('#bEditLast');await p.waitForTimeout(300);R.editVisible=await p.locator('#eSite').isVisible();R.editTask=await p.locator('.sK').inputValue();await p.click('#eSave');
await p.click('nav button[data-v=hist]');R.sitesTab=await p.locator('#histSeg button[data-h=sites]').isVisible();
// PDF + CSV
await p.click('nav button[data-v=export]');await p.click('#presets [data-p=month]');
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>{navigator.canShare=null;document.querySelector('#btnPdf').click()})]);fs.copyFileSync(await dl.path(),'simple.pdf');
const [dl2]=await Promise.all([p.waitForEvent('download'),p.click('#btnCsv')]);R.csv=fs.readFileSync(await dl2.path(),'utf8').split('\r\n').slice(0,3);
// Ausschalten -> alles wieder da, Daten erhalten
await p.click('nav button[data-v=set]');R.setSimple=(await p.locator('#setRoot').innerText()).replace(/\n/g,' | ');await p.click('[data-go=extra]');await p.waitForTimeout(200);R.extraMulti=await p.locator('#sMulti').isVisible();R.extraStd=await p.locator('.tkrow').count();await p.screenshot({path:'simple_extra.png',fullPage:true});await p.click('#setBack');await p.evaluate(()=>document.querySelector('#sSimple').click());await p.waitForTimeout(200);
await p.click('nav button[data-v=today]');R.backRows=await p.locator('#todayBox .trow').count();R.backHero=(await p.locator('#todayHero').innerText()).replace(/\n/g,' | ');R.oldSite=await p.evaluate(()=>E[0].site);
console.log(JSON.stringify(R,null,1),errs);await b.close()})();
