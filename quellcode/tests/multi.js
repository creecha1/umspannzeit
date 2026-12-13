const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin',acceptDownloads:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.clock.install({time:new Date('2026-12-14T06:40:00+01:00')});
await p.goto('http://localhost:8766/');
await p.evaluate(()=>{localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,introSeen:true,home:{lat:54.0,lon:10.0},sites:[{n:"UW Kummerfeld",lat:53.69,lon:9.79},{n:"UW Audorf Süd",lat:54.31,lon:9.71},{n:"UW Handewitt",lat:54.76,lon:9.33}],nav:1,navApp:"apple",lastBackup:new Date().toISOString()}));
 // Vorhandene Tage für Statistik
 const E=[];const mk=(d,n,h1,h2,stops)=>E.push({id:'p'+E.length,date:d,start:new Date(d+'T0'+h1+':00:00+01:00').toISOString(),end:new Date(d+'T'+h2+':00:00+01:00').toISOString(),site:n,extra:0,extraDone:true,...(stops?{stops}:{})});
 mk('2026-12-01','UW Kummerfeld',6,'15');mk('2026-12-02','UW Kummerfeld',6,'16');mk('2026-12-03','UW Audorf Süd',7,'15');mk('2026-12-04','UW Kummerfeld',6,'14');
 localStorage.setItem('azuw.entries',JSON.stringify(E))});
await p.goto('http://localhost:8766/arbeitsbeginn-auto/');await p.waitForTimeout(700);
await p.click('.site[data-n="UW Kummerfeld"]');await p.waitForTimeout(500);await p.click('.tchip[data-t="Stationskontrolle"]');await p.waitForTimeout(400);await p.click('#nNo');
await p.clock.setSystemTime(new Date('2026-12-14T10:00:00+01:00'));
await p.evaluate(()=>{onPos({coords:{latitude:53.69,longitude:9.79}})});await p.waitForTimeout(200);
await p.evaluate(()=>{onPos({coords:{latitude:53.9,longitude:9.9}})});await p.waitForTimeout(500); // verlässt UW -> Meldesystem
if(await p.locator('#aYes').count()) await p.click('#aYes');
await p.clock.setSystemTime(new Date('2026-12-14T11:20:00+01:00'));
await p.evaluate(()=>{onPos({coords:{latitude:54.31,longitude:9.71}})});await p.waitForTimeout(500); // GPS: zweites UW
const auto=await p.evaluate(()=>openEntry().stops);
await p.screenshot({path:'m_today.png'});
// manuell dritter Standort
await p.clock.setSystemTime(new Date('2026-12-14T13:05:00+01:00'));
await p.click('#bAddStop');await p.waitForTimeout(300);const title=await p.locator('#sheetBody h3').textContent();const hasLater=await p.locator('.site[data-n="__later"]').count();
await p.click('.site[data-n="UW Handewitt"]');await p.waitForTimeout(500);await p.fill('#tkT','Trafo 2 Ölprobe');await p.click('#tkOk');await p.waitForTimeout(400);if(await p.locator('#nNo').count())await p.click('#nNo');
await p.screenshot({path:'m_today2.png'});
const hero=await p.locator('#todayHero').innerText();
await p.clock.setSystemTime(new Date('2026-12-14T16:10:00+01:00'));
await p.goto('http://localhost:8766/feierabend/');await p.waitForTimeout(800);
if(await p.locator('#aYes').count()){await p.click('#aYes');await p.waitForTimeout(300)}
await p.click('#pNo');
await p.click('nav button[data-v=hist]');await p.waitForTimeout(300);await p.screenshot({path:'m_cal.png',fullPage:true});const cal=await p.locator('#histCal').innerText();await p.click('#histSeg button[data-h=days]');await p.waitForTimeout(200);const hist=await p.locator('#histList .day').first().innerText();
await p.locator('#histList .day').first().click();await p.waitForTimeout(300);await p.screenshot({path:'m_edit.png'});
const nrows=await p.locator('.stoprow').count();
await p.locator('.stoprow').nth(1).locator('.sT').fill('11:00');await p.locator('.stoprow').nth(1).locator('.sT').dispatchEvent('change');
await p.click('#eSave');await p.waitForTimeout(200);
const saved=await p.evaluate(()=>E.find(e=>e.date==='2026-12-14').stops.map(x=>x.n+' '+hm(x.t)+' '+(x.task||'-')));
await p.click('#histSeg button[data-h=sites]');await p.waitForTimeout(200);await p.click('#histSites .seg button[data-sp=month]');await p.waitForTimeout(200);
await p.screenshot({path:'m_stats.png',fullPage:true});const stats=await p.locator('#histSites').innerText();
await p.click('nav button[data-v=export]');await p.click('#presets [data-p=month]');
const pdf=await p.evaluate(()=>new Promise(r=>{navigator.canShare=null;window.jspdf.jsPDF.API.save=function(){r(this.getNumberOfPages())};document.querySelector('#btnPdf').click()}));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#btnCsv')]);const csv=fs.readFileSync(await dl.path(),'utf8').split('\n').filter(l=>/14\.12/.test(l))[0];
// Schalter aus
await p.evaluate(()=>{S.multi=0;S.stats=0;save();render()});
await p.click('nav button[data-v=hist]');const segVis=await p.locator('#histSeg button[data-h=sites]').isVisible();
console.log(JSON.stringify({cal:cal.slice(-300),auto,title,hasLater,hero,hist,nrows,saved,stats:stats.slice(0,400),pdf,csv,segVis,errs},null,1));await b.close()})();
