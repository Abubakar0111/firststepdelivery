(function(){
const P = window.PROJECTS, T = window.PROJECT_TYPES;
const layout = ['big','med','med','sm','sm','wide','wide','sm','sm','sm','sm','sm'];
const filters = document.getElementById('p-filters'), list = document.getElementById('p-list');
let cur = 'All';
filters.innerHTML = ['All',...T].filter(t=>t==='All'||P.some(p=>p.type===t))
  .map(t=>`<button class="chip${t==='All'?' active':''}" data-t="${t}">${t}<span class="cnt">${t==='All'?P.length:P.filter(p=>p.type===t).length}</span></button>`).join('');
filters.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;cur=b.dataset.t;filters.querySelectorAll('.chip').forEach(c=>c.classList.toggle('active',c===b));render()});
function shots(p){
  const n = p.photos.length || p.slots || 5;
  let out='';
  for(let i=0;i<n;i++){
    const cls = n<=5 ? ['big','med','med','wide','wide'][i] || 'sm' : layout[i] || 'sm';
    const src = p.photos[i];
    out += `<div class="shot ${cls}" data-alt="${p.title} photo ${i+1}">${src?`<img src="${src}" alt="${p.title} photo ${i+1}" loading="lazy">`:`<div class="ph"><div><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>${i===0?'Add project photo':''}</div></div>`}</div>`;
  }
  return out;
}
function render(){
  const items = P.filter(p=>cur==='All'||p.type===cur);
  list.innerHTML = items.map(p=>`
    <article class="project reveal">
      <div>
        <span class="eyebrow">${p.type} · ${p.year}</span>
        <h3>${p.title}</h3>
        <p class="muted">${p.desc}</p>
        <div class="meta"><div><small>Client</small><b>${p.client}</b></div><div><small>Our role</small><b>${p.role}</b></div><div><small>Location</small><b>${p.location}</b></div><div><small>Photos</small><b>${p.photos.length||p.slots}</b></div></div>
        <div class="hero-actions">
          <button class="btn btn-primary btn-sm" data-open>View Gallery</button>
          ${p.video?`<button class="btn btn-ghost btn-sm" data-play="${p.video}">▶ Watch Film</button>`:''}
        </div>
      </div>
      <div class="shots" data-gallery="${p.title}">${shots(p)}</div>
    </article>`).join('');
  list.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>b.closest('.project').querySelector('.shot').click()));
  window.MEDIAABC.observe(list);
}
render();
})();
