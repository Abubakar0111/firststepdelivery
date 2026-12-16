/* First Step Move shared script: header, footer, video heroes, lightbox, forms */
(function(){
const R = document.body.dataset.root || '';
const PAGE = document.body.dataset.page || '';
const HERO_VIDEO = 'DyMZUCxBaMs';
const PAGE_VIDEO = '1UkmsN9iWDw';
// Payment server. On firststepmove.com (static hosting) the cart talks to the Render server.
const PAYMENT_SERVER = 'https://mediaabc.onrender.com';
const API_BASE = (/onrender\.com$|^localhost$|^127\./.test(location.hostname)) ? '' : PAYMENT_SERVER;
window.FSM = {HERO_VIDEO, PAGE_VIDEO, API_BASE};

const CONTACT = {
  email:'info@firststepmove.com', careers:'careers@firststepmove.com',
  rentals:'rentals@firststepmove.com'
};
window.FSM.CONTACT = CONTACT;

const NAV = [
  {id:'home',label:'Home',href:'index.html'},
  {id:'about',label:'About Us',href:'about.html'},
  {id:'services',label:'Our Services',href:'services.html',sub:[
    {label:'Media Services',note:'Film, drama, commercials',href:'services.html'},
    {label:'Equipment Rentals',note:'Cameras, lenses, lights, audio',href:'media-equipments-rentals/index.html'},
    {label:'OB Vans',note:'4K outside broadcast',href:'ob-vans.html'},
    {label:'Creator Content',note:'Reels, podcasts, social',href:'creator-content.html'}
  ]},
  {id:'we-create',label:'We Create',href:'we-create.html'},
  {id:'locations',label:'Locations',href:'locations.html'},
  {id:'news',label:"What's New",href:'news.html'},
  {id:'contact',label:'Contact Us',href:'contact.html'}
];

/* ---------- favicon ---------- */
if(!document.querySelector('link[rel=icon]')){
  document.head.insertAdjacentHTML('beforeend',`<link rel="icon" type="image/png" href="${R}images/favicon.png"><link rel="apple-touch-icon" href="${R}images/apple-touch-icon.png"><meta name="theme-color" content="#0b0d11">`);
}

/* ---------- header ---------- */
const header = document.getElementById('site-header');
if(header){
  const items = NAV.map(n=>{
    const active = (n.id===PAGE || (n.sub && ['services','rentals','ob-vans','creator'].includes(PAGE))) ? ' class="active"' : '';
    if(n.sub){
      return `<li><a href="${R}${n.href}"${active}>${n.label} <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 9l6 6 6-6"/></svg></a><ul class="dropdown">${n.sub.map(s=>`<li><a href="${R}${s.href}">${s.label}<small>${s.note}</small></a></li>`).join('')}</ul></li>`;
    }
    return `<li><a href="${R}${n.href}"${active}>${n.label}</a></li>`;
  }).join('');
  header.outerHTML = `
  <div class="topbar">📍 UAE · Saudi Arabia · Kuwait · Qatar · UK · USA · Australia <span class="tb-sep">|</span> <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></div>
  <header class="site"><div class="wrap nav">
    <a href="${R}index.html" class="logo" aria-label="FirstStep Move home"><img src="${R}images/logo-icon.png" alt=""><span class="lt"><span><b>FIRSTSTEP</b> <i>MOVE</i></span><small>Camera &amp; Shooting</small></span></a>
    <ul class="menu" id="menu">${items}</ul>
    <div class="nav-cta"><a href="${R}contact.html" class="btn btn-primary">Start a Project</a>
    <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button></div>
  </div></header>`;
  const burger=document.getElementById('burger'),menu=document.getElementById('menu');
  burger.addEventListener('click',()=>{burger.classList.toggle('open');menu.classList.toggle('open')});
}

/* ---------- footer ---------- */
const footer = document.getElementById('site-footer');
if(footer){
  footer.outerHTML = `
  <footer class="site"><div class="wrap">
    <div class="foot">
      <div>
        <a href="${R}index.html" aria-label="FirstStep Move home"><img class="foot-logo" src="${R}images/logo-full.png" alt="FirstStep Move, Camera &amp; Shooting"></a>
        <p style="margin-top:16px;max-width:330px">Film, live broadcast, equipment rentals and creator content across the UAE, Saudi Arabia, Kuwait, Qatar, the UK, the USA and Australia. Founded by Rizwan.</p>
        <p style="margin-top:12px"><a href="mailto:${CONTACT.email}" class="btn btn-primary btn-sm">✉️ ${CONTACT.email}</a></p>
        <div class="socials">
          <a href="#" aria-label="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
          <a href="#" aria-label="YouTube"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg></a>
          <a href="#" aria-label="LinkedIn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 014 0v4M12 10v7"/></svg></a>
          <a href="#" aria-label="TikTok"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3v11a3 3 0 11-3-3"/><path d="M14 3c.5 3 2.5 4.5 5 4.5"/></svg></a>
          <a href="#" aria-label="X"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4l16 16M20 4L4 20"/></svg></a>
        </div>
      </div>
      <div><h5>Services</h5><ul>
        <li><a href="${R}services.html">Film &amp; Drama</a></li>
        <li><a href="${R}services.html#broadcast">Live Broadcast</a></li>
        <li><a href="${R}ob-vans.html">OB Vans</a></li>
        <li><a href="${R}media-equipments-rentals/index.html">Equipment Rentals</a></li>
        <li><a href="${R}creator-content.html">Creator Content</a></li>
        <li><a href="${R}services.html#post">Post-Production</a></li></ul></div>
      <div><h5>Company</h5><ul>
        <li><a href="${R}about.html">About Us</a></li>
        <li><a href="${R}we-create.html">We Create</a></li>
        <li><a href="${R}locations.html">Locations</a></li>
        <li><a href="${R}news.html">What's New</a></li>
        <li><a href="mailto:${CONTACT.careers}">Careers</a></li>
        <li><a href="${R}contact.html">Contact</a></li></ul></div>
      <div><h5>Our Locations</h5><ul class="foot-locs">
        <li>🇦🇪 United Arab Emirates <small>Head office</small></li><li>🇸🇦 Saudi Arabia</li><li>🇰🇼 Kuwait</li><li>🇶🇦 Qatar</li>
        <li>🇬🇧 United Kingdom</li><li>🇺🇸 United States</li><li>🇦🇺 Australia</li></ul>
        <p style="margin-top:14px"><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
      </div>
    </div>
    <div class="copy"><span>© ${new Date().getFullYear()} First Step Move. All rights reserved.</span><span>Privacy Policy · Terms of Use</span></div>
  </div></footer>
  <div class="vmodal" id="vmodal"><div class="vmodal-inner"><button class="lb-close" data-close-v aria-label="Close">✕</button><div id="vmodal-slot" style="width:100%;height:100%"></div></div></div>`;
}

/* ---------- YouTube helpers ---------- */
const ytThumb = id => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const ytEmbed = (id,opts='') => `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${opts}`;
window.FSM.ytThumb = ytThumb;

// background video heroes: <div class="vbg" data-yt="ID"></div>
document.querySelectorAll('.vbg[data-yt]').forEach(el=>{
  const id = el.dataset.yt || HERO_VIDEO;
  const f = document.createElement('iframe');
  f.src = ytEmbed(id,`&autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&showinfo=0&disablekb=1&iv_load_policy=3&enablejsapi=1`);
  f.allow = 'autoplay; encrypted-media; picture-in-picture';
  f.title = 'Background video'; f.tabIndex = -1;
  f.addEventListener('load',()=>setTimeout(()=>f.classList.add('ready'),600));
  el.appendChild(f);
  const hero = el.closest('.vhero');
  const sb = hero && hero.querySelector('.sound-btn');
  if(sb){
    let muted=true;
    sb.addEventListener('click',()=>{
      muted=!muted;
      f.contentWindow && f.contentWindow.postMessage(JSON.stringify({event:'command',func:muted?'mute':'unMute',args:[]}),'*');
      sb.innerHTML = muted ? '🔇 Sound off' : '🔊 Sound on';
    });
  }
});

// click-to-play video boxes: <div class="yt" data-yt="ID"></div>
document.querySelectorAll('.yt[data-yt]').forEach(el=>{
  const id = el.dataset.yt;
  el.style.backgroundImage = `url(${ytThumb(id)})`;
  if(!el.querySelector('.pbtn')) el.insertAdjacentHTML('afterbegin','<span class="pbtn"><svg width="30" height="30" viewBox="0 0 24 24" fill="#07080b"><path d="M6 4l14 8-14 8z"/></svg></span>');
  el.addEventListener('click',()=>{
    if(el.querySelector('iframe'))return;
    el.insertAdjacentHTML('beforeend',`<iframe src="${ytEmbed(id,'&autoplay=1')}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe>`);
  });
});

// video modal: any [data-play="ID"]
const vm = document.getElementById('vmodal'), slot = document.getElementById('vmodal-slot');
function openVideo(id){ if(!vm)return; slot.innerHTML=`<iframe src="${ytEmbed(id,'&autoplay=1')}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe>`; vm.classList.add('open'); }
function closeVideo(){ if(!vm)return; vm.classList.remove('open'); slot.innerHTML=''; }
window.FSM.openVideo = openVideo;
document.addEventListener('click',e=>{
  const p=e.target.closest('[data-play]'); if(p){e.preventDefault();openVideo(p.dataset.play||HERO_VIDEO)}
  if(e.target.closest('[data-close-v]') || e.target===vm) closeVideo();
});

/* ---------- lightbox ---------- */
const lb = document.createElement('div');
lb.className='lb';
lb.innerHTML=`<div class="lb-top"><div><b id="lb-title"></b> <span id="lb-count"></span></div><button class="lb-close" aria-label="Close">✕</button></div>
<div class="lb-stage"><button class="lb-nav lb-prev" aria-label="Previous">‹</button><div id="lb-img" style="display:contents"></div><button class="lb-nav lb-next" aria-label="Next">›</button></div>
<div class="lb-strip" id="lb-strip"></div>`;
document.body.appendChild(lb);
let set=[],idx=0,title='';
function renderLB(){
  const it=set[idx];
  document.getElementById('lb-img').innerHTML = it.src ? `<img src="${it.src}" alt="${it.alt||''}">` : `<div class="lb-ph">${it.alt||'Add your project photo'}</div>`;
  document.getElementById('lb-title').textContent=title;
  document.getElementById('lb-count').textContent=` ${idx+1} / ${set.length}`;
  document.querySelectorAll('#lb-strip button').forEach((b,i)=>b.classList.toggle('on',i===idx));
  const on=document.querySelector('#lb-strip button.on'); on && on.scrollIntoView({block:'nearest',inline:'center'});
}
function openLB(group,start,t){
  set=group;idx=start;title=t||'';
  document.getElementById('lb-strip').innerHTML=set.map((s,i)=>`<button data-i="${i}" style="${s.src?`background-image:url('${s.src}')`:''}" aria-label="Image ${i+1}"></button>`).join('');
  lb.classList.add('open');document.body.style.overflow='hidden';renderLB();
}
function closeLB(){lb.classList.remove('open');document.body.style.overflow=''}
lb.querySelector('.lb-close').onclick=closeLB;
lb.querySelector('.lb-prev').onclick=()=>{idx=(idx-1+set.length)%set.length;renderLB()};
lb.querySelector('.lb-next').onclick=()=>{idx=(idx+1)%set.length;renderLB()};
lb.addEventListener('click',e=>{const b=e.target.closest('#lb-strip button');if(b){idx=+b.dataset.i;renderLB()} if(e.target.classList.contains('lb-stage'))closeLB()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeLB();closeVideo()}
  if(!lb.classList.contains('open'))return;
  if(e.key==='ArrowRight'){idx=(idx+1)%set.length;renderLB()}
  if(e.key==='ArrowLeft'){idx=(idx-1+set.length)%set.length;renderLB()}
});
let tx=0;lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50){idx=(idx+(d<0?1:-1)+set.length)%set.length;renderLB()}});
window.FSM.openLB=openLB;
// any [data-gallery] container: its .shot children become a lightbox set
document.addEventListener('click',e=>{
  const s=e.target.closest('.shot'); if(!s)return;
  const g=s.closest('[data-gallery]'); if(!g)return;
  const shots=[...g.querySelectorAll('.shot')];
  openLB(shots.map(x=>{const im=x.querySelector('img');return{src:im?im.getAttribute('src'):'',alt:im?im.alt:(x.dataset.alt||'')}}),shots.indexOf(s),g.dataset.gallery);
});

/* ---------- reveal + counters ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
window.FSM.observe = root => (root||document).querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));
window.FSM.observe();
const co=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;const el=e.target,to=+el.dataset.to,suf=el.dataset.suffix||'+';let st=null;
  const step=t=>{if(!st)st=t;const p=Math.min((t-st)/1600,1);el.textContent=Math.floor(to*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);co.unobserve(el);
}),{threshold:.4});
document.querySelectorAll('.count').forEach(el=>co.observe(el));

/* ---------- forms (front-end only: connect to your email service when hosting) ---------- */
document.querySelectorAll('form[data-form]').forEach(f=>{
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const msg=f.querySelector('.form-msg'); if(msg){msg.style.display='block'}
    f.reset(); f.querySelectorAll('.drop').forEach(d=>{d.classList.remove('has');const t=d.querySelector('span');t&&(t.textContent=d.dataset.label||'Upload')});
  });
});
document.querySelectorAll('.drop input[type=file]').forEach(inp=>{
  inp.addEventListener('change',()=>{const d=inp.closest('.drop');if(inp.files[0]){d.classList.add('has');d.querySelector('span').textContent='✓ '+inp.files[0].name}});
});
})();
