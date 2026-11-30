const $=id=>document.getElementById(id);
const screens=['home','qr','color','password','units'];

function showScreen(name){
  screens.forEach(s=>$('screen-'+s).classList.toggle('active',s===name));
  window.scrollTo({top:0,behavior:'smooth'});
}
function showTool(name){showScreen(name);}
function goHome(){showScreen('home');}

/* ---------- COLOR ---------- */
const C={h:0,s:0,v:0,a:255};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function hsv2rgb(h,s,v){
  const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1));};
  return [Math.round(f(5)*255),Math.round(f(3)*255),Math.round(f(1)*255)];
}
function rgb2hsv(r,g,b){
  r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
  if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}
  return {h,s:mx?d/mx:0,v:mx};
}
const hex2=n=>n.toString(16).padStart(2,'0').toUpperCase();
function curRGB(){return hsv2rgb(C.h,C.s,C.v);}
let wheelV=-1;
function drawWheel(){
  const cv=$('wheel'),ctx=cv.getContext('2d'),n=cv.width,R=n/2;
  const img=ctx.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=x-R+.5,dy=y-R+.5,r=Math.hypot(dx,dy),i=(y*n+x)*4;
    if(r>R){img.data[i+3]=0;continue;}
    let h=Math.atan2(dy,dx)*180/Math.PI;if(h<0)h+=360;
    const [rr,gg,bb]=hsv2rgb(h,r/R,1);
    img.data[i]=rr;img.data[i+1]=gg;img.data[i+2]=bb;img.data[i+3]=255;
  }
  ctx.putImageData(img,0,0);wheelV=1;
}
function render(src){
  const [r,g,b]=curRGB(),hex='#'+[r,g,b].map(hex2).join('');
  const al=C.a/255,css=C.a===255?`rgb(${r}, ${g}, ${b})`:`rgba(${r}, ${g}, ${b}, ${al.toFixed(2)})`;
  $('swFg').style.background=`rgba(${r},${g},${b},${al})`;
  [['R',r],['G',g],['B',b]].forEach(([k,v])=>{$('s'+k).value=v;$('n'+k).value=v;});
  $('sH').value=Math.round(C.h);$('nH').value=Math.round(C.h);
  $('sS').value=Math.round(C.s*100);$('nS').value=Math.round(C.s*100);
  $('sV').value=Math.round(C.v*100);$('nV').value=Math.round(C.v*100);
  $('sA').value=C.a;$('nA').value=C.a;
  if(src!=='hex')$('hexValue').value=hex.slice(1);
  if(src!=='id')$('idInput').value=css;
  $('sR').style.background=`linear-gradient(90deg,rgb(0,${g},${b}),rgb(255,${g},${b}))`;
  $('sG').style.background=`linear-gradient(90deg,rgb(${r},0,${b}),rgb(${r},255,${b}))`;
  $('sB').style.background=`linear-gradient(90deg,rgb(${r},${g},0),rgb(${r},${g},255))`;
  $('sH').style.background='linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)';
  const full=hsv2rgb(C.h,1,C.v).join(',');
  $('sS').style.background=`linear-gradient(90deg,rgb(${hsv2rgb(C.h,0,C.v)}),rgb(${full}))`;
  $('sV').style.background=`linear-gradient(90deg,#000,rgb(${hsv2rgb(C.h,C.s,1)}))`;
  $('sA').style.background=`linear-gradient(90deg,transparent,rgb(${r},${g},${b})),repeating-conic-gradient(#555 0 25%,#999 0 50%) 0 0/8px 8px`;
  if(wheelV!==1)drawWheel();
  const ang=C.h*Math.PI/180;
  $('wheelMark').style.left=(50+Math.cos(ang)*C.s*50)+'%';
  $('wheelMark').style.top=(50+Math.sin(ang)*C.s*50)+'%';
  document.title='MultiTool .html';
}
function setRGB(r,g,b,src){
  const o=rgb2hsv(clamp(r,0,255),clamp(g,0,255),clamp(b,0,255));
  // conserva el tono/saturación si el color es gris o negro
  C.v=o.v;if(o.v>0){C.s=o.s;if(o.s>0)C.h=o.h;}
  render(src);
}
function fromRGBsliders(){setRGB(+$('sR').value,+$('sG').value,+$('sB').value);}
function fromRGBnums(){setRGB(+$('nR').value||0,+$('nG').value||0,+$('nB').value||0);}
function fromHSVsliders(){C.h=+$('sH').value;C.s=+$('sS').value/100;C.v=+$('sV').value/100;render();}
function fromHSVnums(){C.h=clamp(+$('nH').value||0,0,360);C.s=clamp(+$('nS').value||0,0,100)/100;C.v=clamp(+$('nV').value||0,0,100)/100;render();}
function fromAlpha(){C.a=+$('sA').value;render();}
function fromAlphaNum(){C.a=clamp(+$('nA').value||0,0,255);render();}
function updateFromHex(){
  let v=$('hexValue').value.trim().replace(/^#/,'');
  if(/^[0-9a-fA-F]{3}$/.test(v))v=v.split('').map(x=>x+x).join('');
  if(!/^[0-9a-fA-F]{6}$/.test(v))return;
  const n=parseInt(v,16);setRGB((n>>16)&255,(n>>8)&255,n&255,'hex');
}
function fromId(){
  const t=$('idInput').value.trim();
  let m=t.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);
  if(m){$('hexValue').value=m[1];updateFromHex();return;}
  m=t.match(/\d+(\.\d+)?/g);
  if(m&&m.length>=3&&m.slice(0,3).every(x=>+x<=255)){setRGB(+m[0],+m[1],+m[2],'id');if(m[3]!==undefined){C.a=Math.round(clamp(+m[3],0,1)*255);render('id');}}
}
function copyValue(id){const el=$(id);if(!el.value)return;navigator.clipboard?.writeText(id==='hexValue'?'#'+el.value:el.value);}
function copyCss(){navigator.clipboard?.writeText($('idInput').value);}
function wheelPick(e){
  const box=$('wheel').getBoundingClientRect(),R=box.width/2;
  const dx=e.clientX-box.left-R,dy=e.clientY-box.top-R,r=Math.min(Math.hypot(dx,dy),R);
  let h=Math.atan2(dy,dx)*180/Math.PI;if(h<0)h+=360;
  C.h=h;C.s=r/R;if(C.v===0)C.v=1;render();
}
function initColor(){
  const cv=$('wheel');let drag=false;
  cv.addEventListener('pointerdown',e=>{drag=true;cv.setPointerCapture(e.pointerId);wheelPick(e);});
  cv.addEventListener('pointermove',e=>{if(drag)wheelPick(e);});
  cv.addEventListener('pointerup',()=>drag=false);
  // paleta
  const pal=$('palette');const cols=17,cells=[];
  const grays=[0,40,64,96,128,160,192,224,255];
  const hues=[0,30,55,75,100,130,160,180,200,225,250,275,300,325];
  const rows=[[1,.5],[.85,.35],[.55,.75],[.4,.55]];
  // fila 1: negro/blanco/grises + tonos
  const mk=(r,g,b)=>cells.push([r,g,b]);
  for(let row=0;row<7;row++){
    for(let c=0;c<cols;c++){
      if(c<2){const g=[[0,60],[255,120],[190,80],[150,50],[120,30],[255,200],[0,0]][row][c];mk(g,g,g);continue;}
      const h=(c-2)/(cols-2)*360;
      const [s,v]=[[1,1],[1,.7],[.45,1],[.6,.6],[.9,.85],[.5,.8],[.3,.4]][row];
      mk(...hsv2rgb(h,s,v));
    }
  }
  cells.forEach(([r,g,b])=>{const i=document.createElement('i');i.style.background=`rgb(${r},${g},${b})`;i.onclick=()=>{C.a=255;setRGB(r,g,b);};pal.appendChild(i);});
  C.h=0;C.s=0;C.v=0;render();
}

/* ---------- QR ---------- */
function generateQR(){
  const out=$('qrOutput'),value=$('qrText').value.trim();
  if(!value){out.textContent='Escribe un texto o enlace primero.';return;}
  if(typeof QRCode==='undefined'){out.textContent='No se pudo cargar el generador. Revisa tu conexión.';return;}
  out.innerHTML='';
  new QRCode(out,{text:value,width:180,height:180,colorDark:'#101827',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});
}
function downloadQR(){
  const out=$('qrOutput'),canvas=out.querySelector('canvas'),img=out.querySelector('img');
  const url=canvas?canvas.toDataURL('image/png'):img?.src;
  if(!url){alert('Primero genera un código QR.');return;}
  const a=document.createElement('a');a.href=url;a.download='codigo-qr.png';a.click();
}
async function readQR(){
  const res=$('qrReadResult'),file=$('qrFile').files[0];
  if(!file){res.textContent='Selecciona una fotografía primero.';return;}
  if(typeof jsQR==='undefined'){res.textContent='No se pudo cargar el lector QR. Revisa tu conexión.';return;}
  try{
    const bmp=await createImageBitmap(file),c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
    const s=Math.min(1,1400/Math.max(bmp.width,bmp.height));
    c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
    ctx.drawImage(bmp,0,0,c.width,c.height);
    const d=ctx.getImageData(0,0,c.width,c.height);
    const code=jsQR(d.data,d.width,d.height,{inversionAttempts:'attemptBoth'});
    res.textContent=code?code.data:'No se encontró un código QR. Prueba con una imagen más clara.';
  }catch(e){res.textContent='No fue posible abrir la imagen seleccionada.';}
}

/* ---------- CONTRASEÑAS ---------- */
function generatePassword(){
  let chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  if($('includeNumbers').checked)chars+='23456789';
  if($('includeSymbols').checked)chars+='!@#$%&*+-_?';
  const len=Number($('passLength').value),arr=new Uint32Array(len);
  crypto.getRandomValues(arr);
  const pass=Array.from(arr,x=>chars[x%chars.length]).join('');
  $('passwordInput').value=pass;$('passwordInput').type='text';$('showPass').checked=true;
  $('passwordResult').textContent='Contraseña generada. Pulsa "Analizar contraseña" para revisarla.';
}
function analyzePassword(){
  const p=$('passwordInput').value,res=$('passwordResult'),bar=$('strengthBar');
  if(!p){res.textContent='Escribe una contraseña para analizarla.';bar.style.width='0';return;}
  let score=0;
  if(p.length>=8)score++;if(p.length>=12)score++;
  if(/[a-z]/.test(p)&&/[A-Z]/.test(p))score++;
  if(/\d/.test(p))score++;
  if(/[^A-Za-z0-9]/.test(p))score++;
  const labels=['Muy débil','Débil','Intermedia','Buena','Fuerte','Muy fuerte'];
  const colors=['#fb7185','#fb7185','#fbbf24','#fbbf24','#4ade80','#4ade80'];
  const tips=['Usa al menos 12 caracteres y combina distintos tipos.','Aumenta la longitud y combina mayúsculas, minúsculas, números y símbolos.','Puede mejorar con más longitud y variedad.','Buen resultado. Considera una frase larga y única.','Buena fortaleza. Asegúrate de que sea única.','Muy buena combinación de longitud y variedad.'];
  bar.style.width=(score/5*100)+'%';bar.style.background=colors[score];
  res.innerHTML='<b>'+labels[score]+'</b><br>'+tips[score];
}
function fillBinary(){
  let s='';for(let i=0;i<1800;i++)s+=Math.random()>.5?'1':'0';
  $('binary').textContent=s;
}

/* ---------- UNIDADES ---------- */
// 1 stud (Roblox) ≈ 0.28 m
const units={mm:.001,cm:.01,dm:.1,m:1,dam:10,hm:100,km:1000,studs:.28,in:.0254,ft:.3048};
const order=['mm','cm','dm','m','dam','hm','km','studs','in','ft'];
let fromU='mm',toU='studs';
function buildLists(){
  [['fromList','from'],['toList','to']].forEach(([id,side])=>{
    const box=$(id);box.innerHTML='';
    order.forEach(u=>{
      const b=document.createElement('button');b.textContent=u;
      b.onclick=()=>{if(side==='from')fromU=u;else toU=u;buildLists();convertUnits();};
      if((side==='from'?fromU:toU)===u)b.classList.add('sel');
      box.appendChild(b);
    });
  });
}
function convertUnits(){
  const v=Number($('unitValue').value);
  if(!Number.isFinite(v)||$('unitValue').value===''){$('unitResult').textContent='Introduce un valor válido';return;}
  const r=v*units[fromU]/units[toU];
  const f=new Intl.NumberFormat('es-MX',{maximumSignificantDigits:10}).format(r);
  $('unitResult').textContent=f+' '+toU;
  $('unitEquation').textContent=`${v} ${fromU} = ${f} ${toU}`;
}

initColor();fillBinary();buildLists();convertUnits();


/* ---------- AUDIO ---------- */
const bgMusic = document.getElementById('bgMusic');
let musicStarted = false;
function startBackgroundMusic(){
  if(!bgMusic || musicStarted) return;
  bgMusic.volume = 0.28;
  bgMusic.play().then(()=>{ musicStarted = true; removeMusicTriggers(); }).catch(()=>{});
}
function playButtonSound(){
  const clickSound = new Audio('sonido-boton.mp3');
  clickSound.volume = 0.55;
  clickSound.play().catch(()=>{});
}
// Los navegadores bloquean el audio automático: se intenta al cargar y,
// si lo bloquean, arranca con la primera interacción del usuario.
const musicTriggers = ['pointerdown','click','touchstart','keydown'];
function removeMusicTriggers(){ musicTriggers.forEach(t=>document.removeEventListener(t,startBackgroundMusic)); }
musicTriggers.forEach(t=>document.addEventListener(t,startBackgroundMusic));
window.addEventListener('load',startBackgroundMusic);
document.addEventListener('click',(event)=>{
  if(event.target.closest('.menu button, .home-btn')) playButtonSound();
});
