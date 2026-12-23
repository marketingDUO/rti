(()=>{
const $=s=>document.querySelector(s),reader=$('#reader'),stage=$('.stage'),book=$('.book'),num=$('#pagenum'),mobile=matchMedia('(max-width:740px)');
const allowed=()=>{try{return localStorage.getItem('au_prefs_1')==='yes'}catch{return false}};
let current=1,busy=false,start,zoom=false;
function save(){try{if(allowed())localStorage.setItem('au_page_hcg',current)}catch{}}
function pic(n){
 const im=new Image();im.alt='Katalogseite '+n;im.src='hcg/'+n+'.webp';im.draggable=false;return im
}
function pair(n){return mobile.matches?[n]:n===1?[0,1]:n===58?[58,0]:[n-n%2,n-n%2+1]}
function target(dir){let ps=pair(current);return dir===1?Math.max(...ps)+1:Math.min(...ps.filter(Boolean))-1}
function draw(){
 const ps=pair(current),visible=ps.filter(Boolean);
 book.replaceChildren();book.classList.toggle('single',visible.length===1);
 for(let n of visible){let el=pic(n);el.onclick=()=>{if(!zoom)turn(n===58||visible.length===2&&n%2===0?-1:1)};book.append(el)}
 num.value=current;$('#prev').disabled=visible.includes(1);$('#next').disabled=visible.includes(58);
 $('#pages').textContent=(visible.length===1?'Seite ':'Seiten ')+visible.join(' – ')+' von 58';
 stage.scrollTop=stage.scrollLeft=0;save();
 for(let n of [target(-1),target(1)])if(n>=1&&n<=58)for(let i of pair(n))if(i)pic(i)
}
function jump(n){if(busy)return;current=Math.min(58,Math.max(1,Math.round(Number(n)||1)));draw()}
function turn(dir){
 const n=target(dir);if(busy||n<1||n>58)return;
 if(zoom||matchMedia('(prefers-reduced-motion: reduce)').matches||!book.animate)return jump(n);
 const ps=pair(current),dest=pair(n),front=dir===1?ps.at(-1):ps[0],back=dir===1?dest[0]:dest.at(-1);
 busy=true;
 if(mobile.matches||ps.includes(0)||dest.includes(0)){
  const a=book.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(-dir*89)+'deg)'}],{duration:260,easing:'ease-in',fill:'forwards'});
  a.onfinish=()=>{a.cancel();current=n;draw();book.animate([{transform:'rotateY('+(dir*89)+'deg)'},{transform:'rotateY(0)'}],{duration:260,easing:'ease-out'}).onfinish=()=>busy=false};return
 }
 const leaf=document.createElement('div');leaf.className='leaf '+(dir===1?'right':'left');leaf.append(pic(front),pic(back));
 book.children[dir===1?1:0].src='hcg/'+(dir===1?dest[1]:dest[0])+'.webp';book.append(leaf);
 leaf.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-dir*180)+'deg)'}],{duration:660,easing:'cubic-bezier(.35,.05,.22,1)',fill:'forwards'}).onfinish=()=>{current=n;busy=false;draw()}
}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);
num.onchange=()=>jump(num.value);num.onkeydown=e=>{if(e.key==='Enter')num.blur()};
$('#zoom').onclick=()=>{zoom=!zoom;reader.classList.toggle('large',zoom);$('#zoom').textContent=zoom?'Einpassen':'Vergrößern';stage.scrollLeft=Math.max(0,(stage.scrollWidth-stage.clientWidth)/2)};
$('#full').onclick=()=>{const on=reader.classList.toggle('expanded');$('#full').textContent=on?'Schließen':'Vollbild';document.documentElement.classList.toggle('reading',on)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&reader.classList.contains('expanded'))$('#full').click();if(e.target.matches('input,textarea,select')||$('dialog[open]'))return;if(reader.getBoundingClientRect().bottom<0||reader.getBoundingClientRect().top>innerHeight)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}});
stage.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
stage.addEventListener('touchend',e=>{if(zoom||!start)return;let dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))turn(dx<0?1:-1);start=null});
document.addEventListener('click',e=>{let a=e.target.closest('.chapters a,#results a');if(!a)return;e.preventDefault();jump(a.hash.split('=')[1]);reader.scrollIntoView({block:'start'});stage.focus({preventScroll:true})});
mobile.addEventListener('change',draw);window.addEventListener('au-preferences',save);
if(allowed())try{current=Number(localStorage.getItem('au_page_hcg'))||1}catch{}
function readHash(){
 const m=location.hash.match(/^#page=(\d+)$/);
 if(!m)return false;
 jump(+m[1]);reader.scrollIntoView({block:'start'});return true
}
window.addEventListener('hashchange',readHash);
if(!readHash())jump(current)
})();
