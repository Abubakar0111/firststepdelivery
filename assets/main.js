// year
document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());

// header scroll (only if header is transparent-on-top)
const header = document.getElementById('site-header');
if (header){
  if (header.dataset.solid === 'true'){
    header.classList.add('solid');
  } else {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive:true});
  }
}

// drawer
const burger = document.getElementById('burger');
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
if (burger && drawer && overlay){
  const toggleMenu = (open) => {
    drawer.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleMenu(!drawer.classList.contains('open')));
  overlay.addEventListener('click', () => toggleMenu(false));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
}

// reveal on scroll
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); revealObs.unobserve(e.target); } });
}, {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// counters
const fmt = (n) => n.toLocaleString('en-US');
const countObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count, suffix = el.dataset.suffix || '';
    const dur = 1600, start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.floor(eased * target)) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObs.unobserve(el);
  });
}, {threshold:.5});
document.querySelectorAll('[data-count]').forEach(el => countObs.observe(el));
