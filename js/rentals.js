(function(){
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const CATS = window.RENTAL_CATS;
const ITEMS = window.RENTALS.map((r,i)=>{
  const name=(r[1]==='Generic'?'':r[1]+' ')+r[2];
  return {i, cat:r[0], brand:r[1], model:r[2], specs:r[3].split('|'), badge:r[4], price:+r[5]||0, name, slug:slugify(name)};
});
const BY = Object.fromEntries(ITEMS.map(x=>[x.slug,x]));
const C = window.FSM.CONTACT;
const PH = window.RENTAL_PHOTOS || {};
const ALIAS = window.RENTAL_PHOTO_ALIAS || {};
const photoSlug = s => PH[s] ? s : (ALIAS[s] && PH[ALIAS[s]] ? ALIAS[s] : null);
const aed = n => 'AED ' + Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const MAX_QTY=10, MAX_DAYS=90;

const ICONS = {
 packages:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18"/>',
 cinema:'<rect x="2" y="7" width="13" height="10" rx="1.5"/><path d="M15 10l5-2.5v9L15 14"/><circle cx="6" cy="5" r="2"/><circle cx="11" cy="5" r="2"/>',
 broadcast:'<rect x="5" y="8" width="12" height="8" rx="1.5"/><path d="M17 10h3v4h-3M2 11h3M8 8V5h6v3M8 16l-2 5M14 16l2 5"/>',
 mirrorless:'<rect x="2" y="7" width="20" height="13" rx="2"/><circle cx="12" cy="13.5" r="4"/><path d="M8 7l1.5-3h5L16 7"/>',
 pov:'<rect x="5" y="4" width="14" height="10" rx="2"/><circle cx="12" cy="9" r="3"/><path d="M9 14v3h6v-3M7 20h10"/>',
 aerial:'<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
 blens:'<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M18 9h3v6h-3"/><circle cx="7" cy="12" r="2.5"/>',
 clens:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
 plens:'<path d="M6 4h12v16H6z"/><path d="M6 8h12M6 16h12M9 4v16"/>',
 light:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z"/>',
 grip:'<path d="M3 20h18M6 20l6-14 6 14M12 6l7-3"/>',
 stream:'<path d="M5 12a7 7 0 0114 0"/><path d="M2 12a10 10 0 0120 0"/><circle cx="12" cy="14" r="2"/><path d="M12 16v5"/>',
 mix:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8v8M12 8v8M17 8v8"/>',
 speakers:'<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><circle cx="12" cy="6.5" r="1.5"/>',
 mics:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4"/>',
 wireless:'<rect x="8" y="8" width="8" height="13" rx="2"/><path d="M12 8V3M8 5a6 6 0 018 0"/>'
};
const icon = c => `<svg viewBox="0 0 24 24" fill="none" stroke="#e3a83c" stroke-width="1.3">${ICONS[c]||ICONS.cinema}</svg>`;
const catName = Object.fromEntries(CATS);

/* ---------- state ---------- */
let state = {cat:'all', q:'', brand:'', sort:''};
let cart = [];   // [{id: slug, qty, days}]
try{ cart = (JSON.parse(localStorage.getItem('mabc-cart')||'[]')).filter(l=>BY[l.id]) }catch(e){}
const save = ()=>{ try{localStorage.setItem('mabc-cart',JSON.stringify(cart))}catch(e){} };
const inCart = id => cart.some(l=>l.id===id);
const clamp = (n,min,max) => Math.max(min,Math.min(max,parseInt(n,10)||min));
const lineTotal = l => BY[l.id].price * l.qty * l.days;
const cartTotal = () => cart.reduce((s,l)=>s+lineTotal(l),0);

/* ---------- sidebar & filters ---------- */
const side = document.getElementById('r-side');
const count = c => c==='all' ? ITEMS.length : ITEMS.filter(i=>i.cat===c).length;
side.insertAdjacentHTML('beforeend',[['all','All Equipment'],...CATS].map(([k,l])=>`<button class="r-cat" data-c="${k}">${l}<span>${count(k)}</span></button>`).join(''));
side.addEventListener('click',e=>{const b=e.target.closest('.r-cat');if(!b)return;state.cat=b.dataset.c;history.replaceState(null,'',state.cat==='all'?location.pathname:'#'+state.cat);render();
  if(innerWidth<900)document.getElementById('r-grid').scrollIntoView({behavior:'smooth',block:'start'})});
const bsel = document.getElementById('r-brand');
[...new Set(ITEMS.map(i=>i.brand).filter(b=>b!=='Generic'))].sort().forEach(b=>bsel.insertAdjacentHTML('beforeend',`<option>${b}</option>`));
bsel.onchange=()=>{state.brand=bsel.value;render()};
document.getElementById('r-sort').onchange=e=>{state.sort=e.target.value;render()};
document.getElementById('r-q').addEventListener('input',e=>{state.q=e.target.value.trim().toLowerCase();render()});

/* ---------- grid ---------- */
const grid = document.getElementById('r-grid');
function render(){
  document.querySelectorAll('.r-cat').forEach(b=>b.classList.toggle('on',b.dataset.c===state.cat));
  let list = ITEMS.filter(i=>(state.cat==='all'||i.cat===state.cat)&&(!state.brand||i.brand===state.brand)&&(!state.q||(i.name+' '+i.specs.join(' ')+' '+catName[i.cat]).toLowerCase().includes(state.q)));
  if(state.sort==='low') list=[...list].sort((a,b)=>a.price-b.price);
  if(state.sort==='high') list=[...list].sort((a,b)=>b.price-a.price);
  document.getElementById('r-count').textContent = `${list.length} item${list.length===1?'':'s'}`;
  grid.innerHTML = list.length ? list.map(i=>{
    const ps=photoSlug(i.slug), n=ps?PH[ps]:0, on=inCart(i.slug);
    return `<article class="gear">
      <div class="gear-img" data-slug="${i.slug}"><span class="brand">${i.brand==='Generic'?catName[i.cat]:i.brand}</span>${i.badge?`<span class="tag">${i.badge}</span>`:''}
        ${ps?`<img class="ok" src="img/${ps}-1.jpg" alt="${i.name}" loading="lazy"><span class="pcount">⤢ ${n>1?n+' photos':'View'}</span>`:icon(i.cat)}</div>
      <div class="gear-body"><h4>${i.name}</h4>
        <div class="specs">${i.specs.map(s=>`<span>${s}</span>`).join('')}</div>
        <div class="price"><b>${aed(i.price)}</b><small>/ day</small></div>
        <div class="gear-actions"><button class="btn btn-primary add${on?' on':''}" data-id="${i.slug}">${on?'✓ In cart':'+ Add to cart'}</button>
        <a class="btn btn-ghost" href="mailto:${C.rentals}?subject=${encodeURIComponent('Rental question: '+i.name)}&body=${encodeURIComponent('Hi First Step Move, is the '+i.name+' available to rent?')}">Ask</a></div>
      </div>
    </article>`}).join('') : '<div class="empty">No equipment matches your search. Try another word or category, or <a href="../contact.html" style="color:var(--accent)">ask us</a>.</div>';
}
grid.addEventListener('click',e=>{
  const g=e.target.closest('.gear-img');
  if(g){const i=BY[g.dataset.slug],ps=photoSlug(i.slug),n=ps?PH[ps]:0;if(n){window.FSM.openLB(Array.from({length:n},(_,k)=>({src:`img/${ps}-${k+1}.jpg`,alt:i.name})),0,i.name)}return}
  const b=e.target.closest('.add');if(!b)return;const id=b.dataset.id;
  if(inCart(id)){openD();return}
  cart.push({id,qty:1,days:defaultDays()}); save(); render(); updateCart(); toast(BY[id].name+' added to cart');
});

/* ---------- cart drawer ---------- */
const fab=document.getElementById('q-fab'),drawer=document.getElementById('q-drawer'),scrim=document.getElementById('q-scrim');
const list=document.getElementById('q-list');
const startEl=document.getElementById('q-start'), endEl=document.getElementById('q-end');
function today(){const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
startEl.min=today(); endEl.min=today();
function defaultDays(){ const s=startEl.value,e=endEl.value; if(s&&e){const n=Math.round((new Date(e)-new Date(s))/864e5)+1; if(n>=1) return clamp(n,1,MAX_DAYS)} return 1 }
function onDates(){
  if(startEl.value){endEl.min=startEl.value; if(endEl.value && endEl.value<startEl.value) endEl.value=startEl.value}
  if(startEl.value&&endEl.value){const n=defaultDays(); cart.forEach(l=>l.days=n); save(); updateCart()}
}
startEl.onchange=onDates; endEl.onchange=onDates;

function updateCart(){
  const qtyTotal=cart.reduce((s,l)=>s+l.qty,0);
  document.getElementById('q-n').textContent=qtyTotal;
  fab.classList.toggle('show',cart.length>0);
  list.innerHTML = cart.length ? cart.map(l=>{const i=BY[l.id];return `
    <div class="citem" data-id="${l.id}">
      <div class="ctop"><div><b>${i.name}</b><small>${aed(i.price)} / day</small></div><button class="rm" data-rm aria-label="Remove">✕</button></div>
      <div class="cctl">
        <label>Qty<span class="stepper"><button data-d="qty" data-v="-1" aria-label="Less">−</button><input data-f="qty" value="${l.qty}" inputmode="numeric"><button data-d="qty" data-v="1" aria-label="More">+</button></span></label>
        <label>Days<span class="stepper"><button data-d="days" data-v="-1" aria-label="Fewer days">−</button><input data-f="days" value="${l.days}" inputmode="numeric"><button data-d="days" data-v="1" aria-label="More days">+</button></span></label>
        <b class="ltotal">${aed(lineTotal(l))}</b>
      </div>
      <small class="calc">${aed(i.price)} × ${l.qty} × ${l.days} day${l.days>1?'s':''}</small>
    </div>`}).join('') : '<p class="muted">Your cart is empty. Add equipment from the catalogue.</p>';
  document.getElementById('q-total').textContent=aed(cartTotal());
  document.getElementById('q-pay').disabled=!cart.length;
}
list.addEventListener('click',e=>{
  const row=e.target.closest('.citem'); if(!row)return; const l=cart.find(x=>x.id===row.dataset.id);
  if(e.target.closest('[data-rm]')){cart=cart.filter(x=>x!==l)}
  const b=e.target.closest('[data-d]'); if(b){const f=b.dataset.d; l[f]=clamp(l[f]+(+b.dataset.v),1,f==='qty'?MAX_QTY:MAX_DAYS)}
  save(); updateCart(); render(); if(!cart.length)closeD();
});
list.addEventListener('change',e=>{
  const inp=e.target.closest('[data-f]'); if(!inp)return; const row=inp.closest('.citem'); const l=cart.find(x=>x.id===row.dataset.id);
  const f=inp.dataset.f; l[f]=clamp(inp.value,1,f==='qty'?MAX_QTY:MAX_DAYS); save(); updateCart();
});
const openD=()=>{updateCart();drawer.classList.add('open');scrim.classList.add('show')}, closeD=()=>{drawer.classList.remove('open');scrim.classList.remove('show')};
fab.onclick=openD; scrim.onclick=closeD; document.getElementById('q-close').onclick=closeD;

/* ---------- toast ---------- */
let tt; function toast(t){let el=document.getElementById('toast'); if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el)}
  el.innerHTML=`${t} <button>View cart</button>`; el.querySelector('button').onclick=()=>{el.classList.remove('show');openD()}; el.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>el.classList.remove('show'),2600)}

/* ---------- payment (Nomod via our server) ---------- */
const v = id => document.getElementById(id).value.trim();
const msg = document.getElementById('q-msg');
let payOnline = false;
fetch(window.FSM.API_BASE+'/api/config').then(r=>r.ok?r.json():null).then(d=>{
  if(!d) throw 0; payOnline=true;
  if(d.mock) document.getElementById('q-mode').innerHTML='<span class="mode mock">Test mode: no real payment</span>';
}).catch(()=>{
  document.getElementById('q-mode').innerHTML='<span class="mode off">Online payment is waking up or not available right now. You can send your booking by email and we will reply with a payment link.</span>';
  document.getElementById('q-pay').textContent='Send booking by email'; document.getElementById('q-wa').style.display='none';
});
function message(){
  return `Hi First Step Move, I'd like to book this rental.\n\nName: ${v('q-name')}\nPhone: ${v('q-phone')}\nEmail: ${v('q-email')}\nDates: ${v('q-start')||'?'} to ${v('q-end')||'?'}\n\n`+
    cart.map(l=>`- ${BY[l.id].name} x${l.qty}, ${l.days} day(s) = ${aed(lineTotal(l))}`).join('\n')+`\n\nTotal: ${aed(cartTotal())}\nNotes: ${v('q-notes')}`;
}
document.getElementById('q-form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!cart.length) return;
  if(!payOnline){ mailBooking(); return }
  const btn=document.getElementById('q-pay'); btn.disabled=true; btn.textContent='Opening secure checkout... (can take up to a minute)'; msg.textContent='';
  const [first,...rest]=v('q-name').split(' ');
  try{
    const r=await fetch(window.FSM.API_BASE+'/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      cart:cart.map(l=>({id:l.id,qty:l.qty,days:l.days})),
      customer:{first_name:first,last_name:rest.join(' '),email:v('q-email'),phone_number:v('q-phone')},
      booking:{start:v('q-start'),end:v('q-end'),notes:v('q-notes')}
    })});
    const d=await r.json(); if(!r.ok||!d.url) throw new Error(d.error||'Checkout failed');
    location.href=d.url;
  }catch(err){ msg.textContent='Could not start payment: '+err.message+'. Please try again or send your booking by email.'; btn.disabled=false; btn.textContent='Pay securely with card' }
});
function mailBooking(){ location.href=`mailto:${C.rentals}?subject=${encodeURIComponent('Rental booking: '+v('q-name'))}&body=${encodeURIComponent(message())}` }
document.getElementById('q-wa').onclick=mailBooking;

/* ---------- start ---------- */
const h=location.hash.slice(1); if(h && catName[h]) state.cat=h;
render(); updateCart();
})();
