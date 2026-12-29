/* Stadt und Dörfer in Zahlen, Bauteil für den Haushaltsmonitor. Eigenes Shadow DOM,
   Farben und Schriften kommen aus den CSS-Variablen der Seite.
   Aufruf: const s = zeigeStadt(element, window.HH_STADT); beim Verlassen s.destroy(). */
"use strict";
(()=>{
const CSS=`
:host{display:block;color:var(--ink);font:15px/1.55 var(--f-body);font-variant-numeric:tabular-nums}
*{box-sizing:border-box;min-width:0}
.stand{font-size:.8rem;color:var(--ink-3);margin-top:12px}
.ctl{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:end;margin:16px 0 12px}
.seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line-strong);border-radius:var(--r);overflow:hidden}
.seg button{font:inherit;font-size:.85rem;min-height:38px;padding:7px 12px;border:0;background:var(--surface);color:var(--ink-2);cursor:pointer}
.seg button:hover{background:var(--surface-2)}
.seg [aria-pressed=true],.seg [aria-pressed=true]:hover{background:var(--accent);color:var(--accent-ink)}
label.f{display:flex;flex-direction:column;gap:4px;font-size:.8rem;color:var(--ink-2)}
select,input[type=text],input[type=number]{font:inherit;font-size:1rem;color:var(--ink);background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--r);padding:7px 10px;min-height:40px;max-width:100%}
input[type=range]{accent-color:var(--accent);width:min(300px,100%);height:28px;margin:0}
.yr{font:700 1.35rem/1 var(--f-display);color:var(--ink)}
@media(pointer:coarse){.btn,.seg button,select,input[type=text],input[type=number]{min-height:44px}}
:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px}
svg{display:block;width:100%;overflow:visible}
svg text{font-family:var(--f-body);fill:var(--ink-2);font-size:12px}
svg .str{fill:var(--ink);font-weight:650}
.halo{stroke:var(--surface);stroke-width:4px;stroke-linejoin:round;paint-order:stroke}
.ch{position:relative;touch-action:pan-y}
.tip{position:absolute;z-index:5;pointer-events:none;background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--r);padding:7px 10px;font-size:.82rem;line-height:1.45;color:var(--ink-2);box-shadow:0 4px 16px rgba(0,0,0,.13);white-space:nowrap}
.tip b{color:var(--ink)}.tip[hidden]{display:none}
.leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.82rem;color:var(--ink-2);margin:4px 0 8px}
.leg span{display:inline-flex;align-items:center;gap:6px}.leg i{width:12px;height:12px;border-radius:50%;flex:none}.leg i.l{height:3px;width:18px;border-radius:2px}
.map-l{font-size:.8rem;color:var(--ink-3)}
.facts{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:.92rem;margin:14px 0 0;color:var(--ink-2)}
.facts dt{font:600 1.05rem/1.4 var(--f-display);color:var(--ink);text-align:right;white-space:nowrap}.facts dd{margin:0}
.rows{display:flex;flex-direction:column}
.r{display:grid;grid-template-columns:minmax(0,10.5rem) minmax(0,1fr) 7.5rem;gap:12px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:.9rem}
.rows>.r:first-child{border-top:0}
.r .v{text-align:right;font-weight:600;white-space:nowrap}.r small{color:var(--ink-3);font-weight:400;font-size:.78rem}
.r u{display:block;height:12px;border-radius:0 4px 4px 0;background:var(--s1);text-decoration:none;min-width:1px}
button.r{font:inherit;font-size:.9rem;text-align:left;background:none;border:0;border-top:1px solid var(--line);width:100%;color:inherit;cursor:pointer}
button.r:hover{background:var(--surface-2)}.r[aria-pressed=true] .n{font-weight:700}.r[aria-pressed=true] .b>u{background:var(--accent)}
.dv{display:grid;grid-template-columns:1fr 1fr;gap:2px}.dv u{border-radius:4px 0 0 4px;background:var(--s2);justify-self:end}.dv u+u{border-radius:0 4px 4px 0;background:var(--s1);justify-self:start}
.names{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 36px;margin-top:18px}
.names ol{margin:6px 0 0;padding:0;list-style:none}.names li{border-top:1px solid var(--line)}.names li:first-child{border:0}
.names li button{all:unset;box-sizing:border-box;display:flex;justify-content:space-between;width:100%;padding:7px 4px;cursor:pointer;font-size:.95rem}.names li button:hover{background:var(--surface-2)}.names li button:focus-visible{outline:2px solid var(--accent)}
.res{background:var(--surface-2);border-radius:var(--r);padding:14px 16px;min-height:74px}
details{border-top:1px solid var(--line);margin-top:14px}
summary{cursor:pointer;padding:11px 0 4px;color:var(--accent);font-weight:600;font-size:.88rem}
.scroll{overflow:auto;max-height:420px;margin-top:8px}table{border-collapse:collapse;font-size:.85rem;width:100%}
th,td{text-align:right;padding:6px 10px;border-bottom:1px solid var(--line);white-space:nowrap}th{color:var(--ink-2);font-weight:600;position:sticky;top:0;background:var(--surface-2)}th:first-child,td:first-child{text-align:left}
.link{font:inherit;font-size:.85rem;color:var(--accent);background:none;border:0;padding:8px 0;min-height:40px;cursor:pointer;text-decoration:underline}
.src ul{padding-left:18px;margin:12px 0 0;color:var(--ink-2);font-size:.92rem}.src li{margin-bottom:9px}.src b{color:var(--ink)}a{color:var(--accent)}
@media(max-width:560px){.r{grid-template-columns:minmax(0,1fr) auto;gap:3px 10px}.r .b{grid-column:1/-1;grid-row:2}.names{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
/* Nachtstil der Startseite: Bänder über die ganze Breite, die ihre Farben selbst setzen */
h2,h3,h4{font-family:var(--f-display);margin:0;text-wrap:balance}p{margin:0;max-width:66ch}
h2{font-size:clamp(2.1rem,1.2rem + 2.4vw,3.5rem);line-height:1.04;font-weight:760;letter-spacing:-.022em}
h3{font-size:clamp(1.7rem,1.1rem + 1.5vw,2.5rem);line-height:1.1;font-weight:740;letter-spacing:-.016em}h4{font-size:1.15rem;font-weight:700;line-height:1.25}
section{background:var(--surface);color:var(--ink);scroll-margin-top:54px}
section.n{color-scheme:dark;--surface:#123c41;--surface-2:#1d4f54;--line:#2c5d62;--line-strong:#5a8a8b;--ink:#f3f7f5;--ink-2:#d5e4e1;--ink-3:#b0c9c6;--accent:#ffd98a;--accent-ink:#14302f;--accent-soft:#1d4f54;--neutral:#5f8b8c;--s1:#ffd98a;--s2:#8fe0d6;--s3:#ff9a76;
 --ort:#cb9c55;--t1:#ffdf94;--t2:#b8934f;--t3:#5b7c7f;--t4:#5488bd;--t5:#92c4ff}
.a{color-scheme:light;--surface:#ffd98a;--surface-2:#ffe9bd;--line:#dcb45f;--line-strong:#8d6d2b;--ink:#20302e;--ink-2:#35443f;--ink-3:#4c5647;--accent:#174c50;--accent-ink:#fff;--accent-soft:#ffe9bd;--neutral:#a9883f;--s1:#174c50;--s2:#8a4a14}
.l{--surface:var(--bg);--s1:var(--accent);--s2:#e39a26;--f1:#3f8f72;--f2:#e9b44c;--f3:#8b9694;--f4:#d9653b;--f5:#4f8fc4}
.in{max-width:1640px;margin-inline:auto;padding:clamp(36px,3.6vw,56px) clamp(20px,4vw,64px);display:grid;grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:18px clamp(32px,5vw,80px);grid-template-rows:auto 1fr}
.in+.in,section.l+section.l>.in,section.n+section.n>.in{padding-top:0}
section.l+section.l,section.n+section.n{scroll-margin-top:88px}.kopf{grid-column:1}.fuss{grid-column:1;grid-row:2}.bild{grid-column:2;grid-row:1/span 2;align-self:center}.in>details{grid-column:1/-1;border-color:var(--line-strong)}
.lead{color:var(--ink-2);margin-top:14px;font-size:1.1rem;line-height:1.6}.lead b{color:var(--ink)}.stand{font-size:.88rem;margin-top:0;line-height:1.55}.bild .stand{margin-top:14px}.kopf .ctl{margin:22px 0 10px}label.f{font-size:.92rem;font-weight:600}
.btn{font:inherit;font-size:.93rem;font-weight:600;padding:7px 14px;min-height:46px;border:1px solid var(--line-strong);border-radius:8px;background:none;color:var(--ink);cursor:pointer}.btn:hover{background:var(--surface-2)}.seg{border-radius:8px}.seg button{font-size:.93rem}select,input[type=text],input[type=number]{border-radius:8px;min-height:46px}
.jump{position:sticky;top:var(--kopf,0px);z-index:9;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;background:#17464b;padding:6px max(calc(clamp(20px,4vw,64px) - 12px),calc((100% - 1640px)/2 + 52px));--accent:#ffd98a}.jump::-webkit-scrollbar{display:none}
.jump button{flex:none;font:500 .93rem/1.2 var(--f-body);color:#d5e4e1;background:none;border:0;border-radius:6px;padding:0 12px;min-height:42px;cursor:pointer}.jump button:hover{background:#2a6268;color:#fff}.jump [aria-current]{color:#fff;font-weight:650;box-shadow:inset 0 -3px #ffd98a}
.auf{max-width:1640px;margin-inline:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);grid-template-areas:"text karte" "card karte";grid-template-rows:auto 1fr;gap:26px clamp(28px,4vw,64px);padding:clamp(28px,3.4vw,48px) clamp(20px,4vw,64px) 20px}
.text{grid-area:text}.text label.f{margin-top:20px;max-width:340px}.text select{font-size:1.15rem;min-height:54px;padding:8px 14px;background:#f3f7f5;color:#14302f;border-color:transparent;color-scheme:light}
.karte{grid-area:karte}#card{grid-area:card;max-width:640px}#card h3{font-size:1.5rem}.big{font:760 clamp(3.2rem,5.4vw,5rem)/1 var(--f-display);letter-spacing:-.03em;color:#ffd98a;margin:4px 0 8px}
#map{max-width:min(100%,calc((100vh - 170px)*var(--q)));margin:0 auto;cursor:pointer}#map .g{fill:rgba(255,255,255,.03);stroke:#3a7074;stroke-width:5}
#map path.o{fill:none;stroke-width:9;stroke-linecap:square;stroke:var(--ort)}#map path.o.hov{stroke:#ffd98a}#map path.o.on{stroke:#fff0cc;stroke-width:13;filter:drop-shadow(0 0 45px #ffb84d) drop-shadow(0 0 110px rgba(255,184,77,.75))}
.kleg{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;justify-content:center;margin-top:8px}.kleg .leg{margin:0;font-size:.9rem}
.facts{font-size:.98rem}.facts dt{font-size:1.15rem}.r{font-size:.98rem;padding:8px 0}.r u{height:14px;border-radius:0}.dv u,.dv u+u{border-radius:0}button.r{font-size:.98rem}
.r[aria-pressed=true] .b>u{background:#ffe6ae}.n #orteRows .b>u{background:#c99a4e}.n #orteRows .r[aria-pressed=true] .b>u{background:#ffd98a}
.dots{display:flex;flex-wrap:wrap;gap:5px;margin-top:12px}.dots i{width:12px;height:12px;border-radius:0;background:var(--s1)}@media(max-width:560px){.dots{gap:3px}.dots i{width:9px;height:9px}.geg>div{padding-inline:12px}.geg p{font-size:1rem}.geg small{font-size:.84rem}}.out .dots i{background:none;box-shadow:inset 0 0 0 2px var(--s1)}
.res{border-radius:10px;padding:18px 20px}svg text{font-size:13px}
.geg{display:grid;grid-template-columns:1fr 1fr;row-gap:12px}.geg+.geg{margin-top:26px;border-top:1px solid var(--line-strong);padding-top:24px}.geg>div{padding-inline:22px}.rein{text-align:right;border-right:2px solid var(--ink)}.rein .dots{justify-content:flex-end}.geg p{max-width:none;font-size:1.15rem;font-weight:650;line-height:1.3}.geg p b{font:760 clamp(2.2rem,3.4vw,3rem)/1 var(--f-display);letter-spacing:-.02em;margin-right:4px}.geg small{display:block;font-size:.92rem;font-weight:400;color:var(--ink-2);margin-top:4px}.geg .bil{grid-column:1/-1;text-align:center;font-size:1.02rem;font-weight:400}.geg .bil b{font:inherit;font-weight:700;letter-spacing:0;margin:0}
.duo{max-width:1640px;margin-inline:auto;padding:clamp(36px,3.6vw,56px) clamp(20px,4vw,64px);display:grid;grid-template-columns:1fr 1fr;gap:40px clamp(40px,6vw,110px)}.teil{display:flex;flex-direction:column}.teil h3{font-size:clamp(1.55rem,1.1rem + 1vw,2rem)}.teil .tb{margin:18px 0 12px}.teil .lead{font-size:1.04rem}.teil .stand{margin-top:auto}
.r.fl{grid-template-columns:16px minmax(0,1fr) auto}.r.fl i{width:16px;height:16px}.r.fl[aria-pressed=true]{background:var(--surface-2);box-shadow:-10px 0 var(--surface-2),10px 0 var(--surface-2)}#flK{margin-inline:auto;display:block;touch-action:pan-y}
@media(min-width:1100px){#orteRows{display:block;columns:2;column-gap:56px}#orteRows .r{break-inside:avoid;grid-template-columns:minmax(0,9rem) minmax(0,1fr) 5.2rem}.src ul{columns:2;column-gap:48px}.src li{break-inside:avoid}}
@media(max-width:899px){.duo{grid-template-columns:minmax(0,1fr);padding:36px 20px;gap:44px}.in{grid-template-columns:minmax(0,1fr);grid-template-rows:none;gap:20px;padding:36px 20px}.kopf,.bild,.fuss{grid-column:1;grid-row:auto}.auf{grid-template-columns:minmax(0,1fr);grid-template-areas:"text" "karte" "card";grid-template-rows:none;padding:26px 20px 8px;gap:18px}#map{max-width:560px}.lead{font-size:1.04rem}}
@media screen and (max-width:860px){.in,.duo{padding-block:30px}.in{gap:16px}.duo{gap:36px}.lead{font-size:1.02rem;line-height:1.5;margin-top:10px}.kopf .ctl,.ctl{margin:16px 0 4px;gap:12px}.seg{display:flex;width:100%;flex-wrap:nowrap}.seg button{flex:1 1 auto;padding-inline:8px;min-height:46px}.kleg .seg{margin-bottom:4px}
.ctl label.f:has(input[type=range]){flex:1 1 150px}.ctl input[type=range]{width:100%!important;height:44px;margin:0}.ctl .yr{min-width:3em;text-align:right;line-height:44px}#s-alter .ctl{display:grid;grid-template-columns:minmax(0,1fr) auto auto}#s-alter .ctl>label:first-child{grid-column:1/-1}#s-alter .ctl input[type=number]{width:100%!important}#s-alter .ctl:has(#nmI){display:block}#nmI{width:100%}
summary{min-height:48px;display:flex;align-items:center;font-size:.95rem}summary::before{content:"+";font:400 1.5rem/1 var(--f-body);width:1em;flex:none}[open]>summary::before{content:"−"}details .stand{margin:0 0 12px}.link{min-height:46px;font-size:1rem}.names li button{font-size:1rem;min-height:44px;align-items:center}.facts{font-size:1rem}.r .n small,.r .v small{font-size:.84rem}}
@media(max-width:860px){.jump{top:calc(49px + env(safe-area-inset-top,0px));padding:4px 10px}section{scroll-margin-top:calc(99px + env(safe-area-inset-top,0px))}section.l+section.l,section.n+section.n{scroll-margin-top:calc(122px + env(safe-area-inset-top,0px))}}

@media print{.jump,.ctl,.text label,.karte .seg,details,.btn,.link{display:none!important}section.n,.a,.l{--surface:#fff;--surface-2:#eee;--line:#ccc;--line-strong:#999;--ink:#000;--ink-2:#222;--ink-3:#444;--accent:#1d5f63;--s1:#1d5f63;--s2:#c97f12;--ort:#bbb}.big{color:#000}#map path.o.on{stroke:#1d5f63;filter:none}#map .g{fill:none}.auf,.in,.duo{display:block;padding:10px 0}.teil{break-inside:avoid;margin-bottom:14px}#flK{max-width:380px;height:auto!important}#card{max-width:none}#map{max-width:420px}.bild,.fuss{margin-top:10px;break-inside:avoid}.kopf{break-inside:avoid;break-after:avoid}h3{break-after:avoid}.r{padding:3px 0}#s-quellen .bild{break-inside:auto}h3{font-size:1.4rem}}
`;
const Y=[2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021];
const f0=new Intl.NumberFormat("de-DE",{maximumFractionDigits:0});
const nf=(v,d=0)=>new Intl.NumberFormat("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
const sg=(v,d=0)=>(v>0?"+":v<0?"−":"±")+nf(Math.abs(v),d);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SEC=[["dorf","Orte"],["monat","Kommen und Gehen"],["alter","Alter und Vornamen"],["flaeche","Stadtgebiet"],["arbeit","Arbeit und Wege"],["vergleich","Vergleich"],["wahl","Geflüchtete und Wahlen"],["quellen","Quellen"]];
let merk={};

window.zeigeStadt=(el,D)=>{
const host=document.createElement("div"),root=host.attachShadow({mode:"open"});el.appendChild(host);
const $=i=>root.getElementById(i);
const O=D.orte,byN=Object.fromEntries(O.map(o=>[o.n,o]));
const st=Object.assign({ort:"Bad Münstereifel",karte:"haus",alle:false,sort:"p",mj:6,ay:12,geb:"",um:"ort",uz:"in",name:"",ind:0,flk:null},merk);
if(!byN[st.ort])st.ort=O[0].n;
let off=false;const timers=new Set(),W={};
const seg=(id,L,l)=>`<div class="seg" id="${id}" role="group" aria-label="${l}">${L.map(([v,t])=>`<button type="button" data-v="${v}">${t}</button>`).join("")}</div>`;
const tab=id=>`<details id="t-${id}"><summary>Alle Zahlen als Tabelle</summary><div></div></details>`;
const letzt=Y.length-1;
/* Geflüchtete in Prozent der Einwohner am Ende des Vorjahres. Ende 2025: 18.375, Haushaltsplan 2027 (Entwurf), Vorbericht */
const EW25=18375;
const FP=D.flue.map(f=>{const y=+f[0].slice(0,4)-1,b=D.pop[y]||EW25;return[Date.parse(f[0]),f[1]/b*100,f[2]/b*100,f[1],f[2],b]});

root.innerHTML=`<style>${CSS}</style><div class="wrap">
<div class="jump" role="navigation" aria-label="Themen">${SEC.map(([i,t])=>`<button type="button" data-j="${i}">${t}</button>`).join("")}</div>
<section class="n" id="s-dorf"><div class="auf"><div class="text"><h2>Die Stadt und ihre ${O.length} Orte</h2><p class="lead">Jeder Punkt ist ein Gebäude mit Hausnummer. Tippen Sie einen Ort an oder wählen Sie ihn aus.</p><label class="f">Ort<select id="ortSel">${O.map(o=>`<option>${esc(o.n)}</option>`).join("")}</select></label></div><div class="karte"><div class="ch" id="mapBox"><svg id="map" style="--q:${(D.mass[0]+40)/(D.mass[1]+40)}" viewBox="-20 -20 ${D.mass[0]+40} ${D.mass[1]+40}" role="img" aria-label="Karte der Stadt Bad Münstereifel aus Gebäudepunkten. Die Auswahl des Ortes geht auch über die Liste."></svg><div class="tip" hidden></div></div><div class="kleg">${seg("karteSeg",[["haus","Orte"],["trend","Gewachsen oder geschrumpft"]],"Karte einfärben")}<div class="leg" id="mapLeg"></div></div></div><div id="card" aria-live="polite"></div></div>
<div class="in"><div class="kopf"><h3>Alle Orte im Vergleich</h3><div class="ctl">${seg("sortSeg",[["p","Nach Größe"],["d","Nach Veränderung"]],"Sortieren")}</div></div><div class="bild"><div class="rows" id="orteRows"></div><button type="button" class="link" id="alleBtn"></button></div><div class="fuss"><p class="stand">Melderegister im offenen Datenportal, Stand 31.12.2021. Danach kam dort nichts Neues. Die Stadt nennt auf ihrer Website Zahlen für Ende 2022. Sie ergeben zusammen 18.609 Einwohner, 730 mehr als im Portal ein Jahr zuvor. Geburten, Sterbefälle und Umzüge erklären davon nur 127. Deshalb stehen sie getrennt. Bei kleinen Orten verändern schon wenige Menschen den Prozentwert stark.</p></div>${tab("dorf")}</div></section>
<section class="a" id="s-monat"><div class="in"><div class="kopf"><h3>Wer kommt, wer geht?</h3><p class="lead" id="monLead" aria-live="polite"></p><div class="ctl"><label class="f">Jahr<input type="range" id="monR" min="0" max="${D.bew.j.length-1}"></label><span class="yr" id="monY"></span></div></div><div class="bild" id="mon"></div><div class="fuss"><p class="stand">Ein Kästchen steht für einen Menschen. Die amtliche Statistik zählt nur Umzüge über die Stadtgrenze, keine Umzüge von Ort zu Ort. Monatswerte sind Jahreswerte geteilt durch zwölf, gerundet.</p></div>${tab("monat")}</div>
<div class="in"><div class="kopf"><h3>Woher kommen die Zugezogenen?</h3><p class="lead" id="umL"></p><div class="ctl">${seg("umSeg",[["ort","Nach Ort"],["alter","Nach Alter"]],"Ansicht")}${seg("uzSeg",[["in","Deutschland"],["aus","Ausland"]],"Ziel")}</div></div><div class="bild"><div class="leg" id="umLeg"></div><div class="rows" id="umR"></div><div class="ch" id="umC"></div></div><div class="fuss"><p class="stand">Alle Zuzüge der Jahre 2009 bis 2021 zusammen, das sind ${f0.format(D.umzugSum[0])} oder im Schnitt ${f0.format(D.umzugSum[0]/156)} im Monat. Neuere Zahlen nach Herkunft gibt es nicht. Bei ${f0.format(D.unbek[1])} Fortzügen ist das Ziel unbekannt, sie fehlen in der Liste der Orte.</p></div>${tab("umzug")}</div></section>
<section class="l" id="s-alter"><div class="duo"><div class="teil"><h3>Wie alt sind wir?</h3><p class="lead">Die Hälfte der Einwohner ist älter als <b>52,6 Jahre</b>. In Nordrhein-Westfalen liegt diese Mitte bei 45 Jahren (2024).</p><div class="ctl"><label class="f">Ihr Geburtsjahr<input type="number" id="geb" min="1921" max="2021" inputmode="numeric" placeholder="z. B. 1985" style="width:9rem"></label><label class="f">Jahr<input type="range" id="ayR" min="0" max="12" style="width:170px"></label><span class="yr" id="ayY"></span><button type="button" class="btn" id="ayP">Abspielen</button></div><div class="tb"><div class="ch" id="ageC"></div><div class="leg"><span><i style="background:var(--s1);border-radius:2px"></i><span id="ageL"></span></span><span><i class="l" style="background:var(--ink-3)"></i>zum Vergleich 2009</span></div><p id="gebT" aria-live="polite" style="min-height:1.6em"></p></div><p class="stand">Melderegister, Einzeljahre nur bis 2021 veröffentlicht. Ihr Geburtsjahr bleibt auf Ihrem Gerät.</p>${tab("alter")}</div><div class="teil"><h3>Wie heißen unsere Kinder?</h3><p class="lead">Tippen Sie einen Vornamen ein und sehen Sie, wie oft er bei Kindern der Jahrgänge 2009 bis 2021 vorkommt.</p><div class="ctl"><label class="f">Vorname<input type="text" id="nmI" autocomplete="off" spellcheck="false" placeholder="z. B. Emma"></label></div><div class="tb"><div class="res" id="nmR" aria-live="polite"></div><div class="names"><div><h4>Mädchen</h4><ol id="nmW"></ol></div><div><h4>Jungen</h4><ol id="nmM"></ol></div></div></div><p class="stand">Zweite Vornamen zählen mit. Namen, die weniger als dreimal vorkommen, werden aus Rücksicht auf die Kinder nicht einzeln genannt.</p>${tab("namen")}</div></div></section>
<section class="n" id="s-flaeche"><div class="in"><div class="kopf"><h3>Woraus besteht das Stadtgebiet?</h3><p class="lead">Mehr als die Hälfte der 150,8 Quadratkilometer ist Wald. Die Landkarte zerfällt in 14.400 Kästchen und sortiert sich zu 100 Feldern. Jedes Feld ist 1 Prozent der Fläche.</p><div class="ctl">${seg("flSeg",[["0","Landkarte"],["1","Nutzung"],["2","Sortiert"]],"Ansicht der Karte")}</div></div><div class="bild"><div class="ch" id="flB"><canvas id="flK" role="img" aria-label="Karte des Stadtgebiets, die sich nach Nutzung sortiert: Wald und Gehölz 52,2 Prozent, Landwirtschaft 34,3, Straßen und Wege 6,2, Wohnen und Gewerbe 4,2, Sonstiges 3,1"></canvas><div class="tip" hidden></div></div></div><div class="fuss"><div class="rows" id="flL"></div><p class="stand" style="margin-top:14px">Tippen Sie eine Nutzung an, um sie hervorzuheben. Prozentwerte: IT.NRW, 31.12.2024. Karten: Geobasis NRW und BKG, Dezember 2026.</p></div></div></section>
<section class="l" id="s-arbeit"><div class="duo"><div class="teil"><h3>Wo arbeiten wir?</h3><p class="lead"><b>8 von 10 Beschäftigten</b>, die hier wohnen, fahren zur Arbeit in eine andere Gemeinde.</p><div class="tb"><div id="pend"></div></div><p class="stand">Sozialversicherungspflichtig Beschäftigte am 30.06.2024. Selbstständige und Beamte zählen nicht mit.</p></div><div class="teil"><h3>Wie weit ist es bis zum nächsten Arzt?</h3><p class="lead">Im Schnitt <b>3,1 Kilometer</b> Luftlinie. Im Land sind es 0,7 Kilometer. Die Dörfer liegen weit auseinander.</p><div class="tb"><div class="leg"><span><i style="background:var(--s1)"></i>Bad Münstereifel</span><span><i style="background:var(--ink-3)"></i>Nordrhein-Westfalen</span></div><div class="ch" id="weg"></div></div><p class="stand">Durchschnittliche Luftlinie je Einwohner, 2021.</p></div></div></section>
<section class="n" id="s-vergleich"><div class="in"><div class="kopf"><h3>Wie stehen wir im Vergleich da?</h3><div class="ctl"><label class="f">Was möchten Sie wissen?<select id="indS"></select></label></div><p class="lead" id="indT" aria-live="polite"></p></div><div class="bild"><div class="ch" id="indC" style="margin-top:12px"></div></div><div class="fuss"><p class="stand" id="indN"></p></div>${tab("vergleich")}</div></section>
<section class="n" id="s-wahl"><div class="duo"><div class="teil"><h3>Wie hoch ist der Anteil der Geflüchteten?</h3><p class="lead">Am 4. Dezember 2026 rechnete das Land der Stadt Geflüchtete im Umfang von <b>${nf(FP[FP.length-1][1],1)} % der Bevölkerung</b> an. Nach dem Verteilschlüssel des Landes wären es ${nf(FP[FP.length-1][2],1)} %.</p><div class="tb"><div class="ch" id="flC"></div></div><p class="stand">${nf(FP[FP.length-1][1],1)} % sind 296 Menschen. Gerechnet mit der Einwohnerzahl am Ende des Vorjahres. Die für Ende 2025 (18.375) steht im Haushaltsplan 2027. Nicht enthalten sind 172 anerkannte Geflüchtete mit Wohnsitzauflage (13.12.2026), das sind weitere ${nf(172/EW25*100,1)} %.</p>${tab("flucht")}</div><div class="teil"><h3>Wie viele gehen wählen?</h3><p class="lead">Bei der Bundestagswahl 2025 gaben <b>85 von 100 Wahlberechtigten</b> ihre Stimme ab, bei der Stadtratswahl im selben Jahr 68 von 100.</p><div class="tb"><div class="ch" id="wahlC"></div></div><p class="stand">Zum Stadtrat sind nur 2020 und 2025 als offene Daten vorhanden. Wahlergebnisse der Parteien zeigt diese Seite nicht.</p>${tab("wahl")}</div></div></section>
<section class="l src" id="s-quellen"><div class="in"><div class="kopf"><h3>Woher kommen die Zahlen?</h3></div><div class="bild"><ul>
<li><b>Orte, Alter, Umzüge, Vornamen:</b> <a href="https://offenedaten.kdvz.nrw/group/bad-m%C3%BCnstereifel" target="_blank" rel="noopener">Offene Daten kdvz Rhein-Erft-Rur</a>, Melderegister der Stadt 2009 bis 2021, CC BY 4.0, eigene Auswertung.</li>
<li><b>Einwohner der Orte Ende 2022:</b> <a href="https://www.bad-muenstereifel.de/leben-in-bad-muenstereifel/stadtportrait/ortsteile" target="_blank" rel="noopener">Stadt Bad Münstereifel, Ortsteile</a>. Weißenstein ist dort in Bergrath enthalten, Kop Nück in Mahlberg.</li>
<li><b>Einwohner, Geburten, Fläche, Pendler:</b> <a href="https://statistik.nrw/sites/default/files/municipalprofiles/l05366004.pdf" target="_blank" rel="noopener">IT.NRW, Kommunalprofil Bad Münstereifel</a>, Stand 15.01.2026.</li>
<li><b>Vergleich mit Kreis und Land, Einwohner seit 2006, Entfernungen:</b> <a href="https://www.wegweiser-kommune.de" target="_blank" rel="noopener">Bertelsmann Stiftung, Wegweiser Kommune</a>, CC0.</li>
<li><b>Geflüchtete:</b> <a href="https://www.bra.nrw.de/integration-migration/fluechtlinge-nrw/informationen-fuer-kommunen/zuweisung-nach-dem-fluechtlingsaufnahmegesetz" target="_blank" rel="noopener">Bezirksregierung Arnsberg</a>, Verteilstatistiken.</li>
<li><b>Karte:</b> Gebäudereferenzen von <a href="https://www.opengeodata.nrw.de" target="_blank" rel="noopener">Geobasis NRW</a>, Stand Oktober 2026; Stadtgrenze © GeoBasis-DE / BKG. Die Gebäude sind über das Straßenverzeichnis der Stadt den Orten zugeordnet.</li>
<li><b>Stadtgebiet:</b> Flächennutzung aus dem Liegenschaftskataster von <a href="https://www.opengeodata.nrw.de" target="_blank" rel="noopener">Geobasis NRW</a>, dl-de/zero-2-0. Landkarte TopPlusOpen: © BKG (2026) <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">dl-de/by-2-0</a>, <a href="https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_topplusopen.html" target="_blank" rel="noopener">Datenquellen</a>, auf die Stadtgrenze zugeschnitten.</li>
<li><b>Wahlbeteiligung:</b> Wahldaten der kdvz Rhein-Erft-Rur 1995 bis 2025.</li>
<li><b>Zwei Einwohnerzahlen:</b> Das Melderegister zählt für Ende 2021 17.879 Menschen, die amtliche Statistik 17.152. Beide zählen unterschiedlich. Zahlen zu Orten und Alter stammen aus dem Melderegister, die Gesamtzahl der Stadt aus der amtlichen Statistik.</li></ul></div></div></section></div>`;

/* ---- Hilfen ---- */
function tabelle(id,kopf,rows){const d=$("t-"+id);d._k=kopf;d._r=rows;if(d.open)fuell(d);d.ontoggle=()=>d.open&&fuell(d)}
const z=v=>v==null?"–":typeof v=="number"?new Intl.NumberFormat("de-DE",{maximumFractionDigits:2,useGrouping:Math.abs(v)>=1000}).format(v):esc(v);
function fuell(d){const b=d.lastElementChild;b.innerHTML=`<div class="scroll" tabindex="0"><table><thead><tr>${d._k.map(x=>`<th scope="col">${esc(x)}</th>`).join("")}</tr></thead><tbody>${d._r.map(r=>`<tr>${r.map(x=>`<td>${z(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><button type="button" class="link">Als CSV-Datei speichern</button>`;
 b.querySelector("button").onclick=()=>{const c=x=>x==null?"":typeof x=="number"?String(x).replace(".",","):`"${String(x).replace(/"/g,'""')}"`;const u=URL.createObjectURL(new Blob(["\ufeff"+[d._k,...d._r].map(r=>r.map(c).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="bad-muenstereifel-"+d.id.slice(2)+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}}
const press=(id,v)=>{for(const b of $(id).children)b.setAttribute("aria-pressed",b.dataset.v==v)};
const klick=(id,f)=>{$(id).onclick=e=>{const b=e.target.closest("button");if(b)f(b.dataset.v)}};
const breite=el=>Math.max(260,el.clientWidth||600);
function tip(box,html,x,y){let t=box.querySelector(".tip");if(!t){t=document.createElement("div");t.className="tip";box.appendChild(t)}if(html==null){t.hidden=true;return}t.hidden=false;t.innerHTML=html;const w=t.offsetWidth,bw=box.clientWidth;t.style.left=Math.max(0,Math.min(bw-w,x+14+w>bw?x-w-14:x+14))+"px";t.style.top=Math.max(0,y-t.offsetHeight-8)+"px"}
function ticks(a,b,n=4){const r=(b-a)/n,p=10**Math.floor(Math.log10(r)),s=[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=r);const o=[];for(let v=Math.ceil(a/s-1e-9)*s;v<=b+s*1e-6;v+=s)o.push(+v.toFixed(6));return o}
/* Linien: series [{n,c,p:[[x,y]],dash,w,pts}] */
function linien(id,o){const box=$(id),w=breite(box),h=o.h||280,xs=[...new Set(o.s.flatMap(s=>s.p.map(p=>p[0])))].sort((a,b)=>a-b),ys=o.s.flatMap(s=>s.p.map(p=>p[1]));
 const R=o.ende===false?14:w<520?70:118,L=o.l||52,T=o.m?30:14,B=28;let lo=o.min??Math.min(...ys),hi=o.max??Math.max(...ys);if(o.min==null){const d=(hi-lo)||hi*.1||1;lo=Math.max(0,lo-d*.18);hi+=d*.12;if(lo<hi*.3)lo=0}
 const x0=o.x0??xs[0],x1=o.x1??xs[xs.length-1],X=v=>L+(v-x0)/(x1-x0)*(w-L-R),Q=v=>T+(1-(v-lo)/(hi-lo))*(h-T-B);
 let s="";for(const t of ticks(lo,hi))s+=`<line x1="${L}" x2="${w-R}" y1="${Q(t)}" y2="${Q(t)}" stroke="var(--line)"/><text x="${L-7}" y="${Q(t)+4}" text-anchor="end">${o.f?o.f(t,1):f0.format(t)}</text>`;
 const xt=o.xt||(()=>{const n=Math.max(2,Math.floor((w-L-R)/58)),k=[1,2,3,4,6,9,10].find(q=>(x1-x0)/q<=n)||10,a=[];for(let v=x1;v>=x0;v-=k)a.push(v);return a})();
 for(const t of xt)s+=`<text x="${X(t)}" y="${h-7}" text-anchor="middle">${o.xf?o.xf(t):t}</text>`;
 for(const m of o.m||[])s+=`<line x1="${X(m[0])}" x2="${X(m[0])}" y1="${T-8}" y2="${h-B}" stroke="var(--ink-3)" stroke-dasharray="3 4"/><text x="${X(m[0])+5}" y="${T-12}">${m[1]}</text>`;
 const en=[];for(const q of o.s){if(!q.p.length)continue;const d=q.p.map((p,i)=>(i&&!(q.br||[]).includes(p[0])?"L":"M")+X(p[0]).toFixed(1)+" "+Q(p[1]).toFixed(1)).join("");s+=`<path d="${d}" fill="none" stroke="${q.c}" stroke-width="${q.w||2}" ${q.dash?'stroke-dasharray="5 5"':""} stroke-linejoin="round" stroke-linecap="round"/>`;if(q.pts)for(const p of q.p)s+=`<circle cx="${X(p[0])}" cy="${Q(p[1])}" r="4.5" fill="${q.c}" stroke="var(--surface)" stroke-width="2"/>`;const e=q.p[q.p.length-1];if(!q.pts)s+=`<circle cx="${X(e[0])}" cy="${Q(e[1])}" r="4.5" fill="${q.c}" stroke="var(--surface)" stroke-width="2"/>`;en.push({y:Q(e[1]),x:X(e[0]),t:q.k&&w<520?q.k:q.n,b:q.w>2})}
 if(o.ende!==false){en.sort((a,b)=>a.y-b.y);for(let i=1;i<en.length;i++)if(en[i].y-en[i-1].y<16)en[i].y=en[i-1].y+16;for(const e of en)s+=`<text x="${w-R+9}" y="${e.y+4}" class="${e.b?"str":""}">${esc(e.t)}</text>`}
 box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${esc(o.a)}">${s}<line class="cx" y1="${T}" y2="${h-B}" stroke="var(--ink-2)" visibility="hidden"/></svg><div class="tip" hidden></div>`;
 const cx=box.querySelector(".cx"),mv=e=>{const r=box.getBoundingClientRect(),px=e.clientX-r.left;let b=xs[0];for(const v of xs)if(Math.abs(X(v)-px)<Math.abs(X(b)-px))b=v;cx.setAttribute("x1",X(b));cx.setAttribute("x2",X(b));cx.setAttribute("visibility","visible");tip(box,`<b>${o.xl?o.xl(b):b}</b>`+o.s.map(q=>{const p=q.p.find(p=>p[0]==b);return p?`<br>${esc(q.n)}: <b>${o.f?o.f(p[1]):f0.format(p[1])}</b>`:""}).join(""),X(b),e.clientY-r.top)};
 box.onpointermove=mv;box.onpointerdown=mv;box.onpointerleave=()=>{cx.setAttribute("visibility","hidden");tip(box,null)}}

/* ---- Dorf ---- */
const delta=o=>(o.p[letzt]/o.p[0]-1)*100;
const KL=[[8,"var(--t1)","mehr als 8 % gewachsen"],[2,"var(--t2)","2 bis 8 % gewachsen"],[-2,"var(--t3)","etwa gleich"],[-8,"var(--t4)","2 bis 8 % geschrumpft"],[-1e9,"var(--t5)","mehr als 8 % geschrumpft"]];
const farb=o=>KL.find(k=>delta(o)>=k[0])[1];
$("map").innerHTML=`<path class="g" d="M${D.grenze.map(p=>p.join(" ")).join("L")}Z"/>`+O.map((o,i)=>`<path class="o" data-i="${i}" d="${o.d.split(" ").map(p=>"M"+p.replace(",", " ")+"h.1").join("")}"/>`).join("")+`<g id="lab"></g>`;
const PT=O.flatMap((o,i)=>o.d.split(" ").map(p=>{const a=p.split(",");return[+a[0],+a[1],i]}));
const treffer=e=>{const r=$("map").getBoundingClientRect(),k=(D.mass[0]+40)/r.width,x=(e.clientX-r.left)*k-20,y=(e.clientY-r.top)*k-20;let b=null,m=130**2;for(const p of PT){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<m){m=d;b=p[2]}}return b};
let hov=null;
$("map").onpointermove=e=>{if(e.pointerType!="mouse")return;const i=treffer(e),r=$("mapBox").getBoundingClientRect();if(i!=hov){for(const p of root.querySelectorAll("#map .o"))p.classList.toggle("hov",+p.dataset.i===i&&st.karte=="haus");hov=i}const o=O[i];tip($("mapBox"),o?`<b>${esc(o.n)}</b><br>${f0.format(o.p[letzt])} Einwohner<br>${sg(delta(o),1)} % seit 2009`:null,e.clientX-r.left,e.clientY-r.top)};
$("map").onpointerleave=()=>{hov=null;for(const p of root.querySelectorAll("#map .hov"))p.classList.remove("hov");tip($("mapBox"),null)};
$("map").onclick=e=>{const i=treffer(e);if(i!=null){st.ort=O[i].n;dorf()}};
let gezeigt=st.ort;
function dorf(){const o=byN[st.ort];if(gezeigt!=o.n){gezeigt=o.n;host.dispatchEvent(new CustomEvent("ort",{bubbles:true,detail:o.n}))}$("ortSel").value=o.n;press("karteSeg",st.karte);press("sortSeg",st.sort);
 const k=(D.mass[0]+40)/Math.max(200,$("map").clientWidth||500),fs=12.5*k;
 for(const p of root.querySelectorAll("#map .o")){const q=O[p.dataset.i];p.classList.toggle("on",q==o&&st.karte=="haus");p.style.stroke=st.karte=="trend"?farb(q):"";p.style.strokeWidth=st.karte=="trend"&&q==o?18:""}
 const L=[],pl=[];for(const q of [o,...O.filter(q=>q!=o).sort((a,b)=>b.p[letzt]-a.p[letzt])]){if(q!=o&&q.p[letzt]<380)continue;const w=q.n.length*fs*.56,y=q.y-fs*1.15,b=[Math.max(0,Math.min(D.mass[0]-w,q.x-w/2)),y-fs,w,fs*1.25];if(pl.some(a=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3]))continue;pl.push(b);L.push(`<text class="halo ${q==o?"str":""}" x="${b[0]+w/2}" y="${y}" text-anchor="middle" style="font-size:${fs}px;stroke-width:${4*k}px">${esc(q.n)}</text>`)}
 $("lab").innerHTML=L.join("");
 $("mapLeg").innerHTML=st.karte=="trend"?KL.map(x=>`<span><i style="background:${x[1]}"></i>${x[2]}</span>`).join(""):`<span><i style="background:var(--accent)"></i>${esc(o.n)}</span><span><i style="background:var(--ort)"></i>andere Orte</span>`;
 const p=o.p[letzt],rang=O.filter(q=>q.p[letzt]>p).length+1,dd=p-o.p[0],prev=O.filter(q=>q.p[letzt]>=50);
 const fa=[];
 if(o.z!=null)fa.push([f0.format(o.z),`Einwohner Ende 2022 laut Website der Stadt${o.n=="Bergrath"?", zusammen mit Weißenstein":o.n=="Mahlberg"?", zusammen mit Kop Nück":""}. Wohl anders gezählt, deshalb nicht in der Linie`]);
 else fa.push(["–","Für Ende 2022 nennt die Stadt nur eine gemeinsame Zahl mit Bergrath"]);
 fa.push([`Platz ${rang}`,`von ${O.length} nach Einwohnerzahl 2021`],[f0.format(o.h),"Gebäude mit eigener Hausnummer"]);
 if(o.k!=null)fa.push([f0.format(o.k),`Kinder in Familien, 2010 waren es ${f0.format(o.k0)}`]);
 $("card").innerHTML=`<h3>${esc(o.n)}${o.n=="Bad Münstereifel"?" (Kernstadt)":""}</h3><div class="big">${f0.format(p)}</div><p>Menschen lebten Ende 2021 hier. ${dd==0?"Das sind genauso viele wie 2009.":`Das sind <b>${f0.format(Math.abs(dd))} ${dd>0?"mehr":"weniger"}</b> als 2009 (${sg(delta(o),1)} %).`}</p><div class="ch" id="dorfC" style="margin-top:12px"></div><dl class="facts">${fa.map(f=>`<dt>${f[0]}</dt><dd>${f[1]}</dd>`).join("")}</dl>`;
 const mi=Math.min(...o.p),ma=Math.max(...o.p),sp=Math.max(ma-mi,ma*.08,4);
 linien("dorfC",{h:170,s:[{n:"Einwohner",c:"var(--accent)",w:2.5,p:o.p.map((v,i)=>[Y[i],v])}],ende:false,min:Math.max(0,Math.floor(mi-sp*.3)),max:Math.ceil(ma+sp*.3),f:(v,t)=>t&&v%1?"":f0.format(v),a:`Einwohner in ${o.n} von 2009 (${o.p[0]}) bis 2021 (${p})`});
 const S=[...O].sort(st.sort=="p"?(a,b)=>b.p[letzt]-a.p[letzt]:(a,b)=>delta(b)-delta(a)),mx=Math.max(...O.map(q=>st.sort=="p"?q.p[letzt]:Math.abs(delta(q))));
 let V=st.alle?S:st.sort=="p"?S.slice(0,innerWidth<=860?6:10):[...S.slice(0,5),...S.slice(-5)];if(!V.includes(o))V=[...V,o].sort((a,b)=>S.indexOf(a)-S.indexOf(b));
 $("orteRows").innerHTML=V.map(q=>{const v=st.sort=="p"?q.p[letzt]:delta(q),b=Math.abs(v)/mx*100;return`<button type="button" class="r" data-o="${esc(q.n)}" aria-pressed="${q==o}"><span class="n">${esc(q.n)}</span><span class="b">${st.sort=="p"?`<u style="width:${b}%"></u>`:`<span class="dv"><u style="width:${v<0?b:0}%;background:var(--t5);${v<0?"":"min-width:0"}"></u><u style="width:${v>0?b:0}%;background:var(--t1);${v>0?"":"min-width:0"}"></u></span>`}</span><span class="v">${st.sort=="p"?f0.format(v):sg(v,1)+" %"}</span></button>`}).join("");
 $("alleBtn").textContent=st.alle?"Weniger zeigen":`Alle ${O.length} Orte zeigen`}
$("ortSel").onchange=e=>{st.ort=e.target.value;dorf()};klick("karteSeg",v=>{st.karte=v;dorf()});klick("sortSeg",v=>{st.sort=v;dorf()});
$("alleBtn").onclick=()=>{st.alle=!st.alle;dorf()};
$("orteRows").onclick=e=>{const b=e.target.closest("button");if(b){st.ort=b.dataset.o;dorf();[...$("orteRows").children].find(x=>x.dataset.o==st.ort)?.focus({preventScroll:true})}};
tabelle("dorf",["Ort",...Y.map(String),"2022 (Website der Stadt)"],[...O.map(o=>[o.n,...o.p,o.z]),["nicht zugeordnet",...D.nz,null]]);

/* ---- Monat ---- */
function monat(){const i=st.mj,B=D.bew,j=B.j[i],m=k=>Math.round(B[k][i]/12);$("monR").value=i;$("monY").textContent=j;$("monR").setAttribute("aria-valuetext",j);
 $("monLead").innerHTML=`${j} zogen <b>${f0.format(B.zu[i])} Menschen</b> nach Bad Münstereifel. Das sind im Schnitt <b>${m("zu")} in jedem Monat</b>. Im selben Jahr zogen ${f0.format(B.weg[i])} fort.`;
 const s=(k,n,c)=>`<div class="${c}"><p><b>${m(k)}</b> ${n}<small>im Monat, ${f0.format(B[k][i])} im Jahr</small></p><div class="dots" aria-hidden="true">${"<i></i>".repeat(m(k))}</div></div>`,
 paar=(a,an,b,bn,t)=>{const d=B[a][i]-B[b][i];return`<div class="geg">${s(a,an,"rein")}${s(b,bn,"out")}<p class="bil">${t(d)}</p></div>`};
 const w=d=>`<b>${f0.format(Math.abs(d))}</b>`;
 $("mon").innerHTML=paar("geb","Geburten","tod","Sterbefälle",d=>d<0?`${w(d)} Menschen mehr starben ${j}, als geboren wurden.`:`${w(d)} Kinder mehr wurden ${j} geboren, als Menschen starben.`)+paar("zu","Zuzüge","weg","Fortzüge",d=>d>=0?`${w(d)} Menschen mehr zogen ${j} her als fort.`:`${w(d)} Menschen mehr zogen ${j} fort als her.`)}
$("monR").oninput=e=>{st.mj=+e.target.value;monat()};
tabelle("monat",["Jahr","Geburten","Sterbefälle","Zuzüge","Fortzüge"],D.bew.j.map((j,i)=>[String(j),D.bew.geb[i],D.bew.tod[i],D.bew.zu[i],D.bew.weg[i]]));

/* ---- Alter ---- */
const AL=Y.map(y=>D.alter[y][0].map((v,i)=>v+D.alter[y][1][i])),AMX=Math.max(...AL.flat());
function alter(){const i=st.ay,A=AL[i],box=$("ageC"),w=breite(box),h=250,L=34,T=20,B=26,bw=(w-L-6)/101,X=a=>L+a*bw,Q=v=>T+(1-v/AMX)*(h-T-B),g=+st.geb,ca=g?Y[i]-g:null;
 $("ayR").value=i;$("ayY").textContent=Y[i];$("ayR").setAttribute("aria-valuetext",Y[i]);$("ageL").textContent=Y[i];
 let s="";for(const t of ticks(0,AMX,4))s+=`<line x1="${L}" x2="${w-6}" y1="${Q(t)}" y2="${Q(t)}" stroke="var(--line)"/><text x="${L-6}" y="${Q(t)+4}" text-anchor="end">${t}</text>`;
 A.forEach((v,a)=>{const y=Q(v);s+=`<rect x="${X(a)+.5}" y="${y}" width="${Math.max(1,bw-1)}" height="${h-B-y}" fill="${a===ca?"var(--s2)":"var(--s1)"}"/>`});
 s+=`<path d="${AL[0].map((v,a)=>(a?"L":"M")+X(a).toFixed(1)+" "+Q(v).toFixed(1)+"H"+X(a+1).toFixed(1)).join("")}" fill="none" stroke="var(--ink-3)" stroke-width="1.5"/>`;
 for(let a=0;a<=100;a+=w<520?20:10)s+=`<text x="${X(a+.5)}" y="${h-7}" text-anchor="middle">${a==100?"100+":a}</text>`;
 if(ca!=null&&ca>=0&&ca<=100)s+=`<text class="str halo" x="${Math.min(w-60,Math.max(L+30,X(ca+.5)))}" y="${Math.max(13,Q(Math.max(A[ca],AL[0][ca]))-8)}" text-anchor="middle">Jahrgang ${g}</text>`;
 box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="Altersaufbau ${Y[i]}: Einwohner je Lebensjahr">${s}</svg><div class="tip" hidden></div>`;
 const mv=e=>{const r=box.getBoundingClientRect(),a=Math.max(0,Math.min(100,Math.floor((e.clientX-r.left-L)/bw)));tip(box,`<b>${a==100?"100 Jahre und älter":a+" Jahre alt"}</b><br>${Y[i]}: <b>${f0.format(A[a])}</b><br>2009: <b>${f0.format(AL[0][a])}</b>`,X(a+.5),e.clientY-r.top)};box.onpointermove=mv;box.onpointerdown=mv;box.onpointerleave=()=>tip(box,null);
 const t=$("gebT");if(!st.geb)t.textContent="";else if(!(g>=1921&&g<=2021))t.textContent=String(st.geb).length<4?"":"Bitte ein Jahr von 1921 bis 2021 eingeben.";else{const n=a=>AL[a][Y[a]-g],e=n(12);let x=`<b>${f0.format(e)} Menschen</b> aus dem Jahrgang ${g} lebten Ende 2021 in der Stadt.`;if(g<=2009&&2009-g<100){const v=n(0);x+=v==e?" Genauso viele waren es 2009.":` 2009 waren es ${f0.format(v)}.`}t.innerHTML=x}}
$("ayR").oninput=e=>{halt();st.ay=+e.target.value;alter()};$("geb").value=st.geb;$("geb").oninput=e=>{st.geb=e.target.value;alter()};
let play=null;const halt=()=>{if(play){clearInterval(play);timers.delete(play);play=null}$("ayP").textContent="Abspielen"};
$("ayP").onclick=()=>{if(play){halt();return}st.ay=0;alter();$("ayP").textContent="Anhalten";play=setInterval(()=>{if(st.ay>=12){halt();return}st.ay++;alter()},700);timers.add(play)};
tabelle("alter",["Alter",...Y.map(String)],AL[0].map((_,a)=>[a==100?"100 und älter":String(a),...AL.map(j=>j[a])]));

/* ---- Umzüge ---- */
const su=a=>a.reduce((x,y)=>x+y,0);
const U=D.umzug.map(u=>({n:u[0],a:u[1],z:su(u[2]),w:su(u[3])}));
const GR=[[0,5],[6,17],[18,24],[25,29],[30,39],[40,49],[50,64],[65,79],[80,100]].map(([a,b])=>({n:b==100?"80 und älter":a==0?"unter 6":`${a} bis ${b}`,z:su(D.alterW[0].slice(a,b+1)),w:su(D.alterW[1].slice(a,b+1))}));
function umzug(){press("umSeg",st.um);press("uzSeg",st.uz);$("uzSeg").style.display=st.um=="ort"?"":"none";const al=st.um=="alter",R=al?GR:U.filter(u=>u.a==(st.uz=="aus")).slice(0,innerWidth<=860?5:8),mx=Math.max(...R.flatMap(r=>[r.z,r.w])),jg=GR[2],fa=GR[4];
 $("umL").innerHTML=al?`Junge Erwachsene gehen: Bei den 18- bis 24-Jährigen zogen ${f0.format(jg.w-jg.z)} mehr weg als her. Zwischen 30 und 39 kehrt es sich um, dort kamen ${f0.format(fa.z-fa.w)} mehr.`:st.uz=="in"?`Mit keinem Ort ist der Austausch so groß wie mit <b>Euskirchen</b>: ${f0.format(U.find(u=>u.n=="Euskirchen").z)} Menschen kamen von dort, ${f0.format(U.find(u=>u.n=="Euskirchen").w)} zogen dorthin.`:`Aus dem Ausland kamen die meisten aus <b>${R[0].n}</b>: ${f0.format(R[0].z)} Menschen.`;
 $("umLeg").innerHTML=`<span><i style="background:var(--s2);border-radius:2px"></i>weggezogen</span><span><i style="background:var(--s1);border-radius:2px"></i>hergezogen</span>`;
 $("umR").innerHTML=R.map(r=>`<div class="r"><span class="n">${esc(r.n)}${al?" Jahre":""}<br><small>${f0.format(r.w)} weg, ${f0.format(r.z)} her</small></span><span class="b dv"><u style="width:${r.w/mx*100}%"></u><u style="width:${r.z/mx*100}%"></u></span><span class="v">${sg(r.z-r.w)}<br><small>${r.z==r.w?"ausgeglichen":r.z>r.w?"mehr gekommen":"mehr gegangen"}</small></span></div>`).join("").replace("80 und älter Jahre","80 und älter").replace("unter 6 Jahre","unter 6 Jahre")}
klick("umSeg",v=>{st.um=v;umzug()});klick("uzSeg",v=>{st.uz=v;umzug()});
tabelle("umzug",["Ort oder Land","hergezogen","weggezogen","Unterschied"],U.map(u=>[u.n+(u.a?" (Ausland)":""),u.z,u.w,u.z-u.w]));

/* ---- Geflüchtete ---- */
const dt=v=>new Date(v).toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
W.fl=()=>linien("flC",{h:270,min:0,max:2.5,f:(v,t)=>nf(v,t?(v%1?1:0):2)+" %",s:[{n:"Soll laut Schlüssel",k:"Soll",c:"var(--ink-3)",dash:1,pts:1,p:FP.map(f=>[f[0],f[2]])},{n:"angerechnet",k:"Ist",c:"var(--s1)",w:2.5,pts:1,p:FP.map(f=>[f[0],f[1]])}],x0:Date.UTC(2022,0,1),x1:Date.UTC(2027,0,1),xt:[2022,2023,2024,2025,2026,2027].map(y=>Date.UTC(y,0,1)),xf:v=>new Date(v).getUTCFullYear(),xl:dt,a:"Angerechnete Geflüchtete und Soll in Prozent der Einwohner von Mai 2022 bis Dezember 2026"});
tabelle("flucht",["Stichtag","angerechnet in %","Soll in %","angerechnet","Soll","Einwohner (Basis)"],FP.map(f=>[dt(f[0]),+f[1].toFixed(2),+f[2].toFixed(2),f[3],f[4],f[5]]));

/* ---- Vornamen ---- */
const norm=s=>s.toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
const NM=["w","m"].flatMap(g=>Object.entries(D.namen[g]).map(([n,v])=>({n,g,v,s:su(v)})));
for(const g of ["w","m"])$(g=="w"?"nmW":"nmM").innerHTML=NM.filter(x=>x.g==g).sort((a,b)=>b.s-a.s||a.n.localeCompare(b.n,"de")).slice(0,5).map(x=>`<li><button type="button" data-n="${esc(x.n)}"><span>${esc(x.n)}</span><b>${x.s}</b></button></li>`).join("");
function namen(){const q=norm(st.name),b=$("nmR");if(!q){b.innerHTML=`<p>Am häufigsten sind Marie bei den Mädchen und Alexander bei den Jungen. Insgesamt gibt es ${f0.format(D.namenZahl.w+D.namenZahl.m)} verschiedene Vornamen.</p>`;return}
 const T=NM.filter(x=>norm(x.n)==q);if(!T.length){b.innerHTML=`<p><b>${esc(st.name.trim())}</b> kommt weniger als dreimal oder gar nicht vor.</p>`;return}
 b.innerHTML=T.map(x=>{const m=Math.max(...x.v),h=46;return`<p><b>${esc(x.n)}</b> kommt <b>${x.s}-mal</b> vor (${x.g=="w"?"Mädchen":"Jungen"}).</p><svg viewBox="0 0 390 ${h+18}" style="max-width:480px;margin:10px 0 4px" role="img" aria-label="${esc(x.n)} je Geburtsjahr">${x.v.map((v,i)=>`<rect x="${i*30+3}" y="${h-v/m*(h-14)}" width="24" height="${v/m*(h-14)}" rx="2" fill="var(--s1)"/><text x="${i*30+15}" y="${h-v/m*(h-14)-4}" text-anchor="middle">${v||""}</text><text x="${i*30+15}" y="${h+14}" text-anchor="middle">${String(Y[i]).slice(2)}</text>`).join("")}</svg>`}).join("")}
$("nmI").value=st.name;$("nmI").oninput=e=>{st.name=e.target.value;namen()};
root.querySelector(".names").onclick=e=>{const b=e.target.closest("button");if(b){st.name=b.dataset.n;$("nmI").value=st.name;namen();$("nmR").scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}};
tabelle("namen",["Vorname","Geschlecht","2009 bis 2021"],[...NM].sort((a,b)=>b.s-a.s).map(x=>[x.n,x.g=="w"?"weiblich":"männlich",x.s]));

/* ---- Arbeit ---- */
function arbeit(){const b=$("pend"),w=breite(b),s=w<520,H=s?250:230,k=74/5188,mx=w/2,my=s?120:112,c=[[5188,"fahren zur Arbeit raus"],[1368,"wohnen und arbeiten hier"],[1979,"kommen zur Arbeit herein"]],bw=s?78:130;
 const y1=my-26,y2=my+30;b.innerHTML=`<svg viewBox="0 0 ${w} ${H}" height="${H}" role="img" aria-label="5188 fahren hinaus, 1979 kommen herein, 1368 wohnen und arbeiten hier">
 <defs><marker id="pf" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="1.5" markerHeight="1.5" markerUnits="strokeWidth" orient="auto"><path d="M0 0L6 5L0 10z" fill="context-stroke"/></marker></defs>
 <circle cx="${mx}" cy="${my}" r="${s?60:78}" fill="var(--accent-soft)" stroke="var(--accent)"/>
 <line x1="${mx+(s?62:80)}" x2="${w-(s?14:60)-20}" y1="${my}" y2="${my}" stroke="var(--s2)" stroke-width="${5188*k*(s?.5:.6)}"/><path d="M${w-(s?14:60)-20} ${my-(s?32:36)}l${s?26:32} ${s?32:36}l${s?-26:-32} ${s?32:36}z" fill="var(--s2)"/>
 <line x1="${s?4:50}" x2="${mx-(s?62:80)-18}" y1="${my}" y2="${my}" stroke="var(--s1)" stroke-width="${1979*k*(s?.5:.6)}"/><path d="M${mx-(s?62:80)-18} ${my-16}l16 16l-16 16z" fill="var(--s1)"/>
 <text class="str" x="${mx}" y="${my-2}" text-anchor="middle" style="font-size:${s?20:25}px;font-family:var(--f-display)">1.368</text>${(s?["wohnen und","arbeiten hier"]:["wohnen und","arbeiten hier"]).map((t,i)=>`<text x="${mx}" y="${my+17+i*15}" text-anchor="middle">${t}</text>`).join("")}
 <text class="str" x="${w-(s?0:60)}" y="${my-(s?60:62)}" text-anchor="end" style="font-size:${s?20:25}px;font-family:var(--f-display)">5.188</text><text x="${w-(s?0:60)}" y="${my-(s?44:44)}" text-anchor="end">fahren raus</text>
 <text class="str" x="${s?0:50}" y="${my-(s?60:62)}" style="font-size:${s?20:25}px;font-family:var(--f-display)">1.979</text><text x="${s?0:50}" y="${my-44}">kommen herein</text></svg>`}
W.arb=arbeit;

/* ---- Wege, Fläche ---- */
const WG=[["Supermarkt",1597,744],["Grundschule",2316,842],["Hausarzt",3110,739],["Apotheke",4294,927]];
W.weg=()=>{const b=$("weg"),w=breite(b),L=90,R=54,X=v=>L+v/4600*(w-L-R),h=WG.length*46+26;b.innerHTML=`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="Entfernungen: ${WG.map(g=>`${g[0]} ${nf(g[1]/1000,1)} Kilometer, Land ${nf(g[2]/1000,1)}`).join("; ")}">${[0,1000,2000,3000,4000].map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="4" y2="${h-24}" stroke="var(--line)"/><text x="${X(t)}" y="${h-6}" text-anchor="middle">${t/1000} km</text>`).join("")}${WG.map((g,i)=>{const y=26+i*46;return`<text x="0" y="${y+4}" class="str">${g[0]}</text><line x1="${X(g[2])}" x2="${X(g[1])}" y1="${y}" y2="${y}" stroke="var(--line-strong)" stroke-width="3"/><circle cx="${X(g[2])}" cy="${y}" r="6" fill="var(--ink-3)"/><circle cx="${X(g[1])}" cy="${y}" r="8" fill="var(--s1)"/><text class="str" x="${X(g[1])+14}" y="${y+4}">${nf(g[1]/1000,1)}</text><text x="${X(g[2])}" y="${y-11}" text-anchor="middle">${nf(g[2]/1000,1)}</text>`}).join("")}</svg>`};
const FL=[["Wald und Gehölz","#3a8a6c",52.2],["Landwirtschaft","#e9b44c",34.3],["Straßen und Wege","#dee4e2",6.2],["Wohnen und Gewerbe","#e0623e",4.2],["Sonstiges, etwa Erholung, Friedhöfe, Gewässer","#5496cd",3.1]];
/* Landkarte (0), Nutzung (1), sortierte Kästchen (2). Zwischenwerte sind der Übergang. */
const F=window.HH_FLAECHE,ZE=[];
F.z.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=".")ZE.push({k:+r[x],x:(F.o+x*F.s)/F.b,y:(F.o+y*F.s)/F.b,i:x,j:y})});
const ORD=[...ZE].sort((a,b)=>a.k-b.k||a.x-b.x||a.y-b.y);   /* Platz im Feld: spaltenweise, 144 Kästchen je Feld */
{let n=0;for(let sp=0;sp<120;sp++){const S=ORD.slice(sp*120,sp*120+120);S.sort((a,b)=>a.k-b.k||a.y-b.y).forEach((c,z)=>{c.sp=sp;c.ze=z;n++})}}
const PL=new Map(ZE.map(c=>[c.sp*120+c.ze,c])),GI=new Map(ZE.map(c=>[c.j*1000+c.i,c]));
const flV=$("flK"),HO=F.h/F.b,bild=q=>{const b=new Image();b.onload=()=>malen();b.src=q;return b},B0=bild(F.karte),B1=bild(F.nutz);
let flP=st.fl??0,flZ=flP,flR=0,flUhr=0,flW=0,geom=null;
const weich=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-(2-2*t)**3/2;
function malen(){if(off||!flW)return;const c=flV.getContext("2d"),W=flW,d=flV.width/W,H=W*HO,sel=st.flk;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
 const q=Math.max(0,flP-1),aus=Math.max(0,1-q/.14),dim=sel==null?1:.22;
 if(aus>0){if(B0.complete&&flP<1){c.globalAlpha=dim;c.drawImage(B0,0,0,W,H)}if(B1.complete&&flP>0){c.globalAlpha=Math.min(1,flP)*aus*dim;c.drawImage(B1,0,0,W,H)}}
 const zell=F.s/F.b*W,Q=Math.min(W,H)*.97,ox=(W-Q)/2,oy=(H-Q)/2,p=Q/10,g=Math.max(2,W/220),e=(p-g)/12;geom={Q,ox,oy,p,g,e,zell};
 if(q>0||sel!=null)for(let k=0;k<5;k++){if(q==0&&k!==sel)continue;c.globalAlpha=(sel==null||sel===k?1:.16)*(q>0?Math.min(1,q/.1):1);c.fillStyle=FL[k][1];
  for(const z of ZE){if(z.k!==k)continue;const t=weich((q-.14-.22*z.sp/120)/.64),zx=ox+Math.floor(z.sp/12)*p+z.sp%12*e,zy=oy+Math.floor(z.ze/12)*p+z.ze%12*e,s=(zell*(1-t)+(e+.35)*t);c.fillRect((z.x*W-zell/2)*(1-t)+zx*t,(z.y*W-zell/2)*(1-t)+zy*t,s,s)}}
 c.globalAlpha=1}
function flGeh(ziel,sofort){flZ=ziel;st.fl=ziel;press("flSeg",ziel);cancelAnimationFrame(flR);tip($("flB"),null);if(sofort||matchMedia("(prefers-reduced-motion:reduce)").matches){flP=ziel;malen();return}
 let alt=null,halt1=0;const lauf=t=>{if(off)return;const dtm=alt==null?0:Math.min(60,t-alt);alt=t;if(flP==1&&flZ!=1&&halt1<900){halt1+=dtm;flR=requestAnimationFrame(lauf);return}const v=flP<1||(flP==1&&flZ<1)?1/900:1/2600,r=Math.sign(flZ-flP);let n=flP+r*v*dtm;if(r*(n-flZ)>=0)n=flZ;else if((flP-1)*(n-1)<0)n=1;flP=n;malen();if(flP!=flZ)flR=requestAnimationFrame(lauf)};flR=requestAnimationFrame(lauf)}
const flLeg=()=>{$("flL").innerHTML=FL.map((f,k)=>`<button type="button" class="r fl" data-k="${k}" aria-pressed="${st.flk===k}"><i style="background:${f[1]}"></i><span class="n">${f[0]}</span><span class="v">${nf(f[2],1)} %</span></button>`).join("")};
$("flL").onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=+b.dataset.k;st.flk=st.flk===k?null:k;flLeg();malen();$("flL").children[k].focus({preventScroll:true})};
klick("flSeg",v=>{st.flAuto=true;clearTimeout(flUhr);flGeh(+v)});
flV.onpointermove=flV.onpointerdown=e=>{if(flP!=flZ||!geom)return;const r=flV.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,G=geom;let c=null;
 if(flP==2){const a=x-G.ox,b=y-G.oy;if(a>=0&&b>=0&&a<G.Q&&b<G.Q){const s=v=>Math.floor(v/G.p)*12+Math.min(11,Math.floor(v%G.p/G.e));c=PL.get(s(a)*120+s(b))}}
 else{const m=F.b/flW;c=GI.get(Math.round((y*m-F.o)/F.s)*1000+Math.round((x*m-F.o)/F.s))}
 tip($("flB"),c?`<b>${FL[c.k][0].split(",")[0]}</b><br>${nf(FL[c.k][2],1)} % der Stadtfläche`:null,x,y)};
flV.onpointerleave=()=>tip($("flB"),null);
W.flaeche=()=>{const w=Math.min($("flB").clientWidth,Math.max(300,(innerHeight-110)/HO));if(!w)return;flW=w;const d=Math.min(2,devicePixelRatio||1);flV.style.width=w+"px";flV.style.height=w*HO+"px";flV.width=Math.round(w*d);flV.height=Math.round(w*HO*d);malen()};
flLeg();press("flSeg",flZ);
const flDruck=()=>{clearTimeout(flUhr);if(flP!=flZ)flGeh(flZ,true)};addEventListener("beforeprint",flDruck);   /* nie mitten im Übergang drucken */
/* einmal von selbst: Landkarte zeigen, dann sortieren */
const flIO=new IntersectionObserver(E=>{if(E.some(e=>e.isIntersecting)){flIO.disconnect();if(st.flAuto||matchMedia("(prefers-reduced-motion:reduce)").matches)return;st.flAuto=true;flUhr=setTimeout(()=>{if(!off)flGeh(2)},1300)}},{threshold:.55});flIO.observe($("flB"));

/* ---- Vergleich ---- */
const I=D.ind.filter(i=>i.t!="Menschen ohne deutschen Pass");$("indS").innerHTML=[...new Set(I.map(i=>i.g))].map(g=>`<optgroup label="${g}">${I.map((x,i)=>x.g==g?`<option value="${i}">${esc(x.t)}</option>`:"").join("")}</optgroup>`).join("");
function vergleich(){const x=I[st.ind],k=a=>a.map((v,i)=>[2006+i,v]).filter(p=>p[1]!=null),S=k(x.s),K=k(x.k),L=k(x.l),e=S[S.length-1],at=(a,j)=>a.find(p=>p[0]==j)?.[1],u=x.u?(x.u=="%"?" %":" "+x.u):"",f=(v,t)=>nf(v,t?(Math.abs(v)<10&&v%1?1:0):x.d)+(t?"":u);$("indS").value=st.ind;
 $("indT").innerHTML=`Bad Münstereifel ${e[0]}: <b>${f(e[1])}</b>.${at(K,e[0])!=null?` Kreis Euskirchen: ${f(at(K,e[0]))}.`:""}${at(L,e[0])!=null?` Nordrhein-Westfalen: ${f(at(L,e[0]))}.`:""}`;
 $("indN").textContent=x.e+" Neue Zensus-Zahlen ab 2011 und 2022 können Sprünge verursachen.";
 linien("indC",{h:290,l:52,f,s:[{n:"Nordrhein-Westfalen",k:"NRW",c:"var(--ink-3)",p:L},{n:"Kreis Euskirchen",k:"Kreis",c:"var(--s2)",p:K},{n:"Bad Münstereifel",k:"Stadt",c:"var(--s1)",w:3,p:S}].filter(s=>s.p.length),a:`${x.t}: Stadt, Kreis und Land im Zeitverlauf`});
 tabelle("vergleich",["Jahr","Bad Münstereifel","Kreis Euskirchen","Nordrhein-Westfalen"],x.s.map((v,i)=>[String(2006+i),v,x.k[i],x.l[i]]).filter(r=>r.slice(1).some(v=>v!=null)))}
$("indS").onchange=e=>{st.ind=+e.target.value;vergleich()};

/* ---- Wahl ---- */
const WC={Bundestag:"var(--s1)",Landtag:"var(--s2)",Stadtrat:"var(--s3)"};
W.wahl=()=>linien("wahlC",{h:280,min:40,max:100,x0:1995,x1:2025,xt:breite($("wahlC"))<520?[1995,2005,2015,2025]:[1995,2000,2005,2010,2015,2020,2025],s:D.wahl.map(([n,p])=>({n,c:WC[n],pts:1,p})),f:(v,t)=>t?v+" %":nf(v,1)+" %",a:"Wahlbeteiligung bei Bundestags-, Landtags- und Stadtratswahlen"});
tabelle("wahl",["Wahl","Jahr","Beteiligung in %"],D.wahl.flatMap(([n,p])=>p.map(q=>[n,String(q[0]),q[1]])));

root.querySelector(".jump").onclick=e=>{const b=e.target.closest("button");if(b)$("s-"+b.dataset.j).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};
const jb=[...root.querySelectorAll(".jump button")],io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting)for(const b of jb){const an="s-"+b.dataset.j==e.target.id;if(an){if(b.getAttribute("aria-current"))continue;b.setAttribute("aria-current","true");const l=b.parentNode;l.scrollTo({left:b.offsetLeft-l.clientWidth/2+b.offsetWidth/2,behavior:"auto"})}else b.removeAttribute("aria-current")}},{rootMargin:"-30% 0px -69% 0px"});
root.querySelectorAll("section").forEach(s=>io.observe(s));
const breit=()=>{dorf();alter();vergleich();for(const k in W)W[k]()};
/* Handy: Erläuterungen und Tabellen stecken unter jeder Grafik in einem gemeinsamen Aufklapper, die Quellen ebenso */
if(innerWidth<=860){
 for(const s of root.querySelectorAll(".fuss>.stand,.teil>.stand")){const p=s.parentNode;let d=p.matches(".teil")?p.querySelector(":scope>details"):p.parentNode.querySelector(":scope>details");const neu=!d;if(neu){d=document.createElement("details");d.innerHTML="<summary></summary>";p.append(d)}d.firstElementChild.textContent=neu?"Hinweise zu diesen Zahlen":"Hinweise und alle Zahlen";d.firstElementChild.after(s)}
 for(const f of root.querySelectorAll(".fuss"))if(!f.children.length)f.remove();
 const q=$("s-quellen").querySelector("ul"),d=document.createElement("details");d.innerHTML="<summary>Alle Quellen und Lizenzen</summary>";q.before(d);d.append(q)}
breit();monat();umzug();namen();
let lw=host.clientWidth,raf=0;const ro=new ResizeObserver(()=>{if(host.clientWidth!=lw&&host.clientWidth){lw=host.clientWidth;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>off||breit())}});ro.observe(host);
return{destroy(){if(off)return;off=true;merk={...st};ro.disconnect();io.disconnect();flIO.disconnect();clearTimeout(flUhr);removeEventListener("beforeprint",flDruck);cancelAnimationFrame(flR);timers.forEach(clearInterval);host.remove()},druck(){}};
};
})();
