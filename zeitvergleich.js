/* Zeitvergleich für den Haushaltsmonitor. Eigenes Bauteil (Shadow DOM), Farben und Schriften kommen von der Seite.
   Aufruf: const g = zeigeZeitvergleich(element, daten); beim Verlassen der Ansicht g.destroy(). */
"use strict";
(()=>{
const CSS=`
:host{display:block;--ink2:var(--ink-2);--soft:var(--accent-soft);--acc:var(--accent);
--up:light-dark(#d4581c,#e8743a);--down:light-dark(#148a7c,#2bb5a4);--tot:light-dark(#5b6b69,#93a5a2);
--stage:#0c2a2d;--on:#f1f8f7;--on2:#b5cdcb;--mist:#64898c;--rule:#204a4e;--c0:#e56f35;--c1:#2bb5a4;--c2:#5b98f5}

*{box-sizing:border-box;min-width:0}
main{display:flex;flex-direction:column;gap:20px;padding:0;color:var(--ink);font:15px/1.55 var(--f-body)}
h3,h4{font-family:Archivo,"Segoe UI",sans-serif;line-height:1.08;margin:0;text-wrap:balance}
h3.gr{font-size:clamp(22px,2.6vw,30px);font-weight:750}h4{font-size:1.25rem}h5{font-size:1rem;font-family:var(--f-display);margin:0}
p{margin:0;max-width:68ch}
.band{padding:clamp(16px,2vw,26px);border-radius:var(--r)}.lite{background:var(--surface);border:1px solid var(--line)}
.stage{background:var(--stage);color:var(--on)}
.top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 24px;font-size:14px;color:var(--on2);margin-bottom:18px}.top b{color:var(--on)}
#lead{color:var(--on2);margin-top:12px;min-height:3.1em}
.ctl{display:flex;flex-wrap:wrap;gap:10px 14px;margin:20px 0 0;align-items:center}
.seg{display:flex;flex-wrap:wrap;border:1px solid #3d6669;border-radius:7px;overflow:hidden}
.seg button,.btn{font:inherit;font-size:15px;min-height:44px;padding:6px 14px;border:0;background:transparent;color:inherit;cursor:pointer}
.seg [aria-pressed=true]{background:var(--on);color:#0c2a2d;font-weight:650}
.btn{border:1px solid #3d6669;border-radius:7px}
.lite .seg{border-color:var(--tot)}.lite .seg [aria-pressed=true]{background:var(--acc);color:var(--accent-ink)}
:focus-visible{outline:3px solid #ffd08a!important;outline-offset:2px}
.lite :focus-visible{outline-color:var(--up)!important}
svg{display:block;width:100%}svg text{font-family:"Public Sans","Segoe UI",sans-serif}
#main{height:480px;margin-top:14px;touch-action:pan-y}
#main text{fill:var(--on2);font-size:13px;font-variant-numeric:tabular-nums}
#main .hot text{fill:var(--on)}#main .hot .nm{font-weight:700}
#main .lab{cursor:pointer;outline:none}#main .lab rect{fill:transparent}#main .lab:focus-visible rect{stroke:#ffd08a;stroke-width:2}
#wrap{position:relative}
#tip{position:absolute;pointer-events:none;background:#f1f8f7;color:#14201e;border-radius:7px;padding:8px 11px;font-size:14px;line-height:1.35;max-width:min(340px,92vw);box-shadow:0 3px 14px #0006}
#tip b{font-size:16px;display:block}#tip[hidden]{display:none}
#strip{height:118px;touch-action:none;cursor:grab;user-select:none}
#strip text{fill:var(--on2);font-size:13px;pointer-events:none}#strip .in{fill:var(--on);font-weight:650}
.cap{font-size:14px;color:var(--on2)}
#warn{font-size:14px;color:var(--on2);margin-top:8px;min-height:1.5em}
#pick{display:none;margin-top:10px}
#pick button{font:inherit;font-size:14px;display:grid;grid-template-columns:16px 1fr auto;gap:8px;align-items:center;width:100%;min-height:44px;background:none;border:0;border-bottom:1px solid var(--rule);color:var(--on2);text-align:left;cursor:pointer;padding:4px 0}
#pick i{height:4px;border-radius:2px;background:var(--mist)}#pick [aria-pressed=true]{color:var(--on);font-weight:700}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:28px 40px;margin-top:22px}
.card{border-top:4px solid var(--c);padding-top:12px}
.card .big{font:750 34px/1.1 Archivo,sans-serif;margin:8px 0 2px}.card p{color:var(--on2);font-size:15px}
.kid{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;font-size:14px;padding:6px 0;border-bottom:1px solid var(--rule)}
.kid b{font-variant-numeric:tabular-nums}
.kid span:last-child,.wf .tr{grid-column:1/-1;position:relative;height:6px}
.kid u{position:absolute;top:0;height:6px;background:var(--c);border-radius:3px}
.kid u.n{background:none;border:1.5px solid var(--c)}
.link{font:inherit;font-size:15px;color:var(--on);background:none;border:0;padding:10px 0;min-height:44px;cursor:pointer;text-decoration:underline;text-align:left}
.sub{color:var(--ink2);margin-top:10px}
.wf{margin-top:22px;font-variant-numeric:tabular-nums}
.wr{display:grid;grid-template-columns:minmax(0,250px) minmax(0,1fr) 92px;gap:0 16px;align-items:center;min-height:34px;font-size:15px}
.wr .tr{grid-column:auto;height:34px;border-left:1px solid var(--line)}
.wr u{position:absolute;top:6px;bottom:6px;border-radius:3px;transition:left .5s,width .5s}
.wr s{position:absolute;top:-6px;height:12px;width:1px;background:var(--tot)}
.wr b{text-align:right}.wr.t{font-weight:700;border-block:1px solid var(--line);min-height:44px}
.key{display:flex;flex-wrap:wrap;gap:6px 22px;font-size:14px;color:var(--ink2);margin-top:14px}.key i{display:inline-block;width:14px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}

.two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:24px 56px;margin-top:20px;align-items:start}
#fan{height:380px}#fan text{fill:var(--ink2);font-size:13px;font-variant-numeric:tabular-nums}#fan .st{fill:var(--ink);font-weight:700}
.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:14px;width:100%;font-variant-numeric:tabular-nums}
th,td{text-align:right;padding:9px 8px;border-bottom:1px solid var(--line)}th:first-child,td:first-child{text-align:left}
#tbl table{white-space:nowrap}#tbl .s td{font-weight:700}
summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:650}
.notes ul{columns:2;column-gap:56px;padding-left:18px;margin:18px 0 0}.notes li{break-inside:avoid;margin-bottom:12px}
@media(max-width:820px){.two{grid-template-columns:minmax(0,1fr)}.notes ul{columns:1}}
@media(max-width:680px){#pick{display:block}#main{height:340px}#lead{min-height:0}.wr{grid-template-columns:minmax(0,1fr) auto;padding:5px 0}.wr .tr{grid-column:1/-1;grid-row:2;height:18px}.wr u{top:3px;bottom:3px}.wr s{top:-20px;height:23px;opacity:.5}#fan{height:320px}.seg button{padding:6px 11px}}
@media(prefers-reduced-motion:reduce){.wr u{transition:none}}
`;
const HTML=`<main>
<section class="stage band">
 <h3 class="gr" id="ttl" aria-live="polite"></h3><p id="lead"></p>
 <div class="ctl">
  <div class="seg" id="grp" role="group" aria-label="Was vergleichen"><button type="button" data-v="ein">Einnahmen</button><button type="button" data-v="ber">Ausgaben nach Bereich</button><button type="button" data-v="art">nach Kostenart</button></div>
  <div class="seg" id="mode" role="group" aria-label="Darstellung"><button type="button" data-v="d">Veränderung in €</button><button type="button" data-v="p">in Prozent</button><button type="button" data-v="a">Betrag</button></div>
  <button type="button" class="btn" id="back" hidden>Zurück zu allen</button>
 </div>
 <div id="wrap"><svg id="main" role="group" aria-label="Liniendiagramm, Zahlen stehen in der Tabelle unter der Grafik"></svg><div id="tip" hidden></div></div>
 <div class="ctl" style="margin:14px 0 10px;justify-content:space-between"><span class="cap">Zeitraum wählen: Griffe ziehen. Die Säulen zeigen den Fehlbetrag in Mio. €.</span>
  <div class="seg" id="pre" role="group" aria-label="Zeiträume"><button type="button" data-v="0,4">Rückblick</button><button type="button" data-v="5,6">Plan 2026 zu 2027</button><button type="button" data-v="6,9">Ausblick</button><button type="button" data-v="0,9">Alles</button></div><button type="button" class="btn" id="play">Abspielen</button></div>
 <svg id="strip"></svg>
 <p id="warn"></p>
 <div id="pick"></div>
 <div class="cards" id="cards"></div>
</section>
<section class="band lite"><h4 id="wt"></h4><p class="sub" id="ws"></p><div class="wf" id="wf"></div>
 <div class="key"><span><i style="background:var(--up)"></i>vergrößert den Fehlbetrag</span><span><i style="background:var(--down)"></i>verkleinert ihn</span><span><i style="background:var(--tot)"></i>Fehlbetrag</span></div></section>
<section class="band soft lite"><h4 id="ft"></h4><p class="sub" id="fs"></p>
 <div class="ctl"><div class="seg" id="fsel" role="group" aria-label="Posten für den Planvergleich"></div></div>
 <div class="two"><div><svg id="fan" role="img"></svg><div class="key"><span><i style="background:var(--up);height:4px;vertical-align:4px"></i>Ergebnis</span><span><i style="border-top:2.6px dashed var(--acc);height:0;width:24px;border-radius:0;vertical-align:4px"></i>Entwurf 2027</span><span><i style="border-top:2px dashed var(--acc);opacity:.55;height:0;width:24px;border-radius:0;vertical-align:4px"></i>frühere Haushalte</span></div></div><div><h5 id="fh"></h5><div id="ftab" style="margin-top:8px"></div><p class="sub" style="font-size:14px" id="fn"></p></div></div></section>
<section class="band notes lite"><h4>Was beim Vergleichen zu beachten ist</h4><ul>
<li><b>Ergebnis und Plan sind nicht dasselbe.</b> 2021 bis 2025 sind Ergebnisse (2025 vorläufig), 2026 ist der Haushaltsplan, 2027 der Entwurf vom 02.11.2026, 2028 bis 2030 die Vorausschau daraus.</li>
<li><b>Gewerbesteuer.</b> In den Ergebnissen stecken Nachzahlungen für Vorjahre, 2023 waren es 4,6 Mio. €, 2025 4,5 Mio. €. Geplant werden sie nicht. Ein Rückgang vom Ergebnis zum Plan heißt deshalb nicht, dass das laufende Geschäft schrumpft.</li>
<li><b>Preise.</b> Alle Beträge sind so angegeben, wie sie im Haushalt stehen. Die allgemeine Teuerung ist nicht herausgerechnet.</li>
<li><b>Nur Ergebnisplan.</b> Abschreibungen zählen mit, Investitionen und Kredite nicht.</li>
<li><b>Flut-Wiederaufbau.</b> Er ist nicht in den Linien enthalten, weil er jeden Vergleich überdecken würde. In der Brücke steht nur, was nach Erstattungen übrig blieb.</li>
<li><b>Neue Zuordnungen.</b> Der Offene Ganztag erscheint erst ab 2023 als eigener Posten. Sprünge bei einzelnen Schulen können auch daher kommen.</li>
<li><b>Pauschale Kürzung.</b> Fachwort: globaler Minderaufwand. Die Pläne unterstellen, dass ein Teil der Ausgaben nicht anfällt, ohne zu sagen, wo. In den Ergebnissen gibt es sie nicht.</li>
<li><b>Quelle.</b> Haushaltspläne 2023 bis 2027 der Stadt Bad Münstereifel, mit KI ausgewertet. Alle Angaben ohne Gewähr.</li></ul>
<details><summary>Alle Zahlen als Tabelle</summary><div class="scroll" id="tbl"></div></details></section>
</main>`;
let merk=null;
window.zeigeZeitvergleich=function(host,D){
const root=host.shadowRoot||host.attachShadow({mode:"open"});
root.innerHTML="<style>"+CSS+"</style>"+HTML;
let tot_=false;
const J=D.jahre,$=i=>root.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nf=(v,d)=>v.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});
const mio=v=>{v=Math.abs(v);return v<1e5?nf(Math.round(v/1e3)*1e3,0)+" €":nf(v/1e6,v<995e3?2:1)+" Mio. €"};
const sg=v=>v>0?"+":v<0?"−":"",dm=v=>Math.abs(v)<500?"±0":sg(v)+mio(v),short=v=>sg(v)+nf(Math.abs(v)/1e6,Math.abs(v)<995e3?2:1);
const pc=(a,b)=>a>0?sg(b-a)+nf(Math.abs(b/a-1)*100,0)+" %":"";
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let grp="ber",mode="d",A=0,B=6,into=null,pins=["kreis","v01","zins"],hov=null,hy=null,fan="gap",timer=0;
const DEF={ein:["gew","est","sz"],ber:["kreis","v01","zins"],art:["kreis","per","zins"]};
const all=()=>into?D[grp].find(x=>x.id==into).k:D[grp];
const find=id=>all().find(x=>x.id==id),slot=id=>pins.indexOf(id),col=id=>slot(id)<0?"var(--mist)":`var(--c${slot(id)})`;
const pinned=()=>pins.map((id,i)=>id&&find(id)?{...find(id),i}:null).filter(Boolean);
const status=i=>i<4?"Ergebnis":i==4?"vorläufig":i==5?"Plan":i==6?"Entwurf":"Vorausschau";
// Hauptgrafik: Bildschirmpunkte je Reihe und Jahr laufen weich zum neuen Ziel
let W=0,H=0,R=0,L=50,T=30,Bt=30,cur={},from={},to={},t0=0,raf=0,sc=null;
const val=(x,i)=>mode=="a"?x.v[i]:mode=="d"?x.v[i]-x.v[A]:x.v[A]>1000&&x.v[i]>1000?Math.log(x.v[i]/x.v[A]):null;
const fmtV=(x,i)=>mode=="a"?mio(x.v[i]):mode=="d"?dm(x.v[i]-x.v[A]):pc(x.v[A],x.v[i])||"neu";
const shown=()=>all().filter(x=>x.v.some(v=>v>500)&&(mode!="p"||val(x,B)!=null));
function ticks(lo,hi,n){const r=(hi-lo)/n,p=10**Math.floor(Math.log10(r)),s=[1,2,5,10].map(k=>k*p).find(k=>k>=r),o=[];for(let v=Math.ceil(lo/s-1e-9)*s;v<=hi+s*1e-6;v+=s)o.push(Math.abs(v)<s/1e6?0:v);return o}
function scale(){const el=$("main");W=el.clientWidth;H=el.clientHeight;R=W>640?Math.min(290,W*.31):16;L=mode=="p"?56:46;
 let lo=0,hi=0;for(const x of shown())for(let i=A;i<=B;i++){const v=val(x,i);if(v!=null){lo=Math.min(lo,v);hi=Math.max(hi,v)}}
 const pad=(hi-lo||1)*.05;if(lo<0)lo-=pad;hi+=pad;
 sc={lo,hi,x:i=>L+(W-L-R)*(i-A)/(B-A),y:v=>T+(H-T-Bt)*(hi-v)/(hi-lo)};
 to={};for(const x of shown()){let last=0;to[x.id]=J.map((_,i)=>{let v=val(x,i);v==null?v=last:last=v;return[sc.x(i),sc.y(v)]})}}
function go(anim=true){scale();cancelAnimationFrame(raf);
 if(!anim||still){cur=to;draw();return}
 from={};for(const k in to)from[k]=cur[k]||to[k].map(p=>[p[0],sc.y(0)]);t0=performance.now();
 const step=n=>{if(tot_)return;const p=Math.min(1,(n-t0)/600),e=1-(1-p)**3;cur={};for(const k in to)cur[k]=to[k].map((q,i)=>[from[k][i][0]+(q[0]-from[k][i][0])*e,from[k][i][1]+(q[1]-from[k][i][1])*e]);draw();if(p<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const pth=p=>p.length>1?"M"+p.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L"):"";
function draw(){const S=shown().filter(x=>cur[x.id]),x0=L,x1=W-R,hot=x=>slot(x.id)>=0||hov==x.id;
 S.sort((a,b)=>hot(a)-hot(b));
 const tk=mode=="p"?[-.9,-.75,-.5,-.25,0,.25,.5,1,2,4,8].map(q=>Math.log(1+q)).filter(v=>v>=sc.lo&&v<=sc.hi):ticks(sc.lo,sc.hi,6);
 let gy=1e9;let g="";for(const v of tk){const y=sc.y(v);if(gy-y<20&&v)continue;gy=y;g+=`<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${v==0?"#7fa3a5":"#204a4e"}"/><text x="${x0-8}" y="${y+4.5}" text-anchor="end">${mode=="p"?sg(v)+nf(Math.abs(Math.exp(v)-1)*100,0)+" %":(mode=="d"?sg(v):"")+nf(Math.abs(v)/1e6,Math.abs(v/1e6)%1>.001?1:0)}</text>`}
 const pb=Math.max(x0,Math.min(x1,sc.x(4.5)));
 const planned=B>4?`<rect x="${pb}" y="${T}" width="${Math.max(0,x1-pb)}" height="${H-T-Bt}" fill="#143b3f"/>`+(x1-pb>70?`<text x="${pb+8}" y="${T+17}">Planung</text>`:""):"";
 const step=(x1-x0)/(B-A),ax=J.map((j,i)=>i<A||i>B||(step<62&&i!=A&&i!=B&&(i==A+1||i==B-1||(i-A)%2))?"":`<text x="${sc.x(i)}" y="${H-8}" text-anchor="${i==A?"start":i==B&&R<50?"end":"middle"}" ${i==A||i==B?'style="fill:var(--on);font-weight:700"':""}>${step<62&&i!=A&&i!=B?"’"+String(j).slice(2):j}</text>`).join("");
 const unit=`<text x="0" y="14">${mode=="p"?"Veränderung seit "+J[A]:mode=="d"?"Mio. €, Veränderung seit "+J[A]:"Mio. € im Jahr"}</text>`;
 const lines=S.map(x=>{const p=cur[x.id],h=hot(x),c=hov==x.id&&slot(x.id)<0?"#e4f1f0":col(x.id),w=slot(x.id)>=0?3.5:h?3:1.7;
  const nn=mode=="p"?x.v.findIndex((v,i)=>i>=A&&v>1000):0,ist=p.slice(nn,5),pl=p.slice(Math.max(4,nn));
  return`<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><path d="${pth(ist)}"/><path d="${pth(pl)}" stroke-dasharray="${h?"7 6":"4 5"}"/></g>`}).join(""),dotsv=S.map(x=>{const p=cur[x.id],c=col(x.id);return(slot(x.id)>=0?p.map((q,i)=>i>=A&&i<=B?`<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${i>4?"#0c2a2d":c}" stroke="${i>4?c:"#0c2a2d"}" stroke-width="2"/>`:"").join(""):"")}).join("");
 let labs="";
 if(R>50){const A2=S.map(x=>({x,y:cur[x.id][B][1]})).sort((a,b)=>a.y-b.y),gap=Math.min(26,(H-T-6)/A2.length);let y=T;for(const q of A2){q.l=Math.max(y,q.y);y=q.l+gap}
  let m=H-8;for(let i=A2.length-1;i>=0;i--){if(A2[i].l>m)A2[i].l=m;m=A2[i].l-gap}
  labs=A2.map(({x,y,l})=>{const h=hot(x),v=fmtV(x,B);return`<g class="lab ${h?"hot":""}" data-id="${x.id}" tabindex="0" role="button" aria-pressed="${slot(x.id)>=0}" aria-label="${esc(x.n)}: ${v}"><path d="M${x1+5} ${y}C${x1+16} ${y} ${x1+14} ${l} ${x1+26} ${l}" fill="none" stroke="${hov==x.id&&slot(x.id)<0?"#e4f1f0":col(x.id)}" stroke-width="${h?2.5:1}"/><rect x="${x1+24}" y="${l-gap/2}" width="${R-24}" height="${gap}" rx="4"/><text class="nm" x="${x1+31}" y="${l+4.5}">${esc(x.s)}</text><text x="${W-2}" y="${l+4.5}" text-anchor="end">${mode=="p"?v:mode=="a"?nf(x.v[B]/1e6,2):sg(Math.round((x.v[B]-x.v[A])/1e4))+nf(Math.abs(x.v[B]-x.v[A])/1e6,2)}</text></g>`}).join("")
  +(mode=="p"?"":`<text x="${W-2}" y="14" text-anchor="end">${mode=="d"?J[A]+" bis "+J[B]:J[B]}, Mio. €</text>`)}
 const f=root.activeElement?.closest?.("#main [data-id]")?.dataset.id;
 const cx=hy!=null&&hy>=A&&hy<=B?`<line x1="${sc.x(hy)}" x2="${sc.x(hy)}" y1="${T}" y2="${H-Bt}" stroke="#b5cdcb"/>`:"";
 $("main").innerHTML=`<defs><clipPath id="cp"><rect x="${x0-2}" y="0" width="${Math.max(0,x1-x0+3)}" height="${H}"/></clipPath></defs>${planned}${g}${unit}${cx}<g clip-path="url(#cp)">${lines}</g>${dotsv}${ax}${labs}`;
 if(f)$("main").querySelector(`[data-id="${f}"]`)?.focus()}
// Zeitleiste mit zwei Griffen
let drag=null;const cw=()=>$("strip").clientWidth/10;
function strip(){const c=cw(),mx=Math.max(...D.gap),h=118,b=70;
 const a=A*c,z=(B+1)*c,gr=(x,l,i,mn,mxx)=>`<g role="slider" tabindex="0" data-h="${l}" aria-label="${l=="A"?"Anfangsjahr":"Endjahr"}" aria-valuemin="${mn}" aria-valuemax="${mxx}" aria-valuenow="${J[i]}" style="cursor:ew-resize"><rect x="${x-22}" y="0" width="44" height="${h}" fill="transparent"/><rect x="${x-8}" y="26" width="16" height="44" rx="6" fill="#f1f8f7"/><path d="M${x-2.5} 39v18M${x+2.5} 39v18" stroke="#0c2a2d" stroke-width="1.5"/></g>`;
 const f=root.activeElement?.closest?.("[data-h]")?.dataset.h;
 $("strip").innerHTML=`<rect x="${a}" y="2" width="${z-a}" height="92" rx="7" fill="#1a474b"/>`+J.map((j,i)=>{const w=Math.min(34,c*.5),v=D.gap[i],bh=Math.max(2,v/mx*46),x=i*c+c/2,inn=i>=A&&i<=B;
  return`<g opacity="${inn?1:.6}"><rect x="${x-w/2}" y="${b-bh}" width="${w}" height="${bh}" rx="2" ${i>4?`fill="none" stroke="#b5cdcb" stroke-width="1.5" stroke-dasharray="4 3"`:`fill="#b5cdcb"`}/><text x="${x}" y="${b-bh-5}" text-anchor="middle">${nf(v/1e6,1)}</text><text class="${inn?"in":""}" x="${x}" y="88" text-anchor="middle">${c>44?j:"’"+String(j).slice(2)}</text>${c>86?`<text x="${x}" y="111" text-anchor="middle">${status(i)}</text>`:""}</g>`}).join("")+
  (c>86?"":`<text x="${2.5*c}" y="111" text-anchor="middle">Ergebnis</text><text x="${7.5*c}" y="111" text-anchor="middle">Planung</text>`)+gr(Math.max(8,a),"A",A,J[0],J[B-1])+gr(Math.min(10*c-8,z),"B",B,J[A+1],J[9]);
 if(f)$("strip").querySelector(`[data-h=${f}]`).focus()}
function range(a,b){a=Math.max(0,Math.min(8,a));b=Math.max(a+1,Math.min(9,b));if(a==A&&b==B)return;A=a;B=b;render()}
$("strip").addEventListener("pointerdown",e=>{stop();const r=$("strip").getBoundingClientRect(),c=cw(),x=e.clientX-r.left,da=Math.abs(x-A*c),db=Math.abs(x-(B+1)*c);
 drag=Math.min(da,db)<26?{h:da<db?"A":"B"}:x>A*c&&x<(B+1)*c?{h:"W",x,a:A,b:B}:{h:x<A*c?"A":"B"};$("strip").setPointerCapture(e.pointerId);move(e)});
const move=e=>{if(!drag)return;const c=cw(),x=e.clientX-$("strip").getBoundingClientRect().left;
 if(drag.h=="A")range(Math.min(B-1,drag.m||e.type=="pointermove"?Math.round(x/c):Math.floor(x/c)),B);else if(drag.h=="B")range(A,Math.max(A+1,e.type=="pointermove"?Math.round(x/c)-1:Math.min(Math.floor(x/c),Math.abs(x-(B+1)*c)<26?B:9)));
 else{const s=Math.max(-drag.a,Math.min(9-drag.b,Math.round((x-drag.x)/c)));range(drag.a+s,drag.b+s)}};
$("strip").addEventListener("pointermove",move);for(const t of["pointerup","pointercancel"])$("strip").addEventListener(t,()=>drag=null);
$("strip").addEventListener("keydown",e=>{const h=e.target.dataset?.h,s={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!h||!s)return;e.preventDefault();stop();h=="A"?range(Math.min(B-1,A+s),B):range(A,Math.max(A+1,B+s))});
function stop(){clearInterval(timer);timer=0;$("play").textContent="Abspielen"}
$("play").onclick=()=>{if(timer)return stop();const a=A,e=B-A>1?B:9;B=a+1;render();$("play").textContent="Anhalten";timer=setInterval(()=>{if(B>=e)return stop();B++;render()},1100)};
function toggle(id){const i=slot(id);if(i>=0)pins[i]=null;else{let f=pins.indexOf(null);if(f<0)f=2;pins[f]=id}hov=null;render()}
// Zeiger auf der Grafik
const M=$("main");
M.addEventListener("pointermove",e=>{if(e.pointerType=="touch"&&e.type=="pointermove"&&!e.buttons)return;const r=M.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,lab=e.target.closest?.("[data-id]");let id=null,yy=null;
 if(lab)id=lab.dataset.id;else if(x>L-20&&x<W-R+12&&y>T-8){const u=A+(x-L)/(W-L-R)*(B-A);yy=Math.max(A,Math.min(B,Math.round(u)));const q=Math.max(A,Math.min(B-1,Math.floor(u))),k=Math.max(0,Math.min(1,u-q));let m=26;for(const s of shown()){const p=to[s.id],d=Math.abs(p[q][1]+(p[q+1][1]-p[q][1])*k-y);if(d<m){m=d;id=s.id}}}
 M.style.cursor=id?"pointer":"";if(id!=hov||yy!=hy){hov=id;hy=yy;if(cur==to||still||performance.now()-t0>620)draw()}
 const s=[...new Set([id,...pins])].filter(q=>q&&find(q)).map(find);
 if(yy==null||!s.length){$("tip").hidden=true;return}
 $("tip").innerHTML=`${J[yy]} · ${status(yy)}`+s.map(q=>`<div style="margin-top:5px"><b>${mio(q.v[yy])}</b>${esc(q.s)}${yy>A?` · ${dm(q.v[yy]-q.v[A])} seit ${J[A]}`:""}</div>`).join("");
 $("tip").hidden=false;const w=$("tip").offsetWidth,X=sc.x(yy);$("tip").style.left=Math.max(0,Math.min(W-w,X+14+w>W-R+30?X-w-14:X+14))+"px";$("tip").style.top=T+6+"px"});
M.addEventListener("pointerleave",()=>{hov=null;hy=null;$("tip").hidden=true;draw()});
M.addEventListener("click",e=>{const id=e.target.closest?.("[data-id]")?.dataset.id||hov;if(id){stop();toggle(id)}});
M.addEventListener("keydown",e=>{const id=e.target.dataset?.id;if(id&&(e.key=="Enter"||e.key==" ")){e.preventDefault();toggle(id)}});
function heads(){const a=all(),s=i=>a.reduce((q,x)=>q+x.v[i],0),d=s(B)-s(A),up=[...a].sort((x,y)=>(y.v[B]-y.v[A])-(x.v[B]-x.v[A])),x=d>=0?up[0]:up[up.length-1],dx=x.v[B]-x.v[A];
 const nm=into?D[grp].find(q=>q.id==into).n:grp=="ein"?"Einnahmen":"Ausgaben";
 $("ttl").textContent=`${nm} ${J[A]} bis ${J[B]}: ${Math.abs(d)<5e4?"fast unverändert":mio(d)+(d>0?" mehr":" weniger")}`;
 const sh=d?dx/d*100:0,o=d>=0?up[up.length-1]:up[0],od=o.v[B]-o.v[A];
 $("lead").textContent=`${d>=0?"Am stärksten gestiegen":"Am stärksten gesunken"}: „${x.n}“ mit ${dm(dx)}${dx*d>0&&Math.abs(d)>3e5&&sh<=100?`. Das entspricht ${nf(sh,0)} % der gesamten Veränderung`:""}. ${od*d<0&&Math.abs(od)>5e4?`${od<0?"Am stärksten gesunken":"Am stärksten gestiegen"}: „${o.n}“ mit ${dm(od)}.`:""}`;
 $("warn").textContent=A<5&&B>4?`Verglichen wird ein Ergebnis (${J[A]}) mit einem Planwert (${J[B]}). Gestrichelte Linien und Säulen sind Planung.`:A>4?"Beide Jahre sind Planwerte.":"Beide Jahre sind Ergebnisse"+(B==4?", 2025 vorläufig.":".");
 for(const[id,v]of[["grp",grp],["mode",mode],["pre",A+","+B]])for(const b of $(id).children)b.setAttribute("aria-pressed",b.dataset.v==v);
 $("back").hidden=!into}
function cards(){const P=pinned();
 $("cards").innerHTML=P.length?P.map(x=>{const a=x.v[A],b=x.v[B],ks=(x.k||[]).map(q=>({n:q.n,d:q.v[B]-q.v[A]})).filter(q=>Math.abs(q.d)>5e3).sort((p,q)=>Math.abs(q.d)-Math.abs(p.d)).slice(0,5),m=Math.max(...ks.map(q=>Math.abs(q.d)),1),neg=ks.some(q=>q.d<0),z=neg?50:0;
  return`<div class="card" style="--c:var(--c${x.i})"><h5>${esc(x.n)}</h5><div class="big">${dm(b-a)}</div><p>${mio(a)} im Jahr ${J[A]}, ${mio(b)} im Jahr ${J[B]}${pc(a,b)?` (${pc(a,b)})`:""}</p>`+
  (ks.length>1?`<div style="margin-top:12px">${ks.map(q=>`<div class="kid"><span>${esc(q.n)}</span><b>${dm(q.d)}</b><span><u class="${q.d<0?"n":""}" style="width:${Math.abs(q.d)/m*(neg?50:100)}%;${q.d<0?"right":"left"}:${z}%"></u></span></div>`).join("")}</div>`:"")+
  (x.k?.length>1&&!into?`<button class="link" data-into="${x.id}">Diese Teile als Linien zeigen</button>`:"")+"</div>"}).join(""):`<p class="cap">Eine Linie oder einen Namen anklicken, um Einzelheiten zu sehen. Bis zu drei Posten lassen sich gleichzeitig vergleichen.</p>`;
 $("pick").innerHTML=[...shown()].sort((a,b)=>val(b,B)-val(a,B)).map(x=>`<button data-id="${x.id}" aria-pressed="${slot(x.id)>=0}"><i style="background:${col(x.id)}"></i><span>${esc(x.s)}</span><span>${fmtV(x,B)}</span></button>`).join("")}
$("pick").onclick=e=>{const b=e.target.closest("button");if(b){toggle(b.dataset.id);$("pick").querySelector(`[data-id="${b.dataset.id}"]`)?.focus()}};
$("cards").onclick=e=>{const b=e.target.closest("[data-into]");if(b){into=b.dataset.into;const k=[...all()].sort((p,q)=>Math.abs(q.v[B]-q.v[A])-Math.abs(p.v[B]-p.v[A]));pins=[0,1,2].map(i=>k[i]?.id||null);cur={};render();$("back").focus();$("ttl").scrollIntoView({behavior:still?"auto":"smooth",block:"center"})}};
$("back").onclick=()=>{pins=[into,...DEF[grp].filter(q=>q!=into)].slice(0,3);into=null;cur={};render()};
// Brücke von Fehlbetrag A zu Fehlbetrag B
function bridge(){const a=D.gap[A],b=D.gap[B],aus=D[grp=="art"?"art":"ber"],q=(l,s)=>l.map(x=>({n:x.n,d:s*(x.v[B]-x.v[A]),e:s<0}));
 let it=[...q(D.ein,-1).map(x=>({...x,n:x.n})),...q(aus,1),{n:"Pauschale Kürzung",d:D.gma[A]-D.gma[B]},{n:"Hochwasser und Außerordentliches, netto",d:D.net[A]-D.net[B]}];
 const sum=it.reduce((s,x)=>s+x.d,0),cut=1.5e5;let big=it.filter(x=>Math.abs(x.d)>=cut),sm=it.filter(x=>Math.abs(x.d)<cut&&Math.abs(x.d)>500);
 const rest=b-a-big.reduce((s,x)=>s+x.d,0);if(sm.length)big.push({n:sm.length==1?sm[0].n:`${sm.length} kleinere Veränderungen`,d:rest,r:1});
 big.sort((x,y)=>y.d-x.d);let run=a,lo=0,hi=Math.max(a,b);for(const x of big){x.a=run;run+=x.d;x.b=run;lo=Math.min(lo,run);hi=Math.max(hi,run)}
 const X=v=>(v-lo)/(hi-lo)*100,tot=(n,v)=>`<div class="wr t"><span>${n}</span><span class="tr"><u style="left:${X(Math.min(0,v))}%;width:${Math.max(.3,X(Math.abs(v)+lo))}%;background:var(--tot)"></u></span><b>${nf(v/1e6,2)}</b></div>`;
 $("wf").innerHTML=tot("Fehlbetrag "+J[A],a)+big.map(x=>`<div class="wr"><span>${esc(x.n)}${x.r||x.e==null?"":x.e?(x.d>0?" (weniger)":" (mehr)"):(x.d>0?" (mehr)":" (weniger)")}</span><span class="tr"><s style="left:${X(x.a)}%"></s><u style="left:${X(Math.min(x.a,x.b))}%;width:${Math.max(.3,X(Math.abs(x.d)+lo))}%;background:var(--${x.d>0?"up":"down"})"></u></span><b>${short(x.d)}</b></div>`).join("")+tot("Fehlbetrag "+J[B],b);
 const de=D.ein.reduce((s,x)=>s+x.v[B]-x.v[A],0),da=aus.reduce((s,x)=>s+x.v[B]-x.v[A],0),w=v=>Math.abs(v)<5e4?"bleiben fast gleich":(v>0?"steigen":"sinken")+" um "+mio(v);
 $("wt").textContent=Math.abs(b-a)<5e4?`Der Fehlbetrag bleibt bei ${mio(b)}`:`Warum der Fehlbetrag von ${mio(a)} auf ${mio(b)} ${b>a?"steigt":"sinkt"}`;
 $("ws").textContent=`Von ${J[A]} bis ${J[B]} ${w(de).replace(/^(\S+)/,"$1 die Einnahmen")}, die Ausgaben ${w(de).split(" ")[0]==w(da).split(" ")[0]?w(da).replace(/^\S+ /,""):w(da)}. Jede Zeile zeigt in Mio. €, was ein Posten zur Veränderung beiträgt.`}
// Frühere Pläne: Haushalt 2023+d, Spalte c gehört zum Jahr 2021+d+c
const vin=(v,d,c)=>v[10+d*6+c];
function fanc(){const P=pinned(),opt=[["gap","Fehlbetrag"],...P.map(x=>[x.id,x.s])];if(!opt.some(o=>o[0]==fan))fan="gap";
 $("fsel").innerHTML=opt.map(o=>`<button data-v="${o[0]}" aria-pressed="${o[0]==fan}">${esc(o[1])}</button>`).join("");
 const g=fan=="gap",v=g?D.gap:find(fan).v,nm=g?"Fehlbetrag":find(fan).n;
 const pl=[0,1,2,3,4].map(d=>[1,2,3,4,5].map(c=>({i:d+c,v:vin(v,d,c)}))),ist=[0,1,2,3,4].map(i=>({i,v:v[i]}));
 const el=$("fan"),w=el.clientWidth,h=el.clientHeight,r=w>520?112:12,l=40,t=24,bo=28,av=[...pl.flat(),...ist].map(p=>p.v);let hi=Math.max(...av),lo=g?0:Math.min(...av);const pd=(hi-lo||1)*.08;hi+=pd;lo=Math.max(0,lo-pd);if(lo<hi*.3)lo=0;
 const x=i=>l+(w-l-r)*i/9,y=q=>t+(h-t-bo)*(hi-q)/(hi-lo),pp=a=>pth(a.map(p=>[x(p.i),y(p.v)]));
 const ends=pl.map((p,d)=>({d,y:y(p[4].v),x:x(p[4].i)}));
 el.innerHTML=`<text x="0" y="13">Mio. € im Jahr${lo>0?", Achse beginnt nicht bei null":""}</text>`+ticks(lo,hi,5).map(q=>`<line x1="${l}" x2="${w-r}" y1="${y(q)}" y2="${y(q)}" stroke="var(--line)"/><text x="${l-7}" y="${y(q)+4.5}" text-anchor="end">${nf(q/1e6,(q/1e6)%1>.001?1:0)}</text>`).join("")+
 J.map((j,i)=>`<text x="${x(i)}" y="${h-7}" text-anchor="middle">${w<520?"’"+String(j).slice(2):j}</text>`).join("")+
 pl.map((p,d)=>`<path d="${pp(p)}" fill="none" stroke="var(--acc)" stroke-opacity="${[.4,.5,.6,.75,1][d]}" stroke-width="${d==4?2.6:1.8}" stroke-dasharray="6 5"/><circle cx="${ends[d].x}" cy="${ends[d].y}" r="3" fill="var(--acc)"/>`).join("")+
 `<path d="${pp(ist)}" fill="none" stroke="var(--up)" stroke-width="4" stroke-linejoin="round"/>`+ist.map(p=>`<circle cx="${x(p.i)}" cy="${y(p.v)}" r="5" fill="var(--up)" stroke="var(--soft)" stroke-width="2"/>`).join("")+fanLab(ends,x,y,ist,w,r,t,h-bo);
 el.setAttribute("aria-label",`${nm}: Pläne der Haushalte 2023 bis 2027 im Vergleich mit den Ergebnissen 2021 bis 2025`);
 const rows=[1,2,3,4].map(i=>({j:J[i],p:i==1?vin(v,0,1):vin(v,i-2,2),e:v[i]})),dd=rows.map(q=>q.e-q.p),lw=dd.filter(q=>q<0).length;
 $("ft").textContent=g?(lw==4?"Bisher fiel der Fehlbetrag jedes Jahr kleiner aus als geplant":`In ${lw} von 4 Jahren fiel der Fehlbetrag kleiner aus als geplant`):`${nm}: geplant und tatsächlich`;
 $("fs").textContent=g?`2022 bis 2025 lag er im Schnitt ${mio(dd.reduce((s,q)=>s+q,0)/4)} unter dem Plan. Ob das auch für 2026 und 2027 gilt, lässt sich daraus nicht ableiten.`:lw==0?"Das Ergebnis lag in allen vier Jahren über dem Plan.":lw==4?"Das Ergebnis lag in allen vier Jahren unter dem Plan.":`Das Ergebnis lag in ${lw} von 4 Jahren unter dem Plan, sonst darüber.`;
 $("fh").textContent="Plan und Ergebnis in Mio. €";
 $("ftab").innerHTML=`<table><thead><tr><th>Jahr</th><th>Plan</th><th>Ergebnis</th><th>Abweichung</th></tr></thead><tbody>${rows.map((q,i)=>`<tr><td>${q.j}</td><td>${nf(q.p/1e6,2)}</td><td>${nf(q.e/1e6,2)}</td><td><b>${sg(dd[i])}${nf(Math.abs(dd[i])/1e6,2)}</b></td></tr>`).join("")}</tbody></table>`;
 $("fn").textContent="Plan ist der Ansatz im Haushalt des jeweiligen Jahres, für 2022 der im Haushalt 2023 genannte Ansatz. Das Ergebnis 2025 ist vorläufig."}
function fanLab(ends,x,y,ist,w,r,t,b){let o=`<text class="st" x="${x(0)+2}" y="${Math.max(t+10,y(ist[0].v)-12)}">Ergebnis</text>`;
 if(r<50)return o;
 // Beschriftung rechts, jeweils mit Linie zum Endpunkt des Plans
 const E=[...ends].sort((p,q)=>p.y-q.y);let m=t;for(const e of E){e.l=Math.max(m,e.y);m=e.l+20}m=b;for(const e of [...E].reverse()){e.l=Math.min(e.l,m);m=e.l-20}
 return o+E.map(e=>`<path d="M${e.x+5} ${e.y}L${w-r+4} ${e.l}" stroke="var(--acc)" stroke-opacity=".35" fill="none"/><text x="${w-r+8}" y="${e.l+4.5}">${e.d==4?"Entwurf":"Haushalt"} ${2023+e.d}</text>`).join("")}
$("fsel").onclick=e=>{const b=e.target.closest("button");if(b){fan=b.dataset.v;fanc();$("fsel").querySelector(`[data-v="${fan}"]`).focus()}};
function table(){const r=(n,v,c="")=>`<tr class="${c}"><td>${esc(n)}</td>${J.map((_,i)=>`<td>${nf(v[i]/1e6,2)}</td>`).join("")}</tr>`,s=l=>J.map((_,i)=>l.reduce((q,x)=>q+x.v[i],0)),bl=l=>l.map(x=>r(x.n,x.v)+x.k.map(q=>r("\u2003"+q.n,q.v)).join("")).join("");
 $("tbl").innerHTML=`<table><thead><tr><th>in Mio. €</th>${J.map(j=>`<th>${j}</th>`).join("")}</tr></thead><tbody>${bl(D.ein)}${r("Einnahmen",s(D.ein),"s")}${bl(D.ber)}${r("Ausgaben nach Bereich",s(D.ber),"s")}${bl(D.art)}${r("Ausgaben nach Kostenart",s(D.art),"s")}${r("Pauschale Kürzung",D.gma)}${r("Außerordentliches, netto",D.net)}${r("Fehlbetrag",D.gap,"s")}</tbody></table>`}
function render(anim=true){$("tip").hidden=true;hy=null;heads();go(anim);strip();cards();bridge();fanc()}
$("grp").onclick=e=>{const v=e.target.dataset.v;if(!v)return;grp=v;into=null;pins=[...DEF[v]];cur={};render()};
$("mode").onclick=e=>{const v=e.target.dataset.v;if(v){mode=v;render()}};
$("pre").onclick=e=>{const v=e.target.dataset.v;if(v){stop();range(...v.split(",").map(Number))}};
if(merk)({grp,mode,A,B,into,pins,fan}=merk);
table();render(false);
let lw=innerWidth;const ro=new ResizeObserver(()=>{if($("main").clientWidth!=W||innerWidth!=lw){lw=innerWidth;render(false)}});ro.observe($("wrap"));
return {destroy(){ if(tot_) return; tot_=true; merk={grp,mode,A,B,into,pins,fan}; stop(); ro.disconnect(); cancelAnimationFrame(raf); },druck(){}};
};
})();
