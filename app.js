(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const D = window.GROVER_AUDIO;

  /* ---------- agenda ---------- */
  const esc = s => String(s || '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const SHOWS = (window.GROVER_AGENDA || []).filter(s => s.data >= today).sort((a, b) => a.data < b.data ? -1 : 1);
  const when = (s, o) => new Date(s.data + 'T12:00').toLocaleDateString('pt-BR', o);
  const calendar = s => {
    const d = new Date(s.data + 'T12:00'); d.setDate(d.getDate() + 1);
    const end = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('');
    return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `Grover no ${s.evento}`, dates: s.data.replace(/-/g, '') + '/' + end, location: [s.local, s.cidade].filter(Boolean).join(', ') });
  };
  $('#datas').innerHTML = SHOWS.map(s => {
    const day = when(s, { day: 'numeric', month: 'long' }), week = when(s, { weekday: 'long' });
    return `<article class="show">
      ${s.flyer ? `<a class="flyer rise" href="${esc(s.flyer)}" target="_blank" rel="noopener" aria-label="Abrir o flyer de ${esc(s.evento)}"><img src="${esc(s.flyer)}" width="1440" height="2560" loading="lazy" alt="Flyer do Grover no ${esc(s.evento)}, ${esc(s.local)}, ${day}"></a>` : ''}
      <div class="show-info">
        <div class="rise"><p class="day"><time datetime="${esc(s.data)}">${day}</time></p><p class="lead">${week[0].toUpperCase() + week.slice(1)}${s.hora ? ', ' + esc(s.hora) : ''}</p></div>
        <div class="rise"><h3>${esc(s.evento)}</h3>${s.detalhe ? `<p class="lead">${esc(s.detalhe)}</p>` : ''}</div>
        <dl class="rise"><div><dt>Local</dt><dd>${esc([s.local, s.cidade].filter(Boolean).join(', '))}</dd></div>${(s.lineup || []).length ? `<div><dt>Line-up</dt><dd>${s.lineup.map(esc).join(', ')}</dd></div>` : ''}</dl>
        <div class="actions rise">${/^https?:/.test(s.ingresso || '') ? `<a class="btn" href="${esc(s.ingresso)}" target="_blank" rel="noopener">Garantir ingresso</a>` : ''}<a class="btn${s.ingresso ? ' quiet' : ''}" href="${esc(calendar(s))}" target="_blank" rel="noopener">Salvar na agenda</a></div>
      </div>
      ${s.video ? `<video class="rise" src="${esc(s.video)}" poster="${esc(s.capaVideo)}" width="1080" height="1350" controls playsinline preload="none" aria-label="Vídeo do line-up de ${esc(s.evento)}"></video>` : ''}
    </article>`;
  }).join('') || '<p class="lead">Novas datas em breve. <a href="#contratar">Consulte a disponibilidade</a></p>';

  /* ---------- lançamento: o pedido da faixa abre pronto no WhatsApp ---------- */
  const out = window.GROVER_LANCAMENTO || '', zap = ((window.GROVER_CONTATO || {}).whatsapp || '').replace(/\D/g, ''), soon = out >= today;
  if (soon) { $('#lancamento').textContent = 'Lançamento ' + out.split('-').reverse().join('/'); $('#lancamento').hidden = false; }
  if (zap) {
    const msg = soon ? 'Quero receber a Stayin’ Alive (Grover Bootleg) no lançamento!' : 'Quero receber a Stayin’ Alive (Grover Bootleg)!';
    $('#presave').href = `https://wa.me/${zap}?text=${encodeURIComponent(msg)}`;
    if (soon) $('#presave').textContent = 'Quero receber dia ' + out.slice(8) + '/' + out.slice(5, 7);
    $('#presave').hidden = false;
  }

  const LIST = [
    { id: 'ta-pegando-fogo', title: 'Tá Pegando Fogo', src: 'audio/ta-pegando-fogo-30s.mp3', art: 'img/luz-800.webp' },
    { id: 'stayin-alive', title: 'Stayin’ Alive', src: 'audio/stayin-alive-30s.mp3', art: 'img/fone-800.webp' },
    { id: 'feel', title: 'Feel', src: 'audio/feel.mp3', art: 'img/authenticity-800.webp' },
    { id: 'set', title: 'Set do Grover', src: 'audio/set-grover.mp3', art: 'img/cabine-800.webp' }
  ];
  const audio = $('#audio'), bar = $('#bar'), seek = $('#bar-seek');
  const pos = { 'ta-pegando-fogo': 0, feel: 0, 'stayin-alive': 0, set: 0 };   // cada faixa lembra onde parou
  let cur = null;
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
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: cur.title, artist: 'Grover', artwork: [{ src: cur.art }] });
  }
  function play(id) { load(id); audio.play().catch(e => { if (e.name !== 'AbortError') $('#bar-title').textContent = 'Não foi possível tocar'; }); }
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
      if (l) l.textContent = on ? l.dataset.on : l.dataset.off;
      else b.setAttribute('aria-label', (on ? 'Pausar ' : 'Tocar ') + b.dataset.name);
    });
    const on = !audio.paused; $('#bar-play').classList.toggle('on', on);
    $('#bar-play').setAttribute('aria-label', on ? 'Pausar' : 'Tocar');
    if (playing('set') && !calm.matches) requestAnimationFrame(pulse);
  }
  // o anel do botão do set acompanha o grave da gravação
  const ring = $('#pulso'); let hit = 0, beating = false;
  function pulse() {
    if (beating) return; beating = true;
    (function f() {
      if (!playing('set')) { beating = false; hit = 0; ring.style.setProperty('--hit', 0); return; }
      hit = Math.max((+D.set.k[Math.floor(audio.currentTime * 20)] || 0) / 9, hit - .05);
      ring.style.setProperty('--hit', hit.toFixed(3)); requestAnimationFrame(f);
    })();
  }
  $$('[data-play]').forEach(b => b.addEventListener('click', () => toggle(b.dataset.play)));
  $$('[data-jump]').forEach(b => b.addEventListener('click', () => go('set', +b.dataset.jump)));
  $('#bar-play').onclick = () => toggle(cur.id);
  $('#bar-next').onclick = next;
  seek.oninput = () => go(cur.id, seek.value / 1000 * D[cur.id].d);
  $('#bar-vol').oninput = e => { audio.volume = e.target.value / 100; };
  const films = $$('video[controls]');
  audio.addEventListener('loadedmetadata', () => { if (pos[cur.id]) audio.currentTime = pos[cur.id]; });
  audio.addEventListener('play', () => { films.forEach(v => v.pause()); state(); });
  audio.addEventListener('pause', state);
  audio.addEventListener('timeupdate', () => { if (cur && audio.readyState && !audio.seeking) { pos[cur.id] = audio.currentTime; paint(cur.id); } });
  audio.addEventListener('ended', () => { const id = cur.id; if (id !== 'set') next(); pos[id] = 0; paint(id); state(); });
  films.forEach(v => v.addEventListener('play', () => { audio.pause(); films.forEach(o => o !== v && o.pause()); }));
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('nexttrack', () => cur && next());
    navigator.mediaSession.setActionHandler('seekto', e => cur && go(cur.id, e.seekTime));
  }

  /* ---------- formas de onda ---------- */
  const waves = {};
  function paint(id) {
    const { c, input } = waves[id], d = D[id], r = Math.min(devicePixelRatio || 1, 2);
    const W = c.clientWidth, H = c.clientHeight; if (!W) return;
    if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
    const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
    const step = 5, n = Math.floor(W / step), f = Math.min(1, pos[id] / d.d);
    for (let i = 0; i < n; i++) {
      const v = d.p[Math.floor(i / n * d.p.length)], h = Math.max(3, v * v * H);
      x.fillStyle = i / n < f ? '#FFB40F' : '#8A8B93';
      x.fillRect(i * step, (H - h) / 2, step - 2, h);
    }
    const at = fmt(pos[id]) + ' / ' + fmt(d.d);
    input.value = f * 1000; input.setAttribute('aria-valuetext', fmt(pos[id]) + ' de ' + fmt(d.d));
    $(`[data-time="${id}"]`).textContent = pos[id] > 0 ? at : fmt(d.d);
    if (cur && cur.id === id) { seek.value = f * 1000; seek.setAttribute('aria-valuetext', at); $('#bar-time').textContent = at; }
  }
  $$('[data-wave]').forEach(w => {
    const id = w.dataset.wave, input = $('input', w);
    waves[id] = { c: $('canvas', w), input };
    input.oninput = () => go(id, input.value / 1000 * D[id].d);
    new ResizeObserver(() => paint(id)).observe(w);
  });

  /* ---------- fotos: arquivo, nome, proporção, descrição ---------- */
  const ROWS = [
    [['luz', 'Luz vermelha', .6667, 'Grover na cabine sob luz vermelha, com a mão aberta'],
     ['mesa', 'Na cabine', 1.5, 'Grover ajustando o equipamento, com caixas de som e refletores ao fundo'],
     ['cadeira', 'Na cadeira', .6667, 'Grover sentado em uma cadeira preta, de tênis vermelho']],
    [['cabine', 'Ao vivo', 1.5, 'Grover tocando com CDJs e mixer, sob refletores'],
     ['perfil', 'Perfil', .6667, 'Perfil do Grover de óculos escuros e casaco sherpa'],
     ['fone', 'No fone', .6667, 'Perfil do Grover com fone de ouvido e boné']],
    [['maos', 'No mixer', .6667, 'Mãos do Grover sobre o mixer e o CDJ'],
     ['sherpa', 'Casaco sherpa', .6667, 'Grover de casaco sherpa branco e óculos escuros, mãos unidas'],
     ['authenticity', 'Authenticity', .6667, 'Grover de cabeça baixa, camiseta preta e corrente com cruz'],
     ['tenis', 'Primeiro plano', .6667, 'Sola do tênis vermelho em primeiro plano, Grover ao fundo']]
  ];
  const ALL = ROWS.flat();
  $('#wall').innerHTML = ROWS.map(r => `<div class="row">${r.map(p => {
    const [f, n, k, alt] = p, wide = k > 1;
    return `<button type="button" class="rise${wide ? ' wide' : ''}" style="--r:${k}" data-foto="${ALL.indexOf(p)}" aria-label="Ampliar foto: ${n}"><img src="img/${f}-800.webp" srcset="img/${f}-800.webp 800w, img/${f}-full.webp ${wide ? 2400 : 1600}w" sizes="(max-width:760px) ${wide ? 100 : 50}vw, ${wide ? 52 : 25}vw" width="${wide ? 1200 : 800}" height="${wide ? 800 : 1200}" loading="lazy" alt="${alt}"></button>`;
  }).join('')}</div>`).join('');
  const dlg = $('#luz'); let at = 0;
  function photo(i) {
    at = (i + ALL.length) % ALL.length; const [f, n, , alt] = ALL[at];
    $('#luz-img').src = `img/${f}-full.webp`; $('#luz-img').alt = alt; $('#luz-nome').textContent = n; $('#luz-baixar').href = `download/grover-${f}.jpg`;
  }
  $$('[data-foto]').forEach(b => b.onclick = () => { photo(+b.dataset.foto); dlg.showModal(); document.documentElement.style.overflow = 'hidden'; });
  dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  $('#luz-x').onclick = () => dlg.close(); $('#luz-ant').onclick = () => photo(at - 1); $('#luz-prox').onclick = () => photo(at + 1);
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') photo(at + 1); if (e.key === 'ArrowLeft') photo(at - 1); });

  /* ---------- contato ---------- */
  const C = window.GROVER_CONTATO || {}, links = [];
  const num = (C.whatsapp || '').replace(/\D/g, ''), ig = (C.instagram || '').replace(/^@/, '');
  const link = (h, t) => { const a = document.createElement('a'); a.href = h; a.textContent = t; return a; };
  if (num) links.push(['https://wa.me/' + num, 'WhatsApp']);
  if (ig) links.push(['https://instagram.com/' + encodeURIComponent(ig), '@' + ig]);
  if (/^https:/.test(C.soundcloud || '')) links.push([C.soundcloud, 'SoundCloud']);
  if (/^https:/.test(C.setSoundcloud || '')) { $('#set-sc a').href = C.setSoundcloud; $('#set-sc').hidden = false; }
  if (C.email) links.push(['mailto:' + C.email, C.email]);
  links.forEach(([h, t]) => $('#contatos').append(link(h, t)));
  if (num) $('#direto').append('Prefere falar direto? ', link('https://wa.me/' + num, num.replace(/^55(\d\d)(\d+)(\d{4})$/, '($1) $2-$3')));
  $('#pedido').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim(), dia = v('#f-data').split('-').reverse().join('/');
    const msg = [`Oi! Meu nome é ${v('#f-nome')} e quero contratar o Grover.`, 'Evento: ' + v('#f-evento'), 'Cidade: ' + v('#f-cidade'), dia && 'Data: ' + dia, v('#f-msg') && 'Detalhes: ' + v('#f-msg')].filter(Boolean).join('\n');
    open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  /* ---------- menu, abertura e entradas ---------- */
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Fechar' : 'Menu'; };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const here = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`#nav a[href="#${e.target.id}"]`); if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('main section[id]').forEach(s => here.observe(s));

  const film = $('#abertura'), tog = $('#pausar');
  const sync = () => { tog.classList.toggle('on', !film.paused); tog.setAttribute('aria-label', (film.paused ? 'Tocar' : 'Pausar') + ' vídeo de abertura'); };
  film.onplay = film.onpause = sync; tog.onclick = () => film.paused ? film.play() : film.pause();
  if (calm.matches) { film.removeAttribute('autoplay'); film.pause(); } sync();
  const io = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--d', i * .08 + 's'); e.target.classList.add('in'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  $$('.rise').forEach(el => io.observe(el));

  // contador de visitantes: soma uma vez por navegador, só no site publicado; se o serviço falhar, não aparece
  if (location.hostname === 'grover-presskit.github.io') {
    let seen = false; try { seen = !!localStorage.getItem('grover-visita'); } catch {}
    fetch(`https://abacus.jasoncameron.dev/${seen ? 'get' : 'hit'}/grover-presskit.github.io/visitantes`)
      .then(r => r.ok ? r.json() : Promise.reject()).then(({ value }) => {
        if (!(value > 0)) return;
        try { localStorage.setItem('grover-visita', '1'); } catch {}
        $('#visitas').textContent = value.toLocaleString('pt-BR') + (value === 1 ? ' visitante' : ' visitantes'); $('#visitas').hidden = false;
      }).catch(() => {});
  }
})();
