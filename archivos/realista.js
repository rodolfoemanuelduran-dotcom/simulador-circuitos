/* Motor del modo «Cableado realista».
   Arma un tablero con las piezas del circuito (fotos), deja moverlas, tender cables de borne a borne,
   accionar llaves y térmicas, y muestra lo que pasaría en la vida real: el foco prende, la corriente
   circula, la térmica salta ante un cortocircuito. Solo dibuja cuando algo cambia (no traba el celular). */
(function(){
'use strict';
const {CAT,COLORES,ESC}=window.REALISTA;
const $=s=>document.querySelector(s);
const NS='http://www.w3.org/2000/svg';
const params=new URLSearchParams(location.search);
const ID=ESC[params.get('c')]?params.get('c'):'ca-1p';
const E=ESC[ID];
const CLAVE='realista:'+ID;
const W0=1000,H0=620;
const svg=$('#tab');

/* ---------- estado ---------- */
let comps=[],cables=[],color='marron',selCable=-1,selBorne=null,disparo=false,apagon=false,flujoOn=true,sonidoOn=true,ultimo=null;
const cm={};
function nuevo(){comps=E.comps.map(c=>({id:c.id,t:c.t,x:c.x,y:c.y,on:!!c.on}));cables=[];disparo=false;apagon=false;indexar()}
function indexar(){Object.keys(cm).forEach(k=>delete cm[k]);comps.forEach(c=>cm[c.id]=c)}
function cargar(){const o=SIM.leerJSON(CLAVE,v=>SIM.esObj(v)&&Array.isArray(v.comps)&&Array.isArray(v.cables),null);nuevo();if(!o)return;
 o.comps.forEach(s=>{const c=cm[s.id];if(c&&isFinite(s.x)&&isFinite(s.y)){c.x=Math.max(-50,Math.min(W0,+s.x));c.y=Math.max(-50,Math.min(H0,+s.y));c.on=!!s.on}});
 const ok=id=>typeof id==='string'&&!!borneDef(id);
 cables=o.cables.filter(k=>ok(k.a)&&ok(k.b)&&COLORES.some(x=>x[0]===k.color)).map(k=>({a:k.a,b:k.b,color:k.color}))}
function guardar(){SIM.guardar(CLAVE,JSON.stringify({comps:comps.map(c=>({id:c.id,x:Math.round(c.x),y:Math.round(c.y),on:c.on})),cables}))}

/* ---------- geometría ---------- */
function borneDef(id){const i=id.indexOf('.');const c=cm[id.slice(0,i)];if(!c)return null;const d=CAT[c.t].bornes.find(b=>b.k===id.slice(i+1));return d?{c,d}:null}
function posBorne(id){const r=borneDef(id),k=CAT[r.c.t];return{x:r.c.x+r.d.x*k.w,y:r.c.y+r.d.y*k.h,dir:r.d.dir||1}}
function todosBornes(){const o=[];comps.forEach(c=>CAT[c.t].bornes.forEach(b=>o.push(c.id+'.'+b.k)));return o}
/* cable con caída natural: sale del borne hacia su lado y cuelga un poco por su peso */
function curva(a,b){const A=posBorne(a),B=typeof b==='string'?posBorne(b):b,d=Math.hypot(B.x-A.x,B.y-A.y),k=Math.max(28,Math.min(110,d*.35)),g=Math.min(70,d*.18);
 const c1={x:A.x,y:A.y+A.dir*k+g},c2={x:B.x,y:B.y+(B.dir||1)*k+g};return'M'+A.x.toFixed(1)+' '+A.y.toFixed(1)+'C'+c1.x.toFixed(1)+' '+c1.y.toFixed(1)+' '+c2.x.toFixed(1)+' '+c2.y.toFixed(1)+' '+B.x.toFixed(1)+' '+B.y.toFixed(1)}

/* ---------- electricidad ---------- */
/* redes(o): une los bornes por cables y por polos cerrados; o permite probar otras posiciones ({S1:false}) */
function redes(o){o=o||{};const par={};todosBornes().forEach(t=>par[t]=t);
 const f=t=>par[t]===t?t:(par[t]=f(par[t]));const j=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[b]=a};
 cables.forEach(k=>j(k.a,k.b));
 comps.forEach(c=>{const k=CAT[c.t];if(!k.polos)return;const on=o[c.id]!==undefined?o[c.id]:c.on;if(on)k.polos.forEach(p=>j(c.id+'.'+p[0],c.id+'.'+p[1]))});
 const fuente=comps.find(c=>CAT[c.t].fuente),R=r=>fuente?f(fuente.id+'.'+r):null;
 return{f,R,une(b,rol){return!!fuente&&f(b)===R(rol)},corto(){return!!fuente&&(R('L')===R('N')||R('L')===R('PE'))}}}
function cargasPrendidas(n){if(apagon)return[];return comps.filter(c=>{const k=CAT[c.t];if(!k.carga)return false;const a=c.id+'.'+k.carga[0],b=c.id+'.'+k.carga[1];return(n.une(a,'L')&&n.une(b,'N'))||(n.une(a,'N')&&n.une(b,'L'))}).map(c=>c.id)}
/* cortocircuito: salta la térmica que lo corta; si ninguna lo corta, actúa la protección general (apagón) */
function protecciones(){let n=redes();if(apagon||!n.corto())return null;
 const qs=comps.filter(c=>CAT[c.t].proteccion&&c.on);
 for(const q of qs){if(!redes({[q.id]:false}).corto()){q.on=false;disparo=q.id;return{t:'disparo',q}}}
 apagon=true;return{t:'apagon'}}
/* qué cables llevan corriente: los que, si se quitan, apagan algo que estaba prendido */
function cablesConCorriente(n){const on=cargasPrendidas(n);if(!on.length)return new Set();const s=new Set(),orig=cables;
 for(let i=0;i<orig.length;i++){cables=orig.filter((_,j)=>j!==i);const m=redes();const sigue=cargasPrendidas(m);if(on.some(id=>!sigue.includes(id)))s.add(i)}cables=orig;return s}
function colorMal(){const n=redes();for(const k of cables){const r=n.f(k.a),L=n.R('L'),N=n.R('N'),P=n.R('PE');
  if(k.color==='tierra'&&r!==P&&(r===L||r===N))return'El verde y amarillo es solo para la tierra.';
  if(k.color==='celeste'&&(r===L||r===P))return'El celeste es solo para el neutro.';
  if(['marron','negro','rojo'].includes(k.color)&&(r===N||r===P))return'Para el neutro usá celeste y para la tierra verde y amarillo.';}
 return''}

/* ---------- sonido ---------- */
let actx=null;function audio(){if(!sonidoOn)return null;try{if(!actx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;actx=new A()}if(actx.state==='suspended')actx.resume();return actx}catch(e){return null}}
function tono(f,d,ty,v,f2){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime;o.type=ty||'sine';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v||.08,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d+.02)}
function ruido(d,v){const a=audio();if(!a)return;const b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);const s=a.createBufferSource(),g=a.createGain();g.gain.value=v||.2;s.buffer=b;s.connect(g).connect(a.destination);s.start()}
const SND={conecta(){tono(1400,.05,'square',.05);tono(2200,.04,'square',.03)},clic(){tono(900,.03,'square',.07);ruido(.03,.15)},
 salta(){ruido(.25,.5);tono(140,.25,'sawtooth',.14,60)},error(){tono(220,.15,'square',.06,150)},quita(){tono(500,.06,'triangle',.06,300)}};

/* ---------- dibujo ---------- */
const COL=Object.fromEntries(COLORES.map(c=>[c[0],c[2]]));
const img=(c)=>{const k=CAT[c.t],n=typeof k.img==='function'?k.img(c):k.img;return'realista/img/'+n+'.'+(k.ext||'svg')};
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function defs(){return`<defs>
<pattern id="chapa" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#c9ccd0"/><circle cx="12" cy="12" r="3.2" fill="#9aa0a6"/><circle cx="12" cy="12" r="2.4" fill="#5d636a"/></pattern>
<linearGradient id="riel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#b8bec5"/><stop offset="1" stop-color="#8b929a"/></linearGradient>
<radialGradient id="tor" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c7ccd2"/><stop offset="1" stop-color="#666c73"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd25a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient>
<filter id="sombra" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="6" stdDeviation="4" flood-color="#000" flood-opacity=".45"/></filter>
</defs>`}
function fondo(){return`<rect x="-2000" y="-2000" width="5000" height="5000" fill="#2a3038"/><rect x="0" y="0" width="${W0}" height="${H0}" rx="10" fill="url(#chapa)"/><rect x="0" y="0" width="${W0}" height="${H0}" rx="10" fill="none" stroke="#7b828a" stroke-width="6"/>`}
function dibCable(k,i,corr){const d=curva(k.a,k.b),c=COL[k.color],sel=i===selCable;
 let s=`<g class="cab${sel?' sel':''}" data-w="${i}"><path d="${d}" fill="none" stroke="transparent" stroke-width="22"/><path d="${d}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="9" transform="translate(3 6)"/><path class="base" d="${d}" fill="none" stroke="#111" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
 if(k.color==='tierra')s+=`<path d="${d}" fill="none" stroke="#f2d13c" stroke-width="7" stroke-dasharray="12 12"/>`;
 s+=`<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" transform="translate(-1 -1.6)"/>`;
 if(sel)s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>`;
 if(corr&&flujoOn)s+=`<path class="flujo" d="${d}"/>`;
 return s+'</g>'}
function dibPunta(id){const p=posBorne(id);return`<rect x="${(p.x-2.5).toFixed(1)}" y="${(p.y+(p.dir>0?2:-14)).toFixed(1)}" width="5" height="12" rx="1.5" fill="#d9894a" stroke="#8a4b1f" stroke-width=".8"/>`}
function dibBorne(id){const p=posBorne(id),r=borneDef(id),foto=CAT[r.c.t].foto,cls='borne'+(selBorne===id?' sel':'');
 const t=foto?`<circle r="9" fill="none" stroke="#ffd43b" stroke-opacity=".5" stroke-width="1.5"/>`:`<circle r="8.5" fill="url(#tor)" stroke="#4d5359" stroke-width="1"/><path d="M-5.5 -1.2h11v2.4h-11z" fill="#3b4045" transform="rotate(${(id.length*37)%180})"/>`;
 return`<g class="${cls}" data-b="${esc(id)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><circle r="20" fill="transparent"/>${t}<circle class="aro" r="13"/><text y="${p.dir>0?-12:20}" text-anchor="middle" font-size="9" font-weight="700" fill="#1b1f24" stroke="#fff" stroke-width="2.5" paint-order="stroke" font-family="system-ui,Arial">${esc(r.d.et||r.d.k)}</text></g>`}
function dibComp(c,on){const k=CAT[c.t];let s=`<g data-c="${c.id}" transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})">`;
 if(k.carga&&on.includes(c.id))s+=`<circle cx="${k.w/2}" cy="${k.h*.3}" r="${k.w*1.15}" fill="url(#halo)" pointer-events="none"/>`;
 s+=`<g class="cuerpo" filter="url(#sombra)"><image href="${img(c)}" width="${k.w}" height="${k.h}"/></g>`;
 if(k.control){const z=k.control;s+=`<rect class="ctl" data-ctl="${c.id}" x="${z.x*k.w}" y="${z.y*k.h}" width="${z.w*k.w}" height="${z.h*k.h}" rx="6" fill="transparent"><title>Tocá la ${z.txt}</title></rect>`}
 s+=`<text x="${k.w/2}" y="${k.h+(k.bornes.some(b=>b.y>.8)?30:14)}" text-anchor="middle" font-size="12" font-weight="700" fill="#14181d" stroke="#e8ebee" stroke-width="3" paint-order="stroke" font-family="system-ui,Arial">${esc(c.id)} · ${esc(k.nombre)}</text>`;
 return s+'</g>'}
const pintar=SIM.escenario(svg);let ultimoN=null,ultimoOn=[];
function dibujar(prev){const n=redes(),on=cargasPrendidas(n),corr=cablesConCorriente(n);ultimoN=n;ultimoOn=on;
 let s=defs()+fondo()+`<rect x="40" y="215" width="320" height="20" rx="3" fill="url(#riel)" stroke="#6f767e"/>`;
 comps.forEach(c=>s+=dibComp(c,on));
 cables.forEach((k,i)=>s+=dibCable(k,i,corr.has(i)));
 cables.forEach(k=>{s+=dibPunta(k.a)+dibPunta(k.b)});
 todosBornes().forEach(id=>s+=dibBorne(id));
 if(prev)s+=`<path d="${prev}" fill="none" stroke="${COL[color]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 8" opacity=".85" pointer-events="none"/>`;
 pintar(s)}

/* ---------- mensajes ---------- */
let cartel=null;
function revisar(){
 const ctx={cables,apagon,disparo,st:id=>cm[id],colorMal,corto:o=>redes(o).corto(),
  nets:o=>{const m=redes(o);return{une:(b,r)=>!apagon&&m.une(b,r)}}};
 const r=E.check(ctx),el=$('#msg');el.className='msg '+(r.cls||'')+(el.classList.contains('mini')?' mini':'');$('#msgH').textContent=r.head;$('#msgT').textContent=r.text;
 const b=$('#msgB');b.innerHTML='';if(apagon){const x=document.createElement('button');x.textContent='Reponer la red';x.onclick=()=>{if(redes().corto()){SND.error();aviso('Todavía hay un cortocircuito: quitá primero el cable mal puesto.');return}apagon=false;disparo=false;SND.clic();todo()};b.append(x)}
 if(r.done&&!revisar.ok){revisar.ok=true;tono(660,.12,'sine',.07);setTimeout(()=>tono(880,.18,'sine',.07),120)}if(!r.done)revisar.ok=false}
let tmInfo=0;function aviso(t,ms){const i=$('#info');i.textContent=t;i.hidden=false;clearTimeout(tmInfo);tmInfo=setTimeout(()=>i.hidden=true,ms||2600)}
function todo(prev){const ev=protecciones();if(ev){SND.salta();const w=$('#wrap');w.classList.remove('sacude');void w.offsetWidth;w.classList.add('sacude');if(navigator.vibrate)try{navigator.vibrate([60,40,90])}catch(e){}
 aviso(ev.t==='disparo'?'¡Clac! Saltó la térmica '+ev.q.id+' por un cortocircuito.':'¡Cortocircuito antes de la térmica! Se cortó la luz de toda la casa.',3600)}
 dibujar(prev);revisar();$('#bBorrar').disabled=selCable<0;$('#bDeshacer').disabled=!cables.length;guardar()}

/* ---------- vista (acercar y mover) ---------- */
let vb={x:-20,y:-20,w:W0+40,h:H0+40};
function ponerVista(){svg.setAttribute('viewBox',vb.x.toFixed(1)+' '+vb.y.toFixed(1)+' '+vb.w.toFixed(1)+' '+vb.h.toFixed(1))}
function limitar(){vb.w=Math.max(220,Math.min(W0*1.6,vb.w));vb.h=vb.w*(H0+40)/(W0+40);vb.x=Math.max(-300,Math.min(W0+300-vb.w,vb.x));vb.y=Math.max(-300,Math.min(H0+300-vb.h,vb.y))}
function aSvg(cx,cy){const m=svg.getScreenCTM();if(!m)return{x:0,y:0};const p=svg.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(m.inverse())}
function escala(){const m=svg.getScreenCTM();return m&&m.a?m.a:1}
function zoom(f,cx,cy){const p=aSvg(cx,cy);vb.w*=f;vb.h*=f;vb.x=p.x-(p.x-vb.x)*f;vb.y=p.y-(p.y-vb.y)*f;limitar();ponerVista()}
svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:1/1.12,e.clientX,e.clientY)},{passive:false});

/* ---------- toques ---------- */
const punteros=new Map();let gesto=null,pinza=null;
function bornesCerca(p,excluir){let best=null,bd=30/Math.max(.5,escala())+8;todosBornes().forEach(id=>{if(id===excluir)return;const q=posBorne(id),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=id}});return best}
function conectar(a,b){if(!a||!b||a===b)return false;
 if(cables.some(k=>(k.a===a&&k.b===b)||(k.a===b&&k.b===a))){SND.error();aviso('Esos dos bornes ya están unidos.');return false}
 const enA=cables.filter(k=>k.a===a||k.b===a).length,enB=cables.filter(k=>k.a===b||k.b===b).length;
 if(enA>=3||enB>=3){SND.error();aviso('En un borne entran como mucho tres cables. Usá otro punto de la misma red.');return false}
 cables.push({a,b,color});ultimo=cables.length-1;selCable=-1;SND.conecta();return true}
svg.addEventListener('pointerdown',e=>{
 try{svg.setPointerCapture(e.pointerId)}catch(_){}
 punteros.set(e.pointerId,{x:e.clientX,y:e.clientY});audio();
 if(punteros.size===2){const [a,b]=[...punteros.values()];pinza={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};gesto=null;dibujar();return}
 const p=aSvg(e.clientX,e.clientY),t=e.target;
 const gb=t.closest('[data-b]'),gc=t.closest('[data-ctl]'),gw=t.closest('[data-w]'),gco=t.closest('[data-c]');
 if(gb){gesto={tipo:'cable',id:e.pointerId,de:gb.dataset.b,x0:e.clientX,y0:e.clientY,mov:false};return}
 if(gw){selCable=+gw.dataset.w;selBorne=null;SND.clic();todo();gesto=null;return}
 if(gco){const c=cm[gco.dataset.c];gesto={tipo:'pieza',id:e.pointerId,c,dx:p.x-c.x,dy:p.y-c.y,x0:e.clientX,y0:e.clientY,mov:false,ctl:gc?gc.dataset.ctl:null};return}
 gesto={tipo:'fondo',id:e.pointerId,x0:e.clientX,y0:e.clientY,vb:{...vb},mov:false};
});
svg.addEventListener('pointermove',e=>{
 if(!punteros.has(e.pointerId))return;punteros.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinza&&punteros.size>=2){const [a,b]=[...punteros.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>10){zoom(pinza.d/d,(a.x+b.x)/2,(a.y+b.y)/2);pinza.d=d}return}
 if(!gesto||gesto.id!==e.pointerId)return;
 const mov=Math.hypot(e.clientX-gesto.x0,e.clientY-gesto.y0)>7;if(mov)gesto.mov=true;if(!gesto.mov)return;
 const p=aSvg(e.clientX,e.clientY);
 if(gesto.tipo==='cable'){const cerca=bornesCerca(p,gesto.de);const dest=cerca?posBorne(cerca):{x:p.x,y:p.y,dir:-1};dibujar(curva(gesto.de,dest));svg.querySelectorAll('.borne.cerca').forEach(x=>x.classList.remove('cerca'));if(cerca){const g=svg.querySelector('[data-b="'+cerca+'"]');if(g)g.classList.add('cerca')}}
 else if(gesto.tipo==='pieza'){const c=gesto.c,k=CAT[c.t];c.x=Math.max(-k.w*.4,Math.min(W0-k.w*.6,p.x-gesto.dx));c.y=Math.max(-k.h*.3,Math.min(H0-k.h*.6,p.y-gesto.dy));dibujar()}
 else if(gesto.tipo==='fondo'){const s=escala();vb.x=gesto.vb.x-(e.clientX-gesto.x0)/s;vb.y=gesto.vb.y-(e.clientY-gesto.y0)/s;limitar();ponerVista()}
});
function fin(e){if(!punteros.has(e.pointerId))return;punteros.delete(e.pointerId);if(punteros.size<2)pinza=null;
 if(!gesto||gesto.id!==e.pointerId)return;const g=gesto;gesto=null;const p=aSvg(e.clientX,e.clientY);
 if(g.tipo==='cable'){
  if(g.mov){const dest=bornesCerca(p,g.de);if(dest)conectar(g.de,dest);else SND.error();selBorne=null;todo();return}
  if(selBorne&&selBorne!==g.de){conectar(selBorne,g.de);selBorne=null;todo();return}
  selBorne=selBorne===g.de?null:g.de;if(selBorne){SND.clic();aviso('Ahora tocá el otro borne para tender el cable.')}dibujar();return}
 if(g.tipo==='pieza'){if(!g.mov&&g.ctl){accionar(cm[g.ctl]);return}if(!g.mov){mostrarInfo(g.c);return}todo();return}
 if(g.tipo==='fondo'&&!g.mov){if(selCable>=0||selBorne){selCable=-1;selBorne=null;todo()}}}
svg.addEventListener('pointerup',fin);svg.addEventListener('pointercancel',e=>{punteros.delete(e.pointerId);pinza=null;gesto=null;dibujar()});
function accionar(c){const k=CAT[c.t];if(!k.polos)return;
 if(k.proteccion&&!c.on&&apagon){SND.error();aviso('No hay tensión: primero reponé la red.');return}
 c.on=!c.on;if(k.proteccion&&c.on)disparo=false;SND.clic();
 todo()}
function mostrarInfo(c){const k=CAT[c.t];aviso(k.nombre+': '+k.info,4200)}

/* ---------- barra ---------- */
function armarColores(){const el=$('#cols');el.innerHTML='';COLORES.forEach(([k,n,c])=>{const b=document.createElement('button');if(k==='tierra')b.className='tierra';else b.style.background=c;b.title=n;b.setAttribute('aria-label','Cable '+n);b.setAttribute('aria-pressed',String(k===color));b.onclick=()=>{color=k;tono(700+COLORES.findIndex(x=>x[0]===k)*90,.05,'sine',.05);el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(selCable>=0){cables[selCable].color=k;todo()}};el.append(b)})}
$('#bBorrar').onclick=()=>{if(selCable<0)return;cables.splice(selCable,1);selCable=-1;SND.quita();todo()};
$('#bDeshacer').onclick=()=>{if(!cables.length)return;cables.pop();selCable=-1;SND.quita();todo()};
$('#bFlujo').onclick=()=>{flujoOn=!flujoOn;$('#bFlujo').setAttribute('aria-pressed',String(flujoOn));dibujar()};
$('#bSonido').onclick=()=>{sonidoOn=!sonidoOn;$('#bSonido').setAttribute('aria-pressed',String(sonidoOn))};
$('#bReiniciar').onclick=()=>{if(cables.length&&!confirmarReinicio())return;nuevo();selCable=-1;selBorne=null;vb={x:-20,y:-20,w:W0+40,h:H0+40};ponerVista();todo()};
function confirmarReinicio(){const b=$('#bReiniciar');if(b.dataset.seguro){delete b.dataset.seguro;return true}b.dataset.seguro='1';aviso('Tocá ↻ otra vez para quitar todos los cables y empezar de nuevo.');setTimeout(()=>delete b.dataset.seguro,3000);return false}
$('#bVolver').onclick=()=>{if(history.length>1&&document.referrer&&new URL(document.referrer).origin===location.origin)history.back();else location.href='circuito-redes.html?c='+encodeURIComponent(ID)};
$('#bAyuda').onclick=()=>{$('#ayuda').hidden=false};$('#ayOk').onclick=()=>{$('#ayuda').hidden=true};
$('#msgX').onclick=()=>{const m=$('#msg');m.classList.toggle('mini');$('#msgX').textContent=m.classList.contains('mini')?'+':'–'};
document.addEventListener('keydown',e=>{if((e.key==='Delete'||e.key==='Backspace')&&selCable>=0){$('#bBorrar').onclick()}if(e.key==='Escape'){selBorne=null;selCable=-1;$('#ayuda').hidden=true;todo()}});

/* ---------- inicio ---------- */
document.title=E.titulo;$('#tit').textContent=E.titulo;$('#ayC').textContent=E.consigna;
armarColores();cargar();ponerVista();if(innerHeight<520){$('#msg').classList.add('mini');$('#msgX').textContent='+'}todo();
if(!SIM.leerJSON('realista:visto',v=>v===1,0)){$('#ayuda').hidden=false;SIM.guardar('realista:visto','1')}
})();
