/* Geldfluss für den Haushaltsmonitor. Eigenes Bauteil (Shadow DOM), damit Stil und Kennungen
   nicht mit der übrigen Seite zusammenstoßen; Farben und Schriften kommen von der Seite.
   Aufruf: const g = zeigeGeldfluss(element, daten); beim Verlassen der Ansicht g.destroy(). */
"use strict";
(()=>{
const CSS=`
:host{display:block;font:16px/1.55 var(--f-body);font-variant-numeric:tabular-nums}
*{box-sizing:border-box;min-width:0}
h2,h3,h4{font-family:var(--f-display);line-height:1.15;margin:0;text-wrap:balance}
h3{font-size:1.4rem;font-weight:720}h4{font-size:1.02rem;font-weight:700}
p{margin:0;max-width:68ch}button{font:inherit}
[hidden]{display:none!important}
.nacht{--ink:#f3f7f5;--ink-2:#bfd6d3;--ink-3:#a3c2be;--surface:#123c41;--surface-2:#1d4f54;--line:#2c5d62;--line-strong:#5a8a8b;--accent:#ffd98a;--accent-ink:#14302f;
 --ein:#ffce73;--aus:#7fbab5;--gap:#ff9a76;--gma:#a3c2be;--neutral:#5c9191;--e1:#c98f35;--e2:#8d6a35;--a1:#3a7f7e;--a2:#4d9a96;color:var(--ink);background:var(--surface)}
.in{max-width:1640px;margin-inline:auto;padding:8px clamp(20px,4vw,64px) clamp(36px,4vw,56px)}
.kopf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,560px);gap:16px 48px;align-items:start}
h2{font-size:clamp(2rem,1.2rem + 2.2vw,3.3rem);font-weight:750;letter-spacing:-.02em;line-height:1.05}
#lead{font-size:1.1rem;color:#d5e4e1;margin-top:12px;min-height:3.1em}#lead b{color:#fff}
.cap{font-size:.86rem;color:var(--ink-2);margin-bottom:4px}
.years{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px}
.years button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:80px;font-size:.84rem;color:var(--ink-2);border-radius:6px;padding:4px 0}
.years button:hover{background:var(--surface-2)}
.years i{display:block;width:min(30px,66%);background:var(--neutral);border-radius:2px 2px 0 0;margin-top:2px}
.years span{border-top:1px solid var(--line-strong);width:100%;text-align:center;padding-top:2px}
.years [aria-pressed=true]{background:var(--surface-2);color:var(--ink);font-weight:700}.years [aria-pressed=true] i{background:var(--gap)}
.ctl{display:flex;flex-wrap:wrap;gap:10px 12px;margin-top:20px;align-items:center}
.seg{display:inline-flex;border:1px solid var(--line-strong);border-radius:8px;overflow:hidden}
.seg button,.btn{font-size:.92rem;min-height:44px;padding:7px 13px;border:0;background:transparent;color:var(--ink);cursor:pointer}
.btn{border:1px solid var(--line-strong);border-radius:8px}
.seg button:hover,.btn:hover{background:var(--surface-2)}
.seg [aria-pressed=true],.btn[aria-pressed=true],.seg [aria-pressed=true]:hover,.btn[aria-pressed=true]:hover{background:var(--accent);color:var(--accent-ink);font-weight:600}
.btn[aria-expanded=true]{background:var(--surface-2)}
.mehr{padding:14px 16px;background:var(--surface-2);border-radius:10px;margin-top:12px}
.nacht :focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px}
.hell :focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px}
.buehne{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:32px;margin-top:22px;align-items:start}
.buehne.blatt{grid-template-columns:minmax(0,1fr)}
.foot{color:var(--ink-2);font-size:.92rem;margin-top:12px;display:flex;flex-wrap:wrap;gap:4px 22px;align-items:center;justify-content:space-between}
.sub{color:var(--ink-2);font-size:.92rem}
.link{color:var(--accent);background:none;border:0;padding:8px 0;min-height:40px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-align:left}
.det{background:#1a494e;border-radius:12px;padding:22px 22px 18px;position:relative}
.det h4{margin-top:20px}.zu{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;border-radius:8px;background:none;color:var(--ink);cursor:pointer;display:none}.zu:hover{background:#2a6268}.zu svg{width:20px;height:20px;display:block;margin:auto}
.blatt .det{position:fixed;z-index:24;right:20px;bottom:20px;width:min(440px,calc(100vw - 40px));max-height:min(62vh,620px);overflow-y:auto;overscroll-behavior:contain;box-shadow:0 -6px 50px rgba(0,0,0,.5);transition:transform .28s cubic-bezier(.2,.8,.3,1),visibility .28s}
.blatt .det:not(.auf){visibility:hidden;transform:translateY(calc(100% + 40px))}.blatt .zu{display:block}.blatt .det h3{padding-right:44px}
#flow{position:relative;width:100%;margin-top:4px}
#flow svg,#flow canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#flow canvas{pointer-events:none}
#flow text{font-family:var(--f-body);fill:var(--ink);pointer-events:none}
#flow .n{font-weight:650}#flow .v{fill:#d5e4e1}
#flow .halo{stroke:var(--surface);stroke-width:4px;stroke-linejoin:round;paint-order:stroke}
#flow .hit{fill:transparent;cursor:pointer;outline:none}
#flow .hit:focus-visible{stroke:var(--accent);stroke-width:2}
#flow g.dim{opacity:.55}
#flow.auf #bands,#flow.auf #dots{animation:fuell 1.9s cubic-bezier(.45,.05,.35,1) both}
@keyframes fuell{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.colhead{display:flex;justify-content:space-between;gap:16px;font-size:.95rem;color:var(--ink-2)}
.colhead b{color:var(--ink);display:block;font:720 1.5rem/1.15 var(--f-display)}
.colhead div:last-child{text-align:right}
.colhead small,.big small{font:500 .95rem/1.2 var(--f-body);color:var(--ink-2);white-space:nowrap}
.big{font:740 2.1rem/1.1 var(--f-display);margin:10px 0 4px}
.hist{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;margin-top:16px}
.hist div{display:flex;flex-direction:column;justify-content:flex-end;height:92px;text-align:center;font-size:.76rem;color:var(--ink-2)}
.hist i{display:block;background:var(--neutral);border-radius:2px 2px 0 0}
.hist .on{color:var(--ink);font-weight:700}.hist .on i{background:var(--f)}
.hist span{border-top:1px solid var(--line-strong)}
.row{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:3px 14px;padding:7px 0;overflow-wrap:anywhere;font-size:.93rem}
.row b{white-space:nowrap;font-weight:600}
.row u{grid-column:1/-1;height:6px;background:var(--b,var(--f));border-radius:2px;text-decoration:none}
.row.tot,.row.tot b{font-weight:700}.summe{border-top:1px solid var(--line-strong);margin-top:3px}.row .link{min-height:0;padding:2px 0;color:var(--ink)}
.hell{background:var(--bg);color:var(--ink)}.hell .in{padding-block:clamp(32px,4vw,52px)}
.hell h3{margin-bottom:10px}.hell p{font-size:1.05rem;color:var(--ink-2)}
details{border-top:1px solid var(--line-strong)}details:first-of-type{margin-top:26px}details:last-of-type{border-bottom:1px solid var(--line-strong)}
summary{cursor:pointer;padding:14px 0;color:var(--ink);font-weight:600}summary:hover{color:var(--accent)}
.notes{columns:2;column-gap:44px;padding-left:18px;margin:4px 0 18px;color:var(--ink-2);font-size:.95rem}.notes li{break-inside:avoid;margin-bottom:12px}.notes b{color:var(--ink)}
.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:.88rem;width:100%;margin-bottom:18px}
th,td{text-align:right;padding:7px 10px;border-bottom:1px solid var(--line);white-space:nowrap}th{color:var(--ink-2);font-weight:600}th:first-child,td:first-child{text-align:left}tr.s td{font-weight:700}
@media(max-width:1400px){.buehne{grid-template-columns:minmax(0,1fr) 290px;gap:24px}.det{padding:20px 18px 16px}#lead{min-height:4.7em}}
@media(max-width:1000px){.kopf{grid-template-columns:minmax(0,1fr)}#lead{min-height:0}}
@media(max-width:860px){.in{padding:22px 16px 34px}.kopf{gap:14px}.ctl{margin-top:14px}.years button{height:66px;font-size:.78rem}
 .notes{columns:1}.buehne{margin-top:16px}.colhead b{font-size:1.25rem}.mehr{padding:12px}
 .blatt .det{left:0;right:0;bottom:calc(59px + env(safe-area-inset-bottom,0px));width:100%;max-height:48vh;max-height:48svh;border-radius:16px 16px 0 0;padding:18px 18px 14px}}
@media(max-width:480px){.years span,.hist{letter-spacing:-.01em}.ctl{column-gap:8px}.seg button,.btn{padding-inline:9px}#anp span,.cap .tap{display:none}#lead{font-size:1rem}}
@media (prefers-reduced-motion:reduce){#flow.auf #bands,#flow.auf #dots{animation:none}.blatt .det{transition:none}}
@media print{.nacht{--ink:#000;--ink-2:#222;--ink-3:#444;--surface:#fff;--surface-2:#f1f3f2;--line:#cfd6d4;--line-strong:#a9b4b1;--ein:#d99a1c;--aus:#3f8f8a;--gap:#c8481c;--gma:#666;--neutral:#a9b4b1;--e1:#f0c877;--e2:#f5dca8;--a1:#bfdedb;--a2:#9fcdc9}
 .in{padding:0 0 12px!important}.ctl,.mehr,details,.cap .tap,.zu,#pause{display:none!important}#lead,#lead b,#flow .v{color:#222;fill:#222}.det,.blatt .det{position:static;background:none;border:1px solid #ccc;visibility:visible;transform:none;max-height:none;width:100%;box-shadow:none;margin-top:12px}.buehne{display:block}
 #flow,.det{break-inside:avoid}#flow{width:100%!important;height:auto!important;aspect-ratio:var(--ar)}#flow canvas{display:none}}
`;
const HTML=`<div class="nacht"><div class="in">
  <div class="kopf">
    <div><h2>Wohin fließt das Geld?</h2><p id="lead" aria-live="polite"></p></div>
    <div><div class="cap">Fehlbetrag je Jahr in Mio. €<span class="tap">, zum Wechseln ein Jahr wählen</span></div><div class="years" id="years"></div></div>
  </div>
  <div class="ctl">
    <div class="seg" id="unit" role="group" aria-label="Einheit"><button type="button" data-v="mio">Mio. €</button><button type="button" data-v="ew">je Einwohner</button><button type="button" data-v="100">von 100 €</button></div>
    <button type="button" class="btn" id="anp" aria-controls="mehr" aria-expanded="false">Ansicht<span> anpassen</span></button>
  </div>
  <div class="ctl mehr" id="mehr" hidden>
    <div class="seg" id="mode" role="group" aria-label="Umfang"><button type="button" data-v="kurz">Überblick</button><button type="button" data-v="alle">Alle Teile</button></div>
    <div class="seg" id="grp" role="group" aria-label="Ausgaben ordnen"><button type="button" data-v="ber">Nach Bereich</button><button type="button" data-v="art">Nach Kostenart</button></div>
    <button type="button" class="btn" id="flood">Flut-Wiederaufbau zeigen</button>
    <button type="button" class="btn" id="tour">Jahre abspielen</button>
  </div>
  <div class="buehne" id="bu"><div>
    <div class="colhead"><div>Woher das Geld kommt<b id="sumE"></b></div><div>Wohin das Geld geht<b id="sumA"></b></div></div>
    <div class="scroll" id="sc" tabindex="-1"><div id="flow"><svg id="bands" aria-hidden="true"></svg><canvas id="dots" aria-hidden="true"></canvas><svg id="labels" role="group" aria-label="Geldfluss: Bereiche zum Anklicken"></svg></div></div>
    <div class="foot"><p>Jedes Licht steht für 100.000 €. Gestrichelt ist, was fehlt oder noch nicht benannt ist. <span id="hint"></span></p><button type="button" class="link" id="pause"></button></div>
  </div>
  <section class="det" id="det" aria-label="Erklärung zur Auswahl"><button type="button" class="zu" id="zu" aria-label="Erklärung schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div id="dl" aria-live="polite"></div><div id="dr"></div></section></div>
</div></div>
<div class="hell"><div class="in"><h3>Gut zu wissen</h3><p>Die Zahlen für 2027 sind ein Entwurf und können sich bis zum Beschluss noch ändern. Abschreibungen zählen hier mit, Investitionen und Kredite nicht.</p>
<details><summary>Alle Hinweise zur Grafik</summary><ul class="notes" id="notes"></ul></details>
<details><summary>Alle Zahlen als Tabelle</summary><div class="scroll" id="tbl"></div></details></div></div>`;
let merk=null, aktiv=null; // merk: letzte Auswahl, bleibt beim Wechsel von Ansicht oder Darstellung erhalten
window.zeigeGeldfluss=function(host,D,opt={}){
const root=host.shadowRoot||host.attachShadow({mode:"open"});
root.innerHTML="<style>"+CSS+"</style>"+HTML;
let tot_=false;
const J=D.jahre,$=i=>root.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nf=(v,d)=>v.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});
const mio=v=>Math.abs(v)<1e5?nf(v,0)+" €":nf(v/1e6,Math.abs(v)<1e6?2:1)+" Mio. €";
const TXT={
est:"Die Stadt erhält einen festen Anteil an der Einkommensteuer ihrer Einwohnerinnen und Einwohner.",
gew:"Zahlen die Betriebe im Stadtgebiet. Die Einnahme schwankt stark, weil Vorauszahlungen und Nachzahlungen für Vorjahre zusammenkommen.",
grs:"Zahlen Grundstückseigentümer, bei Mietwohnungen meist über die Nebenkosten auch die Mieter.",
ust:"Anteil der Stadt an der Umsatzsteuer.",
wst:"Zum Beispiel Hunde-, Zweitwohnungs- und Vergnügungssteuer sowie Ausgleichsleistungen des Landes.",
sz:"Allgemeine Zuweisung des Landes. Sie sinkt, wenn die Stadt im Bezugszeitraum viele Steuern eingenommen hat.",
zuw:"Zuschüsse von Land und Bund für bestimmte Aufgaben, etwa Ganztag oder Flüchtlinge. Darin sind auch aufgelöste frühere Bauzuschüsse, die kein neues Geld bringen.",
geb:"Zum Beispiel Müllgebühren, Friedhof, Parken, Elternbeiträge, Mieten und Pachten.",
son:"Erstattungen, Finanzerträge und übrige Erträge.",
kreis:"Mit den Umlagen finanziert der Kreis Euskirchen seine Aufgaben, darunter das Jugendamt und den Nahverkehr. Die Höhe beschließt der Kreistag.",
v01:"Rat, Verwaltungsführung, zentrale Dienste, Bauhof und Gebäudemanagement. Ein Teil davon arbeitet für die anderen Bereiche.",
v03:"Grundschulen, weiterführende Schulen und Offener Ganztag. Lehrkräfte bezahlt das Land, nicht die Stadt.",
v12:"Straßen, Straßenreinigung, Winterdienst, Parkraum und Nahverkehr.",
v02:"Feuerwehr, Katastrophenschutz, Ordnungsamt und Wahlen.",
v05:"Leistungen für Asylbewerber, soziale Einrichtungen, Kitas, Jugendtreffs und Spielplätze.",
v13:"Parks, Friedhöfe, Gewässer und Wirtschaftswege.",v11:"Vor allem die Müllabfuhr. Sie wird weitgehend über Gebühren bezahlt.",
v08:"Sporthallen, Sportplätze und das eifelbad.",v04:"Museen, Bücherei, Kurbetrieb, Tourismus, Märkte und Dorfgemeinschaftshäuser.",
v09:"Stadtplanung, Baugenehmigungen und Denkmalpflege.",wum:"Gewerbesteuerumlage, Krankenhausfinanzierung und übrige allgemeine Finanzposten.",
V032111:"Der Haushaltsplan weist alle Grundschulen nur zusammen aus. Wie viel davon auf die einzelnen Standorte entfällt, steht dort nicht.",
V032171:"Laufende Kosten des städtischen Gymnasiums. 2027 ist darin Geld für den Umbau von Klassenräumen für das neunjährige Abitur (G9) enthalten.",
V032431:"Vor allem die Schülerbeförderung, dazu Inklusion und schulübergreifende Aufgaben.",
V032321:"Nachmittagsbetreuung an den Grundschulen, vor allem Zuschüsse an die Träger.",
zuwg0:"Frühere Zuschüsse für Bauten werden über die Nutzungsdauer verteilt als Ertrag gebucht. Neues Geld kommt dadurch nicht herein.",
wstg0:"Das Land gleicht damit Steuerausfälle durch den Familienleistungsausgleich aus.",
gewg1:"Nachzahlungen und Erstattungen für frühere Jahre. Sie stehen erst im Ergebnis, geplant werden sie nicht.",
grsg2:"Nachzahlungen und Erstattungen für frühere Jahre. Sie stehen erst im Ergebnis, geplant werden sie nicht.",
gebg3:"2027 fast vollständig Entgelte für die Nutzung sozialer Einrichtungen.",
song0:"Eigenkapitalverzinsung von Abwasserwerk und Forst, Beitrag des Forstbetriebs und Gewinnausschüttung der ene.",
zins:"Zinsen für Kredite und sonstige Finanzaufwendungen.",
per:"Löhne, Gehälter, Bezüge sowie Pensionen und Beihilfen.",sach:"Unterhaltung von Gebäuden und Straßen, Energie, Reinigung, Müllabfuhr und weitere Dienstleistungen.",
tra:"Zuschüsse an Vereine und Träger, Leistungen für Asylbewerber sowie Umlagen außerhalb des Kreises.",
afa:"Wertverlust von Gebäuden, Straßen und Fahrzeugen. Es belastet das Ergebnis, ohne dass in dem Jahr Geld abfließt.",
sam:"Mieten, Versicherungen, IT, Aus- und Fortbildung und übrige Aufwendungen.",
gma:"Fachwort: globaler Minderaufwand. Der Plan unterstellt pauschal, dass ein Teil der Ausgaben nicht anfällt, ohne zu sagen, wo.",
net:"Überschuss aus den außerordentlichen Posten, vor allem Hochwasser.",
fle:"Erstattungen und Erträge für die Beseitigung der Hochwasserschäden von 2021.",
fla:"Aufwendungen für die Beseitigung der Hochwasserschäden. In den Plänen ab 2026 stehen ihnen gleich hohe Erträge gegenüber."};
let mode="kurz",cw=0,tri=false,op=null,opT=1,opS=0,yi=6,grp="ber",unit="ew",flood=false,sel="gap",hov=null,run=!matchMedia("(prefers-reduced-motion:reduce)").matches,still=!run,tourT=0;
if(merk)({mode,op,yi,grp,unit,flood,sel,run,still}=merk);
yi=J.indexOf(2027);unit="ew"; // jeder Besuch beginnt mit 2027 je Einwohner
let auf=false,anp=!!opt.alles; // auf: Erklärung als Blatt geöffnet
const gapV=D.ergebnis.map(v=>-v),netV=D.floodEin.map((v,i)=>v-D.floodAus[i]);
const zero=J.map(()=>0);
const kidsOf=x=>x.k.filter(q=>q.id);
function sides(){
 const top=[[...D.ein.map(x=>({...x,c:"ein"})),{id:"net",n:"Außerordentlicher Überschuss",s:"Außerordentlich",v:flood?zero:netV,k:[],c:"ein"},{id:"fle",n:"Erstattungen Hochwasser",s:"Flut-Erstattungen",v:flood?D.floodEin:zero,k:[],c:"ein"},
  {id:"gma",n:"Pauschale Kürzung",s:"Pausch. Kürzung",v:D.gma,k:[],c:"gma"},{id:"gap",n:"Fehlbetrag",s:"Fehlbetrag",v:gapV,k:[],c:"gap"}],
  [...D[grp].map(x=>({...x,c:"aus"})),{id:"fla",n:"Wiederaufbau nach der Flut",s:"Flut-Wiederaufbau",v:flood?D.floodAus:zero,k:D.floodK,c:"aus"}]];
 const kid=x=>kidsOf(x).map(q=>({...q,c:x.c,pa:x.id,pn:x.n}));
 // Schmales Handy: geöffneter Bereich wird in der Spalte aufgeklappt. Sonst: eigene Ebene außen.
 const[L,R]=top.map(a=>a.flatMap(x=>{const n={...x,m:kidsOf(x).filter(q=>q.v[yi]>500).length};return!tri&&op==x.id?[{...n,hd:1},...kid(x)]:[n]}));
 const[Q,P]=[L,R].map(a=>tri?a.flatMap(x=>x.v.some(Boolean)&&(mode=="alle"||op==x.id)?kid(x):[]):[]);
 return{L,R,P,Q}}
const nodes=()=>[...S.L,...S.R,...S.P,...S.Q];
let S=sides();
const tot=i=>S.R.filter(x=>!x.hd).reduce((s,x)=>s+x.v[i],0),inc=i=>S.L.filter(x=>x.c=="ein"&&!x.hd).reduce((s,x)=>s+x.v[i],0);
const fmt=(v,i=yi)=>unit=="ew"?(v>0&&v/D.ew[i]<.5?"unter 1 €":nf(v/D.ew[i],0)+" €"):unit=="100"?nf(v/tot(i)*100,1)+" €":mio(v);
const unitTxt=()=>unit=="ew"?" je Einwohner":unit=="100"?" von 100 €":"";
// Werte laufen beim Jahreswechsel weich um
let cur={},from={},to={},t0=0,moving=false;
const target=()=>{const o={};for(const x of nodes())o[x.id+(x.c=="aus"?">":"<")]=x.hd?0:Math.max(0,x.v[yi]);return o};
function go(anim=true){to=target();from={...cur};if(!anim||still)cur={...to},moving=false;else{for(const k in to)if(!(k in from))from[k]=0;t0=performance.now();moving=true}}
let W=0,H=0,K=0,wide=true,geo={L:[],R:[],P:[],Q:[]},pos=null,pos0=null;
const minS=()=>wide?41:43,slot=(v,k)=>Math.max(v*k+(wide?8:6),minS()*Math.min(1,v/500));
const leafS=v=>Math.max(v*K+4,20*Math.min(1,v/500));
const HZ=()=>Math.max(600,Math.min(720,innerHeight-330));
const areaS=(x,val)=>{const ks=(x.c=="aus"?S.P:S.Q).filter(q=>q.pa==x.id);return Math.max(ks.reduce((a,q)=>a+leafS(Math.max(0,val(q))),0),slot(Math.max(0,val(x)),K))+(val(x)>500&&(ks.length||mode=="alle")?9:0)};
const maxH=f=>Math.max(...J.map((_,i)=>Math.max(...["L","R"].map(s=>S[s].reduce((a,x)=>a+f(x,q=>Math.max(0,q.v[i])),0)))));
function scale(){const keep=op;op=null;S=sides();H=wide?HZ():780;
 if(mode=="alle")K=400/Math.max(...J.map((_,i)=>tot(i)));
 else{let lo=0,hi=1e-3;for(let n=0;n<40;n++){const m=(lo+hi)/2;maxH((x,v)=>slot(v(x),m))<=H?lo=m:hi=m}K=lo}
 op=keep;S=sides();if(mode=="alle")H=0;
 H=Math.ceil(Math.max(H,maxH(tri?areaS:(x,v)=>x.hd?minS()+8:slot(v(x),K))));
 pos=columns();fit()}
// Spalten: Einnahmeteile, Einnahmen, Haushalt, Bereiche, Teile. Geschlossene Ebenen fallen mit ihrer Nachbarspalte zusammen.
function columns(){const oL=S.Q.length>0,oR=S.P.length>0,a=wide?(oL?272:192):(oL?236:0),b=wide?(oR?W-272:W-236):(oR?W-236:W),n=2+oL+oR,at=i=>a+(b-a)*i/n;
 return{oL,oR,ql:at(0),src:at(oL?1:0),hub:at(oL?2:1),area:at(oL?3:2),leaf:at(n),gap:(b-a)/n}}
function fit(){$("flow").style.width=W+"px";$("flow").style.height=H+"px";$("flow").style.setProperty("--ar",W+"/"+H);const c=$("dots"),r=Math.min(2,devicePixelRatio||1);c.width=W*r;c.height=H*r;c.getContext("2d").setTransform(r,0,0,r,0,0);
 for(const s of["bands","labels"])$(s).setAttribute("viewBox",`0 0 ${W} ${H}`)}
const blatt=()=>mode=="alle"||$("bu").clientWidth<1100;
function size(){$("bu").classList.toggle("blatt",blatt());cw=$("sc").clientWidth;W=mode=="alle"?Math.max(cw,1120):cw;tri=mode=="alle"||cw>=640;wide=W>=840;scale()}
const now3=()=>{if(!pos0||opT>=1)return pos;const e=1-(1-opT)**3,o={...pos};for(const k of["ql","src","hub","area","leaf"])o[k]=pos0[k]+(pos[k]-pos0[k])*e;return o};
function layout3(){const X=now3();
 for(const s of["L","R"]){const sg=s=="L"?"<":">",val=x=>cur[x.id+sg]||0,A=S[s],sum=A.reduce((q,x)=>q+areaS(x,val),0),nv=A.filter(x=>val(x)>500).length;
  const ex=mode=="alle"?Math.max(0,Math.min(30,(H*.92-sum)/Math.max(1,nv))):0,lf=[];
  let y=(H-sum-ex*nv)/2,h=(H-A.reduce((q,x)=>q+val(x)*K,0))/2;
  geo[s]=A.map(x=>{const v=val(x),th=v*K,sl=areaS(x,val)+(v>500?ex:0),o={x,v,s,sl,th,top:y,y:y+(sl-th)/2,hy:h,x0:s=="L"?X.src:X.hub+7,x1:s=="L"?X.hub-7:X.area};
   const ks=(s=="L"?S.Q:S.P).filter(q=>q.pa==x.id);let ly=y+(sl-ks.reduce((a,q)=>a+leafS(val(q)),0))/2,ay=o.y;
   for(const q of ks){const w=val(q),t=w*K,ls=leafS(w);lf.push({x:q,v:w,s,leaf:1,sl:ls,th:t,top:ly,y:ly+(ls-t)/2,hy:ay,x0:s=="L"?X.ql:X.area,x1:s=="L"?X.src:X.leaf});ly+=ls;ay+=t}
   y+=sl;h+=th;return o});geo[s=="L"?"Q":"P"]=lf}}
function layout(){if(tri)return layout3();geo.P=[];geo.Q=[];const xs={L:[0,W/2-7],R:[W/2+7,W]};
 for(const s of["L","R"]){const a=s=="L"?"<":">",A=S[s].map(x=>({x,v:x.hd?0:cur[x.id+a]||0}));
  const sz=n=>n.x.hd?(minS()+8)*opT:n.x.pa?n.v*K+(slot(n.v,K)-n.v*K)*opT:slot(n.v,K);
  let y=(H-A.reduce((q,n)=>q+sz(n),0))/2,h=(H-A.reduce((q,n)=>q+n.v*K,0))/2;
  geo[s]=A.map(n=>{const sl=sz(n),th=n.v*K,o={...n,s,sl,th,top:y,y:y+(sl-th)/2,hy:h,x0:xs[s][0],x1:xs[s][1]};y+=sl;h+=th;return o})}}
const allG=()=>[...geo.L,...geo.R,...geo.P,...geo.Q];
const BAND={ein:"url(#gE)",aus:"url(#gA)",gap:"var(--gap)",gma:"var(--gma)"};
const COL={ein:"var(--ein)",aus:"var(--aus)",gap:"var(--gap)",gma:"var(--gma)"};
const bandP=(g,a,b)=>{const m=(g.x0+g.x1)/2,[p,q]=g.s=="L"?[g.y,g.hy]:[g.hy,g.y];
 return`M${g.x0} ${p+a}C${m} ${p+a} ${m} ${q+a} ${g.x1} ${q+a}L${g.x1} ${q+b}C${m} ${q+b} ${m} ${p+b} ${g.x0} ${p+b}Z`};
const act=()=>hov||sel;
const isOn=g=>{const a=act();return!a||a=="gap"&&!hov||a==g.x.id||a==g.x.pa||nodes().some(q=>q.id==a&&q.pa==g.x.id)};
function draw(){layout();const all=allG().filter(g=>g.v>500),mid=geo.R[0].x0-7;
 const gr=(i,a,b,c)=>`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${a}" x2="${b}" y1="0" y2="0">${c.map((f,k)=>`<stop offset="${k/(c.length-1)}" style="stop-color:var(--${f})"/>`).join("")}</linearGradient>`;
 $("bands").innerHTML=gr("gE",geo.L[0].x0,mid,["e1","e2"])+gr("gA",mid,geo.R[0].x1,["a1","a2"])+all.map(g=>{const open=g.x.c=="gap"||g.x.c=="gma",on=isOn(g),h=Math.max(1,g.th);
  return`<path d="${bandP(g,0,h)}" fill="${BAND[g.x.c]}" fill-opacity="${open?.2*(on?1:.4):(g.leaf?.75:.95)*(on?1:.25)}" ${open?`stroke="${COL[g.x.c]}" stroke-width="1.8" stroke-dasharray="6 5" stroke-opacity="${on?1:.5}"`:""}/>`+
  (open?"":`<rect x="${g.s=="L"?g.x0:g.x1-7}" y="${g.y}" width="7" height="${h}" rx="1.5" fill="${COL[g.x.c]}" opacity="${on?1:.4}"/>`)}).join("")+
  (()=>{const l=geo.L.filter(g=>g.x.c=="ein"),r=geo.R.filter(g=>!g.x.hd),y=r[0].hy,h=r.reduce((s,g)=>s+g.th,0),a=l.reduce((s,g)=>s+g.th,0);
   return`<rect x="${mid-7}" y="${geo.L[0].hy}" width="14" height="${a}" fill="var(--ink)"/><rect x="${mid-6}" y="${geo.L[0].hy+a}" width="12" height="${Math.max(0,h-a)}" fill="none" stroke="var(--ink-2)" stroke-dasharray="4 4"/>`})();
 }
function labels3(){const Z=wide?15:14,ha="halo",X=now3(),ok=g=>g.x.v[yi]>500;
 const g3=(g,t,a,b)=>`<g class="${isOn(g)?"":"dim"}">${t}<rect class="hit" data-id="${g.x.id}" tabindex="0" role="button" aria-label="${esc((g.x.pn?g.x.pn+", ":"")+g.x.n)}: ${fmt(g.x.v[yi])}${unitTxt()}" aria-pressed="${sel==g.x.id}" ${mode=="kurz"&&g.x.m>1?`aria-expanded="${op==g.x.id}"`:""} x="${a}" y="${g.top}" width="${Math.max(10,b-a)}" height="${Math.max(0,g.sl)}"/></g>`;
 const nm=(x,px)=>x.n.length*(wide?8.3:8)<=px?x.n:x.s,more=g=>mode=="alle"||g.x.m<2?"":op==g.x.id?(tri&&pos.gap<165?"":" · schließen"):wide||!op?` · ${g.x.m} Teile`:"";
 const top=(g,L)=>{const cy=g.y+g.th/2,open=L?pos.oL:pos.oR,bar=L?g.x0:g.x1,inn=!open&&!wide;
  // innen (schmal), sonst außen neben dem Balken
  const x=L?(inn?bar+12:bar-10):(inn?bar-12:bar+10),an=L!=inn?"end":"start",px=inn?pos.gap-24:open?pos.gap-(L?14:20):L?182:224;
  return g3(g,`<text class="n ${ha}" x="${x}" y="${cy-3}" text-anchor="${an}" font-size="${Z}">${esc(nm(g.x,px))}</text><text class="v ${ha}" x="${x}" y="${cy+14}" text-anchor="${an}" font-size="${Z}">${fmt(g.x.v[yi])}${more(g)}</text>`,
   L?(open?Math.max(X.ql+30,bar-150):0):X.hub+20,L?X.hub-20:(open?Math.min(X.leaf-30,bar+170):W))};
 const leaf=(g,L)=>{const cy=g.top+g.sl/2+4.5,w=wide?88:82,xv=L?g.x0-8:g.x1+w+8,xn=L?xv-w:xv+8;
  return g3(g,`<text class="v" x="${xv}" y="${cy}" text-anchor="end" font-size="14">${fmt(g.x.v[yi])}</text><text class="n" x="${xn}" y="${cy}" text-anchor="${L?"end":"start"}" font-size="14">${esc(wide&&g.x.n.length<=21?g.x.n:g.x.s)}</text>`,L?0:g.x1-30,L?g.x0+30:W)};
 return[...geo.L.filter(ok).map(g=>top(g,true)),...geo.R.filter(ok).map(g=>top(g,false)),...geo.Q.filter(ok).map(g=>leaf(g,true)),...geo.P.filter(ok).map(g=>leaf(g,false))].join("")}
function drawLabels(){const f=root.activeElement?.dataset?.id;if(tri){$("labels").innerHTML=labels3();if(f)root.querySelector(`#labels [data-id="${f}"]`)?.focus();return}
 $("labels").innerHTML=[...geo.L,...geo.R].filter(g=>g.x.v[yi]>500).map(g=>{const L=g.s=="L",cy=g.top+g.sl/2,x=wide?(L?g.x0-12:g.x1+(g.x.pa?24:12)):(L?12:W-12),an=wide?(L?"end":"start"):(L?"start":"end");
  const halo=wide?"":"halo",val=fmt(g.x.v[yi]);
  const nm=wide&&g.x.n.length<=(g.x.pa?27:28)?g.x.n:g.x.s,more=g.x.hd?" · zuklappen":g.x.m>1?` · ${g.x.m} Teile`:"";
  return`<g class="${isOn(g)?"":"dim"}"><text class="n ${halo}" x="${x}" y="${cy-3}" text-anchor="${an}" font-size="15">${esc(nm)}</text><text class="v ${halo}" x="${x}" y="${cy+14}" text-anchor="${an}" font-size="14">${val}${more}</text>
  <rect class="hit" data-id="${g.x.id}" tabindex="0" role="button" aria-label="${esc(g.x.n)}: ${val}${unitTxt()}" aria-pressed="${sel==g.x.id}" ${g.x.m>1?`aria-expanded="${!!g.x.hd}"`:""} x="${L?0:W/2+30}" y="${g.top}" width="${W/2-30}" height="${Math.max(0,g.sl)}"/></g>`}).join("");
 if(f)root.querySelector(`#labels [data-id="${f}"]`)?.focus()}
const ctx=$("dots").getContext("2d"),farbe={ein:"#ffe6b0",aus:"#d2efeb"};
function dots(t){ctx.clearRect(0,0,W,H);const r=wide?1.5:1.25;
 for(const g of allG()){if(g.x.c=="gap"||g.x.c=="gma")continue;const n=Math.round(g.v/1e5);if(!n)continue;
  ctx.globalAlpha=isOn(g)?(wide?.95:.7):.16;ctx.fillStyle=g.s=="L"?farbe.ein:farbe.aus;ctx.beginPath();
  const[p,q]=g.s=="L"?[g.y,g.hy]:[g.hy,g.y],h=Math.max(0,g.th-2*r);
  for(let i=0;i<n;i++){const u=(i*.61803+t*.075+g.y*.013)%1,l=(i*.75488+.37)%1,e=u*u*(3-2*u),w=1-u;
   const x=g.x0+(g.x1-g.x0)*(1.5*w*w*u+1.5*w*u*u+u*u*u),y=p+(q-p)*e+r+l*h;ctx.rect(x-r,y-r,2*r,2*r)}
  ctx.fill()}ctx.globalAlpha=1}
let clock=0,last=0,vis=true;
function frame(now){if(tot_)return;const dt=Math.min(.05,(now-last)/1000);last=now;
 if(opT<1){opT=Math.min(1,(now-opS)/450);draw();drawLabels()}
 if(moving){const p=Math.min(1,(now-t0)/800),e=1-(1-p)**3;for(const k in to)cur[k]=from[k]+(to[k]-from[k])*e;if(p==1)moving=false;draw();drawLabels()}
 if(vis&&(run||moving||opT<1)){if(run)clock+=dt;dots(clock)}
 requestAnimationFrame(frame)}
function paint(){draw();drawLabels();dots(clock)}
const status=i=>J[i]<2025?"Ergebnis "+J[i]:J[i]==2025?"Vorläufiges Ergebnis 2025":J[i]==2026?"Haushaltsplan 2026":J[i]==2027?"Entwurf 2027, noch nicht beschlossen":"Vorausschau "+J[i]+" aus dem Entwurf 2027";
function satz(){const g=gapV[yi],y=J[yi];return`Links kommt das Geld an, rechts wird es ausgegeben. ${y} ${y<=2025?"fehlten":"fehlen"} <b>${mio(g)}</b>, rund ${nf(g/D.ew[yi],0)} € je Einwohner. Je breiter ein Band, desto mehr Geld. Ein Klick darauf erklärt es.`}
const nbsp=s=>s.replace(/(\d) (?=Mio\.|€)/g,"$1\u00a0").replace(/Mio\. €/g,"Mio.\u00a0€");
function text(){
 $("lead").innerHTML=nbsp(satz());
 $("mehr").hidden=!anp;$("anp").hidden=!!opt.alles;$("anp").setAttribute("aria-expanded",anp);
 $("hint").textContent=(unit=="ew"?`Gerechnet ist mit ${nf(D.ew[yi],0)} Einwohnern. `:"")+(mode=="kurz"?"Wo „Teile“ steht, öffnet ein Klick die nächste Ebene.":"")+(W>cw?" Die Grafik lässt sich seitlich verschieben.":"");const ein=v=>nbsp(fmt(v))+`<small>${unitTxt()}</small>`;$("sumE").innerHTML=ein(inc(yi));$("sumA").innerHTML=ein(tot(yi));
 const mx=Math.max(...gapV);
 $("years").innerHTML=J.map((j,i)=>`<button data-i="${i}" aria-pressed="${i==yi}" aria-label="${j}: Fehlbetrag ${mio(gapV[i])}">${nf(gapV[i]/1e6,gapV[i]<1e5?2:1)}<i style="height:${Math.max(1.5,gapV[i]/mx*(cw>=640?32:22))}px"></i><span>${$("years").clientWidth>=420?j:"’"+String(j).slice(2)}</span></button>`).join("");
 for(const[id,v]of[["mode",mode],["grp",grp],["unit",unit]])for(const b of $(id).children)b.setAttribute("aria-pressed",b.dataset.v==v);
 $("flood").setAttribute("aria-pressed",flood);$("pause").textContent=run?"Lichter anhalten":"Lichter fließen lassen";
 $("tour").textContent=tourT?"Abspielen stoppen":"Jahre abspielen"}
function row(n,v,mx,c="",go){return`<div class="row ${c}"><span>${go?`<button class="link" data-go="${go}">${esc(n)}</button>`:esc(n)}</span><b>${v<0?"−"+fmt(-v):fmt(v)}</b>${mx?`<u style="width:${Math.max(.4,Math.max(0,v)/mx*100)}%"></u>`:""}</div>`}
// „Unterm Strich“: Ausgaben minus eigene Einnahmen plus Verrechnung mit Bauhof, Gebäuden und Verwaltung
function strich(x){const N=D.netto||{},ks=N[x.id]?[x.id]:x.c=="aus"&&!x.pn?x.k.map(q=>q.id).filter(q=>N[q]):[];if(!ks.length)return"";
 if(J[yi]==2025)return`<h4>Unterm Strich 2025</h4><p class="sub" style="margin-top:6px">Für 2025 lässt sich das noch nicht sagen. Im vorläufigen Ergebnis fehlt der größte Teil der internen Verrechnung.</p>`;
 const v=x.v[yi],E=ks.reduce((s,q)=>s+N[q][0][yi],0),V=ks.reduce((s,q)=>s+N[q][1][yi],0),n=v-E+V;
 return`<h4>Unterm Strich ${J[yi]}</h4><div style="margin-top:4px">`+row("Ausgaben",v)+row("abzüglich eigener Einnahmen",E)+(Math.abs(V)>500?row(V>0?"zuzüglich Anteil an Bauhof, Gebäuden und Verwaltung":"abzüglich Leistungen für andere Bereiche",Math.abs(V)):"")+row(n<0?"bleibt als Überschuss":"kostet die Stadt unterm Strich",Math.abs(n),0,"tot summe")+`</div><p class="sub" style="margin-top:6px">${n<0?"Dieses Geld hilft, andere Aufgaben zu bezahlen.":"Das zahlt die Stadt aus ihrem allgemeinen Geld, vor allem aus Steuern."}</p>`}
function detail(){$("det").classList.toggle("auf",auf);let x=nodes().find(q=>q.id==sel);if(!x){sel="gap";x=S.L.find(q=>q.id=="gap")}
 const v=x.v[yi],isGap=x.id=="gap",ew=unit=="ew",hv=x.v.map((q,i)=>ew?q/D.ew[i]:q/1e6),mx=Math.max(...hv,ew?.001:1e-6),eng=mx>=(ew?1000:10),hz=q=>nf(q,ew?0:1);
 const p=yi&&x.v[yi-1]>0?(ew?hv[yi]-hv[yi-1]:v-x.v[yi-1]):null,pt=q=>ew?(q<.5?"Weniger als 1 €":nf(q,0)+" €"):mio(q);
 $("det").style.setProperty("--f",`var(--${x.c})`);
 $("dl").innerHTML=`<h3>${esc(isGap?"So entsteht der Fehlbetrag "+J[yi]:x.n)}</h3>${isGap?"":`<div class="big">${fmt(v)}<small>${unitTxt()}</small></div>`}<p class="sub"${isGap?' style="margin-top:8px"':""}>${isGap&&unit!="mio"?(ew?"Beträge je Einwohner. ":"Beträge von 100 € Ausgaben. "):""}${esc(status(yi))}${p!=null?`. ${p==0?"Unverändert":pt(Math.abs(p))+(p>0?" mehr":" weniger")} als ${J[yi-1]}`:""}.</p>
 ${isGap?"":`<p style="margin-top:12px">${esc(TXT[x.id]||(x.pn?"Gehört zu „"+x.pn+"“.":""))}</p>
 <div class="hist" role="img" aria-label="${esc(x.n)} 2021 bis 2030 in ${ew?"Euro je Einwohner":"Mio. €"}: ${J.map((j,i)=>j+" "+hz(hv[i])).join(", ")}">${J.map((j,i)=>`<div class="${i==yi?"on":""}">${!eng||i==yi||(i==0||i==9)&&Math.abs(i-yi)>1?hz(hv[i]):""}<i style="height:${Math.max(1,Math.max(0,hv[i])/mx*50)}px"></i><span>’${String(j).slice(2)}</span></div>`).join("")}</div><p class="sub" style="margin-top:4px">2021 bis 2030 in ${ew?"€ je Einwohner":"Mio. €"}</p>`}${isGap?"":'<button class="link" id="back">'+(x.pn?"Zurück zu: "+esc(x.pn):"Auswahl aufheben")+"</button>"}`;
 let h="";
 if(isGap){const A=tot(yi),E=inc(yi);const z=(q,c)=>q.replace("<u style=\"","<u style=\"--b:var(--"+c+");");h=`<div style="margin-top:14px">`+z(row("Ausgaben",A,A),"aus")+z(row("abzüglich Einnahmen",E,A),"ein")+(D.gma[yi]?z(row("abzüglich pauschaler Kürzung, noch nicht benannt",D.gma[yi],A),"gma"):"")+z(row("bleibt als Fehlbetrag",v,A,"tot"),"gap")+`</div><p class="sub" style="margin-top:12px">Ein Fehlbetrag verringert das Eigenkapital der Stadt.</p>`}
 else if(x.k.length){const k=[...x.k].map(q=>({n:q.n,v:q.v[yi],id:q.k?.length&&nodes().some(z=>z.id==q.id)&&q.id})).filter(q=>Math.round(q.v)).sort((a,b)=>b.v-a.v),t=k.slice(0,x.k[0].id?20:9),r=v-t.reduce((s,q)=>s+q.v,0),m=t[0]?.v||1;
  h=`<h4>Was dahintersteckt</h4>`+t.map(q=>row(q.n,q.v,m,"",q.id)).join("")+(k.length>t.length?row(`${k.length-t.length} weitere Posten zusammen`,r,m):"")+`<p class="sub" style="margin-top:10px">${t.some(q=>q.id)?"Ein Klick auf einen Teil zeigt seine einzelnen Posten.":x.k[0].id?"":"Bezeichnungen wie im Haushaltsplan."+(x.c=="ein"?" LZ steht für Landeszuweisung.":"")}</p>`}
 $("dr").innerHTML=strich(x)+h;const b=$("back");if(b)b.onclick=up;for(const q of root.querySelectorAll("#dr [data-go]"))q.onclick=()=>pick(q.dataset.go)}
function table(){const r=(x)=>`<tr><td>${esc(x.n)}</td>${x.v.map(v=>`<td>${nf(v/1e6,2)}</td>`).join("")}</tr>`,s=(n,v)=>`<tr class="s"><td>${n}</td>${v.map(q=>`<td>${nf(q/1e6,2)}</td>`).join("")}</tr>`;
 const sub=x=>r(x)+kidsOf(x).map(q=>r({...q,n:"\u2003"+q.n})).join("");
 $("tbl").innerHTML=`<table><thead><tr><th>in Mio. €</th>${J.map(j=>`<th>${j}</th>`).join("")}</tr></thead><tbody>${S.L.filter(x=>x.c=="ein"&&!x.pa&&x.v.some(Boolean)).map(sub).join("")}${s("Einnahmen",J.map((_,i)=>inc(i)))}${S.R.filter(x=>!x.pa&&x.v.some(Boolean)).map(sub).join("")}${s("Ausgaben",J.map((_,i)=>tot(i)))}${r({n:"Pauschale Kürzung",v:D.gma})}${s("Fehlbetrag",gapV)}</tbody></table>`}
function all(anim=true){S=sides();text();go(anim);paint();detail();table()}
function up(){const x=nodes().find(q=>q.id==sel);if(x?.pa){sel=x.pa;paint();detail()}else pick("gap");if(x?.pa)text()}
function pick(id){const x=nodes().find(q=>q.id==id),was=op,again=sel==id;
 if(again&&id!="gap"){if(x.pa)return up();if(op!=id){if(x.m<2||mode=="alle")id="gap"}else{op=null;id="gap"}}
 sel=id;$("det").scrollTop=0;const y=nodes().find(q=>q.id==id);
 if(mode=="kurz"&&!y?.pa)op=y&&(y.m>1||op==id)?id:null;
 if(op!=was){pos0=now3();scale();cur=target();to={...cur};moving=false;text();if(!still){opT=0;opS=performance.now()}else opT=1}
 text();paint();detail()}
// Auswahl von Hand: Erklärung zeigen und das Band in Sicht halten
function wahl(id){const war=sel;pick(id);auf=!(sel=="gap"&&(id!="gap"||war=="gap"&&auf0));detail();if(auf&&blatt()&&innerWidth<=860)sicht(sel)}
let auf0=false;
function sicht(id){setTimeout(()=>{const e=root.querySelector(`#labels [data-id="${id}"]`);if(!e)return;const q=e.getBoundingClientRect(),o=70,u=innerHeight*.42;if(q.top<o||q.top>u)scrollBy({top:q.top-innerHeight*.2,behavior:still?"auto":"smooth"})},still?0:480)}
function stop(){clearInterval(tourT);tourT=0}
$("notes").innerHTML=[
"<b>Entwurf.</b> Die Zahlen für 2027 stammen aus dem Entwurf vom 02.11.2026. Bis zum Beschluss können sie sich ändern.",
"<b>Quelle.</b> Haushaltspläne 2023 bis 2027 der Stadt Bad Münstereifel, mit KI ausgewertet. 2021 bis 2025 ist das Ergebnis (2025 vorläufig), 2026 der Plan, ab 2027 der Entwurf mit Vorausschau. Alle Angaben ohne Gewähr.",
"<b>Geldfluss ist ein Bild.</b> Gezeigt wird der Ergebnisplan mit Erträgen und Aufwendungen. Abschreibungen und aufgelöste Zuschüsse zählen mit, obwohl dafür in dem Jahr kein Geld fließt. Investitionen und Kredite stehen im Finanzplan und fehlen hier.",
"<b>Unterm Strich.</b> Die Bänder zeigen alle Ausgaben. Viele Bereiche haben aber eigene Einnahmen, etwa Gebühren oder Zuschüsse. Ein Klick auf einen Bereich zeigt, was nach deren Abzug übrig bleibt. Dabei sind die Kosten von Bauhof, Gebäuden und Verwaltung auf die Bereiche verteilt.",
"<b>Flut-Wiederaufbau.</b> Er ist zunächst ausgeblendet, weil sich Erträge und Aufwendungen in den Plänen ab 2026 genau ausgleichen (2027 je 18,7 Mio. €). Der Schalter blendet ihn ein.",
"<b>Kleinste Ebene.</b> Feiner als die Teile am Rand geht es nur über einzelne Kostenposten, die ein Klick auf einen Teil zeigt. Investitionen, etwa Schulneubauten, sind darin nicht enthalten.","<b>Gruppen.</b> Die Teile der Aufgabenbereiche sind die Produkte des Haushaltsplans. Die Teile der Erträge und Kostenarten sind für diese Grafik aus den Konten zusammengefasst.","<b>Bauhof und Gebäude.</b> Ihre Kosten stehen bei der Verwaltung und sind nicht auf Schulen, Straßen oder Friedhöfe umgelegt."].map(x=>`<li>${x}</li>`).join("");
$("years").onclick=e=>{const b=e.target.closest("button");if(!b)return;stop();yi=+b.dataset.i;all();$("years").children[yi].focus()};
$("mode").onclick=e=>{const b=e.target.closest("button");if(!b||b.dataset.v==mode)return;auf=false;mode=b.dataset.v;op=null;opT=1;const x=nodes().find(q=>q.id==sel);if(x?.pa)sel=x.pa;if(mode=="kurz"&&sel!="gap"){const y=[...S.L,...S.R].find(q=>q.id==sel);if(y?.m>1)op=sel}size();cur=target();all(false)};
$("grp").onclick=e=>{const b=e.target.closest("button");if(b){grp=b.dataset.v;if(!D.ein.some(x=>x.id==op))op=null;opT=1;S=sides();if(!nodes().some(q=>q.id==sel))sel="gap";scale0();cur=target();all(false)}};
$("anp").onclick=()=>{anp=!anp;text()};
$("zu").onclick=()=>{const s=sel;auf=false;detail();root.querySelector(`#labels [data-id="${s}"]`)?.focus({preventScroll:true})};
root.addEventListener("keydown",e=>{if(e.key=="Escape"&&auf&&blatt())$("zu").onclick()});
$("unit").onclick=e=>{const b=e.target.closest("button");if(b){unit=b.dataset.v;all(false)}};
function scale0(){S=sides();scale()}
$("flood").onclick=()=>{flood=!flood;op=null;opT=1;scale0();if(flood)sel="fla";else if(["fla","fle"].includes(sel))sel="gap";all()};
$("pause").onclick=()=>{run=!run;still=!run&&matchMedia("(prefers-reduced-motion:reduce)").matches;text()};
$("tour").onclick=()=>{if(tourT){stop();text();return}yi=0;auf=false;tourT=setInterval(()=>{if(yi==J.length-1){stop();yi=6;all();return}yi++;all()},2200);all()};
const id=e=>e.target.closest?.(".hit")?.dataset.id;
$("labels").addEventListener("click",e=>{const i=id(e);if(i){hov=null;auf0=auf;wahl(i)}});
$("labels").addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){const i=id(e);if(i){e.preventDefault();auf0=auf;wahl(i)}}});
$("labels").addEventListener("pointermove",e=>{if(e.pointerType!="mouse")return;const i=id(e)||null;if(i!=hov){hov=i;soft()}});
$("labels").addEventListener("pointerleave",()=>{if(hov){hov=null;soft()}});
// Beim Überfahren nur Klassen ändern, damit der Klick nicht verloren geht
function soft(){draw();dots(clock);const G=allG();for(const r of root.querySelectorAll("#labels .hit"))r.parentNode.classList.toggle("dim",!isOn(G.find(g=>g.x.id==r.dataset.id)))}
let lw=0;const ro=new ResizeObserver(()=>{$("bu").classList.toggle("blatt",blatt());const w=$("sc").clientWidth;if(w!=lw){lw=w;size();opT=1;cur=target();moving=false;text();paint()}});
const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});
if(opt.teil&&[...S.L,...S.R].some(x=>x.id==opt.teil)){grp="ber";sel=opt.teil;const x=[...S.L,...S.R].find(q=>q.id==sel);if(mode=="kurz")op=x.m>1?sel:null;auf=true}
size();if(!nodes().some(q=>q.id==sel))sel="gap";all(false);if(opt.teil&&sel==opt.teil&&innerWidth<=860)sicht(sel);if(!merk&&!still){$("flow").classList.add("auf");setTimeout(()=>$("flow").classList.remove("auf"),2100)}ro.observe($("sc"));ro.observe($("bu"));io.observe($("flow"));requestAnimationFrame(frame);
const inst={destroy(){if(tot_)return;tot_=true;merk={mode,op,yi,grp,unit,flood,sel,run,still};stop();ro.disconnect();io.disconnect();if(aktiv===inst)aktiv=null},druck(an){}};
aktiv=inst;
return inst;
};
window.addEventListener("beforeprint",()=>aktiv&&aktiv.druck(true));
window.addEventListener("afterprint",()=>aktiv&&aktiv.druck(false));
})();
