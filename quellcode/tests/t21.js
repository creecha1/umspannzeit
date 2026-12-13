const {chromium,devices}=require('playwright');const U='http://localhost:8766/';
(async()=>{const b=await chromium.launch({args:['--lang=de-DE']});const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin'});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.clock.install({time:new Date('2026-12-14T06:40:00+01:00')});
await p.addInitScript(()=>{if(!localStorage['azuw.settings'])localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,home:{lat:54.32,lon:10.13},sites:[{n:"UW A",addr:"Dorfstraße 5, 24790 Ort"}],nav:0,askMorning:0,askEvening:0}))});
await p.goto(U+'arbeitsbeginn-auto/');await p.waitForTimeout(700);
await p.click('.site[data-n="UW A"]');await p.waitForTimeout(500);if(await p.locator('#tkSkip').count()){await p.click('#tkSkip');await p.waitForTimeout(200)}
console.log('hero:',(await p.locator('#todayHero').innerText()).replace(/\n/g,' | '));
await p.click('#bAbm');await p.waitForTimeout(200);console.log('abm row:',await p.locator('.donerow').count());
await p.clock.setSystemTime(new Date('2026-12-14T16:05:00+01:00'));
await p.click('#bEnd');await p.waitForTimeout(400);
const sh=await p.locator('#sheet.on').count();console.log('sheet nach Ende:',sh, (await p.locator('#sheetBody').innerText()).slice(0,60).replace(/\n/g,' '));
await p.locator('#sheetBody button').first().click();await p.waitForTimeout(300);
for(let i=0;i<3&&await p.locator('#sheet.on').count();i++){await p.locator('#sheetBody button').first().click().catch(()=>{});await p.waitForTimeout(300)}
console.log('hero end:',(await p.locator('#todayHero').innerText()).replace(/\n/g,' | '));
console.log('cta:',await p.locator('#todayCta').innerText());
console.log(errs);await b.close()})();
