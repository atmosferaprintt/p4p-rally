// «Итог» (07): меню, шапка, появление блоков, один полёт мяча на первом экране,
// копирование номера. Обычная прокрутка, без своего курсора и без 3D.
(() => {
  const SCRIPT = document.currentScript ? document.currentScript.src : location.href;
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- меню ---------- */
  const menuBtn = $('.menu-btn'), nav = $('#nav');
  const isOpen = () => nav && nav.classList.contains('is-open');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    const t = $('.sr', menuBtn); if (t) t.textContent = open ? 'Закрыть меню' : 'Открыть меню';
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => setMenu(!isOpen()));
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen()) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('pointerdown', e => {
      if (isOpen() && !e.target.closest('#nav, .menu-btn')) setMenu(false);
    });
    matchMedia('(min-width: 1181px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- якоря: сначала закрываем меню, потом едем к блоку ---------- */
  function goTo(id, push) {
    const t = document.getElementById(id);
    if (!t) return false;
    t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (push) history.pushState(null, '', '#' + id);
    // фокус переносим вслед за прокруткой, чтобы клавиатура продолжала с блока
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.getAttribute('href'), location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    if (!document.getElementById(id)) return;
    e.preventDefault();
    const wasOpen = isOpen();
    setMenu(false);
    // меню закрывается с анимацией: даём ему убраться, чтобы прокрутка не сбилась
    if (wasOpen) requestAnimationFrame(() => requestAnimationFrame(() => goTo(id, true)));
    else goTo(id, true);
  });

  /* ---------- шапка: тень после начала прокрутки ---------- */
  const hdr = $('#hdr');
  const onScroll = () => hdr && hdr.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- появление блоков ---------- */
  const rev = $$('[data-reveal]');
  if (!reduced && 'IntersectionObserver' in window && rev.length) {
    html.classList.add('reveal');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { const t = e.target; t.classList.add('is-in'); io.unobserve(t); setTimeout(() => t.classList.add('is-done'), 900); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rev.forEach(el => io.observe(el));
  }

  /* ---------- копирование номера ---------- */
  const toast = $('#toast');
  let tt;
  const say = msg => {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add('is-on');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const v = b.dataset.copy;
    try { await navigator.clipboard.writeText(v); say('Номер скопирован'); }
    catch (err) {
      const r = document.createRange(), cell = b.closest('.c-cell'), num = cell && $('.c-v a', cell);
      if (num) { r.selectNodeContents(num); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      say('Номер выделен, скопируйте его');
    }
  }));

  /* ---------- написать в клуб: MAX, Telegram, звонок ----------
     Кнопка с data-ask открывает окно выбора; при выборе мессенджера
     готовый текст вопроса копируется, его остаётся вставить в чат.
     Без скриптов ссылка ведёт прямо в MAX. */
  const asks = $$('a[data-ask]');
  if (asks.length && window.HTMLDialogElement) {
    const dlg = document.createElement('dialog');
    dlg.className = 'ask';
    dlg.setAttribute('aria-labelledby', 'ask-t');
    dlg.innerHTML = `<div class="ask-in">
      <button class="ask-x" type="button" aria-label="Закрыть"><i aria-hidden="true"></i></button>
      <p class="ask-t" id="ask-t">Написать в клуб</p>
      <p class="ask-d">Текст вопроса скопируется, останется вставить его в чат.</p>
      <p class="ask-m"></p>
      <div class="ask-b">
        <a class="pill pill--lime" href="https://max.ru/+79628988884" target="_blank" rel="noopener" data-go>MAX <i class="arr" aria-hidden="true">↗</i></a>
        <a class="pill pill--wa" href="https://t.me/+79628988884" target="_blank" rel="noopener" data-go>Telegram <i class="arr" aria-hidden="true">↗</i></a>
        <a class="pill pill--dark" href="tel:+79628988884">Позвонить</a>
      </div>
    </div>`;
    document.body.append(dlg);
    const msg = $('.ask-m', dlg);
    const shut = () => { if (dlg.open) dlg.close(); };
    asks.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      msg.textContent = a.dataset.ask;
      dlg.showModal();
    }));
    $('.ask-x', dlg).addEventListener('click', shut);
    dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
    $$('[data-go]', dlg).forEach(g => g.addEventListener('click', () => {
      const t = msg.textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => say('Текст скопирован, вставьте его в чат'), () => {});
      setTimeout(shut, 60);
    }));
  }

  /* ---------- форма клуба: бежевая / синяя ---------- */
  $$('.sw[data-kit]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.kit;
    $$('.kit-img[data-kit]').forEach(i => i.classList.toggle('is-on', i.dataset.kit === k));
    $$('.sw[data-kit]').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
  }));

  /* ---------- короткий розыгрыш: видео только по нажатию ---------- */
  $$('.first-vid').forEach(box => {
    const v = $('video', box), btn = $('.fv-play', box);
    if (!v || !btn) return;
    const play = () => { box.classList.add('is-playing'); v.play().catch(() => box.classList.remove('is-playing')); };
    btn.addEventListener('click', play);
    v.addEventListener('click', () => { if (v.paused) play(); else v.pause(); });
    v.addEventListener('pause', () => { if (!v.ended) box.classList.remove('is-playing'); });
    v.addEventListener('ended', () => { box.classList.remove('is-playing'); $('span', btn).textContent = 'Посмотреть ещё раз'; });
  });

  /* ---------- контакты: настоящие мячи и ракетки «Физики», только в своей зоне ---------- */
  const cStage = $('#contacts-stage'), cCan = cStage && $('.c-gl', cStage);
  const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (cStage && cCan && hasGL && 'IntersectionObserver' in window) {
    const small = matchMedia('(max-width: 760px)').matches;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      cStage.classList.add('has-gl');            // открывает зону, куда падают мячи
      import(new URL('court.js', SCRIPT).href).then(({ initCourt }) => {
        const ok = initCourt({
          stage: cStage, canvas: cCan, reduced, startOnView: true, bg: '#1F43D6',
          balls: small ? 7 : 12, rackets: small ? 1 : 2,
          // под заголовком есть текст (внутренние страницы): на телефоне линия корта уходит к краю, чтобы буквы не ложились на белое
          lineX: { wide: 0.16, mid: 0.2, tall: $('.contacts-head .sec-lead', cStage) ? 1.5 : 0.78 },
          avoid: ['.contacts-head .h2', '.contacts-head .sec-lead', '.contacts-head .pill', '.c-grid'],
        });
        if (!ok) cStage.classList.remove('has-gl');
      }).catch(err => { cStage.classList.remove('has-gl'); console.info('3D off:', err && err.message); });
    }, { rootMargin: '70% 0px' });
    io.observe(cStage);
  }

  /* =====================================================================
     МЯЧ. Полёт на первом экране, дальше он же ведёт по странице.
     Эффекты «Розыгрыша»: пунктир полёта, круги и крестик от удара, буквы-пружины,
     прогибающиеся стенки по краям, удар по ракетке. По аудиту: страница не
     останавливается и не удлиняется, мяч проходит под текстом и не закрывает буквы.
     ===================================================================== */
  const card = $('.hero-card'), hball = card && $('.ball', card), photo = $('.hero-photo'), text = $('.hero-text');
  if (!card || !hball || !photo || !text || reduced || !hball.animate) return;
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const docBox = el => { let x = 0, y = 0, n = el; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  const B = () => hball.offsetWidth || 30;
  const svgEl = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); return e; };
  const dotsPath = pts => pts.length < 2 ? '' : 'M' + pts.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L');

  /* ---------- буквы-пружины ---------- */
  function split(el) {
    if (!el || el.dataset.split) return;
    el.dataset.split = '1';
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = n => {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { f.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            [...part].forEach(chr => { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = chr; w.append(ch); });
            f.append(w);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(el);
  }
  const springs = new Map();
  let sraf = 0;
  function springLoop(t0) {
    let last = performance.now();
    const step = now => {
      const dt = Math.min(.033, (now - last) / 1000); last = now;
      springs.forEach((st, ch) => {
        if (now < st.at) return;
        if (st.v0) { st.v += st.v0; st.v0 = 0; }
        const a = -320 * st.y - 11 * st.v;
        st.v += a * dt; st.y += st.v * dt;
        ch.style.transform = `translateY(${st.y.toFixed(2)}px) rotate(${(st.y * st.rot).toFixed(2)}deg)`;
        if (Math.abs(st.y) < .15 && Math.abs(st.v) < 2) { ch.style.transform = ''; springs.delete(ch); }
      });
      sraf = springs.size ? requestAnimationFrame(step) : 0;
    };
    if (!sraf) sraf = requestAnimationFrame(step);
  }
  // удар в точку (координаты документа): буквы рядом проседают, дальше идёт волна
  function kick(el, cx, cy, amp = 380, reach = 2.4, delay = 0) {
    if (!el) return;
    const fs = parseFloat(getComputedStyle(el).fontSize) || 60, now = performance.now();
    $$('.ch', el).forEach(ch => {
      const b = docBox(ch), d = Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy);
      const k = Math.exp(-d / (fs * reach));
      if (k < .04) return;
      const st = springs.get(ch) || { y: 0, v: 0, v0: 0, at: 0, rot: (Math.random() - .5) * .5 };
      st.v0 += amp * k; st.at = now + delay + d / 1.3;
      springs.set(ch, st);
    });
    springLoop();
  }
  // верх заглавной буквы над базовой линией: чтобы мяч касался самих букв
  function capTop(ch) {
    const cs = getComputedStyle(ch), probe = document.createElement('i');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    ch.append(probe);
    const base = docBox(probe).y; probe.remove();
    const ctx = capTop.ctx || (capTop.ctx = document.createElement('canvas').getContext('2d'));
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return base - ctx.measureText('Н').actualBoundingBoxAscent;
  }

  /* ---------- круги, крестик, сжатие ---------- */
  const squash = (el, amt = 1) => {
    el.style.transformOrigin = '50% 100%';
    el.animate([{ transform: 'none' }, { transform: `scale(${1 + .34 * amt}, ${1 - .3 * amt})`, offset: .22 }, { transform: 'scale(.96, 1.05)', offset: .6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
  };
  function burst(x, y, light, size) {        // координаты документа: центр мяча и точка касания
    const r = size || B();
    [0, 1].forEach(i => {
      const c = document.createElement('i'); c.className = 'ring' + (light ? ' ring--light' : ''); c.setAttribute('aria-hidden', 'true');
      c.style.left = x + 'px'; c.style.top = y + 'px'; document.body.appendChild(c);
      const to = (r * (1.9 + i * 1.1)) / 10;
      c.animate([{ transform: `scale(${r / 10})`, opacity: .9 }, { transform: `scale(${to})`, opacity: 0 }], { duration: 700 + i * 220, delay: i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }).onfinish = () => c.remove();
    });
  }
  function mark(x, y, light) {
    const m = document.createElement('i'); m.className = 'mark' + (light ? ' mark--light' : ''); m.setAttribute('aria-hidden', 'true');
    m.style.left = x + 'px'; m.style.top = y + 'px'; document.body.appendChild(m);
    m.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .08 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 2200, easing: 'ease-out' }).onfinish = () => m.remove();
  }

  /* ---------- первый экран: подача, удар по заголовку, отскок от корта на фото ---------- */
  const h1 = $('.hero-title', card);
  split(h1);
  const heroFx = svgEl('svg', 'fx-hero'); heroFx.setAttribute('aria-hidden', 'true');
  const hdO = svgEl('path', 'fx-dots fx-dots--o'), hdI = svgEl('path', 'fx-dots fx-dots--i');
  heroFx.append(hdO, hdI); card.insertBefore(heroFx, hball);
  const hsq = $('.ball-sq', hball);
  const arc = (a, b, h, n, r0, r1) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - 4 * h * k * (1 - k), r: r0 + (r1 - r0) * k }; });
  const tf = p => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.r.toFixed(0)}deg)`;

  function heroPlan() {
    const c = card.getBoundingClientRect(), p = photo.getBoundingClientRect(), t = text.getBoundingClientRect(), b = B(), cb = docBox(card);
    const stacked = p.top >= t.bottom - 2;
    const line1 = $$('.ch', h1.firstElementChild);
    const target = line1[Math.min(line1.length - 2, Math.round((line1.length - 1) * (stacked ? .86 : .66)))];
    const tb = docBox(target), top = capTop(target);
    const hit = { x: tb.x - cb.x + tb.w / 2 - b / 2, y: top - cb.y - b };              // мяч касается верха буквы
    let land, rest, start;
    if (!stacked) {
      const floor = p.bottom - c.top - b, px = p.left - c.left;
      start = { x: hit.x - c.width * .09, y: -b - 24 };
      land = { x: px + p.width * .09, y: floor };
      rest = { x: px + p.width * .2, y: floor };
    } else {
      const floor = p.bottom - c.top - b - Math.max(10, p.height * .05), px = p.left - c.left;
      start = { x: hit.x - c.width * .22, y: -b - 24 };
      land = { x: px + p.width * .86 - b / 2, y: floor };
      rest = { x: px + p.width * .93 - b / 2, y: floor };
    }
    return { stacked, hit, land, rest, start, c };
  }
  function heroRestDoc() { const { rest } = heroPlan(), cb = docBox(card), b = B(); return { x: cb.x + rest.x + b / 2, y: cb.y + rest.y + b / 2 }; }

  let lastKick = 0, lastPt = null;
  h1.addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - lastKick < 70) return;
    if (lastPt && Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y) < 14) return;
    lastKick = now; lastPt = { x: e.clientX, y: e.clientY };
    kick(h1, e.clientX + scrollX, e.clientY + scrollY, -260, .9);
  });
  h1.addEventListener('pointerdown', e => kick(h1, e.clientX + scrollX, e.clientY + scrollY, -520, 1.6));
  let flight = null, flown = false, trailRaf = 0;
  function placeHero() { const { rest } = heroPlan(); hball.style.transform = tf({ ...rest, r: 620 }); hball.style.opacity = '1'; }
  function fly() {
    if (flown || flight) return;
    const P = heroPlan(), { hit, land, rest, start, c, stacked } = P, b = B();
    const a1 = arc(start, hit, 18, 16, 0, 200);
    const a2 = arc(hit, land, stacked ? 46 : Math.max(120, c.height * .3), 28, 200, 560);
    const a3 = arc(land, rest, stacked ? 22 : Math.max(30, c.height * .06), 12, 560, 700);
    const all = a1.concat(a2.slice(1), a3.slice(1)), n = all.length - 1, DUR = 2200;
    const tHit = (a1.length - 1) / n * DUR, tLand = (a1.length + a2.length - 2) / n * DUR;
    hball.style.opacity = '1';
    flight = hball.animate(all.map((p, i) => ({ transform: tf(p), opacity: i === 0 ? 0 : 1, offset: i / n })), { duration: DUR, easing: 'linear', fill: 'forwards' });
    const cb = docBox(card);
    // пунктир растёт вслед за мячом
    const ctr = p => ({ x: p.x + b / 2, y: p.y + b / 2 });
    const grow = () => {
      if (!flight) return;
      const k = clamp((flight.currentTime || 0) / DUR, 0, 1), idx = Math.floor(k * n);
      const pts = all.slice(0, idx + 1).map(ctr);
      hdO.setAttribute('d', dotsPath(pts)); hdI.setAttribute('d', dotsPath(pts));
      trailRaf = requestAnimationFrame(grow);
    };
    heroFx.style.opacity = '1'; trailRaf = requestAnimationFrame(grow);
    setTimeout(() => { if (!flight) return; squash(hsq, 1); const x = cb.x + hit.x + b / 2, y = cb.y + hit.y + b; burst(x, y - b / 2, true); mark(x, y, true); kick(h1.firstElementChild, x, y, 420, 2.6); kick(h1.lastElementChild, x, y, -540, 3.4, 170); }, tHit);
    setTimeout(() => { if (!flight) return; squash(hsq, .9); const x = cb.x + land.x + b / 2, y = cb.y + land.y + b; burst(x, y - b / 2, true); mark(x, y, true); }, tLand);
    flight.onfinish = () => { cancelAnimationFrame(trailRaf); const pts = all.map(ctr); hdO.setAttribute('d', dotsPath(pts)); hdI.setAttribute('d', dotsPath(pts)); flight.cancel(); flight = null; flown = true; placeHero(); squash(hsq, .4); heroFx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, delay: 1200, fill: 'forwards' }); };
  }
  function finishFlight() { if (flight) { cancelAnimationFrame(trailRaf); flight.cancel(); flight = null; } flown = true; placeHero(); }

  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1200))]);
  fontsReady.then(() => {
    if (scrollY > innerHeight * .4) { finishFlight(); handoff(); return; }
    const go = () => setTimeout(() => { if (!flown && !flight && scrollY < 4) fly(); }, 450);
    if (document.visibilityState === 'visible') go();
    else document.addEventListener('visibilitychange', function once() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', once); go(); } });
  });

  /* ---------- по странице: удары о слова, стенки, края блоков и ракетку ---------- */
  // работает и на внутренних страницах: заголовки разделов по порядку, стенки от первого раздела до контактов
  const heads = $$('main .sec .h2, #contacts .h2');
  const firstSec = $('main .sec'), lastSec = $('#contacts');
  if (!firstSec || !lastSec) return;
  heads.forEach(split);
  const fx = svgEl('svg', 'fx'); fx.setAttribute('aria-hidden', 'true');
  const wallL = svgEl('path', 'fx-wall'), wallR = svgEl('path', 'fx-wall');
  const tO = svgEl('path', 'fx-dots fx-dots--o'), tI = svgEl('path', 'fx-dots fx-dots--i');
  const oO = svgEl('path', 'fx-dots fx-dots--o'), oI = svgEl('path', 'fx-dots fx-dots--i');
  fx.append(wallL, wallR, oO, oI, tO, tI);
  document.body.appendChild(fx);
  const sball = document.createElement('div');
  sball.className = 'sball'; sball.setAttribute('aria-hidden', 'true');
  sball.innerHTML = '<i class="ball-sq"><i class="ball-seam"></i></i>';
  document.body.appendChild(sball);
  const ssq = sball.firstElementChild, sseam = ssq.firstElementChild;
  const racket = $('.rk'), rkStage = $('.rk-stage');
  const KEY = .62;
  let small = [], route = [], seg = -2, lastP = null, spin = 0, handed = false, raf = 0;
  const walls = { L: { x: 0, y0: 0, y1: 0, at: 0, amp: 0, v: 0 }, R: { x: 0, y0: 0, y1: 0, at: 0, amp: 0, v: 0 } };

  // на телефоне панель браузера то есть, то нет, и высота окна скачет. Маршрут считаем по постоянной видимой высоте (svh),
  // иначе мяч прыгал бы посреди полёта; конец прокрутки берём по самой большой высоте (lvh), чтобы мяч успел долететь.
  const ruler = document.createElement('div');
  ruler.style.cssText = 'position:absolute;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(ruler);
  const phone = () => innerWidth < 760;
  const viewH = unit => { if (!phone()) return innerHeight; ruler.style.height = '100' + unit; return ruler.offsetHeight || innerHeight; };
  function build() {
    const VH = viewH('svh'), W = document.documentElement.clientWidth, R = (sball.offsetWidth || 30) / 2, HDR = hdr ? hdr.offsetHeight : 70;
    const docH = document.documentElement.scrollHeight, maxS = docH - viewH('lvh');
    const gut = parseFloat(getComputedStyle(firstSec).paddingLeft) || 16;
    const st = heroRestDoc();
    // стенки: тонкие линии корта по краям, от «Кортов» до контактов
    const y0 = docBox(firstSec).y - 20, y1 = docBox(lastSec).y - 30;
    walls.L.x = Math.max(4, gut / 2); walls.R.x = W - Math.max(4, gut / 2); walls.L.y0 = walls.R.y0 = y0; walls.L.y1 = walls.R.y1 = y1;
    fx.setAttribute('width', W); fx.setAttribute('height', docH); fx.style.width = W + 'px'; fx.style.height = docH + 'px';
    drawWalls();

    const sideOf = x => (x > W / 2 ? 1 : -1);
    const cands = [];
    heads.forEach(h => {
      const chs = $$('.ch', h); if (!chs.length) return;
      const first = docBox(chs[0]).y, line = chs.filter(c => Math.abs(docBox(c).y - first) < 4);
      const light = !!h.closest('.contacts-card');
      cands.push({ type: 'word', el: h, light, y: capTop(chs[0]) - R, pick: side => { const c = line[Math.round((line.length - 1) * (side < 0 ? .22 : .8))]; const b = docBox(c); return b.x + b.w / 2; }, contact: side => capTop(chs[0]) });
    });
    $$('.court, .terms, .first-vid, .ways, .club-grid, .fmt, .cup-card, .cup-strip, .cup-next, .tiles, .wear, .bar, .faq, .shop, .concept, .plan, .scene-win, .tbl-w, .sheets').forEach(el => {
      const r = docBox(el);
      cands.push({ type: 'top', y: r.y - R, pick: side => { const inset = Math.min(r.w * .16, 150); return side < 0 ? r.x + inset : r.x + r.w - inset; } });
    });
    // магазин: ракетка стоит посреди страницы, мяч бьёт в неё по пути
    const mid = rkStage && rkStage.hasAttribute('data-mid');
    if (mid && racket) { const rb = docBox(racket); cands.push({ type: 'racket', light: true, y: rb.y + rb.h * .27, pick: () => rb.x + rb.w * .5 }); }
    cands.sort((a, b) => a.y - b.y);

    const pts = [{ x: st.x, y: st.y, s: 0, type: 'start' }];
    const minGap = VH * .36;
    const wallPt = (side, y) => ({ type: 'wall', side, x: side < 0 ? walls.L.x + R : walls.R.x - R, y, s: y - KEY * VH });
    for (const c of cands) {
      const prev = pts[pts.length - 1], s = c.y - KEY * VH;
      if (s - prev.s < minGap) continue;
      const side = -sideOf(prev.x);
      let x = clamp(c.pick(side), R + 8, W - R - 8);
      // длинный перелёт или точка на той же стороне: сначала удар о противоположную стенку
      if ((sideOf(x) === sideOf(prev.x) || s - prev.s > VH * 1.15) && s - prev.s > minGap * 2 && prev.y + 40 > y0 && c.y < y1) {
        const wy = (prev.y + c.y) / 2;
        if (wy > y0 + 40) pts.push(wallPt(sideOf(x) === sideOf(prev.x) ? -sideOf(prev.x) : sideOf(prev.x) * -1, wy));
      }
      pts.push({ type: c.type, el: c.el, light: c.light, x, y: c.y, s });
    }
    // ракетка: последний удар, мяч падает на пол синей сцены
    if (racket && rkStage && !mid) {
      const rb = docBox(racket), sb = docBox(rkStage);
      const hx = rb.x + rb.w * .5, hy = rb.y + rb.h * .27;
      pts.push({ type: 'racket', light: true, x: hx, y: hy, s: hy - KEY * VH });
      pts.push({ type: 'rest', light: true, x: clamp(sb.x + sb.w * .82, R + 8, W - R - 8), y: sb.y + sb.h - R - 12, s: hy - KEY * VH + VH * .3 });
    }
    // хвост не должен уходить дальше конца страницы
    for (let i = pts.length - 1; i > 0; i--) {
      const lim = i === pts.length - 1 ? maxS - 2 : pts[i + 1].s - VH * .16;
      if (pts[i].s > lim) pts[i].s = lim;
    }
    for (let i = 1; i < pts.length; i++) if (pts[i].s <= pts[i - 1].s + 10) pts[i].s = pts[i - 1].s + 10;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], top = Math.min(a.y - a.s, b.y - b.s) - HDR - 26;
      a.h = clamp((b.s - a.s) * .5, 30, Math.max(30, top));
    }
    route = pts; seg = -2; lastP = null;
    // мелкий текст: на телефоне мяч под ним бледнеет, чтобы буквы читались
    small = phone() ? $$('main p, main li, main dt, main dd, main .pill, main .tlink').filter(e => e.offsetWidth && !e.closest('.hero')).map(docBox) : [];
    if (location.search.includes('dbg')) window.__route = route.map(q => ({ t: q.type, x: Math.round(q.x), y: Math.round(q.y), s: Math.round(q.s), h: Math.round(q.h || 0) }));
  }
  function wallPath(w, dir) {
    const bulge = w.amp * dir * .9, y = clamp(w.at, w.y0 + 80, w.y1 - 80);
    return `M${w.x} ${w.y0}L${w.x} ${y - 140}Q${(w.x + bulge * 2).toFixed(1)} ${y} ${w.x} ${y + 140}L${w.x} ${w.y1}`;
  }
  function drawWalls() { wallL.setAttribute('d', wallPath(walls.L, -1)); wallR.setAttribute('d', wallPath(walls.R, 1)); }
  let wraf = 0;
  function hitWall(w, y) {
    w.at = y; w.v += 300;
    if (wraf) return;
    let last = performance.now();
    const step = now => {
      const dt = Math.min(.033, (now - last) / 1000); last = now;
      let live = false;
      [walls.L, walls.R].forEach(q => { const a = -260 * q.amp - 9 * q.v; q.v += a * dt; q.amp += q.v * dt; if (Math.abs(q.amp) > .1 || Math.abs(q.v) > 1) live = true; else { q.amp = 0; q.v = 0; } });
      drawWalls();
      wraf = live ? requestAnimationFrame(step) : 0;
    };
    wraf = requestAnimationFrame(step);
  }
  function rackHit() {
    if (!racket) return;
    racket.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(-17deg) translateY(4px)', offset: .18 }, { transform: 'rotate(-5deg)', offset: .45 }, { transform: 'rotate(-11deg)', offset: .7 }, { transform: 'rotate(-9deg)' }], { duration: 900, easing: 'ease-out' });
  }
  function onHit(p) {
    const R = sball.offsetWidth / 2;
    squash(ssq, p.type === 'wall' ? .7 : 1);
    if (p.type === 'wall') { const w = p.side < 0 ? walls.L : walls.R; hitWall(w, p.y); burst(p.x, p.y, false); mark(w.x, p.y, false); return; }
    if (p.type === 'racket') { rackHit(); burst(p.x, p.y, true, R * 2.4); return; }
    burst(p.x, p.y, p.light); mark(p.x, p.y + R, p.light);
    if (p.type === 'word') kick(p.el, p.x, p.y + R, 520, 2.2);
  }
  function at(s) {
    const n = route.length;
    if (s <= route[0].s) return { x: route[0].x, y: route[0].y, i: -1 };
    for (let i = 0; i < n - 1; i++) {
      const a = route[i], b = route[i + 1];
      if (s < b.s) { const t = (s - a.s) / (b.s - a.s); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - 4 * a.h * t * (1 - t), i, t }; }
    }
    return { x: route[n - 1].x, y: route[n - 1].y, i: n - 1 };
  }
  function segPts(i, t1, t0 = 0) {       // точки перелёта i от доли t0 до t1, для пунктира
    const a = route[i], b = route[i + 1]; if (!a || !b) return [];
    const n = Math.max(2, Math.round(28 * (t1 - t0))), out = [];
    for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n; out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - 4 * a.h * t * (1 - t) }); }
    return out;
  }
  const narrow = () => innerWidth < 760;   // на телефоне текст во всю ширину: только короткий хвост
  function draw() {
    raf = 0;
    if (!handed || !route.length) return;
    const s = scrollY, p = at(s), R = sball.offsetWidth / 2;
    if (seg !== -2 && p.i !== seg) {
      const k = p.i > seg ? p.i : seg, hp = route[k];
      if (hp && hp.type !== 'start' && Math.abs(p.i - seg) <= 2) onHit(hp);
      // старый перелёт остаётся бледным пунктиром и тает
      const prevSeg = p.i > seg ? seg : p.i;
      if (prevSeg >= 0 && !narrow()) { const d = dotsPath(segPts(prevSeg, 1)); oO.setAttribute('d', d); oI.setAttribute('d', d); [oO, oI].forEach(e => e.animate([{ opacity: .5 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' })); }
    }
    seg = p.i;
    const under = small.some(b => p.x > b.x - R && p.x < b.x + b.w + R && p.y > b.y - R && p.y < b.y + b.h + R);
    sball.classList.toggle('is-under', under); tO.classList.toggle('is-under', under); tI.classList.toggle('is-under', under);
    const cur = p.i >= 0 && p.i < route.length - 1 ? dotsPath(segPts(p.i, p.t, narrow() ? Math.max(0, p.t - .32) : 0)) : '';
    tO.setAttribute('d', cur); tI.setAttribute('d', cur);
    if (lastP) spin += (p.x - lastP.x) * 2.2 + (p.y - lastP.y) * .5;
    lastP = p;
    sball.style.transform = `translate3d(${(p.x - R).toFixed(1)}px, ${(p.y - s - R).toFixed(1)}px, 0)`;
    sseam.style.transform = `rotate(${(spin % 360).toFixed(1)}deg)`;
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function handoff() {
    if (handed) return;
    handed = true; build();
    hball.style.opacity = '0'; sball.classList.add('is-on'); draw();
    heroFx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
  }
  addEventListener('scroll', () => {
    if (!handed) { if (scrollY > 2) { finishFlight(); handoff(); } return; }
    req();
  }, { passive: true });
  let rz, rw = innerWidth;
  addEventListener('resize', () => {
    if (phone() && innerWidth === rw) return;   // это только панель браузера
    rw = innerWidth; clearTimeout(rz);
    rz = setTimeout(() => { if (flight) finishFlight(); if (flown && !handed) placeHero(); if (handed) { build(); draw(); } }, 150);
  });
  addEventListener('load', () => { if (handed) { build(); draw(); } });
  // высота страницы меняется (3D-корт у контактов, фото догрузились): маршрут пересчитывается
  if ('ResizeObserver' in window) {
    let lastH = 0, ro;
    new ResizeObserver(() => {
      const H = document.documentElement.scrollHeight;
      if (Math.abs(H - lastH) < 2) return;
      lastH = H;
      clearTimeout(ro);
      ro = setTimeout(() => { if (handed) { build(); draw(); } }, 120);
    }).observe(document.body);
  }
})();
