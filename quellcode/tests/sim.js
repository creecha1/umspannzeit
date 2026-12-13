// Langzeit-Simulation: viele Arbeitstage mit gemischten Szenarien, Prüfung von Invarianten nach jedem Tag.
const {chromium,devices}=require('playwright');const fs=require('fs');
const U='http://localhost:8766/';
let seed=+(process.argv[2]||42);const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const pick=a=>a[Math.floor(rnd()*a.length)];
const LOG=[];const ISSUES=[];const log=(...a)=>{LOG.push(a.join(' '))};
const issue=(d,msg)=>{ISSUES.push(`${d}: ${msg}`);log('!!',d,msg)};
const SITES=["UW Audorf/Süd","UW Kummerfeld","UW Handewitt","UW Göhl","UW Brunsbüttel","UW Siems","UW Heide/West"];
const pad=n=>String(n).padStart(2,'0');
const at=(day,h,m)=>new Date(`${day}T${pad(h)}:${pad(m)}:00+0${isDst(day)?2:1}:00`);
function isDst(day){return day>="2027-03-28"&&day<"2027-10-31"}
(async()=>{
 const b=await chromium.launch({args:['--lang=de-DE']});
 const c=await b.newContext({...devices['iPhone 13'],locale:'de-DE',timezoneId:'Europe/Berlin',acceptDownloads:true});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate/.test(m.text()))errs.push('console: '+m.text())});
 p.on('dialog',d=>d.accept('Max Muster'));
 await p.clock.install({time:new Date('2026-12-13T20:00:00+01:00')});
 await p.addInitScript(()=>{window.jspdf_saved=null;window.__dl=[];});
 await p.goto(U);
 await p.evaluate(S=>{localStorage.setItem('azuw.settings',JSON.stringify({firstRun:false,name:"Max Muster",home:{lat:54.32,lon:10.13},sites:S.slice(0,5).map(n=>({n})),nav:1,navApp:"apple",lastBackup:new Date().toISOString()}));localStorage.setItem('azuw.entries','[]')},SITES);
 let curDay='';let expect={};
 async function go(path,t){await p.clock.setSystemTime(t);await p.goto(U+path);await p.waitForLoadState('load');await p.waitForTimeout(450);}
 let tasks=0,holOk=0;
async function sheets(day,policy={}){
  for(let i=0;i<14;i++){
   let on=false;for(let k=0;k<8&&!on;k++){await p.waitForTimeout(150);on=!!(await p.locator('#sheet.on').count())}
   if(!on) return;
   const h=((await p.locator('#sheetBody h3').first().textContent().catch(()=>''))||'').trim();
   if(await p.locator('.site[data-n]').count() && /Wohin|Wo warst/.test(h)){
     let n=policy.site||pick(SITES.slice(0,6));
     if(policy.later) n='__later';
     if(!(await p.locator(`.site[data-n="${n}"]`).count())){ // neues Ziel anlegen
       if(await p.locator('.site[data-n="__new"]').count()){await p.click('.site[data-n="__new"]');await p.waitForTimeout(150);await p.fill('#sdN',n);await p.click('#sdSave');log(day,'neues Ziel',n);continue}
       n=await p.locator('.site[data-n]').first().getAttribute('data-n');
     }
     await p.click(`.site[data-n="${n}"]`);log(day,'Ziel',n);continue;}
   if(/Navigation zu/.test(h)){await p.click('#nNo');continue}
   if(/Was steht an/.test(h)){const c=await p.locator('.tchip').count();const k=String(day).length%3;if(k===0)await p.click('#tkSkip');else if(k===1){await p.locator('.tchip').nth(String(day).charCodeAt(String(day).length-1)%c).click()}else{await p.fill('#tkT','Freitext '+day);await p.click('#tkOk')}log(day,'Zweck',k);tasks++;continue}
   if(/Feierabend fehlt/.test(h)){await p.fill('#ffT',policy.ff||'16:30');await p.click('#ffOk');log(day,'Feierabend nachgetragen',policy.ff||'16:30');continue}
   if(/Schon losgefahren/.test(h)){const a=policy.left||'now';
     if(a==='now')await p.click('#qNow');else if(a==='off')await p.click('#qOff');else if(a==='not')await p.click('#qNot');else{await p.fill('#qT',a);await p.click('#qAt')}
     log(day,'Moin-Frage',a);continue}
   if(/Schon zuhause/.test(h)){const a=policy.home||'now';if(a==='now')await p.click('#qNow');else if(a==='not')await p.click('#qNot');else{await p.fill('#qT',a);await p.click('#qAt')}log(day,'Zuhause-Frage',a);continue}
   if(/Meldesystem/.test(h)){const y=rnd()<.8;await p.click(y?'#aYes':'#aNo');log(day,'Meldesystem',y?'ja':'nein');continue}
   if(/Feierabend .*✓/.test(h)){const r=rnd();if(r<.5){await p.click('#pNo')}else{const m=await p.locator('[data-m]').nth(Math.floor(rnd()*6)).getAttribute('data-m');await p.click(`[data-m="${m}"]`);expect[day]=(expect[day]||0)+(+m);log(day,'on top',m)}continue}
   log(day,'Unbekanntes Fenster:',h);issue(day,'Unerwartetes Fenster: '+h);await p.click('#sheetX');
  }
  issue(day,'Fenster-Schleife nicht beendet');
 }
 async function check(day,info){
  const r=await p.evaluate(()=>{const E=JSON.parse(localStorage.getItem('azuw.entries')||'[]');return {E,txt:document.querySelector('#todayHero')?.innerText||'',wk:document.querySelector('#wkTot')?.textContent||''}});
  const E=r.E;
  for(const e of E){
    if(e.end&&new Date(e.end)<=new Date(e.start)) issue(day,`Ende vor Beginn (${e.date})`);
    if(e.end&&(new Date(e.end)-new Date(e.start))/36e5>16) issue(day,`Tag über 16 h (${e.date}: ${e.start}–${e.end})`);
    if(isNaN(new Date(e.start))) issue(day,'ungültiger Beginn');
    if((e.extra||0)>240) issue(day,`On top > 4 h (${e.date})`);
  }
  const open=E.filter(e=>!e.end);if(open.length>1) issue(day,`${open.length} offene Einträge gleichzeitig`);
  const byDate={};E.forEach(e=>{byDate[e.date]=(byDate[e.date]||0)+1});Object.entries(byDate).forEach(([d,n])=>{if(n>1&&!info.multiOk?.includes(d))issue(day,`${n} Einträge am ${d}`)});
  const s=E.slice().sort((a,b)=>a.start<b.start?-1:1);for(let i=1;i<s.length;i++){if(s[i-1].end&&s[i-1].end>s[i].start)issue(day,`Überlappung ${s[i-1].date}/${s[i].date}`)}
  if(/NaN|undefined|null/.test(r.txt+r.wk)) issue(day,'NaN/undefined in Anzeige: '+r.txt.replace(/\n/g,' | '));
  if(errs.length){errs.splice(0).forEach(e=>issue(day,'JS-Fehler: '+e))}
  return E;
 }
 const start=new Date('2026-12-14T12:00:00Z');const multiOk=[];const stats={};
 for(let i=0;i<126;i++){
  const d=new Date(start);d.setUTCDate(d.getUTCDate()+i);const day=d.toISOString().slice(0,10);curDay=day;const wd=d.getUTCDay();
  const E0=await p.evaluate(()=>JSON.parse(localStorage.getItem('azuw.entries')||'[]'));
  let sc;
  if(wd===0||wd===6){ sc=rnd()<.3?'wochenende-bt':'frei';
    if(sc==='wochenende-bt'){await go('arbeitsbeginn-auto/',at(day,9,10));await sheets(day);
      const E1=await p.evaluate(()=>JSON.parse(localStorage.getItem('azuw.entries')||'[]'));if(E1.length!==E0.length)issue(day,'Wochenende: Auto-Start wurde gebucht');}
  } else {
   const r=rnd();
   sc=r<.42?'normal':r<.52?'moin-frage':r<.58?'vergessen':r<.66?'zuhause-frage':r<.71?'kurzfahrt':r<.78?'manuell':r<.84?'doppelt':r<.88?'krank':r<.92?'nachtschicht':r<.96?'frueher-los':'spaet-auto';
   const h0=6+Math.floor(rnd()*2),m0=Math.floor(rnd()*60),h1=15+Math.floor(rnd()*3),m1=Math.floor(rnd()*60);
   const site=pick(SITES);
   if(sc==='normal'||sc==='doppelt'){
     await go('arbeitsbeginn-auto/',at(day,h0,m0));await sheets(day,{site});
     if(sc==='doppelt'){await go('arbeitsbeginn-auto/',at(day,h0+3,m0));await sheets(day);}
     await go('feierabend/',at(day,h1,m1));await sheets(day);
     if(sc==='doppelt'){await go('arbeitsbeginn-auto/',at(day,19,30));await sheets(day);}
   } else if(sc==='moin-frage'){
     await go('abfrage-morgens/',at(day,6,0));await sheets(day,{left:'now',site});
     await go('feierabend/',at(day,h1,m1));await sheets(day);
   } else if(sc==='frueher-los'){
     await go('abfrage-morgens/',at(day,7,5));await sheets(day,{left:'06:20',site});
     await go('feierabend/',at(day,h1,m1));await sheets(day);
   } else if(sc==='vergessen'){
     await go('arbeitsbeginn-auto/',at(day,h0,m0));await sheets(day,{site});
   } else if(sc==='zuhause-frage'){
     await go('arbeitsbeginn-auto/',at(day,h0,m0));await sheets(day,{site});
     await go('abfrage-nachmittags/',at(day,16,0));await sheets(day,{home:rnd()<.5?'now':'15:40'});
   } else if(sc==='kurzfahrt'){
     await go('arbeitsbeginn-auto/',at(day,7,0));await sheets(day,{later:true});
     await go('feierabend/',at(day,7,18));await sheets(day);
     const E1=await p.evaluate(d=>JSON.parse(localStorage.getItem('azuw.entries')||'[]').filter(e=>e.date===d),day);
     if(E1.length) issue(day,'Kurzfahrt ohne Ziel wurde nicht verworfen');
     await go('arbeitsbeginn-auto/',at(day,8,0));await sheets(day,{site});
     await go('feierabend/',at(day,h1,m1));await sheets(day);
   } else if(sc==='manuell'){
     await go('',at(day,h0,m0));await sheets(day,{left:'not'});await p.click('#bStart');await sheets(day,{site});
     await p.clock.setSystemTime(at(day,h1,m1));await p.goto(U);await p.waitForTimeout(400);await sheets(day,{home:'not'});await sheets(day,{home:'not'});
     if(await p.locator('#bEnd').count()){await p.click('#bEnd');await sheets(day)} else issue(day,'Feierabend-Knopf fehlt');
   } else if(sc==='krank'){
     await go('abfrage-morgens/',at(day,6,0));await sheets(day,{left:'off'});
     await go('abfrage-nachmittags/',at(day,16,0));await sheets(day);
   } else if(sc==='nachtschicht'){
     await go('',at(day,19,45));await sheets(day,{left:'not',home:'not'});
     if(await p.locator('#bStart').count()){await p.click('#bStart');await sheets(day,{site})}
     const nd=new Date(d);nd.setUTCDate(nd.getUTCDate()+1);const day2=nd.toISOString().slice(0,10);
     await go('feierabend/',at(day2,2,15));await sheets(day);multiOk.push(day2);
   } else if(sc==='spaet-auto'){ // Auto-Start nach Startfenster (11 Uhr) -> ignoriert
     await go('arbeitsbeginn-auto/',at(day,12,30));await sheets(day,{site});
     const E1=await p.evaluate(d=>JSON.parse(localStorage.getItem('azuw.entries')||'[]').filter(e=>e.date===d),day);
     if(E1.length) issue(day,'Auto-Start außerhalb des Startfensters gebucht');
   }
  }
  stats[sc]=(stats[sc]||0)+1;
  const E=await check(day,{multiOk});
  const te=E.filter(e=>e.date===day);
  const hol=await p.evaluate(k=>holName(k),day);
  if(hol&&sc!=='manuell'&&['normal','doppelt','moin-frage','frueher-los','zuhause-frage','kurzfahrt'].includes(sc)){
    if(te.length) issue(day,`Feiertag ${hol}: trotzdem Eintrag angelegt`); else {log(day,'Feiertag – nichts erfasst ✓',hol);holOk++}
  } else if(['normal','doppelt','moin-frage','frueher-los','zuhause-frage','manuell','kurzfahrt'].includes(sc)){
    if(te.length!==1) issue(day,`${sc}: erwartet 1 Eintrag, gefunden ${te.length}`);
    else { if(!te[0].end) issue(day,`${sc}: kein Feierabend gebucht`); if(!te[0].site) issue(day,`${sc}: kein Ziel`); }
    if(sc==='frueher-los'&&te[0]&&!te[0].start.includes('T05:20')&&!te[0].start.includes('T06:20')&&new Date(te[0].start).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin'}).slice(0,5)!=='06:20') issue(day,'Früher losgefahren: Zeit nicht übernommen ('+te[0].start+')');
  }
  if(sc==='krank'&&te.length) issue(day,'Kein Arbeitstag: trotzdem Eintrag');
  log(day,['So','Mo','Di','Mi','Do','Fr','Sa'][wd],sc,te.map(e=>`${e.start.slice(11,16)}-${e.end?e.end.slice(11,16):'offen'} ${e.site} +${e.extra||0}`).join(';'));
 }
 // Abschluss: Woche/Monat, Export, Backup-Rundreise, Performance
 await p.clock.setSystemTime(new Date('2027-04-20T12:00:00+02:00'));await p.goto(U);await p.waitForTimeout(500);await sheets('Ende');
 const fin=await p.evaluate(()=>JSON.parse(localStorage.getItem('azuw.entries')));
 const t0=Date.now();await p.evaluate(()=>{for(let i=0;i<20;i++)render()});const perf=(Date.now()-t0)/20;
 await p.click('nav button[data-v=hist]');await p.waitForTimeout(300);const histRows=await p.locator('#histList .day').count();
 await p.click('nav button[data-v=export]');await p.click('[data-p=all]');await p.waitForTimeout(200);
 const exSum=await p.locator('#exSum').innerText();
 const pdf=await p.evaluate(()=>new Promise(r=>{navigator.canShare=null;window.jspdf.jsPDF.API.save=function(){r({pages:this.getNumberOfPages(),bytes:this.output('arraybuffer').byteLength})};document.querySelector('#btnPdf').click();setTimeout(()=>r(null),15000)}));
 const [csv]=await Promise.all([p.waitForEvent('download',{timeout:8000}).catch(()=>null),p.click('#btnCsv')]);
 let csvRows=0;if(csv){const pth=await csv.path();csvRows=fs.readFileSync(pth,'utf8').trim().split(/\r?\n/).length-1}
 // Summenprüfung
 const calc=await p.evaluate(()=>{const fin=E.filter(e=>e.end);return {w:fin.reduce((a,e)=>a+workMin(e),0),x:fin.reduce((a,e)=>a+(e.extra||0),0),n:fin.length}});
 // Backup-Rundreise
 const before=await p.evaluate(()=>localStorage.getItem('azuw.entries'));
 const [bk]=await Promise.all([p.waitForEvent('download',{timeout:8000}).catch(()=>null),p.evaluate(()=>doBackup())]);
 let rt='kein Download';
 if(bk){const pth=await bk.path();await p.evaluate(()=>{localStorage.setItem('azuw.entries','[]')});await p.goto(U);await p.click('nav button[data-v=set]');await p.click('text=Daten, Backup & Reset');
   await p.setInputFiles('#fileRestore',pth);await p.waitForTimeout(800);
   const after=await p.evaluate(()=>localStorage.getItem('azuw.entries'));rt=JSON.stringify(JSON.parse(after))===JSON.stringify(JSON.parse(before))?'identisch':'ABWEICHUNG';if(rt!=='identisch')issue('Backup','Wiederherstellung weicht ab');}
 if(errs.length) errs.forEach(e=>issue('Ende','JS-Fehler: '+e));
 const res={stats,entries:fin.length,open:fin.filter(e=>!e.end).length,sites:(await p.evaluate(()=>S.sites.length)),renderMs:perf.toFixed(1),histRows,exSum:exSum.replace(/\n/g,' '),pdf,csvRows,calc,backup:rt,tasks,issues:ISSUES};
 fs.writeFileSync('/tmp/claude-0/s/618640540588/scratchpad/sim_result_'+process.argv[2]+'.json',JSON.stringify(res,null,1));
 fs.writeFileSync('/tmp/claude-0/s/618640540588/scratchpad/sim_log_'+process.argv[2]+'.txt',LOG.join('\n'));
 console.log(JSON.stringify({...res,tasks,holOk,issues:ISSUES.length}));
 await b.close();
})().catch(e=>{console.error('ABBRUCH',e);fs.writeFileSync('/tmp/claude-0/s/618640540588/scratchpad/sim_log_'+process.argv[2]+'.txt',LOG.join('\n')+'\nABBRUCH '+e.stack);process.exit(1)});
