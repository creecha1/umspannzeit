const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/');await p.evaluate(()=>localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true})));await p.reload();
await p.click('nav button[data-v=set]');await p.click('[data-go=auto]');await p.waitForTimeout(200);
await p.click('.wecard summary');await p.waitForTimeout(200);await p.screenshot({path:'we1.png'});
const bt=await p.evaluate(()=>siriPrompt('bt')),z1=await p.evaluate(()=>siriPrompt('z1'));
await p.click('[data-auto=heim]');await p.waitForTimeout(300);const fold=await p.locator('#sheetBody .wefold').count();
await p.click('#sheetX');await p.evaluate(()=>{S.weekend=1;save();renderSettings()});const card=await p.locator('.wecard').count();const bt2=await p.evaluate(()=>siriPrompt('bt'));
console.log(bt,'\n---\n',z1.split('\n').length,'z1 lines; fold',fold,'card after weekend on',card,'bt2 has filter',/Datum formatieren/.test(bt2),errs);await b.close()})();
