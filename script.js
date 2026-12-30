const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer: fine)').matches;
document.documentElement.classList.add('js');

// Intro: plays once per browser session
const intro=$('#intro'),behind=$$('header,main,footer');
let seen=false;try{seen=sessionStorage.getItem('intro')}catch{}
let audio,timer;
function close(){
  try{sessionStorage.setItem('intro','1')}catch{}
  clearInterval(timer);audio?.close();audio=null;
  behind.forEach(e=>e.inert=false);document.body.style.overflow='';
  intro.classList.add('out');setTimeout(()=>intro.hidden=true,900);
}
if(!seen&&!still&&!location.hash){
  $$('[data-split]').forEach((p,n)=>{const t=p.textContent;p.setAttribute('aria-label',t);p.innerHTML=[...t].map((c,i)=>`<span aria-hidden="true" style="--i:${i+n*6}">${c}</span>`).join('')});
  intro.hidden=false;behind.forEach(e=>e.inert=true);document.body.style.overflow='hidden';$('#skip').focus();
  const roles=['Python Developer','Django Developer','AI/ML Enthusiast','Problem Solver'];let r=0,c=0;
  timer=setInterval(()=>{$('.role').textContent=roles[r].slice(0,++c);if(c>roles[r].length+10){c=0;r=(r+1)%roles.length}},70);
}
$('#skip').onclick=$('#enter').onclick=close;
$('#sound').onclick=e=>{
  if(audio){audio.close();audio=null}else{
    audio=new AudioContext();const g=audio.createGain();g.gain.value=.04;g.connect(audio.destination);
    [55,82.5,110].forEach(f=>{const o=audio.createOscillator();o.frequency.value=f;o.connect(g);o.start()});
  }
  e.target.textContent=audio?'Sound on':'Sound off';e.target.setAttribute('aria-pressed',!!audio);
};

// Navigation
const header=$('header'),menu=$('#menu');
const setMenu=o=>{header.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>setMenu(!header.classList.contains('open'));
$$('#nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!intro.hidden)close();else if(header.classList.contains('open')){setMenu(false);menu.focus()}});
function onScroll(){
  header.classList.toggle('on',scrollY>30);
  let id='home';$$('main>section').forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)id=s.id});
  $$('#nav a:not(.btn)').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}));
$$('.rv').forEach(e=>io.observe(e));

// Desktop pointer effects
if(fine&&!still){
  const cur=$('#cursor'),glow=$('#glow'),pic=$('.portrait');
  addEventListener('pointermove',e=>{
    cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px';
    glow.style.setProperty('--x',e.clientX+'px');glow.style.setProperty('--y',e.clientY+'px');
    cur.style.transform=e.target.closest('a,button')?'scale(1.7)':'';
    pic.style.transform=`perspective(900px) rotateY(${(e.clientX/innerWidth-.5)*6}deg)`;
  },{passive:true});
  const move=(sel,fn)=>$$(sel).forEach(el=>{el.onpointermove=e=>{const r=el.getBoundingClientRect();fn(el,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)};el.onpointerleave=()=>el.style.transform=''});
  move('.btn',(el,x,y)=>el.style.transform=`translate(${x*8}px,${y*6}px)`);
  move('.art',(el,x,y)=>{el.style.transform=`perspective(900px) rotateY(${x*8}deg) rotateX(${-y*8}deg) scale(1.02)`;el.style.setProperty('--x',(x+.5)*100+'%');el.style.setProperty('--y',(y+.5)*100+'%')});
}

// Floating particles
if(!still){
  const cv=$('#dust'),x=cv.getContext('2d');let w,h;
  const size=()=>{w=cv.width=innerWidth;h=cv.height=innerHeight};size();addEventListener('resize',size);
  const pts=Array.from({length:40},()=>[Math.random(),Math.random(),Math.random()*1.4+.3]);
  (function draw(t=0){x.clearRect(0,0,w,h);x.fillStyle='#a99cff77';pts.forEach(([a,b,r])=>{x.beginPath();x.arc(a*w,((b-t*r*.000006)%1+1)%1*h,r,0,7);x.fill()});requestAnimationFrame(draw)})();
}

// Contact form (Web3Forms)
const form=$('#form'),status=$('#status');
form.onsubmit=async e=>{
  e.preventDefault();const btn=form.querySelector('button');if(btn.disabled)return;
  let bad;form.querySelectorAll('[required]').forEach(f=>{
    const ok=f.value.trim()&&(f.type!=='email'||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
    f.setAttribute('aria-invalid',!ok);if(!ok)bad??=f;
  });
  if(bad){status.textContent=bad.type==='email'?'Enter a valid email address.':`Fill in the ${bad.name} field.`;bad.focus();return}
  if(form.access_key.value.startsWith('YOUR_')){status.textContent='The form isn’t set up yet. Please use the email link below.';return}
  btn.disabled=true;btn.textContent='Sending…';status.textContent='';
  try{
    const res=await fetch('https://api.web3forms.com/submit',{method:'POST',body:new FormData(form)});
    const data=await res.json();if(!res.ok||!data.success)throw 0;
    form.reset();status.textContent='Message sent. Thank you!';
  }catch{status.textContent='Your message wasn’t sent. Try again, or use the email link below.'}
  btn.disabled=false;btn.textContent='Send message';
};
