const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/');await p.evaluate(()=>{S.firstRun=false;S.sites=[{n:"UW Kiel-West",o:"Kiel"}]});
const T={
list:`UW Audorf/Süd, Dorfstraße 5, 24790 Schacht-Audorf
UW Brunsbüttel Am Umspannwerk 1 25541 Brunsbüttel
UW Kiel-West, Eckernförder Chaussee 12, 24113 Kiel
UW Göhl, Kieler Straße, 23758 Göhl
UW Ohne PLZ, Hauptstraße 3`,
blocks:`Umspannwerk Handewitt
Kupfermühler Weg 10
24983 Handewitt
Tel. 0461 123456

Umspannwerk Siems
An der Trave 2a
23554 Lübeck`,
csv:`Name;Straße;Hausnummer;PLZ;Ort
UW Alfstedt;Lindenallee;7;21702;Ahlerstedt
UW Heide;Rüsdorfer Straße;;25746;Heide
UW Ohne;;;;`,
tab:"Anlage\tAdresse\nUW Büttel\tDeichstraße 4, 25572 Büttel\nUW Itzehoe\tLindenstraße 2, 2552 Itzehoe",
names:"UW Audorf\nUW Kummerfeld\nUW Lübeck-Siems"};
for(const [k,v] of Object.entries(T)){console.log('--',k);for(const it of await p.evaluate(t=>parseAddrText(t).map(it=>({...it,chk:checkSite(it)})),v))console.log(JSON.stringify([it.name,it.street,it.plz,it.ort]),it.chk.ok?'OK':'FEHLT '+it.chk.miss,it.chk.warn.join(','),it.chk.dup?'DUP':'')}
console.log(errs);await b.close()})();
