/* Investitionsgrafik für den Haushaltsmonitor. Eigenes Bauteil (Shadow DOM), damit Stil und Kennungen
   nicht mit der übrigen Seite zusammenstoßen; Farben und Schriften kommen von der Seite.
   Aufruf: const g = zeigeInvestitionen(element, daten); beim Verlassen der Ansicht g.destroy(). */
"use strict";
(()=>{
const CSS=`
:host{display:block;color:var(--ink);font:15px/1.55 var(--f-body);font-variant-numeric:tabular-nums;--gap:var(--s2);--rule:var(--line)}
*{box-sizing:border-box;min-width:0}
h2,h3,h4{font-family:var(--f-display);line-height:1.2;margin:0;text-wrap:balance;font-weight:600}
h3{font-size:1.45rem;font-weight:700}h4{font-size:1rem}
p{margin:0;max-width:72ch}
.wrap{display:flex;flex-direction:column;gap:20px}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:18px}
.basis{font-size:.72rem;color:var(--ink-3);font-weight:600;margin-bottom:6px}
.head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:18px 36px;align-items:end}
.head p{color:var(--ink-2);margin-top:8px}
.cap{font-size:.8rem;color:var(--ink-3);margin-bottom:4px}
.years{display:grid;gap:3px}
.years button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font-size:.8rem;color:var(--ink-2);border-radius:var(--r);padding:4px 0}
.years button:hover{background:var(--surface-2)}
.years span{border-top:1px solid var(--line-strong);width:100%;text-align:center;padding-top:3px}
.years [aria-pressed=true]{background:var(--accent-soft);color:var(--ink);font-weight:700}
.ctl{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 10px;align-items:center}
.seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line-strong);border-radius:var(--r);overflow:hidden}
.seg button,.btn{font:inherit;font-size:.85rem;min-height:38px;padding:7px 12px;border:0;background:var(--surface);color:var(--ink-2);cursor:pointer}
.btn{border:1px solid var(--line-strong);border-radius:var(--r)}
.seg button:hover:not(:disabled),.btn:hover{background:var(--surface-2)}
.seg [aria-pressed=true],.btn[aria-pressed=true],.seg [aria-pressed=true]:hover,.btn[aria-pressed=true]:hover{background:var(--accent);color:var(--accent-ink)}
.seg button:disabled{color:var(--ink-3);cursor:not-allowed}
@media(pointer:coarse){.seg button,.btn{min-height:44px}}
:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px}
.foot,.sub{color:var(--ink-2);font-size:.85rem}.foot{margin-top:12px}
.det{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:24px 44px;scroll-margin-top:12px}
.det h3{font-size:1.25rem}
.link{font:inherit;color:var(--accent);background:none;border:0;padding:8px 0;min-height:40px;cursor:pointer;text-decoration:underline;text-align:left}
.notes ul{columns:2;column-gap:40px;padding-left:18px;margin:14px 0 0;color:var(--ink-2);font-size:.9rem}.notes li{break-inside:avoid;margin-bottom:10px}.notes b{color:var(--ink)}
details{border-top:1px solid var(--line);margin-top:10px}
summary{cursor:pointer;padding:12px 0 4px;color:var(--accent);font-weight:600;font-size:.88rem}
.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:.85rem;width:100%}
th,td{text-align:right;padding:7px 10px;border-bottom:1px solid var(--line);white-space:nowrap}th{color:var(--ink-2);font-weight:600}th:first-child,td:first-child{text-align:left}
@media(max-width:1000px){.head{grid-template-columns:minmax(0,1fr)}}
@media(max-width:860px){.det{grid-template-columns:minmax(0,1fr);scroll-margin-top:76px}.notes ul{columns:1}.panel{padding:14px}}
@media print{.ctl,details,.cap .tap{display:none!important}.panel{break-inside:avoid;border-color:#ccc}.panel:first-child{break-inside:auto}#flow,#map,.head{break-inside:avoid}}

:host{--open:#7fa9a8;--paid:#8fe0d6;--foe:#8fe0d6;--own:#ffd98a;--fill:var(--paid);--rest:var(--open)}
.key{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:5px}
.key.p{background:var(--accent-soft);border:1px solid var(--line-strong)}.key.b{background:var(--s3)}.key.b{margin-left:10px}
.years{grid-template-columns:repeat(9,minmax(0,1fr))}.years button{height:160px}
.years i{display:block;position:relative;width:min(34px,72%);background:var(--accent-soft);border:1px solid var(--line-strong);border-bottom:0;border-radius:4px 4px 0 0;margin-top:3px}
.years [aria-pressed=true] i{border-color:var(--accent);background:var(--surface)}
.years u{position:absolute;inset:auto 0 0;background:var(--s3)}
.years small{font-size:.8rem;color:var(--ink-2)}
.sum{display:flex;flex-wrap:wrap;gap:6px 30px;align-items:end;margin:14px 0 12px;font-size:.85rem;color:var(--ink-2)}
.sum b{display:block;color:var(--ink);font:700 1.5rem/1.15 var(--f-display)}
#map{position:relative;width:100%}
.g{all:unset;box-sizing:border-box;position:absolute;cursor:pointer;font:650 13.5px/22px var(--f-body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}
.g:hover{text-decoration:underline}
.g span{font-weight:400;color:var(--ink-2)}
.t{all:unset;box-sizing:border-box;position:absolute;overflow:hidden;cursor:pointer;background:var(--rest);border-radius:4px;color:#14302f;font-size:14px;line-height:1.25}
.g,.t,.t s{transition:left .6s,top .6s,width .6s,height .6s,opacity .4s}
.t s{position:absolute;inset:auto 0 0;background:var(--fill);text-decoration:none}
.t.over s{border-top:3px dashed #fff}
.t div{position:absolute;inset:0;padding:6px 8px;overflow:hidden;max-height:100%;overflow-wrap:break-word;hyphens:auto}
.t b{display:block;font-weight:650}.t.big{font-size:18px}.t.big b{font:700 24px/1.15 var(--f-display)}
.t:hover{box-shadow:inset 0 0 0 2px #fff}.t.on{box-shadow:inset 0 0 0 3px #fff}
#tip{position:fixed;z-index:40;pointer-events:none;background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:var(--r);padding:9px 12px;font-size:.86rem;line-height:1.4;max-width:290px;box-shadow:0 6px 24px rgba(0,0,0,.18)}
#tip[hidden]{display:none}
.big1{font:700 2rem/1.1 var(--f-display);margin:10px 0 4px}
.det p+p{margin-top:8px}
.hist{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px;margin:6px 0 24px}
.hist div{display:flex;flex-direction:column;justify-content:flex-end;height:170px;text-align:center;font-size:.8rem;color:var(--ink-2)}
.hist i{display:block;position:relative;width:min(44px,80%);margin:2px auto 0;background:var(--accent-soft);border:1px solid var(--line-strong);border-bottom:0;border-radius:4px 4px 0 0}
.hist u{position:absolute;inset:auto 0 0;background:var(--s3)}
.hist span{border-top:1px solid var(--line-strong)}.hist .on{color:var(--ink);font-weight:700}
.row{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:2px 16px;padding:7px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere;font-size:.9rem}
.row:hover{color:var(--accent)}.row b{white-space:nowrap}
.row em{grid-column:1/-1;height:6px;background:var(--s1);border-radius:0 3px 3px 0}
input{font:inherit;min-height:40px;width:min(100%,360px);padding:7px 10px;border:1px solid var(--line-strong);border-radius:var(--r);background:var(--surface);color:var(--ink)}
#tbl td:first-child{white-space:normal;min-width:190px}#tbl .link{min-height:0;padding:0}
td.cur{font-weight:700}#dr th,#dr td{padding-inline:5px}
@media(max-width:860px){.years button{height:140px}}
@media(max-width:600px){th,td{padding:6px 5px;font-size:.8rem}.years button,.hist div,.years small{letter-spacing:-.03em;font-size:.72rem}}
@media(prefers-reduced-motion:reduce){.g,.t,.t s{transition:none}}
.still .g,.still .t,.still .t s{transition:none}
`;
const HTML=`<div class="wrap">
<section class="panel">
  <div class="head">
    <div><div class="basis" id="basis"></div><h3 id="ttl" aria-live="polite"></h3><p id="lead"></p></div>
    <div><div class="cap"><span class="key p"></span>geplant <span class="key b"></span>tatsächlich bezahlt, in Mio. €<span class="tap">. Jahr antippen:</span></div><div class="years" id="years"></div></div>
  </div>
  <div class="ctl">
    <button type="button" class="btn" id="prog">2027 bis 2030 zusammen</button>
    <div class="seg" id="mode" role="group" aria-label="Füllung der Felder"><button type="button" data-v="foe">Wer bezahlt es?</button><button type="button" data-v="ist">Was wurde bezahlt?</button></div>
    <button type="button" class="btn" id="hws">Ohne Hochwasserschutz</button>
    <button type="button" class="btn" id="back" hidden>Alle Bereiche zeigen</button>
  </div>
  <div class="sum" id="sum"></div>
  <div id="map" role="group" aria-label="Vorhaben, Fläche nach Betrag"></div>
  <p class="foot" id="foot"></p>
</section>
<section class="panel det" id="det"><div id="dl" aria-live="polite"></div><div id="dr"></div></section>
<section class="panel notes"><h4>So ist die Grafik zu lesen</h4>
<ul>
<li><b>Investitionen</b> sind Bauten und Anschaffungen, die viele Jahre genutzt werden. Laufende Reparaturen gehören nicht dazu. Auch ein großer Teil der Flutschäden wird als laufender Aufwand gebucht und fehlt deshalb hier.</li>
<li><b>Geplant</b> ist der Ansatz im Haushalt des jeweiligen Jahres. 2022 stammt aus dem Haushalt 2023, 2027 bis 2030 aus dem Entwurf 2027 vom 02.11.2026.</li>
<li><b>Bezahlt</b> ist das Ergebnis der Finanzrechnung. Für 2025 ist es vorläufig, für 2026 liegt noch keines vor.</li>
<li><b>Nicht zusammenzählen:</b> Verschobene Vorhaben stehen oft in mehreren Jahren hintereinander im Plan. Die Pläne 2022 bis 2026 dürfen deshalb nicht addiert werden.</li>
<li><b>Wenig bezahlt heißt nicht gespart.</b> Das Vorhaben kann später kommen, teurer werden oder entfallen. Den Grund nennen die Zahlen nicht.</li>
<li><b>Förderung</b> ist das Geld, das der Haushalt demselben Vorhaben zuordnet, höchstens bis zu dessen Kosten. Pauschalen des Landes gehören zu keinem Vorhaben und stehen extra. Zuschüsse können auch in einem anderen Jahr eingehen als die Ausgabe.</li>
<li><b>Übrige Posten</b> sind Beträge, für die der Haushalt in diesem Jahr kein einzelnes Vorhaben nennt. Zusammen ergeben alle Felder die Summe des Finanzplans, bis auf Buchungsdifferenzen von höchstens 85.000 € im Jahr.</li>
<li><b>Feld größer als der Plan:</b> Wurde mehr bezahlt als geplant, zeigt die Fläche den bezahlten Betrag, und eine gestrichelte Kante markiert das Feld.</li>
</ul>
<details id="tdet"><summary>Alle Vorhaben suchen und als Tabelle sehen</summary><p style="margin:4px 0 12px"><label for="q">Vorhaben oder Bereich</label><br><input id="q" type="search" autocomplete="off"></p><div class="scroll" id="tbl"></div></details></section>
</div><div id="tip" hidden></div>`;
let merk=null, aktiv=null; // merk: letzte Auswahl, bleibt beim Wechsel von Ansicht oder Darstellung erhalten
window.zeigeInvestitionen=function(host,D){
const root=host.shadowRoot||host.attachShadow({mode:"open"});
root.innerHTML="<style>"+CSS+"</style>"+HTML;
let tot_=false;
const $=i=>root.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nf=(v,d)=>v.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});
const mio=v=>Math.abs(v)<99950?nf(v,0)+"\u00a0€":nf(v/1e6,Math.abs(v)<1e6?2:1)+"\u00a0Mio.\u00a0€";
const kurz=v=>!v?"–":Math.abs(v)<5e4?nf(v/1e6,2):nf(v/1e6,Math.abs(v)<995e3?2:1);
const Y=D.Y,GN=Object.fromEntries(D.G.map(g=>[g[0],g])),PJ=[5,6,7,8];
const TXT={I5521005:"Größtes Vorhaben im Plan. Der Haushalt ordnet ihm fast die gesamten Kosten als Förderung zu.",
I2111018:"2026 mit 19,5 Mio. € eingeplant, davon 10,3 Mio. € Förderung. 2027 kommen 0,6 Mio. € hinzu, die voll gefördert sind.",
I1151004:"Kauf und Neuordnung von Grundstücken. Der Haushalt ordnet dafür keine Förderung zu."};
// Zustand: per = Jahresindex oder "p" (2027-2030)
let per="p",mode="foe",noH=false,open=null,sel=null;
if(merk)({per,mode,noH,open,sel}=merk);
const idx=()=>per==="p"?PJ:[per], sum=(a,ix)=>ix.reduce((s,j)=>s+(a[j]||0),0);
const hasI=()=>per!=="p"&&per<=3, lab=()=>per==="p"?"2027 bis 2030":String(Y[per]);
const P=m=>sum(m.a,idx()),F=m=>Math.max(0,Math.min(P(m),sum(m.e,idx()))),I=m=>hasI()?m.i[per+1]:0;
const size=m=>Math.max(0,mode==="ist"?Math.max(P(m),I(m)):P(m));
const mapY=a=>({a:Y.map((_,j)=>a.reduce((s,m)=>s+m.a[j],0)),e:Y.map((_,j)=>a.reduce((s,m)=>s+m.e[j],0)),i:D.YI.map((_,j)=>a.reduce((s,m)=>s+m.i[j],0))});
// Rechtecke möglichst quadratisch füllen (squarified treemap)
function sq(it,x,y,w,h){const out=[];it=it.filter(d=>d.v>0).sort((a,b)=>b.v-a.v);let tot=it.reduce((s,d)=>s+d.v,0);
 while(it.length){const sc=w*h/tot,sh=Math.min(w,h);let row=[],s=0,best=1/0;
  while(row.length<it.length){const n=it[row.length].v*sc,ns=s+n,mx=it[0].v*sc,r=Math.max(sh*sh*mx/(ns*ns),ns*ns/(sh*sh*n));if(row.length&&r>best)break;best=r;s=ns;row.push(it[row.length])}
  const th=s/sh;let o=0;for(const d of row){const l=d.v*sc/th;out.push(w>=h?{d,x,y:y+o,w:th,h:l}:{d,x:x+o,y,w:l,h:th});o+=l}
  if(w>=h){x+=th;w-=th}else{y+=th;h-=th}tot-=row.reduce((s,d)=>s+d.v,0);it=it.slice(row.length)}
 return out}
const els=new Map(),map=$("map");
function el(id,cls){let e=els.get(id);if(!e){e=document.createElement("button");e.className=cls;e.dataset.id=id;if(cls=="t")e.innerHTML="<s></s><div></div>";map.append(e);els.set(id,e)}return e}
const put=(e,r)=>{e.style.left=r.x+"px";e.style.top=r.y+"px";e.style.width=Math.max(0,r.w)+"px";e.style.height=Math.max(0,r.h)+"px"};
let tips={};
function draw(breit){
 const W=breit||map.clientWidth,sm=W<640,H=sm?720:Math.min(640,Math.max(520,W*.5));map.style.height=H+"px";
 map.style.setProperty("--fill",mode=="ist"?"var(--paid)":"var(--foe)");map.style.setProperty("--rest",mode=="ist"?"var(--open)":"var(--own)");
 const ms=D.M.filter(m=>(!open||m.g==open)&&!(noH&&!open&&m.g=="hws")&&size(m)>0),tot=ms.reduce((s,m)=>s+size(m),0);
 const gs=D.G.map(g=>({g,ms:ms.filter(m=>m.g==g[0])})).map(o=>({...o,v:o.ms.reduce((s,m)=>s+size(m),0)}));
 const seen=new Set();tips={};
 for(const R of sq(gs,0,0,W,H)){
  const g=R.d.g,all0=D.M.filter(m=>m.g==g[0]),gp=all0.reduce((s,m)=>s+P(m),0),gi=all0.reduce((s,m)=>s+I(m),0),ge=el("g"+g[0],"g"),hd=R.h>54&&R.w>64?23:0;
  seen.add("g"+g[0]);put(ge,{x:R.x+2,y:R.y,w:R.w-6,h:hd});ge.innerHTML=esc(R.w<(mode=="ist"?400:290)?g[2]:g[1])+" <span>"+(mode=="ist"?(R.w>230?mio(gi)+" von "+mio(gp)+" bezahlt":mio(gp)):mio(R.d.v))+"</span>";ge.style.visibility=hd?"":"hidden";
  const min=tot*(sm?.009:.0028)*(open?.5:1),kl=R.d.ms.filter(m=>size(m)<min);
  let it=R.d.ms.map(m=>({m,v:size(m),p:Math.max(0,P(m)),f:F(m),i:Math.max(0,I(m))}));
  if(kl.length>1){it=it.filter(d=>d.v>=min);const s=k=>kl.reduce((a,m)=>a+k(m),0);it.push({m:{id:"w"+g[0],n:kl.length+" kleinere Vorhaben",g:g[0],w:1},v:s(size),p:s(P),f:s(F),i:s(I)})}
  for(const q of sq(it,R.x,R.y+hd,R.w-4,R.h-hd-4)){const m=q.d.m,e=el(m.id,"t"),w=q.w-2,h=q.h-2;seen.add(m.id);put(e,{x:q.x,y:q.y,w,h});
   const over=mode=="ist"&&q.d.i>q.d.p+500,fr=mode=="ist"?Math.max(0,Math.min(1,q.d.i/q.d.v)):q.d.f/q.d.v;
   e.firstChild.style.height=fr*100+"%";e.classList.toggle("over",over);e.classList.toggle("on",sel===m.id);
   const big=w>300&&h>170;e.classList.toggle("big",big);
   const pc=mode=="ist"?`${mio(q.d.i)} von ${mio(q.d.p)} bezahlt`:mio(q.d.p),long=Math.max(...m.n.split(/[\s-]/).map(x=>x.length))*(big?13:7.6)+16;
   const lines=Math.ceil(m.n.length*(big?12:7.4)/(w-16));
   e.lastChild.innerHTML=w>=Math.min(long,150)&&w>58&&h>lines*18+10?`<b>${esc(m.n)}</b>${h>lines*18+(big?60:14+18*Math.ceil(pc.length*7.6/(w-16)))?(big&&mode=="foe"?`${pc}<br>davon ${mio(q.d.f)} Förderung`:pc):""}`:"";
   const txt=mode=="ist"?`Geplant: ${mio(q.d.p)}<br>Bezahlt: ${mio(q.d.i)}`:`Geplant: ${mio(q.d.p)}<br>Förderung: ${mio(q.d.f)}<br>Ohne Förderung: ${mio(q.d.p-q.d.f)}`;
   tips[m.id]=`<b>${esc(m.n)}</b><br>${txt}`;e.setAttribute("aria-label",(m.n+", "+txt.replace(/<br>/g,", ")).slice(0,240))}
 }
 for(const[id,e]of els)if(!seen.has(id)){e.remove();els.delete(id)}
}
function heads(){
 const ix=idx(),A=sum(D.T.a,ix),ist=hasI()?D.T.i[per+1]:null,f=D.M.reduce((s,m)=>s+F(m),0),h=D.M.filter(m=>m.g=="hws").reduce((s,m)=>s+P(m),0);
 $("basis").textContent=per==="p"||per>=5?"Entwurf 2027 vom 02.11.2026, noch nicht beschlossen":per==4?"Plan 2026, Ergebnis liegt noch nicht vor":"Plan und Ergebnis "+Y[per]+(per==3?", vorläufig":"");
 const top=[...D.M].filter(m=>!m.r).sort((a,b)=>P(b)-P(a))[0];
 if(ist!=null){$("ttl").textContent=`${Y[per]} wurden von ${mio(A)} im Plan ${mio(ist)} ausgegeben`;
  const ti=[...D.M].filter(m=>!m.r).sort((a,b)=>I(b)-I(a))[0];
  $("lead").textContent=`Das sind ${nf(ist/A*100,0)} % des Plans. Größtes einzeln genanntes Vorhaben war bei den Zahlungen: ${ti.n} (${mio(I(ti))}), im Plan: ${top.n} (${mio(P(top))}).`}
 else if(per===4){$("ttl").textContent=`2026 ist mit ${mio(A)} das größte Planjahr`;$("lead").textContent=`Allein ${top.n} macht ${mio(P(top))} aus. Seit 2022 wurden in keinem Jahr mehr als ${mio(Math.max(...D.T.i))} tatsächlich ausgegeben.`}
 else{const n=nf(h/A*100,0);$("ttl").textContent=h?`${lab()}: ${n} von 100 € gehen in den Hochwasserschutz`:`${lab()}: ${mio(A)} sind geplant`;
  $("lead").textContent=h?`Geplant sind ${mio(A)}. Davon sind ${mio(f)} durch Förderung gedeckt, die der Haushalt einzelnen Vorhaben zuordnet. Für ${mio(A-f)} ist keine Förderung zugeordnet.`:`Eingeplant sind vor allem laufende Beschaffungen. Der Hochwasserschutz ist nach 2029 nicht mehr enthalten.`}
 const c=(k,t,v)=>`<div>${k?`<span class="key" style="background:var(--${k})"></span>`:""}${t}<b>${v}</b></div>`;
 const pa=sum(D.T.pau,ix)+sum(D.T.inf,ix);
 $("sum").innerHTML=mode=="ist"?c("open","Geplant "+lab(),mio(A))+c("paid","Davon bezahlt",mio(ist))+c("","Anteil",nf(ist/A*100,0)+" %"):c("","Geplant "+lab(),mio(A))+c("foe","Förderung für diese Vorhaben",mio(f))+c("own","Ohne zugeordnete Förderung",mio(A-f))+c("","Zusätzlich: Pauschalen vom Land",mio(pa));
 $("foot").textContent=(mode=="ist"?"Je größer das Feld, desto höher der Betrag. Der grüne Teil wurde bezahlt, der graue war geplant, ist aber im Jahr nicht abgeflossen.":"Je größer das Feld, desto teurer das Vorhaben. Grün ist gefördert, gelb muss die Stadt aus Pauschalen, eigenem Geld oder Krediten bezahlen.")+(noH&&!open?" Der Hochwasserschutz ist in den Feldern ausgeblendet, in den Summen oben aber enthalten.":"")+" Feld antippen für Einzelheiten, Bereichsnamen antippen zum Vergrößern.";
 $("years").querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-pressed",per===j||(per==="p"&&j>4)));
 $("prog").setAttribute("aria-pressed",per==="p");$("hws").setAttribute("aria-pressed",noH);$("hws").hidden=!!open;$("back").hidden=!open;
 for(const b of $("mode").children){b.setAttribute("aria-pressed",b.dataset.v==mode);if(b.dataset.v=="ist"){b.disabled=!hasI();b.title=hasI()?"":"Ergebnisse gibt es nur für 2022 bis 2025"}}
}
function detail(){
 const m=sel&&D.M.find(x=>x.id==sel),wg=sel&&sel[0]=="w"?sel.slice(1):null,g=m?null:wg||open,ms=m?[m]:g?D.M.filter(x=>x.g==g):D.M;
 const s=m||(g?mapY(ms):D.T),n=m?m.n:g?GN[g][1]:"Alle Investitionen",A=sum(s.a,idx()),f=ms.reduce((t,x)=>t+F(x),0),ist=hasI()?s.i[per+1]:null;
 let t="";
 if(m){if(TXT[m.id])t=TXT[m.id];else if(m.r)t="Der Haushalt nennt für diesen Betrag in den jeweiligen Jahren kein einzelnes Vorhaben.";
  const bez=m.i.reduce((a,b)=>a+b,0);t+=(t?" ":"")+(bez?`Von 2021 bis 2025 wurden dafür zusammen ${mio(bez)} bezahlt.`:"Von 2021 bis 2025 ist dafür keine Zahlung einzeln ausgewiesen.")}
 $("dl").innerHTML=`<h3>${esc(n)}</h3><div class="big1">${mio(A)}</div><p class="sub">geplant ${lab()}${m?", "+esc(GN[m.g][1]):""}</p>${ist!=null?`<p><b>${mio(ist)}</b> wurden ${Y[per]} bezahlt.</p>`:""}<p><b>${mio(f)}</b> Förderung zugeordnet, <b>${mio(A-f)}</b> ohne Förderung.</p>${t?`<p>${esc(t)}</p>`:""}${m&&m.o&&m.o!=m.n?`<p class="sub">Im Haushalt: ${esc(m.id)}, ${esc(m.o)}</p>`:""}${sel?`<button class="link" id="clr">${open?"Ganzen Bereich":"Alle Investitionen"} zeigen</button>`:""}`;
 const mx=Math.max(1,...s.a,...s.i.slice(1));
 let h=`<h4>Geplant und bezahlt je Jahr, in Mio. €</h4><p class="sub" style="font-size:14px"><span class="key p"></span>geplant <span class="key b"></span>bezahlt (Zahl darüber: geplant, bis 2025 darunter bezahlt)</p><div class="hist">`+Y.map((y,j)=>{const a=Math.max(0,s.a[j]),i=j<4?Math.max(0,s.i[j+1]):0,M=Math.max(a,i);
  return`<div class="${idx().includes(j)?"on":""}">${kurz(s.a[j])}<i style="height:${M/mx*92}px"><u style="height:${M?i/M*100:0}%"></u></i><span>${y}</span>${j<4?kurz(s.i[j+1]):"&nbsp;"}</div>`}).join("")+"</div>";
 const hh=m?m.h:g?null:D.T.h,ks=hh?Object.keys(hh):[];
 if(ks.length>1)h+=`<h4>So hat sich der Plan verändert</h4><p class="sub" style="font-size:14px">Jede Zeile ist ein Haushalt, in Mio. €. „–“ heißt: nichts eingeplant.</p><div class="scroll"><table><thead><tr><th>Haushalt</th>${Y.slice(1).map(y=>`<th>${y}</th>`).join("")}</tr></thead><tbody>${ks.map(k=>`<tr><td>${k}</td>${hh[k].slice(1).map((v,j)=>`<td class="${idx().includes(j+1)?"cur":""}">${v==null?"":kurz(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 let li="";if(!m){const l=ms.filter(x=>size(x)>0).sort((a,b)=>size(b)-size(a)).slice(0,wg?40:10),q=l.length?size(l[0]):1;li=`<h4 style="margin-top:26px">${wg?"Vorhaben im Bereich":"Größte Vorhaben"} ${lab()}${mode=="ist"?", bezahlt von geplant":""}</h4>`+l.map(x=>`<button class="row" data-id="${x.id}"><span>${esc(x.n)}</span><b>${mode=="ist"?mio(I(x))+" von "+mio(P(x)):mio(size(x))}</b><em style="width:${size(x)/q*100}%"></em></button>`).join("")}
 $("dr").innerHTML=h;$("dl").insertAdjacentHTML("beforeend",li);
}
function table(){const q=$("q").value.toLowerCase(),l=D.M.filter(m=>(m.n+" "+m.o+" "+m.id+" "+GN[m.g][1]).toLowerCase().includes(q)).sort((a,b)=>P(b)-P(a));
 $("tbl").innerHTML=`<table><thead><tr><th>Vorhaben, in €</th>${Y.map((y,j)=>`<th>Plan ${y}</th>`+(j<4?`<th>Bezahlt ${y}</th>`:"")).join("")}</tr></thead><tbody>${l.map(m=>`<tr><td><button class="link" style="padding:0;text-align:left" data-id="${m.id}">${esc(m.n)}</button></td>${Y.map((_,j)=>`<td>${nf(m.a[j],0)}</td>`+(j<4?`<td>${nf(m.i[j+1],0)}</td>`:"")).join("")}</tr>`).join("")||"<tr><td>Kein Vorhaben gefunden</td></tr>"}</tbody></table>`}
function all(){if(!hasI())mode="foe";heads();draw();detail();if($("tdet").open)table()}
const mY=Math.max(...D.T.a);
$("years").innerHTML=Y.map((y,j)=>`<button data-j="${j}" aria-label="${y}: geplant ${mio(D.T.a[j])}${j<4?", bezahlt "+mio(D.T.i[j+1]):""}">${nf(D.T.a[j]/1e6,1)}<i style="height:${D.T.a[j]/mY*(innerWidth<860?84:104)}px">${j<4?`<u style="height:${D.T.i[j+1]/D.T.a[j]*100}%"></u>`:""}</i><span>${y}</span><small>${j<4?nf(D.T.i[j+1]/1e6,1):"&nbsp;"}</small></button>`).join("");
$("years").onclick=e=>{const b=e.target.closest("button");if(b){per=+b.dataset.j;mode=hasI()?"ist":"foe";all()}};
$("prog").onclick=()=>{per="p";all()};
$("mode").onclick=e=>{const b=e.target.closest("button");if(b&&!b.disabled){mode=b.dataset.v;all()}};
$("hws").onclick=()=>{noH=!noH;all()};$("back").onclick=()=>{open=null;sel=null;all()};
const goto=()=>$("det").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});
map.onclick=e=>{const b=e.target.closest("button");if(!b)return;const id=b.dataset.id;$("tip").hidden=true;
 if(id[0]=="g"){open=open?null:id.slice(1);sel=null}else sel=sel===id?null:id;all();if(sel&&id[0]!="g"&&innerWidth<860)goto()};
map.onpointermove=e=>{const b=e.target.closest(".t"),t=$("tip");if(!b||e.pointerType=="touch"){t.hidden=true;return}t.innerHTML=tips[b.dataset.id]||"";t.hidden=false;const r=t.getBoundingClientRect();t.style.left=Math.min(innerWidth-r.width-8,e.clientX+14)+"px";t.style.top=(e.clientY+r.height+24>innerHeight?e.clientY-r.height-12:e.clientY+16)+"px"};
map.onpointerleave=()=>$("tip").hidden=true;
$("det").onclick=e=>{const b=e.target.closest("[data-id]");if(b){sel=b.dataset.id;all();goto()}else if(e.target.id=="clr"){sel=null;all()}};
$("tbl").onclick=e=>{const b=e.target.closest("[data-id]");if(b){sel=b.dataset.id;all();goto()}};
$("q").oninput=table;$("tdet").ontoggle=()=>$("tdet").open&&table();
let lw=0;const ro=new ResizeObserver(()=>{if(map.clientWidth!=lw){lw=map.clientWidth;draw()}});ro.observe(map);
all();
const inst={destroy(){if(tot_)return;tot_=true;merk={per,mode,noH,open,sel};ro.disconnect();if(aktiv===inst)aktiv=null},druck(an){map.classList.toggle("still",an);map.style.width=an?"660px":"";draw(an?660:0);if(!an)lw=map.clientWidth}};
aktiv=inst;
return inst;
};
window.addEventListener("beforeprint",()=>aktiv&&aktiv.druck(true));
window.addEventListener("afterprint",()=>aktiv&&aktiv.druck(false));
})();
