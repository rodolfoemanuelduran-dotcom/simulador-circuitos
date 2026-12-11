/* Imágenes "así es de verdad": dibujos propios (SVG, sin marcas) de cómo se ve cada componente en la vida real.
   - REAL.lista: catálogo {id:{t,d}}; cada dibujo está en reales/<id>.svg
   - REAL.redes(c,ac), REAL.porParte(id,partes), REAL.porComponente(cid): qué dibujo corresponde a cada pieza del simulador
   - REAL.boton(id) y REAL.miniaturas(ids): HTML para los paneles; un toque abre la imagen grande (se carga recién ahí). */
window.REAL=(function(){
const lista={
 'contactor':{t:'Contactor tripolar',d:'Caja plástica que se monta en riel DIN. Arriba entran las fases (1/L1, 3/L2, 5/L3) y abajo salen al motor (2/T1, 4/T2, 6/T3). La bobina se conecta en A1 y A2, y al costado o arriba lleva contactos auxiliares (13-14 NA, 21-22 NC).'},
 'rele-termico':{t:'Relé térmico',d:'Se enchufa debajo del contactor con sus tres patas de cobre. Al frente tiene la perilla para ajustar la corriente del motor, el botón de rearme (RESET) y los contactos 95-96 (NC) y 97-98 (NA).'},
 'guardamotor':{t:'Guardamotor',d:'Interruptor para motores con protección térmica y magnética en un solo aparato. Se reconoce por la perilla de ajuste de corriente y por la palanca o los botones de marcha (I) y parada (O).'},
 'termomagnetica':{t:'Llave termomagnética',d:'Módulo angosto para riel DIN con una palanca por polo. En el frente figuran la curva y la corriente (por ejemplo C16) y el poder de corte en un recuadro (por ejemplo 3000 o 4500).'},
 'diferencial':{t:'Interruptor diferencial',d:'Parecido a la termomagnética pero más ancho (2 o 4 módulos) y con el botón de prueba T. En el frente indica la sensibilidad: 30 mA para proteger a las personas.'},
 'temporizador':{t:'Relé de tiempo (temporizador)',d:'Módulo para riel DIN con perillas para elegir la escala y el tiempo, y luces que indican alimentación y salida. Sus bornes son A1-A2 (alimentación) y 15-16-18 (contacto conmutado).'},
 'rele-auxiliar':{t:'Relé auxiliar',d:'Como un contactor chico: no maneja el motor sino señales del circuito de mando. Tiene bobina A1-A2 y varios contactos auxiliares.'},
 'portafusibles':{t:'Seccionador portafusibles',d:'Base para riel DIN con tapas que se abren como un cajón para sacar o poner el fusible cilíndrico. Permite cortar y proteger cada fase.'},
 'bornera':{t:'Borneras en riel DIN',d:'Bloques de colores donde se unen los cables que entran y salen del tablero: gris o beige para fases, celeste para neutro y verde-amarillo para tierra.'},
 'tablero':{t:'Tablero de la instalación',d:'La "red 220 V" llega desde el tablero: adentro hay un diferencial y llaves termomagnéticas en riel DIN, con la barra de tierra y la de neutro.'},
 'bateria':{t:'Batería',d:'Fuente de corriente continua. El borne positivo (+) suele ser rojo y el negativo (−) negro. En la etiqueta figura la tensión, por ejemplo 9 V o 12 V.'},
 'lamparita':{t:'Lamparita de baja tensión',d:'Ampolla de vidrio con un filamento que se pone incandescente. Va en un portalámparas con rosca, sobre una base o en el banco de prácticas.'},
 'llave-cuchilla':{t:'Llave de cuchilla',d:'Interruptor de laboratorio: una lengüeta de cobre con mango aislante que se baja para cerrar el circuito. Se ve claramente si está abierta o cerrada.'},
 'conmutador-cuchilla':{t:'Conmutador de cuchilla',d:'Como la llave de cuchilla pero con dos contactos fijos: la lengüeta pasa la corriente a un lado o al otro (equivale a una llave de combinación).'},
 'llave-cruce':{t:'Llave de cruce (inversora)',d:'Por fuera parece una tecla común, pero atrás tiene cuatro bornes. Se pone entre dos llaves de combinación para mandar una luz desde tres lugares o más.'},
 'llave-punto':{t:'Llave de un punto',d:'La tecla de luz de la casa: un módulo que encastra en un bastidor con tapa. Atrás tiene dos bornes (entra la fase y sale el retorno a la lámpara).'},
 'llave-combinacion':{t:'Llave de combinación',d:'Misma tecla por fuera, pero atrás tiene tres bornes: el común y dos viajeros. Se usan de a dos para prender una luz desde dos lugares.'},
 'tomacorriente':{t:'Tomacorriente',d:'Módulo con tres orificios planos (norma IRAM 2071): fase y neutro en V invertida y la tierra abajo. Atrás tiene los bornes L, N y ⏚.'},
 'foco-220':{t:'Lámpara de 220 V',d:'Lámpara de rosca E27 para la red, en un portalámparas colgado de la boca de luz. Puede ser incandescente, de bajo consumo o LED: todas se conectan igual.'},
 'led':{t:'LED',d:'Diodo emisor de luz: tiene una pata larga (ánodo, +) y una corta (cátodo, −) del lado plano de la cápsula. Necesita una resistencia en serie.'},
 'resistor':{t:'Resistor',d:'Cilindro chico con dos patas y bandas de colores que dicen su valor. En el dibujo: rojo-rojo-marrón-dorado = 220 Ω ±5 %.'},
 'fusible':{t:'Fusible de vidrio',d:'Tubito de vidrio con dos casquillos metálicos y un hilo fino adentro. Si pasa más corriente de la que aguanta, el hilo se funde y abre el circuito.'},
 'motor-cc':{t:'Motor de corriente continua',d:'Motor chico de juguetería o de laboratorio: carcasa metálica, eje que sale por un lado y dos terminales atrás. Si se invierte la polaridad, gira al revés.'},
 'zumbador':{t:'Zumbador (buzzer)',d:'Cilindro negro con un agujerito arriba y dos patas: la larga o la marcada con + va al positivo. Suena solo con la polaridad correcta.'},
 'calefactor':{t:'Calefactor (resistencia)',d:'Resistencia de alambre arrollado que se calienta cuando circula corriente: así funcionan estufas, pavas y caloventores.'},
 'caja-octogonal':{t:'Caja octogonal',d:'Caja de chapa o plástico donde se hacen los empalmes y se cuelga la boca de luz. Los caños llegan por los agujeros de los costados.'},
 'jabalina':{t:'Jabalina de puesta a tierra',d:'Barra de acero cobreado clavada en el suelo, con una cámara de inspección y un tomacable donde se ajusta el conductor verde-amarillo.'},
 'pulsador-marcha':{t:'Pulsador de marcha',d:'Botón verde (o negro) que se monta en la puerta del tablero. Atrás lleva un bloque de contactos NA (13-14): cierra mientras se lo aprieta.'},
 'pulsador-parada':{t:'Pulsador de parada',d:'Botón rojo con contacto NC (21-22): está cerrado y se abre al apretarlo. Corta la bobina del contactor.'},
 'parada-emergencia':{t:'Parada de emergencia',d:'Hongo rojo grande sobre fondo amarillo. Al apretarlo queda trabado y abre el circuito; para destrabarlo hay que girarlo.'},
 'selectora':{t:'Llave selectora',d:'Perilla con manija que se gira entre posiciones (por ejemplo 0 - 1 o MAN - 0 - AUT). Atrás tiene bloques de contactos como los pulsadores.'},
 'piloto':{t:'Lámpara piloto (señalización)',d:'Ojo de buey de color que se monta en la puerta del tablero: verde para marcha, rojo o naranja para falla. Atrás tiene dos bornes X1 y X2.'},
 'motor-trifasico':{t:'Motor trifásico',d:'Motor con carcasa de aletas, ventilador atrás y caja de bornes arriba con U1-V1-W1 y U2-V2-W2. Con los puentes se conecta en estrella o en triángulo.'},
 'motor-monofasico':{t:'Motor monofásico',d:'Parecido al trifásico pero se enchufa a 220 V. Se reconoce por el capacitor de arranque (un cilindro) montado sobre la carcasa.'}
};
const ok=id=>id&&lista[id]?id:null;
/* circuitos de mesa y de 220 V (circuito-redes) */
function redes(c,ac){if(!c)return null;switch(c.t){
 case'bat':return'bateria';case'src':return'tablero';
 case'lamp':return(c.vr||0)>=100?'foco-220':'lamparita';
 case'sw':return ac?'llave-punto':'llave-cuchilla';
 case'sw3':return ac?'llave-combinacion':'conmutador-cuchilla';
 case'sw4':return'llave-cruce';case'led':return'led';case'res':return'resistor';case'fuse':return'fusible';
 case'dcm':return'motor-cc';case'buz':return'zumbador';case'cal':return'calefactor';case'toma':return'tomacorriente';
 case'box':return'caja-octogonal';case'rod':return'jabalina';case'motor':return'motor-monofasico';}return null}
/* mando de motores y tablero: por el nombre de la pieza */
const REGLAS=[[/guardamotor/i,'guardamotor'],[/termomagn/i,'termomagnetica'],[/diferencial/i,'diferencial'],[/t[ée]rmico/i,'rele-termico'],
 [/temporizador|rel[ée] de tiempo|\bKT\d/i,'temporizador'],[/rel[ée] auxiliar|\bKA\d/i,'rele-auxiliar'],[/l[áa]mpara|piloto|^H\d/i,'piloto'],
 [/contactor|\bKM\d/i,'contactor'],[/fusible/i,'portafusibles'],[/emergencia/i,'parada-emergencia'],[/selectora/i,'selectora'],
 [/parada|\bS0\b/i,'pulsador-parada'],[/pulsador|marcha/i,'pulsador-marcha'],[/motor monof/i,'motor-monofasico'],[/motor/i,'motor-trifasico'],
 [/bornera|riel din/i,'bornera']];
const porTitulo=t=>{if(!t)return null;for(const[r,id]of REGLAS)if(r.test(t))return id;return null};
function porParte(id,partes){if(!id||!partes)return null;const p=partes[id];let r=p&&porTitulo(p.t);if(r)return r;
 const base=String(id).replace(/[a-z]+$/,'');if(base&&base!==id&&partes[base])r=porTitulo(partes[base].t);if(r)return r;
 /* otra pieza con la misma designación (por ejemplo «F2 · NA» toma el dibujo de «F2 · Relé térmico») */
 const m=p&&/^\s*([A-Z]+\d+)\s*·/.exec(p.t);if(m)for(const k in partes){const q=partes[k];if(k!==id&&q&&q.t&&q.t.trim().startsWith(m[1]+' ')){r=porTitulo(q.t);if(r)return r}}
 return porTitulo(String(id))}
/* páginas de componentes (componente.html?c=...) */
const COMP={contactor:['contactor'],termico:['rele-termico'],guardamotor:['guardamotor'],pulsadores:['pulsador-marcha','pulsador-parada','parada-emergencia','selectora'],
 temporizador:['temporizador','rele-auxiliar'],termomagnetica:['termomagnetica'],diferencial:['diferencial']};
const porComponente=cid=>COMP[cid]||[];
const src=id=>'reales/'+id+'.svg';
function boton(id,texto){id=ok(id);return id?`<button type="button" class="real-btn" data-real="${id}">📷 ${texto||'Así es de verdad'}</button>`:''}
function miniaturas(ids,titulo){ids=(ids||[]).map(ok).filter(Boolean);if(!ids.length)return'';
 return`<div class="real-mini">${titulo===''?'':`<h3>${titulo||'Así es de verdad'}</h3>`}<div class="real-mini-g">${ids.map(id=>`<button type="button" data-real="${id}" aria-label="Ver ${lista[id].t} en grande"><img src="${src(id)}" alt="" loading="lazy" decoding="async" width="480" height="360"><span>${lista[id].t}</span></button>`).join('')}</div></div>`}
let css=false,dlg=null,volver=null;
function estilos(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
.real-btn{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:7px 12px;border-radius:10px;border:1px solid var(--line,#3a4a5c);background:var(--p2,#1b2a3a);color:var(--tx,inherit);font:inherit;font-size:.85rem;font-weight:650;cursor:pointer}
.real-btn:hover,.real-btn:focus-visible{border-color:var(--bl,#4dabf7)}
.real-mini h3{margin:12px 0 6px}.real-mini-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px}
.real-mini-g button{display:flex;flex-direction:column;gap:3px;padding:4px;border-radius:10px;border:1px solid var(--line,#3a4a5c);background:linear-gradient(#f7f8fa,#e3e7ec);color:#1f2933;font:inherit;font-size:.7rem;font-weight:650;line-height:1.2;cursor:pointer;text-align:center}
.real-mini-g button:hover,.real-mini-g button:focus-visible{border-color:var(--bl,#4dabf7)}.real-mini-g img{width:100%;height:auto;aspect-ratio:4/3;display:block}
.real-dlg{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px;background:#0b1420cc}
.real-dlg>div{position:relative;width:min(640px,100%);max-height:100%;overflow:auto;border-radius:16px;background:linear-gradient(#fbfcfd,#e4e8ed);color:#1f2933;box-shadow:0 12px 40px #0008}
.real-dlg img{display:block;width:100%;height:auto;aspect-ratio:4/3;max-height:62vh;object-fit:contain}
.real-dlg .real-tx{padding:2px 16px 16px;font-size:.92rem;line-height:1.4}.real-dlg h2{margin:0 0 6px;font-size:1.08rem;color:#12324d}
.real-dlg .real-nota{margin-top:8px;font-size:.72rem;color:#5b6675}
.real-dlg .real-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border-radius:50%;border:1px solid #c5ccd5;background:#fff;color:#1f2933;font-size:1.1rem;cursor:pointer}
.pizarra .real-dlg .real-tx{font-size:1.1rem}`;document.head.appendChild(s)}
function cerrar(){if(!dlg)return;dlg.remove();dlg=null;document.removeEventListener('keydown',tecla,true);if(volver&&volver.focus)try{volver.focus()}catch(e){}volver=null}
function tecla(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cerrar()}else if(e.key==='Tab'&&dlg){e.preventDefault();dlg.querySelector('.real-x').focus()}}
function abrir(id){id=ok(id);if(!id)return;estilos();cerrar();volver=document.activeElement;const it=lista[id];
 dlg=document.createElement('div');dlg.className='real-dlg';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label',it.t);
 dlg.innerHTML=`<div><button type="button" class="real-x" aria-label="Cerrar">✕</button><img src="${src(id)}" alt="${it.t}: dibujo de cómo se ve en la realidad" decoding="async" width="480" height="360"><div class="real-tx"><h2>${it.t}</h2>${it.d}<div class="real-nota">Dibujo ilustrativo: los modelos reales cambian de forma y color según la marca.</div></div></div>`;
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.real-x'))cerrar()});
 document.body.appendChild(dlg);document.addEventListener('keydown',tecla,true);dlg.querySelector('.real-x').focus()}
/* en captura: el toque abre la imagen y no llega a la tarjeta o al panel que contiene el botón */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-real]');if(b&&!(dlg&&dlg.contains(b))){e.preventDefault();e.stopPropagation();abrir(b.dataset.real)}},true);
if(document.head)estilos();else document.addEventListener('DOMContentLoaded',estilos);
return{lista,redes,porParte,porTitulo,porComponente,boton,miniaturas,abrir,cerrar,src}})();
