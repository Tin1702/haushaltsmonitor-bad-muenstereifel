"use strict";
/* Neue Ansichten und Bausteine des Haushaltsmonitors: Suche, Startseite, Rücklage, Haushalt ausgleichen, Datenbank,
   Zahlen unter jeder Grafik, CSV und Sortierung an jeder Tabelle.
   Wird vor dem Hauptskript in index.html geladen und nutzt dessen Funktionen erst beim Aufruf. */

/* ============ Allgemeine Rücklage: Haushaltsplan 2027 (Entwurf), Vorbericht, PDF-Seite 52, Stand jeweils 31.12. ============ */
const RUECKLAGE={2007:94099145.38,2008:93704768.28,2009:90025748.37,2010:80278424.54,2011:73148871.04,2012:67286827.24,2013:62891019.43,2014:57359727.96,2015:55343386.30,2016:52168844.53,2017:50187210.37,2018:48124897.43,2019:47879708.77,2020:45196017.26,2021:43084392.43,2022:43048055.54,2023:43008800.62,2024:36981498.86,2025:33572322.46,2026:27129686.46,2027:21717321.46,2028:19852679.46,2029:18705156.46,2030:17228894.46};

const norm=s=>String(s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[–—-]/g," ").replace(/\s+/g," ").trim();
const hashTeil=()=>{ const h=location.hash.slice(1), i=h.indexOf("/"); if(i<0) return ""; try{ return decodeURIComponent(h.slice(i+1)); }catch(e){ return ""; } };
const hashSetzen=(v,t)=>{ if(curView()===v) history.replaceState(null,"","#"+v+(t?"/"+encodeURIComponent(t).replace(/%3D/g,"=").replace(/%26/g,"&"):"")); };
const spaeter=f=>{ const zurueck=ZIEL!=null; setTimeout(()=>zurueck||f(),80); };
const sanft=()=>matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth";

/* ============ Suche über alle Inhalte ============ */
const SYNONYM={schwimmbad:"eifelbad",freibad:"eifelbad",hallenbad:"eifelbad",sauna:"eifelbad",muell:"abfall",abfall:"abfallwirtschaft",schulden:"liquiditaetskredit",kredit:"zinsen",fluechtlinge:"gefluechtete",asyl:"asylbewerber",kindergarten:"kitas",kita:"tageseinrichtungen",ogs:"ganztag",wasser:"hochwasser",flut:"wiederaufbau",strassen:"strasse",grundsteuer:"grundsteuer b",rathaus:"verwaltung",defizit:"fehlbetrag",minus:"fehlbetrag",sparen:"haushaltssicherung",pleite:"ruecklage",ueberschuldung:"ruecklage",tourist:"tourismus",kreis:"kreisumlage",bus:"oepnv",nahverkehr:"oepnv",gehalt:"personal",mitarbeiter:"personal",stellen:"personal",hund:"hundesteuer",parken:"parkraum",friedhof:"friedhoefe",spielplatz:"spielplaetze",turnhalle:"sporthallen",buecher:"buecherei",download:"datenbank",csv:"datenbank",excel:"datenbank"};
const ORTE=[["Arloff",1054],["Bad Münstereifel",3799],["Bergrath",95],["Berresheim",84],["Effelsberg",151],["Eichen",57],["Eicherscheid",760],["Ellesheim",95],["Esch",231],["Eschweiler",546],["Gilsdorf",107],["Hilterscheid",142],["Hohn",335],["Holzem",271],["Honerath",49],["Houverath",699],["Hummerzheim",125],["Hünkhoven",41],["Iversheim",1298],["Kalkar",404],["Kirspenich",1461],["Kolvenbach",54],["Langscheid",119],["Lanzerath",97],["Lethert",176],["Limbach",87],["Lingscheiderhof",20],["Mahlberg",610],["Maulbach",154],["Mutscheid",93],["Neichen",35],["Nitterscheid",165],["Nöthen",686],["Odesheim",159],["Ohlerath",159],["Reckerscheid",117],["Rodert",431],["Rupperath",421],["Sasserath",213],["Scheuerheck",137],["Scheuren",157],["Schönau",843],["Soller",105],["Vollmert",33],["Wald",641],["Weißenstein",7],["Willerscheid",140],["Witscheiderhof",139]]; /* Einwohner je Ortschaft, Melderegister Ende 2021; füllt umbau.py aus data-stadt.js */
let SUCH=null, SUCHV=null;
function suchIndex(){
  if(SUCH&&SUCHV===!!D.full) return SUCH;
  const L=[], add=(art,t,s,h,g,x)=>L.push({art,t,s,h,g,n:norm(t),w:norm(t+" "+(s||"")+" "+(x||""))});
  ORDER.einfach.forEach(id=>{ const v=VIEWS.find(x=>x[0]===id); add("Seite",NAVT[id],v[1]||v[3],"#"+id,9,(v[2]||"")+" "+(v[4]||"")+(id==="ruecklage"?" Schulden pleite Überschuldung Eigenkapital":"")); });
  ORTE.forEach(([n,p])=>add("Ort",n,nf0.format(p)+" Einwohner Ende 2021","#stadt/"+encodeURIComponent(n),7,"Dorf Ortschaft Einwohner"));
  FAELLE.forEach(f=>add("Thema",f.t,f.s,"#faelle/"+f.id,8));
  Object.entries(D.produkte).filter(([,p])=>p.e==="Produkt").forEach(([c,p])=>{ const v=netto(c); add("Aufgabe",p.n,(v?saldoW(v,"Zuschuss 2027:","Überschuss 2027:"):"")+" · "+p.pbn,"#produkte/"+c,6,c); });
  D.inv.filter(m=>m.v["2027"]).forEach(m=>{ const a=m.v["2027"].aus||{}; add("Bauvorhaben",m.b.replace(/\s+/g," "),(a.A2027?mio(a.A2027)+" im Jahr 2027":a.P2028?mio(a.P2028)+" im Jahr 2028":"im Haushalt 2027")+" · "+m.nr,"#investitionen/"+m.nr,5); });
  if(D.hsk) D.hsk.filter(h=>h.doc==="Haushalt_2027"&&h.liste==="Maßnahmen").forEach(h=>add("Sparmaßnahme",h.bez,h.nr+(h.produkt?" · "+h.produkt:""),"#hsk/"+h.nr,4));
  Object.entries(GLOSS).forEach(([k,t])=>add("Begriff",k,t,"#glossar/"+encodeURIComponent(k),3));
  D.items.filter(i=>i.p==="Ergebnisplan"&&i.c==="GESAMT"&&i.k).forEach(i=>{ const v=v27(i); add("Konto",i.b,i.k+(v?" · Plan 2027: "+(Math.abs(v)<1e5?eur(v):mio(v)):""),"#daten/"+encodeURIComponent("p=0&c=GESAMT&k="+i.k),2); });
  SUCHV=!!D.full; return SUCH=L;
}
/* Tippfehler: ein bis zwei falsche oder fehlende Buchstaben am Wortanfang */
function abstand(a,b){ let v=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ const n=[i]; for(let j=1;j<=b.length;j++) n[j]=Math.min(n[j-1]+1,v[j]+1,v[j-1]+(a[i-1]===b[j-1]?0:1)); v=n; } return v; }
function aehnlich(q){
  const W=new Map(Object.keys(SYNONYM).map(x=>[x,1])); suchIndex().forEach(e=>e.g>2&&e.n.split(/[^a-z0-9]+/).forEach(x=>x.length>3&&W.set(x,1)));
  return norm(q).split(" ").filter(Boolean).map(x=>{ if(x.length<5||/\d/.test(x)) return x; let bw=x,bd=x.length>7?3:2; for(const k of W.keys()){ if(k[0]!==x[0]) continue; const d=Math.min(...abstand(x,k.slice(0,x.length+2)).slice(Math.max(1,x.length-2))); if(d<bd||(d===bd&&bw!==x&&k.length<bw.length)){ bd=d; bw=k; } } return bw; }).join(" ");
}
function suchen(q,streng){
  const w=norm(q).split(" ").filter(Boolean); if(!w.length) return [];
  if(!streng){ const L=suchen(q,true); if(L.length) return L; const a=aehnlich(q); return a!==norm(q)?suchen(a,true):L; }
  const al=w.map(x=>SYNONYM[x]?[x,SYNONYM[x]]:[x]);
  return suchIndex().map(e=>{ let s=0;
    for(const a of al){ let b=0; for(const x of a){ const i=e.n.indexOf(x); if(e.n===x) b=Math.max(b,60); else if(i===0) b=Math.max(b,40); else if(i>0) b=Math.max(b,e.n[i-1]===" "?30:14); else if((" "+e.w).includes(" "+x)) b=Math.max(b,9); else if(x.length>3&&e.w.includes(x)) b=Math.max(b,4); } if(!b) return null; s+=b; }
    return {e,s:s+e.g*2}; }).filter(Boolean).sort((a,b)=>b.s-a.s||a.e.t.length-b.e.t.length).map(x=>x.e);
}
let sucheNr=0;
function sucheEin(host,gross){
  const id="s"+(++sucheNr);
  host.classList.add("suche"); if(gross) host.classList.add("gross");
  host.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/></svg>
    <input type="search" id="${id}" role="combobox" aria-expanded="false" aria-controls="${id}l" aria-autocomplete="list" autocomplete="off" spellcheck="false" aria-label="Haushalt durchsuchen" placeholder="${gross?(innerWidth<700?"Zum Beispiel: eifelbad":"Was möchten Sie wissen? Zum Beispiel: eifelbad"):"Suchen"}"><ul id="${id}l" role="listbox" aria-label="Treffer" hidden></ul>`;
  const inp=host.querySelector("input"), ul=host.querySelector("ul"); let R=[], cur=-1, geladen=false;
  const zu=()=>{ ul.hidden=true; inp.setAttribute("aria-expanded","false"); inp.removeAttribute("aria-activedescendant"); cur=-1; };
  const zeigen=()=>{ const q=inp.value.trim(); if(q.length<2||!D) return zu();
    const all=suchen(q); R=all.slice(0,9).map(e=>e);
    R.push({art:"Datenbank",t:`„${q}“ in allen Konten suchen`,s:"für Fachleute, mit Seitenangabe und Download",h:"#daten/"+encodeURIComponent("q="+q)});
    ul.innerHTML=(all.length?"":`<li class="leer" role="presentation">Kein direkter Treffer.</li>`)+R.map((e,i)=>`<li role="option" id="${id}o${i}" data-i="${i}" aria-selected="${i===cur}"><span><b>${esc(e.t)}</b><small>${esc((e.s||"").slice(0,110))}</small></span><em>${e.art}</em></li>`).join("");
    ul.hidden=false; inp.setAttribute("aria-expanded","true"); };
  const weiter=d=>{ if(ul.hidden) return zeigen(); cur=(cur+d+R.length)%R.length; ul.querySelectorAll("[role=option]").forEach((l,i)=>{ l.setAttribute("aria-selected",i===cur); if(i===cur) l.scrollIntoView({block:"nearest"}); }); inp.setAttribute("aria-activedescendant",id+"o"+cur); };
  const los=i=>{ const e=R[i]; if(!e) return; inp.value=""; zu(); inp.blur(); if(location.hash===e.h) nav(); else location.hash=e.h; };
  inp.oninput=()=>{ cur=-1; zeigen(); };
  inp.onfocus=()=>{ if(!geladen&&D&&!D.full){ geladen=true; loadFull().then(()=>{ if(document.activeElement===inp&&inp.value) zeigen(); }).catch(()=>{}); } if(inp.value) zeigen(); };
  inp.onkeydown=e=>{ if(e.key==="ArrowDown"){ e.preventDefault(); weiter(1); } else if(e.key==="ArrowUp"){ e.preventDefault(); weiter(-1); } else if(e.key==="Enter"){ e.preventDefault(); if(ul.hidden) zeigen(); if(!ul.hidden) los(cur<0?0:cur); } else if(e.key==="Escape"){ zu(); } };
  inp.onblur=()=>setTimeout(zu,150);
  ul.onpointerdown=e=>e.preventDefault();
  ul.onclick=e=>{ const l=e.target.closest("[data-i]"); if(l) los(+l.dataset.i); };
}
document.addEventListener("keydown",e=>{ if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
  const i=[...document.querySelectorAll(".suche input")].find(x=>x.offsetParent&&getComputedStyle(x).visibility!=="hidden"); if(i){ e.preventDefault(); i.focus(); } });

/* ============ Stadt und Dörfer ============ */
function vStadt(el){
  el.innerHTML=`<div class="nacht unterseite">${kopfHTML("stadt")}</div><div id="gStadt"></div>${tiefHTML()}`; kopfAn();
  const host=document.getElementById("gStadt"), ort=hashTeil(); grafik(host,"stadt");
  /* Adresse #stadt/Kalkar wählt den Ort aus, jede Auswahl steht in der Adresse */
  host.addEventListener("ort",e=>hashSetzen("stadt",e.detail));
  let n=0; const t=setInterval(()=>{ const s=host.shadowRoot||(host.firstElementChild||{}).shadowRoot, o=s&&s.getElementById("ortSel");
    if(!host.isConnected||++n>60) return clearInterval(t); if(!o) return; clearInterval(t);
    if(ort&&[...o.options].some(x=>x.value===ort)){ o.value=ort; o.dispatchEvent(new Event("change")); } },100);
}

/* ============ Wie lange reicht die Rücklage? ============ */
function vRuecklage(el){
  const z28=Z(28), F=y=>-cur(z28,y), schnitt=[2021,2022,2023,2024,2025].reduce((s,y)=>s+F(y),0)/5;
  const P=[["plan","Laut Plan bis 2030",null],["mittel","Wie im Schnitt 2021 bis 2025",schnitt],["j24","Wie 2024",F(2024)],["j27","Wie im Plan 2027",F(2027)]];
  let art="plan", wert=Math.round(F(2027)/1e5)*1e5;
  el.innerHTML=`<div class="view-head"><div><div class="eyebrow">Eigenkapital 2007 bis 2030</div><h2>Wie lange reicht die Rücklage?</h2>
    <p>Jeder ${gl("Fehlbetrag")} verkleinert die ${gl("Allgemeine Rücklage","allgemeine Rücklage")}, den größten Teil des Eigenkapitals der Stadt. Wählen Sie, wie es ab 2028 weitergeht, und sehen Sie, wann sie rechnerisch aufgebraucht wäre.</p></div></div>
  <section class="panel"><header><div><h3 id="rkT" aria-live="polite"></h3><p>Stand der allgemeinen Rücklage jeweils am 31.12. in Mio. €</p></div></header>
    <div class="wahl" role="group" aria-label="Annahme ab 2028">${P.map(p=>`<button type="button" data-a="${p[0]}"><b>${p[1]}</b><span>${p[2]==null?"1,1 bis 1,9 Mio. € Fehlbetrag im Jahr":mioA(p[2])+" Fehlbetrag im Jahr"}</span></button>`).join("")}</div>
    <label class="regler"><span>Eigene Annahme: Fehlbetrag pro Jahr ab 2028</span><output id="rkO"></output><input id="rkR" type="range" min="0" max="10000000" step="100000"></label>
    <div class="legend"><span><i class="sq" style="background:var(--ink-2)"></i>Ist (bis 2025)</span><span><i class="sq" style="background:var(--s1)"></i>Plan der Stadt</span><span><i class="sq" style="background:var(--s4)"></i>Rechenbeispiel</span></div>
    <div class="chart tall"><canvas id="cRk"></canvas></div>
    <p class="note" id="rkN"></p></section>
  <div class="grid g2"><section class="panel"><header><div><h3>Was die Rücklage ist</h3></div></header><ul class="facts">
      <li>Sie ist kein Sparkonto. Sie zeigt, um wie viel das Vermögen der Stadt (vor allem Straßen, Gebäude und Grundstücke) höher ist als ihre Schulden und Rückstellungen.</li>
      <li>Eine aufgebrauchte Rücklage heißt deshalb nicht, dass am nächsten Tag kein Geld mehr da ist. Zahlungsfähig bleibt die Stadt über Einzahlungen und ${gl("Liquiditätskredit","Liquiditätskredite")}.</li>
      <li>Ist das Eigenkapital ganz verbraucht, ist die Stadt überschuldet. Das verbietet die Gemeindeordnung NRW (§ 75 Abs. 7).</li></ul></section>
    <section class="panel"><header><div><h3>Was die Zahlen zeigen</h3></div></header><ul class="facts">
      <li>Von ${mioA(RUECKLAGE[2007])} Ende 2007 waren Ende 2025 noch ${mioA(RUECKLAGE[2025])} übrig.</li>
      <li>Allein 2026 und 2027 sollen laut Plan zusammen ${mioA(F(2026)+F(2027))} entnommen werden.</li>
      <li>Der Plan sieht Ende 2030 noch ${mioA(RUECKLAGE[2030])} vor. Danach soll der Fehlbetrag weiter sinken und 2033 null erreichen.</li>
      <li>Die Ergebnisse 2022 bis 2025 fielen jedes Jahr besser aus als geplant. Ob das so bleibt, lässt sich aus dem Plan nicht ablesen.</li></ul>
      <p class="small muted" style="margin:12px 0 0">Quelle: Haushaltsplan 2027 (Entwurf), Vorbericht, PDF-Seite 52. Ab 2028 mit eigener Annahme: eigene Berechnung.</p></section></div>`;
  const draw=()=>{
    const plan=art==="plan", w=plan?null:wert, bis=plan?2030:2045, ys=[]; for(let y=2007;y<=bis;y++) ys.push(y);
    const v={...RUECKLAGE}; let leer=null;
    if(!plan) for(let y=2028;y<=bis;y++){ v[y]=v[y-1]-w; if(v[y]<=0&&leer==null) leer=y; if(v[y]<0) v[y]=0; }
    const zeig=leer?ys.filter(y=>y<=leer+1):ys;
    document.getElementById("rkT").textContent=plan?`Laut Plan bleiben Ende 2030 noch ${mioA(v[2030])} von einst ${mioA(v[2007])}`:w===0?`Ohne weitere Fehlbeträge bliebe die Rücklage bei ${mioA(v[2027])}`:leer?`Bei ${mioA(w)} Fehlbetrag im Jahr wäre die Rücklage ${leer} aufgebraucht`:`Bei ${mioA(w)} Fehlbetrag im Jahr reicht die Rücklage über 2045 hinaus`;
    document.getElementById("rkO").textContent=plan?"nach Plan":mioA(wert); document.getElementById("rkR").value=wert;
    el.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===art));
    document.getElementById("rkN").textContent=plan?"Bis 2025 Ist (2025 vorläufig), 2026 bis 2030 Plan der Stadt.":"Das ist eine einfache Rechnung mit jedes Jahr gleichem Fehlbetrag, keine Prognose. Ausgangspunkt ist der geplante Stand Ende 2027.";
    yUnit="mio"; const lab=zeig.map((y,i)=>(innerWidth<700?[2007]:[2007,2015,2025,2027]).includes(y)||y===(leer?leer-1:zeig.at(-1))?i:-1).filter(i=>i>=0);
    const o=baseOpts(); o.scales.y.min=0; o.scales.y.grace="8%"; o.plugins.tooltip.callbacks={label:c=>" "+mio(c.raw)};
    mk("cRk",{type:"bar",data:{labels:zeig,datasets:[{label:"Allgemeine Rücklage",data:zeig.map(y=>v[y]),backgroundColor:zeig.map(y=>y<=2025?css("--ink-2"):plan||y<=2027?css("--s1"):css("--s4")),borderRadius:3,maxBarThickness:40}]},options:o,plugins:[barLabels(lab,x=>nf1.format(x/1e6))]});
  };
  el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ art=b.dataset.a; const p=P.find(x=>x[0]===art); if(p[2]!=null) wert=p[2]; draw(); });
  document.getElementById("rkR").oninput=e=>{ art="eigen"; wert=+e.target.value; draw(); };
  draw();
}

/* ============ Haushalt selbst ausgleichen ============ */
function vWerkstatt(el){
  const G=k=>v27(item("Ergebnisplan","GESAMT",k))||0, fb=-v27(Z(28)), s27=D.satzung.find(s=>s.jahr===2027);
  const hb=s27.hebesatz_grundsteuer_b, hg=s27.hebesatz_gewerbesteuer, gB=G("4012000"), gG=G("4013000"), sz=G("4111000"), uml=wohin().uml, pers=v27(Z(11)), sach=v27(Z(13));
  const PR=[["bad","V084251"],["tou","V155751"],["weg","V135551"],["mus","V042521"],["wif","V155711"],["jug","V063661"],["erh","V135512"],["dgh","V155731"],["gru","V135511"],["bue","V042721"]].map(([id,c])=>({id,c,n:D.produkte[c].n.replace(/ \(.*$/,"").replace("Jugendbegegnungsstätten und öffentl.","Jugendtreffs und").replace("Kunstsammlungen","Kunst"),z:-(v27(item("Teilergebnisplan",c,"Z26"))||0)})).filter(p=>p.z>0).sort((a,b)=>b.z-a.z);
  /* id, Gruppe, Name, Grundwert, min, max, Schritt, Anzeige, Wirkung in €, Erklärung */
  const pz=v=>(v>0?"+":v<0?"−":"±")+nf1.format(Math.abs(v)).replace(",0","")+" %";
  const L=[
    ["b","a","Hebesatz Grundsteuer B",hb,600,2000,5,v=>nf0.format(v)+" v.H.",v=>gB*(v/hb-1),`10 Punkte bringen rund ${nf0.format(Math.round(gB/hb*10/100)*100)} € im Jahr.`],
    ["gew","a","Hebesatz Gewerbesteuer",hg,400,800,5,v=>nf0.format(v)+" v.H.",(v,S)=>gG*(1+S.gk/100)*(v/hg-1),`10 Punkte bringen rund ${nf0.format(Math.round(gG/hg*10/1000)*1000)} € im Jahr.`],
    ["per","a","Personalaufwand",0,-15,10,.5,pz,v=>-pers*v/100,`Geplant sind ${mio1(pers)} Mio. €.`],
    ["sac","a","Sach- und Dienstleistungen",0,-30,20,1,pz,v=>-sach*v/100,`Geplant sind ${mio1(sach)} Mio. €: Gebäudeunterhalt, Energie, Schülerfahrten, Abfuhr und mehr.`],
    ...PR.map(p=>[p.id,"f",p.n,0,-100,0,5,v=>v?nf0.format(-v)+" % weniger":"wie geplant",v=>-Math.max(0,p.z-WO.per.fuer(p.c)-WO.sac.fuer(p.c))*v/100,`Zuschuss 2027: ${eur(Math.round(p.z/1000)*1000)}`]),
    ["ku","x","Umlagen an den Kreis",0,-10,10,.5,pz,v=>-uml*v/100,`Geplant sind ${mio1(uml)} Mio. €. Die Umlagesätze beschließt der Kreistag.`],
    ["gk","x","Aufkommen der Gewerbesteuer",0,-30,50,1,pz,v=>gG*v/100,"Hängt von den Gewinnen der Betriebe ab. Im Ist 2025 waren es 12,0 Mio. € mit Nachzahlungen."],
    ["sz","x","Schlüsselzuweisungen vom Land",Math.round(sz/1e4)*1e4,0,6e6,1e4,v=>nf2.format(v/1e6)+" Mio. €",v=>v-Math.round(sz/1e4)*1e4,"Berechnet das Land nach der Steuerkraft. Im Plan 2026 waren es 4,19 Mio. €."]
  ].map(([id,g,n,d,min,max,st,f,w,h])=>({id,g,n,d,min,max,st,f,w,h}));
  const S={}; L.forEach(l=>S[l.id]=l.d);
  const WO=sparBaeume(), ht=new URLSearchParams(hashTeil()); L.forEach(l=>{ const v=parseFloat(ht.get(l.id)); if(!isNaN(v)&&!WO[l.id]) S[l.id]=Math.max(l.min,Math.min(l.max,v)); });
  Object.values(WO).forEach(w=>{ w.lies(ht); S[w.id]=w.schnitt(w.baum); });
  let gst=480, reiter="a";
  const VOR=[["Geplante Hebesätze ab 2028",{b:985,gew:540}],["Nur über die Grundsteuer B",{b:Math.min(2000,Math.ceil(hb*(1+fb/gB)/5)*5)}],["Alle Zuschüsse auf null",Object.fromEntries(PR.map(p=>[p.id,-100]))],["Kreisumlagen 10 % niedriger",{ku:-10}]];
  const GR=[["a","Steuern und Verwaltung","Steuern","Darüber entscheidet der Stadtrat."],["f","Einzelne Aufgaben","Aufgaben","Darüber entscheidet der Stadtrat. Es geht um Zuschüsse für Aufgaben, die der Haushaltsplan als freiwillig oder bedingt freiwillig einstuft."],["x","Was andere entscheiden","Andere","Kreis, Land und Wirtschaft bestimmen mit, wie groß die Lücke ist."]];
  const geld=v=>Math.abs(v)<1e6?nf0.format(Math.round(Math.abs(v)/1e3)*1e3)+" €":nf2.format(Math.abs(v)/1e6)+" Mio. €", vz=v=>(v>0?"+":"−")+geld(v);
  const pos=(l,v)=>(v-l.min)/(l.max-l.min)*100;
  el.innerHTML=`<div class="nacht unterseite">${kopfHTML("werkstatt")}
  <div class="wz">
    <div class="wz-text"><h2>Bekommen Sie den Haushalt ausgeglichen?</h2><p>2027 fehlen ${mioA(fb)}. Schieben Sie die Regler, bis in der ganzen Stadt Licht brennt. Es gibt keine richtige Lösung, und diese Seite gibt keine Empfehlung.</p></div>
    <div class="wz-bild"><div class="wz-karte" id="wzK"><canvas id="wzC" role="img"></canvas></div>
      <div class="wz-stand"><p aria-live="polite"><span id="wzL"></span><b id="wzZ"></b></p><ul id="wzG"></ul><button type="button" id="wzR" hidden>Zurücksetzen</button></div></div>
    <div class="wz-regler"><div class="wz-tabs" role="tablist" aria-label="Wo möchten Sie etwas ändern?">${GR.map(([g,n,k])=>`<button type="button" role="tab" id="wzT${g}" aria-controls="wzP${g}" data-g="${g}"><span class="lang">${n}</span><span class="kurz">${k}</span><b></b></button>`).join("")}</div>
      ${GR.map(([g,n,,s])=>`<div class="wz-gruppe" role="tabpanel" id="wzP${g}" aria-labelledby="wzT${g}"><p>${s}</p><div class="wz-liste">${L.filter(l=>l.g===g).map(l=>`<div class="rg" data-id="${l.id}"><label for="h_${l.id}">${esc(l.n)}</label><output for="h_${l.id}"></output><input type="range" id="h_${l.id}" min="${l.min}" max="${l.max}" step="${l.st}" style="--n:${pos(l,l.d)}%"><small>${l.h.replace(/ (€|Mio\.)/g,"\u00a0$1")}</small><b></b>${WO[l.id]?`<button type="button" class="wo-auf" data-wo="${l.id}" aria-expanded="false" aria-controls="wo_${l.id}">Genau auswählen, wo</button><p class="wo-kurz" id="wk_${l.id}"></p><p class="wo-geb" id="wg_${l.id}" hidden></p><div class="wo" id="wo_${l.id}" hidden></div>`:""}</div>`).join("")}</div></div>`).join("")}
      <div class="wz-vor"><span>Zum Ausprobieren:</span>${VOR.map((v,i)=>`<button type="button" data-v="${i}">${v[0]}</button>`).join("")}</div></div>
  </div></div>
  <section class="bonteil wz-ich"><div class="innen"><div><h3>Was heißt das für Sie?</h3><p>Ihr Regler steht bei der Grundsteuer B auf einem Hebesatz von <b id="wzH"></b>. Tragen Sie ein, was Sie 2027 im Jahr zahlen.</p>
      <label for="wzM">Meine Grundsteuer im Jahr</label><div class="boneingabe"><input id="wzM" inputmode="decimal" autocomplete="off" value="480"><span>€</span></div><p class="klein">480 € sind nur ein Beispiel. Ihre Eingabe bleibt auf Ihrem Gerät.</p></div>
    <div class="wz-neu" aria-live="polite"><span>Mit Ihrem Hebesatz</span><b id="wzN"></b><p id="wzD"></p></div></div></section>
  <section class="wz-hell"><div class="innen vgl"><div><h3 id="vgT"></h3><p id="vgS" aria-live="polite"></p>
      <div class="vg-wahl" role="group" aria-label="Steuerart">${[["b","Grundsteuer B"],["gew","Gewerbesteuer"],["a","Grundsteuer A"]].map(([k,n])=>`<button type="button" data-k="${k}">${n}</button>`).join("")}</div>
      <p class="klein">${gl("Hebesatz","Hebesätze")} in v.H., Stand 2026, für Bad Münstereifel 2027. Aus Satzungen und Zusammenstellungen des Bundes der Steuerzahler NRW, nicht amtlich.</p></div>
      <div><ol class="vg" id="vgL"></ol><p class="klein" id="vgN"></p></div></div>
    <div class="innen rechnung"><h3>So wurde gerechnet</h3><p>Alle Wirkungen sind einfache Rechnungen auf Basis des Entwurfs 2027, für ein volles Jahr. Die echte Einsparung wäre meist kleiner.</p>
    <details><summary>Alle Hinweise zur Rechnung</summary><ul><li>Zuschüsse sind vor der Verrechnung zwischen Ämtern gerechnet (Teilergebnisplan, Zeile 26). Personal, Verträge, Abschreibungen und Fördergelder laufen in Wirklichkeit oft weiter.</li><li>Personal und Sachkosten sind je Aufgabe und Konto aus den Teilergebnisplänen 2027 übernommen. Wer dort spart und zusätzlich den Zuschuss derselben Aufgabe kürzt, spart nichts doppelt: Der Zuschuss ist dann schon kleiner.</li><li>Fallen Personal oder Sachkosten weg, sinken oft auch Einnahmen, zum Beispiel Eintrittsgelder oder Gebühren. Das ist nicht abgezogen. Viele Aufgaben sind außerdem gesetzlich vorgeschrieben.</li><li>Reaktionen, etwa dass Betriebe bei höheren Steuern wegziehen, sind nicht berücksichtigt.</li><li>Jedes Licht auf der Karte ist ein Gebäude und steht hier für rund ${nf0.format(Math.round(fb/STARTPUNKTE().length/10)*10)} € der Lücke. Welches Gebäude leuchtet, hat keine Bedeutung. Die Lichter gehen von der Kernstadt nach außen an.</li></ul></details></div></section>${tiefHTML()}`;
  kopfAn(); const $=i=>document.getElementById(i), K=lichtKarte($("wzK"),$("wzC"));
  let art="b"; const ORT="Bad Münstereifel";
  const vergleich=()=>{ const bam=art==="b"?S.b:art==="gew"?S.gew:null, R=D.kreis.filter(k=>k[art]!=null).map(k=>({g:k.g,v:k.g===ORT&&bam!=null?bam:k[art]})).sort((a,b)=>b.v-a.v||(a.g===ORT?-1:b.g===ORT?1:0)), mx=Math.max(...R.map(r=>r.v)), i=R.findIndex(r=>r.g===ORT), gleich=R.filter(r=>r.v===R[i].v).length>1, vor=R.filter(r=>r.v>R[i].v).length, ul=$("vgL");
    if(ul.dataset.k!==art){ ul.dataset.k=art; ul.style.height=R.length*38+"px"; ul.innerHTML=R.map(r=>`<li data-g="${esc(r.g)}"${r.g===ORT?' class="wir"':""}><span>${esc(r.g)}</span><i><u></u></i><b></b><em></em></li>`).join(""); }
    R.forEach((r,n)=>{ const li=[...ul.children].find(x=>x.dataset.g===r.g); li.style.transform=`translateY(${n*38}px)`; li.setAttribute("aria-posinset",n+1); li.querySelector("u").style.width=r.v/mx*100+"%"; li.querySelector("b").textContent=nf0.format(r.v); li.querySelector("em").textContent=art==="b"?nf0.format(gst*r.v/hb)+" €":""; });
    const nm={b:"Grundsteuer B",gew:"Gewerbesteuer",a:"Grundsteuer A"}[art]; $("vgT").textContent=vor===0&&!gleich?`${ORT} hätte den höchsten Hebesatz ${R.length===11?"im Kreis":`der ${R.length} erfassten Kommunen`}`:`Platz ${vor+1} von ${R.length===11?"11":R.length+" erfassten Kommunen"} im Kreis Euskirchen`;
    if(vor===0&&!gleich&&(bam==null||bam===(art==="b"?hb:hg))) $("vgT").textContent=`${ORT} hat den höchsten Hebesatz ${R.length===11?"im Kreis":`der ${R.length} erfassten Kommunen`}`;
    const and=R.filter(r=>r.g!==ORT), avg=and.reduce((s,r)=>s+r.v,0)/and.length;
    $("vgS").textContent=`Bei der ${nm} liegt ${ORT} mit ${nf0.format(R[i].v)} v.H. auf Platz ${vor+1}${gleich?" (gleichauf)":""}. Die anderen ${and.length} Kommunen kommen im Schnitt auf ${nf0.format(avg)} v.H.`+(art==="b"?` In ganz NRW sind es im Mittel rund ${nf0.format(D.nrw.grstb_mittel_nrw)} v.H.`:art==="gew"?` Der mittlere Wert in NRW liegt bei ${nf0.format(D.nrw.gewst_median_nrw)} v.H.`:"")+(bam==null?"":" Der Wert folgt Ihrem Regler.");
    $("vgN").textContent=art==="b"?"Die Euro-Beträge gelten für Ihre Eingabe bei gleichem Messbetrag. In einer anderen Kommune hätte dasselbe Grundstück meist einen anderen Messbetrag.":"";
    el.querySelectorAll("[data-k]").forEach(b=>b.tagName==="BUTTON"&&b.setAttribute("aria-pressed",b.dataset.k===art)); };
  const draw=()=>{
    const W=L.map(l=>({l,v:l.w(S[l.id],S)})), sum=W.reduce((s,x)=>s+x.v,0), rest=fb-sum, da=rest<=5e3;
    const G=GR.map(([g,n])=>({g,n,v:W.filter(x=>x.l.g===g).reduce((s,x)=>s+x.v,0)})), plus=G.reduce((s,x)=>s+Math.max(0,x.v),0);
    $("wzL").textContent=da?(rest<-5e3?"Ausgeglichen. Übrig bleiben":"Ausgeglichen"):"Es fehlen noch"; $("wzZ").textContent=da&&rest>=-5e3?"0 €":geld(rest);
    el.querySelector(".wz").classList.toggle("ok",da);
    const an=da?1:Math.max(0,sum/fb); K.zeige(G.map(x=>plus?Math.max(0,x.v)/plus*an:0));
    $("wzC").setAttribute("aria-label",`Karte der Stadt: ${nf0.format(Math.floor(an*100))} von 100 Lichtern sind an`);
    $("wzG").innerHTML=G.map(x=>`<li class="g-${x.g}${x.v<-500?" minus":""}"><span>${x.n}</span><b>${Math.abs(x.v)<500?"0 €":vz(x.v)}</b></li>`).join("");
    G.forEach(x=>{ const b=$("wzT"+x.g).querySelector("b"); b.textContent=Math.abs(x.v)<500?"":vz(x.v); b.className=x.v<0?"minus":""; });
    W.forEach(({l,v})=>{ const h=el.querySelector(`[data-id="${l.id}"]`), i=h.querySelector("input"), p=Math.max(0,Math.min(100,pos(l,S[l.id]))), n=pos(l,l.d); h.querySelector("output").textContent=l.f(S[l.id]); i.value=S[l.id]; if(WO[l.id]) WO[l.id].zeichne(); i.setAttribute("aria-valuetext",l.f(S[l.id])); i.style.setProperty("--von",Math.min(p,n)+"%"); i.style.setProperty("--bis",Math.max(p,n)+"%"); h.querySelector("b").textContent=Math.abs(v)<500?"":vz(v); h.classList.toggle("minus",v<-500); });
    $("wzR").hidden=L.every(l=>S[l.id]===l.d);
    const n=gst*S.b/hb, d=n-gst; $("wzH").textContent=nf0.format(S.b); $("wzN").textContent=nf0.format(n)+" €"; $("wzD").textContent=Math.abs(d)<.5?`Das ist so viel wie im Entwurf 2027 mit ${nf0.format(hb)} v.H.`:`Das sind ${nf0.format(Math.abs(d))} € ${d>0?"mehr":"weniger"} im Jahr als im Entwurf 2027 mit ${nf0.format(hb)} v.H.`;
    vergleich();
    hashSetzen("werkstatt",L.flatMap(l=>WO[l.id]?WO[l.id].kurz().map(([k,v])=>l.id+(k?"."+k:"")+"="+v):S[l.id]!==l.d?[l.id+"="+S[l.id]]:[]).join("&"));
  };
  const tab=(g,fokus)=>{ reiter=g; GR.forEach(([x])=>{ const b=$("wzT"+x); b.setAttribute("aria-selected",x===g); b.tabIndex=x===g?0:-1; $("wzP"+x).classList.toggle("zu",x!==g); if(x===g&&fokus) b.focus(); }); };
  GR.forEach(([g])=>{ const b=$("wzT"+g); b.onclick=()=>tab(g); b.onkeydown=e=>{ const r={ArrowRight:1,ArrowLeft:-1}[e.key]; if(r){ e.preventDefault(); const o=GR.map(x=>x[0]); tab(o[(o.indexOf(reiter)+r+3)%3],true); } }; });
  L.forEach(l=>$("h_"+l.id).oninput=e=>{ S[l.id]=+e.target.value; if(WO[l.id]) WO[l.id].setze(WO[l.id].baum,S[l.id]); draw(); });
  Object.values(WO).forEach(w=>w.oberflaeche(el,()=>{ S[w.id]=w.schnitt(w.baum); draw(); }));
  const reset=()=>{ L.forEach(l=>S[l.id]=l.d); Object.values(WO).forEach(w=>w.setze(w.baum,0)); };
  el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ reset(); const v=VOR[+b.dataset.v][1]; Object.assign(S,v); tab(L.find(l=>l.id in v).g); draw(); const r=el.querySelector(".wz-regler"); if(r.getBoundingClientRect().top<0) r.scrollIntoView({behavior:sanft()}); });
  el.querySelectorAll(".vg-wahl button").forEach(b=>b.onclick=()=>{ art=b.dataset.k; vergleich(); });
  $("wzR").onclick=()=>{ reset(); draw(); $("wzT"+reiter).focus(); };
  $("wzM").oninput=e=>{ const v=parseDE(e.target.value); if(v>0&&v<1e6){ gst=v; draw(); } };
  const zuGst=hashTeil()==="grundsteuer"; const ver=L.find(l=>S[l.id]!==l.d); tab(ver?ver.g:"a"); draw(); if(zuGst) spaeter(()=>el.querySelector(".wz-ich").scrollIntoView());
}
/* Personal und Sachkosten als Bäume: Bereich, Aufgabe, Konto. Jedes Blatt trägt seine eigene Veränderung in Prozent. */
function sparBaeume(){
  const Q=HH_START.wo, summe=n=>n.b.reduce((s,x)=>s+x.w,0), knoten=(id,n,kinder)=>({id,n,k:kinder,b:kinder.flatMap(x=>x.b)}), blatt=(id,n,x,lang)=>({id,n,lang,k:[],b:[x]});
  const flach=n=>n.k.length===1?{...n,k:n.k[0].k}:n, sortiert=n=>{ n.k.sort((a,b)=>summe(b)-summe(a)); n.k.forEach(sortiert); return n; };
  const per=Q.per.map(([c,w])=>({c,w,v:0})), sac=Q.sac.map(([c,k,w])=>({c,k,w,v:0}));
  const nachAufgabe=(liste,tief)=>sortiert(knoten("","",Q.ber.map(([id,n,cs])=>knoten(id,n,cs.map(c=>{ const x=liste.filter(b=>b.c===c); return !x.length?null:tief?knoten(c,Q.pn[c],x.map(b=>blatt(c+"."+b.k,Q.kn[b.k][0],b,Q.kn[b.k][0]+" bei "+Q.pn[c]))):blatt(c,Q.pn[c],x[0]); }).filter(Boolean))).filter(n=>n.b.length)));
  const nachArt=sortiert(knoten("","",Q.art.map(([g,n])=>flach(knoten("g"+g,n,[...new Set(sac.filter(b=>Q.kn[b.k][1]===g).map(b=>b.k))].map(k=>{ const x=sac.filter(b=>b.k===k); return x.length===1?blatt("k"+k,Q.kn[k][0]+" ("+Q.pn[x[0].c]+")",x[0]):knoten("k"+k,Q.kn[k][0],x.map(b=>blatt("k"+k+b.c,Q.pn[b.c],b,Q.kn[k][0]+" bei "+Q.pn[b.c]))); }))))));
  const GEB={V115371:1,V125451:1,V135531:1}; /* Aufgaben, die überwiegend aus Gebühren bezahlt werden (Teilergebnisplan 2027, Zeile 4 gegen Zeile 17) */
  const eins=v=>nf1.format(Math.abs(v)).replace(",0",""), proz=v=>Math.abs(v)<.05?"wie geplant":eins(v)+"\u00a0% "+(v<0?"weniger":"mehr"), euro=v=>Math.abs(v)<999500?nf0.format(Math.abs(v)<1e4?Math.round(Math.abs(v)/100)*100:Math.round(Math.abs(v)/1e3)*1e3)+"\u00a0€":nf2.format(Math.abs(v)/1e6)+"\u00a0Mio.\u00a0€";
  const mach=(id,baum,baum2)=>{
    const alle={}, lauf=n=>{ alle[n.id]=n; n.k.forEach(lauf); }; lauf(baum); if(baum2) lauf({...baum2,id:"_"});
    const setze=(n,v)=>n.b.forEach(x=>x.v=v), schnitt=n=>{ const v0=n.b[0].v; return n.b.every(x=>x.v===v0)?v0:n.b.reduce((s,x)=>s+x.w*x.v,0)/summe(n); }, spar=n=>-n.b.reduce((s,x)=>s+x.w*x.v/100,0);
    const haeufig=n=>{ const z={}; n.b.forEach(x=>z[x.v]=(z[x.v]||0)+1); return +Object.keys(z).sort((a,b)=>z[b]-z[a])[0]; };
    const kurzB=(n,erbe)=>{ const m=haeufig(n), r=m!==erbe?[[n.id,m]]:[]; return n.b.every(x=>x.v===m)?r:r.concat(n.k.flatMap(k=>kurzB(k,m))); };
    const kurz=()=>{ const a=kurzB(baum,0), b=baum2?kurzB(baum2,0):a; return b.length<a.length?b:a; };
    const auf=new Set(); let sicht=baum, host, W;
    const zeile=(n,t)=>`<div class="wo-z t${t}" data-n="${n.id}">${n.k.length?`<button type="button" aria-expanded="${auf.has(n.id)}">${esc(n.n)}</button>`:`<span>${esc(n.n)}</span>`}<small>${euro(summe(n))}</small><input type="range" min="-100" max="20" step="1" style="--n:${100/1.2}%" aria-label="${esc(n.n)}, Veränderung in Prozent"><output></output><b></b></div>${auf.has(n.id)?n.k.map(k=>zeile(k,t+1)).join(""):""}`;
    const zeichne=()=>{ if(!host) return; const r=kurz(), nm=r.filter(x=>x[0]), k=document.getElementById("wk_"+id);
      k.innerHTML=nm.length?`Einzeln gewählt: ${nm.slice(0,3).map(([i,v])=>esc(alle[i].lang||alle[i].n)+" "+proz(v)).join(", ")}${nm.length>3?` und ${nm.length-3} weitere`:""}.`:"";
      W.querySelectorAll(".wo-z").forEach(z=>{ const n=alle[z.dataset.n], v=schnitt(n), s=spar(n), i=z.querySelector("input"), p=Math.max(0,Math.min(100,(v+100)/1.2)), n0=100/1.2, gem=n.b.some(x=>x.v!==n.b[0].v);
        i.value=Math.round(v); i.style.setProperty("--von",Math.min(p,n0)+"%"); i.style.setProperty("--bis",Math.max(p,n0)+"%"); i.setAttribute("aria-valuetext",proz(v)); z.classList.toggle("minus",s<0);
        z.querySelector("output").textContent=(gem&&Math.abs(v)>=.05?"im Schnitt "+proz(v).replace(/ /g,"\u00a0"):proz(v)); z.querySelector("b").textContent=Math.abs(s)<50?"":(s>0?"+":"−")+euro(s); });
      const g=document.getElementById("wg_"+id), s=-baum.b.reduce((s,x)=>s+(GEB[x.c]?x.w*x.v/100:0),0); g.hidden=s<5e4; g.innerHTML=`${euro(s)} davon betreffen Abfall, Straßenreinigung und Friedhöfe. Sie werden überwiegend aus Gebühren bezahlt. Sinken dort die Kosten, müssen in der Regel auch die Gebühren sinken, und die Lücke wird kaum kleiner.`; };
    const baue=()=>{ W.innerHTML=`${baum2?`<div class="wo-sicht" role="group" aria-label="Sortieren nach"><button type="button" data-s="1" aria-pressed="${sicht===baum}">Nach Aufgaben</button><button type="button" data-s="2" aria-pressed="${sicht===baum2}">Nach Kostenarten</button></div>`:""}<p class="wo-hin">Auf einen Namen tippen zeigt, was darin steckt. Der Regler oben setzt alle Aufgaben auf denselben Wert.</p>${sicht.k.map(k=>zeile(k,1)).join("")}`; zeichne(); };
    return {id,baum,setze,schnitt,kurz,zeichne,
      fuer:c=>-baum.b.reduce((s,x)=>s+(x.c===c?x.w*x.v/100:0),0),
      lies(q){ [...q.keys()].filter(k=>k===id||k.startsWith(id+".")).map(k=>[k.slice(id.length+1),Math.max(-100,Math.min(20,parseFloat(q.get(k))))]).filter(([k,v])=>alle[k]&&!isNaN(v)).sort((a,b)=>alle[b[0]].b.length-alle[a[0]].b.length).forEach(([k,v])=>setze(alle[k],v)); },
      oberflaeche(el,neu){ host=el.querySelector(`[data-wo="${id}"]`); W=el.querySelector("#wo_"+id); baue();
        host.onclick=()=>{ W.hidden=!W.hidden; host.setAttribute("aria-expanded",!W.hidden); host.textContent=W.hidden?"Genau auswählen, wo":"Auswahl schließen"; };
        W.addEventListener("input",e=>{ const z=e.target.closest(".wo-z"); if(z){ setze(alle[z.dataset.n],+e.target.value); neu(); } });
        W.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.s){ sicht=b.dataset.s==="1"?baum:baum2; baue(); W.querySelector(`[data-s="${b.dataset.s}"]`).focus(); return; }
          const i=b.parentNode.dataset.n; auf.has(i)?auf.delete(i):auf.add(i); baue(); W.querySelector(`[data-n="${i}"] button`).focus({preventScroll:true}); }); }};
  };
  return {per:mach("per",nachAufgabe(per,false)),sac:mach("sac",nachAufgabe(sac,true),nachArt)};
}
/* Karte, deren Lichter von der Kernstadt nach außen angehen. zeige([Anteil je Gruppe]) */
function lichtKarte(box,cv){
  const S=HH_START, x=cv.getContext("2d"), ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches, F=["#ffd98a","#8fe0d6","#ffffff"], RGB=["255,200,110","120,225,212","235,245,255"];
  const m=STARTPUNKTE().filter(p=>S.orte[p.o][0]==="Bad Münstereifel"), mx=m.reduce((s,p)=>s+p.x,0)/m.length, my=m.reduce((s,p)=>s+p.y,0)/m.length;
  const P=[...STARTPUNKTE()].sort((a,b)=>Math.hypot(a.x-mx,a.y-my)-Math.hypot(b.x-mx,b.y-my)), N=P.length;
  const schein=RGB.map(c=>{ const k=document.createElement("canvas"); k.width=k.height=64; const s=k.getContext("2d"), g=s.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,`rgba(${c},.075)`); g.addColorStop(.45,`rgba(${c},.026)`); g.addColorStop(1,`rgba(${c},0)`); s.fillStyle=g; s.fillRect(0,0,64,64); return k; });
  let ziel=[0,0,0], ist=[0,0,0], von=[0,0,0], t0=0, raf=0, W=0, H=0;
  const malen=t=>{ raf=0; if(!cv.isConnected){ ro.disconnect(); return; }
    const u=ruhig?1:Math.max(0,Math.min(1,(t-t0)/450)), e=1-(1-u)**3; ist=von.map((v,i)=>v+(ziel[i]-v)*e);
    const k=Math.min((W-16)/S.mass[0],(H-16)/S.mass[1]), ox=(W-S.mass[0]*k)/2, oy=(H-S.mass[1]*k)/2, g=Math.max(1.3,Math.min(3.2,k*6.4)), r=k*85;
    x.clearRect(0,0,W,H); x.beginPath(); S.grenze.forEach((p,i)=>x[i?"lineTo":"moveTo"](ox+p[0]*k,oy+p[1]*k)); x.closePath(); x.fillStyle="rgba(255,255,255,.03)"; x.fill(); x.strokeStyle="#3a7074"; x.lineWidth=1.2; x.stroke();
    let a=0; const gr=ist.map(v=>{ const b=Math.min(N,a+Math.round(v*N)), z=[a,b]; a=b; return z; });
    gr.forEach(([b,c],i)=>{ for(let j=b;j<c;j+=3) x.drawImage(schein[i],ox+P[j].x*k-r,oy+P[j].y*k-r,2*r,2*r); });
    x.fillStyle="#477a7c"; for(let j=a;j<N;j++) x.fillRect(ox+P[j].x*k-g/2,oy+P[j].y*k-g/2,g,g);
    gr.forEach(([b,c],i)=>{ x.fillStyle=F[i]; for(let j=b;j<c;j++) x.fillRect(ox+P[j].x*k-g/2,oy+P[j].y*k-g/2,g,g); });
    if(u<1) lauf(); };
  const lauf=()=>{ if(!raf) raf=requestAnimationFrame(malen); };
  const mass=()=>{ const b=box.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); if(!b.width||(b.width===W&&b.height===H)) return; W=b.width; H=b.height; cv.width=W*d; cv.height=H*d; x.setTransform(d,0,0,d,0,0); lauf(); };
  const ro=new ResizeObserver(mass); ro.observe(box); mass();
  return {zeige(z){ von=ist.slice(); ziel=z; t0=performance.now(); lauf(); }};
}

/* ============ Datenbank für Fachleute ============ */
let seitenP=null;
function seiten(){ return seitenP=seitenP||ladeSkript("data-seiten.js").then(()=>window.HH_SEITEN).catch(e=>{ seitenP=null; throw e; }); }
const PLAENE=["Ergebnisplan","Finanzplan","Teilergebnisplan","Teilfinanzplan"];
const seiteVon=(S,it)=>S.p[PLAENE.indexOf(it.p)+"|"+it.c+"|"+(it.k||"Z"+String(it.z||0).padStart(2,"0"))];
function csvLaden(name,kopf,rows){
  const f=v=>{ const s=v==null?"":typeof v==="number"?String(v).replace(".",","):String(v); return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; };
  const u=URL.createObjectURL(new Blob(["\ufeff"+[kopf,...rows].map(r=>r.map(f).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"})), a=document.createElement("a");
  a.href=u; a.download=name+".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000);
}
function vDaten(el){
  const st={p:"",c:"",q:"",k:"",h:"akt",e:"teur",s:"",d:-1,o:"",...Object.fromEntries(new URLSearchParams(hashTeil()))}; if(st.d) st.d=+st.d;
  const prod=Object.entries(D.produkte).sort((a,b)=>a[0]==="GESAMT"?-1:b[0]==="GESAMT"?1:a[0].localeCompare(b[0]));
  const DL=[["planwerte_2023-2027","Alle Planwerte","202.646 Werte aus fünf Haushalten: Plan, Produkt, Konto, Jahr, Betrag, PDF-Seite","1,6 MB"],["haushaltssicherung_2024-2027","Haushaltssicherung","Alle Maßnahmen je Jahr bis 2033 mit Beschreibung","80 KB"],["erlaeuterungen_2023-2027","Erläuterungen","665 Texte der Verwaltung zu einzelnen Konten","55 KB"],["kommunalvergleich","Kommunalvergleich","Kennzahlen der Stadt und Mittelwert vergleichbarer Kommunen","5 KB"]];
  el.innerHTML=`<div class="view-head"><div><div class="eyebrow">Für Fachleute, Presse und Politik</div><h2>Datenbank und Download</h2>
    <p>Jede Zeile der Haushaltspläne 2023 bis 2027, bis zum einzelnen Konto je Produkt. Ein Klick auf eine Zeile zeigt alle Planungsstände mit der Seite im PDF. Die Adresse im Browser merkt sich Ihre Auswahl, Sie können sie also als Beleg weitergeben.</p></div></div>
  <section class="panel"><div class="filter">
      <div class="ctl weit"><label for="dQ">Suche (Konto, Nummer, Aufgabe)</label><input id="dQ" type="search" autocomplete="off" placeholder="z. B. Gebäudeunterhaltung"></div>
      <div class="ctl"><label for="dP">Plan</label><select id="dP"><option value="">alle Pläne</option>${PLAENE.map((p,i)=>`<option value="${i}">${p}</option>`).join("")}</select></div>
      <div class="ctl"><label for="dC">Produkt</label><select id="dC"><option value="">alle Produkte</option>${prod.map(([c,p])=>`<option value="${c}">${c==="GESAMT"?"Gesamthaushalt":(p.e==="Produktbereich"?"":"\u2003")+c.slice(1)+" "+esc(p.n.slice(0,48))}</option>`).join("")}</select></div>
      <div class="ctl"><label for="dK">Zeilenart</label><select id="dK"><option value="">Summen und Konten</option><option value="k">nur Konten</option><option value="z">nur Summenzeilen</option></select></div>
      <div class="ctl"><label for="dH">Werte aus</label><select id="dH"><option value="akt">neuester Stand 2021–2030</option>${DOCS.map(d=>`<option value="${d}">Haushalt ${d}</option>`).join("")}</select></div>
      <div class="ctl"><label for="dE">Einheit</label><select id="dE"><option value="teur">Tausend €</option><option value="eur">€</option><option value="mio">Mio. €</option><option value="ew">€ je Einwohner</option></select></div></div>
    <div class="dkopf"><span id="dN" aria-live="polite"></span><span><button type="button" class="tablebtn" id="dX">Filter löschen</button> <button type="button" class="tablebtn" id="dCsv">Auswahl als CSV</button></span></div>
    <div class="tbl-wrap eng" data-eigen><table id="dT"></table></div><p class="note" id="dF"></p></section>
  <section class="panel" id="dDet" hidden></section>
  <section class="panel"><header><div><h3>Alles herunterladen</h3><p>CSV-Dateien für Excel (Semikolon, deutsches Komma), als ZIP gepackt</p></div></header>
    <div class="dls">${DL.map(d=>`<a href="daten/${d[0]}.zip" download><b>${d[1]}</b><span>${d[2]}</span><em>ZIP, ${d[3]}</em></a>`).join("")}</div>
    <p class="note">Quelle aller Werte: Haushaltspläne der Stadt Bad Münstereifel 2023 bis 2027 (2027 = Entwurf vom 02.11.2026), maschinell ausgelesen und geprüft, siehe <a href="#quellen">Daten und Methode</a>. Seitenzahlen zählen die Seiten der PDF-Datei; auf dem Papier steht eine andere, im Entwurf 2027 eine um eins kleinere.</p></section>`;
  const $=i=>document.getElementById(i); $("dQ").value=st.q; $("dP").value=st.p; $("dC").value=st.c; $("dK").value=/^[kz]$/.test(st.k)?st.k:""; $("dH").value=st.h; $("dE").value=st.e;
  let konto=/^\d+$/.test(st.k)?st.k:"", R=[], cols=[], SP=null;
  const roh=(it,c)=>st.h==="akt"?cur(it,c.y):g(it,st.h,c.t,c.y);
  const fm=v=>v==null?"–":st.e==="eur"?nf0.format(v):st.e==="mio"?nf2.format(v/1e6):st.e==="ew"?nf1.format(v/EW()):nf0.format(v/1e3);
  const bez=it=>it.b.replace(/\s*Nachrichtlich.*$/,"");
  const merken=()=>{ const u=new URLSearchParams(); for(const k of ["q","p","c","h","e"]) if(st[k]&&!(k==="h"&&st[k]==="akt")&&!(k==="e"&&st[k]==="teur")) u.set(k,st[k]); const k=konto||$("dK").value; if(k) u.set("k",k); if(st.o) u.set("o",st.o); hashSetzen("daten",u.toString()); };
  const draw=()=>{
    st.q=$("dQ").value.trim(); st.p=$("dP").value; st.c=$("dC").value; st.h=$("dH").value; st.e=$("dE").value; const art=$("dK").value, w=norm(st.q).split(" ").filter(Boolean);
    cols=st.h==="akt"?YRS.map(y=>({y,t:y<=2025?"Ist":y<=2027?"Ansatz":"Plan"})):[["E",-2],["A",-1],["A",0],["P",1],["P",2],["P",3]].map(([t,d])=>({t,y:+st.h+d}));
    R=D.items.filter(it=>(st.p===""||it.p===PLAENE[st.p])&&(!st.c||it.c===st.c)&&(!konto||it.k===konto)&&(!art||(art==="k")===!!it.k)&&(!w.length||(t=>w.every(x=>t.includes(x)))(norm(it.b+" "+(it.k||"")+" "+it.c+" "+(D.produkte[it.c]?.n||"")))))
      .map(it=>({it,v:cols.map(c=>roh(it,c))})).filter(r=>r.v.some(v=>v));
    if(st.s!=="") R.sort((a,b)=>((a.v[st.s]??-1e15)-(b.v[st.s]??-1e15))*st.d);
    $("dN").textContent=`${nf0.format(R.length)} ${R.length===1?"Zeile":"Zeilen"}${konto?" zum Konto "+konto:""}`;
    $("dT").innerHTML=`<thead><tr><th class="l">Posten</th><th class="l" style="min-width:130px">Produkt</th>${cols.map((c,i)=>`<th data-s="${i}" tabindex="0" aria-sort="${String(st.s)===String(i)?(st.d<0?"descending":"ascending"):"none"}">${c.y}<br><span class="small muted">${{E:"Ist",A:"Ansatz",P:"Plan"}[c.t]||c.t}</span></th>`).join("")}</tr></thead><tbody>${R.slice(0,250).map((r,i)=>`<tr class="click ${r.it._i+""===st.o?"sel":""}" tabindex="0" data-i="${i}"><td class="l">${r.it.k?`<span class="muted small">${r.it.k}</span> ${esc(r.it.b)}`:`<b>${esc(bez(r.it))}</b> <span class="muted small">Zeile ${r.it.z}</span>`}<br><span class="muted small">${r.it.p}<span class="nurm"> · ${esc(D.produkte[r.it.c]?.n||r.it.c)}</span></span></td><td class="l small" style="min-width:130px">${esc(D.produkte[r.it.c]?.n||r.it.c)}</td>${r.v.map(v=>`<td>${fm(v)}</td>`).join("")}</tr>`).join("")||`<tr><td class="l" colspan="${cols.length+2}">Nichts gefunden. Bitte Suche oder Filter ändern.</td></tr>`}</tbody>`;
    $("dF").textContent=(R.length>250?"Angezeigt werden die ersten 250 Zeilen, die CSV-Datei enthält alle. ":"")+(amHandy()?"":"Klick auf ein Jahr sortiert.");
    $("dT").querySelectorAll("th[data-s]").forEach(t=>t.onclick=()=>{ if(String(st.s)===t.dataset.s) st.d*=-1; else { st.s=t.dataset.s; st.d=-1; } draw(); });
    $("dT").querySelectorAll("tr.click").forEach(t=>t.onclick=()=>{ st.o=R[+t.dataset.i].it._i+""; $("dT").querySelectorAll("tr.sel").forEach(x=>x.classList.remove("sel")); t.classList.add("sel"); merken(); det(true); });
    merken();
  };
  const det=roll=>{ const it=D.items.find(x=>x._i+""===st.o), box=$("dDet"); if(!it){ box.hidden=true; return; }
    box.hidden=false; const pn=D.produkte[it.c]?.n||it.c;
    const ex=it.k?DOCS.flatMap(d=>(D.erl[d]||[]).filter(e=>e.k===it.k&&(it.c==="GESAMT"||e.c===it.c)).map(e=>({d,...e}))).reverse().slice(0,10):[];
    box.innerHTML=`<header><div><div class="eyebrow">${it.p} · ${esc(pn)}</div><h3 style="font-size:1.15rem">${it.k||"Zeile "+it.z} ${esc(bez(it))}</h3><p>Alle Planungsstände in €, mit Fundstelle im PDF des jeweiligen Haushalts</p></div>${it.c!=="GESAMT"&&D.produkte[it.c]?.e==="Produkt"?`<a href="#produkte/${it.c}">Produkt ansehen</a>`:""}</header>
      ${fanLegend()}<div class="chart"><canvas id="cDat"></canvas></div>
      <div class="tbl-wrap eng" style="margin-top:12px;max-height:none"><table><thead><tr><th class="l">Haushalt</th><th>PDF-Seite</th>${YRS.map(y=>`<th>${y}</th>`).join("")}</tr></thead><tbody>${DOCS.map((d,i)=>`<tr><td class="l" style="min-width:110px">${d}${d==="2027"?" (Entwurf)":""}</td><td data-pg="${i}">…</td>${YRS.map(y=>{ const k=y===+d-2?"E":y===+d||y===+d-1?"A":y>+d&&y<=+d+3?"P":""; const v=k?g(it,d,k,y):null; return `<td>${v==null?"":nf0.format(v)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="note">Je Haushalt: erstes Jahr Ergebnis (Ist), dann zwei Ansätze, dann drei Planungsjahre.</p>
      ${ex.length?`<h3 style="margin-top:14px">Erläuterungen der Verwaltung</h3><div class="erl" style="margin-top:8px">${ex.map(e=>`<div><b>Haushalt ${e.d} · ${esc(D.produkte[e.c]?.n||e.c)}</b>${esc(e.t)}</div>`).join("")}</div>`:""}`;
    drawFan("cDat",it);
    seiten().then(S=>{ const s=seiteVon(S,it)||[]; box.querySelectorAll("[data-pg]").forEach(t=>t.textContent=s[+t.dataset.pg]||"–"); }).catch(()=>box.querySelectorAll("[data-pg]").forEach(t=>t.textContent="–"));
    if(roll) box.scrollIntoView({behavior:sanft(),block:"start"}); };
  let warte; $("dQ").oninput=()=>{ konto=""; clearTimeout(warte); warte=setTimeout(draw,160); };
  ["dP","dC","dK"].forEach(i=>$(i).onchange=()=>{ konto=""; draw(); }); $("dE").onchange=draw; $("dH").onchange=()=>{ st.s=""; draw(); };
  $("dX").onclick=()=>{ konto=""; st.s=""; st.o=""; ["dQ","dP","dC","dK"].forEach(i=>$(i).value=""); $("dH").value="akt"; $("dDet").hidden=true; draw(); };
  $("dCsv").onclick=()=>seiten().catch(()=>null).then(S=>csvLaden("haushalt-bad-muenstereifel-auswahl",["Plan","Produkt","Produktname","Zeile","Konto","Bezeichnung",...cols.map(c=>c.y+" "+({E:"Ist",A:"Ansatz",P:"Plan"}[c.t]||c.t)+" (€)"),...DOCS.map(d=>"PDF-Seite Haushalt "+d)],R.map(r=>[r.it.p,r.it.c,D.produkte[r.it.c]?.n||"",r.it.z,r.it.k,bez(r.it),...r.v,...DOCS.map((_,i)=>S&&(seiteVon(S,r.it)||[])[i]||"")])));
  draw(); if(!st.o&&konto&&R.length===1) st.o=R[0].it._i+""; if(st.o){ det(false); $("dT").querySelectorAll("tr.click").forEach(t=>t.classList.toggle("sel",R[+t.dataset.i].it._i+""===st.o)); }
}

/* ============ Zahlen unter jeder Grafik ============ */
function zahlenZu(el,cfg){
  const box=el.closest(".chart"), pan=el.closest(".panel"); if(!box||!pan) return;
  const alt=box.nextElementSibling; if(alt&&alt.classList.contains("zahlen")) alt.remove();
  const h=pan.querySelector("h3"); el.setAttribute("role","img"); el.setAttribute("aria-label","Grafik: "+(h?h.textContent:"")+". Die Zahlen stehen darunter als Tabelle.");
  if(pan.querySelector("table:not(.zt)")) return;
  const u=yUnit, d=document.createElement("details"); d.className="zahlen more"; d.innerHTML="<summary>Zahlen als Tabelle</summary>";
  const fz=v=>{ if(v==null) return "–"; if(Array.isArray(v)) v=v[1]-v[0]; return u==="mio"?nf2.format(v/1e6):nf1.format(v).replace(/,0$/,""); };
  d.addEventListener("toggle",()=>{ if(!d.open||d.querySelector("table")) return; const L=cfg.data.labels, S=cfg.data.datasets;
    d.insertAdjacentHTML("beforeend",`<div class="tbl-wrap"><table class="zt"><thead><tr><th class="l">${u==="mio"?"in Mio. €":""}</th>${S.map(s=>`<th>${esc(s.label)}</th>`).join("")}</tr></thead><tbody>${L.map((l,i)=>`<tr><td class="l">${esc(Array.isArray(l)?l.join(" "):l)}</td>${S.map(s=>`<td>${fz(s.data[i])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); });
  box.after(d);
}

/* ============ Jede Tabelle: sortieren, CSV, Tastatur ============ */
const zahlAus=t=>{ const s=t.replace(/−/g,"-").replace(/[\s\u202f€%]|Mio\.|v\.H\.|Pp\.|T€/g,""); return /^[+±-]?[\d.]*\d(,\d+)?$/.test(s)?parseFloat(s.replace(/[+±]/,"").replace(/\./g,"").replace(",",".")):null; };
const zellText=c=>(c.innerText||c.textContent).replace(/ⓘ/g,"").replace(/\s+/g," ").trim();
function tabellenPflege(){
  document.querySelectorAll("#view .tbl-wrap table").forEach(t=>{ const w=t.closest(".tbl-wrap");
    t.querySelectorAll("tr.click:not([tabindex])").forEach(r=>r.tabIndex=0);
    if(w.tabIndex<0&&!w.hasAttribute("data-t")){ w.setAttribute("data-t",""); w.tabIndex=0; w.setAttribute("role","region"); const h=w.closest(".panel")?.querySelector("h3"); w.setAttribute("aria-label","Tabelle"+(h?": "+h.textContent:"")); }
    const th=[...t.querySelectorAll("thead th")]; if(!w.closest("[data-eigen]")&&!th.some(x=>x.onclick||x.dataset.s)) th.forEach(x=>{ if(!x.hasAttribute("data-sort")){ x.setAttribute("data-sort",""); x.tabIndex=0; } });
    if(w.hasAttribute("data-eigen")||w.previousElementSibling?.classList.contains("csvz")||t.rows.length<4) return;
    const z=document.createElement("div"); z.className="csvz"; z.innerHTML='<button type="button">Tabelle als CSV</button>';
    z.firstChild.onclick=()=>{ const tt=w.querySelector("table"), rows=[...tt.rows].map(r=>[...r.cells].map(c=>{ const x=zellText(c), n=r.closest("thead")?null:zahlAus(x); return n==null||/^\d{6,}$/.test(x)?x:n; })); const h=w.closest(".panel")?.querySelector("h3"); csvLaden("haushaltsmonitor-"+norm(h?h.textContent:curView()).replace(/[^a-z0-9]+/g,"-").slice(0,60),rows[0],rows.slice(1)); };
    w.before(z);
  });
}
function sortieren(th){ const t=th.closest("table"), i=[...th.parentNode.children].indexOf(th), ab=th.getAttribute("aria-sort")!=="descending";
  t.querySelectorAll("th").forEach(x=>x.removeAttribute("aria-sort")); th.setAttribute("aria-sort",ab?"descending":"ascending");
  const b=t.tBodies[0], v=r=>{ const x=zellText(r.cells[i]||r.cells[0]), n=zahlAus(x); return n==null?x:n; };
  [...b.rows].map((r,k)=>({r,k,v:v(r)})).sort((x,y)=>{ const a=typeof x.v==="number", c=typeof y.v==="number"; if(a!==c) return a?-1:1; const d=a?x.v-y.v:y.v.localeCompare(x.v,"de"); return (ab?-d:d)||x.k-y.k; }).forEach(o=>b.appendChild(o.r)); }
document.addEventListener("click",e=>{ const th=e.target.closest("#view th[data-sort]"); if(th&&!e.target.closest(".gl")) sortieren(th); });
document.addEventListener("keydown",e=>{ if(e.key!=="Enter"&&e.key!==" ") return; const x=e.target; if(x.matches?.("#view tr.click,#view th[tabindex]")){ e.preventDefault(); x.click(); } });
addEventListener("DOMContentLoaded",()=>{ let q=0; new MutationObserver(()=>{ if(!q){ q=1; requestAnimationFrame(()=>{ q=0; tabellenPflege(); }); } }).observe(document.getElementById("view"),{childList:true,subtree:true}); });
