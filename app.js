(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const D = window.TILTY_AUDIO;

  /* ---------- idioma ---------- */
  const I = window.TILTY_I18N, KIND = [['data-i', 'html'], ['data-i-aria', 'aria-label'], ['data-i-alt', 'alt'], ['data-i-placeholder', 'placeholder']];
  const texts = KIND.flatMap(([a, p]) => $$(`[${a}]`).map(el => ({ el, p, k: el.getAttribute(a), pt: p === 'html' ? el.innerHTML : el.getAttribute(p) })));
  const HEAD = { title: document.title, description: $('meta[name=description]').content };
  const known = l => l === 'pt' || l === 'en' || l === 'es';
  let saved = null; try { saved = localStorage.getItem('tilty-lang'); } catch {}
  // ordem: link com ?lang=, escolha anterior, idioma do aparelho; quem não fala nenhum dos três vê em inglês
  let lang = [new URLSearchParams(location.search).get('lang'), saved, ...(navigator.languages || []).map(l => l.slice(0, 2))].find(known) || 'en';
  let T = I.js[lang];
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/><path class="i-play" d="M7 3.5v17L21 12z"/></svg>';

  /* ---------- agenda ---------- */
  const esc = s => String(s || '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const SHOWS = (window.TILTY_AGENDA || []).filter(s => s.data >= today).sort((a, b) => a.data < b.data ? -1 : 1);
  const when = (day, o) => new Date(day + 'T12:00').toLocaleDateString(T.locale, o);
  const calendar = s => {
    const d = new Date(s.data + 'T12:00'); d.setDate(d.getDate() + 1);
    const end = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('');
    return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${T.at} ${s.evento}`, dates: s.data.replace(/-/g, '') + '/' + end, location: [s.local, s.cidade].filter(Boolean).join(', ') });
  };
  function drawDates() {
    $('#datas').innerHTML = SHOWS.map(s => {
      const day = when(s.data, { day: 'numeric', month: 'long' }), week = when(s.data, { weekday: 'long' });
      return `<article class="show${s.video ? ' has-video' : s.flyer ? '' : ' plain'}">
      ${s.flyer ? `<a class="flyer rise" href="${esc(s.flyer)}" target="_blank" rel="noopener" aria-label="${T.openFlyer}: ${esc(s.evento)}"><img src="${esc(s.flyer)}" width="1440" height="1625" loading="lazy" alt="${T.flyer}: ${esc(s.evento)}, ${esc(s.local)}, ${day}"></a>` : ''}
      <div class="show-info">
        <div class="rise"><p class="day"><time datetime="${esc(s.data)}">${day}</time></p><p class="lead">${week[0].toUpperCase() + week.slice(1)}${s.hora ? ', ' + esc(s.hora) : ''}</p></div>
        <div class="rise"><h3>${esc(s.evento)}</h3>${s.detalhe ? `<p class="lead">${esc(s.detalhe)}</p>` : ''}</div>
        <dl class="rise"><div><dt>${T.venue}</dt><dd>${esc([s.local, s.cidade].filter(Boolean).join(', '))}</dd></div>${(s.lineup || []).length ? `<div><dt>${T.lineup}</dt><dd>${s.lineup.map(esc).join(', ')}</dd></div>` : ''}</dl>
        <div class="actions rise">${/^https?:/.test(s.ingresso || '') ? `<a class="btn" href="${esc(s.ingresso)}" target="_blank" rel="noopener">${T.tickets}</a>` : ''}<a class="btn${s.ingresso ? ' quiet' : ''}" href="${esc(calendar(s))}" target="_blank" rel="noopener">${T.save}</a></div>
      </div>
      ${s.video ? `<video class="rise" src="${esc(s.video)}" poster="${esc(s.capaVideo)}" width="1080" height="1350" controls playsinline preload="none" aria-label="${esc(s.evento)}"></video>` : ''}
    </article>`;
    }).join('') || `<p class="lead">${T.nodates} <a href="#contratar">${T.ask}</a></p>`;
  }
  drawDates();

  /* ---------- músicas ---------- */
  const LIST = [
    { id: 'lost-in-the-club', title: 'Lost In The Club', mix: 'Original mix', soon: true, src: 'audio/lost-in-the-club-30s.mp3', art: 'img/maos-800.webp' },
    { id: 'ta-pegando-fogo', title: 'Tá Pegando Fogo', mix: 'Original mix', soon: true, src: 'audio/ta-pegando-fogo-30s.mp3', art: 'img/luz-800.webp' },
    { id: 'stayin-alive', title: 'Stayin’ Alive', out: true, src: 'audio/stayin-alive-30s.mp3', art: 'img/fone-800.webp' },
    { id: 'ta-malo', title: 'Ta Malo', mix: 'Syrius, TILTY bootleg', src: 'audio/ta-malo.mp3', art: 'img/lado-800.webp' },
    { id: 'set', title: 'DJ set', src: 'audio/set-tilty.mp3', art: 'img/cabine-800.webp' }
  ];
  $('#tracks').innerHTML = LIST.filter(t => t.id !== 'set').map(t => `<article class="track rise">
    <img src="${t.art}" width="800" height="1200" loading="lazy" alt="" data-cover="${t.title}">
    <button class="play" type="button" data-play="${t.id}" data-name="${t.title}"></button>
    <div class="track-name"><h3>${t.title}</h3>${t.mix ? `<p>${t.mix}</p>` : ''}${t.soon ? '<p class="launch" data-soon></p>' : ''}${t.out ? '<p class="launch" id="lancamento" hidden></p>' : ''}</div>
    <div class="wave" data-wave="${t.id}"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="1000" value="0" data-pos="${t.title}"></div>
    <p class="time" data-time="${t.id}"></p>
  </article>`).join('');
  $$('.play').forEach(b => { b.innerHTML = ICON; });

  // gravadoras: vêm do config.js; as faixas ligam o painel à lista de músicas
  const LABELS = window.TILTY_GRAVADORAS || [], flat = s => s.toLowerCase().replace(/[’']/g, '');
  $('#selos').innerHTML = LABELS.map(g => `<article class="label rise">
    <h3><img src="${esc(g.logo)}" width="400" height="300" loading="lazy" alt="${esc(g.nome)}"></h3>
    ${g.faixas.length ? `<p>${g.faixas.map(esc).join(', ')}</p>` : ''}${/^https:/.test(g.link) ? `<a href="${esc(g.link)}" target="_blank" rel="noopener" data-visit></a>` : ''}
  </article>`).join('');
  $$('.track').forEach(el => {
    const g = LABELS.find(g => g.faixas.some(f => flat(f) === flat($('h3', el).textContent)));
    if (g) $('h3', el).insertAdjacentHTML('afterend', `<p>${esc(g.nome)}</p>`);
  });

  const audio = $('#audio'), bar = $('#bar'), seek = $('#bar-seek');
  const pos = Object.fromEntries(LIST.map(t => [t.id, 0]));   // cada faixa lembra onde parou
  let cur = null, held = null;
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const playing = id => cur && cur.id === id && !audio.paused;

  /* ---------- player ---------- */
  function load(id) {
    if (cur && cur.id === id) return;
    const old = cur;
    cur = LIST.find(t => t.id === id);
    audio.src = cur.src;
    bar.hidden = false; document.body.classList.add('playing-bar');
    $('#bar-title').textContent = cur.title; $('#bar-art').src = cur.art;
    if (old) paint(old.id);
    paint(id);
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: cur.title, artist: 'TILTY', artwork: [{ src: cur.art }] });
  }
  function play(id) { load(id); audio.play().catch(e => { if (e.name !== 'AbortError') $('#bar-title').textContent = T.noplay; }); }
  function toggle(id) { playing(id) ? audio.pause() : play(id); }
  function go(id, s) {
    pos[id] = s;
    if (cur && cur.id === id && audio.readyState) audio.currentTime = s;
    play(id); paint(id);
  }
  function next() { go(LIST[(LIST.indexOf(cur) + 1) % LIST.length].id, 0); }

  function state() {
    $$('[data-play]').forEach(b => {
      const on = playing(b.dataset.play), l = $('[data-label]', b);
      b.classList.toggle('on', on);
      if (l) l.textContent = on ? T.stop : T.hear;
      else b.setAttribute('aria-label', (on ? T.pause : T.play) + ' ' + b.dataset.name);
    });
    const on = !audio.paused; $('#bar-play').classList.toggle('on', on);
    $('#bar-play').setAttribute('aria-label', on ? T.pause : T.play);
    if (playing('set') && !calm.matches) requestAnimationFrame(pulse);
  }

  /* ---------- disco do set ---------- */
  // uma volta vale 30 segundos; arrastar procura, soltar toca dali
  const deck = $('#deck'), disc = $('#disco'), orbits = $$('.orbit');
  const spin = s => deck.style.setProperty('--spin', (s * 12 % 360).toFixed(2) + 'deg');
  const beat = h => orbits.forEach(o => o.style.setProperty('--hit', h));
  let hit = 0, beating = false;
  function pulse() {   // as órbitas do logo acompanham o grave da gravação
    if (beating) return; beating = true;
    (function f() {
      if (!playing('set')) { beating = false; hit = 0; beat(0); return; }
      hit = Math.max((+D.set.k[Math.floor(audio.currentTime * 20)] || 0) / 9, hit - .05);
      beat(hit.toFixed(3)); if (!held) spin(audio.currentTime); requestAnimationFrame(f);
    })();
  }
  const angle = e => { const b = deck.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
  disc.addEventListener('pointerdown', e => { e.preventDefault(); held = { a: angle(e), s: pos.set, moved: 0 }; disc.setPointerCapture(e.pointerId); deck.classList.add('held'); });
  disc.addEventListener('pointermove', e => {
    if (!held) return;
    const a = angle(e); let d = a - held.a; d -= Math.round(d / 360) * 360; held.a = a; held.moved += Math.abs(d);
    held.s = Math.min(D.set.d - 1, Math.max(0, held.s + d / 12)); paint('set');
  });
  const drop = e => {
    if (!held) return;
    const h = held; held = null; deck.classList.remove('held');
    if (e.type === 'pointerup' && h.moved > 3) go('set', h.s); else paint('set');
  };
  disc.addEventListener('pointerup', drop); disc.addEventListener('pointercancel', drop);

  $$('[data-play]').forEach(b => b.addEventListener('click', () => toggle(b.dataset.play)));
  $$('[data-jump]').forEach(b => b.addEventListener('click', () => go('set', +b.dataset.jump)));
  $('#bar-play').onclick = () => toggle(cur.id);
  $('#bar-next').onclick = next;
  seek.oninput = () => go(cur.id, seek.value / 1000 * D[cur.id].d);
  $('#bar-vol').oninput = e => { audio.volume = e.target.value / 100; };
  const films = () => $$('video[controls]');
  audio.addEventListener('loadedmetadata', () => { if (pos[cur.id]) audio.currentTime = pos[cur.id]; });
  audio.addEventListener('play', () => { films().forEach(v => v.pause()); state(); });
  audio.addEventListener('pause', state);
  audio.addEventListener('timeupdate', () => { if (cur && audio.readyState && !audio.seeking) { pos[cur.id] = audio.currentTime; paint(cur.id); } });
  audio.addEventListener('ended', () => { const id = cur.id; if (id !== 'set') next(); pos[id] = 0; paint(id); state(); });
  document.addEventListener('play', e => { if (e.target.matches('video')) { audio.pause(); films().forEach(o => o !== e.target && o.pause()); } }, true);
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('nexttrack', () => cur && next());
    navigator.mediaSession.setActionHandler('seekto', e => cur && go(cur.id, e.seekTime));
  }

  /* ---------- formas de onda ---------- */
  const waves = {};
  function paint(id) {
    const s = id === 'set' && held ? held.s : pos[id];
    const { c, input, on, off } = waves[id], d = D[id], r = Math.min(devicePixelRatio || 1, 2);
    const W = c.clientWidth, H = c.clientHeight; if (!W) return;
    if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
    const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
    const step = 5, n = Math.floor(W / step), f = Math.min(1, s / d.d);
    for (let i = 0; i < n; i++) {
      const v = d.p[Math.floor(i / n * d.p.length)], h = Math.max(3, v * v * H);
      x.fillStyle = i / n < f ? on : off;
      x.fillRect(i * step, (H - h) / 2, step - 2, h);
    }
    const at = fmt(s) + ' / ' + fmt(d.d);
    input.value = f * 1000; input.setAttribute('aria-valuetext', fmt(s) + ' ' + T.of + ' ' + fmt(d.d));
    $(`[data-time="${id}"]`).textContent = s > 0 ? at : fmt(d.d);
    if (id === 'set') spin(s);
    if (cur && cur.id === id) { seek.value = f * 1000; seek.setAttribute('aria-valuetext', at); $('#bar-time').textContent = at; }
  }
  $$('[data-wave]').forEach(w => {
    const id = w.dataset.wave, input = $('input', w), css = getComputedStyle(w);
    waves[id] = { c: $('canvas', w), input, on: css.getPropertyValue('--on').trim(), off: css.getPropertyValue('--off').trim() };
    input.oninput = () => go(id, input.value / 1000 * D[id].d);
    new ResizeObserver(() => paint(id)).observe(w);
  });

  /* ---------- fotos: arquivo e proporção (nomes e descrições ficam no i18n.js, na mesma ordem) ---------- */
  // 'corte': a miniatura é um recorte em pé; a foto inteira, deitada, abre ampliada
  const ROWS = [
    [['oculos', 1.5], ['bracos', .6667, 'corte'], ['lado', .6667, 'corte'], ['luz', .6667]],
    [['mesa', 1.5], ['fone', .6667], ['maos', .6667], ['cabine', 1.5]]
  ];
  const ALL = ROWS.flat();
  $('#wall').innerHTML = ROWS.map(r => `<div class="row">${r.map(p => {
    const [f, k, cut] = p, wide = k > 1;
    return `<button type="button" class="rise${wide ? ' wide' : ''}" style="--r:${k}" data-foto="${ALL.indexOf(p)}"><img src="img/${f}-800.webp" srcset="img/${f}-800.webp 800w${cut ? '' : `, img/${f}-full.webp ${wide ? 2400 : 1600}w`}" sizes="(max-width:760px) ${wide ? 100 : 50}vw, ${wide ? 52 : 25}vw" width="${wide ? 1200 : 800}" height="${wide ? 800 : 1200}" loading="lazy" alt=""></button>`;
  }).join('')}</div>`).join('');
  const dlg = $('#luz'); let at = 0;
  function photo(i) {
    at = (i + ALL.length) % ALL.length; const [f] = ALL[at];
    $('#luz-img').src = `img/${f}-full.webp`; $('#luz-img').alt = T.alts[at]; $('#luz-nome').textContent = T.photos[at]; $('#luz-baixar').href = `download/tilty-${f}.jpg`;
  }
  $$('[data-foto]').forEach(b => b.onclick = () => { photo(+b.dataset.foto); dlg.showModal(); document.documentElement.style.overflow = 'hidden'; });
  dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  $('#luz-x').onclick = () => dlg.close(); $('#luz-ant').onclick = () => photo(at - 1); $('#luz-prox').onclick = () => photo(at + 1);
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') photo(at + 1); if (e.key === 'ArrowLeft') photo(at - 1); });

  /* ---------- contato ---------- */
  const C = window.TILTY_CONTATO || {}, links = [];
  const num = (C.whatsapp || '').replace(/\D/g, ''), ig = (C.instagram || '').replace(/^@/, '');
  const link = (h, t) => { const a = document.createElement('a'); a.href = h; a.textContent = t; return a; };
  if (num) links.push(['https://wa.me/' + num, 'WhatsApp']);
  if (ig) links.push(['https://instagram.com/' + encodeURIComponent(ig), '@' + ig]);
  if (/^https:/.test(C.soundcloud || '')) links.push([C.soundcloud, 'SoundCloud']);
  if (/^https:/.test(C.setSoundcloud || '')) { $('#set-sc a').href = C.setSoundcloud; $('#set-sc').hidden = false; }
  if (C.email) links.push(['mailto:' + C.email, C.email]);
  links.forEach(([h, t]) => $('#contatos').append(link(h, t)));
  $('#pedido').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim(), dia = v('#f-data') && when(v('#f-data'), { day: 'numeric', month: 'long', year: 'numeric' });
    const [w1, w2, w3, w4] = T.w, place = [v('#f-cidade'), v('#f-pais')].filter(Boolean).join(', ');
    const msg = [T.hi(v('#f-nome')), `${w1}: ${$('#f-evento').selectedOptions[0].textContent}`, `${w2}: ${place}`, dia && `${w3}: ${dia}`, v('#f-msg') && `${w4}: ${v('#f-msg')}`].filter(Boolean).join('\n');
    open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  /* ---------- menu, abertura e entradas ---------- */
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? T.closeMenu : T.menu; };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const here = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`#nav a[href="#${e.target.id}"]`); if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('main section[id]').forEach(s => here.observe(s));

  // a figura da abertura inclina com o ponteiro
  const art = $('#arte');
  if (!calm.matches && matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => {
    art.style.setProperty('--tx', (e.clientX / innerWidth - .5).toFixed(3)); art.style.setProperty('--ty', (e.clientY / innerHeight - .5).toFixed(3));
  });
  const io = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--d', i * .08 + 's'); e.target.classList.add('in'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });

  /* ---------- troca de idioma ---------- */
  let visits = 0;
  function showVisits() { if (visits > 0) { $('#visitas').textContent = visits.toLocaleString(T.locale) + ' ' + (visits === 1 ? T.visitor : T.visitors); $('#visitas').hidden = false; } }
  function setLang(l, chosen) {
    lang = l; T = I.js[l]; const dic = I[l] || {};
    document.documentElement.lang = l === 'pt' ? 'pt-BR' : l;
    document.title = dic.title || HEAD.title; $('meta[name=description]').content = dic.description || HEAD.description;
    texts.forEach(({ el, p, k, pt }) => { const s = dic[k] ?? pt; p === 'html' ? el.innerHTML = s : el.setAttribute(p, s); });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
    $$('[data-visit]').forEach(el => { el.textContent = T.visit; });
    $$('[data-soon]').forEach(el => { el.textContent = T.soon; });
    const out = window.TILTY_LANCAMENTO || '', rel = $('#lancamento'); rel.hidden = !(out >= today);
    if (!rel.hidden) rel.textContent = T.out + ' ' + when(out, { day: 'numeric', month: 'long' });
    $$('[data-pos]').forEach(el => el.setAttribute('aria-label', `${T.posIn} ${el.dataset.pos}`));
    $$('[data-cover]').forEach(el => { el.alt = `${T.cover} ${el.dataset.cover}`; });
    $$('[data-foto]').forEach(b => { const i = +b.dataset.foto; b.setAttribute('aria-label', `${T.zoom} ${T.photos[i]}`); $('img', b).alt = T.alts[i]; });
    $('#bio-dl').href = `download/tilty-bio-${l}.txt`;
    if (num) $('#direto').replaceChildren(T.direct + ' ', link('https://wa.me/' + num, num.replace(/^55(\d\d)(\d+)(\d{4})$/, '+55 ($1) $2-$3')));
    if (chosen) {
      drawDates(); $$('#datas .rise').forEach(el => el.classList.add('in'));
      try { localStorage.setItem('tilty-lang', l); } catch {}
      const u = new URL(location.href); u.searchParams.set('lang', l); try { history.replaceState(null, '', u); } catch {}
    }
    setMenu(nav.classList.contains('open')); state(); Object.keys(waves).forEach(paint); showVisits();
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));
  setLang(lang);
  $$('.rise').forEach(el => io.observe(el));

  // contador de visitantes: soma uma vez por navegador, só no site publicado; se o serviço falhar, não aparece
  if (location.protocol === 'https:' && location.hostname !== 'localhost') {
    let seen = false; try { seen = !!localStorage.getItem('tilty-visita'); } catch {}
    fetch(`https://abacus.jasoncameron.dev/${seen ? 'get' : 'hit'}/tilty-booking/visitantes`)
      .then(r => r.ok ? r.json() : Promise.reject()).then(({ value }) => {
        if (!(value > 0)) return;
        try { localStorage.setItem('tilty-visita', '1'); } catch {}
        visits = value; showVisits();
      }).catch(() => {});
  }
})();
