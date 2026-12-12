const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const [src,out,opt] of JSON.parse(process.argv[2])){await p.goto('file://'+src);await p.waitForTimeout(400);await p.pdf({path:out,format:'A4',printBackground:true,preferCSSPageSize:true,...opt});}
await b.close()})();
