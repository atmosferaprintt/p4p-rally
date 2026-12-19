// Страница «Афиша»: меню, прокрутка, ряд показательного матча с катящимся мячом, шторки фото, просмотр снимков.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let lenis = null;

  /* ---------- меню ---------- */
  const btn = $('.hdr-menu'), menu = $('#mmenu');
  const setMenu = open => { btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open; open ? lenis?.stop() : lenis?.start(); document.body.style.overflow = open ? 'hidden' : ''; };
  btn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); } });

  /* ---------- видео идёт, только пока его видно ---------- */
  const vids = $$('video');
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; v.seen = e.isIntersecting; if (v.seen && !RM && !document.hidden) v.play().catch(() => {}); else v.pause(); }), { rootMargin: '10% 0px' });
  if (RM) vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); }); else vids.forEach(v => io.observe(v));
  document.addEventListener('visibilitychange', () => vids.forEach(v => { if (v.seen && !document.hidden && !RM) v.play().catch(() => {}); else v.pause(); }));

  /* ---------- последний ряд фото: почти полный растягивается до края, короткий остаётся как есть ---------- */
  const grid = $('.gal-in'), fill = () => { grid.classList.remove('full'); const c = $$('.g', grid), y = c[c.length - 1].offsetTop, w = c.filter(e => e.offsetTop === y).reduce((n, e) => n + e.offsetWidth, 0); grid.classList.toggle('full', w > grid.offsetWidth * 0.62); };
  fill(); let ft = 0, fw = innerWidth; addEventListener('resize', () => { if (innerWidth === fw) return; fw = innerWidth; clearTimeout(ft); ft = setTimeout(fill, 150); });

  /* ---------- просмотр фото ---------- */
  const lb = $('.lb'), im = $('.lb-img', lb), num = $('.lb-n', lb), shots = $$('.gal .ph'), names = shots.map(b => b.dataset.full);
  const dir = (b => b.slice(0, b.lastIndexOf('/') + 1))($('.gal .ph img').getAttribute('src'));
  let cur = 0, back = null;
  const show = i => {
    cur = (i + names.length) % names.length; const t = $('img', shots[cur]);
    im.src = t.currentSrc || t.src; im.alt = t.alt; num.textContent = `${cur + 1} из ${names.length}`;
    const r = t.getAttribute('width') / t.getAttribute('height'), big = new Image(), want = cur;       // сначала маленький снимок, потом большой на то же место
    im.style.aspectRatio = r; im.style.width = `min(100vw - ${innerWidth < 761 ? 0 : 180}px, (100svh - ${innerWidth < 761 ? 150 : 96}px) * ${r.toFixed(4)})`;
    big.onload = () => { if (want === cur) im.src = big.src; }; big.src = dir + names[cur] + '.webp';
    for (const d of [1, -1]) new Image().src = dir + names[(cur + d + names.length) % names.length] + '.webp';
  };
  const open = b => {
    const i = names.indexOf(b.dataset.full); back = b; lb.hidden = false; lenis?.stop(); document.body.style.overflow = 'hidden'; show(i < 0 ? 0 : i); $('.lb-x', lb).focus({ preventScroll: true });
    if (window.gsap && !RM) {                                                                          // снимок вырастает со своего места
      const a = $('img', b).getBoundingClientRect(), z = im.getBoundingClientRect();
      gsap.fromTo(lb, { backgroundColor: 'rgba(8,10,16,0)' }, { backgroundColor: 'rgba(8,10,16,.95)', duration: 0.35, ease: 'none', clearProps: 'backgroundColor' });
      gsap.fromTo(im, { x: a.left + a.width / 2 - z.left - z.width / 2, y: a.top + a.height / 2 - z.top - z.height / 2, scale: a.width / z.width }, { x: 0, y: 0, scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' });
    }
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; lenis?.start(); back?.focus({ preventScroll: true }); };
  const step = d => { show(cur + d); if (window.gsap && !RM) gsap.fromTo(im, { x: 60 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity' }); };
  $$('.ph').forEach(b => b.addEventListener('click', () => open(b)));
  $('.lb-x', lb).addEventListener('click', close); $('.lb-p', lb).addEventListener('click', () => step(-1)); $('.lb-f', lb).addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Tab') { const f = $$('.lb-b', lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  let x0 = null;
  lb.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX; });
  lb.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 46) step(e.clientX < x0 ? 1 : -1); x0 = null; });

  if (!window.gsap || RM) { html.classList.add('calm'); return; }

  /* ---------- движение ---------- */
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 }); window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]:not(.skip)').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href') === '#top' ? 'body' : a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.6, easing: x => 1 - Math.pow(1 - x, 4) }); }));

  const up = (els, trigger, o = {}) => gsap.from(els, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, ...o, scrollTrigger: { trigger, start: 'top 84%', toggleActions: 'play none none reverse' } });
  const roll = $('.roll'), sq = $('.ball-seam', roll), hops = $$('.run .ph').length;
  // мяч катится вдоль линии и подскакивает у каждого снимка
  const ballAt = p => { const w = $('.run-floor').offsetWidth - 2 * roll.offsetLeft - roll.offsetWidth, x = p * w, y = Math.abs(Math.sin(p * Math.PI * hops)) * 30; roll.style.transform = `translate3d(${x.toFixed(1)}px,${(-y).toFixed(1)}px,0)`; sq.style.transform = `rotate(${(x * 2.6).toFixed(1)}deg)`; };

  const start = () => {
    gsap.from('.e-page, .e-h1 span, .e-dates, .e-hero .lead, .e-hero .btns', { y: 70, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.from('.e-hero-ph', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut', clearProps: 'clipPath' });

    gsap.matchMedia().add('(min-width: 761px)', () => {
      const track = $('.run-track'), dist = () => track.scrollWidth - html.clientWidth;
      const run = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.run', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: true, invalidateOnRefresh: true, onUpdate: s => ballAt(s.progress), onRefresh: s => ballAt(s.progress) } });
      // снимок внутри рамки чуть отстаёт от рамки
      $$('.run .ph img').forEach(i => gsap.fromTo(i, { xPercent: 4, scale: 1.09 }, { xPercent: -4, scale: 1.09, ease: 'none', scrollTrigger: { trigger: i.parentElement, containerAnimation: run, start: 'left right', end: 'right left', scrub: true } }));
      gsap.fromTo('.hall-v video', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.hall', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      return () => {};
    }).add('(max-width: 760px)', () => {
      const track = $('.run-track'), f = () => ballAt(clamp(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth), 0, 1));
      track.addEventListener('scroll', f, { passive: true }); f(); return () => track.removeEventListener('scroll', f);
    });

    // шторка, как на главной: цвет приходит за салатовой линией
    $$('.wipe').forEach((b, i) => {
      const base = $('img', b), c = base.cloneNode(), e = document.createElement('i'); c.alt = ''; c.className = 'wipe-c'; e.className = 'wipe-e'; c.removeAttribute('loading'); b.append(c, e); b.classList.add('on');
      const o = { u: 0 }, dir = i % 2 ? -1 : 1, draw = () => { const q = ((1 - o.u) * 100).toFixed(2); c.style.clipPath = dir > 0 ? `inset(0 ${q}% 0 0)` : `inset(0 0 0 ${q}%)`; e.style.opacity = o.u > 0.004 && o.u < 0.996 ? 1 : 0; e.style.transform = `translateX(${(dir > 0 ? o.u : 1 - o.u) * b.offsetWidth - 2}px)`; };
      draw(); gsap.to(o, { u: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: b, start: 'top 82%', end: 'top 26%', scrub: 0.4 } });
    });
    up('.run-head > *', '.run-head'); up('.games-top .h2 > span', '.games-top .h2'); up('.hall-h', '.hall-h', { yPercent: 40 }); up('.award .h2', '.award .h2'); up('.award-ph', '.award-ph'); up('.prizes li', '.prizes', { stagger: 0.12 });
    up('.award-row .ph', '.award-row'); up('.gal .h2', '.gal .h2'); up('.cd-text > *', '.cd-text'); up('.coach', '.coaches', { stagger: 0.1 }); $$('.join-c').forEach(c => up([...c.children], c));
    // поочерёдно выходят только снимки на экране: после прыжка вниз последние не ждут, пока появятся все верхние
    const seen = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    ScrollTrigger.batch('.g', { start: 'top 96%', once: true, onEnter: all => { const b = all.filter(seen); gsap.set(all.filter(e => !b.includes(e)), { opacity: 1 }); if (b.length) gsap.fromTo(b, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' }); } });
    gsap.set('.g', { opacity: 0 });
    if (location.hash && location.hash !== '#championship') { const t = $(location.hash); if (t) setTimeout(() => { ScrollTrigger.refresh(); lenis.resize(); lenis.scrollTo(t, { immediate: true, force: true }); }, 60); }
    html.dataset.ready = '1';
  };
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
