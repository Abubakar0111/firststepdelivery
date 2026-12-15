/* Edit these posts to share your own news. "img" can be a path like images/news/van.jpg */
window.NEWS = [
  {cat:'Announcement', date:'Dec 2026', title:'Our New 4K OB Van Is Ready to Roll', text:'A new outside broadcast unit joins the fleet, with more cameras, HDR and faster setups.', img:''},
  {cat:'Rentals', date:'Nov 2026', title:'New in the Rental House: Large-Format Cinema Kit', text:'Large-format cameras and full-frame cinema primes are now available for daily and weekly hire.', img:''},
  {cat:'Behind the Scenes', date:'Nov 2026', title:'Inside a 12-Camera Live Final', text:'How our crew planned, rigged and delivered a sold-out live broadcast in one day.', img:''},
  {cat:'Creators', date:'Oct 2026', title:'Five Reel Formats Brands Love Right Now', text:'The short-form styles getting the most views for our clients this year.', img:''},
  {cat:'Behind the Scenes', date:'Sep 2026', title:'Lighting a Desert Night Shoot', text:'Our gaffer explains how we lit a wide desert scene with LED and HMI sources.', img:''},
  {cat:'Announcement', date:'Aug 2026', title:"We're Hiring Camera Operators & Editors", text:'Join our growing team. Send your portfolio to careers@mediaabc.com.', img:''}
];
function renderNews(el, max, filterEl){
  let cur='All';
  const draw=()=>{
    el.innerHTML = NEWS.filter(n=>cur==='All'||n.cat===cur).slice(0,max).map(n=>`
      <article class="post reveal"><div class="thumb" ${n.img?`style="background-image:url('${n.img}')"`:''}>${n.img?'':'<div class="ph"><div>News image</div></div>'}</div>
      <div class="body"><small>${n.cat}</small><h4>${n.title}</h4><p>${n.text}</p><span class="date">${n.date}</span></div></article>`).join('');
    window.MEDIAABC && window.MEDIAABC.observe(el);
  };
  if(filterEl){
    const cats=['All',...new Set(NEWS.map(n=>n.cat))];
    filterEl.innerHTML=cats.map(c=>`<button class="chip${c==='All'?' active':''}" data-c="${c}">${c}</button>`).join('');
    filterEl.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;cur=b.dataset.c;filterEl.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x===b));draw()});
  }
  draw();
}
