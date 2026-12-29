"use strict";
/* Die Seiten unter „Vertiefen“ und „Nachschlagen“ im Stil der Startseite: dunkle Bühne mit einer Grafik zum
   Anfassen, darunter ein heller Teil mit Einzelheiten und Tabellen. Tabellen und Texte kommen weiter aus den
   Funktionen in index.html (altTeil), nur Aufbau und Hauptgrafik sind neu. */
const FN={amber:"#ffd98a",mint:"#8fe0d6",rot:"#ff9a76",weiss:"#f3f7f5",matt:"#7fa9a8"};
const ruhig=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const $id=i=>document.getElementById(i);
const pfeilWeg=s=>String(s).replace(/ → /g," auf ").replace(/ · /g,", ");

/* ============ Gerüst ============ */
function leiste(v){
  const g=MENUE.find(x=>x[1].includes(v)); if(!g||g[0]==="Überblick") return "";
  return `<nav class="leiste" aria-label="${g[0]}"><b>${g[0]}</b>${g[1].map(i=>`<a href="#${i}"${i===v?' aria-current="page"':""}>${NAVT[i]}</a>`).join("")}</nav>`;
}
function seite(el,v,{h,p,buehne="",hell="",mitte=""}){
  el.innerHTML=`<div class="nacht unterseite">${kopfHTML(v)}${leiste(v)}<section class="bh"><div class="bh-text"><h2>${h}</h2><p>${p}</p></div>${buehne}</section></div>${mitte}${hell?`<div class="hellteil"><div class="innen">${hell}</div></div>`:""}${tiefHTML()}`;
  kopfAn();
  const a=el.querySelector(".leiste [aria-current]"); if(a) a.parentNode.scrollLeft=a.offsetLeft-a.parentNode.clientWidth/2+a.offsetWidth/2;
}
/* Eine Ansicht aus index.html im hellen Teil aufbauen; ihr alter Seitenkopf und die genannten Teile entfallen */
function altTeil(id,fn,weg=[]){
  const host=$id(id); fn(host); host.querySelector(".view-head")?.remove();
  for(const s of weg) host.querySelectorAll(s).forEach(x=>{ (x.closest(".panel")||x).querySelectorAll("canvas").forEach(c=>dropChart(c.id)); (x.closest(".panel")||x).remove(); });
  host.querySelectorAll(".grid,.g2").forEach(g=>{ if(!g.children.length) g.remove(); else if(g.children.length===1) g.classList.add("allein"); });
  return host;
}
/* „Einfach / Erweitert“ direkt auf der Seite umschalten */
function mehrKnopf(el){
  const h=el.querySelector(".hellteil>.innen"); if(!h||!h.querySelector(".xp")) return;
  const b=document.createElement("button"); b.type="button"; b.className="mehrdetail"; b.textContent=MODE==="einfach"?"Mehr Einzelheiten für Fachleute zeigen":"Weniger Einzelheiten zeigen";
  b.onclick=()=>{ const y=scrollY; MODE=MODE==="einfach"?"experte":"einfach"; store("hm-mode",MODE); nav(); scrollTo(0,y); };
  h.append(b);
}
const mitMehr=f=>el=>{ f(el); mehrKnopf(el); };
/* Schieberegler für Jahre mit Abspielen. Hält an, sobald die Seite verlassen wird. */
function jahrRegler(host,jahre,wert,beiWahl,name="Jahr"){
  host.innerHTML=`<button type="button" class="spiel">Abspielen</button><label><span>${name}</span><input type="range" min="0" max="${jahre.length-1}" step="1"></label><output></output>`;
  const [b,,o]=host.children, r=host.querySelector("input"); let t=0;
  const setz=i=>{ r.value=i; r.setAttribute("aria-valuetext",jahre[i]); o.textContent=jahre[i]; beiWahl(jahre[i]); };
  const halt=()=>{ clearInterval(t); t=0; b.textContent="Abspielen"; };
  b.onclick=()=>{ if(t) return halt(); let i=+r.value>=jahre.length-1?0:+r.value+1; setz(i); b.textContent="Anhalten"; t=setInterval(()=>{ if(!host.isConnected) return clearInterval(t); if(++i>=jahre.length) return halt(); setz(i); },700); };
  r.oninput=()=>{ halt(); setz(+r.value); };
  setz(Math.max(0,jahre.indexOf(wert))); return {setz:y=>{ halt(); setz(jahre.indexOf(y)); },halt};
}
/* Flächen im Verhältnis ihrer Beträge (squarified treemap): [{v,…}] -> [{…,x,y,w,h}] */
function flaechen(L,W,H){
  const S=L.reduce((s,a)=>s+a.v,0), out=[]; if(!S) return out;
  const q=[...L].sort((a,b)=>b.v-a.v).map(a=>({...a,f:a.v/S*W*H})); let x=0,y=0,w=W,h=H,i=0;
  const schief=(r,s)=>{ const t=r.reduce((m,a)=>m+a.f,0); return Math.max(...r.map(a=>Math.max(s*s*a.f/(t*t),t*t/(s*s*a.f)))); };
  while(i<q.length){ const s=Math.min(w,h), r=[q[i++]]; while(i<q.length&&schief([...r,q[i]],s)<=schief(r,s)) r.push(q[i++]);
    const t=r.reduce((m,a)=>m+a.f,0)/s; let o=0; for(const a of r){ const l=a.f/t; out.push(w>=h?{...a,x,y:y+o,w:t,hh:l-2}:{...a,x:x+o,y,w:l,hh:t-2}); o+=l; }
    if(w>=h){ x+=t; w-=t; }else{ y+=t; h-=t; } }
  return out;
}
const mioAchse=(v,s)=>(s<1e5?nf2:nf1).format(v/1e6), mio2=v=>nf2.format(v/1e6).replace("-","−")+" Mio. €";
const geld=v=>Math.abs(v)<1e5?eur(Math.round(Math.abs(v))):mioA(v);
const feldText=(f,name,wert)=>{ const z=Math.floor((f.hh-10)/18)-1; return f.w>72&&z>0?`<span style="-webkit-line-clamp:${z}">${esc(name)}</span><b>${wert}</b>`:""; };
/* Linien oder Stapel über die Jahre. Die Legende ist zugleich Ablesung: Zeiger, Finger oder Pfeiltasten wählen das Jahr.
   o: {x:[Jahre], serien:[{n,c,d,w,strich}], art:"linie"|"stapel", ist:letzter Index mit Ist, start:Index, fmt, h, titel} */
function kurve(host,o){
  let j=o.start??o.x.length-1, w0=0; const n=o.x.length;
  host.classList.add("kurve"); host.innerHTML=`<div class="k-leg" aria-live="polite"></div><div class="k-bild" tabindex="0" role="img" aria-label="${esc(o.titel)}. Mit den Pfeiltasten das Jahr wählen."></div>`;
  const leg=host.children[0], box=host.children[1], st=o.art==="stapel", alle=st?o.x.map((_,i)=>o.serien.reduce((s,q)=>s+Math.max(0,q.d[i]||0),0)):o.serien.flatMap(q=>q.d.filter(v=>v!=null));
  let lo=Math.min(0,...alle), hi=Math.max(0,...alle)*1.06||1; if(o.eng&&!st){ lo=Math.min(...alle); hi=Math.max(...alle); const d=(hi-lo)*.12||1; lo-=d; hi+=d; }
  const stufe=(()=>{ const r=(hi-lo)/4, p=10**Math.floor(Math.log10(r)); return [1,2,2.5,5,10].map(k=>k*p).find(k=>k>=r); })();
  const H=o.h||320, T=12, B=30, achse=o.achse||(v=>o.fmt(v)); let L=54, X, Y;
  const lese=()=>{ leg.innerHTML=`<b>${o.x[j]}${o.ist!=null?` <small>${j<=o.ist?"Ist":"Plan"}</small>`:""}</b>`+o.serien.map(q=>`<span><i class="${q.strich?"st":""}" style="--c:${q.c}"></i>${esc(q.n)}<em>${q.d[j]==null?"–":o.fmt(q.d[j])}</em></span>`).join(""); const z=box.querySelector(".zeiger"); if(z){ z.setAttribute("x1",X(j)); z.setAttribute("x2",X(j)); box.querySelectorAll("circle").forEach((c,i)=>{ const v=o.serien[i].d[j]; c.setAttribute("visibility",v==null?"hidden":"visible"); if(v!=null){ c.setAttribute("cx",X(j)); c.setAttribute("cy",Y(v)); } }); box.querySelectorAll("[data-j]").forEach(r=>r.setAttribute("opacity",+r.dataset.j===j?1:.62)); } };
  const mal=()=>{ const w=box.clientWidth; if(!w||w===w0) return; w0=w; const bw=(w-L-10)/n; X=st?i=>L+(i+.5)*bw:i=>L+8+i*(w-L-26)/(n-1); Y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
    let s=""; for(let v=Math.ceil(lo/stufe-1e-9)*stufe;v<=hi;v+=stufe) s+=`<line x1="${L}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" class="gl0${Math.abs(v)<stufe/1e3?" null":""}"/><text x="${L-9}" y="${Y(v)+4}" text-anchor="end">${achse(Math.abs(v)<stufe/1e3?0:v,stufe)}</text>`;
    const jede=Math.ceil(52/((w-L)/n)); o.x.forEach((y,i)=>{ if((n-1-i)%jede===0) s+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle">${y}</text>`; });
    if(o.ist!=null&&o.ist<n-1){ const px=(X(o.ist)+X(o.ist+1))/2; s=`<rect x="${px}" y="${T}" width="${w-px}" height="${H-T-B}" class="planfeld"/><text x="${px+8}" y="${T+14}" class="planw">Plan</text>`+s; }
    s+=`<line class="zeiger" y1="${T}" y2="${H-B}"/>`;
    if(st) o.x.forEach((_,i)=>{ let u=0; o.serien.forEach(q=>{ const v=Math.max(0,q.d[i]||0); s+=`<rect data-j="${i}" x="${X(i)-bw*.36}" width="${bw*.72}" y="${Y(u+v)}" height="${Math.max(0,Y(u)-Y(u+v)-1)}" fill="${q.c}"/>`; u+=v; }); });
    else{ for(const q of o.serien){ const teil=(a,b)=>{ let d="",auf=false; for(let i=a;i<=b;i++){ if(q.d[i]==null){ continue; } d+=(auf?"L":"M")+X(i).toFixed(1)+" "+Y(q.d[i]).toFixed(1); auf=true; } return d; }; const g=o.ist??n-1;
        s+=`<path d="${teil(0,q.strich?-1:g)}" stroke="${q.c}" stroke-width="${q.w||2.5}"/><path d="${teil(q.strich?0:g,n-1)}" stroke="${q.c}" stroke-width="${q.w||2.5}" stroke-dasharray="6 5"/>`; }
      s+=o.serien.map(q=>`<circle r="5.5" fill="${q.c}"/>`).join(""); }
    box.innerHTML=`<svg width="${w}" height="${H}" aria-hidden="true">${s}</svg>`; lese(); };
  const wahl=e=>{ const px=e.clientX-box.getBoundingClientRect().left; let b=0; for(let i=1;i<n;i++) if(Math.abs(X(i)-px)<Math.abs(X(b)-px)) b=i; if(b!==j){ j=b; lese(); } };
  box.onpointermove=wahl; box.onpointerdown=wahl; box.onkeydown=e=>{ const d={ArrowLeft:-1,ArrowRight:1}[e.key]; if(d){ e.preventDefault(); j=Math.max(0,Math.min(n-1,j+d)); lese(); } };
  const ro=new ResizeObserver(()=>host.isConnected?mal():ro.disconnect()); ro.observe(box); mal();
}
const wahlKnoepfe=(id,L,a,l)=>`<div class="nseg" id="${id}" role="group" aria-label="${l}">${L.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===a}">${t}</button>`).join("")}</div>`;
const wahlAn=(id,f)=>{ $id(id).onclick=e=>{ const b=e.target.closest("button"); if(!b) return; for(const x of $id(id).children) x.setAttribute("aria-pressed",x===b); f(b.dataset.v); }; };
const tabelle=(t,kopf,rows)=>`<details class="mehrz"><summary>${t}</summary><div class="tbl-wrap"><table><thead><tr>${kopf.map((k,i)=>`<th${i?"":' class="l"'}>${k}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${i?"":' class="l"'}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;

/* ============ Aufklappen auf dem Handy ============
   Nur bis 860 px Breite: Überschrift und Plus-Zeichen, der Inhalt öffnet sich beim Antippen. Am Computer und im Druck
   ist alles offen. Der geschlossene Inhalt behält seine Breite, damit Diagramme darin richtig zeichnen. */
const FALTCSS=`.falt,.falt-i{display:contents}.falt-k>button,.falt-k.neu{display:none}
@media screen and (max-width:860px){.falt{display:block}.falt-k,.falt-k.neu{position:relative;display:flex;align-items:center;min-height:54px;padding-right:44px}.falt-k>:first-child{margin:0!important}
.falt-k>button{all:unset;box-sizing:border-box;position:absolute;inset:0;display:block;cursor:pointer;color:inherit}.falt-k>button:focus-visible{outline:2px solid currentColor;outline-offset:2px}.falt-k>button::before,.falt-k>button::after{content:"";position:absolute;right:12px;top:calc(50% - 1px);width:16px;height:2px;background:currentColor;transition:transform .2s}.falt-k>button::after{transform:rotate(90deg)}.falt-k>[aria-expanded=true]::after{transform:none}
.falt-i{display:block;height:0;overflow:hidden;visibility:hidden}.auf>.falt-i{height:auto;overflow:visible;visibility:visible;padding-bottom:16px}}
@media (prefers-reduced-motion:reduce){.falt-k>button::after{transition:none}}`;
const FALTOFFEN=new Set(); let faltNr=0;
/* titel: vorhandene Überschrift oder Text für eine neue; teile: was darunter zugeklappt wird; id merkt sich „offen“ */
function falten(id,titel,teile,offen){
  teile=teile.filter(Boolean); if(!teile.length) return;
  const f=document.createElement("div"), k=document.createElement("div"), i=document.createElement("div"), b=document.createElement("button"); f.className="falt"; k.className="falt-k"; i.className="falt-i"; b.type="button";
  teile[0].before(f); let t=titel; if(typeof t==="string"){ t=document.createElement("h4"); k.className+=" neu"; t.textContent=titel; }
  t.id=t.id||"falt"+(++faltNr); b.setAttribute("aria-labelledby",t.id); k.append(t,b); i.append(...teile); f.append(k,i);
  const setz=a=>{ f.classList.toggle("auf",a); b.setAttribute("aria-expanded",a); FALTOFFEN[a?"add":"delete"](id); };
  b.onclick=()=>setz(!f.classList.contains("auf")); setz(!!offen||FALTOFFEN.has(id)); return f;
}
const faltPunkte=(host,id)=>host.querySelectorAll(".punkte li").forEach((li,n)=>falten(id+n,li.querySelector("h4"),[li.querySelector("p")]));
/* Panel aus index.html: Überschrift bleibt, alles andere klappt */
const faltPanel=(id,p,offen)=>{ if(!p||innerWidth>860) return; const h=p.querySelector("h3"); h.remove(); falten(id,h,[...p.children],offen); };
/* Auswahlknöpfe in den Grafiken: umbrechende Reihen werden auf dem Handy zu einzelnen Knöpfen */
const SEGHANDY="@media screen and (max-width:860px){.seg{display:flex;flex-wrap:wrap;gap:6px;border:0;border-radius:0;overflow:visible}.seg button,.btn{border:1px solid #5a8a8b;border-radius:8px;min-height:44px;font-size:.95rem;padding:6px 13px}.basis,.cap{font-size:.84rem!important}.lite .seg button{border-color:var(--tot,#5a8a8b)}}@media screen and (min-width:385px) and (max-width:860px){.years button,.years small,.hist div{font-size:.8rem!important}}";
const faltStil=r=>{ const s=document.createElement("style"); s.textContent=FALTCSS+SEGHANDY; r.append(s); };
function faltZeit(host){
  const r=host.shadowRoot, q=i=>r.getElementById(i); if(q("alleP")) return; faltStil(r);
  const s=document.createElement("style"); s.textContent=`#alleP{display:none}@media screen and (max-width:680px){#pick:not(.auf) button[aria-pressed=false]{display:none}#alleP{display:block;margin:12px 0}}`; r.append(s);
  const b=document.createElement("button"); b.type="button"; b.id="alleP"; b.className="btn"; b.textContent="Andere Posten auswählen"; b.setAttribute("aria-expanded","false");
  b.onclick=()=>{ const a=q("pick").classList.toggle("auf"); b.setAttribute("aria-expanded",a); b.textContent=a?"Nur die gewählten Posten zeigen":"Andere Posten auswählen"; }; q("pick").after(b);
  falten("z-cards","Was hinter diesen Posten steckt",[q("cards")]);
  falten("z-wf",q("wt"),[...q("wt").parentNode.children].filter(x=>x!==q("wt")));
  falten("z-fan",q("ft"),[...q("ft").parentNode.children].filter(x=>x!==q("ft")));
  const h=r.querySelector(".notes h4"); falten("z-notes",h,[...h.parentNode.children].filter(x=>x!==h));
}
function faltInvest(host){
  const r=host.shadowRoot, q=i=>r.getElementById(i), h=r.querySelector(".notes h4"); if(r.querySelector(".falt")) return; faltStil(r);
  const s=document.createElement("style"); s.textContent="@media screen and (max-width:680px){.sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}}"; r.append(s);
  falten("i-jahre","Jahr für Jahr",[q("dr")]); falten("i-notes",h,[r.querySelector(".notes ul")]);
}

/* ============ Neu im Haushalt 2027 ============ */
function wCockpit(el){
  const z28=Z(28), s27=D.satzung.find(s=>s.jahr===2027), s26=D.satzung.find(s=>s.jahr===2026);
  const GR=[["Steuern",[1],1,/^40/],["Zuweisungen und Umlagen",[2],1,/^41/],["Gebühren und übrige Erträge",[3,4,5,6,7,8,9],1,/^4[2-8]/],["Personal und Pensionen",[11,12],-1,/^5[01]/],["Sach- und Dienstleistungen",[13],-1,/^52/],["Abschreibungen",[14],-1,/^57/],["Umlagen an den Kreis, Zuschüsse",[15],-1,/^53/],["Übriger Aufwand",[16],-1,/^54/],["Zinsen",[21],1,/^(46|55)/],["Pauschale Kürzung",[27],-1,null]];
  const wer=[["a26","Plan 2026"],["i25","Ergebnis 2025"],["p26","Erwartung 2026"],["p24","Erwartung 2024"]];
  const gr=FINDINGS.filter(f=>f[3]!=null&&!/mit jedem Haushalt/.test(f[1])), rest=FINDINGS.filter(f=>!gr.includes(f)&&!/mit jedem Haushalt|besser als geplant/.test(f[1]));
  const punkt=f=>`<li><h4>${f[1]}</h4><p>${pfeilWeg(f[2])}</p></li>`;
  seite(el,"cockpit",{h:"Was ist neu im Haushalt 2027?",p:`Im Entwurf fehlen <b>${mioA(v27(z28))}</b>. Jede Stufe zeigt, was die Lücke gegenüber dem Vergleichsjahr größer oder kleiner macht. Tippen Sie eine Stufe an.`,
    buehne:`<div class="st-wahl"><span>Verglichen mit</span>${wahlKnoepfe("ckB",wer,"a26","Vergleichsbasis")}</div><div class="st" id="ckS"></div><div class="st-info" id="ckI" aria-live="polite"></div>`,
    hell:`<div class="zreihe">${[["Neue Investitionen",mioA(s27.az_inv),`Dem stehen ${mioA(s27.ez_inv)} Fördermittel und andere Einzahlungen gegenüber`],["Neue Liquiditätskredite",mioA(s27.ez_fin),`Höchstbetrag ${nf0.format(s27.liquiditaetskredit_max/1e6)} Mio. €, 2026 waren es ${nf0.format(s26.liquiditaetskredit_max/1e6)} Mio. €`],["Grundsteuer B",nf0.format(s27.hebesatz_grundsteuer_b)+" v.H.",`Hebesatz wie 2026. <a href="#vergleich">Vergleich mit dem Kreis</a>`],["Lücke je Einwohner",nf0.format(Math.abs(v27(z28))/EW())+" €","Fehlbetrag geteilt durch alle Einwohner"]].map(z=>`<div><span>${z[0]}</span><b>${z[1]}</b><small>${z[2]}</small></div>`).join("")}</div>
      <div class="zwei"><section><h3 class="auf-rot">Das vergrößert die Lücke</h3><ul class="punkte">${gr.filter(f=>f[3]<0).map(punkt).join("")}</ul></section><section><h3 class="auf-mint">Das verkleinert die Lücke</h3><ul class="punkte">${gr.filter(f=>f[3]>0).map(punkt).join("")}</ul></section></div>
      <section><h3>Außerdem wichtig</h3><ul class="punkte breit">${rest.map(punkt).join("")}</ul></section>
      <section class="erw"><div><h3>Die Erwartung für 2027 wurde jedes Jahr schlechter</h3><p>So hoch schätzte jeder Haushalt den Fehlbetrag für das Jahr 2027.</p></div><ol id="ckE"></ol></section>
      <section class="panel xp"><header><div><h3>Größte Kontenveränderungen</h3><p id="drvSub"></p></div></header><div class="tbl-wrap" style="max-height:440px"><table id="tDrv"></table></div></section>`});
  const E=["2024","2025","2026","2027"].map(d=>[d,-vAny(z28,d,2027)]), em=Math.max(...E.map(e=>e[1]));
  $id("ckE").innerHTML=E.map(e=>`<li><span>Haushalt ${e[0]}</span><i style="width:${e[1]/em*100}%"></i><b>${mioA(e[1])}</b></li>`).join("");
  const mal=base=>{
    const bf=BASES[base][1], a=-bf(z28), z=-v27(z28), nm=wer.find(w=>w[0]===base)[1]; let run=a;
    const S=GR.map(([n,zs,s,re])=>{ const d=-zs.reduce((x,i)=>x+((v27(Z(i))??0)-(bf(Z(i))??0))*s,0), o={n,d,re,von:run,bis:run+d}; run+=d; return o; }).filter(s=>Math.abs(s.d)>=5e3);
    const hi=Math.max(a,z,...S.flatMap(s=>[s.von,s.bis]))*1.08, lo=Math.min(0,...S.flatMap(s=>[s.von,s.bis])), p=v=>(v-lo)/(hi-lo)*100;
    const saeule=(cls,n,v,von,bis,i,t)=>`<button type="button" class="st-s ${cls}" data-i="${i}" style="--a:${p(Math.min(von,bis)).toFixed(2)};--h:${Math.max(.6,p(Math.max(von,bis))-p(Math.min(von,bis))).toFixed(2)};--n:${i+1}"><span class="st-f"><i></i><b>${t}</b></span><span class="st-n">${n}</span></button>`;
    $id("ckS").innerHTML=saeule("fest",nm,a,0,a,-1,nf2.format(a/1e6))+S.map((s,i)=>saeule(s.d>0?"rauf":"runter",s.n,s.d,s.von,s.bis,i,sgn(s.d,x=>nf2.format(x/1e6)))).join("")+saeule("fest ziel","Plan 2027",z,0,z,S.length,nf2.format(z/1e6));
    const info=i=>{ $id("ckS").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===i)); const s=S[i];
      if(!s){ $id("ckI").innerHTML=`<p>${Math.abs(z-a)<5e3?"Der Fehlbetrag bleibt gleich.":`Unterm Strich ist die Lücke <b>${mioA(Math.abs(z-a))} ${z<a?"kleiner":"größer"}</b> als in der Vergleichsbasis: ${BASES[base][0]}.`} Beträge in Mio. €. Die Fluterstattungen gleichen sich mit den Flutausgaben aus und sind nicht enthalten.</p>`; return; }
      const K=s.re?D.items.filter(it=>it.p==="Ergebnisplan"&&it.c==="GESAMT"&&it.k&&s.re.test(it.k)).map(it=>({b:it.b,a:bf(it)??0,z:v27(it)??0,e:it.k[0]==="4"?-1:1})).map(k=>({...k,d:(k.z-k.a)*k.e})).filter(k=>Math.abs(k.d)>=5e3).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,4):[];
      $id("ckI").innerHTML=`<p><b class="${s.d>0?"rot":"mint"}">${s.n}: ${mioA(Math.abs(s.d))} ${s.d>0?"mehr":"weniger"} Lücke</b>${K.length?"Die größten Veränderungen dahinter:":"Eine pauschale Kürzung ohne Angabe, wo gespart wird (Fachwort: globaler Minderaufwand)."}</p>${K.length?`<ul>${K.map(k=>`<li><span>${esc(k.b)}</span><small>${geld(k.a)} auf ${geld(k.z)}</small><b class="${k.d>0?"rot":"mint"}">${sgn(k.d,x=>nf2.format(x/1e6))}</b></li>`).join("")}</ul>`:""}`; };
    $id("ckS").onclick=e=>{ const b=e.target.closest("button"); if(b) info(+b.dataset.i); }; info(-1); drawDrivers(base);
  };
  wahlAn("ckB",mal); mal("a26");
}

/* ============ Entwicklung ============ */
function wEntwicklung(el){
  seite(el,"entwicklung",{h:"Wie hat sich die Lage entwickelt?",p:"Wählen Sie zwei Jahre. Sie sehen, was seitdem mehr oder weniger geworden ist und warum der Fehlbetrag steigt oder sinkt.",
    hell:`<h3 class="abschnitt">Was jeder Haushalt erwartet hat</h3><p class="abs-p">Die dunkle Linie zeigt, was tatsächlich herauskam. Jede farbige Linie ist ein Haushalt mit seinen Planwerten.</p><div id="alt" class="alt"></div>`});
  const c=document.createElement("div"); altTeil("alt",vEntwicklung); const g=$id("gZeit"); el.querySelector(".nacht").append(c); c.className="vollgrafik"; c.append(g);
  const k=$id("alt").querySelector(".view-head .controls"); if(k){ $id("alt").prepend(k); $id("alt").querySelectorAll(".view-head").forEach(x=>x.remove()); }
  const h=el.querySelector(".hellteil .abschnitt"); falten("e-plan",h,[h.nextElementSibling,$id("alt")]);
}

/* ============ Rücklage: ein Licht steht für 100.000 € ============ */
function wRuecklage(el){
  const z28=Z(28), F=y=>-cur(z28,y), schnitt=[2021,2022,2023,2024,2025].reduce((s,y)=>s+F(y),0)/5, JE=1e5, N=Math.round(RUECKLAGE[2007]/JE);
  const P=[["plan","Laut Plan der Stadt",null],["mittel","Wie im Schnitt 2021 bis 2025",schnitt],["j24","Wie 2024",F(2024)],["j27","Wie im Plan 2027",F(2027)]];
  let art="plan", wert=Math.round(F(2027)/JE)*JE, jahr=2025, v={}, leer=null, R=null;
  seite(el,"ruecklage",{h:"Wie lange reicht die Rücklage?",p:`Ein Licht steht für 100.000 €. Ende 2007 brannten ${N}. Jeder ${gl("Fehlbetrag")} löscht einen Teil davon. Lassen Sie die Jahre laufen und wählen Sie, wie es ab 2028 weitergeht.`,
    buehne:`<div class="rk"><div class="rk-links"><div class="rk-zahl" aria-live="polite"><b id="rkB"></b><span id="rkS"></span></div><div class="jr" id="rkJ"></div>
      <div class="rk-wahl"><h3>Fehlbetrag ab 2028</h3>${P.map(p=>`<button type="button" data-a="${p[0]}"><span>${p[1]}</span><b>${p[2]==null?"1,1 bis 1,9 Mio. €":mioA(p[2])}</b></button>`).join("")}
      <label><span>Eigene Annahme</span><output id="rkO"></output><input id="rkR" type="range" min="0" max="10000000" step="100000"></label></div><p class="rk-n" id="rkN"></p></div>
      <div class="rk-bild" id="rkL"><canvas role="img" aria-label="${N} Lichter, eines je 100.000 € der Rücklage von 2007. Die Zahl der brennenden Lichter steht im Text daneben."></canvas></div></div>`,
    hell:`<div class="zwei"><section><h3>Was die Rücklage ist</h3><ul class="facts"><li>Sie ist kein Sparkonto. Sie zeigt, um wie viel das Vermögen der Stadt (vor allem Straßen, Gebäude und Grundstücke) höher ist als ihre Schulden und Rückstellungen.</li><li>Eine aufgebrauchte Rücklage heißt deshalb nicht, dass am nächsten Tag kein Geld mehr da ist. Zahlungsfähig bleibt die Stadt über Einzahlungen und ${gl("Liquiditätskredit","Liquiditätskredite")}.</li><li>Ist das Eigenkapital ganz verbraucht, ist die Stadt überschuldet. Das verbietet die Gemeindeordnung NRW (§ 75 Abs. 7).</li></ul></section>
      <section><h3>Was die Zahlen zeigen</h3><ul class="facts"><li>Von ${mioA(RUECKLAGE[2007])} Ende 2007 waren Ende 2025 noch ${mioA(RUECKLAGE[2025])} übrig.</li><li>Allein 2026 und 2027 sollen laut Plan zusammen ${mioA(F(2026)+F(2027))} entnommen werden.</li><li>Der Plan sieht Ende 2030 noch ${mioA(RUECKLAGE[2030])} vor. Danach soll der Fehlbetrag weiter sinken und 2033 null erreichen.</li><li>Die Ergebnisse 2022 bis 2025 fielen jedes Jahr besser aus als geplant. Ob das so bleibt, lässt sich aus dem Plan nicht ablesen.</li></ul></section></div>
      <section><h3>Jahr für Jahr</h3><div id="rkK"></div><div id="rkT"></div><p class="note">Quelle: Haushaltsplan 2027 (Entwurf), Vorbericht, PDF-Seite 52. Stand jeweils 31.12., 2025 vorläufig. Mit eigener Annahme ab 2028: eigene Berechnung, keine Prognose.</p></section>`});
  /* Lichter: unten zuerst, die obersten gehen zuerst aus. Dunkle Plätze bleiben sichtbar. */
  const box=$id("rkL"), cv=box.firstElementChild, x=cv.getContext("2d"); let W=0,H=0,sp=0,g=0,ist=N,von=N,ziel=N,t0=0,raf=0;
  const mass=()=>{ if(!box.isConnected) return ro.disconnect(); const w=box.clientWidth; if(!w||w===W) return; W=w; sp=w<520?25:36; const rand=54; g=(w-rand)/sp; H=Math.ceil(N/sp)*g+4; const d=Math.min(2,devicePixelRatio||1); cv.width=w*d; cv.height=H*d; cv.style.height=H+"px"; x.setTransform(d,0,0,d,0,0); lauf(); };
  const platz=i=>[(i%sp)*g,H-4-(Math.floor(i/sp)+1)*g];
  const malen=t=>{ raf=0; if(!cv.isConnected) return; const u=ruhig()?1:Math.max(0,Math.min(1,(t-t0)/600)); ist=von+(ziel-von)*(1-(1-u)**3); x.clearRect(0,0,W,H);
    const s=g*.62, r=(g-s)/2; for(let i=0;i<N;i++){ const [a,b]=platz(i), an=i<ist; if(an){ x.fillStyle="rgba(255,200,110,.13)"; x.fillRect(a,b,g,g); } x.fillStyle=an?(i<ist-1&&jahr>2025&&i>=RUECKLAGE[2025]/JE?FN.mint:FN.amber):"#24565b"; x.fillRect(a+r,b+r,s,s); }
    x.font="600 13px 'Public Sans',sans-serif"; x.textBaseline="middle"; const M=[2007,2012,2017,2022,2025].filter(y=>y<=jahr); if(!M.includes(jahr)) M.push(jahr); let letzte=-99;
    for(const y of M.reverse()){ const hh=H-4-Math.min(N,v[y]/JE)/sp*g; if(Math.abs(hh-letzte)<17) continue; letzte=hh; x.fillStyle=y===jahr?"#fff":"#b9d2cf"; x.fillRect(W-52,hh-.5,8,1); x.fillText(y,W-40,Math.max(8,Math.min(H-9,hh))); }
    if(u<1) lauf(); };
  const lauf=()=>{ if(!raf) raf=requestAnimationFrame(malen); };
  const zeig=y=>{ jahr=y; von=ist; ziel=Math.round(v[y]/JE); t0=performance.now(); lauf(); const n=Math.max(0,ziel);
    $id("rkB").textContent=v[y]<=0?"0 €":mioA(v[y]); $id("rkS").textContent=leer&&y>=leer?`Die Rücklage wäre ${leer} rechnerisch aufgebraucht.`:`Ende ${y} ${y<=2025?"brannten":art!=="plan"&&y>2027?"würden noch":"sollen laut Plan noch"} ${n} von ${N} Lichtern${y<=2025?"":art!=="plan"&&y>2027?" brennen":" brennen"}.`; };
  const neu=halten=>{ const plan=art==="plan", bis=plan?2030:2045; v={...RUECKLAGE}; leer=null; if(!plan) for(let y=2028;y<=bis;y++){ v[y]=Math.max(0,v[y-1]-wert); if(v[y]<=0&&leer==null) leer=y; }
    const J=[]; for(let y=2007;y<=(leer||bis);y++) J.push(y); R?.halt(); R=jahrRegler($id("rkJ"),J,halten?jahr:J.at(-1),zeig);
    $id("rkO").textContent=art==="eigen"?mioA(wert):""; $id("rkR").value=wert; el.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===art));
    $id("rkN").textContent=plan?"Bis 2025 Ergebnis (2025 vorläufig), danach Plan der Stadt bis 2030.":wert===0?"Ohne weitere Fehlbeträge bliebe die Rücklage auf dem Stand von Ende 2027.":leer?`Einfache Rechnung mit jedes Jahr gleichem Fehlbetrag. Die Rücklage wäre ${leer} leer.`:"Einfache Rechnung mit jedes Jahr gleichem Fehlbetrag. Die Rücklage reicht über 2045 hinaus.";
    kurve($id("rkK"),{x:J,serien:[{n:"Allgemeine Rücklage",c:css("--accent"),d:J.map(y=>v[y]),w:3}],ist:J.indexOf(2025),start:J.length-1,fmt:mioA,achse:x=>nf0.format(x/1e6),h:260,titel:"Allgemeine Rücklage in Mio. Euro je Jahr"});
    $id("rkT").innerHTML=tabelle("Zahlen als Tabelle",["Jahr","Rücklage am 31.12.","Veränderung"],J.map(y=>[y,eur(Math.round(v[y])),v[y-1]==null?"–":sgn(Math.round(v[y]-v[y-1]),eur)])); };
  const ro=new ResizeObserver(mass); neu(true); ro.observe(box); mass();
  el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ art=b.dataset.a; const p=P.find(q=>q[0]===art); if(p[2]!=null) wert=p[2]; neu(); });
  $id("rkR").oninput=e=>{ art="eigen"; wert=+e.target.value; neu(); };
}

/* ============ Wo spart die Stadt? ============ */
function wHSK(el){
  const H=D.hsk.filter(h=>h.liste==="Maßnahmen"&&h.doc==="Haushalt_2027"), J=[2024,2025,2026,2027,2028,2029,2030,2031,2032,2033];
  const b=(h,y)=>{ const w=h.werte[y]; return w==null?0:h.typ==="Aufwandsreduzierung"?0-w:h.typ==="Ertragssteigerung"?w:Math.abs(w); }, summe=y=>H.reduce((s,h)=>s+b(h,y),0), mx=Math.max(...J.map(summe));
  let jahr=2027, sel=H.some(h=>h.nr===hashTeil())?hashTeil():"";
  seite(el,"hsk",{h:"Wo spart die Stadt?",p:`Seit 2024 muss die Stadt nach einem ${gl("HSK","Sicherungskonzept")} wirtschaften. 2033 soll der Haushalt wieder ausgeglichen sein. Jedes Feld ist eine Maßnahme, die Größe zeigt, was sie im Jahr bringen soll.`,
    buehne:`<div class="hs"><div class="hs-stand"><p><b id="hsB"></b><span id="hsS"></span></p><ul><li class="a"><i></i>Mehr Einnahmen <b id="hsE"></b></li><li class="s"><i></i>Weniger Ausgaben <b id="hsA"></b></li></ul><div class="jr" id="hsJ"></div><div id="hsI" class="hs-info" aria-live="polite"></div></div><div class="hs-bild"><div id="hsK" class="tm"></div><p>Der gestrichelte Rahmen zeigt, was die Maßnahmen 2033 bringen sollen: ${mioA(mx)} im Jahr.</p></div></div>`,
    hell:`<div id="alt" class="alt"></div><h3 class="abschnitt">Was sich zum Sicherungskonzept 2026 geändert hat</h3><div id="alt2" class="alt"></div>`});
  const box=$id("hsK");
  const mal=()=>{ const W=box.clientWidth; if(!W) return; const HH=W<560?520:Math.min(620,W*.72), M=H.map(h=>({nr:h.nr,h,v:b(h,jahr)})).filter(m=>m.v>=500), S=M.reduce((s,m)=>s+m.v,0), hoch=HH*S/mx; box.style.height=HH+"px";
    const da=new Set(); for(const f of flaechen(M,W,hoch)){ da.add(f.nr); let e=box.querySelector(`[data-n="${f.nr}"]`); if(!e){ e=document.createElement("button"); e.type="button"; e.dataset.n=f.nr; box.append(e); }
      e.className=f.h.typ==="Ertragssteigerung"?"ein":"aus"; Object.assign(e.style,{left:f.x+"px",top:HH-hoch+f.y+"px",width:f.w-2+"px",opacity:1}); e.style.height=f.hh+"px"; e.setAttribute("aria-label",`${f.h.bez}, ${geld(f.v)}`); e.setAttribute("aria-pressed",f.nr===sel); e.title=`${f.h.bez}: ${eur(Math.round(f.v))}`;
      e.innerHTML=feldText(f,f.h.bez,geld(f.v)); }
    box.querySelectorAll("button").forEach(e=>{ if(!da.has(e.dataset.n)) e.remove(); });
    const es=M.filter(m=>m.h.typ==="Ertragssteigerung").reduce((s,m)=>s+m.v,0); $id("hsB").textContent=mioA(summe(jahr)); $id("hsS").textContent=`sollen die Maßnahmen ${jahr} zusammen bringen.${jahr<=2030?` Der Fehlbetrag liegt ${jahr<=2025?"im Ergebnis":"laut Plan"} bei ${mioA(cur(Z(28),jahr))}.`:""}`; $id("hsE").textContent=mioA(es); $id("hsA").textContent=mioA(S-es); info(); };
  const info=()=>{ const h=H.find(x=>x.nr===sel); $id("hsI").innerHTML=h?`<h3>${esc(h.bez)}</h3><p>${esc(h.beschreibung)}</p><p class="kl">${h.nr}, ${esc(h.art||"")}. ${jahr}: ${geld(b(h,jahr))}, 2033: ${geld(b(h,2033))}.${h.bemerkung?" "+esc(h.bemerkung):""}</p>`:`<p>Tippen Sie ein Feld an. Dann steht hier, was genau geplant ist.</p>`; };
  box.onclick=e=>{ const t=e.target.closest("button"); if(!t) return; sel=sel===t.dataset.n?"":t.dataset.n; hashSetzen("hsk",sel); box.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.n===sel)); info(); };
  jahrRegler($id("hsJ"),J,2027,y=>{ jahr=y; mal(); }); const ro=new ResizeObserver(()=>box.isConnected?mal():ro.disconnect()); ro.observe(box);
  const h0=location.hash; history.replaceState(null,"","#hsk"); altTeil("alt",vHSK,["#cHskPath"]); history.replaceState(null,"",h0||"#hsk"); altTeil("alt2",h=>massHSK(h,D.mass));
}

/* ============ Wo wird investiert? ============ */
function wInvest(el){
  seite(el,"investitionen",{h:"Wo wird investiert?",p:`Jedes Feld ist ein Vorhaben. Je größer das Feld, desto höher der Betrag. Ein Klick zeigt Kosten, ${gl("Fördermittel")} und wie sich der Plan verändert hat.`,
    hell:`<h3 class="abschnitt">Was sich gegenüber den Vorjahren verändert hat</h3><ul class="punkte breit">${MASS_FINDINGS.map(f=>`<li><h4>${f[1]}</h4><p>${pfeilWeg(f[2])}</p></li>`).join("")}</ul><h3 class="abschnitt">Alle Maßnahmen durchsuchen</h3><div id="alt" class="alt"></div>`});
  const c=document.createElement("div"); c.className="vollgrafik"; c.id="gInvest"; el.querySelector(".nacht").append(c); grafik(c,"investitionen");
  altTeil("alt",h=>massInv(h,D.mass),[".kpis",".findings"]);
  const nr=hashTeil(); faltPunkte(el,"i-p"); [...$id("alt").querySelectorAll(".panel:not([hidden])")].forEach((p,n)=>faltPanel("i-a"+n,p,nr&&p.querySelector("#mTbl")));
  if(nr){ $id("mArt").value="all"; $id("mQ").value=nr; $id("mQ").oninput(); if(ZIEL==null) [400,1200].forEach(t=>setTimeout(()=>{ const q=$id("mQ"); if(q&&q.value===nr) q.closest(".panel").scrollIntoView({block:"start"}); },t)); }
}

/* ============ Personal: eine Figur steht für eine volle Stelle ============ */
function wPers(el){
  const P=D.pers, J=[2023,2024,2025,2026,2027], T=P.summe, i=y=>P.jahre.indexOf(y), ps=P.planstellen, kern=T.z11.map((v,k)=>v-T.gr.rueck[k]);
  const wehr=[2022,2023,2024,2025], ak=wehr.reduce((s,y)=>s+T.ansatz_kern[y],0), ik=wehr.reduce((s,y)=>s+kern[i(y)],0);
  let jahr=2027, art="b", sel="";
  seite(el,"personal",{h:"Wer arbeitet für die Stadt?",p:`Eine Figur steht für eine volle Stelle. Der Stellenplan 2027 umfasst <b>${nf1.format(ps[2027].gesamt)} Stellen</b>, davon ${nf1.format(ps[2027].tarif)} für Tarifbeschäftigte und ${nf1.format(ps[2027].beamte)} für Beamte. Tippen Sie eine Gruppe an.`,
    buehne:`<div class="pe"><div><div class="pe-steuer">${wahlKnoepfe("peA",[["b","Nach Bereich"],["p","Nach Aufgabe"]],"b","Gliederung")}<div class="jr" id="peJ"></div></div><div class="pe-feld" id="peF"></div><p class="pe-n" id="peN"></p></div><div class="pe-info" id="peI" aria-live="polite"></div></div>`,
    hell:`<div class="zreihe">${[["Personalaufwand 2027",mioA(T.z11[i(2027)]),`Plan 2026: ${mioA(T.z11[i(2026)])}, Ist 2025: ${mioA(T.z11[i(2025)])}`],["Ohne Rückstellungen",mioA(kern[i(2027)]),`Ist 2021: ${mioA(kern[0])}, Ist 2025: ${mioA(kern[i(2025)])}`],["Tatsächlich ausgegeben 2022 bis 2025",nf0.format(ik/ak*100)+" % des Plans",`ohne Rückstellungen, ${mioA(ak-ik)} weniger als geplant`]].map(z=>`<div><span>${z[0]}</span><b>${z[1]}</b><small>${z[2]}</small></div>`).join("")}</div>
      <h3 class="abschnitt">Was auffällt</h3><ul class="punkte breit">${PERS_FINDINGS.map(f=>`<li><h4>${f[1]}</h4><p>${pfeilWeg(f[2])}</p></li>`).join("")}</ul><h3 class="abschnitt">Personalkosten je Aufgabe</h3><div id="alt" class="alt"></div>`});
  const gruppen=()=>{ const m=new Map(); for(const p of P.produkte){ const s=p.stellen[jahr]||0; if(!s) continue; const k=art==="b"?p.pb:p.code, g=m.get(k)||m.set(k,{k,n:art==="b"?p.pb_name.replace("u. ","und "):p.name,s:0,p:[]}).get(k); g.s+=s; g.p.push(p); }
    const pool=P.produkte.reduce((s,p)=>s+((p.pool||{})[jahr]||0),0), L=[...m.values()].sort((a,b)=>b.s-a.s); if(pool) L.push({k:"pool",n:"Stellenpool",s:pool,p:[]}); return L; };
  const fig=s=>{ let h=""; for(let r=s;r>.04;r--) h+=`<i${r<1?` style="--t:${Math.round(r*100)}%"`:""}></i>`; return h; };
  const mal=()=>{ const G=gruppen(), sum=G.reduce((s,g)=>s+g.s,0); if(!G.some(g=>g.k===sel)) sel=G[0].k;
    $id("peF").className="pe-feld "+art; $id("peF").innerHTML=G.map(g=>`<button type="button" data-k="${g.k}" aria-pressed="${g.k===sel}"><span class="pe-t">${esc(g.n)} <b>${nf1.format(g.s)}</b></span><span class="pe-f" aria-hidden="true">${fig(g.s)}</span></button>`).join("");
    const o=ps[jahr].gesamt-sum; $id("peN").textContent=`Stellenplan ${jahr}: ${nf1.format(ps[jahr].gesamt)} Stellen. ${o>.5?`Davon sind ${nf1.format(o)} im Haushaltsplan keiner Aufgabe zugeordnet und hier nicht gezeichnet.`:""}`; info(G.find(g=>g.k===sel)); };
  const info=g=>{ if(g.k==="pool"){ $id("peI").innerHTML=`<h3>Stellenpool</h3><p><b class="gz">${nf2.format(g.s)}</b> Stellen führt der Plan ${jahr} gesammelt bei der Personalsteuerung. Die Kosten liegen bei den Aufgaben, für die diese Menschen arbeiten.</p>`; return; }
    const re=f=>P.jahre.map((_,k)=>g.p.reduce((s,p)=>s+f(p,k),0));
    $id("peI").innerHTML=`<h3>${esc(g.n)}</h3><p><b class="gz">${nf1.format(g.s)}</b> Stellen im Jahr ${jahr}</p><div id="peK"></div>${g.p.length>1?`<ul>${[...g.p].sort((a,b)=>b.stellen[jahr]-a.stellen[jahr]).slice(0,7).map(p=>`<li><span>${esc(p.name)}</span><b>${nf1.format(p.stellen[jahr])}</b></li>`).join("")}</ul>${g.p.length>7?`<p class="kl">und ${g.p.length-7} weitere Aufgaben</p>`:""}`:""}`;
    kurve($id("peK"),{x:P.jahre,serien:[{n:"Personalkosten",c:FN.amber,d:re((p,k)=>p.z11[k]-p.gr.rueck[k]),w:3}],ist:4,start:i(jahr),fmt:mioA,achse:mioAchse,h:190,titel:"Personalkosten ohne Rückstellungen in Mio. Euro"}); };
  $id("peF").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; sel=b.dataset.k; $id("peF").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); info(gruppen().find(g=>g.k===sel)); if(innerWidth<1100) $id("peI").scrollIntoView({block:"nearest",behavior:sanft()}); };
  wahlAn("peA",a=>{ art=a; sel=""; mal(); }); jahrRegler($id("peJ"),J,2027,y=>{ jahr=y; mal(); });
  persTabelle(); faltPunkte(el,"p-p");
}
function persTabelle(){ killCharts(); altTeil("alt",h=>{ vPers(h); const s=h.querySelector(".view-head .seg"); h.prepend(s); },[".kpis",".findings"]); [...$id("alt").querySelectorAll(".panel:not([hidden])")].forEach((p,n)=>faltPanel("p-a"+n,p)); }

/* ============ Themen im Fokus ============ */
const NACHTFARBE=[FN.amber,FN.mint,FN.rot,"#c9b6ff"];
function wFaelle(el){
  let sel=store("hm-fall"), fan=false; const ha=hashTeil(); if(FAELLE.some(f=>f.id===ha)) sel=ha; if(!FAELLE.some(f=>f.id===sel)) sel="bad";
  const C=Object.fromEntries(FAELLE.map(f=>[f.id,f.f()]));
  const haupt=c=>c.series.reduce((a,s)=>(s.w||0)>(a.w||0)?s:a,c.series[0]), reihe=c=>YRS.map(y=>c.stack?cy(c.fan,y):cy(haupt(c).it,y));
  const funke=c=>{ const d=reihe(c), g=d.filter(v=>v!=null), lo=Math.min(0,...g), hi=Math.max(...g,1), p=(a,b)=>d.slice(a,b).map((v,i)=>`${((i+a)*8+2).toFixed(0)},${(26-(v-lo)/(hi-lo)*22).toFixed(1)}`).join(" "); return `<svg viewBox="0 0 76 30" aria-hidden="true"><polyline points="${p(0,5)}"/><polyline class="pl" points="${p(4,10)}"/></svg>`; };
  seite(el,"faelle",{h:"Themen im Fokus",p:"Manche Themen verteilen sich im Haushalt auf viele Stellen. Hier stehen sie zusammen, von 2021 bis 2030. Wählen Sie, was Sie interessiert.",
    buehne:`<div class="fa"><div class="fa-liste" id="faL" role="group" aria-label="Themen">${FAELLE.map(f=>`<button type="button" data-id="${f.id}"><span>${esc(f.t)}</span>${funke(C[f.id])}<b>${mio1(reihe(C[f.id])[6])}</b></button>`).join("")}<p>Zahl rechts: Plan 2027 in Mio. €</p></div><label class="fa-wahl">Thema<select id="faS">${FAELLE.map(f=>`<option value="${f.id}">${esc(f.t)}</option>`).join("")}</select></label><div class="fa-buehne" id="faB" aria-live="polite"></div></div>`,
    hell:`<div id="faH"></div>`});
  const mal=()=>{ const F=FAELLE.find(f=>f.id===sel), c=C[sel]; if(curView()==="faelle") history.replaceState(null,"","#faelle/"+sel); store("hm-fall",sel);
    el.querySelectorAll("[data-id]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===sel)); $id("faS").value=sel;
    $id("faB").innerHTML=`<h3>${pfeilWeg(c.title)}</h3><p>${c.lead}</p><div id="faK"></div><button type="button" class="nk" id="faF">${fan?"Zurück zum Verlauf":"Frühere Planungen zeigen"}</button><div class="fa-zahlen">${c.kpis.map(k=>`<div><span>${k[0]}</span><b>${k[1]}</b><small>${pfeilWeg(k[2])}</small></div>`).join("")}</div>`;
    const DF=["#7fa9a8","#8fe0d6","#c9b6ff","#ff9a76","#ffd98a"];
    kurve($id("faK"),{x:YRS,ist:YRS.indexOf(2025),start:YRS.indexOf(2027),fmt:mio2,achse:mioAchse,h:330,titel:F.t+" in Mio. Euro",art:c.stack&&!fan?"stapel":"linie",serien:fan?[{n:"Ist",c:"#ffffff",d:YRS.map(y=>ist(c.fan,y)),w:4},...DOCS.map((d,i)=>({n:"Haushalt "+d,c:DF[i],strich:1,w:d==="2027"?3:2,d:YRS.map(y=>y>=+d-1&&y<=+d+3?vAny(c.fan,d,y):null)}))]:c.series.map((s,i)=>({n:s.label,c:NACHTFARBE[i%4],w:s.w||2.5,d:YRS.map(y=>cy(s.it,y))}))});
    $id("faF").onclick=()=>{ fan=!fan; mal(); };
    $id("faH").innerHTML=`<div class="zwei"><section><h3>Was die Zahlen zeigen</h3><ul class="facts">${c.facts.filter(Boolean).map(f=>`<li>${pfeilWeg(f)}</li>`).join("")}</ul></section><section>${c.open.length?`<h3>Was offen bleibt</h3><ul class="facts">${c.open.map(f=>`<li>${f}</li>`).join("")}</ul>`:""}<h3${c.open.length?' class="ab"':""}>Quelle</h3>${c.note?`<p>${c.note}</p>`:""}<p>${esc(c.src)}</p></section></div>${tabelle("Zahlen als Tabelle, in Mio. €",["Reihe",...YRS.map(y=>`${y}<br><span class="muted small">${y<=2025?"Ist":"Plan"}</span>`)],c.series.map(s=>[esc(s.label),...YRS.map(y=>{ const w=cy(s.it,y); return w==null?"–":nf2.format(w/1e6); })]))}`; };
  $id("faL").onclick=e=>{ const b=e.target.closest("button"); if(b){ sel=b.dataset.id; fan=false; mal(); } }; $id("faS").onchange=e=>{ sel=e.target.value; fan=false; mal(); }; mal();
}

/* ============ Andere Kommunen ============ */
function wVergleich(el){
  const L=D.peers.filter(p=>p.doc==="Haushalt_2027"&&Object.keys(p.werte).length>=3&&p.titel).map(p=>{ const ys=Object.keys(p.werte).filter(y=>p.werte[y].bam!=null&&p.werte[y].mittel!=null), y=ys.includes("2027")?"2027":ys.at(-1), [u,t]=KZ_TXT[p.titel]||["num",""], b=p.werte[y].bam, m=p.werte[y].mittel; return {p,y,u,t,b,m,r:(b-m)/Math.abs(m)*100,n:p.titel.replace(" in der langfristigen Entwicklung","").replace(" an Steuern und Zuweisungen","").replace("Prozentuale Veränderung der Einwohnerzahl im 10-Jahresvergleich","Einwohnerzahl, Veränderung in zehn Jahren").replace("Arbeitslose je Tausend Einwohner im erwerbsfähigen Alter","Arbeitslose je 1.000 Erwerbsfähige").replace("Sozialversicherungspflichtig Beschäftigte je Tausend Einwohner","Arbeitsplätze je 1.000 Einwohner").replace("Anteil Umlage an Gemeindeverbände","Anteil der Umlagen an den Steuern")}; }).sort((a,b)=>b.r-a.r);
  const f=(u,v)=>u==="pct"?nf1.format(v).replace(",0","")+" %":u==="eur"?nf0.format(v).replace("-","−")+" €":nf0.format(v);
  let sel=Math.max(0,L.findIndex(l=>l.p.titel==="Gewerbesteuer je Einwohner")), st="b", ort="Bad Münstereifel";
  const SN={b:"Grundsteuer B",gew:"Gewerbesteuer",a:"Grundsteuer A"};
  seite(el,"vergleich",{h:"Wie stehen wir im Vergleich da?",p:"Die Mittellinie ist der Durchschnitt der Kommunen in NRW mit 15.000 bis 20.000 Einwohnern. Links davon liegt Bad Münstereifel darunter, rechts darüber. Höher heißt nicht automatisch besser oder schlechter.",
    buehne:`<div class="vk"><div class="vk-liste" id="vkL">${L.map((l,i)=>{ const x=Math.max(-100,Math.min(100,l.r)); return `<button type="button" data-i="${i}"><span class="vk-n">${esc(l.n)}</span><span class="vk-s" aria-hidden="true"><u style="left:${Math.min(50,50+x/2)}%;width:${Math.abs(x)/2}%"></u><i class="${Math.abs(l.r)>100?"aus":""}" style="left:${50+x/2}%"></i></span><b>${f(l.u,l.b)}</b></button>`; }).join("")}<p>Skala von 100 % unter bis 100 % über dem Mittelwert. Offene Punkte liegen außerhalb.</p></div><div class="vk-info" id="vkI" aria-live="polite"></div></div>`,
    mitte:`<section class="bonteil kk"><div class="innen"><div><h3>Steuersätze im Kreis Euskirchen</h3><p>Je dunkler die Fläche, desto höher der ${gl("Hebesatz")}. Tippen Sie eine Kommune an.</p>${wahlKnoepfe("kkA",Object.entries(SN),"b","Steuerart")}<div id="kkT" aria-live="polite"></div><ol id="kkL"></ol></div><svg id="kkK" viewBox="-8 -8 1016 ${HH_KREIS.h+16}" role="group" aria-label="Karte der elf Kommunen im Kreis Euskirchen">${HH_KREIS.g.map(g=>`<path d="${g[1]}" data-g="${g[0]}"/>`).join("")}<g id="kkW"></g>${HH_KREIS.g.map(g=>`<text x="${g[2]}" y="${g[3]}">${g[0].startsWith("Bad ")?`<tspan x="${g[2]}" dy="-24">Bad</tspan><tspan x="${g[2]}" dy="28">Münstereifel</tspan>`:`<tspan x="${g[2]}">${g[0]}</tspan>`}<tspan x="${g[2]}" dy="34" class="w"></tspan></text>`).join("")}</svg></div></section>`,
    hell:`${tabelle("Alle Kennzahlen als Tabelle",["Kennzahl","Jahr","Bad Münstereifel","Mittelwert","Abweichung"],L.map(l=>[esc(l.n)+`<br><span class="muted small">${esc(l.t)}</span>`,l.y,f(l.u,l.b),f(l.u,l.m),l.u==="pct"?sgn(l.b-l.m,x=>nf1.format(x))+" Punkte":sgn(l.r,x=>nf0.format(x))+" %"]))}<p class="note">Kennzahlen aus den Grafiken des Vorberichts 2027, dort gerundet. Hebesätze 2026/27 aus Satzungen und vom Bund der Steuerzahler NRW, zusammengestellt über hebesatzkarte.de und grundsteuer-ratgeber.de, nicht amtlich. NRW-Mittel 2026: Grundsteuer B rund 711 v.H., Gewerbesteuer 455 v.H. (Median). Gemeindegrenzen: © BKG (2026) dl-de/by-2-0, vereinfacht.</p>`});
  const info=()=>{ const l=L[sel], ys=Object.keys(l.p.werte); el.querySelectorAll("[data-i]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===sel));
    $id("vkI").innerHTML=`<h3>${esc(l.n)}</h3><p>${esc(l.t)}</p><p class="vk-z"><b>${f(l.u,l.b)}</b> in Bad Münstereifel, ${f(l.u,l.m)} im Mittel (${l.y})</p><div id="vkK"></div>`;
    kurve($id("vkK"),{x:ys,ist:ys.filter(y=>(l.p.typ[y]||"E")==="E").length-1,start:ys.indexOf(l.y),fmt:v=>f(l.u,v),h:280,eng:true,titel:l.n+" im Vergleich",serien:[{n:"Bad Münstereifel",c:FN.amber,w:3.5,d:ys.map(y=>l.p.werte[y].bam??null)},{n:"Mittelwert",c:FN.mint,w:2.5,d:ys.map(y=>l.p.werte[y].mittel??null)}]}); };
  $id("vkL").onclick=e=>{ const b=e.target.closest("button"); if(b){ sel=+b.dataset.i; info(); if(innerWidth<1000) $id("vkI").scrollIntoView({block:"nearest",behavior:sanft()}); } }; info();
  const karte=()=>{ const K=D.kreis.filter(k=>k[st]!=null).sort((a,b)=>b[st]-a[st]), lo=K.at(-1)[st], hi=K[0][st], w=n=>D.kreis.find(k=>k.g===n)?.[st];
    el.querySelectorAll("#kkK>path").forEach(p=>{ const v=w(p.dataset.g), t=v==null?null:(v-lo)/(hi-lo||1); p.style.fill=t==null?"#ead9ae":`color-mix(in srgb,#174c50 ${Math.round(12+t*88)}%,#fff0cb)`; if(p.dataset.g===ort) $id("kkW").innerHTML=`<path d="${p.getAttribute("d")}"/>`; p.setAttribute("tabindex",0); p.setAttribute("role","button"); p.setAttribute("aria-label",`${p.dataset.g}: ${v==null?"kein Wert":nf0.format(v)+" v.H."}`); });
    el.querySelectorAll("#kkK text").forEach((x,i)=>{ const v=w(HH_KREIS.g[i][0]), t=v==null?0:(v-lo)/(hi-lo||1); x.style.fill=t>.58?"#fff":"#20302e"; x.querySelector(".w").textContent=v==null?"kein Wert":nf0.format(v); });
    const r=K.findIndex(k=>k.g===ort)+1, k=D.kreis.find(q=>q.g===ort); $id("kkT").innerHTML=k[st]==null?`<p>Für ${ort} liegt zur ${SN[st]} kein Wert vor.</p>`:`<p class="kk-z"><b>${nf0.format(k[st])} v.H.</b> ${ort}, Platz ${r} von ${K.length} bei der ${SN[st]}</p><p class="klein">Quelle: ${esc(k.q)}</p>`;
    $id("kkL").innerHTML=K.map(q=>`<li class="${q.g===ort?"an":""}"><span>${q.g}</span><i style="width:${q[st]/hi*100}%"></i><b>${nf0.format(q[st])}</b></li>`).join(""); };
  const tipp=e=>{ const p=e.target.closest("path"); if(p&&(e.type==="click"||e.key==="Enter"||e.key===" ")){ e.preventDefault(); ort=p.dataset.g; karte(); } }; $id("kkK").onclick=tipp; $id("kkK").onkeydown=tipp; wahlAn("kkA",v=>{ st=v; karte(); }); karte();
}

/* ============ Produkte: alle Aufgaben als Fläche ============ */
function wProdukte(el){
  const A=Object.entries(D.produkte).filter(([,p])=>p.e==="Produkt").map(([c,p])=>{ const it=item("Teilergebnisplan",c,"Z26"); return it&&{c,n:p.n,pb:p.pbn,z:-(v27(it)||0),a:-(g(it,"2027","A",2026)||0)}; }).filter(Boolean);
  const M=A.filter(a=>a.z>0), U=A.filter(a=>a.z<0).sort((a,b)=>a.z-b.z), sum=M.reduce((s,a)=>s+a.z,0);
  seite(el,"produkte",{h:"Was kostet welche Aufgabe?",p:`Der Haushalt teilt die Arbeit der Stadt in ${A.length} Produkte. Die Fläche zeigt den ${gl("Zuschussbedarf")} 2027, also was nach eigenen Einnahmen übrig bleibt. Ein Klick zeigt alles zu dieser Aufgabe.`,
    buehne:`<div class="po"><div class="po-kopf"><label>Aufgabe<select id="poS">${[...A].sort((a,b)=>a.n.localeCompare(b.n,"de")).map(a=>`<option value="${a.c}">${esc(a.n)}</option>`).join("")}</select></label><p class="po-leg"><span class="rauf"><i></i>braucht mehr als 2026</span><span class="gleich"><i></i>etwa gleich</span><span class="runter"><i></i>braucht weniger</span></p></div><div class="tm" id="poK"></div><p class="po-n">Zusammen ${mioA(sum)}, vor interner Verrechnung.</p>${U.length?`<div class="po-u"><h3>Diese Aufgaben bringen mehr ein, als sie kosten</h3><div>${U.map(a=>`<button type="button" data-n="${a.c}">${esc(a.n)} <b>${a.z>-1e5?eur(Math.abs(a.z)):mioA(a.z)}</b></button>`).join("")}</div></div>`:""}</div>`,
    hell:`<div id="alt" class="alt po-alt"></div>`});
  altTeil("alt",vProdukte); const box=$id("poK"), an=()=>store("hm-prod")||"V125411", jetzt=()=>D.produkte[hashTeil()]?hashTeil():an();
  const marke=()=>{ const s=jetzt(); el.querySelectorAll(".po [data-n]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===s)); $id("poS").value=s; };
  const mal=()=>{ const W=box.clientWidth; if(!W) return; const H=W<560?620:Math.min(560,W*.46); box.style.height=H+"px";
    box.innerHTML=flaechen(M.map(a=>({...a,v:a.z})),W,H).map(f=>{ const d=(f.z-f.a)/Math.max(1,Math.abs(f.a)), k=Math.abs(f.z-f.a)<2e4||Math.abs(d)<.03?"gleich":d>0?"rauf":"runter"; return `<button type="button" class="${k}" data-n="${f.c}" title="${esc(f.n)}: ${mioA(f.z)}" aria-label="${esc(f.n)}, ${mioA(f.z)}" style="left:${f.x}px;top:${f.y}px;width:${f.w-2}px;height:${f.hh}px">${feldText(f,f.n,mio1(f.z))}</button>`; }).join(""); marke(); };
  const zu=(c,roll)=>{ document.querySelector(`#pList [data-c="${c}"]`)?.click(); marke(); if(roll) $id("alt").scrollIntoView({behavior:sanft(),block:"start"}); };
  el.querySelector(".po").onclick=e=>{ const b=e.target.closest("[data-n]"); if(b) zu(b.dataset.n,true); }; $id("poS").onchange=e=>zu(e.target.value,true);
  const ro=new ResizeObserver(()=>box.isConnected?mal():ro.disconnect()); ro.observe(box); mal();
}

/* ============ Datenbank, mit den Haushalten nebeneinander als zweiter Ansicht ============ */
function wDaten(el){
  const vgl=hashTeil().startsWith("vergleich"); 
  seite(el,"daten",{h:"Datenbank und Download",p:vgl?"Was hat jeder Haushalt für dasselbe Jahr vorgesehen? Ein Klick auf eine Zeile zeigt den Verlauf des Kontos.":"Jede Zeile der Haushaltspläne 2023 bis 2027, bis zum einzelnen Konto. Ein Klick zeigt alle Planungsstände mit der Seite im PDF.",
    buehne:`<nav class="reiter" aria-label="Ansicht der Datenbank"><a href="#daten"${vgl?"":' aria-current="page"'}>Alle Zeilen durchsuchen</a><a href="#daten/vergleich"${vgl?' aria-current="page"':""}>Haushalte nebeneinander</a></nav>`,hell:`<div id="alt" class="alt"></div>`});
  if(vgl) altTeil("alt",h=>{ vVersionen(h); h.prepend(h.querySelector(".view-head .controls")); }); else altTeil("alt",vDaten);
}

/* ============ Begriffe ============ */
function wGlossar(el){
  const b=(t,l)=>`<button type="button" class="gw" data-w="${t}">${l||t}</button>`, V=z=>mioA(v27(Z(z)));
  seite(el,"glossar",{h:"Begriffe erklärt",p:"So hängen die wichtigsten Begriffe zusammen, mit den Zahlen des Haushalts 2027. Tippen Sie auf ein Wort.",
    buehne:`<div class="gk"><div class="gk-kette"><div class="gk-t"><b>${V(10)}</b>${b("Ertrag","Erträge")}<small>${b("Gewerbesteuer")}${b("Einkommensteueranteil")}${b("Schlüsselzuweisungen")}${b("Grundsteuer B")}</small></div><span class="gk-z">minus</span><div class="gk-t rot"><b>${mioA(v27(Z(17)))}</b>${b("Aufwand","Aufwendungen")}<small>${b("Kreisumlage")}${b("Transferaufwand")}${b("Abschreibungen")}${b("Versorgungsaufwand")}</small></div><span class="gk-z">ergibt nach Zinsen und ${b("Globaler Minderaufwand","pauschaler Kürzung")}</span><div class="gk-t rot"><b>${V(28)}</b>${b("Fehlbetrag")}<small>${b("Jahresergebnis")}${b("Haushaltsausgleich")}${b("HSK","Sicherungskonzept (HSK)")}</small></div><span class="gk-z">zehrt an</span><div class="gk-t"><b>${mioA(RUECKLAGE[2027])}</b>${b("Allgemeine Rücklage")}<small>${b("Eigenkapital")}${b("Eigenkapitalquote")}</small></div></div><div class="gk-text" id="gkT" aria-live="polite"></div></div>`,
    hell:`<div class="gsuche"><label for="gQ">Alle Begriffe durchsuchen</label><input id="gQ" type="search" placeholder="Begriff"></div><dl class="gloss" id="gList"></dl>`});
  const zeig=w=>{ el.querySelectorAll(".gw").forEach(x=>x.setAttribute("aria-pressed",x.dataset.w===w)); $id("gkT").innerHTML=`<h3>${esc(w)}</h3><p>${esc(GLOSS[w])}</p>`; };
  el.querySelector(".gk").onclick=e=>{ const x=e.target.closest(".gw"); if(x) zeig(x.dataset.w); };
  const ks=Object.keys(GLOSS).sort((a,c)=>a.localeCompare(c,"de")), mal=()=>{ const q=norm($id("gQ").value); $id("gList").innerHTML=ks.filter(k=>!q||norm(k+" "+GLOSS[k]).includes(q)).map((k,_,A)=>amHandy()?`<details${A.length<3?" open":""}><summary>${esc(k)}</summary><p>${esc(GLOSS[k])}</p></details>`:`<div><dt>${esc(k)}</dt><dd>${esc(GLOSS[k])}</dd></div>`).join("")||"<p>Kein Begriff gefunden.</p>"; };
  if(amHandy()) $id("gList").outerHTML='<div class="gloss" id="gList"></div>';
  const g0=hashTeil(); $id("gQ").oninput=mal; if(GLOSS[g0]) $id("gQ").value=g0; mal(); zeig(GLOSS[g0]?g0:"Fehlbetrag"); if(GLOSS[g0]&&!el.querySelector(`.gw[data-w="${CSS.escape(g0)}"]`)) spaeter(()=>$id("gQ").scrollIntoView({block:"start"}));
}

/* ============ Daten und Methode, Impressum ============ */
function wQuellen(el){ seite(el,"quellen",{h:"Daten und Methode",p:`Woher die Zahlen kommen und wie sie geprüft wurden. Alle Angaben „je Einwohner“ rechnen mit ${nf0.format(D.einwohner["2025"])} Einwohnern (2025).`,hell:`<div id="alt" class="alt"></div>`}); altTeil("alt",vQuellen); }
function wImpressum(el){ seite(el,"impressum",{h:"Impressum",p:"Angaben zum Anbieter dieser Seite und Hinweise zum Datenschutz.",hell:`<div id="alt" class="alt"></div>`}); altTeil("alt",vImpressum); }

/* ============ Die 1-€-Idee ============ */
/* HH_START.euro: je Ort [Einwohner Ende 2021, Erwachsene ab 18, geschätzt?], Reihenfolge wie HH_START.orte (umbau.py) */
/* Beispiele: [Name, Preis, Preisangabe, Hinweis, Mithilfe, Quelle, Adresse]. Preise nur aus Berichten anderer Orte. */
const EUROBSP=[
  ["Eine neue Sitzbank",380,"380 €","","Aufstellen, streichen und sauber halten","Volksstimme, 2020","https://www.volksstimme.de/lokal/wolmirstedt/eine-bank-fur-unser-dorf-1075404"],
  ["6.000 Frühblüher am Ortseingang",650,"650 €","","Gemeinsam pflanzen, in Hassendorf waren sie zu elft","Gemeinde Hassendorf, 2025","https://www.gemeinde-hassendorf.de/hassendorf-blueht-auf-6-000-fruehblueher-fuer-mehr-farbe-und-artenvielfalt/"],
  ["Eine Mitfahrbank",1000,"gut 1.000 €","Wer dort sitzt, möchte mitgenommen werden","Im Dorf bekannt machen und Leute mitnehmen","Leitfaden Mitfahrbank, 2022","https://bewirk.sh/wp-content/uploads/2022/05/bewirk_Checkliste_Mitfahrbank_2022-05-11.pdf"],
  ["Ein Bücherschrank",3500,"rund 3.500 €","Schätzung für ein robustes, fest verankertes Modell","Regelmäßig nachsehen und aussortieren","AltkreisBlitz, 2026","https://www.altkreisblitz.de/2026/05/07/erste-sitzung-mit-kette-ortsrat-otze-plant-buecherschrank-und-fordert-tempo-beim-schulneubau/"],
  ["Ein Defibrillator für alle",4000,"etwa 4.000 €","Dazu kommen etwa 150 € im Jahr","Das Gerät prüfen und einen Erste-Hilfe-Kurs machen","N-Land, 2024","https://n-land.de/lokales/in-huettenbach-haengt-simmelsdorfs-erster-defibrillator"],
  ["Ein Spielturm für Kinder",8000,"8.000 €","","Beim Aufbau helfen","Waldeckische Landeszeitung, 2020","https://www.wlz-online.de/waldeck/voehl/neuer-spielturm-dorfitter-dorfgemeinschaftshaus-13811277.html"]];
/* Wünsche aus den Bürger-Workshops der Stadt 2022, in eigenen Worten */
const EUROWUNSCH={"Kalkar":"Bänke am Kriegerdenkmal","Iversheim":"Bänke mit Lehnen für Ältere und einen Begegnungsplatz am Bloch","Schönau":"einen Treffpunkt für die Jugend mit Tischen und Bänken","Vollmert":"eine neue, schöne Bank","Langscheid":"Liegebänke und einen Picknicktisch","Kirspenich":"einen Treffpunkt für Jung und Alt","Arloff":"Bänke und einen Picknickplatz an der Hubertuskapelle","Nöthen":"Blühstreifen für Insekten und Vögel","Bergrath":"Blühstreifen an Wegen und Äckern","Eicherscheid":"einen Dorftreffpunkt im alten Feuerwehrhaus","Hohn":"einen Dorftreffpunkt mit Bänken unter Bäumen","Kolvenbach":"einen Dorftreffpunkt mit Bänken unter Bäumen","Witscheiderhof":"einen Treffpunkt für Jung und Alt und für Feste","Eschweiler":"eine Bank am Kanderweg","Rupperath":"Bänke, Spieltische und mehr Grün in der Dorfmitte","Nitterscheid":"kurze Rundwege um die Dörfer","Hilterscheid":"Mitfahrbänke","Houverath":"einen Treffpunkt für Ältere und Jugendliche und neue Spielgeräte","Effelsberg":"eine Sitzbank an der Lierser Mühle","Lethert":"eine Sitzbank am Sportplatz","Bad Münstereifel":"modernere Spielplätze und einen Treffpunkt auf dem Kirchplatz","Rodert":"mehr Spielgeräte für kleinere und größere Kinder"};
function wEuro(el){
  const O=HH_START.orte.map((o,i)=>({i,n:o[0],e:HH_START.euro[i][1],g:HH_START.euro[i][2]})).sort((a,b)=>b.e-a.e), MO=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
  const abc=[...O].sort((a,b)=>a.n.localeCompare(b.n,"de")), eu=v=>nf0.format(Math.round(v))+"\u00a0€", ca=()=>ort.g?"rund ":"";
  const M=HH_START.mass; let ort=O.find(o=>o.n===hashTeil())||abc[0], bei=1, mit=100, ziel=5000, alle=false, t=1, raf=0;
  const monat=()=>Math.round(ort.e*mit/100)*bei;
  seite(el,"euroidee",{h:"Die 1-€-Idee",p:"Was kann ein Dorf selbst auf die Beine stellen, wenn alle ein wenig mitmachen? Hier geht es nicht um den Haushalt der Stadt, sondern um Ihr Engagement vor Ort: Jeder Erwachsene gibt einen Euro im Monat in die gemeinsame Kasse des Dorfvereins. Kinder und Jugendliche unter 18 zahlen nichts.",
    buehne:`<div class="eu"><div class="eu-w"><label class="eu-ort"><span>Tippen Sie einen Ort auf der Karte an oder wählen Sie ihn hier aus.</span><select id="euO" aria-label="Ort">${abc.map(o=>`<option>${esc(o.n)}</option>`).join("")}</select></label></div>
      <div class="eu-k" id="euK"><svg id="euV" viewBox="-20 -20 ${M[0]+40} ${M[1]+40}" role="img" aria-label="Karte der Orte aus Gebäudepunkten. Die Auswahl geht auch über die Liste."><path class="g" d="M${HH_START.grenze.map(q=>q.join(" ")).join("L")}Z"/>${HH_START.orte.map((o,i)=>`<path class="o" data-i="${i}" d="${o[1].split(" ").map(q=>"M"+q.replace(","," ")+"h.1").join("")}"/>`).join("")}<text id="euN"></text></svg><div class="eu-tip" id="euQ" hidden></div></div>
      <div class="eu-l"><div class="eu-zahl"><b id="euZ"></b><span id="euT"></span></div><p id="euS" class="sr" aria-live="polite"></p>
      <label class="eu-r"><span>Beitrag im Monat</span><output id="euBo"></output><input type="range" id="euB" min="0.5" max="5" step="0.5" value="1"></label>
      <label class="eu-r"><span>So viele machen mit</span><output id="euMo"></output><input type="range" id="euM" min="5" max="100" step="5" value="100"></label></div></div>
      <div class="eu-b"><h3 id="euJ"></h3><canvas id="euC" role="img"></canvas><div class="eu-f"><p id="euP"></p><button type="button" class="spiel" id="euA">Jahr abspielen</button></div></div>`,
    mitte:`<section class="bonteil"><div class="innen eu-bsp"><div class="eu-bk"><h3 id="euBt"></h3><p id="euWu"></p></div><ol id="euX"></ol>
      <div class="eu-ziel"><label for="euG">Eigene Idee? Sie kostet</label><div class="eu-e"><input id="euG" type="number" min="1" max="10000000" step="100" inputmode="numeric" value="5000"><span>€</span></div><p aria-live="polite"><b id="euD"></b> <span id="euDt"></span></p></div>
      <p class="eu-klein">Die Preise stammen aus Berichten über andere Orte und dienen nur zur Orientierung. Heute oder hier kann es mehr kosten. Was auf öffentlichem Grund stehen soll, muss vorher mit der Stadt abgesprochen werden.</p></div></section>`,
    hell:`<div class="zwei"><div><h3 class="abschnitt" style="margin:0 0 8px">Geld ist nur der Anfang</h3><p class="eu-p" id="euH"></p><ul class="punkte"><li><h4>Gemeinsam aufräumen</h4><p>Müll sammeln, Wege freischneiden, die Bushaltestelle säubern.</p></li><li><h4>Füreinander da sein</h4><p>Für Nachbarn einkaufen, jemanden zum Arzt fahren, neue Nachbarn begrüßen.</p></li><li><h4>Zusammenkommen</h4><p>Ein Kaffeenachmittag, ein Spieleabend oder ein Dorffest.</p></li><li><h4>Etwas dauerhaft übernehmen</h4><p>Eine Patenschaft für ein Beet, eine Bank oder den Spielplatz.</p></li></ul></div>
      <div><h3 class="abschnitt" style="margin:0 0 8px">Das gibt es hier schon</h3><p class="eu-p">Zwei Beispiele aus dem Stadtgebiet, bei denen Menschen vor Ort Geld gesammelt oder etwas ermöglicht haben.</p><ul class="punkte"><li><h4>Vier neue Defibrillatoren, 2024</h4><p>Sie hängen seit September 2024 in Kalkar, Gilsdorf, Rodert und Maulbach. Vereine, Kirche und Stadt haben sie zusammen ermöglicht. <a href="https://www.bad-muenstereifel.de/leben-in-bad-muenstereifel/neuigkeiten/details/news/netz-der-defibrillatoren-waechst" target="_blank" rel="noopener">Bericht der Stadt</a></p></li><li><h4>Ein Karussell für den Spielplatz in Houverath, 2020</h4><p>Das Geld kam aus Spenden von Vereinen, Geschäftsleuten und Privatleuten. Der Bauhof der Stadt hat es aufgestellt. <a href="https://www.rheinische-anzeigenblaetter.de/bad-muenstereifel/c-nachrichten/nicht-nur-dem-thuerne-verein-und-den-ehemaligen-hochthuermer-funken-wurde-gerne-gedankt_a8140" target="_blank" rel="noopener">Bericht der Rheinischen Anzeigenblätter</a></p></li></ul></div></div>
      <div><h3 class="abschnitt" style="margin:0 0 8px">Was käme in den anderen Orten zusammen?</h3><p id="euLt" class="eu-p"></p><ol class="eu-li" id="euL"></ol><button type="button" class="mehrdetail" id="euW" style="margin-top:16px"></button></div>
      <div class="zwei"><div><h3>Was Sie dabei bedenken sollten</h3><ul class="punkte"><li><h4>Kleiner Beitrag, planbare Summe</h4><p>Ein Euro im Monat sind 12 € im Jahr für jeden. Der Verein könnte jedes Jahr mit einer ähnlichen Summe rechnen und müsste nicht auf einzelne Spenden warten.</p></li><li><h4>Die volle Summe ist eine Obergrenze</h4><p>Der Beitrag wäre freiwillig, und nicht alle werden mitmachen. Mit dem Regler oben sehen Sie, was bei weniger Beteiligung übrig bleibt.</p></li><li><h4>Kleine Orte sammeln wenig</h4><p>Der Betrag hängt nur von der Zahl der Erwachsenen ab. Kleine Orte müssten länger sparen oder sich zusammentun.</p></li><li><h4>Sammeln macht Arbeit</h4><p>Jemand muss Beiträge einziehen, das Geld verwalten und offenlegen, wofür es ausgegeben wird.</p></li></ul></div>
      <div><h3>So ist gerechnet</h3><ul class="punkte"><li><h4>Die Formel</h4><p>Erwachsene mal Beitrag mal 12 Monate. Kosten für Konto und Verwaltung sind nicht abgezogen.</p></li><li><h4>Erwachsene je Ort</h4><p>Einwohner am 31.12.2021 minus Kinder am 01.01.2022. Neuere Zahlen zu Kindern je Ort liegen nicht offen vor. Heute kann die Zahl etwas anders sein.</p></li><li><h4>Orte unter 50 Einwohnern</h4><p>${O.filter(o=>o.g).map(o=>esc(o.n)).sort().join(", ").replace(/, ([^,]*)$/," und $1")}: Hier ist der Anteil der Erwachsenen geschätzt, nach dem Durchschnitt der Stadt von 85 Prozent.</p></li><li><h4>Nur ein Rechenbeispiel</h4><p>Die Seite wirbt für keinen Verein. Welche Dorfvereine es gibt, steht in der <a href="https://www.bad-muenstereifel.de/leben-in-bad-muenstereifel/leben-wohnen/vereine/dorfgemeinschaften" target="_blank" rel="noopener">Liste der Stadt</a>. Nicht jeder Ort ist dort aufgeführt.</p></li><li><h4>Quellen</h4><p><a href="https://offenedaten.kdvz.nrw/group/bad-m%C3%BCnstereifel" target="_blank" rel="noopener">Offene Daten kdvz Rhein-Erft-Rur</a>, Melderegister der Stadt, CC BY 4.0, eigene Auswertung. Wünsche: <a href="https://www.bad-muenstereifel.de/fileadmin/user_upload/Wirtschaft/Buerger_Workshops_BAM_Doku.pdf" target="_blank" rel="noopener">Bürger-Workshops der Stadt, 2022</a>.</p></li></ul></div></div>`});
  faltPunkte(el,"eu");
  const cv=$id("euC"), x=cv.getContext("2d");
  /* Jeder Punkt ist ein fester Betrag. Zwölf Säulen, eine je Monat; matte Punkte stehen für alle, die nicht mitmachen. */
  function malen(){
    const W=cv.clientWidth, schmal=innerWidth<900, d=Math.min(devicePixelRatio||1,2); if(!W) return; if(!schmal) cv.style.height=""; let H=schmal?330:cv.clientHeight;
    const fuss=26, kopf=26, bw=W/12, luft=Math.max(3,bw*.16), voll=ort.e*bei, je=[1,2,5,10,20,50,100].find(u=>voll/u<=(W<480?220:460)), n=Math.max(1,Math.round(voll/je)), an=Math.round(monat()/je), hoch=H-fuss-kopf;
    let p=Math.min(18,bw-luft),sp; for(;;p-=.1){ sp=Math.max(1,Math.floor((bw-luft)/p)); if(Math.ceil(n/sp)*p<=hoch||p<1.3) break; }
    if(schmal){ H=Math.max(110,Math.ceil(Math.ceil(n/sp)*p)+fuss+kopf); cv.style.height=H+"px"; }
    if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); }
    x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,W,H);
    const g=p*.76, boden=H-fuss, lauf=t*12;
    x.textAlign="center"; x.font="500 13px 'Public Sans',sans-serif";
    for(let m=0;m<12;m++){ const x0=m*bw+(bw-sp*p)/2, fertig=Math.max(0,Math.min(1,lauf-m)), bis=Math.round(n*fertig);
      for(const [a,b,c] of [[0,Math.min(an,bis),"#ffd98a"],[an,n,"#2f6166"]]){ x.fillStyle=c; x.beginPath(); for(let k=a;k<b;k++){ const px=x0+(k%sp)*p+(p-g)/2, py=boden-(Math.floor(k/sp)+1)*p+(p-g)/2; if(g>5){ x.moveTo(px+g,py+g/2); x.arc(px+g/2,py+g/2,g/2,0,7); } else x.rect(px,py,g,g); } x.fill(); }
      x.fillStyle="#bfd6d3"; if(W>=560||m%3===2||m===0) x.fillText(MO[m],m*bw+bw/2,H-7);
      if(m%3===2&&fertig===1){ const top=boden-Math.ceil(n/sp)*p-9; x.fillStyle="#f3f7f5"; x.font="700 14px 'Archivo','Public Sans',sans-serif"; const tx=eu(monat()*(m+1)); x.textAlign=m===11?"right":"center"; x.fillText(tx,m===11?W-2:m*bw+bw/2,top); x.textAlign="center"; x.font="500 13px 'Public Sans',sans-serif"; } }
    $id("euP").textContent=`Jeder Punkt steht für ${nf0.format(je)+" €"}.`+(mit<100?" Matte Punkte fehlen, weil nicht alle mitmachen.":"")+" Über den Säulen steht die Summe bis dahin.";
    $id("euZ").textContent=ca()+eu(monat()*12*t);
  }
  const spielen=()=>{ cancelAnimationFrame(raf); if(sanft()==="auto"){ t=1; return malen(); } const a=performance.now(); const f=j=>{ if(!cv.isConnected) return; t=Math.max(0,Math.min(1,(j-a)/2600)); malen(); if(t<1) raf=requestAnimationFrame(f); }; t=0; raf=requestAnimationFrame(f); };
  const ein=(k,a,b)=>k+" "+(k===1?a:b), dauer=z=>{ const m=monat(), n=m?Math.ceil(z/m-1e-9):0, j=Math.floor(n/12), r=n%12; return n<=12?ein(n,"Monat","Monate"):n>1200?"mehr als 100 Jahre":ein(j,"Jahr","Jahre")+(r?" und "+ein(r,"Monat","Monate"):""); };
  const zielZeigen=()=>{ const ok=ziel>0&&monat()>0; $id("euD").textContent=ok?dauer(ziel):"Bitte einen Betrag eingeben."; $id("euDt").textContent=ok?`müsste ${ort.n} dafür sammeln.`:""; };
  const beispiele=()=>{ $id("euBt").textContent=`Was ${ort.n} damit machen könnte`; const w=EUROWUNSCH[ort.n];
    $id("euWu").textContent=(w?`In den Bürger-Workshops der Stadt wünschten sich 2022 Menschen für ${ort.n} ${w}. Ob das inzwischen umgesetzt ist, ist nicht geprüft. `:"")+`Hier sind sechs Beispiele aus anderen Orten. Die Zeit zeigt, wie lange ${ort.n} dafür sammeln müsste.`;
    $id("euX").innerHTML=EUROBSP.map(b=>`<li><h4>${b[0]}</h4><b>${dauer(b[1])}</b><p><span>Kosten: ${b[2]}${b[3]?". "+b[3]:""}.</span> <a href="${b[6]}" target="_blank" rel="noopener">${b[5]}</a></p><p class="hand"><span>Mithelfen:</span> ${b[4]}.</p></li>`).join("");
    $id("euH").textContent=`Ein Dorf lebt davon, dass Menschen mit anpacken. ${ort.g?"Rund ":""}${nf0.format(ort.e)} Erwachsene leben in ${ort.n}. Hilft jeder nur eine Stunde im Jahr, sind das ${ca()}${nf0.format(ort.e)} Stunden. Dafür braucht es kein Geld:`; };
  /* Karte: gleiche Punkte wie auf „Stadt und Dörfer“ */
  const kv=$id("euV"), PT=HH_START.orte.flatMap((o,i)=>o[1].split(" ").map(q=>[...q.split(",").map(Number),i])), tip=$id("euQ"); let hov=null;
  const treffer=e=>{ const q=kv.getBoundingClientRect(), k=(M[0]+40)/q.width, a=(e.clientX-q.left)*k-20, b=(e.clientY-q.top)*k-20; let f=null, m=130**2; for(const p of PT){ const d=(p[0]-a)**2+(p[1]-b)**2; if(d<m){ m=d; f=p[2]; } } return f; };
  const heb=i=>{ if(i===hov) return; hov=i; kv.querySelectorAll(".o").forEach(p=>p.classList.toggle("hov",+p.dataset.i===i)); };
  const karte=()=>{ kv.querySelectorAll(".o").forEach(p=>p.classList.toggle("on",+p.dataset.i===ort.i)); const k=(M[0]+40)/(kv.clientWidth||500), o=HH_START.orte[ort.i], q=$id("euN"), ys=o[1].split(" ").map(s=>+s.split(",")[1]), re=o[2]>M[0]*.7, li=o[2]<M[0]*.3;
    q.textContent=ort.n; q.style.fontSize=17*k+"px"; q.style.strokeWidth=5*k; q.setAttribute("x",o[2]); q.setAttribute("y",Math.max(24*k,Math.min(...ys)-14*k)); q.setAttribute("text-anchor",re?"end":li?"start":"middle"); };
  kv.onpointermove=e=>{ if(e.pointerType!=="mouse") return; const i=treffer(e), o=O.find(v=>v.i===i), q=$id("euK").getBoundingClientRect(); heb(i); tip.hidden=!o; if(o){ tip.innerHTML=`<b>${esc(o.n)}</b><br>${o.g?"rund ":""}${eu(Math.round(o.e*mit/100)*bei*12)} im Jahr`; tip.style.left=Math.max(0,Math.min(q.width-tip.offsetWidth,e.clientX-q.left+14))+"px"; tip.style.top=Math.max(0,e.clientY-q.top-tip.offsetHeight-12)+"px"; } };
  kv.onpointerleave=()=>{ heb(null); tip.hidden=true; }; kv.onclick=e=>{ const i=treffer(e); if(i!=null) nimm(HH_START.orte[i][0]); };
  const liste=()=>{ const f=bei*mit/100*12, S=alle?O:O.slice(0,10); if(!S.includes(ort)) S.push(ort); const mx=O[0].e;
    $id("euLt").textContent=`Bei ${euro2(bei)} im Monat und ${mit} Prozent Beteiligung wären es in allen ${O.length} Orten zusammen rund ${eu(Math.round(O.reduce((s,o)=>s+Math.round(o.e*mit/100)*bei*12,0)/100)*100)} im Jahr.`;
    $id("euL").innerHTML=S.map(o=>`<li><button type="button" data-n="${esc(o.n)}" aria-pressed="${o===ort}"><span>${esc(o.n)}<small>${o.g?"rund ":""}${nf0.format(o.e)} Erwachsene</small></span><i style="width:${Math.max(.4,o.e/mx*100)}%"></i><b>${eu(Math.round(o.e*mit/100)*bei*12)}</b></button></li>`).join(""); $id("euW").textContent=alle?"Weniger Orte zeigen":`Alle ${O.length} Orte zeigen`; };
  const euro2=v=>v%1?nf2e.format(v)+"\u00a0€":v+"\u00a0€", nf2e=new Intl.NumberFormat("de-DE",{minimumFractionDigits:2});
  const alles=film=>{ $id("euO").value=ort.n; $id("euBo").textContent=euro2(bei); $id("euMo").textContent=mit+" %"; $id("euB").setAttribute("aria-valuetext",euro2(bei)); $id("euM").setAttribute("aria-valuetext",mit+" Prozent");
    const k=Math.round(ort.e*mit/100); $id("euT").textContent=`im Jahr für ${ort.n}, wenn ${mit===100?(ort.g?`alle Erwachsenen (rund ${ort.e})`:`alle ${nf0.format(ort.e)} Erwachsenen`):`${nf0.format(k)} von ${ca()}${nf0.format(ort.e)} Erwachsenen`} ${euro2(bei)} im Monat geben`;
    const satz=`${ort.n}: ${ca()}${eu(monat()*12)} im Jahr, ${eu(monat())} im Monat.`; $id("euS").textContent=satz; cv.setAttribute("aria-label","Zwölf Säulen aus Punkten, eine je Monat. "+satz);
    $id("euJ").textContent=`So füllt sich die Dorfkasse in ${ort.n}`; karte(); beispiele(); zielZeigen(); liste(); if(film) spielen(); else { cancelAnimationFrame(raf); t=1; malen(); } };
  const nimm=n=>{ ort=O.find(o=>o.n===n); hashSetzen("euroidee",n); alles(true); };
  $id("euO").onchange=e=>nimm(e.target.value); $id("euB").oninput=e=>{ bei=+e.target.value; alles(); }; $id("euM").oninput=e=>{ mit=+e.target.value; alles(); };
  $id("euG").oninput=e=>{ ziel=+e.target.value; zielZeigen(); }; $id("euA").onclick=spielen; $id("euW").onclick=()=>{ alle=!alle; liste(); };
  $id("euL").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; nimm(b.dataset.n); $id("euL").querySelector("[aria-pressed=true]")?.focus({preventScroll:true}); };
  const ro=new ResizeObserver(()=>{ if(!cv.isConnected) return ro.disconnect(); malen(); karte(); }); ro.observe(cv); alles(true); document.fonts?.ready.then(()=>cv.isConnected&&t===1&&malen());
}
/* Handy (bis 860 px Breite): Suche im Kopf, Menü als Blatt, Tabellen als Karten, lange Texte zum Aufklappen.
   handy(v,el) läuft nach jedem Seitenaufbau (Aufruf im Router von index.html). Am Computer ändert sich nichts. */
const amHandy=()=>matchMedia("screen and (max-width:860px)").matches;

/* ============ Suche im Kopf ============ */
function suchBlatt(auf){
  const b=$id("suchBlatt"), k=$id("suchBtn"); if(!b) return; if(auf==null) auf=b.hidden;
  if(auf){ openMenu(false); if(!b.dataset.an){ b.dataset.an=1; sucheEin($id("sucheHandy"),true); } }
  b.hidden=!auf; k.setAttribute("aria-expanded",auf); k.setAttribute("aria-label",auf?"Suche schließen":"Suchen"); document.documentElement.classList.toggle("blatt",auf||!!document.querySelector(".nav.open"));
  if(auf) b.querySelector("input").focus();
}
document.addEventListener("keydown",e=>{ const b=$id("suchBlatt"); if(e.key==="Escape"&&b&&!b.hidden&&!b.querySelector("[role=listbox]:not([hidden])")){ suchBlatt(false); $id("suchBtn").focus(); } });
document.addEventListener("click",e=>{ if(e.target.closest("#suchBlatt a")) suchBlatt(false); });

/* ============ Tabellen als Karten ============
   Jede Zeile wird ein Block: oben der Name, darunter die Werte mit ihrer Spaltenüberschrift. Sortierbare Spalten
   bekommen ein Auswahlfeld, lange Tabellen zeigen zuerst 8 Zeilen. */
const KT_ZEILEN=8;
function karten(w){
  const t=w.querySelector("table"); if(!t||!t.tHead||!t.tBodies.length||t.tBodies[0].dataset.kt) return;
  const kopf=[...t.tHead.rows].at(-1); if(kopf.cells.length<4&&!(w.clientWidth&&t.scrollWidth>w.clientWidth+1)) return;
  t.tBodies[0].dataset.kt=1; w.classList.add("kt");
  const L=[...kopf.cells].map(c=>c.innerHTML.replace(/<br[^>]*>/g," ").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim());
  const erste=[...kopf.cells].findIndex(c=>getComputedStyle(c).display!=="none");
  for(const b of t.tBodies) for(const r of b.rows){ if(r.cells.length===1&&r.cells[0].colSpan>1){ r.classList.add("kt-voll"); continue; }
    let i=0; for(const c of r.cells){ c.dataset.l=L[i]||""; const wort=c.classList.contains("l"); c.classList.toggle("kt-name",i===erste||(wort&&/^(Maßnahme|Posten|Konto|Kennzahl)$/.test(L[i]))); c.classList.toggle("kt-wort",wort&&!c.classList.contains("kt-name")); if(!c.textContent.trim()) c.classList.add("kt-leer"); i+=c.colSpan; } }
  /* Zehn Jahre mit kurzen Zahlen passen in zwei Reihen zu fünf Werten */
  const Q=[...t.tBodies[0].querySelectorAll("td:not(.l)")]; w.classList.toggle("kt-eng",L.length>=9&&Q.every(c=>c.textContent.trim().length<=7)&&/^\d{4}/.test(L.at(-1)));
  /* Sortieren */
  w.previousElementSibling?.classList.contains("kt-sort")&&w.previousElementSibling.remove();
  const S=[...kopf.cells].filter(c=>c.dataset.s!=null&&typeof c.onclick==="function");
  if(S.length){ const l=document.createElement("label"), s=document.createElement("select"); l.className="kt-sort"; l.append("Sortieren nach",s);
    const an=S.find(c=>/ending/.test(c.getAttribute("aria-sort")||"")); s.innerHTML=(an?"":"<option value=''>wie im Haushaltsplan</option>")+S.map((c,i)=>`<option value="${i}"${c===an?" selected":""}>${esc(L[c.cellIndex])}</option>`).join(""); s.onchange=()=>{ if(s.value!=="") S[+s.value].onclick(); }; w.before(l); }
  /* Kürzen */
  w.nextElementSibling?.classList.contains("kt-mehr")&&w.nextElementSibling.remove();
  const Z=[...t.tBodies].flatMap(b=>[...b.rows]).filter(r=>!r.classList.contains("kt-voll")); let n=KT_ZEILEN;
  if(Z.length>n+3){ const b=document.createElement("button"); b.type="button"; b.className="kt-mehr";
    const setz=()=>{ Z.forEach((r,i)=>r.classList.toggle("kt-zu",i>=n&&!r.classList.contains("sel"))); const o=Z.length-n; b.hidden=o<=0; b.textContent=`${Math.min(24,o)} weitere zeigen (noch ${nf0.format(o)})`; }; b.onclick=()=>{ n+=24; setz(); }; setz(); w.after(b); }
}
let ktRaf=0; const ktWacht=new MutationObserver(()=>{ if(!ktRaf) ktRaf=requestAnimationFrame(()=>{ ktRaf=0; if(amHandy()) document.querySelectorAll("#view .tbl-wrap").forEach(karten); }); });

/* ============ Aufklappen je Seite ============ */
const alsFalt=(id,h,offen)=>{ if(!h||h.closest(".falt-k")) return; const T=[]; for(let n=h.nextElementSibling;n&&!/^H[23]$/.test(n.tagName);n=n.nextElementSibling) T.push(n); falten(id,h,T,offen); };
const HANDY={
  start(el){ const k=el.querySelector(".f-kreis ul"); if(k) falten("h-kreis","Alle elf Kommunen zeigen",[k]);
    el.querySelectorAll(".jahre span").forEach(s=>s.textContent="’"+s.textContent.slice(2)); },
  cockpit(el){ faltPunkte(el,"h-ck"); },
  ruecklage(el){ el.querySelectorAll(".zwei h3").forEach((h,i)=>alsFalt("h-rk"+i,h)); },
  hsk(el){ [...el.querySelectorAll(".hellteil .panel:not([hidden])")].forEach((p,n)=>faltPanel("h-hs"+n,p,!!hashTeil()&&n===0)); },
  quellen(el){ el.querySelectorAll(".hellteil h3").forEach((h,i)=>alsFalt("h-qu"+i,h,i===0)); }
};
function handy(v,el){
  suchBlatt(false); document.documentElement.classList.remove("blatt");
  $id("seitenname").textContent=v==="start"?"":NAVT[v]; document.body.classList.toggle("titelweg",false);
  const m=$id("moreBtn"); if(m) m.classList.toggle("hier",!document.querySelector("#bottombar [aria-current]"));
  ktWacht.disconnect(); if(!amHandy()) return;
  if(HANDY[v]) HANDY[v](el);
  el.querySelectorAll(".tbl-wrap").forEach(karten); ktWacht.observe(el,{childList:true,subtree:true});
}

/* ============ „Zurück“ führt an die alte Stelle ============
   Jeder Eintrag im Verlauf bekommt einen Schlüssel, zu dem die letzte Scrollhöhe gemerkt wird (nur in diesem Tab). */
let ZIEL=null, ortKey="", zielRaf=0; const POS=(()=>{ try{ return JSON.parse(sessionStorage.getItem("hm-pos"))||{}; }catch(e){ return {}; } })();
const zustand=history.replaceState.bind(history); history.replaceState=(s,t,u)=>zustand({...s,k:ortKey},t,u);
const posSichern=()=>{ try{ sessionStorage.setItem("hm-pos",JSON.stringify(Object.fromEntries(Object.entries(POS).slice(-60)))); }catch(e){} };
function ortWechsel(){
  const k=history.state&&history.state.k; ZIEL=null;
  if(k){ ortKey=k; if(POS[k]>0) ZIEL=POS[k]; } else { ortKey="o"+Date.now().toString(36)+Math.random().toString(36).slice(2,6); zustand({k:ortKey},""); }
  posSichern(); nav();
}
function stelle(){
  cancelAnimationFrame(zielRaf); if(ZIEL==null) return scrollTo(0,0);
  const t0=performance.now(); let h=0, ruhe=t0;
  const lauf=t=>{ if(ZIEL==null) return; const H=document.documentElement.scrollHeight; if(H!==h){ h=H; ruhe=t; }
    scrollTo({top:ZIEL,behavior:"instant"}); if(t-t0>4000||(t-ruhe>700&&Math.abs(scrollY-ZIEL)<2)){ ZIEL=null; POS[ortKey]=scrollY; return; } zielRaf=requestAnimationFrame(lauf); };
  lauf(t0);
}
for(const e of ["wheel","touchstart","pointerdown","keydown"]) addEventListener(e,()=>{ ZIEL=null; },{passive:true,capture:true});
addEventListener("scroll",()=>{ if(ZIEL==null&&ortKey) POS[ortKey]=scrollY; document.body.classList.toggle("titelweg",scrollY>110); },{passive:true});
addEventListener("pagehide",posSichern);
if("scrollRestoration" in history) history.scrollRestoration="manual";

/* ============ Menü am PC: der Knopf im Kopf öffnet und schließt ============ */
function menueKnopf(o){ document.documentElement.classList.toggle("menue",o&&innerWidth>860); const b=$id("alleSeiten"); if(b){ b.setAttribute("aria-expanded",o); b.lastChild.textContent=o?"Schließen":"Menü"; } }
