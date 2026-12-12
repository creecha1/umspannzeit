const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13'],locale:'de-DE'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/');await p.evaluate(()=>localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true})));await p.reload();
await p.click('nav button[data-v=set]');await p.click('[data-go=imp]');await p.waitForTimeout(300);await p.screenshot({path:'imp.png'});
await p.click('#setBack');const back=await p.locator('[data-go=imp]').count();console.log({back,errs});await b.close()})();
