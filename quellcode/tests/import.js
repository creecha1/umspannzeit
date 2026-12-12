/* ================= Ziele importieren (Text, Datei, Link) ================= */
// Alles passiert lokal im Browser. Nur beim Laden eines Links wird diese eine Adresse abgerufen.
const ST_KEY=/(straße|strasse|str\.|weg|allee|platz|ring|damm|chaussee|gang|koppel|redder|deich|stieg|twiete|kamp|berg|tal|ufer|markt|hof|feld|moor|park|zeile|horst|holz|wiese|siedlung|bahn|brücke|kai|lohe|au|grund)$/i;
const ST_PRE=/^(am|an|auf|im|in|zum|zur|zu|der|dem|den|die|des|alte|alter|altes|neue|neuer|neues|großer|große|kleiner|kleine|hinter|hinterm|vor|vorm|über|unter|bei|beim|hohe|hoher|lange|langer|st\.?)$/i;
const NOISE=/^(tel|telefon|fax|e-?mail|mail|www\.|http|mobil|ansprechpartner|öffnungszeiten)/i;
function splitRow(l,sep){
  if(sep!==",") return l.split(sep).map(x=>x.trim().replace(/^"(.*)"$/,"$1"));
  const out=[];let cur="",q=false;
  for(let i=0;i<l.length;i++){const ch=l[i];
    if(ch==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q}
    else if(ch===","&&!q){out.push(cur.trim());cur=""}
    else cur+=ch;}
  out.push(cur.trim());return out;
}
function detectSep(lines){
  if(lines.length<2) return lines.length===1&&lines[0].split("\t").length>2?"\t":null;
  const share=c=>lines.filter(l=>l.includes(c)).length/lines.length;
  if(share("\t")>=.5) return "\t";
  if(share(";")>=.6 && lines.every(l=>!/\d{5}\s+\S+\s*;?\s*$/.test(l)||l.split(";").length>2)) return ";";
  if(/(name|bezeichnung|plz|stra(ß|ss)e|ort|adresse)/i.test(lines[0]) && lines[0].split(",").length>=3 && share(",")>=.8) return ",";
  return null;
}
function splitStreet(txt){ // "UW Audorf Dorfstraße 5" -> {pre:"UW Audorf", street:"Dorfstraße", nr:"5"}
  txt=txt.trim(); let nr="";
  const m=txt.match(/^(.*?[A-Za-zÄÖÜäöüß.)])\s+(\d{1,4}\s?[a-zA-Z]?(?:\s?[-\/]\s?\d{1,4}\s?[a-zA-Z]?)?)$/);
  let body=txt; if(m){body=m[1];nr=m[2].replace(/\s+/g,"")}
  const w=body.split(" "); let k=-1;
  for(let i=0;i<w.length;i++){ if(ST_KEY.test(w[i])){k=i;break} }
  if(k<0) return m?{pre:"",street:body,nr}:null;
  let st=k; if(/^(straße|strasse|str\.|weg|allee|platz|ring|damm|chaussee)$/i.test(w[k])&&k>0) st=k-1;
  while(st>0 && ST_PRE.test(w[st-1])) st--;
  return {pre:w.slice(0,st).join(" "),street:w.slice(st).join(" "),nr};
}
function parseFree(s){
  s=s.replace(/\s+/g," ").trim(); if(!s||NOISE.test(s)) return null;
  const it={name:"",street:"",plz:"",ort:""};
  const m=s.match(/(?:^|[\s,;])(?:D-)?(\d{5})\s+([A-Za-zÄÖÜäöüß][^,;|]*)/);
  if(m){it.plz=m[1];it.ort=m[2].trim().replace(/[.,]$/,"");s=(s.slice(0,m.index)+" "+s.slice(m.index+m[0].length)).trim()}
  let parts=s.split(/\s*[,;|]\s*/).map(x=>x.trim()).filter(Boolean);
  let si=-1,sp=null;
  for(let i=parts.length-1;i>=0;i--){const r=splitStreet(parts[i]); if(r&&(r.nr||ST_KEY.test(r.street.split(" ").pop()))){si=i;sp=r;break}}
  if(sp){ it.street=(sp.street+(sp.nr?" "+sp.nr:"")).trim(); parts.splice(si,1,...(sp.pre?[sp.pre]:[])); }
  it.name=parts.join(", ").replace(/^[-–:\s]+|[-–:\s]+$/g,"");
  if(!it.name&&!it.street&&!it.plz) return null;
  return it;
}
function fromTable(rows){
  const h=rows[0].map(x=>x.toLowerCase().trim());
  const find=rx=>h.findIndex(x=>rx.test(x));
  const ix={name:find(/name|bezeichnung|anlage|umspann|standort|objekt|station|^uw\b|^ziel/),
    street:find(/stra(ß|ss)e|^str\.?$|adresse|anschrift/), nr:find(/^(nr\.?|haus-?nr\.?|hausnummer|hnr)$/),
    plz:find(/plz|postleitzahl|^zip/), ort:find(/^ort|stadt|gemeinde|^city|^ortschaft/)};
  const hasHead=[ix.street,ix.plz,ix.ort].some(i=>i>=0);
  if(!hasHead) return rows.map(r=>parseFree(r.filter(Boolean).join(", "))).filter(Boolean);
  return rows.slice(1).map(r=>{
    const g=i=>i>=0?(r[i]||"").trim():"";
    if(!r.some(x=>x&&x.trim())) return null;
    let it={name:g(ix.name),street:(g(ix.street)+(ix.nr>=0&&g(ix.nr)?" "+g(ix.nr):"")).trim(),plz:g(ix.plz),ort:g(ix.ort)};
    if(it.street&&(!it.plz||!it.ort)){const p=parseFree(it.street); if(p){it.street=p.street||it.street;it.plz=it.plz||p.plz;it.ort=it.ort||p.ort;if(!it.name&&p.name)it.name=p.name}}
    if(/^\d{4}$/.test(it.plz)) it.plz="0"+it.plz;
    return it;
  }).filter(Boolean);
}
function parseAddrText(txt){
  txt=String(txt||"").replace(/\r/g,"").replace(/ /g," ");
  const lines=txt.split("\n").map(l=>l.trim());
  const nz=lines.filter(Boolean); if(!nz.length) return [];
  const sep=detectSep(nz);
  if(sep) return fromTable(nz.map(l=>splitRow(l,sep)));
  const hasPlz=l=>/(?:^|[\s,;])(?:D-)?\d{5}\s+[A-Za-zÄÖÜäöüß]/.test(l);
  if(!nz.some(hasPlz)) return nz.map(parseFree).filter(Boolean); // reine Namensliste
  const out=[];let cur=[];
  const flush=()=>{if(cur.length){const p=parseFree(cur.join(", "));if(p)out.push(p)}cur=[]};
  for(const l of lines){
    if(!l){flush();continue}
    if(NOISE.test(l)) continue;
    cur.push(l); if(hasPlz(l)) flush();
  }
  flush(); return out;
}
function checkSite(it){
  const miss=[],warn=[];
  if(!it.name.trim()) miss.push("Name");
  if(!it.street.trim()) miss.push("Straße");
  else if(!/\d/.test(it.street)) warn.push("keine Hausnummer");
  if(!it.plz.trim()) miss.push("PLZ"); else if(!/^\d{5}$/.test(it.plz.trim())) miss.push("PLZ ungültig");
  else if(!/^2[0-5]/.test(it.plz.trim())) warn.push("PLZ nicht in S-H?");
  if(!it.ort.trim()) miss.push("Ort");
  const dup=it.name.trim()&&S.sites.some(x=>x.n.toLowerCase()===it.name.trim().toLowerCase());
  return {miss,warn,dup,ok:!miss.length};
}
/* --- Office-Dateien lokal entpacken (xlsx/docx sind ZIP-Archive) --- */
async function unzip(buf){
  const d=new DataView(buf),u=new Uint8Array(buf),files={};
  let e=-1; for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--){if(d.getUint32(i,true)===0x06054b50){e=i;break}}
  if(e<0) throw new Error("kein ZIP");
  let p=d.getUint32(e+16,true); const n=d.getUint16(e+10,true);
  for(let k=0;k<n;k++){
    const meth=d.getUint16(p+10,true),csz=d.getUint32(p+20,true),nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),off=d.getUint32(p+42,true);
    const name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
    const lo=off+30+d.getUint16(off+26,true)+d.getUint16(off+28,true);
    files[name]={meth,data:u.subarray(lo,lo+csz)}; p+=46+nl+xl+cl;
  }
  return async name=>{const f=files[name]; if(!f) return null;
    if(f.meth===0) return new TextDecoder().decode(f.data);
    const s=new Blob([f.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(s).text();};
}
const xmlDoc=t=>new DOMParser().parseFromString(t,"application/xml");
async function xlsxToText(buf){
  const get=await unzip(buf);
  const ss=[]; const sst=await get("xl/sharedStrings.xml");
  if(sst){const x=xmlDoc(sst);for(const si of x.getElementsByTagName("si")){ss.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join(""))}}
  const sh=await get("xl/worksheets/sheet1.xml"); if(!sh) throw new Error("kein Tabellenblatt");
  const col=r=>{let c=0;for(const ch of r.replace(/\d+/g,""))c=c*26+ch.charCodeAt(0)-64;return c-1};
  return [...xmlDoc(sh).getElementsByTagName("row")].map(row=>{const cells=[];
    for(const c of row.getElementsByTagName("c")){const t=c.getAttribute("t"),v=c.getElementsByTagName("v")[0];
      let val=t==="s"&&v?ss[+v.textContent]:t==="inlineStr"?[...c.getElementsByTagName("t")].map(x=>x.textContent).join(""):(v?v.textContent:"");
      cells[col(c.getAttribute("r")||"A")]=String(val||"").replace(/[\t\n]/g," ");}
    return Array.from(cells,x=>x||"").join("\t");}).join("\n");
}
async function docxToText(buf){
  const get=await unzip(buf); const doc=await get("word/document.xml"); if(!doc) throw new Error("kein Word-Text");
  const x=xmlDoc(doc); const body=x.getElementsByTagName("w:body")[0]; const out=[];
  const ptext=p=>[...p.getElementsByTagName("w:t")].map(t=>t.textContent).join("");
  for(const el of body.children){
    if(el.nodeName==="w:p") out.push(ptext(el));
    else if(el.nodeName==="w:tbl") for(const tr of el.getElementsByTagName("w:tr")) out.push([...tr.getElementsByTagName("w:tc")].map(tc=>[...tc.getElementsByTagName("w:p")].map(ptext).join(" ").trim()).join("\t"));
  }
  return out.join("\n");
}
function htmlToText(html){
  const d=new DOMParser().parseFromString(html,"text/html");
  d.querySelectorAll("script,style,nav,header,footer").forEach(x=>x.remove());
  d.querySelectorAll("tr").forEach(tr=>{tr.replaceWith(d.createTextNode("\n"+[...tr.children].map(td=>td.textContent.replace(/\s+/g," ").trim()).join("\t")+"\n"))});
  d.querySelectorAll("br").forEach(b=>b.replaceWith("\n"));
  d.querySelectorAll("p,div,li,h1,h2,h3,h4,address").forEach(b=>b.append("\n"));
  return d.body?d.body.textContent:"";
}
async function bufToText(buf,name,type){
  const u=new Uint8Array(buf.slice(0,4)); const isZip=u[0]===0x50&&u[1]===0x4b;
  name=(name||"").toLowerCase(); type=type||"";
  if(isZip){ const get=await unzip(buf); if(await get("xl/workbook.xml")) return xlsxToText(buf); if(await get("word/document.xml")) return docxToText(buf); throw new Error("Unbekanntes Format"); }
  if(u[0]===0x25&&u[1]===0x50) throw new Error("pdf");
  let t=new TextDecoder("utf-8").decode(buf); if(t.includes("�")) t=new TextDecoder("windows-1252").decode(buf);
  if(/html/.test(type)||/\.html?$/.test(name)||/^\s*<(!doctype|html)/i.test(t)) t=htmlToText(t);
  return t;
}
function linkFix(url){
  const g=url.match(/docs\.google\.com\/spreadsheets\/d\/([^/]+)/); if(g) return `https://docs.google.com/spreadsheets/d/${g[1]}/export?format=csv`;
  const d=url.match(/docs\.google\.com\/document\/d\/([^/]+)/); if(d) return `https://docs.google.com/document/d/${d[1]}/export?format=txt`;
  if(/dropbox\.com/.test(url)) return url.replace(/[?&]dl=0/,"").replace(/\?$/,"")+(url.includes("?")?"&":"?")+"dl=1";
  const gh=url.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/(.+)$/); if(gh) return `https://raw.githubusercontent.com/${gh[1]}/${gh[2]}`;
  return url;
}
function importSites(){
  let items=[];
  const PDFMSG="PDF kann die App nicht direkt lesen. Öffne das PDF, markiere die Adressen, kopiere sie und füge sie oben ins Textfeld ein.";
  const step1=()=>openSheet(`<div class="list">
    <h3>📥 Ziele importieren</h3>
    <div class="small muted" style="margin:-6px 2px 10px">Aus einer Liste, Tabelle oder Webseite. Die App sucht Name, Straße, PLZ und Ort heraus und prüft, ob die Adressen vollständig sind.</div>
    <label>Text einfügen (aus Excel, Word, PDF, E-Mail …)</label>
    <textarea id="imT" rows="6" placeholder="UW Musterdorf, Dorfstraße 5, 24123 Musterdorf&#10;UW Beispielhof, Am Umspannwerk 1, 25456 Beispielhof"></textarea>
    <div class="grid2" style="margin-top:10px"><button class="ghost" id="imF">📄 Datei wählen</button><button class="primary" id="imGo">Prüfen</button></div>
    <input type="file" id="imFile" accept=".csv,.txt,.tsv,.xlsx,.docx,.html,.htm,text/*" style="display:none">
    <label style="margin-top:14px">…oder Link zu einer Liste</label>
    <div style="display:flex;gap:8px"><input id="imU" type="url" placeholder="https://…" style="flex:1"><button class="ghost" id="imL" style="width:auto;padding:0 14px">Laden</button></div>
    <div class="small muted" style="margin-top:8px">Dateien: Excel (.xlsx), Word (.docx), CSV, Text. Links: Google-Tabellen/-Dokumente (freigegeben), Webseiten, CSV. Die Datei wird nur auf diesem Gerät gelesen. Beim Link ruft das iPhone nur diese eine Adresse ab.</div>
    <div class="small" id="imMsg" style="margin-top:8px;color:var(--warn)"></div>
  </div>`,b=>{
    const T=b.querySelector("#imT"),msg=t=>b.querySelector("#imMsg").textContent=t||"";
    const go=txt=>{items=parseAddrText(txt);if(!items.length){msg("Keine Adressen erkannt. Tipp: eine Adresse pro Zeile, z. B. „Name, Straße 1, 24103 Ort“.");return}step2()};
    b.querySelector("#imGo").onclick=()=>go(T.value);
    b.querySelector("#imF").onclick=()=>b.querySelector("#imFile").click();
    b.querySelector("#imFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;msg("Lese Datei…");
      try{const t=await bufToText(await f.arrayBuffer(),f.name,f.type);T.value=t.slice(0,20000);msg("");go(t)}
      catch(err){msg(err.message==="pdf"?PDFMSG:"Datei konnte nicht gelesen werden ("+err.message+"). Inhalt kopieren und oben einfügen.")}};
    b.querySelector("#imL").onclick=async()=>{let u=b.querySelector("#imU").value.trim();if(!/^https?:\/\//.test(u)){msg("Bitte einen vollständigen Link mit https:// eingeben.");return}
      msg("Lade…");
      try{const r=await fetch(linkFix(u));if(!r.ok)throw new Error("HTTP "+r.status);
        const t=await bufToText(await r.arrayBuffer(),u,r.headers.get("content-type"));T.value=t.slice(0,20000);msg("");go(t)}
      catch(err){msg(err.message==="pdf"?PDFMSG:"Link konnte nicht geladen werden. Viele Seiten blockieren das Abrufen aus anderen Apps. Öffne den Link, kopiere die Adressen und füge sie oben ein.")}};
  });
  const step2=()=>{
    items.forEach(it=>{if(it.sel==null){const c=checkSite(it);it.sel=!c.dup&&!!it.name}});
    const row=(it,i)=>{const c=checkSite(it);
      const st=c.dup?`<span class="chip">schon vorhanden</span>`:c.ok&&!c.warn.length?`<span class="chip ok">✓ vollständig</span>`:c.ok?`<span class="chip warn">⚠ ${c.warn.join(", ")}</span>`:`<span class="chip warn">fehlt: ${c.miss.join(", ")}${c.warn.length?" · "+c.warn.join(", "):""}</span>`;
      return `<div class="card imrow" data-r="${i}" style="padding:10px 12px;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:8px"><label class="sw" style="flex:none"><input type="checkbox" data-sel="${i}" ${it.sel?"checked":""}><span></span></label><span class="st" style="flex:1;text-align:right">${st}</span></div>
        <input data-f="name" data-i="${i}" value="${esc(it.name)}" placeholder="Name *" style="margin-top:8px">
        <input data-f="street" data-i="${i}" value="${esc(it.street)}" placeholder="Straße Hausnr. *" style="margin-top:6px">
        <div style="display:flex;gap:6px;margin-top:6px"><input data-f="plz" data-i="${i}" value="${esc(it.plz)}" placeholder="PLZ *" inputmode="numeric" style="width:90px;flex:none"><input data-f="ort" data-i="${i}" value="${esc(it.ort)}" placeholder="Ort *" style="flex:1"></div>
      </div>`};
    const summ=()=>{const cs=items.map(checkSite);const ok=cs.filter(c=>c.ok&&!c.dup).length,bad=cs.filter(c=>!c.ok&&!c.dup).length,dup=cs.filter(c=>c.dup).length;
      return `${items.length} gefunden · <b style="color:var(--ok,#2ecc71)">${ok} vollständig</b>${bad?` · <b style="color:var(--warn)">${bad} unvollständig</b>`:""}${dup?` · ${dup} schon vorhanden`:""}`};
    openSheet(`<div class="list">
      <h3>Gefundene Ziele prüfen</h3>
      <div class="small" id="imSum" style="margin:-6px 2px 10px">${summ()}</div>
      <div class="small muted" style="margin:0 2px 10px">Fehlendes direkt ergänzen. Nur angehakte Ziele werden übernommen.</div>
      ${items.map(row).join("")}
    </div>
    <div class="grid2" style="margin-top:10px"><button class="ghost" id="imBack">‹ Zurück</button><button class="primary" id="imOk"></button></div>`,b=>{
      const upd=()=>{const n=items.filter(it=>it.sel&&it.name.trim()).length;b.querySelector("#imOk").textContent=`${n} übernehmen`;b.querySelector("#imOk").disabled=!n;b.querySelector("#imSum").innerHTML=summ()};
      b.querySelectorAll("[data-f]").forEach(inp=>inp.oninput=()=>{const it=items[+inp.dataset.i];it[inp.dataset.f]=inp.value;
        const c=checkSite(it);const r=b.querySelector(`[data-r="${inp.dataset.i}"] .st`);
        r.innerHTML=c.dup?`<span class="chip">schon vorhanden</span>`:c.ok&&!c.warn.length?`<span class="chip ok">✓ vollständig</span>`:c.ok?`<span class="chip warn">⚠ ${c.warn.join(", ")}</span>`:`<span class="chip warn">fehlt: ${c.miss.join(", ")}</span>`;upd()});
      b.querySelectorAll("[data-sel]").forEach(cb=>cb.onchange=()=>{items[+cb.dataset.sel].sel=cb.checked;upd()});
      b.querySelector("#imBack").onclick=step1;
      b.querySelector("#imOk").onclick=()=>{let n=0,u=0;
        items.filter(it=>it.sel&&it.name.trim()).forEach(it=>{const name=it.name.trim(),addr=[it.street.trim(),[it.plz.trim(),it.ort.trim()].filter(Boolean).join(" ")].filter(Boolean).join(", ");
          const ex=S.sites.find(x=>x.n.toLowerCase()===name.toLowerCase());
          if(ex){ if(addr){ex.addr=addr;ex.o=ex.o||it.ort.trim();u++} } else {S.sites.push({n:name,o:it.ort.trim(),addr});n++}});
        save();closeSheet();render();toast(`${n} Ziele übernommen${u?`, ${u} aktualisiert`:""}`);};
      upd();
    });
  };
  step1();
}
