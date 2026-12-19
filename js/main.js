/* POUND4PADEL · вариант 03 «РОЗЫГРЫШ»
   Мяч ведёт по странице. Каждый перелёт между ударами является параболой с постоянной
   «гравитацией», где время равно прокрутке. Точки ударов привязаны к краям разделов и
   элементов; положение разделов (включая закреплённые и горизонтальный трек) считается
   аналитически из ScrollTrigger, поэтому мяч касается края ровно тогда, когда край там. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const LIME = '#E4F25A';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mk = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const hasGsap = !!window.gsap;

  /* ---------- мобильное меню (работает в любом режиме) ---------- */
  (function menu() {
    const btn = $('.hdr-menu'), m = $('#mmenu');
    if (!btn || !m) return;
    const set = open => {
      btn.setAttribute('aria-expanded', String(open)); m.hidden = !open;
      if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
      document.body.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', () => set(m.hidden));
    m.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { set(false); btn.focus(); } });
  })();

  /* ---------- форма: переключатель цвета через Flip ---------- */
  const kitImgs = $$('.kit');
  function setKit(kind, anim) {
    const front = kitImgs.find(i => i.dataset.kit === kind);
    if (!front || front.classList.contains('kit-front')) return;
    const state = anim && window.Flip ? Flip.getState(kitImgs, { props: 'opacity' }) : null;
    kitImgs.forEach(i => { const f = i === front; i.classList.toggle('kit-front', f); i.classList.toggle('kit-back', !f); });
    $$('.kit-b').forEach(b => { const on = b.dataset.kit === kind; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    if (state) Flip.from(state, { duration: 0.8, ease: 'power3.inOut', absolute: true, nested: true, zIndex: 3 });
  }
  const curKit = () => (kitImgs.find(i => i.classList.contains('kit-front')) || {}).dataset?.kit || 'cream';
  $$('.kit-b').forEach(b => b.addEventListener('click', () => setKit(b.dataset.kit, !RM)));

  /* ---------- инвесторам: 3 · 5 · 7 + рендер ---------- */
  const INV = ['3', '5', '7', 'r'];
  let invCur = '3';
  const invClip = $('.inv-clip');
  function setInv(n, anim) {
    if (n === invCur) return;
    const prev = invCur; invCur = n;
    const idx = Math.min(INV.indexOf(n), 2);
    const tabN = n === 'r' ? '7' : n;
    $$('.inv-tab').forEach(t => { const on = t.dataset.n === tabN; t.classList.toggle('is-on', on); t.setAttribute('aria-pressed', String(on)); });
    const cap = $('.inv-cap-n'); if (cap) cap.textContent = n === 'r' ? '07' : '0' + n;
    const swap = () => {
      $$('.inv-img, .inv-video').forEach(el => el.classList.toggle('is-on', el.dataset.n === n));
      const v = $('.inv-video');
      if (v) {
        if (n === 'r') loadVideo().then(ok => { if (!ok || invCur !== 'r') return; const p = v.play(); if (p && p.catch) p.catch(() => v.classList.remove('is-on')); });
        else v.pause();
      }
    };
    const cin = $('.inv-count-in');
    if (!anim || !hasGsap) { swap(); if (cin) cin.style.transform = `translateY(${-idx * 33.3333}%)`; return; }
    gsap.to(cin, { yPercent: -idx * 33.3333, duration: 0.75, ease: 'back.out(1.6)', overwrite: true });
    gsap.fromTo('.inv-count', { rotation: INV.indexOf(n) > INV.indexOf(prev) ? -4 : 4 }, { rotation: 0, duration: 0.9, ease: 'elastic.out(1,.35)', overwrite: true });
    morphFrame(invClip, n === 'r' ? 'o' : n, swap);
  }
  $$('.inv-tab').forEach(t => t.addEventListener('click', () => setInv(t.dataset.n, !RM)));
  // видео забираем целиком и отдаём как blob: без оборванных потоковых запросов
  let videoP = null;
  function loadVideo() {
    const v = $('.inv-video');
    if (!v) return Promise.resolve(false);
    if (videoP) return videoP;
    const srcEl = v.querySelector('source');
    const url = srcEl ? srcEl.getAttribute('src') : v.dataset.src;
    videoP = fetch(url).then(r => (r.ok ? r.blob() : null)).then(b => {
      if (!b) return false;
      if (srcEl) srcEl.parentNode.removeChild(srcEl);
      v.src = URL.createObjectURL(b); return true;
    }).catch(() => false);
    return videoP;
  }

  /* ---------- контуры для масок ---------- */
  function glyphPath(key, cx, cy, h) {
    const g = window.GLYPHS && window.GLYPHS[key];
    if (!g) return circlePath(cx, cy, h * 0.3);
    const tx = cx - (g.w * h) / 2, ty = cy - h / 2;
    return g.d.replace(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (m, a, b) => `${(+a * h + tx).toFixed(1)} ${(+b * h + ty).toFixed(1)}`);
  }
  const circlePath = (cx, cy, r) => `M${cx - r},${cy}A${r},${r} 0 1 0 ${cx + r},${cy}A${r},${r} 0 1 0 ${cx - r},${cy}Z`;
  const rectPath = (w, h) => `M0,0L${w},0L${w},${h}L0,${h}Z`;
  const setClip = (el, d) => { el.style.clipPath = `path(evenodd, '${d}')`; };

  function morphFrame(el, key, onMid) {
    const proxy = $('#proxyInv');
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!proxy || !window.MorphSVGPlugin || !w) { onMid(); return; }
    const rect = rectPath(w, h);
    const mid = key === 'o' ? circlePath(w / 2, h / 2, h * 0.36) : glyphPath(key, w / 2, h / 2, h * 0.9);
    gsap.killTweensOf(proxy);
    proxy.setAttribute('d', rect);
    gsap.timeline({ onUpdate: () => setClip(el, proxy.getAttribute('d')), onComplete: () => { el.style.clipPath = ''; } })
      .to(proxy, { morphSVG: { shape: mid, shapeIndex: 'auto' }, duration: 0.42, ease: 'power3.in' })
      .add(onMid)
      .to(proxy, { morphSVG: { shape: rect }, duration: 0.7, ease: 'expo.out' });
  }

  if (!hasGsap) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin, DrawSVGPlugin, MorphSVGPlugin, Flip, CustomEase, Physics2DPlugin);
  if (RM) { html.classList.remove('intro'); return; }

  html.classList.add('fx-on');
  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => fontsReady.then(start));
  else fontsReady.then(start);

  /* =================================================================== */
  function start() {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    const hdr = $('#hdr');
    lenis.on('scroll', ({ scroll }) => hdr.classList.toggle('is-solid', scroll > 30));

    $$('a[href^="#"]:not(.skip)').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id.length > 1 ? $(id) : null;
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.8, easing: x => 1 - Math.pow(1 - x, 4) });
    }));

    /* разбиение текста */
    const SA = SplitText.create('.h1-a', { type: 'chars', charsClass: 'ch' });
    const SB = SplitText.create('.h1-b', { type: 'chars', charsClass: 'ch' });
    const SD = SplitText.create('.camp-dates', { type: 'words,chars', charsClass: 'ch' });
    const heads = new Map();
    $$('.h2').forEach(h => heads.set(h, SplitText.create(h, { type: 'words,chars', charsClass: 'hc' })));
    const SG = SplitText.create('.wm-foot .wm-in', { type: 'chars', charsClass: 'gc' });

    const ballCtl = Ball();
    const mm = gsap.matchMedia();
    let rally = null;
    gsap.ticker.add(() => { if (rally) rally.tick(); ballCtl.render(); });
    mm.add({ pin: '(min-width: 761px)', flow: '(max-width: 760px)' }, ctx => {
      const isPin = !!ctx.conditions.pin;
      rally = Rally({ isPin, SD, heads, SG, ball: ballCtl, lenis });
      return () => { rally && rally.destroy(); rally = null; };
    });

    headingReveals(heads);
    cursorAndMagnet();
    marquee(lenis);
    // видео играет только когда раздел виден и вкладка активна
    const vid = $('.inv-video');
    let invVisible = false;
    const syncVideo = () => {
      if (!vid || !vid.src) return;
      if (invVisible && invCur === 'r' && !document.hidden) { const pr = vid.play(); if (pr && pr.catch) pr.catch(() => {}); }
      else vid.pause();
    };
    ScrollTrigger.create({ trigger: '#investors', start: 'top bottom', end: 'bottom top', onToggle: self => { invVisible = self.isActive; syncVideo(); } });
    document.addEventListener('visibilitychange', syncVideo);

    // первый экран: ждём декодирования фото (не дольше 2.5 с), чтобы маска не раскрыла пустоту
    const heroImg = $('.hero-img');
    const imgReady = Promise.race([heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);
    if (scrollY < 40) imgReady.then(() => heroIntro({ SA, SB, getRally: () => rally, ball: ballCtl, lenis }));
    else { html.classList.remove('intro'); ballCtl.show(); gsap.set('.hud', { opacity: 1 }); ballCtl.intro = false; }
  }

  /* =================================================================== */
  /* Мяч: отрисовка, растяжение по скорости, сжатие на ударе, шлейф      */
  function Ball() {
    const el = $('#ball'), sq = $('.ball-sq', el), seam = $('.ball-seam', el);
    const ghosts = $$('.ball-ghosts i');
    const S = { x: -200, y: -200, r: 15, scale: 1, sqA: 0, sqAng: 0, spin: 0, vx: 0, vy: 0, lx: null, ly: null, intro: true, autoSquash: false, visible: false };
    const hist = [];
    function show() { if (S.visible) return; S.visible = true; gsap.to([el, ...ghosts], { opacity: 1, duration: 0.3 }); }
    function squash(normal, amt = 1) {
      S.sqAng = normal === 'x' ? 0 : Math.PI / 2;
      gsap.killTweensOf(S, 'sqA');
      gsap.fromTo(S, { sqA: amt }, { sqA: 0, duration: 0.62, ease: 'elastic.out(1, .32)' });
    }
    function render() {
      const dx = S.lx == null ? 0 : S.x - S.lx, dy = S.ly == null ? 0 : S.y - S.ly;
      const pvy = S.vy, pvx = S.vx;
      S.vx = lerp(S.vx, dx, 0.5); S.vy = lerp(S.vy, dy, 0.5);
      if (S.autoSquash) {
        if (pvy > 2.2 && dy < -0.5) squash('y', clamp(pvy / 18, 0.35, 1));
        if (Math.abs(pvx) > 2.2 && Math.sign(dx) !== Math.sign(pvx) && Math.abs(dx) > 0.5) squash('x', clamp(Math.abs(pvx) / 18, 0.35, 1));
      }
      S.lx = S.x; S.ly = S.y;
      const sp = Math.hypot(S.vx, S.vy);
      const st = 1 + Math.min(sp / 70, 0.3) * (1 - S.sqA);
      const va = Math.atan2(S.vy, S.vx);
      S.spin += S.vx * 1.6 + S.vy * 0.4;
      const r = S.r, a = S.sqA;
      el.style.transform = `translate3d(${(S.x - r).toFixed(2)}px,${(S.y - r).toFixed(2)}px,0)`;
      sq.style.transform = `scale(${S.scale.toFixed(3)}) rotate(${va}rad) scale(${st.toFixed(3)},${(1 / st).toFixed(3)}) rotate(${-va}rad) rotate(${S.sqAng}rad) scale(${(1 - 0.36 * a).toFixed(3)},${(1 + 0.24 * a).toFixed(3)}) rotate(${-S.sqAng}rad)`;
      seam.style.transform = `rotate(${(S.spin % 360).toFixed(1)}deg)`;
      hist.unshift(S.x, S.y); if (hist.length > 26) hist.length = 26;
      const vis = clamp((sp - 6) / 26, 0, 1);
      const lag = [2, 4, 7, 11], op = [0.34, 0.22, 0.13, 0.07];
      ghosts.forEach((g, i) => {
        const j = lag[i] * 2; const gx = hist[j] ?? S.x, gy = hist[j + 1] ?? S.y;
        g.style.transform = `translate3d(${(gx - r).toFixed(1)}px,${(gy - r).toFixed(1)}px,0) scale(${(1 - i * 0.12) * S.scale})`;
        g.style.opacity = S.visible ? (op[i] * vis).toFixed(3) : 0;
      });
    }
    return Object.assign(S, { show, squash, el, render, idleT0: 0 });
  }

  /* =================================================================== */
  /* Знак чемпионата «1» становится фотографией, фотография встаёт в подборку */
  function CupScene(isPin) {
    const film = $('.cup-film'), img = $('img', film), red = $('.cup-red', film), one = $('.cup-one'), cell = $('.cg-b');
    const IW = 1616, IH = 1080, CX = 0.24, CY = 0.55, STEM = 0.206;
    // контур цифры «1» (Oswald Bold), доли высоты
    const P = [[.137, 1], [.137, .2037], [.1235, .2111], [.0889, .2259], [.0506, .242], [.0148, .2568], [0, .2642], [0, .1111], [.0136, .1037], [.063, .0778], [.1198, .0457], [.1691, .0123], [.1815, 0], [.3432, 0], [.3432, 1]];
    const state = { on: 0, k: 0, s: 0, b: 0 };
    const split = isPin ? null : SplitText.create('.cup-say > span', { type: 'words' });
    let say;
    if (isPin) say = $$('.cup-say > span').map(sp => { const i = document.createElement('i'); i.style.cssText = 'display:block;font-style:normal'; i.append(...sp.childNodes); sp.append(i); return i; });
    else say = split.words;
    let w = 1, h = 1, full = null, box = null, from = null;
    const off = (el, root) => { let x = 0, y = 0, n = el; while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    function layout() {
      const sec = $('#afisha'), f = off(film, sec); w = film.offsetWidth; h = film.offsetHeight;
      // на узких высоких экранах фото не режет людей по бокам: остаётся полосой во всю ширину
      const fh = isPin ? Math.min(h, w / 1.42) : h; full = { x: 0, y: (h - fh) / 2, w, h: fh };
      if (isPin) {
        const o = off(one, sec), c = off(cell, sec), g = cell.parentElement; c.y -= g.offsetHeight / 2;
        from = { x: o.x - f.x + o.h * CX, y: o.y - f.y + o.h * CY, h: o.h }; box = { x: c.x - f.x, y: c.y - f.y, w: c.w, h: c.h };
      } else from = { x: w * 0.5, y: h * 0.53, h: h * 0.86 };
      draw();
    }
    function draw() {
      if (!full) return;
      const { on, k, s, b } = state;
      if (isPin) {
        const r = s > 0 ? { x: lerp(full.x, box.x, s), y: lerp(full.y, box.y, s), w: lerp(full.w, box.w, s), h: lerp(full.h, box.h, s) } : full;
        const base = full.w / IW, sc = Math.max(r.w / IW, r.h / IH) * (1 + 0.1 * (1 - k));
        img.style.width = full.w + 'px';
        img.style.transform = `translate3d(${(r.x + (r.w - IW * sc) / 2).toFixed(2)}px,${r.y.toFixed(2)}px,0) scale(${(sc / base).toFixed(4)})`;
        if (k >= 1) film.style.clipPath = `inset(${r.y.toFixed(1)}px ${(w - r.x - r.w).toFixed(1)}px ${(h - r.y - r.h).toFixed(1)}px ${r.x.toFixed(1)}px)`;
      } else if (k >= 1) film.style.clipPath = 'none';
      if (k < 1) {
        const big = (w * 1.12) / STEM, hh = from.h * Math.pow(big / from.h, k), x = lerp(from.x, full.x + full.w / 2, Math.min(1, k * 1.25)), y = lerp(from.y, full.y + full.h * 0.5, Math.min(1, k * 1.25)) + (1 - on) * h * 1.15 + b * 16;
        const a = (1 - on) * -0.5, ca = Math.cos(a), sa = Math.sin(a), sy = 1 - 0.05 * b;
        const y0 = full.y, y1 = full.y + full.h;
        film.style.clipPath = `path('M${P.map(([u, v]) => { const px = (u - CX) * hh, py = (v - CY) * hh * sy; return `${(x + px * ca - py * sa).toFixed(1)} ${clamp(y + px * sa + py * ca, k > 0.5 ? y0 : -1e5, k > 0.5 ? y1 : 1e5).toFixed(1)}`; }).join('L')}Z')`;
      }
      red.style.opacity = (1 - clamp((k - 0.1) / 0.45, 0, 1)).toFixed(3);
    }
    const spring = (o, p, v) => gsap.timeline().to(o, { [p]: v, duration: 0.08, ease: 'power2.out', overwrite: 'auto', onUpdate: draw }).to(o, { [p]: 0, duration: 0.9, ease: 'elastic.out(1,.3)', onUpdate: draw });
    return {
      state, say, layout, draw, bump: () => spring(state, 'b', 1),
      sayHit: () => gsap.timeline().to('.cup-say', { y: 9, duration: 0.08, ease: 'power2.out', overwrite: 'auto' }).to('.cup-say', { y: 0, duration: 0.9, ease: 'elastic.out(1,.3)' }),
      destroy() { split && split.revert(); if (isPin) say.forEach(i => i.replaceWith(...i.childNodes)); film.style.clipPath = ''; img.style.cssText = ''; red.style.opacity = ''; }
    };
  }

  /* =================================================================== */
  /* Розыгрыш: рамки разделов, точки ударов, перелёты, пунктир           */
  function Rally({ isPin, SD, heads, SG, ball, lenis }) {
    const secs = $$('.sec');
    const cleanups = [];
    const tweens = [];
    let W = 0, VH = 0, G = 32, R = 15, HDR = 76, maxS = 0;
    const GRAV = 0.009;

    /* рамки: каждый раздел (или горизонтальный трек) со своим слоем SVG */
    const frames = secs.map((sec, i) => {
      const h = isPin && sec.id === 'first-game';
      const el = h ? $('.first-track', sec) : sec;
      const svg = mk('svg', { class: 'fx', 'aria-hidden': 'true', focusable: 'false' });
      const gL = mk('g'), gM = mk('g'), gT = mk('g'), gR = mk('g');
      svg.append(gL, gM, gT, gR);
      el.appendChild(svg);
      cleanups.push(() => svg.remove());
      const wmIn = $('.wm-in', sec);
      return { i, sec, el, svg, gL, gM, gT, gR, kind: h ? 'h' : 'v', st: null, pinned: false, w: 0, h: 0, dist: 0, score: sec.dataset.score, wm: wmIn, foot: sec.id === 'footer', lines: {} };
    });
    const F = id => frames.find(f => f.sec.id === id);

    /* ---------- сцены ---------- */
    const dch = SD.chars;
    const cup = CupScene(isPin);
    cleanups.push(cup.destroy);
    if (isPin) {
      // АФИША: закреплённая сцена. Даты и знак «1» → «1» разрастается в фото → фото уменьшается в подборку кадров
      const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: cup.draw, scrollTrigger: { trigger: '#afisha', start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.4), pin: true, scrub: true, invalidateOnRefresh: true } });
      tl.from(dch, { x: () => gsap.utils.random(-innerWidth * 0.32, innerWidth * 0.32), y: () => gsap.utils.random(-300, 260), rotation: () => gsap.utils.random(-140, 140), scale: () => gsap.utils.random(0.3, 1.8), opacity: 0, duration: 0.12, ease: 'power3.out', stagger: { each: 0.005, from: 'random' } }, 0.01)
        .from('.camp-text > *', { y: 60, opacity: 0, duration: 0.06, stagger: 0.015, ease: 'power2.out' }, 0.07)
        .set('.cup-film', { visibility: 'visible' }, 0.001)
        .to(cup.state, { on: 1, duration: 0.1, ease: 'power3.out' }, 0.02)
        .to(cup.state, { k: 1, duration: 0.22, ease: 'sine.inOut' }, 0.25)
        .to('#afisha .afisha-in', { autoAlpha: 0, duration: 0.05 }, 0.39)
        .to('.cup-film', { '--shade': 1, duration: 0.1 }, 0.42)
        .set('.cup-say', { visibility: 'visible' }, 0.44)
        .from(cup.say, { yPercent: 120, duration: 0.08, stagger: 0.02, ease: 'power3.out' }, 0.44)
        .to(cup.say, { yPercent: -120, duration: 0.06, stagger: 0.012, ease: 'power2.in' }, 0.63)
        .to('.cup-film', { '--shade': 0, duration: 0.08 }, 0.64)
        .to(cup.state, { s: 1, duration: 0.17, ease: 'power2.inOut' }, 0.66)
        .set(['.cg-a', '.cg-c', '.cg-d', '.cg-e'], { visibility: 'visible' }, 0.68)
        .from('.cg-a', { x: () => -innerWidth * 0.45, duration: 0.14, ease: 'power2.out' }, 0.69)
        .from('.cg-e', { x: () => innerWidth * 0.45, duration: 0.14, ease: 'power2.out' }, 0.69)
        .from(['.cg-c', '.cg-d'], { y: () => innerHeight * 0.6, duration: 0.13, stagger: 0.02, ease: 'power2.out' }, 0.71)
        .to({}, { duration: 0.001 }, 0.999);
      F('afisha').st = tl.scrollTrigger; F('afisha').pinned = true;
      tweens.push(tl);
      // ВПЕРВЫЕ: горизонтальный корт
      const track = $('.first-track');
      const dist = () => track.offsetWidth - document.documentElement.clientWidth;
      const hT = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#first-game', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: true, invalidateOnRefresh: true } });
      F('first-game').st = hT.scrollTrigger; F('first-game').pinned = true;
      tweens.push(hT);
      $$('.fact').forEach(f => tweens.push(gsap.from(f.querySelectorAll('.fact-n, .h3, p'), { y: 70, opacity: 0, stagger: 0.07, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: f, containerAnimation: hT, start: 'left 78%', toggleActions: 'play none none reverse' } })));
      tweens.push(gsap.from('.fp-end > *', { y: 70, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.fp-end', containerAnimation: hT, start: 'left 70%', toggleActions: 'play none none reverse' } }));
      // ИНВЕСТОРАМ: закреплённая сцена, этапы меняет мяч
      const iST = ScrollTrigger.create({ trigger: '#investors', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.2), pin: true });
      F('investors').st = iST; F('investors').pinned = true;
      cleanups.push(() => iST.kill());
      const pre = ScrollTrigger.create({ trigger: '#investors', start: 'top bottom+=1200', once: true, onEnter: () => loadVideo() });
      cleanups.push(() => pre.kill());
    } else {
      tweens.push(gsap.from(dch, { y: () => gsap.utils.random(-160, 60), x: () => gsap.utils.random(-60, 60), rotation: () => gsap.utils.random(-90, 90), opacity: 0, stagger: { each: 0.01, from: 'random' }, ease: 'power3.out', scrollTrigger: { trigger: '.camp-dates', start: 'top 92%', end: 'top 50%', scrub: true } }));
      tweens.push(gsap.timeline({ onUpdate: cup.draw, scrollTrigger: { trigger: '.cup-film', start: 'top 70%', end: 'top 20%', scrub: true } }).set(cup.state, { on: 1 }, 0).to(cup.state, { k: 1, duration: 1, ease: 'sine.inOut' }, 0));
      tweens.push(gsap.from(cup.say, { yPercent: 60, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.cup-say', start: 'top 88%', toggleActions: 'play none none reverse' } }));
      $$('.cg').forEach(el => tweens.push(gsap.from(el, { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 94%', toggleActions: 'play none none reverse' } })));
      tweens.push(gsap.from('.camp-text > *', { y: 40, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.camp-text', start: 'top 85%', toggleActions: 'play none none reverse' } }));
    }
    // простые рамки без закрепления
    frames.forEach(f => { if (!f.st) { f.st = ScrollTrigger.create({ trigger: f.sec, start: 'top top', end: 'bottom top' }); cleanups.push(() => f.st.kill()); } });

    /* ---------- геометрия ---------- */
    function originY(f, s) {
      const st = f.st;
      if (f.pinned) return s < st.start ? st.start - s : s < st.end ? 0 : st.end - s;
      return st.start - s;
    }
    function originX(f, s) {
      if (f.kind !== 'h') return 0;
      const st = f.st; return -f.dist * clamp((s - st.start) / Math.max(1, st.end - st.start), 0, 1);
    }
    function loc(el, f) {
      let x = 0, y = 0, n = el;
      while (n && n !== f.el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      if (n !== f.el) { const a = el.getBoundingClientRect(), b = f.el.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    }
    const fs = el => parseFloat(getComputedStyle(el).fontSize) || 16;
    const frameAt = (s, y) => {
      for (const f of frames) { const oy = originY(f, s); if (y >= oy && y < oy + f.h) return f; }
      return y < 0 ? frames[0] : frames[frames.length - 1];
    };

    /* ---------- линии корта ---------- */
    function wallD(f, side, y0 = 0, amp = 0) {
      const x = side === 'L' ? G + 1 : f.w - G - 1;
      if (!amp) return `M${x},0V${f.h}`;
      const s = side === 'L' ? -1 : 1, a = 120;
      return `M${x},0V${y0 - a}Q${x + s * amp * 2},${y0} ${x},${y0 + a}V${f.h}`;
    }
    function topD(f, x0 = 0, amp = 0) {
      if (!amp) return `M${G},1H${f.w - G}`;
      const a = 140;
      return `M${G},1H${x0 - a}Q${x0},${1 + amp * 2} ${x0 + a},1H${f.w - G}`;
    }
    function drawLines(f) {
      f.gL.textContent = '';
      const cls = 'ln' + (f.foot ? ' ln-foot' : '');
      f.lines.L = mk('path', { class: cls, d: wallD(f, 'L') });
      f.lines.R = mk('path', { class: cls, d: wallD(f, 'R') });
      f.gL.append(f.lines.L, f.lines.R);
      if (f.i > 0) { f.lines.T = mk('path', { class: cls, d: topD(f) }); f.gL.append(f.lines.T); }
      if (f.foot) [f.lines.L, f.lines.R, f.lines.T].forEach(p => p && (p.style.stroke = 'rgba(223,216,198,.7)'));
    }
    function bulge(f, side, y) {
      const p = f.lines[side]; if (!p) return;
      const o = { a: 0 };
      gsap.timeline().to(o, { a: 13, duration: 0.07, ease: 'power2.out', onUpdate: () => p.setAttribute('d', wallD(f, side, y, o.a)) })
        .to(o, { a: 0, duration: 1.1, ease: 'elastic.out(1.3,.22)', onUpdate: () => p.setAttribute('d', wallD(f, side, y, o.a)) });
    }
    function ripple(f, x, dir) {
      const p = f.lines.T; if (!p) return;
      const o = { a: 0 };
      gsap.timeline().to(o, { a: 18 * dir, duration: 0.09, ease: 'power2.out', onUpdate: () => p.setAttribute('d', topD(f, x, o.a)) })
        .to(o, { a: 0, duration: 1.3, ease: 'elastic.out(1.2,.2)', onUpdate: () => p.setAttribute('d', topD(f, x, o.a)) });
    }
    // линии прорисовываются при входе раздела
    frames.forEach(f => {
      const t = ScrollTrigger.create({ trigger: f.sec, start: 'top 92%', once: true, onEnter: () => {
        const ps = [f.lines.T, f.lines.L, f.lines.R].filter(Boolean);
        if (f.i === 0) return;
        gsap.fromTo(ps, { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.2, ease: 'power3.inOut', stagger: 0.08, onComplete: () => ps.forEach(p => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }) });
      } });
      cleanups.push(() => t.kill());
    });

    /* ---------- реакции на удар ---------- */
    function rings(f, x, y, n, side) {
      for (let j = 0; j < 2; j++) {
        const c = mk('circle', { cx: x, cy: y, r: R, class: 'rg', stroke: j ? '#fff' : LIME });
        f.gR.appendChild(c);
        gsap.fromTo(c, { attr: { r: R * 0.9, 'stroke-width': 4 }, opacity: 1 }, { attr: { r: R * (2.5 + j * 1.5), 'stroke-width': 0.6 }, opacity: 0, duration: 0.75 + j * 0.3, delay: j * 0.07, ease: 'expo.out', onComplete: () => c.remove() });
      }
      const base = n === 'x' ? (side === 'L' ? 0 : Math.PI) : -Math.PI / 2;
      const cx = n === 'x' ? x + (side === 'L' ? -R : R) : x, cy = n === 'x' ? y : y + R;
      for (let j = 0; j < 7; j++) {
        const a = base + (j - 3) * 0.34 + (Math.random() - 0.5) * 0.2;
        const r0 = 4, r1 = 16 + Math.random() * 18;
        const l = mk('line', { x1: cx, y1: cy, x2: cx, y2: cy, stroke: j % 2 ? '#fff' : LIME, 'stroke-width': 2, 'stroke-linecap': 'round' });
        f.gR.appendChild(l);
        const o = { p: 0 };
        gsap.to(o, { p: 1, duration: 0.5, ease: 'power3.out', onUpdate: () => {
          const ra = r0 + (r1 - r0) * o.p, rb = r0 + (r1 - r0) * Math.min(1, o.p * 1.6) + 8;
          l.setAttribute('x1', cx + Math.cos(a) * ra); l.setAttribute('y1', cy + Math.sin(a) * ra);
          l.setAttribute('x2', cx + Math.cos(a) * rb); l.setAttribute('y2', cy + Math.sin(a) * rb);
          l.setAttribute('opacity', 1 - o.p);
        }, onComplete: () => l.remove() });
      }
    }
    const wave = chars => (dir, I) => {
      const bx = ball.x;
      chars.forEach(c => {
        const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - bx);
        if (d > 320) return;
        const k = Math.pow(1 - d / 320, 2);
        gsap.timeline({ delay: d / 1600 }).to(c, { y: 18 * k + 2, scaleY: 1 - 0.18 * k, duration: 0.09, ease: 'power2.out', overwrite: 'auto' })
          .to(c, { y: 0, scaleY: 1, duration: 1, ease: 'elastic.out(1,.3)' });
      });
    };
    const dip = el => () => {
      if (!el) return;
      gsap.timeline().to(el, { yPercent: 2.4, duration: 0.08, ease: 'power2.out', overwrite: 'auto' }).to(el, { yPercent: 0, duration: 0.9, ease: 'elastic.out(1,.3)' });
    };
    const kitHit = () => { dip($('.prod-kit'))(); setKit(curKit() === 'cream' ? 'blue' : 'cream', true); };
    const mqEl = $('.marquee');
    const mqHit = () => gsap.timeline().to(mqEl, { rotation: -3.6, yPercent: 8, duration: 0.08, ease: 'power2.out', overwrite: 'auto' }).to(mqEl, { rotation: -2, yPercent: 0, duration: 1.2, ease: 'elastic.out(1,.25)' });
    const racketKick = { a: 0 };
    const racketHit = dir => gsap.timeline().to(racketKick, { a: 6 * dir, duration: 0.07, ease: 'power2.out', overwrite: 'auto' }).to(racketKick, { a: 0, duration: 1.1, ease: 'elastic.out(1,.28)' });
    const netEl = $('.first-net');
    const netHit = dir => gsap.timeline().to(netEl, { skewX: 16 * dir, scaleY: 0.9, duration: 0.09, ease: 'power2.out', overwrite: 'auto' }).to(netEl, { skewX: 0, scaleY: 1, duration: 1.2, ease: 'elastic.out(1.1,.25)' });
    const countHit = () => gsap.timeline().to('.inv-count', { yPercent: 3, duration: 0.07, ease: 'power2.out', overwrite: 'auto' }).to('.inv-count', { yPercent: 0, duration: 0.9, ease: 'elastic.out(1,.3)' });
    const gameHit = dir => {
      if (dir < 0) return;
      SG.chars.forEach((c, i) => gsap.timeline({ delay: i * 0.07 }).to(c, { y: -70, duration: 0.32, ease: 'power2.out' }).to(c, { y: 0, duration: 0.7, ease: 'bounce.out' }));
      const f = frames[frames.length - 1];
      for (let j = 0; j < 3; j++) gsap.delayedCall(j * 0.16, () => rings(f, ball.x - originX(f, scrollY), ball.y - originY(f, scrollY), 'y'));
    };

    /* ---------- шторки фото: затемнённая основа + цветной слой ---------- */
    const colorLayers = new Map();
    $$('.shot').forEach(shot => {
      const base = $('img', shot);
      const c = base.cloneNode();
      c.removeAttribute('loading'); c.alt = ''; c.setAttribute('aria-hidden', 'true'); c.className = 'shot-color';
      base.after(c); base.classList.add('shot-base'); shot.classList.add('has-shutter');
      colorLayers.set(shot, c);
      cleanups.push(() => { c.remove(); base.classList.remove('shot-base'); shot.classList.remove('has-shutter'); base.style.transform = ''; });
    });

    /* ---------- точки ударов ---------- */
    let imps = [], hops = [], shutters = [], netDef = null, racketS = null, k = -1, curFrame = null, introGate = true;
    const markEls = [];

    function buildImpacts() {
      const L = [];
      const add = o => { L.push(o); return o; };
      const wall = (f, side, y, at, extra = {}) => add({ f, x: side === 'L' ? G + 2 + R : f.w - G - 2 - R, y, at, n: 'x', wall: side, ...extra });
      const top = (f, el, u, at, extra = {}, dy = 0) => { if (!el) return; const r = loc(el, f); return add({ f, x: r.x + r.w * u, y: r.y + dy - R, at, n: 'y', ...extra }); };
      const capTop = (f, el, u, at, extra = {}) => top(f, el, u, at, extra, fs(el) * 0.08);
      const [F0, F1, F2, F3, F4, F5, F6, F7] = frames;
      const H = h => heads.get(h);
      const h2 = sel => $(sel);

      // 1. первый экран: подача
      const photo = $('.hero-photo');
      if (isPin) {
        const sv = loc($('.serve'), F0);
        add({ f: F0, x: sv.x + sv.w / 2, y: sv.y + sv.h - R, at: { s: 0 }, n: 'y', kind: 'serve', lift: 130 });
        wall(F0, 'R', VH * 0.5, { a: 0.3 });
        wall(F0, 'L', F0.h - VH * 0.06, { a: 0.5 });
      } else {
        const p = loc(photo, F0);
        add({ f: F0, x: p.x + p.w * 0.5, y: p.y - 8 - R, at: { s: 0 }, n: 'y', kind: 'serve', lift: 90 });
        wall(F0, 'R', p.y + p.h * 0.45, { a: 0.36 });
        wall(F0, 'L', p.y + p.h + 40, { a: 0.6 });
      }

      // 2. афиша
      const af = h2('.afisha-head .h2');
      const chD = dch.find(c => c.textContent === 'д') || dch[Math.floor(dch.length / 2)];
      if (isPin) {
        wall(F1, 'R', VH * 0.34, { q: 0.05 }, { lift: 110 });
        top(F1, $('.cup-one'), 0.7, { q: 0.125 }, { react: cup.bump, lift: 70 });
        capTop(F1, chD, 0.5, { q: 0.18 }, { react: wave(dch), lift: 110 });
        capTop(F1, dch[0], 0.6, { q: 0.23 }, { react: wave(dch), lift: 80 });
        wall(F1, 'L', VH * 0.6, { q: 0.28 }, { lift: 60 });
        wall(F1, 'R', VH * 0.42, { q: 0.42 }, { lift: 150 });
        const sy = loc($('.cup-say'), F1), sf = fs($('.cup-say'));
        add({ f: F1, x: sy.x + sy.w * 0.82, y: sy.y + sf * 0.92 + sf * 0.06 - R, at: { q: 0.54 }, n: 'y', react: cup.sayHit, lift: 130 });
        add({ f: F1, x: sy.x + sf * 0.8, y: sy.y + sf * 0.06 - R, at: { q: 0.61 }, n: 'y', react: cup.sayHit, lift: 120 });
        wall(F1, 'L', VH * 0.4, { q: 0.69 }, { lift: 60 });
        const gy = -$('.cup-grid').offsetHeight / 2;                 // подборка стоит по центру экрана через transform
        top(F1, $('.cg-c'), 0.5, { q: 0.845 }, { react: dip($('.cg-c')), lift: 150 }, gy);
        top(F1, $('.cg-d'), 0.55, { q: 0.91 }, { react: dip($('.cg-d')), lift: 120 }, gy);
        wall(F1, 'R', VH * 0.5, { q: 0.97 }, { lift: 90 });
      } else {
        capTop(F1, af, 0.3, { a: 0.42 }, { react: wave(H(af).chars) });
        const dr = loc($('.camp-dates'), F1), fl = loc($('.cup-film'), F1), sy = loc($('.cup-say'), F1);
        wall(F1, 'R', dr.y + dr.h * 0.5, { a: 0.6 });
        wall(F1, 'L', loc($('.camp-text .h3'), F1).y + 30, { a: 0.36 });
        add({ f: F1, x: fl.x + fl.w * 0.62, y: fl.y - R, at: { a: 0.46 }, n: 'y' });
        wall(F1, 'R', sy.y + sy.h * 0.5, { a: 0.6 });
        top(F1, $('.cg-a'), 0.5, { a: 0.5 }, { react: dip($('.cg-a')) });
        top(F1, $('.cg-d'), 0.5, { a: 0.5 }, { react: dip($('.cg-d')) });
      }

      // 3. впервые на корте
      const fh = h2('.first-h');
      if (isPin) {
        capTop(F2, fh, 0.22, { a: 0.48, phase: 'pre' }, { react: wave(H(fh).chars) });
        const floorY = loc($('.first-floor'), F2).y;
        $$('.fact').forEach((el, i) => { const r = loc(el, F2); add({ f: F2, x: r.x + r.w * 0.46, y: floorY - R, at: { q: [0.12, 0.34, 0.6][i] }, n: 'y', react: dip($('.fact-n', el)), lift: i === 1 ? 230 : 150 }); });
        top(F2, $('.fp-end .btn-lg'), 0.5, { q: 0.84 }, { react: dip($('.fp-end .btn-lg')), lift: 120 });
        wall(F2, 'R', VH * 0.42, { q: 1 });
        const nr = loc(netEl, F2);
        netDef = { f: F2, x: nr.x + nr.w / 2, top: nr.y };
      } else {
        capTop(F2, fh, 0.3, { a: 0.42 }, { react: wave(H(fh).chars) });
        const facts = $$('.fact');
        wall(F2, 'R', loc(facts[0], F2).y + 60, { a: 0.6 });
        wall(F2, 'L', loc(facts[1], F2).y + 60, { a: 0.36 });
        top(F2, netEl, 0.5, { a: 0.56 }, { react: netHit });
        wall(F2, 'R', loc(facts[2], F2).y + 80, { a: 0.36 });
        top(F2, $('.fp-end .btn-lg'), 0.5, { a: 0.6 }, { react: dip($('.fp-end .btn-lg')) });
      }

      // 4. клуб
      const ch = h2('.club-h'), sc = $('.shot-club');
      capTop(F3, ch, isPin ? 0.36 : 0.3, { T: 300 }, { react: wave(H(ch).chars) });
      const scr = loc(sc, F3);
      const s1 = wall(F3, 'L', scr.y + scr.h * 0.42, { a: 0.7 });
      s1.shutter = { el: sc, dir: 1 };
      wall(F3, 'R', scr.y + scr.h * 0.42 + 10, { a: 0.32 });
      top(F3, mqEl, 0.62, { T: 240 }, { react: mqHit });

      // 5. женский день: заголовок, драйв справа налево через фото, кнопка
      const wh = h2('.women-h'), sw = $('.shot-women'), wb = $('.women-text .btn');
      capTop(F4, wh, isPin ? 0.78 : 0.35, { T: 300 }, { react: wave(H(wh).chars) });
      const swr = loc(sw, F4);
      const s2 = wall(F4, 'R', swr.y + swr.h * 0.45, { a: 0.68 });
      s2.shutter = { el: sw, dir: -1 };
      wall(F4, 'L', swr.y + swr.h * 0.45 + 10, { a: 0.32 });
      if (!isPin) top(F4, wb, 0.5, { T: 260 }, { react: dip(wb) });

      // 6. экипировка
      const eh = h2('.equip-h'), rk = $('.racket-img'), kit = $('.prod-kit');
      capTop(F5, eh, 0.3, { T: 300 }, { react: wave(H(eh).chars) });
      const rr = loc(rk, F5);
      const face = at => add({ f: F5, x: rr.x + rr.w * 0.5, y: rr.y + rr.h * 0.27, at, n: 'x', kind: 'racket', react: racketHit, lift: 130 });
      if (isPin) {
        // заголовок → форма (меняет цвет) → назад на лицо ракетки, ракетка замахивается → стена
        top(F5, kit, 0.5, { T: 250 }, { react: kitHit, lift: 150 });
        racketS = face({ T: 210, hi: 0.2 });
        const kr = loc(kit, F5);
        wall(F5, 'R', kr.y + kr.h * 0.8, { T: 240 });
      } else {
        racketS = face({ T: 260 });
        top(F5, kit, 0.5, { T: 240 }, { react: kitHit });
        wall(F5, 'R', loc($('.prod-racket'), F5).y + 40, { T: 240 });
      }

      // 7. инвесторам: мяч набивает цифру, каждый удар меняет концепцию
      const ih = h2('.inv-h'), cnt = $('.inv-count'), fr = $('.inv-frame');
      const cf = fs(cnt);
      const cTop = (at, extra) => { const r = loc(cnt, F6); return add({ f: F6, x: r.x + cf * 0.26, y: r.y + cf * 0.07 - R, at, n: 'y', ...extra }); };
      if (isPin) {
        wall(F6, 'L', VH * 0.32, { a: 0.5, phase: 'pre' });
        cTop({ q: 0.12 }, { react: countHit, lift: 150 });
        cTop({ q: 0.34 }, { react: countHit, stage: '5', lift: 95 });
        cTop({ q: 0.56 }, { react: countHit, stage: '7', lift: 165 });
        top(F6, fr, 0.82, { q: 0.78 }, { react: dip(fr), stage: 'r', lift: 120 }, -8);
        wall(F6, 'R', VH * 0.5, { q: 0.94 });
      } else {
        capTop(F6, ih, 0.3, { T: 300 }, { react: wave(H(ih).chars) });
        wall(F6, 'L', loc($('.inv-tabs'), F6).y, { T: 240 });
        cTop({ T: 240 }, { react: countHit, stage: '5' });
        wall(F6, 'R', loc(fr, F6).y - 30, { T: 220 });
        top(F6, fr, 0.5, { T: 220 }, { react: dip(fr), stage: '7' }, -6);
        wall(F6, 'L', loc(fr, F6).y + loc(fr, F6).h + 40, { T: 240 }, { stage: 'r' });
      }

      // 8. подвал: удары привязаны к концу страницы, последний ровно на дне прокрутки
      const oh = h2('.foot-h'), cta = $('.foot-cta'), ct = loc($('.contacts'), F7);
      capTop(F7, oh, 0.3, { end: 440 }, { react: wave(H(oh).chars) });
      top(F7, cta, 0.5, { end: 220 }, { react: dip(cta) });
      add({ f: F7, x: ct.x + ct.w * (isPin ? 0.52 : 0.6), y: ct.y - R, at: { end: 0 }, n: 'y', react: gameHit, kind: 'game' });
      return L.filter(Boolean);
    }

    // время удара: фиксированное (s), к концу страницы (end), доля закрепления (q),
    // положение на экране (a) или адаптивное: через T после прошлого удара, пока элемент в полосе 22-78 % экрана
    function timeOf(I, prev) {
      const f = I.f, st = f.st, at = I.at;
      if (at.s != null) return at.s;
      if (at.end != null) return maxS - at.end;
      if (at.q != null) return st.start + at.q * (st.end - st.start);
      const post = f.pinned && at.phase === 'post';
      const base = post ? st.end : st.start;
      if (at.a != null) { const v = base + I.y - at.a * VH; return f.pinned && !post ? Math.min(st.start, v) : v; }
      let lo = base + I.y - (at.lo != null ? at.lo : 0.78) * VH, hi = base + I.y - (at.hi != null ? at.hi : 0.22) * VH;
      if (f.pinned && !post) { hi = Math.min(hi, st.start); lo = Math.min(lo, hi); }
      return clamp((isFinite(prev) ? prev : 0) + (at.T != null ? at.T : 260), lo, hi);
    }

    /* ---------- сборка траектории ---------- */
    function layout() {
      W = document.documentElement.clientWidth; VH = innerHeight;
      G = W <= 760 ? 12 : 32; R = W <= 760 ? 15 : 22; HDR = W <= 760 ? 60 : 76;
      ball.r = R; html.style.setProperty('--bd', R * 2 + 'px');
      maxS = ScrollTrigger.maxScroll(window);
      cup.layout();
      frames.forEach(f => {
        f.w = f.el.offsetWidth; f.h = f.el.offsetHeight;
        f.dist = f.kind === 'h' ? Math.max(0, f.w - W) : 0;
        drawLines(f); f.gT.textContent = ''; f.gM.textContent = '';
      });
      imps = buildImpacts();
      // время ударов: по порядку, с минимальным зазором, хвост прижат к концу страницы
      let prev = -Infinity;
      imps.forEach(I => { I.s = Math.max(timeOf(I, prev), prev + 70); prev = I.s; });
      const lim = maxS - 4;
      for (let i = imps.length - 1; i >= 0; i--) imps[i].s = Math.min(imps[i].s, lim - (imps.length - 1 - i) * 60);
      for (let i = 1; i < imps.length; i++) imps[i].s = Math.max(imps[i].s, imps[i - 1].s + 8);
      imps.forEach(I => { I.S = { x: I.x + originX(I.f, I.s), y: I.y + originY(I.f, I.s) }; });

      // перелёты: парабола в экранных координатах
      hops = [];
      for (let i = 0; i < imps.length - 1; i++) {
        const A = imps[i], B = imps[i + 1];
        const T = Math.max(1, B.s - A.s);
        let lift = A.lift != null ? A.lift : clamp(GRAV * T * T / 8, 42, VH * 0.3);
        lift = Math.max(8, Math.min(lift, Math.min(A.S.y, B.S.y) - (HDR + R + 10)));
        const hop = { A, B, T, lift, pieces: [] };
        const len = Math.hypot(B.S.x - A.S.x, B.S.y - A.S.y) + 2 * lift;
        const N = clamp(Math.ceil(len / 9), 8, 220);
        let cur = null;
        for (let j = 0; j <= N; j++) {
          const t = j / N, s = A.s + T * t;
          const x = lerp(A.S.x, B.S.x, t), y = lerp(A.S.y, B.S.y, t) - 4 * lift * t * (1 - t);
          const f = frameAt(s, y);
          const lx = x - originX(f, s), ly = y - originY(f, s);
          if (!cur || cur.f !== f) { cur = { f, pts: [] }; hop.pieces.push(cur); }
          cur.pts.push([lx, ly, t]);
        }
        hop.pieces.forEach(p => {
          p.full = 'M' + p.pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L');
          p.el = mk('path', { class: 'tr', d: '' });
          p.f.gT.appendChild(p.el);
        });
        hops.push(hop);
      }
      // следы ударов
      markEls.length = 0;
      imps.forEach(I => {
        const cx = I.n === 'x' ? I.x + (I.wall === 'L' ? -R : R) : I.x, cy = I.n === 'x' ? I.y : I.y + R;
        const m = mk('path', { class: 'mk', d: `M${cx - 5},${cy - 5}L${cx + 5},${cy + 5}M${cx + 5},${cy - 5}L${cx - 5},${cy + 5}` });
        I.f.gM.appendChild(m); markEls.push(m);
      });
      // шторки фото
      shutters = [];
      imps.forEach((I, i) => { if (I.shutter) shutters.push({ ...I.shutter, hop: i, f: I.f, r: loc(I.shutter.el, I.f), last: -1 }); });
      shutters.forEach(sh => { sh.color = colorLayers.get(sh.el); if (sh.color) sh.color.style.clipPath = sh.dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'; });
      if (!isPin) netDef = null;
      // синхронизация состояния без реакций
      k = -2; curFrame = null;
      window.__rally = { imps: imps.map(I => ({ sec: I.f.sec.id, s: Math.round(I.s), sx: Math.round(I.S.x), sy: Math.round(I.S.y), lift: 0 })), hops: hops.map(h => Math.round(h.lift)), maxS: Math.round(maxS), get k() { return k; }, get stage() { return invCur; }, get stages() { return imps.map((I, i) => I.stage ? i + ':' + I.stage : null).filter(Boolean); } };
      tick(true);
    }

    /* ---------- кадр ---------- */
    let restTl = null; const rest = { y: 0 };
    let lastNetSide = 0;
    const hudHit = $('.hud-hit b');
    function setHop(j, mode, old) {
      const h = hops[j]; if (!h) return;
      h.pieces.forEach(p => { p.el.setAttribute('d', mode === 'full' ? p.full : ''); p.el.classList.toggle('old', !!old); });
    }
    function partial(j, t) {
      const h = hops[j]; if (!h) return;
      h.pieces.forEach(p => {
        const pts = p.pts; if (!pts.length) return;
        if (t <= pts[0][2]) { p.el.setAttribute('d', ''); return; }
        let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
        let i = 1;
        for (; i < pts.length && pts[i][2] <= t; i++) d += 'L' + pts[i][0].toFixed(1) + ',' + pts[i][1].toFixed(1);
        if (i < pts.length) { const a = pts[i - 1], b = pts[i], u = (t - a[2]) / (b[2] - a[2]); d += 'L' + lerp(a[0], b[0], u).toFixed(1) + ',' + lerp(a[1], b[1], u).toFixed(1); }
        p.el.setAttribute('d', d);
      });
    }
    function onK(k0, k1, silent) {
      const n = imps.length;
      if (k0 < -1) { for (let j = 0; j < hops.length; j++) setHop(j, j < k1 ? 'full' : 'none', j < k1 - 3); }
      else {
        const lo = Math.max(0, Math.min(k0, k1) - 4), hi = Math.min(hops.length - 1, Math.max(k0, k1) + 1);
        for (let j = lo; j <= hi; j++) setHop(j, j < k1 ? 'full' : 'none', j < k1 - 3);
      }
      markEls.forEach((m, i) => m.classList.toggle('on', i <= k1 && i > 0));
      if (!silent && k0 >= -1) {
        if (k1 > k0) { for (let i = Math.max(k0 + 1, k1 - 1); i <= k1; i++) hit(i, 1); }
        else { for (let i = k0; i > k1 && i > k0 - 2; i--) hit(i, -1); }
      }
      if (hudHit) hudHit.textContent = String(Math.max(0, k1)).padStart(2, '0');
      // этап инвесторов выводится из пройденных ударов
      let stage = '3'; imps.forEach((I, i) => { if (I.stage && i <= k1) stage = I.stage; });
      setInv(stage, !silent);
      // финальное успокоение мяча
      if (k1 === n - 1 && k0 < k1 && !silent) {
        restTl && restTl.kill(); rest.y = 0;
        restTl = gsap.timeline();
        [64, 24, 8].forEach(hh => { const tt = Math.sqrt(hh / 1400); restTl.to(rest, { y: -hh, duration: tt, ease: 'power2.out' }).to(rest, { y: 0, duration: tt, ease: 'power2.in', onComplete: () => ball.squash('y', hh / 64) }); });
      } else if (k1 < n - 1) { restTl && restTl.kill(); rest.y = 0; }
    }
    function hit(i, dir) {
      const I = imps[i]; if (!I || I.kind === 'serve') return;
      ball.squash(I.n, 1);
      rings(I.f, I.x, I.y, I.n, I.wall);
      if (I.wall) bulge(I.f, I.wall, I.y);
      I.react && I.react(dir, I);
    }
    function scoreTo(f, dir) {
      const roll = $('.hud-roll');
      const prev = roll.lastElementChild ? roll.lastElementChild.textContent : '';
      if (prev !== f.score) {
        const sp = v => `<span${v.length > 3 ? ' class="long"' : ''}>${v}</span>`;
        roll.innerHTML = dir > 0 ? sp(prev) + sp(f.score) : sp(f.score) + sp(prev);
        gsap.fromTo(roll, { yPercent: dir > 0 ? 0 : -50 }, { yPercent: dir > 0 ? -50 : 0, duration: 0.6, ease: 'back.out(1.7)', overwrite: true, onComplete: () => { roll.innerHTML = sp(f.score); gsap.set(roll, { yPercent: 0 }); } });
      }
      if (f.wm) gsap.fromTo(f.wm, { yPercent: 30 * dir, rotationX: -75 * dir, opacity: 0 }, { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.5)', overwrite: true });
    }

    // замах: отводит ракетку, ускоряется к удару, проводка и успокоение (градусы от прокрутки)
    function swing(d) {
      if (d < -900) return -3;
      if (d < -240) { const p = (d + 900) / 660; return -3 - 11 * (1 - (1 - p) * (1 - p)); }
      if (d < 0) { const p = (d + 240) / 240; return -14 + 14 * p * p * p; }
      if (d < 300) { const p = d / 300; return 13 * (1 - (1 - p) * (1 - p)); }
      if (d < 1000) { const p = (d - 300) / 700; return 13 - 9 * (p * p * (3 - 2 * p)); }
      return 4;
    }
    const pivot = $('.racket-pivot');
    const shadowEl = $('.ball-shadow');
    // мягкая тень на поверхности удара: темнеет и собирается по мере подлёта, расплывается после отскока
    function contactPoint(I, s) {
      const ox = originX(I.f, s), oy = originY(I.f, s);
      if (I.wall) return { x: I.x + (I.wall === 'L' ? -R : R) + ox, y: I.y + oy, v: true };
      if (I.kind === 'racket') return { x: I.x + ox, y: I.y + R * 0.85 + oy, v: false };
      return { x: I.x + ox, y: I.y + R + oy, v: false };
    }
    function contactShadow(kk, s) {
      if (!shadowEl) return;
      if (ball.intro || !imps.length) { shadowEl.style.opacity = '0'; return; }
      const n = imps.length;
      const cands = kk < 0 ? [imps[0]] : kk >= n - 1 ? [imps[n - 1]] : [imps[kk], imps[kk + 1]];
      let best = null, bd = Infinity;
      cands.forEach(I => { const c = contactPoint(I, s); const d = Math.hypot(c.x - ball.x, c.y - ball.y); if (d < bd) { bd = d; best = c; } });
      const q = clamp(1 - (bd - R) / (R * 11), 0, 1);
      const w = R * 3, h = R * 0.85;
      if (shadowEl.__w !== w) { shadowEl.__w = w; shadowEl.style.width = w + 'px'; shadowEl.style.height = h + 'px'; }
      shadowEl.style.opacity = Math.min(1, q * 1.15).toFixed(3);
      shadowEl.style.transform = `translate3d(${(best.x - w / 2).toFixed(1)}px,${(best.y - h / 2).toFixed(1)}px,0) rotate(${best.v ? 90 : 0}deg) scale(${(0.4 + 0.6 * q).toFixed(3)})`;
    }

    function tick(silent = false) {
      if (!imps.length) return;
      const s = scrollY, n = imps.length;
      let kk = k < -1 ? -1 : k;
      while (kk + 1 < n && s >= imps[kk + 1].s) kk++;
      while (kk >= 0 && s < imps[kk].s) kk--;
      if (kk !== k) { const k0 = k; k = kk; onK(k0, kk, silent === true); }
      let x, y;
      if (kk < 0) { const I = imps[0]; x = I.x + originX(I.f, s); y = I.y + originY(I.f, s); }
      else if (kk >= n - 1) { const I = imps[n - 1]; x = I.x + originX(I.f, s); y = I.y + originY(I.f, s) + rest.y; }
      else {
        const h = hops[kk], t = (s - h.A.s) / h.T;
        x = lerp(h.A.S.x, h.B.S.x, t); y = lerp(h.A.S.y, h.B.S.y, t) - 4 * h.lift * t * (1 - t);
        partial(kk, t);
      }
      // подача: мяч подпрыгивает на месте, пока страница не прокручена
      if (kk === 0 || (kk < 0)) {
        const w = clamp(1 - s / 110, 0, 1);
        if (w > 0) {
          const ph = (Math.max(0, gsap.ticker.time - ball.idleT0) / 0.74) % 1;
          y -= w * 48 * 4 * ph * (1 - ph);
          const near = Math.min(ph, 1 - ph);
          if (near < 0.05 && !ball.autoSquash) { ball.sqAng = Math.PI / 2; ball.sqA = Math.max(ball.sqA, w * (1 - near / 0.05) * 0.55); }
        }
      }
      if (!ball.intro) { ball.x = x; ball.y = y; }
      contactShadow(kk, s);

      // раздел мяча: счёт и «сетка» на границе
      const f = frameAt(s, ball.y);
      if (f !== curFrame) {
        const dir = curFrame ? Math.sign(f.i - curFrame.i) : 1;
        if (curFrame && !silent && !ball.intro) {
          const lower = dir > 0 ? f : curFrame;
          ripple(lower, ball.x - originX(lower, s), dir);
          scoreTo(f, dir);
        } else if (!curFrame) { const roll = $('.hud-roll'); roll.innerHTML = `<span${f.score.length > 3 ? ' class="long"' : ''}>${f.score}</span>`; }
        curFrame = f;
      }
      // шторки
      shutters.forEach(sh => {
        let u = kk > sh.hop ? 1 : kk < sh.hop ? 0 : null;
        if (u === null) { const left = sh.r.x + originX(sh.f, s); u = sh.dir > 0 ? (ball.x - left) / sh.r.w : (left + sh.r.w - ball.x) / sh.r.w; u = clamp(u, 0, 1); }
        if (Math.abs(u - sh.last) < 0.001) return;
        sh.last = u;
        const img = sh.color, base = sh.el.firstElementChild, edge = $('.shot-edge', sh.el);
        if (!img) return;
        const p = ((1 - u) * 100).toFixed(2);
        img.style.clipPath = sh.dir > 0 ? `inset(0 ${p}% 0 0)` : `inset(0 0 0 ${p}%)`;
        const sc = `scale(${(1.08 - 0.08 * u).toFixed(4)})`;
        img.style.transform = sc; base.style.transform = sc;
        if (edge) { edge.style.opacity = u > 0.002 && u < 0.998 ? 1 : 0; edge.style.transform = `translateX(${sh.dir > 0 ? u * sh.r.w : -u * sh.r.w}px)`; }
      });
      // сетка на горизонтальном корте
      if (netDef && !silent) {
        const nx = netDef.x + originX(netDef.f, s);
        const side = Math.sign(ball.x - nx);
        if (lastNetSide && side && side !== lastNetSide && Math.abs(ball.x - nx) < 120 && curFrame === netDef.f) netHit(side);
        lastNetSide = side || lastNetSide;
      }
      // ракетка замахивается к удару
      if (racketS && pivot) pivot.style.transform = `rotate(${(swing(s - racketS.s) + racketKick.a).toFixed(2)}deg)`;
    }

    const onRefresh = () => layout();
    ScrollTrigger.addEventListener('refresh', onRefresh);
    ScrollTrigger.refresh();

    return {
      get serve() { return imps[0] ? { x: imps[0].S.x, y: imps[0].S.y } : null; },
      frame0: frames[0], rings, R: () => R, tick: () => tick(false),
      destroy() {
        ScrollTrigger.removeEventListener('refresh', onRefresh);
        cleanups.forEach(c => c());
        if (shadowEl) shadowEl.style.opacity = '0';
        if (pivot) pivot.style.transform = '';
      }
    };
  }

  /* =================================================================== */
  /* Первый экран: буквы падают, мяч влетает, маска круг → «4» → кадр    */
  function heroIntro({ SA, SB, getRally, ball, lenis }) {
    const rally = getRally();
    const chars = [...SA.chars, ...SB.chars];
    const E = SB.chars[SB.chars.length - 2] || SB.chars[SB.chars.length - 1];
    const img = $('.hero-img'), photo = $('.hero-photo');
    const proxy = $('#proxyHero');
    const VH = innerHeight, W = document.documentElement.clientWidth;
    const pr = photo.getBoundingClientRect();
    const iw = img.offsetWidth, ih = img.offsetHeight;
    const P1 = { x: pr.left + pr.width * 0.5, y: pr.top + pr.height * 0.44 };
    const c1 = { x: P1.x - pr.left, y: P1.y - pr.top };
    const R = rally ? rally.R() : 15;

    // начальные состояния
    gsap.set(chars, { y: (i, c) => -(c.getBoundingClientRect().bottom + 60 + Math.random() * VH * 0.4) });
    gsap.set('.hdr > *', { y: -40, opacity: 0 });
    gsap.set(['.hero-sub > span', '.quick-t'], { y: 30, opacity: 0 });
    gsap.set('.quick-b .btn', { y: -50, opacity: 0, rotation: (i) => [-10, 8, -6][i] });
    gsap.set(['.serve', '.hero .sec-tags', '.hero-photo-cap'], { opacity: 0 });
    gsap.set('.hud', { opacity: 0, y: 20 });
    setClip(img, circlePath(c1.x, c1.y, 0.01));
    gsap.set(img, { scale: 1.18 });
    html.classList.remove('intro');

    const tl = gsap.timeline({ delay: 0.15 });
    tl.to('.hdr > *', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0);
    // буквы: свободное падение, удар со сжатием, отскок e≈0.33, успокоение
    chars.forEach((c, i) => {
      const h0 = -gsap.getProperty(c, 'y');
      const fall = Math.sqrt(h0 / 2900);
      const t0 = 0.1 + i * 0.048 + (i >= SA.chars.length ? 0.1 : 0);
      tl.to(c, { y: 0, duration: fall, ease: 'power2.in' }, t0)
        .to(c, { scaleY: 0.7, scaleX: 1.18, duration: 0.06, ease: 'power2.out' }, t0 + fall)
        .to(c, { y: -h0 * 0.1, scaleY: 1.06, scaleX: 0.96, duration: fall * 0.32, ease: 'power2.out' }, t0 + fall + 0.06)
        .to(c, { y: 0, scaleY: 1, scaleX: 1, duration: fall * 0.32, ease: 'power2.in' }, t0 + fall + 0.06 + fall * 0.32)
        .to(c, { scaleY: 0.88, scaleX: 1.06, duration: 0.05, ease: 'power2.out' }, t0 + fall + 0.06 + fall * 0.64)
        .to(c, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1,.35)' }, t0 + fall + 0.11 + fall * 0.64);
    });
    // стены корта прорисовываются снизу вверх
    if (rally) {
      const f0 = rally.frame0;
      tl.fromTo(f0.gL.querySelectorAll('path'), { drawSVG: '100% 100%' }, { drawSVG: '0% 100%', duration: 1.4, ease: 'power3.inOut', stagger: 0.1 }, 0.1);
    }
    // мяч влетает из-за кадра, приближаясь к поверхности
    const tIn = 1.35;
    const B = ball;
    tl.set(B, { x: W + 80, y: pr.top - 30, scale: 2 }, tIn);
    tl.call(() => { B.show(); B.intro = true; }, null, tIn);
    tl.to(B, {
      motionPath: { path: [{ x: W + 80, y: pr.top - 30 }, { x: P1.x + pr.width * 0.32, y: pr.top - 60 }, { x: P1.x, y: P1.y }], curviness: 1.2 },
      scale: 1, duration: 0.55, ease: 'power1.in'
    }, tIn);
    // удар о кадр: круг маски
    tl.call(() => {
      B.squash('y', 1);
      if (rally) rally.rings(rally.frame0, P1.x, P1.y + scrollY * 0, 'y');
      proxy.setAttribute('d', circlePath(c1.x, c1.y, 0.01));
    }, null, tIn + 0.55);
    const maskTl = gsap.timeline({ onUpdate: () => setClip(img, proxy.getAttribute('d')) });
    maskTl.to(proxy, { morphSVG: { shape: circlePath(c1.x, c1.y, Math.min(iw, ih) * 0.17) }, duration: 0.32, ease: 'back.out(2)' })
      .to(proxy, { morphSVG: { shape: glyphPath('4', iw / 2, ih * 0.5, ih * 0.74), shapeIndex: 'auto' }, duration: 0.7, ease: 'power3.inOut' }, '+=0.12')
      .to(proxy, { morphSVG: { shape: rectPath(iw, ih) }, duration: 0.85, ease: 'expo.inOut' }, '+=0.18')
      .call(() => { img.style.clipPath = ''; });
    tl.add(maskTl, tIn + 0.55);
    tl.to(img, { scale: 1, duration: 2.4, ease: 'power3.out' }, tIn + 0.6);
    // от кадра к последней букве: парабола по гравитации
    const er = E.getBoundingClientRect();
    const P2 = { x: er.right + R * 0.6, y: er.top + er.height * 0.38 };
    const seg = (A, Bp, lift, dur, at, ease = 'none') => {
      const o = { t: 0 };
      tl.to(o, { t: 1, duration: dur, ease, onUpdate: () => { const t = o.t; B.x = lerp(A.x, Bp.x, t); B.y = lerp(A.y, Bp.y, t) - 4 * lift * t * (1 - t); } }, at);
    };
    seg(P1, P2, 150, 0.5, tIn + 0.58);
    tl.call(() => {
      B.squash('x', 1);
      if (rally) rally.rings(rally.frame0, P2.x, P2.y, 'x', 'R');
      gsap.timeline().to(E, { physics2D: { velocity: 760, angle: -118, gravity: 2600 }, rotation: -200, duration: 0.62 })
        .to(E, { x: 3, y: 0, rotation: -7, duration: 0.7, ease: 'bounce.out' });
    }, null, tIn + 1.08);
    // вниз на точку подачи: горизонталь равномерно, вертикаль отскоками
    tl.call(() => {
      const sv = rally && rally.serve ? rally.serve : { x: W * 0.5, y: VH - 100 };
      const o = { t: 0 };
      B.autoSquash = true;
      const x0 = B.x, y0 = B.y;
      gsap.to(o, { t: 1, duration: 1.15, ease: 'none', onUpdate: () => { B.x = lerp(x0, sv.x, o.t); } });
      gsap.fromTo(B, { y: y0 }, { y: sv.y, duration: 1.15, ease: 'bounce.out', onComplete: () => { B.autoSquash = false; B.idleT0 = gsap.ticker.time; B.intro = false; } });
    }, null, tIn + 1.08);
    tl.to('.hero-sub > span', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, tIn + 0.9)
      .to('.quick-t', { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, tIn + 1.1)
      .to('.quick-b .btn', { y: 0, opacity: 1, rotation: (i) => [-1.2, 1, -1.2][i], duration: 0.9, ease: 'back.out(2.2)', stagger: 0.09 }, tIn + 1.2)
      .to(['.serve', '.hero .sec-tags', '.hero-photo-cap'], { opacity: 1, duration: 0.6 }, tIn + 1.9)
      .to('.hud', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, tIn + 2.0);
    // прокрутка во время интро ускоряет его
    let unsub = null;
    const fast = () => { if (scrollY > 6) { tl.timeScale(5); maskTl.timeScale(5); if (unsub) unsub(); } };
    unsub = lenis.on('scroll', fast);
  }

  /* =================================================================== */
  function headingReveals(heads) {
    heads.forEach((sp, h) => {
      if (h.closest('.hero')) return;
      gsap.from(sp.chars, { yPercent: 110, rotation: 7, opacity: 0, duration: 0.9, ease: 'power4.out', stagger: 0.016, scrollTrigger: { trigger: h, start: 'top 88%', toggleActions: 'play none none reverse' } });
    });
    $$('.club .lead, .club .btn, .women .lead, .women .btn, .equip .lead, .equip .btn, .prod, .inv .lead, .inv .btn, .inv-tabs, .contacts .ct, .foot-cta').forEach(el => {
      gsap.from(el, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' } });
    });
  }

  function marquee(lenis) {
    const el = $('.marquee-in'); if (!el) return;
    let x = 0, dir = 1, skew = 0, on = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(el.parentElement);
    gsap.ticker.add((t, dt) => {
      if (!on) return;
      const v = lenis.velocity || 0;
      if (Math.abs(v) > 0.4) dir = v > 0 ? 1 : -1;
      const half = el.scrollWidth / 2;
      x -= (70 + Math.min(Math.abs(v) * 22, 1200)) * (dt / 1000) * dir;
      if (x <= -half) x += half; if (x > 0) x -= half;
      skew = lerp(skew, clamp(-v * 0.5, -10, 10), 0.12);
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
    });
  }

  function cursorAndMagnet() {
    // курсор обычный (по просьбе заказчицы 02.12), остаются только магнитные кнопки
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.mag').forEach(el => {
      const inner = el.firstElementChild;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        gsap.to(el, { x: dx * 0.26, y: dy * 0.36, duration: 0.45, ease: 'power3.out' });
        if (inner) gsap.to(inner, { x: dx * 0.12, y: dy * 0.14, duration: 0.45, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.35)' });
        if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.35)' });
      });
    });
  }
})();
