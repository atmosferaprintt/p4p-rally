// «Итог», внутренние страницы: вкладки, расцветки и виды формы, просмотр планировок и листов обзора,
// сохранённый проект конструктора, очистка настроек сайта. Меню, мяч и контакты живут в site.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- вкладки: стрелки, Home, End ---------- */
  $$('[role="tablist"]').forEach(list => {
    const tabs = $$('[role="tab"]', list), panes = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const pick = (i, focus) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        panes[k].hidden = !on; panes[k].classList.toggle('pane-in', on);
      });
      if (focus) tabs[i].focus();
      list.dispatchEvent(new CustomEvent('pick', { detail: i }));
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); pick((n + tabs.length) % tabs.length, true);
      });
    });
  });

  /* ---------- схема комплекса: подсветка едет к нужному блоку ---------- */
  const sceneList = $('#scene-tabs'), scene = $('.scene-win');
  if (sceneList && scene) {
    const im = $('img', scene), cap = $('#scene-cap'), base = im.getAttribute('src'), alt = im.alt, text = cap.textContent;
    sceneList.addEventListener('pick', e => {
      const facade = e.detail === 3;
      scene.dataset.zone = e.detail;
      im.src = facade ? im.dataset.facade : base;
      im.alt = facade ? 'Четыре архитектурных вида фасада POUND4PADEL' : alt;
      cap.textContent = facade ? 'Исходные виды фасада. Размещение вывесок требует согласования.' : text;
    });
  }

  /* ---------- ракетка: общий вид и детали ---------- */
  $$('[data-rk]').forEach(b => b.addEventListener('click', () => {
    $('.rk-stage').classList.toggle('is-zoom', b.dataset.rk === 'zoom');
    $$('[data-rk]').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  }));

  /* ---------- форма: цвет и вид ---------- */
  const kit = $('#kit-img');
  if (kit) {
    let color = 'cream', view = 'hanger';
    const name = { cream: 'бежевая', blue: 'синяя' }, dir = kit.dataset.dir;
    const paint = () => {
      const next = new Image(), key = `${color}-${view}`;
      next.onload = () => { if (key === `${color}-${view}`) { kit.srcset = ''; kit.src = next.src; kit.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); } };
      next.src = `${dir}${key}.webp`; kit.alt = `Форма клуба POUND4PADEL, ${name[color]}`;
      $$('.view').forEach(v => { $('img', v).src = `${dir}${color}-${v.dataset.view}-s.webp`; v.classList.toggle('is-on', v.dataset.view === view); v.setAttribute('aria-pressed', String(v.dataset.view === view)); });
      $$('[data-color]').forEach(c => { c.classList.toggle('is-on', c.dataset.color === color); c.setAttribute('aria-pressed', String(c.dataset.color === color)); });
      $('#kit-name').textContent = color === 'cream' ? 'Бежевая коллекция' : 'Синяя коллекция';
    };
    $$('[data-color]').forEach(b => b.addEventListener('click', () => { color = b.dataset.color; paint(); }));
    $$('.view').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; paint(); }));
  }

  /* ---------- сохранённый в этом браузере проект конструктора ---------- */
  const saved = $('#saved');
  if (saved) try {
    const s = JSON.parse(localStorage.getItem('p4p-guided-builder-v1'));
    if (s && Array.isArray(s.items) && s.width >= 5 && s.width <= 120 && s.depth >= 5 && s.depth <= 120) saved.hidden = false;
  } catch (e) { /* хранилище закрыто: форма работает и без него */ }

  /* ---------- просмотр: планировка или 8 листов обзора ---------- */
  const vw = $('.vw');
  if (vw) {
    const im = $('.vw-area img', vw), area = $('.vw-area', vw), title = $('.vw-t', vw), nav = $('.vw-nav', vw), num = $('.vw-n', vw);
    const [prev, next] = $$('[data-step]', vw), z = $('.vw-b--z', vw);
    let set = [], cur = 0, back = null;
    const zoom = (on, e) => {
      let fx = .5, fy = .5;
      if (on && e) { const r = im.getBoundingClientRect(); fx = (e.clientX - r.left) / r.width; fy = (e.clientY - r.top) / r.height; }
      vw.classList.toggle('is-zoom', on); z.setAttribute('aria-pressed', String(on)); $('span', z).textContent = on ? 'Уменьшить' : 'Увеличить';
      if (on) area.scrollTo({ left: im.offsetWidth * fx - area.clientWidth / 2, top: im.offsetHeight * fy - area.clientHeight / 2, behavior: 'instant' });
    };
    const show = i => {
      cur = Math.max(0, Math.min(set.length - 1, i)); zoom(false);
      const s = set[cur], want = cur, big = new Image();
      im.src = s.small; im.alt = s.title; title.textContent = s.title; num.textContent = `${cur + 1} из ${set.length}`;
      big.onload = () => { if (want === cur && vw.open) im.src = big.src; }; big.src = s.full;
      prev.disabled = cur === 0; next.disabled = cur === set.length - 1;
    };
    $$('[data-full]').forEach(b => b.addEventListener('click', () => {
      const group = b.dataset.set ? $$(`[data-set="${b.dataset.set}"]`) : [b];
      set = group.map(x => ({ full: x.dataset.full, small: $('img', x).currentSrc || $('img', x).src, title: x.dataset.title }));
      nav.hidden = set.length < 2; back = b;
      vw.showModal(); document.body.style.overflow = 'hidden'; show(group.indexOf(b));
    }));
    prev.addEventListener('click', () => show(cur - 1)); next.addEventListener('click', () => show(cur + 1));
    z.addEventListener('click', () => zoom(!vw.classList.contains('is-zoom')));
    im.addEventListener('click', e => zoom(!vw.classList.contains('is-zoom'), e));
    $('.vw-x', vw).addEventListener('click', () => vw.close());
    vw.addEventListener('close', () => { document.body.style.overflow = ''; if (back) back.focus({ preventScroll: true }); });
    vw.addEventListener('keydown', e => { if (vw.classList.contains('is-zoom')) return; if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1); });
    let x0 = null, y0 = 0;
    area.addEventListener('touchstart', e => { x0 = e.touches.length === 1 && !vw.classList.contains('is-zoom') ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    area.addEventListener('touchend', e => { if (x0 === null) return; const t = e.changedTouches[0], dx = t.clientX - x0; x0 = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.4) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---------- cookies: удалить настройки сайта ---------- */
  const clear = $('#clear-site-storage');
  if (clear) clear.addEventListener('click', () => {
    let failed = false;
    try { sessionStorage.removeItem('p4p-photo-intro-v2'); } catch (e) { failed = true; }
    try { localStorage.removeItem('p4p-component-choice'); } catch (e) { failed = true; }
    $('#storage-result').textContent = failed ? 'Браузер ограничил доступ. Удалите данные сайта в настройках браузера.' : 'Настройки сайта удалены.';
  });
})();
