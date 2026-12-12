const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/');await p.waitForTimeout(900);
await p.screenshot({path:'intro1.png'});
await p.click('#iLater');await p.waitForTimeout(300);await p.screenshot({path:'intro2.png',fullPage:true});
await p.click('#bSkip');await p.waitForTimeout(300);await p.screenshot({path:'intro3.png'});
await p.click('#bNudge .tl');await p.waitForTimeout(400);const again=await p.locator('.intro').count();
await p.click('#iGo');await p.waitForTimeout(400);const onAuto=await p.locator('.siricard').count();
await p.goto('http://localhost:8766/');await p.waitForTimeout(900);const introAgain=await p.locator('.intro').count();
await p.click('#bNudgeX');await p.waitForTimeout(200);const nudgeGone=await p.locator('#bNudge').count();
// Automation ausgelöst -> Hinweis weg
await p.evaluate(()=>{S.autoNudgeUntil=0;save()});await p.goto('http://localhost:8766/arbeitsbeginn-auto/');await p.waitForTimeout(800);
await p.evaluate(()=>{S.trig.heim=new Date().toISOString();save();closeSheet();render()});const nudgeAfter=await p.locator('#bNudge').count();
console.log({again,onAuto,introAgain,nudgeGone,nudgeAfter,errs});await b.close()})();
