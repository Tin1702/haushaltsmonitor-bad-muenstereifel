/* Startseite: Jedes Gebäude der Stadt ist ein Licht. Beim Scrollen ordnen sich dieselben 7.358 Lichter zum Haushalt.
   Daten: data-start.js (Gebäude aus data-stadt.js, Beträge 2027 aus data-geldfluss.js, erzeugt von umbau.py). */
"use strict";
const STARTPUNKTE=(()=>{ let P=null; return ()=>P||(P=HH_START.orte.flatMap((o,i)=>o[1].split(" ").map(p=>{ const a=p.split(","); return {x:+a[0],y:+a[1],o:i}; }))); })();
const LICHT={lampe:"#ffd98a",ruhig:"#86b9b5",matt:"#4b7f80",fehlt:"#ff9a76",linie:"#2f6166",text:"#f3f7f5",text2:"#b9d2cf"};

/* Bühne: zeichnet die Lichter und führt sie von einem Bild ins nächste */
function lichtBuehne(box,cv,beiOrt){
  const P=STARTPUNKTE(), N=P.length, S=HH_START, x=cv.getContext("2d"), ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const X=new Float32Array(N),Y=new Float32Array(N),G=new Float32Array(N),C=new Uint8Array(N);   /* aktueller Stand */
  let A=null,B=null,t0=0,dauer=1500,W=0,H=0,bild=0,raf=0,an=ruhig?1:0,anfang=performance.now(),hover=-1,aus=false;
  const FARBE=[LICHT.lampe,"#ffe9bd","#f4bd62",LICHT.ruhig,LICHT.matt,LICHT.fehlt];
  const mitte=P.reduce((m,p)=>S.orte[p.o][0]==="Bad Münstereifel"?[m[0]+p.x,m[1]+p.y,m[2]+1]:m,[0,0,0]), mx=mitte[0]/mitte[2],my=mitte[1]/mitte[2];
  const fern=P.map(p=>Math.hypot(p.x-mx,p.y-my)), weit=Math.max(...fern);
  /* Reihenfolge von Nord nach Süd: so legen die Lichter kurze Wege zurück */
  const folge=[...P.keys()].sort((a,b)=>P[a].y-P[b].y||P[a].x-P[b].x);
  const breit=()=>W>=900;
  const feld=()=>breit()?{x:W*.46,y:Math.max(84,H*.1),w:Math.min(W*.5,780),h:H-Math.max(84,H*.1)-H*.07}:{x:18,y:12,w:W-36,h:H-24};
  /* Bild 0: Karte */
  function karte(){ const f=feld(), k=Math.min(f.w/S.mass[0],f.h/S.mass[1]), ox=f.x+(f.w-S.mass[0]*k)/2, oy=f.y+(f.h-S.mass[1]*k)/2, g=Math.max(1.5,Math.min(3.1,k*6));
    return {k,ox,oy,lay:P.map((p,i)=>[ox+p.x*k,oy+p.y*k,g,i%7===0?1:i%5===0?2:0])}; }
  /* Bild 1 und 2: je Posten eine Zeile mit so vielen Lichtern, wie sein Betrag wert ist */
  function zeilen(L){
    const f=feld(), sum=L.reduce((s,l)=>s+l.v,0), lw=breit()?Math.min(210,f.w*.33):Math.min(140,f.w*.38), zw=breit()?58:40, dw=f.w-lw-zw-12, luft=breit()?7:3, minh=breit()?17:13;
    let n=L.map(l=>Math.floor(l.v/sum*N)), rest=N-n.reduce((a,b)=>a+b,0);
    L.map((l,i)=>[l.v/sum*N-n[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,rest).forEach(r=>n[r[1]]++);
    let p=9,hoch,sp; do{ p-=.1; sp=Math.floor(dw/p); hoch=n.reduce((s,c)=>s+Math.max(minh,Math.ceil(c/sp)*p)+luft,0); }while(hoch>f.h&&p>1.4);
    const lay=new Array(N), T=[]; let y=f.y+(f.h-hoch)/2, q=0; const g=p*.72;
    L.forEach((l,i)=>{ const z=Math.ceil(n[i]/sp), h=Math.max(minh,z*p), oben=y+(h-z*p)/2;
      for(let j=0;j<n[i];j++) lay[folge[q++]]=[f.x+lw+12+(j%sp)*p+p/2,oben+Math.floor(j/sp)*p+p/2,g,l.c];
      T.push({t:l.n,x:f.x+lw,y:Math.min(y+h/2,y+Math.max(minh,h)/2),r:1,s:l.stark}); T.push({t:l.w,x:f.x+f.w,y:y+h/2,r:1,s:l.stark}); y+=h+luft; });
    return {lay,T}; }
  /* Bild 3: Rücklage je Jahr als Lichtsäulen */
  function saeulen(){
    const f=feld(), J=Object.keys(RUECKLAGE).map(Number), sum=J.reduce((s,j)=>s+RUECKLAGE[j],0), je=sum/N, bw=f.w/J.length, fuss=26, kopf=26;
    let n=J.map(j=>Math.round(RUECKLAGE[j]/je)); n[0]+=N-n.reduce((a,b)=>a+b,0);
    let p=9,sp,mxz; do{ p-=.1; sp=Math.max(1,Math.floor((bw-Math.max(2,bw*.16))/p)); mxz=Math.ceil(Math.max(...n)/sp)*p; }while(mxz>f.h-fuss-kopf&&p>1.2);
    const lay=new Array(N), T=[], ordX=[...P.keys()].sort((a,b)=>P[a].x-P[b].x||P[a].y-P[b].y); let q=0; const boden=f.y+f.h-fuss-(f.h-fuss-kopf-mxz)/2;
    J.forEach((j,i)=>{ const x0=f.x+i*bw+(bw-sp*p)/2; for(let k=0;k<n[i];k++) lay[ordX[q++]]=[x0+(k%sp)*p+p/2,boden-Math.floor(k/sp)*p-p/2,p*.72,j<=2025?0:3];
      const xm=x0+sp*p/2, top=boden-Math.ceil(n[i]/sp)*p;
      if([2007,2015,2025,2030].includes(j)) T.push({t:String(j),x:xm,y:boden+14,m:1}); if([2007,2025,2030].includes(j)) T.push({t:nf1.format(RUECKLAGE[j]/1e6)+(j===2007?" Mio. €":""),x:j===2030?x0+sp*p:x0,y:top-(j===2030?22:13),r:j===2030?1:0,s:1,l:1}); });
    return {lay,T}; }
  const mioK=v=>nf1.format(v/1e6);
  function plane(b){
    if(b===0) return karte();
    if(b===1) return zeilen(S.aus.map((a,i)=>({n:breit()?a[0]:a[1],v:a[2],w:mioK(a[2]),c:i===0?0:3,stark:i===0})));
    if(b===2) return zeilen([...S.ein.map(a=>({n:breit()?a[0]:a[1],v:a[2],w:mioK(a[2]),c:0})),{n:breit()?"Pauschale Kürzung, noch offen":"Kürzung, offen",v:S.gma,w:mioK(S.gma),c:4},{n:"Es fehlen",v:S.fehl,w:mioK(S.fehl),c:5,stark:1}]);
    return saeulen(); }
  /* Lichtschein über den Ortschaften, einmal vorgezeichnet */
  const schein=document.createElement("canvas"); schein.width=schein.height=64; { const s=schein.getContext("2d"), g=s.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,"rgba(255,200,110,.06)"); g.addColorStop(.45,"rgba(255,190,100,.022)"); g.addColorStop(1,"rgba(255,190,100,0)"); s.fillStyle=g; s.fillRect(0,0,64,64); }
  const oberkante=S.orte.map((o,i)=>{ const a=P.filter(p=>p.o===i&&Math.abs(p.x-o[2])<55).map(p=>p.y).sort((a,b)=>a-b); return a[Math.floor(a.length*.06)]??o[3]; });
  const weich=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  let texte=[],karteK=null;
  function stelle(b,sofort){
    const Q=plane(b); B=Q.lay; texte=Q.T||[]; if(b===0) karteK=Q; bild=b;
    if(sofort||ruhig){ for(let i=0;i<N;i++){ X[i]=B[i][0];Y[i]=B[i][1];G[i]=B[i][2];C[i]=B[i][3]; } A=null; }
    else { A=[X.slice(),Y.slice(),G.slice(),C.slice()]; t0=performance.now(); }
    lauf(); }
  function lauf(){ if(!raf) raf=requestAnimationFrame(malen); }
  function malen(jetzt){
    raf=0; if(aus||!cv.isConnected) return; let weiter=false, tt=1;
    if(A){ tt=Math.min(1,(jetzt-t0)/dauer); for(let i=0;i<N;i++){ const d=(i*7919%1000)/1000*.35, u=weich(Math.max(0,Math.min(1,(tt-d)/.65))); X[i]=A[0][i]+(B[i][0]-A[0][i])*u; Y[i]=A[1][i]+(B[i][1]-A[1][i])*u; G[i]=A[2][i]+(B[i][2]-A[2][i])*u; C[i]=u<.5?A[3][i]:B[i][3]; } if(tt>=1) A=null; else weiter=true; }
    if(an<1){ an=Math.min(1,(jetzt-anfang)/1900); weiter=true; }
    x.clearRect(0,0,W,H);
    if(bild===0&&karteK){ const K=karteK, a=A?tt:1; x.globalAlpha=a*.9; x.strokeStyle=LICHT.linie; x.lineWidth=1.2; x.beginPath(); S.grenze.forEach((p,i)=>x[i?"lineTo":"moveTo"](K.ox+p[0]*K.k,K.oy+p[1]*K.k)); x.closePath(); x.fillStyle="rgba(255,255,255,.025)"; x.fill(); x.stroke();
      const r=K.k*85; for(let i=0;i<N;i+=3){ const e=an<1?Math.max(0,Math.min(1,(an*1.25-fern[i]/weit)*5)):hover>=0?(P[i].o===hover?1:.35):1; if(e){ x.globalAlpha=a*e; x.drawImage(schein,K.ox+P[i].x*K.k-r,K.oy+P[i].y*K.k-r,2*r,2*r); } } x.globalAlpha=1; }
    for(let c=0;c<6;c++){ x.fillStyle=FARBE[c]; for(let i=0;i<N;i++){ if(C[i]!==c) continue;
        if(an<1){ const e=(an*1.25-fern[i]/weit)*5; if(e<=0) continue; x.globalAlpha=Math.min(1,e); }
        else if(bild===0&&hover>=0) x.globalAlpha=P[i].o===hover?1:.3;
        const g=G[i]*(bild===0&&hover>=0&&P[i].o===hover?1.35:1); x.fillRect(X[i]-g/2,Y[i]-g/2,g,g); } x.globalAlpha=1; }
    const ta=A?Math.max(0,(tt-.7)/.3):1; if(texte.length&&ta>0){ x.globalAlpha=ta; const gr=breit()?14:11.5; x.textBaseline="middle"; texte.forEach(t=>{ x.font=`${t.s?700:500} ${gr+(t.s&&t.l?2:0)}px "Public Sans","Segoe UI",sans-serif`; x.fillStyle=t.s?LICHT.text:LICHT.text2; x.textAlign=t.r?"right":t.m?"center":"left"; x.fillText(t.t,t.x,t.y+.5); }); x.globalAlpha=1; }
    if(bild===0&&!A&&an>=1){ x.textAlign="center"; x.textBaseline="alphabetic"; x.lineJoin="round"; const gr=breit()?13:11, z=hover>=0?[hover]:breit()?S.namen:S.namen.filter(i=>["Bad Münstereifel","Iversheim","Schönau","Houverath","Rupperath","Nöthen"].includes(S.orte[i][0])); z.forEach(i=>{ const o=S.orte[i]; x.font=`${i===hover?700:500} ${i===hover?gr+3:gr}px "Public Sans","Segoe UI",sans-serif`; const px=karteK.ox+o[2]*karteK.k, py=karteK.oy+oberkante[i]*karteK.k-7; x.strokeStyle="#123c41"; x.lineWidth=4; x.strokeText(o[0],px,py); x.fillStyle=i===hover?LICHT.text:LICHT.text2; x.fillText(o[0],px,py); }); }
    if(weiter) lauf(); }
  function mass(){ const r=box.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); if(!r.width||(Math.round(r.width)===W&&Math.abs(r.height-H)<2)) return; W=Math.round(r.width); H=r.height; cv.width=W*d; cv.height=H*d; x.setTransform(d,0,0,d,0,0); stelle(bild,true); }
  const ort=e=>{ if(bild!==0||!karteK) return -1; const r=cv.getBoundingClientRect(), mx=(e.clientX-r.left-karteK.ox)/karteK.k, my=(e.clientY-r.top-karteK.oy)/karteK.k; let b=-1,m=110**2; for(const p of P){ const d=(p.x-mx)**2+(p.y-my)**2; if(d<m){ m=d; b=p.o; } } return b; };
  cv.onpointermove=e=>{ if(e.pointerType!=="mouse") return; const o=ort(e); if(o!==hover){ hover=o; cv.style.cursor=o>=0?"pointer":""; beiOrt(o,false); lauf(); } };
  cv.onpointerleave=()=>{ if(hover>=0){ hover=-1; beiOrt(-1,false); lauf(); } };
  cv.onclick=e=>{ const o=ort(e); if(o>=0) beiOrt(o,true); };
  const ro=new ResizeObserver(mass); ro.observe(box); mass(); (document.fonts?.ready||Promise.resolve()).then(lauf);
  return {zeige(b){ if(b!==bild){ hover=-1; if(b!==0) beiOrt(-1,false); stelle(b); } }, ende(){ aus=true; ro.disconnect(); cancelAnimationFrame(raf); }};
}

/* Kopfleiste und Fuß der neu gestalteten Seiten */
function kopfHTML(v){ const l=(id,t)=>`<a href="#${id}"${id===v?' aria-current="page"':""}>${t}</a>`; return `<header class="kopf"><a class="marke" href="#start"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 29V6h4v4h4V6h4v4h4V6h4v23h-6v-7.5a4 4 0 0 0-8 0V29zM14.5 12.5h3v4h-3z" fill="currentColor" fill-rule="evenodd"/></svg><span>Haushaltsmonitor<small>Bad Münstereifel, unabhängig und nicht amtlich</small></span></a>
      <nav aria-label="Wichtige Seiten">${l("geldfluss","Geldfluss")}${l("werkstatt","Selbst ausgleichen")}${l("stadt","Stadt und Dörfer")}${l("daten","Datenbank")}<div id="kopfSuche"></div><button type="button" id="alleSeiten" aria-controls="navlist" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menü</button></nav></header>`; }
function kopfAn(){ const b=document.getElementById("alleSeiten"); b.onclick=e=>{ e.stopPropagation(); openMenu(); if(document.querySelector(".nav.open")) document.querySelector("#navlist [aria-current],#navlist a").focus({preventScroll:true}); }; sucheEin(document.getElementById("kopfSuche")); }
function tiefHTML(){ return `<section class="tief"><div class="innen"><div><h3>Sie brauchen es genauer?</h3><p>Alle Konten und Produkte aus fünf Haushalten, durchsuchbar, mit PDF-Seite als Beleg und als CSV.</p><a class="knopf" href="#daten">Datenbank öffnen</a><button type="button" class="nur-handy" onclick="openMenu(true)">Menü</button></div>
    <nav aria-label="Alle Seiten">${MENUE.map(([g,ids])=>`<div><h4>${g}</h4>${ids.filter(i=>i!=="start").map(i=>`<a href="#${i}">${NAVT[i]}</a>`).join("")}</div>`).join("")}</nav></div>
    <p class="innen fuss">Grundlage ist der Entwurf vom 02.11.2026. Diese Auswertung wurde mit Hilfe künstlicher Intelligenz erstellt und kann Fehler enthalten. Maßgeblich ist der Haushaltsplan der Stadt. Karte: Gebäudereferenzen Geobasis NRW, Stadtgrenze © GeoBasis-DE / BKG.</p></section>`; }

function vStart(el){
  const S=HH_START, z28=Z(28), fb=-v27(z28), ausg=S.aus.reduce((s,a)=>s+a[2],0), einn=S.ein.reduce((s,a)=>s+a[2],0), vals=YRS.map(y=>-cur(z28,y));
  const je=ausg/STARTPUNKTE().length, v100=v=>Math.round(v/ausg*100), hb=D.satzung.find(s=>s.jahr===2027).hebesatz_grundsteuer_b, gB=v27(item("Ergebnisplan","GESAMT","4012000"));
  const bau=D.inv.map(m=>({n:m.b.replace(/\s+/g," "),nr:m.nr,v:(m.v["2027"]?.aus||{}).A2027||0})).sort((a,b)=>b.v-a.v).slice(0,4), bauS=v27(item("Finanzplan","GESAMT","Z30"));
  const kreis=[...D.kreis].filter(k=>k.b).sort((a,b)=>b.b-a.b), rang=kreis.findIndex(k=>k.g==="Bad Münstereifel")+1;
  const link=(h,t)=>`<a class="weiter" href="${h}">${t}</a>`;
  const bild=(i,t,p,l)=>`<section class="schritt" data-bild="${i}"><div><h3>${t}</h3>${p}${l}</div></section>`;
  el.innerHTML=`
  <div class="nacht">
    ${kopfHTML("start")}
    <div class="buehne" id="buehne"><canvas id="lichter" role="img" aria-label="Karte der Stadt Bad Münstereifel aus 7.358 Lichtern, eines je Gebäude. Beim Scrollen ordnen sie sich zu Ausgaben, Einnahmen und Rücklage. Die Zahlen stehen im Text daneben."></canvas><p class="ortschild" id="ortschild" hidden></p></div>
    <div class="schritte">
      <section class="schritt auf" data-bild="0"><div><h2>Wohin fließt 2027 das Geld in Bad Münstereifel?</h2>
        <p>Der Entwurf plant <b>${mioA(ausg)}</b> Ausgaben und <b>${mioA(einn)}</b> Einnahmen. Nach einer pauschalen Einsparung von ${mioA(S.gma)} bleibt ein Fehlbetrag von <b>${mioA(fb)}</b>. Hier sehen Sie, was das für Sie bedeutet.</p>
        <div id="startSuche"></div>
        <p class="oft">Oft gesucht: <a href="#faelle/bad">eifelbad</a>, <a href="#werkstatt/grundsteuer">Grundsteuer</a>, <a href="#faelle/kita">Kitas</a>, <a href="#investitionen">Hochwasserschutz</a></p>
        <button type="button" class="los" id="los">Den Haushalt in drei Bildern ansehen</button>
        <p class="hinweis" role="note"><b>Keine amtliche Seite.</b> Sie wurde mithilfe von KI erstellt und kann Fehler enthalten. Bitte prüfen Sie alle Zahlen stets im Original, dem Haushaltsplan der Stadt.</p></div></section>
      ${bild(1,"Wofür gibt die Stadt Geld aus?",`<p><b>${mioA(ausg)}</b> sind 2027 für Ausgaben geplant. Jedes Licht war gerade noch ein Gebäude. Jetzt steht es für rund ${nf0.format(Math.round(je/100)*100)} €.</p><p>Von 100 € gehen <b>${v100(S.aus[0][2])} € an den Kreis Euskirchen</b>. Er bezahlt damit zum Beispiel das Jugendamt. Über die Höhe entscheidet der Kreistag, nicht der Stadtrat.</p><p class="leg">Gezählt sind alle Aufwendungen, auch Abschreibungen. Nicht dabei ist der Wiederaufbau nach der Flut mit ${mioA(S.flut)}, dem im Plan gleich hohe Erträge gegenüberstehen.</p>`,link("#geldfluss","Jeden Bereich im Geldfluss öffnen"))}
      ${bild(2,"Woher kommt das Geld?",`<p><b>${mioA(einn)}</b> sind 2027 an Einnahmen geplant. Von 100 € Ausgaben sind damit <b>${v100(einn)} € gedeckt</b>. Weitere ${v100(S.gma)} € sollen pauschal eingespart werden, wo genau, sagt der Plan nicht.</p><p>Es bleiben <b>${v100(S.fehl)} von 100 €</b>, die fehlen: der Fehlbetrag von ${mioA(S.fehl)}.</p>`,link("#werkstatt","Selbst versuchen, die Lücke zu schließen"))}
      ${bild(3,"Wie wird der Fehlbetrag gedeckt?",`<p>Aus der allgemeinen Rücklage, dem größten Teil des Eigenkapitals der Stadt. Sie ist von <b>${mioA(RUECKLAGE[2007])}</b> Ende 2007 auf ${mioA(RUECKLAGE[2025])} Ende 2025 gesunken.</p><p>Ende 2030 sollen es laut Plan noch <b>${mioA(RUECKLAGE[2030])}</b> sein. 2033 soll der Haushalt wieder ausgeglichen sein.</p><p class="leg"><i></i>Ist, 2025 vorläufig <i class="p"></i>Plan <span>Ein Licht steht hier für rund ${nf0.format(Math.round(Object.values(RUECKLAGE).reduce((a,b)=>a+b,0)/STARTPUNKTE().length/1e4)*10)} Tsd. €.</span></p>`,link("#ruecklage","Ausrechnen, wie lange sie reicht"))}
    </div>
  </div>
  <section class="bonteil"><div class="innen">
    <div class="bonfrage"><h3>Und wofür zahlen Sie?</h3><p>Stellen Sie ein, was Sie im Jahr an Grundsteuer zahlen. Der Bon teilt Ihren Betrag so auf wie die Ausgaben der Stadt, ohne den Wiederaufbau nach der Flut.</p>
      <label for="bonE">Meine Grundsteuer im Jahr</label><div class="boneingabe"><input id="bonE" inputmode="decimal" autocomplete="off" value="480"><span>€</span></div>
      <input type="range" id="bonR" min="100" max="2000" step="10" value="480" aria-label="Grundsteuer im Jahr in Euro"><p id="bonP" class="bonplan"></p>
      <p class="klein">Steuern sind nicht zweckgebunden, die Aufteilung ist eine Rechnung zur Anschauung. 480 € sind nur ein Beispiel. Ihre Eingabe bleibt auf Ihrem Gerät.</p>${link("#werkstatt/grundsteuer","Mit anderen Kommunen im Kreis vergleichen")}</div>
    <div class="bon" id="bon" aria-live="polite"></div></div></section>
  <section class="mehr"><div class="innen"><h3>Was möchten Sie sich ansehen?</h3><div class="felder">
    <article class="f-dorf"><h4>Ihr Dorf</h4><div class="dorfwahl"><label for="dorfS">Ort</label><select id="dorfS">${ORTE.map(o=>`<option>${esc(o[0])}</option>`).join("")}</select></div><svg id="dorfK" viewBox="-20 -20 ${S.mass[0]+40} ${S.mass[1]+40}" aria-hidden="true"></svg><p id="dorfT" aria-live="polite"></p><span id="dorfL"></span></article>
    <article class="f-regler"><h4>Selbst ausgleichen</h4><p>Es fehlen ${mioA(fb)}. Was bringt eine höhere Grundsteuer B?</p><label for="mR">Hebesatz <output id="mO"></output></label><input type="range" id="mR" min="${hb}" max="2000" step="5" value="${hb}"><div class="fuell" aria-hidden="true"><i id="mB"></i></div><p id="mT" class="gross" aria-live="polite"></p><p id="mH"></p>${link("#werkstatt","Alle Regler öffnen")}</article>
    <article class="f-bau"><h4>${mioA(bauS)} für Bau und Anschaffungen</h4><p>Die vier größten Vorhaben 2027</p><ol>${bau.map(b=>`<li><a href="#investitionen/${b.nr}"><span>${esc(b.n)}</span><b>${mioA(b.v)}</b><i style="width:${Math.max(1.5,b.v/bau[0].v*100)}%"></i></a></li>`).join("")}</ol>${link("#investitionen","Alle Vorhaben zeigen")}</article>
    <article class="f-jahre"><h4>Der Fehlbetrag Jahr für Jahr</h4><p>in Mio. €, bis 2025 Ist (2025 vorläufig), danach Plan</p><div class="jahre">${YRS.map((y,i)=>`<div class="${y<=2025?"ist":"plan"}"><b>${vals[i]<1e5?nf2.format(vals[i]/1e6):nf1.format(vals[i]/1e6)}</b><i style="height:${Math.max(2,Math.round(vals[i]/Math.max(...vals)*150))}px"></i><span>${y}</span></div>`).join("")}</div>${link("#entwicklung","Jahre vergleichen")}</article>
    <article class="f-kreis"><h4>Hebesatz im Kreis</h4><p>Grundsteuer B: Bad Münstereifel liegt auf Platz ${rang} von ${kreis.length}.</p><ul>${kreis.map(k=>`<li class="${k.g==="Bad Münstereifel"?"wir":""}" title="${esc(k.g)}: ${nf0.format(k.b)} v.H."><i style="width:${k.b/kreis[0].b*84}%"></i><span>${esc(k.g)}</span><b>${nf0.format(k.b)}</b></li>`).join("")}</ul>${link("#vergleich","Mit anderen Kommunen vergleichen")}</article>
    <article class="f-themen"><h4>Themen, über die gesprochen wird</h4><ul>${FAELLE.map(f=>`<li><a href="#faelle/${f.id}">${esc(f.t)}</a></li>`).join("")}</ul></article>
  </div></div></section>
  ${tiefHTML()}`;
  /* Beträge nicht umbrechen */
  { const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); while(w.nextNode()){ const n=w.currentNode; if(/\d (Mio\.|€|von 100)/.test(n.data)) n.data=n.data.replace(/(\d) (?=Mio\.|€)/g,"$1\u00a0").replace(/Mio\. €/g,"Mio.\u00a0€"); } }
  const $=i=>document.getElementById(i);
  sucheEin($("startSuche"),true);
  /* Handy: beim Suchen rutscht die Karte aus dem Weg, damit die Treffer Platz haben */
  $("startSuche").addEventListener("focusin",()=>{ if(innerWidth<900){ $("buehne").classList.add("los"); scrollTo({top:$("startSuche").getBoundingClientRect().top+scrollY-64}); } });
  $("startSuche").addEventListener("focusout",()=>setTimeout(()=>{ if($("startSuche")&&!$("startSuche").contains(document.activeElement)) $("buehne").classList.remove("los"); },250));
  /* Lichter */
  const schild=$("ortschild"), B=lichtBuehne($("buehne"),$("lichter"),(o,klick)=>{ if(klick){ location.hash="#stadt/"+encodeURIComponent(S.orte[o][0]); return; } schild.hidden=o<0; if(o>=0){ const n=S.orte[o][0], e=ORTE.find(q=>q[0]===n); schild.innerHTML=`<b>${esc(n)}</b> ${nf0.format(e[1])} Einwohner, ${nf0.format(S.orte[o][1].split(" ").length)} Gebäude`; } });
  const sch=[...el.querySelectorAll(".schritt")];
  const lage=()=>{ if(!sch[0].isConnected){ removeEventListener("scroll",lage); B.ende(); return; } const l=innerHeight*(innerWidth<900?.72:.55); let b=0; sch.forEach((s,i)=>{ if(s.getBoundingClientRect().top<l) b=i; }); B.zeige(b); sch.forEach((s,i)=>s.classList.toggle("jetzt",i===b)); };
  addEventListener("scroll",lage,{passive:true}); lage();
  $("los").onclick=()=>sch[1].scrollIntoView({behavior:sanft(),block:innerWidth<900?"end":"start"});
  kopfAn();
  /* Kassenbon */
  const posten=(()=>{ const g=S.aus.slice(), k=g.filter(a=>v100(a[2])>=3), r=g.filter(a=>v100(a[2])<3); return [...k.map(a=>[a[0],a[2]]),["Kultur, Planen und Weiteres",r.reduce((s,a)=>s+a[2],0)]]; })();
  const bon=v=>{ const ct=posten.map(p=>Math.round(v*100*p[1]/ausg)); ct[ct.length-1]+=Math.round(v*100)-ct.reduce((a,b)=>a+b,0); $("bon").innerHTML=`<p class="b1">Stadt Bad Münstereifel</p><p>Haushalt 2027, Entwurf</p><hr>${posten.map((p,i)=>`<div><span>${esc(p[0])}</span><b>${nf2.format(ct[i]/100)}</b></div>`).join("")}<hr><div class="sum"><span>Summe in €</span><b>${nf2.format(v)}</b></div><hr><p>Rechenbeispiel, kein Bescheid</p>`;
    $("bonP").innerHTML=`Ab 2028 plant die Stadt einen Hebesatz von 985 statt ${nf0.format(hb)}. Aus ${v%1?nf2.format(v):nf0.format(v)} € würden dann <b>${nf2.format(v*985/hb)} €</b>.`; };
  $("bonR").oninput=e=>{ $("bonE").value=e.target.value; bon(+e.target.value); };
  $("bonE").oninput=e=>{ const v=parseDE(e.target.value); if(v>0&&v<1e6){ $("bonR").value=v; bon(v); } };
  bon(480);
  /* Dorf */
  const pf=i=>S.orte[i][1].split(" ").map(p=>"M"+p.replace(","," ")+"h0").join("");
  $("dorfK").innerHTML=`<path class="g" d="M${S.grenze.map(p=>p.join(" ")).join("L")}Z"/><path class="o" d="${S.orte.map((_,i)=>pf(i)).join("")}"/><path class="o an" id="dorfA"/>`;
  const dorf=()=>{ const n=$("dorfS").value, i=S.orte.findIndex(o=>o[0]===n); $("dorfA").setAttribute("d",pf(i)); $("dorfT").innerHTML=`<b>${nf0.format(ORTE.find(o=>o[0]===n)[1])}</b> Einwohner Ende 2021`; $("dorfL").innerHTML=link("#stadt/"+encodeURIComponent(n),esc(n)+" ansehen"); };
  $("dorfS").value="Bad Münstereifel"; $("dorfS").onchange=dorf; dorf();
  /* Regler */
  const reg=()=>{ const v=+$("mR").value, plus=gB*(v/hb-1), r=fb-plus; $("mO").textContent=nf0.format(v)+" v.H."; $("mB").style.width=Math.min(100,plus/fb*100)+"%"; $("mT").textContent=r>5e3?`Es fehlen noch ${nf2.format(r/1e6)} Mio. €`:"Rechnerisch ausgeglichen"; $("mH").textContent=v>hb?`Wer heute 480 € im Jahr zahlt, müsste dann ${nf0.format(480*v/hb)} € zahlen.`:"Schieben Sie den Regler nach rechts."; };
  $("mR").oninput=reg; reg();
}
/* Kopf bleibt am Computer beim Scrollen stehen (kopf.css); auf der Startseite wird er dabei undurchsichtig */
{ const roll=()=>document.body.classList.toggle("gerollt",scrollY>8); addEventListener("scroll",roll,{passive:true}); }
/* Menü auf der Startseite: liegt als Leiste über der Seite */
document.addEventListener("click",e=>{ const n=document.querySelector(".nav"); if(innerWidth>860&&n.classList.contains("open")&&!n.contains(e.target)) openMenu(false); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&document.querySelector(".nav.open")){ openMenu(false); const b=document.getElementById("alleSeiten"); if(b) b.focus(); } });

/* ============ Geldfluss ============ */
function vGeldfluss(el){
  el.innerHTML=`<div class="nacht unterseite">${kopfHTML("geldfluss")}<div id="gGeldfluss"></div></div>${tiefHTML()}`;
  kopfAn(); grafik(document.getElementById("gGeldfluss"),"geldfluss");
}
