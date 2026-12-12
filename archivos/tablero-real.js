/* Modo «Cableado realista» de los tableros de mando de motores (tablero.html?real=1).
   Cambia el dibujo de cada aparato por su foto (archivos/real/*.png) y mueve los bornes a los tornillos
   de la foto. Los nombres de los bornes, los cables de referencia y la simulación no cambian. */
(function(){
const Q=new URLSearchParams(location.search);
window.TABLERO_REAL=Q.get('real')==='1';
if(!window.TABLERO_REAL||!window.TABLEROS||!window.DIBUJOS||!window.DIBUJOS._util)return;
const U=window.DIBUJOS._util;
const IMG={contactor:[204,340],termico:[192,340],guardamotor:[190,360],marcha:[188,324],parada:[184,346],motor3f:[216,274],motor1f:[220,254],temporizador:[120,344],termica:[148,318],fusible:[316,110]};
const SRC=n=>'real/'+n+'.png';
const wOf=(img,h)=>h*IMG[img][0]/IMG[img][1];

/* ---- tornillos de cada foto, en fracciones del ancho y del alto ---- */
const KM_T={A1:[.105,.162],'1':[.28,.162],'3':[.495,.162],'5':[.70,.162],A2:[.105,.82],'2':[.28,.82],'4':[.495,.82],'6':[.70,.82]};
function termsFor(k,ids){const m={};
 if(k==='km'||k==='ka'){const both=ids.includes('13')&&ids.includes('21');
  ids.forEach(id=>{if(KM_T[id])m[id]=KM_T[id];else if(id==='13'||(id==='21'&&!both))m[id]=[.895,.162];else if(id==='14'||(id==='22'&&!both))m[id]=[.895,.82];else if(id==='21')m[id]=['aux',.162];else if(id==='22')m[id]=['aux',.82]})}
 else if(k==='th'){const t={'95':[.21,.54],'96':[.40,.54],'97':[.59,.54],'98':[.78,.54],T1:[.18,.85],T2:[.49,.85],T3:[.80,.85]};ids.forEach(id=>{if(t[id])m[id]=t[id]})}
 else if(k==='q'){const t={'1':[.19,.167],'3':[.48,.167],'5':[.77,.167],'2':[.19,.82],'4':[.48,.82],'6':[.77,.82]};ids.forEach(id=>{if(t[id])m[id]=t[id]})}
 else if(k==='mcb'){const t={'1':[.30,.125],'3':[.71,.125],'2':[.30,.895],'4':[.71,.895]};ids.forEach(id=>{if(t[id])m[id]=t[id]})}
 else if(k==='pm'||k==='sel'){m[ids[0]]=[.35,.86];if(ids[1])m[ids[1]]=[.615,.86]}
 else if(k==='pp'){m[ids[0]]=[.24,.81];if(ids[1])m[ids[1]]=[.73,.81]}
 else if(k==='m3'){const t={U:[.33,.075],V:[.49,.075],W:[.65,.075],W2:[.33,.075],U2:[.49,.075],V2:[.65,.075],U1:[.33,.167],V1:[.49,.167],W1:[.65,.167]};ids.forEach(id=>{if(t[id])m[id]=t[id]})}
 else if(k==='m1'){const t={L:[.37,.105],N:[.56,.105]};ids.forEach(id=>{if(t[id])m[id]=t[id]})}
 else if(k==='kt'){const t={A1:[.225,.113],'15':[.70,.113],'16':[.21,.90],'18':[.46,.90],A2:[.73,.90]};ids.forEach(id=>{if(t[id])m[id]=t[id]})}
 return m}
const IMG_OF={km:'contactor',ka:'contactor',th:'termico',q:'guardamotor',mcb:'termica',pm:'marcha',sel:'marcha',pp:'parada',m3:'motor3f',m1:'motor1f',kt:'temporizador'};

/* ---- disposición de cada tablero: [parte, tipo, x, y, alto] ---- */
const DOOR2=(a,b)=>[[a[0],a[1],735,150,210],[b[0],b[1],860,150,210]];
const DOOR3=(a,b,c)=>[[a[0],a[1],738,66,180],[b[0],b[1],866,66,180],[c[0],c[1],800,300,180]];
const LAY={
 enclav:[['F1','fus'],['KM1','km',232,118,210],['F2','th',238.6,322,196],['M','m3',450,300,230]].concat(DOOR2(['S0','pp'],['S1','pm'])),
 monomp:[['F1','fus'],['KM1','km',232,118,210],['F2','th',238.6,322,196],['M','m1',450,300,220]].concat(DOOR2(['S0','pp'],['S1','pm'])),
 directo:[['Q1','q',46,124,200],['KM1','km',210,124,210],['M','m3',430,300,230],['S1','sel',789,150,210]],
 monodirecto:[['Q1','mcb',50,124,180],['KM1','km',210,124,210],['M','m1',430,300,220],['S1','sel',789,150,210]],
 impulsos:[['Q1','q',46,124,200],['KM1','km',210,124,210],['M','m3',430,300,230]].concat(DOOR3(['S0','pp'],['S1','pm'],['S3','sel'])),
 inversion:[['Q1','q',40,124,200],['KM1','km',180,124,200],['KM2','km',360,124,200],['M','m3',470,320,210]].concat(DOOR3(['S0','pp'],['S1','pm'],['S2','pm2'])),
 sd:[['Q1','q',40,124,200],['KM1','km',165,124,200],['KM3','km',305,124,200],['KM2','km',445,124,200],['KT1','kt',50,318,215],['M','m3',400,338,205]].concat(DOOR2(['S0','pp'],['S1','pm'])),
 temporizado:[['Q1','q',40,124,200],['KM1','km',190,124,200],['KA1','ka',330,124,170],['KT1','kt',460,118,215],['M','m3',300,338,200]].concat(DOOR2(['S0','pp'],['S1','pm']))};
IMG_OF.pm2='marcha';
const tf=(k,ids)=>termsFor(k==='pm2'?'pm':k,ids);

/* ---- aplicar: mover los bornes y preparar el dibujo ---- */
Object.values(window.TABLEROS).forEach(B=>{const L=LAY[B.id];if(!L)return;const T=B.T,pl=[],obst=[[46,62,152,52],[276,62,48,52]];
 L.forEach(([part,k,x,y,h])=>{const ids=Object.keys(T).filter(id=>T[id].part===part).map(id=>id.slice(part.length+1));if(!ids.length)return;
  if(k==='fus'){/* portafusibles de vidrio, uno por fase, en las columnas de siempre */
   const cols={'1':70,'2':70,'3':122,'4':122,'5':174,'6':174};const used=[...new Set(ids.map(i=>cols[i]))];
   pl.push({part,k,cols:used,y:126,L:103});used.forEach(cx=>obst.push([cx-18,126,36,103]));return}
  const img=IMG_OF[k],w=wOf(img,h),m=tf(k,ids),P={part,k,img,x,y,w,h,aux:null};
  Object.keys(m).forEach(id=>{let [fx,fy]=m[id];const full=part+'.'+id;if(fx==='aux'){P.aux={x:x+w+2,w:30};T[full].x=x+w+17}else T[full].x=+(x+fx*w).toFixed(1);T[full].y=+(y+fy*h).toFixed(1);T[full].d=fy<.5?'u':'d'});
  pl.push(P);obst.push([x,y,w+(P.aux?32:0),h])});
 B.realLayout=pl;B.realObst=obst});

/* ---- dibujo ---- */
const pill=(x,y,t,col)=>{const w=t.length*7+14;return`<g pointer-events="none"><rect x="${x-w/2}" y="${y-9}" width="${w}" height="18" rx="9" fill="${col}" stroke="#0b0e11" stroke-width="1.5"/><text x="${x}" y="${y+4}" text-anchor="middle" style="font:800 10.5px system-ui;fill:#fff">${t}</text></g>`};
const im=(P,extra)=>`<image href="${SRC(P.img)}" x="${P.x}" y="${P.y}" width="${P.w.toFixed(1)}" height="${P.h}" preserveAspectRatio="none"${extra||''}/>`;
const sh=P=>`<rect x="${P.x+5}" y="${P.y+7}" width="${P.w.toFixed(1)}" height="${P.h}" rx="8" fill="#000" opacity=".22" pointer-events="none"/>`;
function piece(c,P){const S=c.S,hl=c.selP===P.part?' class="hl"':'',X=f=>P.x+f*P.w,Y=f=>P.y+f*P.h;let s='',ov='';
 if(P.k==='km'||P.k==='ka'){const n=P.part,arm=S.arms[n]||0,on=!!S.coils[n],burnt=!!S.burnt[n];
  if(P.aux){const ax=P.aux.x,aw=P.aux.w;s+=`<rect x="${ax}" y="${Y(.06)}" width="${aw}" height="${P.h*.88}" rx="4" fill="#d5d9de" stroke="#7d858f" stroke-width="1.5"/><rect x="${ax+3}" y="${Y(.06)+P.h*.36}" width="${aw-6}" height="${P.h*.16}" rx="2" fill="#eef1f4" stroke="#9aa2ab"/><text x="${ax+aw/2}" y="${Y(.06)+P.h*.46}" text-anchor="middle" style="font:800 8px system-ui;fill:#33404d" pointer-events="none">NC</text>`}
  /* ventanita del núcleo: baja cuando el contactor cierra */
  ov+=`<rect x="${X(.405)}" y="${Y(.375)}" width="${P.w*.19}" height="${P.h*.085}" rx="2" fill="#2a1a10" opacity=".9"/><rect x="${X(.42)}" y="${Y(.383+arm*.04)}" width="${P.w*.16}" height="${P.h*.035}" rx="1.5" fill="${arm>.5?'#ff8a3d':'#b87333'}"/>`;
  if(on&&!burnt)ov+=`<circle cx="${X(.5)}" cy="${Y(.5)}" r="${P.w*.36}" fill="#ff7a45" opacity="${.16+.08*Math.sin(c.t*20)}" filter="url(#fgl)"/>`;
  if(burnt)ov+=`<rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="6" fill="#2a0d0a" opacity=".55"/>`;
  ov+=pill(X(.5),Y(.62),burnt?'QUEMADA':arm>.5?'CERRADO':on?'BOBINA ON':'ABIERTO',burnt?'#7a1f1f':arm>.5?'#1f7a4d':on?'#a8641a':'#4b5866')}
 else if(P.k==='th'){const hot=c.cl(S.th.h/1.25,0,1);
  ov+=`<rect x="${X(.1)}" y="${Y(.655)}" width="${P.w*.8}" height="6" rx="3" fill="#3a4450"/><rect x="${X(.1)}" y="${Y(.655)}" width="${(P.w*.8*hot).toFixed(1)}" height="6" rx="3" fill="#e8542f"/>`;
  ov+=pill(X(.5),Y(.42),S.th.trip?'DISPARÓ':'LISTO',S.th.trip?'#c05f10':'#1f7a4d')}
 else if(P.k==='q'){const on=S.q.on&&!S.q.trip,tr=!!S.q.trip,hot=c.cl(S.q.h/1.25,0,1),kx=X(.335),ky=Y(.525),r=P.w*.21,ang=tr?0:on?-48:48;
  ov+=`<rect x="${X(.12)}" y="${Y(.69)}" width="${P.w*.5}" height="5" rx="2.5" fill="#3a4450"/><rect x="${X(.12)}" y="${Y(.69)}" width="${(P.w*.5*hot).toFixed(1)}" height="5" rx="2.5" fill="#e8542f"/>`;
  s+=`<g data-q1="1" style="cursor:pointer"><circle cx="${kx}" cy="${ky}" r="${r+5}" fill="transparent"/><circle cx="${kx}" cy="${ky}" r="${r}" fill="url(#cKnob)" stroke="#000" stroke-width="1.5"/><g transform="rotate(${ang} ${kx} ${ky})"><rect x="${kx-r*.28}" y="${ky-r*1.02}" width="${r*.56}" height="${r*2.04}" rx="${r*.25}" fill="#15191e"/><path d="M${kx} ${ky-r*.95}V${ky-r*.35}" stroke="${tr?'#ffb340':'#ffd65a'}" stroke-width="3" stroke-linecap="round"/></g></g>`;
  ov+=pill(X(.72),Y(.62),tr?'DISPARÓ':on?'ON':'OFF',tr?'#c0392b':on?'#1f7a4d':'#4b5866')}
 else if(P.k==='mcb'){const on=S.q.on&&!S.q.trip,tr=!!S.q.trip;
  s+=`<g data-q1="1" style="cursor:pointer"><rect x="${X(.1)}" y="${Y(.3)}" width="${P.w*.8}" height="${P.h*.19}" rx="3" fill="#15181c"/><rect x="${X(.2)}" y="${on?Y(.31):Y(.395)}" width="${P.w*.6}" height="${P.h*.085}" rx="3" fill="${tr?'#7a2a20':'#2a2e34'}" stroke="#000"/><rect x="${X(.22)}" y="${on?Y(.315):Y(.40)}" width="${P.w*.56}" height="3" fill="#fff" opacity=".25"/></g>`;
  ov+=pill(X(.5),Y(.56),tr?'DISPARÓ':on?'ON':'OFF',tr?'#c0392b':on?'#1f7a4d':'#4b5866')}
 else if(P.k==='pm'||P.k==='pm2'||P.k==='pp'){const n=P.part,dn=!!S.btn[n],bx=X(P.k==='pp'?.48:.49),by=Y(P.k==='pp'?.32:.31),r=P.w*(P.k==='pp'?.24:.26);
  s+=`<g data-btn="${n}" style="cursor:pointer"><circle cx="${bx}" cy="${by}" r="${r*1.25}" fill="transparent"/>${dn?`<circle cx="${bx}" cy="${by}" r="${r}" fill="#000" opacity=".32"/><circle cx="${bx}" cy="${by+2}" r="${r*.82}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="4"/>`:''}</g>`;
  ov+=pill(bx,P.y+P.h+12,dn?'APRETADO':P.k==='pp'?'PARADA':P.k==='pm2'?'ATRÁS':'MARCHA',dn?'#a8641a':P.k==='pp'?'#8f2a20':P.k==='pm2'?'#8a6a10':'#1f6e46')}
 else if(P.k==='sel'){const n=P.part,on=!!S.sel[n],kx=X(.49),ky=Y(.31),r=P.w*.25;
  s+=`<g data-sel2="${n}" style="cursor:pointer"><circle cx="${kx}" cy="${ky}" r="${r*1.38}" fill="#23272c" stroke="#0b0e11" stroke-width="2"/><circle cx="${kx}" cy="${ky}" r="${r*1.1}" fill="url(#cKnob)" stroke="#000" stroke-width="1.5"/><g transform="rotate(${on?40:-40} ${kx} ${ky})"><rect x="${kx-r*.27}" y="${ky-r*1.05}" width="${r*.54}" height="${r*2.1}" rx="${r*.22}" fill="#121519" stroke="#000"/><path d="M${kx} ${ky-r}V${ky-r*.35}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>`;
  ov+=`<text x="${kx-r*1.25}" y="${ky-r*1.45}" text-anchor="middle" style="font:800 10px system-ui;fill:#1d2733">0</text><text x="${kx+r*1.25}" y="${ky-r*1.45}" text-anchor="middle" style="font:800 10px system-ui;fill:#1d2733">1</text>`;
  ov+=pill(kx,P.y+P.h+12,on?'SELECTORA ON':'SELECTORA OFF',on?'#1f7a4d':'#4b5866')}
 else if(P.k==='kt'){const kt=S.kt,T=(c.K.sim&&c.K.sim.timer&&c.K.sim.timer.T)||5,pr=c.cl(kt.tm/T,0,1),dx=X(.46),dy=Y(.45),r=P.w*.17;
  ov+=`<circle cx="${X(.35)}" cy="${Y(.26)}" r="${P.w*.06}" fill="${S.coils.KT1?'#5ce0a0':'#24402f'}"/><circle cx="${X(.62)}" cy="${Y(.26)}" r="${P.w*.06}" fill="${kt.out?'#ffd65a':'#4a4220'}"/>`;
  if(S.coils.KT1)ov+=`<circle cx="${X(.35)}" cy="${Y(.26)}" r="${P.w*.14}" fill="#5ce0a0" opacity=".4" filter="url(#fgl)"/>`;
  ov+=`<g transform="rotate(${-120+pr*240} ${dx} ${dy})"><path d="M${dx} ${dy}V${dy-r*1.05}" stroke="#d6342c" stroke-width="2.6" stroke-linecap="round"/></g>`;
  ov+=pill(X(.5),Y(.66),kt.out?'TIEMPO OK':S.coils.KT1?kt.tm.toFixed(1).replace('.',',')+' s':'KT1',kt.out?'#8a6a10':S.coils.KT1?'#1f6e46':'#4b5866')}
 else if(P.k==='m3'||P.k==='m1'){const cx=X(P.k==='m3'?.49:.47),cy=Y(P.k==='m3'?.80:.62),r=P.w*.075;
  if(P.k==='m1')s+=`<rect x="${X(.28)}" y="${Y(.045)}" width="${P.w*.37}" height="${P.h*.12}" rx="4" fill="#e8e1cc" stroke="#6f6a58" stroke-width="1.5"/>`;
  ov+=`<g transform="rotate(${c.S.rot} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#9aa4ae" stroke="#30363d" stroke-width="2"/><path d="M${cx} ${cy-r}V${cy+r}" stroke="#30363d" stroke-width="3"/><circle cx="${cx}" cy="${cy-r*.62}" r="2.4" fill="#d6342c"/></g>`;
  const run=c.S.mode&&c.S.mode!=='parado';ov+=pill(X(.5),P.y+P.h+12,run?(c.S.mode==='estrella'?'GIRA · ESTRELLA':c.S.mode==='triangulo'?'GIRA · TRIÁNGULO':'GIRA'):'QUIETO',run?'#1f6e46':'#4b5866')}
 const flt=P.k==='pm2'?' style="filter:hue-rotate(-75deg) saturate(1.4)"':'';
 return`<g data-p="${P.part}"${hl}>${sh(P)}${im(P,flt)}${s}<g pointer-events="none">${ov}</g></g>`}
function fuses(c,P){const hl=c.selP===P.part?' class="hl"':'',L=P.L,th=L*110/316;let s='';
 P.cols.forEach(cx=>{const cy=P.y+L/2;s+=`<g transform="rotate(90 ${cx} ${cy})"><image href="${SRC('fusible')}" x="${cx-L/2}" y="${cy-th/2}" width="${L}" height="${th.toFixed(1)}" preserveAspectRatio="none"/>${c.S.blown?`<path d="M${cx-14} ${cy-3}l10 6l8 -6l9 6" stroke="#222" stroke-width="2.4" fill="none"/>`:''}</g>`});
 return`<g data-p="${P.part}"${hl}>${s}</g>`+(c.S.blown?pill(122,240,'FUSIBLE QUEMADO','#7a1f1f'):'')}
/* uniones de cobre entre el contactor y el relé térmico acoplado */
function copper(K,pl){const km=pl.find(p=>p.part==='KM1'),th=pl.find(p=>p.part==='F2');if(!km||!th)return'';let s='';
 [[.28,.14],[.495,.50],[.70,.80]].forEach(([a,b],i)=>{const ph=['T1','T2','T3'][i];if(!K.T['F2.'+ph])return;const x1=km.x+a*km.w,y1=km.y+.82*km.h,x2=th.x+b*th.w,y2=th.y+.03*th.h,ym=(y1+y2)/2;
  s+=`<path d="M${x1} ${y1}V${ym}H${x2}V${y2+6}" fill="none" stroke="#5a2a10" stroke-width="7" stroke-linecap="round"/><path d="M${x1} ${y1}V${ym}H${x2}V${y2+6}" fill="none" stroke="url(#cCu)" stroke-width="5" stroke-linecap="round"/>`});
 return`<g pointer-events="none">${s}</g>`}
function rails(pl){const r=[];pl.forEach(P=>{if(!/^(km|ka|th|q|mcb|kt)$/.test(P.k))return;const y=P.y+P.h*.5-8;const g=r.find(q=>Math.abs(q[1]-y)<40);const x0=P.x-10,x1=P.x+P.w+(P.aux?34:0)+10;if(g){g[0]=Math.min(g[0],x0);g[2]=Math.max(g[0]+g[2],x1)-g[0];g[1]=Math.round((g[1]+y)/2)}else r.push([x0,y,x1-x0])});return r}
const labf=p=>String(p.lab).split('/')[0];
function dibujar(c){const K=c.K,pl=K.realLayout||[];let s=U.X1(c,K.T['X1.S']?null:['R','N']);
 const door=pl.filter(P=>P.x>=700),plate=pl.filter(P=>P.x<700);
 s+=copper(K,pl);
 plate.forEach(P=>{s+=P.k==='fus'?fuses(c,P):piece(c,P)});
 door.forEach(P=>{s+=piece(c,P)});
 s+=`<text x="850" y="${door.length>2?530:470}" class="lab c s" style="font-size:11px" pointer-events="none">Mantené apretado el pulsador para accionarlo</text>`;
 return U.base(c,s,{rails:rails(pl),obst:K.realObst,sr:8.5,labf})}
Object.keys(window.DIBUJOS).forEach(k=>{if(k[0]==='_')return;const o=window.DIBUJOS[k];window.DIBUJOS[k]=dibujar;window.DIBUJOS[k].obst=o.obst});
})();
