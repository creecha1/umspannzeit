const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13'],locale:'de-DE'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/');await p.evaluate(()=>localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true})));await p.reload();
const before=await p.evaluate(()=>['bt','z1','widget'].map(siriPrompt).join('\n=====\n'));
await p.click('nav button[data-v=set]');await p.click('[data-go=auto]');await p.waitForTimeout(200);await p.click('text=Im Urlaub ganz still');await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('#sFocus').click());
const after=await p.evaluate(()=>['bt','heim','z1','widget'].map(siriPrompt).join('\n=====\n'));
await p.click('nav button[data-v=today]');await p.click('#bVac');await p.waitForTimeout(300);await p.screenshot({path:'focus_sheet.png',fullPage:true});
const vchk=await p.locator('#vFocus').isChecked();
console.log(before,'\n#############\n',after,'\nvFocus',vchk,errs);await b.close()})();
