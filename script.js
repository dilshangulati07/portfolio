{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const EMAIL = 'dilshangulati07@gmail.com';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => calm.matches;
const store = (k, v) => { try { localStorage[k] = v; } catch (e) {} };

/* ---------- Velos: scripted answers ---------- */
const ANSWERS = {
  built: { a: 'Me, a PC builder in 3D, a pet care app, a Thai course, a trading course, four sites for Thailand and three games.', act: ['See all twelve', '#work'] },
  january: { a: 'Yes. Dilshan is looking for an internship in Bangkok from January 2027.', act: ['Get in touch', '#contact'] },
  fast: { a: '1.8 seconds for a command and 2.3 for a chat. I used to take 25.', act: ['How that was done', '#case-velos'] },
  work: { a: "Plan first, build fast, and let the tests decide when it's done. I have 877 of them.", act: ['See the whole loop', '#how'] },
  reach: { a: `Email is fastest: ${EMAIL}. LinkedIn and GitHub work too.`, act: ['Copy email', 'copy'] }
};
async function copyEmail(b) {
  let ok = false;
  try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (e) {}
  const was = b.dataset.was || b.textContent;
  b.dataset.was = was; b.textContent = ok ? 'Copied' : EMAIL;
  setTimeout(() => { b.textContent = was; }, 2200);
}
const caption = $('#caption'), act = $('#act'), talk = $('#talk');
let quiet = 0;
const words = (el, text) => el.replaceChildren(...text.split(' ').flatMap((w, i) => { const s = document.createElement('i'); s.textContent = w; return i ? [' ', s] : [s]; }));
function say(key) {
  const it = ANSWERS[key], [label, to] = it.act, el = document.createElement(to === 'copy' ? 'button' : 'a');
  words(caption, it.a);
  if (!still()) { // the words come one by one and the small voice bars move while they do
    $$('i', caption).forEach((w, i) => w.animate([{ opacity: 0, transform: 'translateY(.3em)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 45, easing: 'ease-out', fill: 'backwards' }));
    talk.classList.add('talking'); clearTimeout(quiet); quiet = setTimeout(() => talk.classList.remove('talking'), it.a.split(' ').length * 45 + 700);
  }
  el.textContent = label;
  if (to === 'copy') { el.type = 'button'; el.addEventListener('click', () => copyEmail(el)); } else el.href = to;
  act.replaceChildren(el);
}
$('.asks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('.asks button').forEach(x => x.setAttribute('aria-pressed', x === b));
  say(b.dataset.q);
});
/* the round highlight glides from the last tab to the new one, and the new page of text eases in */
function slidePill(from, to) {
  if (still() || !from || from === to || !to.offsetWidth) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  to.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::before' });
}
const easeIn = el => { if (!still()) el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
/* ---------- tabs: click, arrow keys, Home and End ---------- */
function pick(list, tab) {
  const last = $('[aria-selected=true]', list);
  $$('[role=tab]', list).forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    const p = document.getElementById(t.getAttribute('aria-controls'));
    p.hidden = !on;
    if (!on) $$('video', p).forEach(v => v.pause());
    if (on && t !== last) easeIn(p);
  });
  slidePill(last, tab);
  const box = tab.closest('.case'); if (box) box.scrollTop = 0;
}
$$('[role=tablist]').forEach(list => {
  const go = t => pick(list, t);
  list.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) go(t); });
  list.addEventListener('keydown', e => {
    const ts = $$('[role=tab]', list), i = ts.indexOf(document.activeElement);
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ts.length - 1 }[e.key];
    if (i < 0 || j === undefined) return;
    e.preventDefault();
    const t = ts[(j + ts.length) % ts.length]; go(t); t.focus();
  });
});

const touch = matchMedia('(pointer:coarse)').matches;
const small = s => s.replace('img/', 'img/m/');
/* ---------- showcase: one card in front, the project before and after it behind, and the strip below; all move together ---------- */
const WAIT = 5000, EASE = 'cubic-bezier(.2,.8,.2,1)';
const stage = $('.hero .in'), side = $('#show'), deck = $('.deck'), strip = $('.hero .thumbs');
const slides = $$('.slide'), picks = $$('button', strip), N = picks.length;
let cur = 0, timer = 0, play = !still(), hover = false, seen = true, dragged = false;
const away = i => { const o = (i - cur + N) % N; return o > N / 2 ? o - N : o; }; // places from the front, -5 to 6
function load(i) {
  const k = (i + N) % N, s = slides[k], { src, w } = picks[k].dataset;
  if (s.firstElementChild) return;
  const im = new Image(1600, 900); im.alt = ''; im.decoding = 'async'; im.draggable = false;
  im.sizes = '(max-width:999px) 80vw, 38vw'; im.srcset = `${small(src)} 880w, ${src} ${w}w`; im.src = src;
  s.style.backgroundImage = `url("${$('img', picks[k]).src}")`; // the small picture stands in until the large one is here
  s.append(im);
}
function go(i, byHand) {
  const was = picks.map((b, k) => away(k));
  cur = (i + N) % N;
  [0, 1, -1].forEach(k => load(cur + k));
  picks.forEach((b, k) => {
    const o = away(k), on = !o;
    b.classList.toggle('wrap', Math.abs(o - was[k]) > N / 2); // goes round from one end to the other without crossing the screen
    b.classList.toggle('far', Math.abs(o) > 3);
    b.style.setProperty('--o', o); b.setAttribute('aria-pressed', on); b.tabIndex = on ? 0 : -1;
    slides[k].dataset.p = Math.max(-2, Math.min(2, o));
    slides[k].setAttribute('aria-hidden', !on);
    const im = slides[k].firstElementChild; if (im) im.alt = on ? b.dataset.n : '';
  });
  const { n, line, k } = picks[cur].dataset, cap = $('.hero .cap');
  cap.setAttribute('aria-live', byHand ? 'polite' : 'off');
  $('b', cap).textContent = n; $('span', cap).textContent = line; $('#hero-link').href = '#case-' + k;
  arm();
}
// waits while the mouse is on it, the keyboard is in it, it is out of sight, or a case study is open
const busy = () => hover || !seen || document.hidden || $('dialog[open]') || $$(':focus-visible', stage).some(e => e.id !== 'hold' && (side.contains(e) || strip.contains(e)));
const ring = $$('.ring b');
let lap = [];
const rest = () => { clearTimeout(timer); lap.forEach(a => a.cancel()); };
function arm() {
  rest(); if (!play) return;
  timer = setTimeout(() => { if (busy()) arm(); else go(cur + 1); }, WAIT);
  if (!still()) lap = ring.map((b, i) => b.animate([{ transform: 'none' }, { transform: 'rotate(180deg)' }], { duration: WAIT / 2, delay: i * WAIT / 2, fill: 'forwards' })); // fills up until the next project
}
function setPlay(on) {
  play = on; root.classList.toggle('paused', !on);
  $('#hold').setAttribute('aria-label', `${on ? 'Pause' : 'Play'} the slideshow and the moving background`);
  arm();
}
$('#hold').addEventListener('click', () => setPlay(!play));
calm.addEventListener('change', () => setPlay(!still()));
$('#prev').addEventListener('click', () => go(cur - 1, true));
$('#next').addEventListener('click', () => go(cur + 1, true));
picks.forEach((b, i) => b.addEventListener('click', () => { if (!dragged) go(i, true); }));
deck.addEventListener('click', e => {
  if (dragged) return;
  const i = slides.indexOf(e.target.closest('.slide'));
  if (i === cur) $('#hero-link').click(); else if (i >= 0) go(i, true);
});
[side, strip].forEach(box => {
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; rest(); } });
  box.addEventListener('pointerleave', () => { hover = false; arm(); });
  box.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
    e.preventDefault(); go(cur + step, true);
    if (strip.contains(document.activeElement)) picks[cur].focus({ preventScroll: true });
  });
});
[[deck, side], [strip, strip]].forEach(([box, mover]) => { // swipe with a finger or drag with the mouse; the cards follow
  let x0 = null, y0 = 0, dx = 0;
  const end = ok => {
    if (x0 === null) return;
    x0 = null; stage.classList.remove('drag'); mover.style.removeProperty('--d');
    const step = box === strip ? picks[cur].offsetWidth : Infinity;
    if (ok && Math.abs(dx) > 40) go(cur - Math.sign(dx) * Math.max(1, Math.min(3, Math.round(Math.abs(dx) / step))), true); else arm();
    setTimeout(() => { dragged = false; }); // after the click that ends a drag
  };
  box.addEventListener('pointerdown', e => { if (e.isPrimary && !e.button) { x0 = e.clientX; y0 = e.clientY; dx = 0; dragged = false; } });
  box.addEventListener('pointermove', e => {
    if (x0 === null) return;
    dx = e.clientX - x0;
    if (!dragged) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
      dragged = true; box.setPointerCapture(e.pointerId); stage.classList.add('drag'); rest();
    }
    mover.style.setProperty('--d', dx + 'px');
  });
  box.addEventListener('pointerup', () => end(dragged));
  box.addEventListener('pointercancel', () => end(false));
  box.addEventListener('dragstart', e => e.preventDefault());
});
new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { threshold: .2 }).observe(deck);
const early = () => [1, -1].forEach(k => load(cur + k)); // the two cards behind wait until the page itself is ready
if (document.readyState === 'complete') early(); else addEventListener('load', early, { once: true });
setPlay(play);

/* ---------- movement on the way down. Everything is visible to begin with: an element only fades in at the moment it comes up over the lower edge ---------- */
function count(dd) {
  const t = [...dd.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!t) return;
  const full = t.data, m = full.match(/\d+(\.\d+)?/), to = +m[0], dec = (m[1] || '').slice(1).length, t0 = performance.now(), ms = 1100;
  let over = false;
  dd.style.minWidth = dd.offsetWidth + 'px';
  const done = () => { over = true; t.data = full; dd.style.minWidth = ''; };
  const step = now => {
    if (over) return;
    const p = Math.max(0, now - t0) / ms;
    if (p >= 1) return done();
    t.data = full.replace(m[0], (to * (1 - (1 - p) ** 3)).toFixed(dec));
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step); setTimeout(done, ms + 400); // the true number is always put back
}
const heads = $$('main .sh h2');
heads.forEach(x => words(x, x.textContent.trim()));
const ZOOM = '.grid .pic img,.shot img,.frame img,.strip img,.halves .pic img';
const rise = new IntersectionObserver(es => {
  let k = 0;
  es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; rise.unobserve(el);
    if (still()) return;
    if (el.matches('dd')) { count(el); return; }
    if (el.matches('.plaque')) el.animate([{ transform: 'translateX(-110%)' }, { transform: 'translateX(280%)' }], { duration: 1500, delay: 500, easing: 'ease-in-out', pseudoElement: '::after' });
    if (el.matches('.fill')) { el.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1000, easing: EASE }); return; }
    if (e.boundingClientRect.top < innerHeight * .6) return; // already well in view, after a jump for example
    $$(ZOOM, el).forEach(im => im.animate([{ transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 1300, easing: EASE })); // pictures settle into their frames
    if (el.matches('.sh')) $$('h2 i', el).forEach((w, i) => w.animate([{ opacity: 0, transform: 'translateY(.6em) rotate(4deg)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: 80 + i * 80, easing: EASE, fill: 'backwards' }));
    el.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: Math.min(k++, 3) * 70, easing: EASE, fill: 'backwards' });
  });
});
$$('main .fill').forEach(f => { f.style.transformOrigin = '0 0'; });
$$('.sh,.plaque,.duo>*,.tuner li,.grid li,.strip a,.stops button,.halves article,.loop li,.ai,.about .me>*,.tabbox,.mail,.contact .btns,main dd[data-n],.stats dd,main .fill').forEach(el => rise.observe(el));

/* ---------- particles: soft specks in the colours of the glows. Each layer is drawn once, then the graphics chip floats it upwards;
   the layers have their own speed, twinkle and depth, and on a computer shift against each other as you scroll or move the mouse ---------- */
{
  const phone = innerWidth < 1000 || touch, SETS = phone ? [[20, 3, 7, 1], [18, 3, 7, .85]] : [[34, 3, 7, 1], [30, 3, 8, .85], [26, 2.5, 6, .7], [9, 18, 34, .18]]; // how many, smallest, largest, strength
  const NIGHT = ['#7FE3F7', '#B7A6FF', '#FFC592', '#B5EE96', '#FFFFFF'], DAY = ['#1C8FAA', '#6A4BE0', '#C8661F', '#4E9130', '#8F3D14'];
  const layers = SETS.map(() => { const l = document.createElement('s'); l.append(document.createElement('u')); $('.sky').append(l); return l; });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const spots = SETS.map(([n, a, b]) => Array.from({ length: n }, (_, i) => [Math.random(), (i + Math.random()) / n, rnd(a, b), rnd(.45, 1), i % 5]));
  let W = 0, H = 0, mx = 0, my = 0, tick = 0;
  function paintLayers() {
    W = innerWidth; H = innerHeight;
    const cols = root.dataset.theme === 'light' ? DAY : NIGHT;
    layers.forEach((l, k) => {
      const d = document.createElement('canvas'), g = d.getContext('2d'); d.width = W; d.height = H;
      for (const [x, y, r, a, c] of spots[k]) for (const top of [0, -H, H]) { // drawn over the edge too, so the picture repeats without a seam
        const X = x * W, Y = y * H + top; if (Y < -r || Y > H + r) continue;
        const f = g.createRadialGradient(X, Y, 0, X, Y, r);
        f.addColorStop(0, cols[c]); f.addColorStop(.22, cols[c] + 'CC'); f.addColorStop(.5, cols[c] + '33'); f.addColorStop(1, cols[c] + '00');
        g.globalAlpha = a * SETS[k][3]; g.fillStyle = f; g.fillRect(X - r, Y - r, r * 2, r * 2);
      }
      const u = l.firstChild; u.style.cssText = `height:${H * (phone ? 2 : 3)}px;--h:${-H}px;background-size:${W}px ${H}px;background-image:url(${d.toDataURL()})`;
    });
    place();
  }
  const DEPTH = [.05, .11, .18, .28];
  function place() { tick = 0; if (phone) return; layers.forEach((l, k) => { l.style.translate = `${(mx * DEPTH[k] * 160).toFixed(1)}px ${(-(scrollY * DEPTH[k] % H) + my * DEPTH[k] * 160).toFixed(1)}px`; }); }
  const soon = () => { if (!tick && !still() && play) tick = requestAnimationFrame(place); };
  paintLayers();
  if (!phone) addEventListener('scroll', soon, { passive: true });
  let later = 0; addEventListener('resize', () => { if (innerWidth === W && touch) return; clearTimeout(later); later = setTimeout(paintLayers, 150); }); // a phone's address bar coming and going is no reason to start again
  new MutationObserver(paintLayers).observe(root, { attributeFilter: ['data-theme'] });
  if (!touch) addEventListener('pointermove', e => { mx = .5 - e.clientX / W; my = .5 - e.clientY / H; soon(); }, { passive: true });
}

/* cards and the front picture tilt a little towards the mouse */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const tilt = (box, on, deg) => {
    box.addEventListener('pointermove', e => {
      if (still() || stage.matches('.drag')) return;
      const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      on.style.setProperty('--rx', `${((.5 - y) * deg).toFixed(2)}deg`); on.style.setProperty('--ry', `${((x - .5) * deg).toFixed(2)}deg`);
      on.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); on.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    }, { passive: true });
    box.addEventListener('pointerleave', () => { on.style.removeProperty('--rx'); on.style.removeProperty('--ry'); });
  };
  $$('.grid a,.loop li,.tuner li').forEach(el => tilt(el, el, 9));
  tilt(deck, deck, 10);
}

/* the glows lean towards the mouse and the light spot follows it; nothing runs while the mouse rests */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const glows = $$('.sky i'), spot = $('.sky b'), LEAN = [220, 170, 150, 190];
  let tx = innerWidth * .7, ty = innerHeight * .3, x = tx, y = ty, on = 0;
  const step = () => {
    x += (tx - x) * .07; y += (ty - y) * .07;
    spot.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    glows.forEach((g, i) => { g.style.translate = `${((x / innerWidth - .5) * LEAN[i]).toFixed(1)}px ${((y / innerHeight - .5) * LEAN[i]).toFixed(1)}px`; });
    on = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => { if (still() || !play) return; tx = e.clientX; ty = e.clientY; if (!on) on = requestAnimationFrame(step); }, { passive: true });
}

/* ---------- galleries: thumbnails, arrow keys and swipes ---------- */
function show(gal, i, focus) {
  const bs = $$('.thumbs button', gal), b = bs[(i + bs.length) % bs.length], im = $('.shot img', gal), box = im.parentElement;
  bs.forEach(x => x.setAttribute('aria-pressed', x === b));
  if (focus) b.focus();
  const { src, w, h, alt } = b.dataset, big = +w >= 1280, set = big ? `${small(src)} 880w, ${src} ${w}w` : '';
  im.classList.add('off');
  const next = new Image();
  next.sizes = im.dataset.sizes || (im.dataset.sizes = im.sizes);
  if (big) next.srcset = set;
  next.src = src;
  const put = () => {
    if (b.getAttribute('aria-pressed') !== 'true') return;
    if (big) { im.sizes = im.dataset.sizes; im.srcset = set; } else { im.removeAttribute('srcset'); im.removeAttribute('sizes'); }
    im.src = src; im.width = w; im.height = h; im.alt = alt;
    box.classList.toggle('tall', +h > +w);
    if (box.dataset.shot === undefined) box.href = src; else box.dataset.shot = bs.indexOf(b);
    $('.cap', gal).textContent = alt;
    im.classList.remove('off');
  };
  next.decode().then(put, put);
}
$$('.gal').forEach(g => {
  const now = () => $$('.thumbs button', g).findIndex(b => b.getAttribute('aria-pressed') === 'true');
  $('.thumbs', g).addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(g, $$('.thumbs button', g).indexOf(b)); });
  $('.thumbs', g).addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); show(g, now() + step, true); }
  });
  let x0 = 0, y0 = 0;
  const shot = $('.shot', g);
  shot.addEventListener('touchstart', e => { x0 = e.changedTouches[0].clientX; y0 = e.changedTouches[0].clientY; }, { passive: true });
  shot.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); show(g, now() + (dx < 0 ? 1 : -1)); }
  });
});

/* ---------- case studies live in the address, so each one can be linked and Back closes it ---------- */
const TRIP = ['trips', 'metro', 'stay', 'kafe'];
let wantShot = null, wantFilm = false, pushed = false, opener = null;
const bare = () => history.replaceState(null, '', location.pathname + location.search);
function follow() {
  const id = location.hash.slice(1);
  if (TRIP.includes(id)) { pick($('.stops'), $('#tt-' + id)); $('#thailand').scrollIntoView(); return; }
  if (id === 'security') { pick($('.tabbox [role=tablist]'), $('#at-ops')); $('#about').scrollIntoView(); return; }
  const d = document.getElementById(id === 'pawcircle' || id === 'whispers' ? 'case-' + id : id);
  const wanted = d && d.matches('.case') ? d : null;
  $$('.case[open]').forEach(o => { if (o !== wanted) { o.dataset.quiet = '1'; o.close(); } });
  if (!wanted) { pushed = false; return; }
  if (wanted.open) return;
  const list = $('[role=tablist]', wanted), screens = wantShot !== null, film = wantFilm && $('.play', wanted);
  if (list) pick(list, $(film ? '[id^=cv-]' : screens ? '[id^=cs-]' : '[role=tab]', list));
  if (screens) show($('.gal', wanted), wantShot);
  wantShot = null; wantFilm = false;
  wanted.showModal(); wanted.scrollTop = 0;
  if (film) film.click();
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  if (!a.hash.startsWith('#case-')) { if (a.hash === location.hash) bare(); return; }
  const box = a.closest('dialog');
  if (!box) opener = a; else if (box.id === 'jump') opener = $('#jb');
  wantShot = a.dataset.shot === undefined ? null : +a.dataset.shot;
  wantFilm = a.dataset.film !== undefined;
  if (a.dataset.next !== undefined) { e.preventDefault(); history.replaceState(null, '', a.hash); follow(); }
  else pushed = true;
});
addEventListener('hashchange', follow);
$$('.case').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => {
    if (opener && !$('dialog[open]')) opener.focus({ preventScroll: true }); // back to where the reader was
    if (d.dataset.quiet) { delete d.dataset.quiet; return; }
    if (pushed) { pushed = false; history.back(); } else bare();
  });
});

/* ---------- videos: nothing is fetched until you ask for one, and it starts without sound. The whole file (under 5 MB, the game trailer about 15) comes first and plays
   from memory: the host doesn't send files in parts, so with a plain link you couldn't skip about in it, and an iPhone may not play it at all ---------- */
$$('.film').forEach(film => {
  const start = $('.play', film), label = $('.go span', start), say = $('.say', film), row = $('.btns', film), sound = $('.sound', row), words = label.textContent;
  let video = null, stop = null;
  const reset = () => {
    if (stop) stop.abort();
    if (video) { video.pause(); URL.revokeObjectURL(video.src); video.remove(); }
    video = stop = null; label.textContent = words; start.hidden = false; row.hidden = true; say.textContent = '';
  };
  start.addEventListener('click', async () => {
    if (stop) return;
    const mine = stop = new AbortController();
    const fail = () => {
      if (stop !== mine) return;
      reset();
      const a = document.createElement('a'); a.href = film.dataset.src; a.textContent = 'Open the file instead'; a.target = '_blank'; a.rel = 'noopener';
      say.append("The video didn't load. ", a);
    };
    label.textContent = 'Loading'; say.textContent = '';
    try {
      const r = await fetch(film.dataset.src, { signal: mine.signal });
      if (!r.ok) throw new Error(r.status);
      const all = +r.headers.get('content-length'), from = r.body && all ? r.body.getReader() : null, parts = [];
      for (let got = 0, part; from && !(part = await from.read()).done;) { // says how far it is, the game trailer is a big file
        parts.push(part.value); got += part.value.length;
        if (stop === mine) label.textContent = `Loading ${Math.min(99, Math.round(got / all * 100))}%`;
      }
      const file = from ? new Blob(parts, { type: 'video/mp4' }) : await r.blob();
      if (stop !== mine) return; // closed while it was loading
      const had = document.activeElement === start;
      video = document.createElement('video');
      video.controls = video.playsInline = video.muted = true;
      video.width = 1280; video.height = 720;
      video.poster = $('img', start).currentSrc;
      video.setAttribute('aria-label', $('.cap', film).textContent);
      video.addEventListener('volumechange', () => { sound.textContent = `Turn sound ${video.muted || !video.volume ? 'on' : 'off'}`; });
      video.addEventListener('error', () => { // a browser that can't play from memory gets the plain link
        if (stop !== mine) return;
        if (!video.src.startsWith('blob:')) return fail();
        URL.revokeObjectURL(video.src); video.src = film.dataset.src; video.play().catch(() => {});
      });
      video.src = URL.createObjectURL(file);
      start.after(video); start.hidden = true; row.hidden = false; sound.textContent = 'Turn sound on';
      if (had) video.focus({ preventScroll: true });
      if (!film.closest('[role=tabpanel][hidden]')) video.play().catch(() => {}); // a phone saving power may say no; the controls are there
    } catch (e) { fail(); }
  });
  sound.addEventListener('click', () => {
    const on = video.muted || !video.volume;
    video.muted = !on; if (on && !video.volume) video.volume = 1;
    if (on && (video.paused || video.ended)) video.play().catch(() => {});
  });
  film.closest('dialog').addEventListener('close', reset);
});

/* ---------- filter ---------- */
const grid = $('#grid'), cards = $$('li', grid);
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.dataset.f, n = f === 'all' ? cards.length : cards.filter(c => c.dataset.cat === f).length;
  const last = $('#filters [aria-pressed=true]'), from = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
  $$('#filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  slidePill(last, b);
  cards.forEach(c => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
  if (!still() && last !== b) cards.filter(c => !c.hidden).forEach(c => { // cards glide to their new places, new ones ease in
    const a = from.get(c), z = c.getBoundingClientRect();
    if (a) c.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }], { duration: 480, easing: EASE }); else easeIn(c);
  });
  $('#grid-say').textContent = `${n} projects shown`;
});

/* ---------- jump menu ---------- */
const jump = $('#jump'), jq = $('#jq'), options = $$('#jl [role=option]');
let ji = 0;
const listed = () => options.filter(o => !o.hidden);
function mark(i) {
  const s = listed();
  ji = s.length ? (i + s.length) % s.length : 0;
  options.forEach(o => o.setAttribute('aria-selected', o === s[ji]));
  if (s[ji]) { jq.setAttribute('aria-activedescendant', s[ji].id); s[ji].scrollIntoView({ block: 'nearest' }); } else jq.removeAttribute('aria-activedescendant');
}
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function sift() {
  const q = fold(jq.value.trim());
  options.forEach(o => { o.hidden = !fold(o.textContent).includes(q); });
  $$('#jl [role=group]').forEach(g => { g.hidden = !$('[role=option]:not([hidden])', g); });
  $('#jn').hidden = listed().length > 0;
  mark(0);
}
function openJump() {
  if (jump.open) return jump.close();
  $$('.case[open]').forEach(d => d.close());
  jq.value = ''; jump.returnValue = '';
  if (touch) $('#jl').setAttribute('autofocus', ''); // keeps the phone keyboard down until it's wanted
  jump.showModal(); sift(); $('#jl').scrollTop = 0;
}
$('#jb').addEventListener('click', openJump);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openJump(); } });
jq.addEventListener('input', sift);
jump.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); mark(ji + 1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); mark(ji - 1); }
  if (e.key === 'Enter' && !e.target.closest('[data-close]')) { e.preventDefault(); const o = listed()[ji]; if (o) o.click(); }
});
jump.addEventListener('click', e => {
  const o = e.target.closest('[role=option]');
  if (o && o.dataset.do) flipTheme();
  if (o || e.target === jump || e.target.closest('[data-close]')) jump.close(o && !o.dataset.do ? 'went' : '');
});
jump.addEventListener('close', () => { if (jump.returnValue !== 'went') $('#jb').focus({ preventScroll: true }); });

/* ---------- dark or light colours ---------- */
function paint() {
  const dark = root.dataset.theme !== 'light';
  $('#theme').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} colours`);
  $('[data-do=theme] span').textContent = dark ? 'Light colours' : 'Dark colours';
  $('meta[name=theme-color]').content = dark ? '#121319' : '#F4F1EB';
}
function flipTheme() {
  const flip = () => { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; store('colours', root.dataset.theme); paint(); };
  if (!document.startViewTransition || still() || $('dialog[open]')) return flip();
  const r = $('#theme').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(flip).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
$('#theme').addEventListener('click', flipTheme);

/* ---------- header: a background once you scroll, and a line under the part you are reading ---------- */
const navA = $$('.bar nav a'), parts = ['#top', '#work', '#tlf', '#gravity', '#velos', '#paaksoi', '#steady', '#thailand', '#rigsmith', '#more', '#how', '#about', '#contact'].map(s => $(s));
let tops = [], tick = 0;
function ride() {
  tick = 0;
  if (!tops.length) return; // not measured yet
  $('#bar').classList.toggle('on', scrollY > 12);
  const y = scrollY + innerHeight * .4;
  let i = tops.length - 1;
  while (i > 0 && tops[i] > y) i--;
  if (scrollY >= root.scrollHeight - innerHeight - 4 && scrollY > 4) i = tops.length - 1;
  const here = { tlf: 'work', gravity: 'work', velos: 'work', paaksoi: 'work', steady: 'work', rigsmith: 'work', more: 'work' }[parts[i].id] || parts[i].id;
  navA.forEach(a => { const on = a.hash === '#' + here; a.classList.toggle('here', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(ride); }, { passive: true });
new ResizeObserver(() => { tops = parts.map(s => s.getBoundingClientRect().top + scrollY); ride(); }).observe(document.body);

$('#copy').addEventListener('click', e => copyEmail(e.currentTarget));
paint();
follow();
/* opened at a section from outside: the page above changes height when the fonts arrive, so line it up once more, unless you have already moved */
if (location.hash && !$('.case[open]')) {
  let moved = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { moved = true; }, { once: true, passive: true }));
  document.fonts.ready.then(() => requestAnimationFrame(() => {
    const id = location.hash.slice(1), el = document.getElementById(TRIP.includes(id) ? 'thailand' : id === 'security' ? 'about' : id);
    if (el && !moved) el.scrollIntoView({ behavior: 'instant' });
  }));
}
}
