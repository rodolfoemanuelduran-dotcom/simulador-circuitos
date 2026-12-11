/* Piel «Cableado realista»: cada pieza se dibuja con su foto (sin fondo) y sus cables de conexión.
   La lógica del circuito no cambia: los bornes siguen en el mismo lugar y los cables cortos
   salen de los tornillos de la foto hasta cada borne. Se activa con ?real=1 en circuito-redes.html. */
window.REALSKIN=(function(){
 const B='real/';
 /* img, ancho y alto de la foto en px, ancho en el tablero (w), centro (cx,cy), tornillos (fracción de la foto),
    salida del cable desde el tornillo (down/up/side) y tipo de cable (rol = colores de instalación, metal = patas). */
 const P={
  bat:{img:'bateria',iw:304,ih:268,w:104,cx:0,cy:0,pins:{p:[.11,.07],n:[.88,.07]},out:'up',lead:'pol',ty:116,hy:-84,hh:228},
  sw:{img:'llave',iw:216,ih:338,w:64,cx:0,cy:-6,pins:{a:[.30,.83],b:[.70,.83]},out:'down',lead:'rol',ty:58,hy:-66,hh:150},
  sw3:{img:'llave3',iw:268,ih:294,w:88,cx:0,cy:-6,pins:{c:[.29,.83],a:[.50,.83],b:[.71,.83]},out:'down',lead:'rol',ty:60,hy:-66,hh:150},
  lamp:{img:'foco',iw:164,ih:354,w:48,cx:0,cy:-12,pins:{a:[.13,.79],b:[.87,.79]},out:'down',lead:'rol',ty:58,hy:-70,hh:150},
  led:{img:'led',iw:268,ih:162,w:104,cx:0,cy:-4,pins:{a:[.18,.55],k:[.82,.55]},out:'side',lead:'metal'},
  res:{img:'resistor',iw:356,ih:90,w:112,cx:0,cy:0,pins:{a:[.13,.35],b:[.87,.35]},out:'side',lead:'metal'},
  fuse:{img:'fusible',iw:316,ih:110,w:112,cx:0,cy:0,pins:{a:[.13,.25],b:[.87,.25]},out:'side',lead:'rol'},
  dcm:{img:'motorcc',iw:238,ih:292,w:84,cx:4,cy:-6,pins:{a:[.24,.83],b:[.70,.83]},out:'down',lead:'pol',ty:70,hy:-76,hh:164},
  buz:{img:'zumbador',iw:242,ih:330,w:76,cx:0,cy:-8,pins:{a:[.30,.82],b:[.70,.82]},out:'down',lead:'pol',ty:60,hy:-70,hh:152},
  cal:{img:'calefactor',iw:372,ih:106,w:120,cx:0,cy:0,pins:{a:[.08,.25],b:[.92,.25]},out:'side',lead:'rol',ty:44},
  toma:{img:'toma',iw:296,ih:306,w:100,cx:10,cy:-4,pins:{L:[.28,.86],N:[.50,.86],PE:[.72,.86]},out:'down',lead:'rol'},
  rod:{img:'jabalina',iw:48,ih:380,w:16,cx:0,cy:12,pins:{p:[.5,.04]},out:'up',lead:'rol',ty:94,hy:-62,hh:170},
  src:{img:'tablero',iw:224,ih:332,w:110,cx:-4,cy:0,pins:{L:[.42,.73],N:[.52,.73],PE:[.62,.73]},out:'down',lead:'rol',ty:102},
  motor:{img:'motor1f',iw:220,ih:254,w:92,cx:0,cy:-2,pins:{},lead:'rol'}
 };
 const n=v=>(+v).toFixed(1);
 function geo(t){const p=P[t];if(!p)return null;const h=p.w*p.ih/p.iw;return{p,w:p.w,h,x0:p.cx-p.w/2,y0:p.cy-h/2}}
 function pin(g,f,k,flip){const q=g.p.pins[k];if(!q)return null;let x=g.x0+q[0]*g.w;if(flip)x=-x;return{x,y:g.y0+q[1]*g.h}}
 /* color del cable corto según la instalación real */
 function leadCol(p,c,d,AC){
  if(p.lead==='metal')return{c:'#c3c9d1',w:3.2,metal:1};
  if(AC){const r=d.role;return r==='L'?{c:'#7a3f17',w:5.5}:r==='N'?{c:'#2671c9',w:5.5}:{c:'#2f9d3e',w:5.5,pe:1}}
  const pos=(c.t==='bat'&&d.k==='p')||((c.t==='dcm'||c.t==='buz')&&d.k==='a');
  if(p.lead==='pol')return pos?{c:'#cf2a2a',w:5}:{c:'#1d2025',w:5};
  return{c:'#30353c',w:5};
 }
 function lead(a,d,out,lc){
  const t={x:d.x,y:d.y},k=Math.max(14,Math.min(46,Math.hypot(t.x-a.x,t.y-a.y)*.45));
  const o=out==='up'?{x:0,y:-1}:out==='side'?{x:Math.sign(a.x)||1,y:0}:{x:0,y:1};
  const c1={x:a.x+o.x*k,y:a.y+o.y*k},c2={x:t.x-d.dx*k*.8,y:t.y-d.dy*k*.8+(d.dy?0:8)};
  const p=`M${n(a.x)} ${n(a.y)}C${n(c1.x)} ${n(c1.y)} ${n(c2.x)} ${n(c2.y)} ${n(t.x)} ${n(t.y)}`;
  let s=`<path d="${p}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${lc.w+3}" stroke-linecap="round" transform="translate(1.5 3)"/>`+
   `<path d="${p}" fill="none" stroke="${lc.c}" stroke-width="${lc.w}" stroke-linecap="round"/>`;
  if(lc.pe)s+=`<path d="${p}" fill="none" stroke="#e8cf2e" stroke-width="${lc.w*.45}" stroke-dasharray="7 7"/>`;
  s+=`<path d="${p}" fill="none" stroke="#fff" stroke-opacity="${lc.metal?.55:.22}" stroke-width="${lc.metal?1.1:1.6}" stroke-linecap="round" transform="translate(-.8 -1)"/>`;
  return s;
 }
 function img(g,flip){const p=g.p;return`<image href="${B}${p.img}.png" x="${n(g.x0)}" y="${n(g.y0)}" width="${n(g.w)}" height="${n(g.h)}" preserveAspectRatio="none"${flip?' transform="scale(-1 1)"':''} style="filter:drop-shadow(2px 5px 4px rgba(0,0,0,.55))"/>`}
 /* zona de la foto en coordenadas del tablero (fracciones) */
 const Z=(g,fx,fy,flip)=>({x:(flip?-1:1)*(g.x0+fx*g.w),y:g.y0+fy*g.h});
 function body(c,r,o){
  if(c.t==='box')return caja(c);
  const g=geo(c.t);if(!g)return null;if(c.t==='sw4')return null;
  const flip=c.t==='sw3'&&c.flip,bk=!!o.bk,AC=!!o.AC;let s='';
  /* cables cortos detrás de la pieza, del tornillo al borne */
  (c.defs||[]).forEach(d=>{const a=pin(g,0,d.k,flip);if(a)s+=lead(a,d,g.p.out,leadCol(g.p,c,d,AC))});
  s+=img(g,flip);
  const lv=r?Math.max(0,+r.level||0):0,cur=!!(r&&Math.abs(r.i)>1e-4&&!bk);
  switch(c.t){
   case'bat':{const z=Z(g,.5,.3);s+=`<rect x="${n(z.x-24)}" y="${n(z.y-12)}" width="48" height="22" rx="3" fill="#15171a"/><text x="${n(z.x)}" y="${n(z.y+5)}" text-anchor="middle" style="font:800 15px system-ui,sans-serif;fill:#f4f4f4">${String(c.v).replace('.',',')}V</text>`;break}
   case'sw':case'sw3':{const on=!!o.on,a=Z(g,.24,.08,flip),b=Z(g,.76,.54,flip),x=Math.min(a.x,b.x),w=Math.abs(b.x-a.x),hh=(b.y-a.y)/2,y=on?a.y:a.y+hh;
    s+=`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(hh)}" rx="3" fill="#000" opacity=".16"/><rect x="${n(x+3)}" y="${n(on?a.y+hh-3:a.y+hh)}" width="${n(w-6)}" height="3" fill="#fff" opacity=".5"/>`;
    const st=c.t==='sw'?(on?'CERRADA':'ABIERTA'):'POS. '+(on?2:1),fs=o.mov?13:11,bw=st.length*fs*.7+12,bh=fs+6,z=Z(g,.5,.655);
    s+=`<rect data-sw="1" x="${n(-g.w/2-8)}" y="${n(g.y0-4)}" width="${n(g.w+16)}" height="${n(g.h*.62)}" fill="transparent" style="cursor:pointer"/><g pointer-events="none"><rect x="${n(z.x-bw/2)}" y="${n(z.y-bh/2)}" width="${n(bw)}" height="${n(bh)}" rx="${n(bh/2)}" fill="${c.t==='sw3'?'#2d6cb0':on?'#1d8a4b':'#3a424c'}" stroke="#0d1013" stroke-opacity=".5"/><text class="rb" x="${n(z.x)}" y="${n(z.y+fs*.36)}">${st}</text></g>`;break}
   case'lamp':{const z=Z(g,.5,.22),v=Math.sqrt(lv);
    if(bk)s+=`<circle cx="${n(z.x)}" cy="${n(z.y)}" r="21" fill="#2a2a2a" opacity=".55"/><path d="M${n(z.x-9)} ${n(z.y-8)}l7 6-4 5 9 6" fill="none" stroke="#111" stroke-width="2"/>`;
    else if(lv>.01)s+=`<circle cx="${n(z.x)}" cy="${n(z.y)}" r="${n(30+46*v)}" fill="url(#rlGlow)" opacity="${n(.35+.6*v)}" pointer-events="none"/><circle cx="${n(z.x)}" cy="${n(z.y)}" r="20" fill="#fff6c8" opacity="${n(.25+.6*v)}"/><path d="M${n(z.x-7)} ${n(z.y+4)}q3.5 -10 7 0t7 0" fill="none" stroke="#ffb02e" stroke-width="2.4" opacity="${n(.4+.6*v)}"/>`;break}
   case'led':{const z=Z(g,.5,.12),on=lv>.02&&!bk;
    if(on)s+=`<circle cx="${n(z.x)}" cy="${n(z.y)}" r="${n(26+36*lv)}" fill="url(#glowR)" opacity="${n(.5+.5*Math.min(1,lv))}" pointer-events="none"/><circle cx="${n(z.x)}" cy="${n(z.y+2)}" r="9" fill="#ff8a80" opacity=".8"/>`;
    if(bk)s+=`<circle cx="${n(z.x)}" cy="${n(z.y+3)}" r="11" fill="#222" opacity=".6"/>`;{const A=Z(g,.12,1),K=Z(g,.88,1);s+=`<text class="rm" x="${n(A.x)}" y="${n(A.y+15)}" style="fill:#ff9b8f">A +</text><text class="rm" x="${n(K.x)}" y="${n(K.y+15)}" style="fill:#8fd3ff">K −</text>`}break}
   case'res':{const cols=o.bands||[];[.4085,.4640,.5255].forEach((f,i)=>{if(!cols[i])return;const a=Z(g,f-.015,0),b=Z(g,f+.015,.41);s+=`<rect x="${n(a.x)}" y="${n(a.y)}" width="${n(b.x-a.x)}" height="${n(b.y-a.y)}" fill="${cols[i]}"/><rect x="${n(a.x)}" y="${n(a.y)}" width="${n(b.x-a.x)}" height="${n(b.y-a.y)}" fill="url(#rlBand)"/>`});break}
   case'fuse':{const z=Z(g,.5,.25),I=r?Math.abs(r.i):0;
    if(bk)s+=`<ellipse cx="${n(z.x)}" cy="${n(z.y)}" rx="20" ry="7" fill="#1b1b1b" opacity=".8"/><text class="rm" y="-22" style="fill:#ff9a9a">QUEMADO</text>`;
    else if(I>c.amp*.8)s+=`<ellipse cx="${n(z.x)}" cy="${n(z.y)}" rx="26" ry="9" fill="#ff8a2a" opacity=".55"/>`;break}
   case'dcm':{const z=Z(g,.5,.3),run=lv>.03&&!bk,dur=Math.max(.08,.6/(.3+lv)).toFixed(2),rev=r&&r.dir<0;
    if(run)s+=`<circle cx="${n(z.x)}" cy="${n(z.y)}" r="40" fill="#d8dde3" opacity=".55" filter="url(#fB3)"/><g transform="translate(${n(z.x)} ${n(z.y)})"><g class="spin" style="animation-duration:${dur}s${rev?';animation-direction:reverse':''}"><ellipse rx="40" ry="7" fill="#e53935" opacity=".45"/><ellipse rx="7" ry="40" fill="#e53935" opacity=".25"/><circle r="5" fill="#b71c1c"/></g></g>`;break}
   case'buz':{const z=Z(g,.78,.22);if(lv>.5&&!bk)s+=`<g fill="none" stroke="#ffd43b" stroke-width="3" stroke-linecap="round" class="snd"><path d="M${n(z.x)} ${n(z.y-10)}q8 10 0 20"/><path d="M${n(z.x+8)} ${n(z.y-16)}q12 16 0 32" opacity=".7"/><path d="M${n(z.x+16)} ${n(z.y-22)}q16 22 0 44" opacity=".45"/></g>`;break}
   case'cal':{const v=Math.min(1,Math.sqrt(Math.min(1.25,lv)));if(v>.15&&!bk){const a=Z(g,.14,.18),b=Z(g,.86,.86);s+=`<rect x="${n(a.x)}" y="${n(a.y)}" width="${n(b.x-a.x)}" height="${n(b.y-a.y)}" rx="8" fill="#ff5a1e" opacity="${n(.2+.45*v)}" style="mix-blend-mode:screen"/><rect x="${n(a.x-6)}" y="${n(a.y-8)}" width="${n(b.x-a.x+12)}" height="${n(b.y-a.y+16)}" rx="14" fill="#ff7a2a" opacity="${n(.18*v)}" filter="url(#fB3)"/>`}break}
   case'toma':{if(o.plugged){const z=Z(g,.5,.32);s+=`<circle cx="${n(z.x)}" cy="${n(z.y+18)}" r="5" fill="#37c870"/>`}break}
   case'motor':{const z=Z(g,.5,.62),run=lv>.01;
    if(run)s+=`<g transform="translate(${n(z.x)} ${n(z.y)})"><circle r="30" fill="#cfd5dc" opacity=".35" filter="url(#fB3)"/><g class="spin" style="animation-duration:.25s"><path d="M0 -26L4 0 0 26-4 0ZM-26 0L0 4 26 0 0-4Z" fill="#fff" opacity=".45"/></g></g>`;
    s+=`<text class="rm" y="${n(g.y0-8)}" style="fill:${run?'var(--tvc)':'var(--mu)'}">${run?'MOTOR EN MARCHA':o.plugTo?'SIN ALIMENTACIÓN':'MOTOR · 220 V'}</text>`;break}
  }
  return s;
 }
 /* caja de empalme octogonal de chapa galvanizada, con una bornera por fila (L, N, PE) */
 function caja(c){
  const w=c.w||280,h=c.rows.length*58+54,k=h*.24,X=w/2,Y=h/2,oct=(x,y,q)=>`M${n(-x+q)} ${n(-y)}H${n(x-q)}L${n(x)} ${n(-y+q)}V${n(y-q)}L${n(x-q)} ${n(y)}H${n(-x+q)}L${n(-x)} ${n(y-q)}V${n(-y+q)}Z`;
  let s=`<path d="${oct(X,Y,k)}" fill="#000" opacity=".35" transform="translate(3 6)" filter="url(#fB3)"/><path d="${oct(X,Y,k)}" fill="url(#rlMet)" stroke="#5b636c" stroke-width="2"/><path d="${oct(X-12,Y-12,k-5)}" fill="#3a4047" stroke="#262a2f" stroke-width="2"/>`;
  [[-X*.45,-Y+6],[X*.45,-Y+6],[-X*.45,Y-6],[X*.45,Y-6]].forEach(([x,y])=>{s+=`<ellipse cx="${n(x)}" cy="${n(y)}" rx="13" ry="4" fill="#4a5058"/>`});
  [[-X+28,-Y+28],[X-28,-Y+28],[-X+28,Y-28],[X-28,Y-28]].forEach(([x,y])=>{s+=`<circle cx="${n(x)}" cy="${n(y)}" r="5" fill="#b9c0c8" stroke="#6b737c"/><path d="M${n(x-3)} ${n(y)}h6" stroke="#5b636c" stroke-width="1.4"/>`});
  const col={L:'#7a3f17',N:'#2671c9',PE:'#2f9d3e'};
  c.rows.forEach((row,ri)=>{const y=(ri-(c.rows.length-1)/2)*58,half=(row.t.length-1)*31+24;
   s+=`<rect x="${n(-half)}" y="${n(y-15)}" width="${n(half*2)}" height="30" rx="5" fill="#e6e1d3" stroke="#a9a28f"/><rect x="${n(-half)}" y="${n(y-15)}" width="${n(half*2)}" height="5" rx="2" fill="${col[row.role]||'#888'}"/>`;
   for(let i=0;i<row.t.length-1;i++){const x=(i-(row.t.length-1)/2)*62+31;s+=`<rect x="${n(x-6)}" y="${n(y-4)}" width="12" height="8" rx="2" fill="#c9a24a" stroke="#8a6a24" stroke-width=".8"/>`}
   s+=`<text class="rm" x="${n(-X+30)}" y="${n(y+5)}" style="fill:${row.role==='L'?'#e3a36c':row.role==='N'?'#8fc4ff':'#7fe08f'}">${row.label}</text>`});
  return s;
 }
 /* posición del agujero del tomacorriente, para enchufar la ficha */
 function plugHole(c){const g=geo('toma'),z=Z(g,.5,.32);return{x:c.fx+0,dx:z.x,dy:z.y+4}}
 /* geometría del rótulo y del área para tocar la pieza */
 function lab(t){const p=P[t];if(!p)return null;return{ty:p.ty,hy:p.hy,hh:p.hh}}
 const DEFS=`<linearGradient id="rlMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3cad2"/><stop offset=".5" stop-color="#8d969f"/><stop offset="1" stop-color="#b1b8c0"/></linearGradient><linearGradient id="rlBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient><radialGradient id="rlGlow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd25a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient>`+
  `<pattern id="realp" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#2c3137"/><circle cx="14" cy="14" r="3.2" fill="#15181c"/><circle cx="14.6" cy="14.8" r="3.2" fill="none" stroke="#464d55" stroke-width=".8"/></pattern>`;
 /* lugar que ocupa cada pieza (foto + rótulo), para encuadrar el tablero en el teléfono y al arrastrar */
 const EXT={sw:[-64,64,-62,80],sw3:[-64,64,-62,82],lamp:[-64,64,-66,80],buz:[-64,64,-62,82],dcm:[-66,84,-58,92],cal:[-64,64,-34,66],rod:[-44,44,-56,116],src:[-60,64,-86,124],toma:[-64,64,-78,116],bat:[-56,56,-76,138],led:[-64,64,-48,72]};
 return{P,geo,body,lab,plugHole,DEFS,EXT,imgs:Object.values(P).map(p=>B+p.img+'.png')};
})();
