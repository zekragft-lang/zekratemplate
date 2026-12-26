(() => {
const C = window.CONTENT, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
let tid; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tid); tid = setTimeout(() => t.classList.remove('show'), 2600); };

/* ---------- glass hearts ---------- */
let gid = 0;
const heartSVG = () => { const i = 'g' + gid++; return `<svg viewBox="0 0 100 92" aria-hidden="true"><defs><radialGradient id="${i}" cx="32%" cy="26%" r="85%"><stop offset="0" stop-color="#ffe3ea" stop-opacity=".95"/><stop offset=".35" stop-color="#ff5c80" stop-opacity=".75"/><stop offset="1" stop-color="#6d0018" stop-opacity=".85"/></radialGradient></defs><path d="M50 88C22 68 4 50 4 29 4 14 15 4 28 4c10 0 18 6 22 14C54 10 62 4 72 4c13 0 24 10 24 25 0 21-18 39-46 59Z" fill="url(#${i})" stroke="#ffd0da" stroke-opacity=".7" stroke-width="1.5"/><path d="M15 30c0-10 7-17 16-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/></svg>`; };
for (let i = 0; i < 10; i++) {
  const size = 16 + Math.random() * 38, h = el('div', { className: 'gh', innerHTML: heartSVG() });
  Object.assign(h.style, { left: Math.random() * 100 + '%', width: size + 'px', height: size + 'px', opacity: .18 + Math.random() * .35, animationDuration: 14 + Math.random() * 16 + 's', animationDelay: -Math.random() * 28 + 's' });
  $('#hearts').append(h);
}
$('.gheart').innerHTML = heartSVG();

/* ---------- photos: photos/1.jpg … 22.jpg (also jpeg/png/webp) ---------- */
const N = C.photoCount, cache = {};
const placeholder = n => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#7a1028"/><text x="200" y="215" font-size="130" fill="#e8a5ae" text-anchor="middle">♥</text><text x="200" y="330" font-size="60" fill="#f6eee1" text-anchor="middle">${n}</text></svg>`);
const exts = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
const photo = n => cache[n] ||= new Promise(done => {
  const tries = exts.flatMap(x => [`photos/${n}.${x}`]).concat(exts.map(x => `${n}.${x}`));
  let i = 0; const test = new Image();
  test.onload = () => done(test.src);
  test.onerror = () => i < tries.length ? test.src = tries[i++] : done(placeholder(n));
  test.onerror();
});
const wrap = n => ((n - 1) % N + N) % N + 1;
const setPhoto = (img, n) => { img.dataset.n = n; photo(n).then(src => { if (+img.dataset.n === n) img.src = src; }); return img; };
const pimg = n => setPhoto(el('img', { alt: 'صورة ' + n, loading: 'lazy' }), n);

/* ---------- media ---------- */
const media = (node, names, onMissing) => { let i = 0; const next = () => { if (i < names.length) node.src = names[i++]; else { node.removeAttribute('src'); onMissing?.(); } }; node.addEventListener('error', next); next(); };
const names = base => ['mp3', 'm4a', 'MP3', 'M4A', 'ogg', 'wav', 'aac', 'mpeg'].map(x => `media/${base}.${x}`);
const song = $('#song'), video = $('#video');
let noSong = false, resume = false;
media(song, names('sound'), () => noSong = true);
media(video, ['mp4', 'MP4', 'mov', 'MOV', 'webm', 'm4v'].map(x => 'media/v.' + x), () => $('.cinema').after(el('p', { className: 'missing', textContent: 'الفيديو هيظهر هنا بعد ما ترفعيه باسم v.mp4' })));
const play = () => song.play().catch(() => {});
const toggle = () => { if (noSong) return toast('الأغنية هتشتغل بعد رفع sound.mp3'); song.paused ? play() : song.pause(); };
const sync = () => { const on = !song.paused; $('#music').classList.toggle('on', on); $('.vinyl').classList.toggle('playing', on); $('#disc').textContent = on ? '❚❚' : '▶'; };
song.onplay = song.onpause = sync;
$('#music').onclick = $('#disc').onclick = toggle;
const duck = m => { m.addEventListener('play', () => { resume ||= !song.paused; song.pause(); }); ['pause', 'ended'].forEach(e => m.addEventListener(e, () => { if (resume) { resume = false; play(); } })); };
duck(video);

/* ---------- password ---------- */
const norm = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(/\D+/).filter(Boolean);
$('#hint').textContent = C.passwordHint;
$('#gateForm').onsubmit = e => {
  e.preventDefault();
  const p = norm($('#pw').value), len = p.join('').length;
  if ((p.length === 3 || p.length === 1) && len >= 4 && len <= 8) { $('#pw').blur(); $('#gate').classList.add('gone'); document.body.classList.remove('locked'); scrollTo(0, 0); }
  else { const f = $('#gateForm'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); $('#pwErr').textContent = 'اكتب تاريخ: يوم . شهر . سنة 🙈'; }
};

/* ---------- letter ---------- */
$('#seal').onclick = () => {
  if ($('#env').classList.contains('open')) return;
  if (!noSong) play();
  $('#env').classList.add('open'); $('#tapHint').hidden = true; $('.kicker').style.visibility = 'hidden';
  setTimeout(() => $('#env').classList.add('away'), 2600);
  setTimeout(() => {
    $('#env').hidden = true; $('.kicker').hidden = true; $('#paper').hidden = false; $('#music').hidden = false;
    C.letter.forEach((t, i) => $('#letterText').append(el('p', { textContent: t, style: `animation-delay:${.5 + i * .9}s` })));
    $('#letterText').append(el('p', { className: 'sig', textContent: C.signature, style: `animation-delay:${.5 + C.letter.length * .9}s` }));
    $('#s-letter').scrollIntoView();
  }, 3300);
};
$('#go').onclick = () => { $('#rest').hidden = false; $('#found').hidden = false; init(); $('#s-video').scrollIntoView({ behavior: 'smooth' }); };

/* ---------- modal ---------- */
const modal = (...kids) => { $('#modal .in').replaceChildren(...kids); $('#modal').hidden = false; };
$('#modal').onclick = e => { if (e.target.id === 'modal' || e.target.classList.contains('x')) $('#modal').hidden = true; };
addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').hidden = true; });
const zoom = img => img.addEventListener('click', () => modal(el('img', { src: img.src, alt: '' })));

const confetti = (n = 60) => { for (let i = 0; i < n; i++) { const c = el('span', { className: 'confetti', textContent: ['♥', '❤️', '✨', '🌹', '♡'][i % 5] }); Object.assign(c.style, { left: Math.random() * 100 + 'vw', color: '#ff7a96', fontSize: 14 + Math.random() * 22 + 'px', animationDuration: 2.5 + Math.random() * 3 + 's', animationDelay: Math.random() * 1.5 + 's' }); document.body.append(c); setTimeout(() => c.remove(), 7500); } };

let started = false;
function init() {
  if (started) return; started = true;
  $('#videoTitle').textContent = C.videoTitle; $('#songTitle').textContent = C.songTitle;
  $('#openCurtain').onclick = () => { $('.cinema').classList.add('open'); if (video.src) video.play().catch(() => {}); };

  /* reel */
  const reel = $('#reel'), big = $('#big'), wins = [];
  let step = 0, sx = null, dragged = false;
  for (let k = 0; k < 8; k++) { const w = el('div', { className: 'win' }, el('img', { alt: '' }), el('b', { textContent: ar(k + 1) })); w.style.transform = `rotate(${k * 45}deg)`; reel.append(w); wins.push(w); }
  const draw = () => {
    reel.style.transform = `rotate(${-step * 45}deg)`;
    wins.forEach((w, k) => { const d = (((k - step) % 8) + 12) % 8 - 4; setPhoto(w.firstChild, wrap(step + d + 1)); });
    setPhoto(big, wrap(step + 1)); big.classList.remove('flash'); void big.offsetWidth; big.classList.add('flash');
  };
  const turn = d => { step += d; draw(); navigator.vibrate?.(12); };
  reel.onpointerdown = e => { sx = e.clientX; dragged = false; };
  reel.onpointermove = e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) { turn(e.clientX > sx ? -1 : 1); sx = e.clientX; dragged = true; } };
  addEventListener('pointerup', () => sx = null);
  reel.onclick = () => { if (!dragged) turn(1); };
  big.onclick = () => modal(el('img', { src: big.src, alt: '' }));
  draw();

  /* vinyl windows cycle through all photos */
  const slots = $$('.slot'); slots.forEach((s, i) => s.append(pimg(i + 1)));
  let next = 4, turnSlot = 0;
  setInterval(() => { const s = slots[turnSlot++ % 3], img = pimg(wrap(next++)); img.loading = 'eager'; s.append(img); setTimeout(() => { while (s.children.length > 1) s.firstChild.remove(); }, 2300); }, 2800);

  /* clothesline */
  [[4, 5, 6], [7, 8, 9]].forEach(row => $('#lines').append(el('div', { className: 'line' }, ...row.map((n, i) => { const img = pimg(wrap(n)), b = el('button', { className: 'peg' }, img); b.style.animationDelay = -i * 1.3 + 's'; zoom(img); return b; }))));

  /* film strips */
  $$('.run').forEach((r, k) => { for (let copy = 0; copy < 2; copy++) for (let i = 0; i < 11; i++) { const img = pimg(wrap(k * 11 + i + 1)); img.loading = 'eager'; zoom(img); r.append(img); } });

  /* heart mosaic (22 tiles) */
  const rows = [[.5, 1.5, 3.5, 4.5], [0, 1, 2, 3, 4, 5], [.5, 1.5, 2.5, 3.5, 4.5], [1, 2, 3, 4], [2, 3], [2.5]];
  let n = 1;
  rows.forEach((r, y) => r.forEach(x => { const img = pimg(wrap(n++)); Object.assign(img.style, { left: x * 16.66 + '%', top: y * 16.4 + '%', transitionDelay: n * .06 + 's' }); img.style.setProperty('--x', (Math.random() * 300 - 150) + '%'); img.style.setProperty('--y', (Math.random() * 300 - 150) + '%'); img.style.setProperty('--r', (Math.random() * 180 - 90) + 'deg'); zoom(img); $('#mosaic').append(img); }));

  /* days counter */
  let wd = C.weddingDate || store.get('wd', '');
  const count = () => {
    $('#pick').hidden = !!C.weddingDate || !!wd; $('#counter').hidden = !wd; if (!wd) return;
    const [y, m, d] = wd.split('-').map(Number); let s = Math.max(0, Math.floor((Date.now() - new Date(y, m - 1, d)) / 1000));
    $('#cd').textContent = ar(Math.floor(s / 86400)); $('#ch').textContent = ar(Math.floor(s / 3600) % 24); $('#cm').textContent = ar(Math.floor(s / 60) % 60); $('#cs').textContent = ar(s % 60);
  };
  $('#wdate').onchange = e => { const v = e.target.value; if (v && v >= '1990' && new Date(v) <= new Date()) { wd = v; store.set('wd', v); count(); } };
  count(); setInterval(count, 1000);

  /* reasons */
  const seen = new Set();
  C.reasons.forEach((r, i) => { const b = el('button', { innerHTML: heartSVG(), ariaLabel: 'سبب ' + (i + 1) }); b.style.animationDelay = i * .2 + 's'; b.onclick = () => { const p = $('#reasonText'); p.textContent = r; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); b.classList.add('seen'); seen.add(i); if (seen.size === C.reasons.length) { confetti(30); toast('ولسه في أسباب مالهاش عدد ♥'); } }; $('#reasons').append(b); });

  /* open when */
  C.openWhen.forEach(w => { const b = el('button', { className: 'when' }, el('i'), w.title); b.onclick = () => modal(el('h3', { textContent: w.title }), el('p', { textContent: w.text })); $('#whens').append(b); });

  /* coupons */
  const used = store.get('used', []);
  C.coupons.forEach((c, i) => {
    const b = el('button', { className: 'btn' }), card = el('div', { className: 'coupon reveal' }, el('span', { className: 'ic', textContent: c.icon }), el('div', {}, el('h3', { textContent: c.title }), el('small', { textContent: c.note })), b);
    const paint = () => { const u = used.includes(i); card.classList.toggle('used', u); b.textContent = u ? 'اتستخدم' : 'استخدم'; };
    b.onclick = () => {
      if (used.includes(i)) return toast('ده اتستخدم خلاص 😄');
      const send = el('a', { className: 'btn', textContent: 'ابعتلي الطلب على واتساب', target: '_blank', rel: 'noopener', href: 'https://wa.me/?text=' + encodeURIComponent(`عايز أستخدم كوبون «${c.title}» ${c.icon} ♥`) });
      const ok = el('button', { className: 'btn', textContent: 'أيوه، استخدمه' });
      ok.onclick = () => { used.push(i); store.set('used', used); paint(); confetti(20); modal(el('h3', { textContent: 'تم يا حبيبي ♥' }), el('p', { textContent: c.title }), send); };
      modal(el('h3', { textContent: c.title }), el('p', { textContent: 'تستخدمه دلوقتي؟' }), ok);
    };
    paint(); $('#coupons').append(card);
  });

  /* games */
  $$('.tabs button').forEach(b => b.onclick = () => { $$('.tabs button').forEach(x => x.classList.toggle('on', x === b)); $('#g-mem').hidden = b.dataset.g !== 'mem'; $('#g-catch').hidden = b.dataset.g !== 'catch'; });
  const win = () => { confetti(50); modal(el('h3', { textContent: C.gameMessage }), el('p', { textContent: '♥' })); };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const newMem = () => {
    let open = [], moves = 0, done = 0, busy = false;
    const picks = shuffle(Array.from({ length: N }, (_, i) => i + 1)).slice(0, 6);
    $('#moves').textContent = ar(0);
    $('#mem').replaceChildren(...shuffle([...picks, ...picks]).map(n => {
      const card = el('button', { className: 'mc', ariaLabel: 'كارت' }, el('span', { textContent: '♥' }), setPhoto(el('img', { alt: '' }), n));
      card.onclick = () => {
        if (busy || card.classList.contains('up')) return;
        card.classList.add('up'); open.push([card, n]);
        if (open.length < 2) return;
        $('#moves').textContent = ar(++moves);
        if (open[0][1] === open[1][1]) { open = []; if (++done === 6) setTimeout(win, 600); }
        else { busy = true; setTimeout(() => { open.forEach(o => o[0].classList.remove('up')); open = []; busy = false; }, 900); }
      };
      return card;
    }));
  };
  $('#memNew').onclick = newMem; newMem();

  const field = $('#field'), basket = $('#basket'); let bx = .5, running = false;
  const moveB = e => { const r = field.getBoundingClientRect(); bx = Math.min(.93, Math.max(.07, (e.clientX - r.left) / r.width)); basket.style.left = bx * 100 + '%'; };
  field.onpointermove = field.onpointerdown = moveB;
  $('#catchStart').onclick = () => {
    if (running) return; running = true;
    let score = 0, last = performance.now(), spawn = 0, left = 25, drops = [];
    $('#score').textContent = ar(0);
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; left -= dt; spawn -= dt;
      if (spawn <= 0) { spawn = .5; const d = el('span', { className: 'drop', textContent: '♥' }), x = .06 + Math.random() * .86; d.style.left = x * 100 + '%'; field.append(d); drops.push({ d, x, y: -30 }); }
      drops = drops.filter(o => { o.y += 170 * dt; o.d.style.transform = `translate(-50%,${o.y}px)`; if (o.y > 270 && o.y < 320 && Math.abs(o.x - bx) < .12) { o.d.remove(); $('#score').textContent = ar(++score); return false; } if (o.y > 345) { o.d.remove(); return false; } return true; });
      $('#time').textContent = ar(Math.max(0, Math.ceil(left)));
      if (score >= 15 || left <= 0) { running = false; drops.forEach(o => o.d.remove()); score >= 15 ? win() : toast('قربت! جرب تاني ♥'); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* wishes */
  const wishes = store.get('wishes', { done: [], extra: [] });
  const paintW = () => {
    const all = [...C.wishes, ...wishes.extra];
    $('#wishes').replaceChildren(...all.map(w => { const c = el('input', { type: 'checkbox', checked: wishes.done.includes(w) }); c.onchange = () => { c.checked ? wishes.done.push(w) : wishes.done = wishes.done.filter(x => x !== w); store.set('wishes', wishes); if (c.checked) { confetti(15); toast('مبروك! أمنية اتحققت ♥'); } paintW(); }; return el('li', {}, el('label', {}, c, el('span', { textContent: w }))); }));
    $('#wishCount').textContent = `اتحقق ${ar(all.filter(w => wishes.done.includes(w)).length)} من ${ar(all.length)}`;
  };
  $('#wishForm').onsubmit = e => { e.preventDefault(); const v = $('#wishIn').value.trim(); if (v && ![...C.wishes, ...wishes.extra].includes(v)) { wishes.extra.push(v); store.set('wishes', wishes); paintW(); } $('#wishIn').value = ''; };
  paintW();

  /* the question */
  $('#question').textContent = C.question;
  const no = $('#no'), yes = $('#yes'), lines = ['متأكد؟ 🤨', 'فكّر تاني', 'مش هتعرف 😂', 'الزرار ده بايظ', 'عيب يا حبيبي', 'طب بص على «موافق»', 'مفيش لأ ♥'];
  let tries = 0;
  const flee = e => {
    e.preventDefault();
    const w = 150, a = $('#question').getBoundingClientRect(), b = yes.getBoundingClientRect(), y = { left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), top: a.top, bottom: b.bottom }; let x, t, guard = 0;
    do { x = 12 + Math.random() * Math.max(1, innerWidth - w - 24); t = 70 + Math.random() * Math.max(1, innerHeight - 180); } while (guard++ < 40 && x < y.right + 20 && x + w > y.left - 20 && t < y.bottom + 20 && t + 50 > y.top - 20);
    if (!no.classList.contains('run-away')) document.body.append(no);
    no.classList.add('run-away'); no.textContent = lines[tries++ % lines.length];
    Object.assign(no.style, { left: x + 'px', top: t + 'px', transform: `scale(${Math.max(.6, 1 - tries * .05)})` });
    yes.style.setProperty('--s', Math.min(1.8, 1 + tries * .1));
  };
  ['pointerenter', 'pointerdown', 'click', 'focus'].forEach(ev => no.addEventListener(ev, flee));
  new IntersectionObserver(([e]) => { if (no.classList.contains('run-away')) no.style.display = e.isIntersecting ? '' : 'none'; }).observe($('#s-ask'));
  yes.onclick = () => { no.remove(); confetti(120); $('#s-gift').hidden = false; setTimeout(() => $('#s-gift').scrollIntoView({ behavior: 'smooth' }), 1200); };

  /* gift inside gift inside gift */
  let layer = 0;
  const hints = ['جوه المفاجأة… مفاجأة 😏', 'لسه! علبة كمان', ''];
  $('#gift').onclick = () => {
    const g = $('#gift'); if (g.classList.contains('pop')) return;
    g.classList.add('pop'); confetti(25);
    setTimeout(() => {
      if (++layer < 3) { $('#giftHint').textContent = hints[layer - 1]; g.classList.remove('pop'); g.style.scale = 1 - layer * .25; }
      else { g.hidden = true; $('#giftHint').hidden = true; $('#final').hidden = false; $('#finalLetter').textContent = C.finalLetter; setPhoto($('.ring'), N); confetti(80); }
    }, 750);
  };
  /* five hidden hearts */
  const found = new Set();
  [['#s-video', '6%', '12%'], ['#s-line', '88%', '30%'], ['#s-count', '8%', '80%'], ['#s-coupons', '86%', '8%'], ['#s-wish', '7%', '14%']].forEach(([sec, left, top], i) => {
    const b = el('button', { className: 'secret', textContent: '❤', ariaLabel: 'قلب مستخبي' }); Object.assign(b.style, { left, top });
    b.onclick = () => { found.add(i); b.remove(); $('#found span').textContent = found.size; if (found.size === 5) { confetti(70); modal(el('h3', { textContent: 'المفاجأة السرية' }), el('p', { textContent: C.secretMessage })); } else toast(found.size === 1 ? 'لقيت قلب مستخبي! لسه ٤ 👀' : `لسه ${ar(5 - found.size)}`); };
    $(sec).append(b);
  });

  /* scroll reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('#rest h2, .reveal, #mosaic').forEach(x => { if (x.tagName === 'H2') x.classList.add('reveal'); io.observe(x); });
}

/* ---------- install to home screen ---------- */
let prompt_;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt_ = e; });
$('#install').onclick = () => prompt_ ? prompt_.prompt() : modal(el('h3', { textContent: 'ثبّتنا على موبايلك' }), el('p', { textContent: 'آيفون: افتح الموقع في سفاري، دوس زرار المشاركة، واختار «إضافة إلى الشاشة الرئيسية».' }), el('p', { textContent: 'أندرويد: من قايمة ⋮ في كروم اختار «إضافة إلى الشاشة الرئيسية».' }));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
