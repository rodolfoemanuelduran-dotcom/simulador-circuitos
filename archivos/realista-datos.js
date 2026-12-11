/* Modo «Cableado realista»: catálogo de componentes y circuitos.
   Cada componente es una foto (o, mientras no esté, una imagen provisoria) con sus bornes
   marcados en fracciones del ancho y del alto de la imagen (x, y de 0 a 1).
   - img: nombre del archivo en archivos/realista/img/ (sin extensión) o función del estado.
   - foto: true cuando la imagen ya es una foto real (los bornes se marcan solo con un aro).
   - bornes: k = nombre, x/y = lugar en la imagen, dir = de qué lado sale el cable (-1 arriba, 1 abajo), et = etiqueta corta.
   - polos: pares de bornes que se unen cuando el componente está cerrado (llaves, térmicas).
   - control: zona que se toca para accionarlo (palanca, tecla).
   - carga: bornes de un artefacto que consume (se enciende si recibe fase y neutro).
   Para cambiar una imagen provisoria por una foto: poné la foto en realista/img/, cambiá img y ext,
   poné foto:true y ajustá x/y de cada borne mirando la foto. */
window.REALISTA=(function(){
const CAT={
 red:{nombre:'Alimentación 220 V~',w:200,h:130,img:'red',
  bornes:[{k:'L',x:.25,y:.86,dir:1,et:'L',rol:'L'},{k:'N',x:.5,y:.86,dir:1,et:'N',rol:'N'},{k:'PE',x:.75,y:.86,dir:1,et:'PE',rol:'PE'}],fuente:true,
  info:'La red de la casa: fase (L), neutro (N) y tierra (PE). Entre L y N hay 220 V.'},
 qf2:{nombre:'Térmica bipolar',w:90,h:190,img:s=>s.on?'termica-on':'termica-off',
  bornes:[{k:'1',x:.31,y:.11,dir:-1,et:'1'},{k:'3',x:.69,y:.11,dir:-1,et:'3'},{k:'2',x:.31,y:.89,dir:1,et:'2'},{k:'4',x:.69,y:.89,dir:1,et:'4'}],
  polos:[['1','2'],['3','4']],control:{x:.18,y:.3,w:.64,h:.42,txt:'palanca'},proteccion:true,
  info:'Corta fase y neutro juntos. Si hay un cortocircuito, la palanca baja sola: para volver a dar luz hay que arreglar la falla y subirla.'},
 sw:{nombre:'Llave de un punto',w:120,h:150,img:s=>s.on?'llave-on':'llave-off',
  bornes:[{k:'a',x:.33,y:.88,dir:1,et:'1'},{k:'b',x:.67,y:.88,dir:1,et:'2'}],
  polos:[['a','b']],control:{x:.25,y:.15,w:.5,h:.58,txt:'tecla'},
  info:'Abre o cierra el paso de la fase hacia el foco.'},
 foco:{nombre:'Portalámparas con foco',w:130,h:190,img:s=>s.on?'foco-on':'foco-off',
  bornes:[{k:'L',x:.38,y:.93,dir:1,et:'L'},{k:'N',x:.62,y:.93,dir:1,et:'N'}],carga:['L','N'],
  info:'Enciende cuando le llega la fase por L y el neutro por N.'},
 toma:{nombre:'Tomacorriente',w:120,h:150,img:'toma',
  bornes:[{k:'L',x:.25,y:.87,dir:1,et:'L'},{k:'N',x:.5,y:.87,dir:1,et:'N'},{k:'PE',x:.75,y:.87,dir:1,et:'PE'}],salida:true,
  info:'Tiene que tener fase y neutro siempre (sin pasar por la llave) y la tierra conectada.'}
};
/* colores de cable de una instalación (AEA): marrón, negro o rojo para fase y retornos; celeste neutro; verde y amarillo tierra */
const COLORES=[['marron','Marrón (fase)','#7a4a24'],['negro','Negro (fase)','#22252a'],['rojo','Rojo (fase)','#c4302b'],['celeste','Celeste (neutro)','#3b8fd4'],['tierra','Verde y amarillo (tierra)','#2f9e4f']];

const ESC={
 'ca-1p':{titulo:'CA · Circuito 1P y T · Cableado realista',
  consigna:'Dale luz al foco con la llave y dejá el toma siempre con tensión. La fase y el neutro tienen que pasar por la térmica. Usá marrón para la fase, celeste para el neutro y verde y amarillo para la tierra.',
  comps:[{id:'RED',t:'red',x:40,y:40},{id:'Q1',t:'qf2',x:300,y:30,on:true},{id:'S1',t:'sw',x:480,y:60},{id:'L1',t:'foco',x:700,y:40},{id:'T1',t:'toma',x:560,y:330}],
  check(c){
   const ref=c.nets({}),onS=c.nets({S1:true}),offS=c.nets({S1:false}),offQ=c.nets({Q1:false,S1:true});
   const luz=n=>n.une('L1.L','L')&&n.une('L1.N','N'),luzRev=n=>n.une('L1.L','N')&&n.une('L1.N','L');
   const toma=n=>n.une('T1.L','L')&&n.une('T1.N','N'),tomaRev=n=>n.une('T1.L','N')&&n.une('T1.N','L');
   if(!c.cables.length)return{cls:'',head:'Empezá a cablear',text:'Tocá un borne y arrastrá hasta otro para tender un cable. Antes elegí el color arriba.'};
   if(c.apagon)return{cls:'error',head:'Cortocircuito antes de la térmica',text:'La falla está entre la red y la térmica, así que la térmica no la ve: actuaría la protección general de la casa. Quitá el cable que une fase con neutro o con tierra y tocá «Reponer la red».'};
   if(c.disparo&&c.corto({[c.disparo]:true}))return{cls:'error',head:'¡Saltó la térmica!',text:'Hay un cortocircuito: la fase quedó unida al neutro o a la tierra. Buscá el cable mal puesto, quitalo y después subí la palanca de la térmica.'};
   if(c.disparo)return{cls:'',head:'Falla corregida',text:'Ya no hay cortocircuito. Tocá la palanca de la térmica para volver a dar tensión.'};
   if(ref.une('RED.N','PE'))return{cls:'error',head:'Neutro unido a tierra',text:'El neutro y la tierra van separados en la instalación. Quitá el cable que los une.'};
   if(!c.st('Q1').on)return{cls:'',head:'Térmica bajada',text:'Subí la palanca de la térmica para dar tensión al circuito.'};
   if(luzRev(onS)||tomaRev(ref))return{cls:'',head:'Fase y neutro invertidos',text:'Al foco o al toma le llega el neutro donde va la fase. Corregí L y N.'};
   if(luz(offS))return{cls:'',head:'El foco no se apaga',text:'Con la llave abierta el foco sigue prendido: la fase tiene que pasar por la llave antes de llegar al foco.'};
   if(luz(offQ)||toma(offQ)||offQ.une('L1.N','N')||offQ.une('T1.N','N')||offQ.une('L1.L','L')||offQ.une('T1.L','L'))return{cls:'',head:'Falta pasar por la térmica',text:'Algo sigue con tensión con la térmica bajada. La fase y el neutro tienen que salir de la red, entrar por arriba de la térmica (1 y 3) y salir por abajo (2 y 4).'};
   if(!luz(onS))return{cls:'',head:'El foco no enciende',text:'Con la llave cerrada, al foco le tiene que llegar fase por L (pasando por la llave) y neutro por N.'};
   if(offS.une('L1.L','L'))return{cls:'',head:'La llave corta el neutro',text:'El foco prende y apaga, pero queda con fase aunque la llave esté abierta: es peligroso al cambiar la lámpara. La llave va en la fase.'};
   if(!toma(ref))return{cls:'',head:'Toma sin tensión',text:'El toma necesita fase y neutro permanentes, sin pasar por la llave.'};
   if(!ref.une('T1.PE','PE'))return{cls:'',head:'Funciona, pero falta la tierra',text:'Uní el borne PE del toma con el PE de la red usando cable verde y amarillo.'};
   const mal=c.colorMal();if(mal)return{cls:'',head:'Color de cable incorrecto',text:mal};
   return{cls:'ok',head:'¡Funciona como en la vida real!',text:'La térmica protege fase y neutro, la llave corta la fase del foco y el toma tiene 220 V y tierra. Probá prender y apagar la llave.',done:true};
  }}
};
return{CAT,COLORES,ESC};
})();
