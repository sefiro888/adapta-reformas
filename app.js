/* ADAPTA Electricidad y Reformas — interactividad v3 */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const WA = '34680598356';
  document.documentElement.classList.remove('no-js');

  /* 1. Estado de la oficina (horario real: L-V 8-20, S 8-14, urgencias 24 h) */
  const stTxt = $('#liveStatusText'), stDot = $('#liveStatusDot');
  function status() {
    const now = new Date();
    const p = Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now).map(x => [x.type, x.value]));
    const h = parseInt(p.hour, 10) % 24, wd = p.weekday.toLowerCase();
    const sat = wd.startsWith('sá') || wd.startsWith('sa'), sun = wd.startsWith('do');
    const open = sun ? false : sat ? (h >= 8 && h < 14) : (h >= 8 && h < 20);
    if (stTxt) stTxt.textContent = open ? `Logroño ${p.hour}:${p.minute} · Oficina abierta` : `Logroño ${p.hour}:${p.minute} · Guardia 24 h activa`;
    if (stDot) stDot.classList.toggle('dot--amber', !open);
    $$('.js-year').forEach(e => (e.textContent = now.getFullYear()));
  }
  status(); setInterval(status, 30000);

  /* 2. Scroll: barra, cabecera, dock */
  const bar = $('#progress'), header = $('#header'), dock = $('#dock');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    header && header.classList.toggle('is-scrolled', y > 10);
    dock && dock.classList.toggle('is-visible', y > 420);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* 3. Menú móvil */
  const toggle = $('#menuToggle'), nav = $('#nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const o = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', o);
      document.body.style.overflow = o ? 'hidden' : '';
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('is-open'); document.body.style.overflow = ''; }));
  }

  /* 4. Revelado y contadores */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in'); io.unobserve(e.target);
    if (e.target.dataset.count) countUp(e.target);
  }), { threshold: .12 }) : null;
  $$('.reveal').forEach((el, i) => { el.style.setProperty('--d', (i % 4) * 0.08 + 's'); io ? io.observe(el) : el.classList.add('is-in'); });
  function countUp(el) {
    const t = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now();
    (function f(n) { const k = Math.min(1, (n - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.textContent = (t * e).toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  $$('[data-count]').forEach(el => io ? io.observe(el) : (el.textContent = el.dataset.count));

  /* 5. Mosaico del logo: cada pieza rota fotos reales */
  $$('.mosaic__shape').forEach((g, gi) => {
    const list = (g.dataset.imgs || '').split(',').filter(Boolean);
    const [a, b] = $$('image', g);
    if (!a || !b || list.length < 2) return;
    let i = 0, front = a, back = b;
    const base = g.dataset.base || '';
    setInterval(() => {
      i = (i + 1) % list.length;
      back.setAttribute('href', base + list[i]); back.style.opacity = 1; front.style.opacity = 0;
      [front, back] = [back, front];
      const tag = g.dataset.tag && $(g.dataset.tag);
      if (tag && g.dataset.titles) { const t = g.dataset.titles.split('|'); tag.textContent = t[i % t.length]; }
    }, 4800 + gi * 1300);
  });

  /* 6. Carrusel arrastrable */
  $$('.rail').forEach(r => {
    let down = false, sx = 0, sl = 0, moved = 0;
    r.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; down = true; sx = e.clientX; sl = r.scrollLeft; moved = 0; r.classList.add('is-drag'); });
    addEventListener('pointermove', e => { if (!down) return; moved = Math.abs(e.clientX - sx); r.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { down = false; r.classList.remove('is-drag'); });
    r.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true);
    const ctl = r.dataset.controls && $(r.dataset.controls);
    if (ctl) { const [p, n] = $$('button', ctl); p.onclick = () => r.scrollBy({ left: -400, behavior: 'smooth' }); n.onclick = () => r.scrollBy({ left: 400, behavior: 'smooth' }); }
  });

  /* 7. Linterna de luz */
  const torch = $('#torch');
  if (torch) {
    const move = (x, y) => { const b = torch.getBoundingClientRect(); torch.style.setProperty('--x', (x - b.left) + 'px'); torch.style.setProperty('--y', (y - b.top) + 'px'); torch.classList.add('is-live'); };
    torch.addEventListener('pointermove', e => move(e.clientX, e.clientY));
    torch.addEventListener('pointerdown', e => move(e.clientX, e.clientY));
    torch.addEventListener('wheel', e => { e.preventDefault(); const r = parseInt(getComputedStyle(torch).getPropertyValue('--r')) || 210; torch.style.setProperty('--r', Math.max(90, Math.min(520, r - e.deltaY * .4)) + 'px'); }, { passive: false });
    const dark = $('.torch__dark', torch), lit = $('.torch__lit', torch), cap = $('#torchCap');
    $$('[data-torch]').forEach(btn => btn.addEventListener('click', () => {
      $$('[data-torch]').forEach(b => b.classList.toggle('is-active', b === btn));
      dark.src = lit.src = btn.dataset.torch; if (cap) cap.textContent = btn.dataset.cap || '';
    }));
    // auto-barrido hasta que el usuario interactúa
    let t = 0, auto = setInterval(() => { if (torch.classList.contains('is-live')) return clearInterval(auto); t += .03; const b = torch.getBoundingClientRect(); torch.style.setProperty('--x', (b.width * (.5 + .34 * Math.sin(t))) + 'px'); torch.style.setProperty('--y', (b.height * (.5 + .22 * Math.sin(t * 1.7))) + 'px'); }, 30);
  }

  /* 8. Filtros de dossiers */
  const fbtns = $$('[data-filter]');
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.classList.toggle('is-active', x === b));
    const f = b.dataset.filter;
    $$('.dossier').forEach(d => d.classList.toggle('is-hidden', f !== 'all' && !(d.dataset.cat || '').split(' ').includes(f)));
  }));
  if (location.hash && $(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 120);

  /* 9. Lightbox con galería */
  const lb = $('#lightbox');
  if (lb) {
    const stage = $('.lightbox__stage', lb), cap = $('#lbCap'), sub = $('#lbSub');
    let items = [], idx = 0;
    const show = () => {
      const it = items[idx]; stage.querySelectorAll('img,video').forEach(n => n.remove());
      let el;
      if (it.video) { el = document.createElement('video'); el.src = it.video; el.poster = it.src; el.controls = true; el.autoplay = true; el.playsInline = true; }
      else { el = document.createElement('img'); el.src = it.src; el.alt = it.alt; }
      stage.prepend(el); cap.textContent = it.title; sub.textContent = `${idx + 1} / ${items.length}${it.place ? ' · ' + it.place : ''}`;
    };
    const open = (group, i) => { items = group; idx = i; show(); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; };
    const close = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; stage.querySelectorAll('video').forEach(v => v.pause()); };
    const step = d => { idx = (idx + d + items.length) % items.length; show(); };
    $$('[data-lb]').forEach(root => {
      const shots = $$('.shot', root);
      const group = shots.map(s => ({ src: s.dataset.full, video: s.dataset.video || '', alt: s.querySelector('img')?.alt || '', title: s.dataset.title || '', place: s.dataset.place || '' }));
      shots.forEach((s, i) => s.addEventListener('click', () => open(group, i)));
    });
    $('.lb--close', lb).onclick = close; $('.lb--prev', lb).onclick = () => step(-1); $('.lb--next', lb).onclick = () => step(1);
    lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) close(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    let tx = 0; lb.addEventListener('touchstart', e => (tx = e.touches[0].clientX), { passive: true });
    lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });
  }

  /* 10. Mapa de actuaciones */
  const pins = $$('.map-pin');
  const mImg = $('#mapImg'), mZone = $('#mapZone'), mTitle = $('#mapTitle'), mDesc = $('#mapDesc'), mLink = $('#mapLink');
  const pick = p => {
    pins.forEach(x => x.classList.toggle('is-active', x === p));
    if (mImg) { mImg.src = p.dataset.img; mImg.alt = p.dataset.title; }
    if (mZone) mZone.textContent = p.dataset.zone; if (mTitle) mTitle.textContent = p.dataset.title; if (mDesc) mDesc.textContent = p.dataset.desc;
    if (mLink) mLink.href = p.dataset.href;
  };
  pins.forEach(p => { p.addEventListener('click', () => pick(p)); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p); } }); });
  if (pins.length) pick($('.map-pin.is-active') || pins[0]);

  /* 10a. Mapa real (Leaflet + OpenStreetMap), años y formulario de localidad */
  const lmEl = $('#leafMap');
  function initLeaf() {
    const data = JSON.parse($('#pinsData').textContent);
    const map = L.map(lmEl, { zoomControl: true, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, minZoom: 5, maxZoom: 14 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    const near = data.filter(d => !d.far), far = data.filter(d => d.far), hq = data.find(d => d.hq);
    const bRegion = L.latLngBounds(near.map(d => [d.lat, d.lon])), bAll = L.latLngBounds(data.map(d => [d.lat, d.lon]));
    const fit = k => map.fitBounds(k === 'all' ? bAll : bRegion, { padding: [60, 60], animate: true, duration: .9 });
    const mImg = $('#mapImg'), mZone = $('#mapZone'), mTitle = $('#mapTitle'), mDesc = $('#mapDesc'), mLink = $('#mapLink');
    const markers = {}; const links = [];
    const layer = L.layerGroup().addTo(map);
    let active = null;
    const pick = d => {
      Object.values(markers).forEach(m => m.el && m.el.classList.remove('is-active'));
      const m = markers[d.id]; if (m && m.el) m.el.classList.add('is-active'); active = d;
      mImg.src = d.img; mImg.alt = d.title; mZone.textContent = d.zone; mTitle.textContent = d.title; mDesc.textContent = d.desc; mLink.href = d.href;
    };
    data.forEach(d => {
      const html = `<div class="lm lm--${d.side}${d.hq ? ' lm--hq' : ''}"><i></i><b>${d.label}<small>${d.year}</small></b></div>`;
      const mk = L.marker([d.lat, d.lon], { icon: L.divIcon({ className: 'lm-wrap', html, iconSize: [0, 0] }), keyboard: true, title: d.label, riseOnHover: true });
      mk.on('click', () => pick(d)); mk.data = d;
      markers[d.id] = mk;
      mk.on('add', () => { mk.el = mk.getElement() && mk.getElement().querySelector('.lm'); if (active && active.id === d.id && mk.el) mk.el.classList.add('is-active'); });
      if (d.far) { const ln = L.polyline([[hq.lat, hq.lon], [d.lat, d.lon]], { color: '#f4e9d0', weight: 1.4, opacity: .5, dashArray: '6 8' }); ln.data = d; links.push(ln); }
    });
    const setYear = y => {
      layer.clearLayers();
      data.forEach(d => { if (y === 'all' || d.year <= +y) { layer.addLayer(markers[d.id]); } });
      links.forEach(l => { if (y === 'all' || l.data.year <= +y) layer.addLayer(l); });
      if (active) pick(active);
    };
    const setFit = k => { $$('[data-fit]').forEach(b => b.classList.toggle('is-active', b.dataset.fit === k)); fit(k); };
    $$('[data-fit]').forEach(b => b.addEventListener('click', () => setFit(b.dataset.fit)));
    map.fitBounds(bRegion, { padding: [60, 60], animate: false }); setYear('all'); pick(hq);
    setTimeout(() => { map.invalidateSize(); map.fitBounds(bRegion, { padding: [60, 60], animate: false }); }, 300);
    addEventListener('resize', () => { map.invalidateSize(); });
    // años
    const yBtns = $$('[data-year-btn]');
    if (yBtns.length) {
      const mark = y => yBtns.forEach(b => b.classList.toggle('is-active', b.dataset.yearBtn === String(y)));
      const goYear = y => { mark(y); setYear(y); setFit(y !== 'all' && +y >= 2021 ? 'all' : 'region'); if (y !== 'all') { const nw = data.filter(d => d.year === +y); if (nw[0]) pick(nw[0]); } };
      yBtns.forEach(b => b.addEventListener('click', () => { clearInterval(window.__yt); goYear(b.dataset.yearBtn); }));
      mark('all');
      const play = $('#yearsPlay');
      if (play) play.addEventListener('click', () => {
        clearInterval(window.__yt);
        const ys = yBtns.map(b => b.dataset.yearBtn).filter(v => v !== 'all'); let i = 0;
        goYear(ys[0]);
        window.__yt = setInterval(() => { i++; if (i >= ys.length) { clearInterval(window.__yt); goYear('all'); return; } goYear(ys[i]); }, 2200);
      });
    }
  }
  if (lmEl) { const wait = () => (window.L ? initLeaf() : setTimeout(wait, 80)); wait(); }
  const zf = $('#zoneForm');
  if (zf) zf.addEventListener('submit', e => { e.preventDefault(); const t = new FormData(zf).get('town'); open(`https://wa.me/${WA}?text=${encodeURIComponent('Hola ADAPTA, ¿trabajáis en ' + t + '? Me gustaría pedir presupuesto.')}`, '_blank', 'noopener'); });

  /* 10b. Sección constructiva: puntos del plano */
  const hots = $$('.hot');
  if (hots.length) {
    const pImg = $('#planImg'), pNo = $('#planNo'), pNum = $('#planNum'), pTit = $('#planTitle'), pDesc = $('#planDesc'), pLink = $('#planLink');
    const pickHot = h => {
      hots.forEach(x => x.classList.toggle('is-active', x === h));
      const has = !!h.dataset.img;
      pImg.style.display = has ? 'block' : 'none'; pNo.style.display = has ? 'none' : 'grid';
      if (has) { pImg.src = h.dataset.img; pImg.alt = h.dataset.title; }
      pNum.textContent = 'PUNTO ' + String(h.dataset.n).padStart(2, '0'); pTit.textContent = h.dataset.title; pDesc.textContent = h.dataset.desc; pLink.href = h.dataset.href;
    };
    hots.forEach(h => { h.addEventListener('click', () => pickHot(h)); h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickHot(h); } }); });
    pickHot(hots[1] || hots[0]);
  }

  /* 10c. Regla de medir */
  const rulerM = $('#rulerM');
  if (rulerM) {
    const lab = $('span', rulerM);
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
      rulerM.style.top = (max > 0 ? (y / max) * (innerHeight - 26) : 0) + 'px';
      lab.textContent = (y / 100).toFixed(1).replace('.', ',') + ' m';
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* 11. Asistente de urgencias */
  const dBtns = $$('[data-diag]');
  dBtns.forEach(b => b.addEventListener('click', () => {
    dBtns.forEach(x => x.classList.toggle('is-selected', x === b));
    $('#diagTitle').textContent = b.dataset.title; $('#diagAdvice').textContent = b.dataset.advice;
    $('#diagWarn').textContent = b.dataset.warn || '';
    $('#diagWarn').style.display = b.dataset.warn ? 'block' : 'none';
    const msg = `URGENCIA 24H ADAPTA: tengo este problema eléctrico: "${b.dataset.title}". Necesito asistencia.`;
    $('#diagWa').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  }));

  /* 12. Formulario → WhatsApp / correo */
  const form = $('#leadForm');
  if (form) {
    const data = () => Object.fromEntries(new FormData(form).entries());
    const body = d => `Hola ADAPTA, os escribo desde la web:\n• Nombre: ${d.name}\n• Teléfono: ${d.phone}\n• Servicio: ${d.service}\n• Localidad: ${d.zone || 'La Rioja'}\n• Detalles: ${d.msg}`;
    form.addEventListener('submit', e => { e.preventDefault(); toast('Abriendo WhatsApp con tu solicitud…'); open(`https://wa.me/${WA}?text=${encodeURIComponent(body(data()))}`, '_blank', 'noopener'); });
    $('#mailBtn')?.addEventListener('click', () => {
      if (!form.reportValidity()) return; const d = data();
      toast('Preparando correo…');
      location.href = `mailto:adaptareformas@gmail.com?subject=${encodeURIComponent('Solicitud de presupuesto: ' + d.service)}&body=${encodeURIComponent(body(d))}`;
    });
  }
  function toast(t) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.style.cssText = 'position:fixed;left:50%;bottom:1.6rem;translate:-50% 0;background:#17171a;color:#f4e9d0;padding:.9rem 1.5rem;border-radius:999px;z-index:300;font-family:Lexend,sans-serif;font-size:.9rem;box-shadow:0 20px 50px rgba(0,0,0,.4);transition:opacity .4s'; document.body.append(el); }
    el.textContent = t; el.style.opacity = 1; clearTimeout(el._t); el._t = setTimeout(() => (el.style.opacity = 0), 3200);
  }
})();
