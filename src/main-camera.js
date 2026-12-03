import './camera.css';
import * as C from './content.js';

const { LAUNCH, GAME, LOCK, BRIEF, PRAISE, PINGS, REQUESTS, END, OPEN } = C;
const INTRO = { hint: 'اسحب لفوق عشان تشغلها', skip: 'تخطي', lens: 'GoB/ 24–70 · 1:2.8', ...(C.INTRO || {}) };

/* helpers */
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ar = (n) => Number(n).toLocaleString('ar-SA');
const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
let best = 0;
try { best = +localStorage.getItem('gb-cam-best') || 0; } catch (e) {}

/* fx */
let actx;
function click(strong) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const len = strong ? 0.09 : 0.035;
    const buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const src = actx.createBufferSource(); const g = actx.createGain();
    g.gain.value = strong ? 0.25 : 0.08; src.buffer = buf; src.connect(g).connect(actx.destination); src.start();
  } catch (e) {}
}
function flash() { const f = $('.flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function toast(msg, who, kind) {
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' ' + kind : '');
  el.innerHTML = (who ? `<b>${esc(who)}</b>` : '') + `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3100);
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
let lastPraise = '';
function praise(text) {
  let p = text || rnd(PRAISE); if (!text && p === lastPraise) p = rnd(PRAISE); lastPraise = p;
  const el = $('#praise');
  el.innerHTML = `<i class="wipe" aria-hidden="true"></i><span class="pt">${esc(p)}</span><span class="mono plus" dir="ltr">+1 · DONE ${G.done}</span>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(praise.t); praise.t = setTimeout(() => el.classList.remove('on'), 1150);
}
const nawaf = (key) => { if (G.pinged[key]) return; G.pinged[key] = true; toast(PINGS[key], 'نواف'); };

/* screens */
let screen = 'lock';
const view = () => $('#view');
function setHud(crumb, stat) { $('#crumb').textContent = crumb; $('#stat').textContent = stat || ''; }

function showLock() {
  screen = 'lock'; stopGame();
  view().innerHTML = `<div class="lock">
    <div class="row"><span class="mono dim">${esc(LOCK.time)}</span><span class="count mono" dir="ltr"><b id="cnt">0</b> NEW</span></div>
    <h1>${esc(LOCK.title)}</h1>
    <p class="sub">${esc(LOCK.sub)}</p>
    <div class="warn">${esc(LOCK.warn)}</div>
    <div class="notes">${LOCK.notes.map((n, i) => `<div class="note" style="animation-delay:${0.4 + i * 0.55}s"><b>${esc(n.who)}</b><span>${esc(n.msg)}</span></div>`).join('')}</div>
    <div class="lock-cta"><button type="button" class="btn-y pulse" data-act="brief">${esc(LOCK.cta)} ←</button></div>
  </div>`;
  setHud('LOCKED', '');
  let n = 0; clearInterval(showLock.t);
  showLock.t = setInterval(() => { const c = $('#cnt'); if (!c) return clearInterval(showLock.t); n = Math.min(47, n + 3); c.textContent = n; if (n >= 47) clearInterval(showLock.t); }, 60);
  $('.shutter').classList.add('pulse');
}

function showBrief() {
  screen = 'brief'; $('.shutter').classList.remove('pulse');
  view().innerHTML = `<div class="brief">
    <span class="mono y" dir="ltr">VOICE_MEMO_047.m4a</span>
    <div class="memo playing"><span class="play" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1 8 5 2.5 9z" fill="currentColor"/></svg></span>
      <div class="memo-body"><div class="row"><b>${esc(BRIEF.who)}</b><span class="mono dim" dir="ltr">${BRIEF.len}</span></div>
      <div class="wave" aria-hidden="true">${Array.from({ length: 34 }, (_, k) => `<i style="--h:${20 + ((k * 37) % 75)}%;--d:${(k % 7) * 0.08}s"></i>`).join('')}</div></div></div>
    <p class="tx" id="tx"></p>
    <div class="brief-go" id="go" hidden>
      <p class="dim">${esc(BRIEF.how)}</p>
      <button type="button" class="btn-y pulse" data-act="start">${esc(BRIEF.cta)} ←</button>
    </div>
  </div>`;
  setHud('VOICE_MEMO', '');
  const full = '«' + BRIEF.memo + '»'; let k = 0; const tx = $('#tx');
  clearInterval(showBrief.t);
  showBrief.t = setInterval(() => {
    if (!tx.isConnected) return clearInterval(showBrief.t);
    tx.textContent = full.slice(0, ++k);
    if (k >= full.length) { clearInterval(showBrief.t); $('.memo').classList.remove('playing'); $('#go').hidden = false; }
  }, 32);
}

/* game */
let G = null; let tick = null; let uid = 0;
function stopGame() { clearInterval(tick); tick = null; }

function startGame() {
  screen = 'game';
  G = { t0: performance.now(), queue: [], pool: shuffle(REQUESTS), done: 0, missed: 0, gap: GAME.firstGap, life: GAME.life, next: 0, open: null, pinged: {}, over: false };
  view().innerHTML = `<div class="game"><div class="inbox-head"><h2>الطلبات</h2><span class="mono dim" dir="ltr" id="qn"></span></div>
    <div class="inbox" id="inbox"></div><div class="task" id="task" hidden></div></div>`;
  spawn(); spawn();
  G.next = performance.now() + G.gap * 1000;
  setTimeout(() => G && !G.over && nawaf('start'), 700);
  stopGame(); tick = setInterval(loop, 100);
  renderInbox();
}

function shuffle(list) {
  const a = [...list].sort(() => Math.random() - 0.5);
  for (let i = 1; i < a.length; i++) {
    if (a[i].type !== a[i - 1].type) continue;
    const j = a.findIndex((x, k) => k > i && x.type !== a[i - 1].type);
    if (j > 0) [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function spawn() {
  const def = G.pool.shift();
  if (!def) return;
  const r = { id: ++uid, def, life: G.life, expire: performance.now() + G.life * 1000, isNew: true };
  if (def.type === 'slot') {
    r.t = rnd(def.slots);
    const others = def.slots.filter((s) => s !== r.t).sort(() => Math.random() - 0.5);
    r.busy = others.slice(0, 2);
  }
  if (def.type === 'focus') r.target = 15 + Math.floor(Math.random() * 70);
  G.queue.push(r);
  G.life = Math.max(GAME.minLife, G.life - GAME.lifeDrop);
}

function loop() {
  if (!G || G.over) return;
  const now = performance.now();
  const dt = now - (G.lastTick || now); G.lastTick = now;
  if (G.open && G.open.def.type === 'reel') {
    G.next += dt; G.t0 += dt; G.queue.forEach((r) => { r.expire += dt; });
    return;
  }
  const el = (now - G.t0) / 1000;
  if (G.pool.length && now >= G.next) {
    spawn(); G.gap = Math.max(GAME.minGap, G.gap * GAME.speedUp); G.next = now + G.gap * 1000; renderInbox();
    if (G.queue.length >= 3) nawaf('crowd');
  }
  let changed = false;
  for (const r of G.queue) {
    if (r === G.open) continue;
    const left = (r.expire - now) / 1000;
    const bar = document.getElementById('bar-' + r.id);
    if (bar) { bar.style.width = Math.max(0, (left / r.life) * 100) + '%'; bar.classList.toggle('low', left < 3.5); }
    if (left <= 0) { r.gone = true; changed = true; }
  }
  if (changed) {
    const gone = G.queue.filter((r) => r.gone);
    G.missed += gone.length; G.queue = G.queue.filter((r) => !r.gone);
    gone.forEach((r) => toast('زعلان 😤 · ' + r.def.client));
    nawaf('firstMiss'); renderInbox();
  }
  if (el > 45) nawaf('late');
  setHud('INBOX', `DONE ${G.done}/${REQUESTS.length} · ${mmss(el)}`);
  const allGone = !G.pool.length && !G.queue.length;
  if (allGone) endGame();
}

function renderInbox() {
  const box = $('#inbox'); if (!box) return;
  const now = performance.now();
  box.innerHTML = G.queue.map((r, i) => {
    const left = r === G.open ? 1 : Math.max(0, (r.expire - now) / 1000 / r.life);
    const txt = r.def.text.replace('{t}', r.t || '');
    return `<button type="button" class="req${r.isNew ? ' new' : ''}${i === 0 ? ' oldest' : ''}" data-act="req" data-id="${r.id}">
      <span class="req-top"><b>${esc(r.def.client)}</b><span class="svc-chip">${esc(r.def.service)}</span></span>
      <span class="req-txt">${esc(txt)}</span>
      <span class="bar"><i id="bar-${r.id}" style="width:${left * 100}%"></i></span></button>`;
  }).join('');
  G.queue.forEach((r) => { r.isNew = false; });
  $('#qn').textContent = `${G.queue.length} WAITING · ${G.pool.length} COMING`;
}

/* tasks */
function openReq(id) {
  const r = G.queue.find((x) => x.id === +id); if (!r || G.over) return;
  click();
  r.left = r.expire - performance.now(); G.open = r;
  const d = r.def; const txt = d.text.replace('{t}', r.t || '');
  let body = '';
  if (d.type === 'slot') {
    body = `<p class="q">اختر الموعد</p><div class="slots">${d.slots.map((s) => {
      const busy = r.busy.includes(s);
      return `<button type="button" class="slot${busy ? ' busy' : ''}" ${busy ? 'disabled' : `data-act="slot" data-v="${esc(s)}"`}>${esc(s)}${busy ? '<small>محجوز</small>' : ''}</button>`;
    }).join('')}</div>`;
  } else if (d.type === 'pick') {
    const opts = d.options.map((o) => (typeof o === 'string' ? { t: o } : o));
    const photos = opts.some((o) => o.img);
    body = `<p class="q">${esc(d.q)}</p><div class="opts${photos ? ' looks' : ''}">${opts.map((o, i) => photos
      ? `<button type="button" class="opt look" data-act="pick" data-v="${i}"><span class="look-t">${esc(o.t)}</span><span class="ph">${o.img ? `<img src="${esc(o.img)}" alt="${esc(o.t)}" onerror="this.remove()">` : ''}</span></button>`
      : `<button type="button" class="opt" data-act="pick" data-v="${i}">${esc(o.t)}</button>`).join('')}</div>`;
  } else if (d.type === 'focus') {
    const scene = `<rect width="320" height="180" fill="#0B0B0B"/><circle cx="160" cy="210" r="120" fill="#FFD600"/>
        <path d="M120 70h70v40a30 30 0 0 1-30 30h-10a30 30 0 0 1-30-30z" fill="#0B0B0B" stroke="#F4F4F4" stroke-width="2"/>
        <path d="M190 80h8a12 12 0 0 1 0 24h-8" stroke="#F4F4F4" stroke-width="5" fill="none"/>
        <path d="M145 30c-6 8 6 12 0 20M162 30c-6 8 6 12 0 20" stroke="#F4F4F4" stroke-width="3" fill="none"/>`;
    const photo = d.img ? `<img src="${esc(d.img)}" alt="" onerror="this.remove()">` : '';
    body = `<div class="lens"><div class="lens-media" id="lensimg" style="filter:blur(10px)"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene}</svg>${photo}</div>
        <span class="af-box" id="afbox" aria-hidden="true"></span></div>
      <label class="focus-row"><span class="mono dim" dir="ltr">FOCUS</span><input type="range" min="0" max="100" value="${r.target > 50 ? 0 : 100}" id="focus" aria-label="الفوكس"></label>
      <button type="button" class="btn-y shoot" data-act="shoot" disabled>صور 📸</button>`;
  }
  if (d.type === 'reel') {
    r.got = r.got || 0;
    const n = d.clips || 3;
    const video = d.video ? `<video src="${esc(d.video)}" poster="/video/reel-poster.jpg" autoplay muted loop playsinline onerror="this.remove()"></video>` : '';
    body = `<div class="reel">
      <div class="reel-view cut0" id="rv">
        <div class="reel-bars">${Array.from({ length: n }, (_, k) => `<span><i id="rb${k}" style="width:${k < r.got ? 100 : 0}%"></i></span>`).join('')}</div>
        <div class="reel-scene"><svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect class="rs-bg" width="90" height="160"/><rect class="rs-slash" x="52" y="-10" width="12" height="190" transform="skewX(-23)"/>
          <g class="walker"><circle cx="45" cy="52" r="7"/><path d="M38 61h14l-2 34h-10z"/><path d="M40 95h4l-2 34h-4zM46 95h4l2 34h-4z" class="legs"/></g>
          <rect class="rs-floor" y="132" width="90" height="28"/></svg>${video}</div>
        <span class="reel-rec mono" dir="ltr"><i class="dot"></i>REC</span>
        <span class="now" aria-live="assertive">الحين!</span>
        <span class="reel-cap" id="rcap"></span>
        <div class="reel-ui" id="rui"><span class="likes mono" dir="ltr">❤️ <b id="lk">0</b></span><div class="cmts" id="cm"></div></div>
      </div>
      <div class="reel-side"><p class="q" id="rq">${esc(d.q)}</p>
        <button type="button" class="recbtn" id="recbtn" aria-label="اضغط REC"><i></i></button>
        <p class="dim small center" id="rh">${esc(d.hint)} · <span class="mono" dir="ltr" id="rgot">${r.got}/${n}</span></p></div>
    </div>`;
  }
  if (d.type === 'palette') {
    r.chosen = [];
    body = `<p class="q">${esc(d.q)} <span class="mono y" id="pn">0/${d.need}</span></p>
      <div class="swatches">${d.colors.map((c, i) => `<button type="button" class="sw" data-act="swatch" data-i="${i}" aria-label="${esc(c.n)}"><i style="background:${esc(c.hex)}"></i><span>${esc(c.n)}</span></button>`).join('')}</div>
      <div class="brand-card" id="bc"><span class="bc-name" id="bcn">${esc(d.brand)}</span><span class="bc-strip">${Array.from({ length: d.need }, (_, k) => `<i id="bs${k}"></i>`).join('')}</span></div>`;
  }
  if (d.type === 'swipe') {
    r.i = 0;
    body = `<p class="q">${esc(d.q)}</p><div class="idea-card" id="idea">${esc(d.ideas[0].t)}</div>
      <div class="swipe-btns"><button type="button" class="btn-g" data-act="swipe" data-v="0">✕︎ متوقعة</button><button type="button" class="btn-y" data-act="swipe" data-v="1">✓︎ هذي!</button></div>
      <p class="dim small center" id="idx">فكرة ١ من ${ar(d.ideas.length)}</p>`;
  }
  const t = $('#task');
  t.innerHTML = `<div class="task-head"><button type="button" class="link" data-act="close">→ الطلبات</button><span class="svc-chip">${esc(d.service)}</span></div>
    <div class="task-req"><b>${esc(d.client)}</b><span>${esc(txt)}</span></div><div class="task-body">${body}</div>`;
  t.hidden = false;
  if (d.type === 'focus') bindFocus(r);
  if (d.type === 'reel') bindReel(r);
}

function closeTask(r) {
  if (r && r.cleanup) r.cleanup();
  if (r && G.queue.includes(r)) r.expire = performance.now() + r.left;
  G.open = null; $('#task').hidden = true; $('#task').innerHTML = '';
  renderInbox();
}

function complete(r) {
  if (r.cleanup) r.cleanup();
  G.queue = G.queue.filter((x) => x !== r); G.done++;
  G.open = null; $('#task').hidden = true; $('#task').innerHTML = '';
  click(true); flash(); praise(r.def.praise);
  if (G.done === 1) setTimeout(() => nawaf('firstDone'), 1300);
  renderInbox();
}

function wrong(msg) { click(); shake($('#task')); toast(msg); }

function bindFocus(r) {
  const s = $('#focus'); const img = $('#lensimg'); const btn = $('.shoot'); const af = $('#afbox');
  const upd = () => {
    const dist = Math.abs(+s.value - r.target);
    img.style.filter = `blur(${Math.min(12, dist / 5).toFixed(1)}px)`;
    const sharp = dist <= 6; btn.disabled = !sharp; af.classList.toggle('ok', sharp);
  };
  s.addEventListener('input', upd); upd();
}

function bindReel(r) {
  const d = r.def; const n = d.clips || 3;
  const rv = $('#rv'); const b = $('#recbtn');
  const timers = []; let win = false; let winT = null; let lastPress = 0; let playing = false;
  const later = (fn, ms) => { const t = setTimeout(() => { if (G && G.open === r) fn(); }, ms); timers.push(t); return t; };
  const intervals = [];
  r.cleanup = () => { timers.forEach(clearTimeout); intervals.forEach(clearInterval); r.cleanup = null; };
  const schedule = () => later(openWin, 1100 + Math.random() * 1300);
  const openWin = () => { win = true; rv.classList.add('hot'); click(); winT = later(missWin, (d.window || 1.8) * 1000); };
  const missWin = () => { win = false; rv.classList.remove('hot'); toast(d.missed, 'نواف'); schedule(); };
  const press = (e) => {
    if (e && e.cancelable && e.type !== 'click') e.preventDefault();
    const now = performance.now(); if (now - lastPress < 300 || playing) return; lastPress = now;
    b.classList.add('on'); later(() => b.classList.remove('on'), 160);
    if (!win) { click(); toast(d.early); shake(b); return; }
    clearTimeout(winT); win = false; rv.classList.remove('hot');
    click(true); flash();
    const bar = $('#rb' + r.got); if (bar) bar.style.width = '100%';
    r.got++; $('#rgot').textContent = `${r.got}/${n}`;
    if (r.got >= n) play(); else schedule();
  };
  const play = () => {
    playing = true; b.disabled = true;
    $('#rq').textContent = 'الريل جاهز 🎬'; $('#rh').textContent = 'شوف وش صار…';
    rv.classList.add('playing');
        const v = rv.querySelector('video'); if (v) { v.currentTime = 0; v.play(); }
    let cut = 0; const cap = $('#rcap');
    const showCut = () => { rv.classList.remove('cut0', 'cut1', 'cut2'); rv.classList.add('cut' + (cut % 3)); cap.innerHTML = `<span>${esc(d.captions[cut % d.captions.length])}</span>`; cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop'); cut++; };
    showCut(); intervals.push(setInterval(showCut, 750));
    const lk = $('#lk'); const t0 = performance.now(); const dur = 2600;
    intervals.push(setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / dur); const v = Math.round(d.likes * (1 - Math.pow(1 - k, 3)));
      lk.textContent = v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(v);
    }, 40));
    const cm = $('#cm');
    d.comments.forEach((c, i) => later(() => {
      const el = document.createElement('span'); el.textContent = c; cm.appendChild(el);
      if (cm.children.length > 3) cm.firstChild.remove();
    }, 300 + i * 520));
    later(() => complete(r), 3600);
  };
  ['pointerdown', 'mousedown', 'click'].forEach((t) => b.addEventListener(t, press));
  b.addEventListener('touchstart', (e) => { press(e); }, { passive: false });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(e); } });
  if (r.got >= n) play(); else schedule();
}

function swatch(r, i, b) {
  const d = r.def; const c = d.colors[i];
  if (r.chosen.includes(i) || r.chosen.length >= d.need) return;
  if (!c.good) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); return wrong(d.wrong); }
  click(); r.chosen.push(i); b.classList.add('on');
  const k = r.chosen.length - 1;
  $('#bs' + k).style.background = c.hex; $('#pn').textContent = `${r.chosen.length}/${d.need}`;
  if (k === 0) { $('#bc').style.background = c.hex; }
  if (k === 1) { $('#bcn').style.color = c.hex; }
  if (r.chosen.length >= d.need) {
    const bc = $('#bc'); bc.classList.add('done');
    setTimeout(() => G && G.open === r && complete(r), 1300);
  }
}

function swipe(r, yes) {
  const d = r.def; const idea = d.ideas[r.i];
  if (yes !== idea.good) return wrong(yes ? d.wrongYes : d.wrongNo);
  click();
  if (idea.good) return complete(r);
  r.i++;
  const el = $('#idea'); el.classList.remove('next'); void el.offsetWidth; el.classList.add('next');
  el.textContent = d.ideas[r.i].t; $('#idx').textContent = `فكرة ${ar(r.i + 1)} من ${ar(d.ideas.length)}`;
}

/* end */
function endGame() {
  if (G.over) return;
  G.over = true; stopGame();
  if (G.open && G.open.cleanup) G.open.cleanup();
  G.time = (performance.now() - G.t0) / 1000;
  if (G.done > best) { best = G.done; try { localStorage.setItem('gb-cam-best', best); } catch (e) {} }
  $('#task').hidden = true;
  const g = $('.game'); g.classList.add('frozen');
  const ov = document.createElement('div'); ov.className = 'freeze';
  const perfect = G.done === REQUESTS.length;
  ov.innerHTML = `<span class="stop">${esc(perfect ? END.winStop : END.stop)}</span><h2>${esc(perfect ? END.perfectTitle : END.title)}</h2><p>${esc(perfect ? END.perfectSub : END.sub)}</p>
    <button type="button" class="btn-y pulse" data-act="open104">${esc(END.cta)} ←</button>`;
  g.appendChild(ov);
  click(true); flash();
  setHud('SD/104_LAUNCH', `DONE ${G.done} · ${mmss(G.time)}`);
}

function showOpen() {
  screen = 'open';
  const n = G ? G.done : 0; const t = G ? mmss(G.time) : '0:00';
  view().innerHTML = `<div class="open">
    <div class="big-slash" aria-hidden="true"></div>
    <span class="mono y tag" dir="ltr">${OPEN.tag}</span>
    <h2 class="slogan" dir="ltr">${OPEN.slogan.map(esc).join('<br>')}</h2>
    <div class="score"><b class="num">${ar(n)}</b><span>${esc(OPEN.result.replace('{total}', ar(REQUESTS.length)))} <b>${t}</b><br><span class="dim small">${esc(OPEN.best)} ${ar(best)}</span></span></div>
    <p>${esc(OPEN.body)}</p>
    <div class="svc">${OPEN.services.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
    <div class="promo"><span>${esc(OPEN.opens)} <b>${esc(LAUNCH.date)}</b></span><span>${esc(OPEN.promoLabel)} <b class="mono">${esc(LAUNCH.promo)}</b></span></div>
    <div class="row end">
      <a class="btn-y" href="${esc(LAUNCH.siteUrl)}" target="_blank" rel="noopener">${esc(OPEN.cta)} ←</a>
      <button type="button" class="btn-g" data-act="share">${esc(OPEN.share)}</button>
      <button type="button" class="link" data-act="again">${esc(OPEN.again)}</button>
    </div>
  </div>`;
  setHud('SD/104_LAUNCH', 'UNLOCKED');
}

async function share() {
  const url = location.href.split('#')[0];
  const text = OPEN.shareText.replace('{n}', ar(G ? G.done : 0));
  try {
    if (navigator.share) { await navigator.share({ title: 'كاميرا ضايعة', text, url }); return; }
    await navigator.clipboard.writeText(text + ' ' + url); toast('نسخت الرابط. أرسله.', null, 'ok');
  } catch (e) {}
}

/* input */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act; const r = G && G.open;
  if (a === 'brief') { click(); return showBrief(); }
  if (a === 'start') { click(true); flash(); return startGame(); }
  if (a === 'req') return openReq(b.dataset.id);
  if (a === 'close') { click(); return closeTask(r); }
  if (a === 'slot' && r) return b.dataset.v === r.t ? complete(r) : wrong('هذا مو الموعد اللي طلبه.');
  if (a === 'pick' && r) return +b.dataset.v === r.def.answer ? complete(r) : wrong(r.def.wrong);
  if (a === 'shoot' && r) return complete(r);
  if (a === 'swipe' && r) return swipe(r, b.dataset.v === '1');
  if (a === 'swatch' && r) return swatch(r, +b.dataset.i, b);
  if (a === 'open104') { click(true); flash(); return showOpen(); }
  if (a === 'share') return share();
  if (a === 'again') { click(); return showBrief(); }
  if (a === 'menu') { click(); if (screen === 'game' && r) closeTask(r); return; }
  if (a === 'ok') {
    click();
    if (screen === 'lock') return showBrief();
    if (screen === 'game' && !G.over && !r && G.queue[0]) return openReq(G.queue[0].id);
    return;
  }
  if (a === 'power') { click(); return showLock(); }
  if (a === 'shutter') {
    click(true); flash();
    if (screen === 'lock') return showBrief();
    if (r && r.def.type === 'focus' && !$('.shoot').disabled) complete(r);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && G && G.open) closeTask(G.open);
});

/* intro */
function introWanted() {
  if (/[?&]intro\b/.test(location.search)) return true;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

// مشهد البداية على الكمبيوتر: عرض الكاميرا بالبكسل
const INTRO_WIDTH = 460;

function runIntro() {
  const app = $('#app');
  showLock();
  app.style.visibility = 'hidden';
  const real = $('.cam');
  const r0 = real.getBoundingClientRect();
  const W = real.offsetWidth; const H = real.offsetHeight; const k0 = r0.width / W;
  const R = parseFloat(getComputedStyle(real).borderTopLeftRadius) || 40;
  const D = Math.round(Math.min(W, H) * 0.3);
  const u = Math.min(W, H) / 600;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const scr = $('.screen').getBoundingClientRect();
  const ctl = $('.controls').getBoundingClientRect();
  const lx = (x) => W / 2 - (x - r0.left) / k0;
  const ly = (y) => (y - r0.top) / k0 - H / 2;

  const ov = document.createElement('div');
  ov.className = 'intro';
  ov.innerHTML = `
    <div class="bg-slash a" aria-hidden="true"></div><div class="bg-slash b" aria-hidden="true"></div>
    <div class="i-zoomer"><div class="i-fit"><div class="i-shadow"></div><div class="i-cam"></div></div></div>
    <div class="i-top" dir="ltr"><span class="lat">GoB<i aria-hidden="true"></i></span><button type="button" class="i-skip">${esc(INTRO.skip)}</button></div>
    <button type="button" class="i-hint"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFD600" stroke-width="2.5" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg><span>${esc(INTRO.hint)}</span></button>`;
  document.body.appendChild(ov);
  const zoomer = ov.querySelector('.i-zoomer'); const fitEl = ov.querySelector('.i-fit');
  const cam = ov.querySelector('.i-cam'); const shadow = ov.querySelector('.i-shadow');
  const hint = ov.querySelector('.i-hint'); const top = ov.querySelector('.i-top');

  const face = (cls, w, h, tf, html, style) => {
    const d = document.createElement('div');
    d.className = 'i-f ' + cls;
    d.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px;margin-top:${-h / 2}px;transform:${tf};${style || ''}`;
    if (html) d.innerHTML = html;
    cam.appendChild(d); return d;
  };
  const box = (cls, x, y, z, w, h, d) => {
    face(cls + ' i-front', w, h, `translate3d(${x}px,${y}px,${z + d / 2}px)`);
    face(cls + ' i-back', w, h, `translate3d(${x}px,${y}px,${z - d / 2}px) rotateY(180deg)`);
    face(cls + ' i-side', d, h, `translate3d(${x + w / 2}px,${y}px,${z}px) rotateY(90deg)`);
    face(cls + ' i-side', d, h, `translate3d(${x - w / 2}px,${y}px,${z}px) rotateY(-90deg)`);
    face(cls + ' i-topf', w, d, `translate3d(${x}px,${y - h / 2}px,${z}px) rotateX(90deg)`);
    face(cls + ' i-bottom', w, d, `translate3d(${x}px,${y + h / 2}px,${z}px) rotateX(-90deg)`);
  };
  const tubeZ = (cls, x, y, z0, z1, r, n, capCls, capHtml) => {
    const w = 2 * r * Math.tan(Math.PI / n) + 2;
    for (let i = 0; i < n; i++) face('i-seg ' + cls, w, z1 - z0, `translate3d(${x}px,${y}px,${(z0 + z1) / 2}px) rotateZ(${(360 / n) * i}deg) translateY(${-r}px) rotateX(90deg)`);
    if (capCls) face('i-cap ' + capCls, 2 * r, 2 * r, `translate3d(${x}px,${y}px,${z1}px)`, capHtml);
  };
  const tubeY = (cls, x, z, y0, y1, r, n, capCls) => {
    const w = 2 * r * Math.tan(Math.PI / n) + 2;
    for (let i = 0; i < n; i++) face('i-seg ' + cls, w, y1 - y0, `translate3d(${x}px,${(y0 + y1) / 2}px,${z}px) rotateY(${(360 / n) * i}deg) translateZ(${r}px)`);
    face('i-cap ' + capCls, 2 * r, 2 * r, `translate3d(${x}px,${y0}px,${z}px) rotateX(90deg)`);
  };
  const k = (n) => Math.max(8, Math.round(n * (small ? 0.6 : 1)));

  // body
  face('i-shell i-front', W, H, `translate3d(0,0,${D / 2}px)`, '', `border-radius:${R}px`);
  const back = face('i-shell i-back', W, H, `translate3d(0,0,${-D / 2}px) rotateY(180deg)`, '', `border-radius:${R}px;overflow:hidden;background:none`);
  const copy = real.cloneNode(true);
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  copy.querySelectorAll('button').forEach((el) => { el.tabIndex = -1; });
  const cnt = copy.querySelector('.count b'); if (cnt) cnt.textContent = '47';
  copy.style.cssText = 'width:100%;height:100%;box-shadow:none;pointer-events:none;transform:none';
  back.appendChild(copy);
  face('i-shell i-topf', W - 2 * R, D, `translate3d(0,${-H / 2}px,0) rotateX(90deg)`);
  face('i-shell i-bottom', W - 2 * R, D, `translate3d(0,${H / 2}px,0) rotateX(-90deg)`);
  face('i-shell i-side', D, H - 2 * R, `translate3d(${W / 2}px,0,0) rotateY(90deg)`);
  face('i-shell i-side', D, H - 2 * R, `translate3d(${-W / 2}px,0,0) rotateY(-90deg)`);
  const cn = small ? 4 : 6; const sw = 2 * R * Math.tan(Math.PI / (4 * cn)) + 2;
  [[1, -1, 0], [-1, -1, -90], [1, 1, 90], [-1, 1, 180]].forEach(([sx, sy, a0]) => {
    for (let i = 0; i < cn; i++) face('i-seg i-corner', sw, D, `translate3d(${sx * (W / 2 - R)}px,${sy * (H / 2 - R)}px,0) rotateZ(${a0 + (90 / cn) * (i + 0.5)}deg) translateY(${-R}px) rotateX(90deg)`);
  });

  // grip behind the real buttons, shutter on top
  const column = ctl.height > ctl.width;
  const gx = column ? lx(ctl.left + ctl.width / 2) : 0;
  const gy = column ? 10 * u : ly(ctl.top + ctl.height / 2);
  const gw = column ? ctl.width / k0 + 20 * u : W - 2 * R;
  const gh = column ? H - 2 * R : ctl.height / k0 + 16 * u;
  const gd = D * 0.6; const gz = D / 2 + gd / 2 - D * 0.2;
  box('i-grip', gx, gy, gz, gw, gh, gd);
  const side = column ? Math.sign(gx) || 1 : 1;
  const sx = column ? gx : W * 0.3;
  tubeY('i-dial', sx, gz, -H / 2 - 45 * u, -H / 2, 46 * u, k(16), 'i-dialtop');
  tubeY('i-metal', sx, gz, -H / 2 - 65 * u, -H / 2 - 45 * u, 26 * u, k(12), 'i-btntop');
  tubeY('i-dial', sx - side * 170 * u, D * 0.2, -H / 2 - 30 * u, -H / 2, 50 * u, k(16), 'i-dialtop');
  face('', 1, 1, `translate3d(0,${-H / 2}px,0) rotateX(90deg)`, `<div class="i-shoe" style="transform:translate(-50%,-50%) scale(${u})"></div>`, 'overflow:visible');
  face('', 1, 1, `translate3d(${-side * (W / 2 - 160 * u)}px,${-H / 2 + 60 * u}px,${D / 2 + 1}px)`, `<div class="i-frontlogo" dir="ltr" style="transform:scale(${u})">GoB<i></i></div>`, 'overflow:visible');

  // lens right behind the real screen
  const LX = lx(scr.left + scr.width / 2); const LY = ly(scr.top + scr.height / 2);
  const rr = Math.min(scr.width, scr.height) / k0 * 0.4; const f = rr / 198; const Z0 = D / 2;
  const z = f;
  tubeZ('i-l', LX, LY, Z0, Z0 + 44 * z, 175 * f, k(30));
  tubeZ('i-rib', LX, LY, Z0 + 44 * z, Z0 + 220 * z, 188 * f, k(32));
  tubeZ('i-l', LX, LY, Z0 + 220 * z, Z0 + 318 * z, 193 * f, k(32));
  tubeZ('i-yel', LX, LY, Z0 + 318 * z, Z0 + 332 * z, 196 * f, k(32));
  tubeZ('i-l', LX, LY, Z0 + 332 * z, Z0 + 378 * z, 198 * f, k(32), 'i-glass', `<span class="i-lensprint" style="font-size:${Math.max(9, 20 * f)}px">${esc(INTRO.lens)}</span>`);
  shadow.style.cssText = `left:${-W * 0.78}px;top:${-H * 0.93}px;width:${W * 1.55}px;height:${H * 1.87}px`;

  let p = 0; let dragging = false; let y0 = 0; let moved = 0; let state = 'idle';
  const layout = () => { const s = Math.min(matchMedia(PORTRAIT).matches ? Infinity : INTRO_WIDTH / W, innerWidth * 0.46 / W, innerHeight * 0.34 / H); fitEl.style.transform = `scale3d(${s},${s},${s})`; };
  const pose = (t) => {
    const e = 1 - t; const s = t * t * (3 - 2 * t);
    cam.style.transform = `translate3d(0,${-(H > W ? 0.12 : 0.3) * H * e}px,${160 * u * Math.sin(Math.PI * t)}px) rotateX(${-46 * (1 - s)}deg) rotateY(${180 * s}deg)`;
    shadow.style.opacity = String(0.95 * e + 0.1);
    shadow.style.transform = `translateZ(${-420 * u}px) scale(${1 - 0.3 * t})`;
  };
  const ease = (on) => { cam.classList.toggle('ease', on); shadow.classList.toggle('ease', on); };

  const finish = () => {
    if (state === 'done') return;
    state = 'done';
    try { localStorage.setItem('gb-cam-intro', '1'); } catch (e) {}
    app.style.visibility = '';
    ov.classList.add('gone');
    setTimeout(() => ov.remove(), 450);
  };
  const center = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const land = () => {
    // settle the 3D body exactly on top of the real camera, then hand over
    const b = back.getBoundingClientRect();
    const [bx, by] = center(b); const [tx, ty] = center(r0);
    const cx = innerWidth / 2; const cy = innerHeight / 2;
    let s = r0.width / b.width;
    zoomer.style.transformOrigin = `${bx - cx}px ${by - cy}px`;
    void zoomer.offsetWidth;
    zoomer.classList.add('go');
    zoomer.style.transform = `translate(${tx - bx}px, ${ty - by}px) scale(${s})`;
    ov.classList.add('landing'); top.classList.add('hide');
    setTimeout(() => {
      const b2 = back.getBoundingClientRect();
      const [x2, y2] = center(b2);
      s *= r0.width / b2.width;
      zoomer.style.transition = 'transform .2s ease-out';
      zoomer.style.transform = `translate(${tx - bx + (tx - x2)}px, ${ty - by + (ty - y2)}px) scale(${s})`;
      setTimeout(() => { click(true); finish(); }, 230);
    }, 1050);
  };
  const openUp = () => {
    if (state !== 'idle') return;
    state = 'opening'; ease(true); p = 1; pose(1);
    hint.classList.add('hide');
    setTimeout(land, 1050);
  };

  ov.addEventListener('pointerdown', (e) => {
    if (state !== 'idle' || e.target.closest('.i-skip, .i-hint')) return;
    dragging = true; y0 = e.clientY; moved = 0; ease(false); ov.classList.add('dragging');
    try { ov.setPointerCapture(e.pointerId); } catch (err) {}
  });
  ov.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    moved = Math.max(moved, Math.abs(y0 - e.clientY));
    p = Math.max(0, Math.min(1, (y0 - e.clientY) / (innerHeight * 0.32)));
    pose(p);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false; ov.classList.remove('dragging');
    if (moved < 8 || p > 0.3) return openUp();
    ease(true); p = 0; pose(0);
  };
  ov.addEventListener('pointerup', release);
  ov.addEventListener('pointercancel', release);
  ov.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  hint.addEventListener('click', (e) => { e.stopPropagation(); openUp(); });
  ov.querySelector('.i-skip').addEventListener('click', (e) => { e.stopPropagation(); finish(); });
  layout(); pose(0);
}

/* shell */
$('#app').innerHTML = `
<div class="stage">
  <div class="bg-slash a" aria-hidden="true"></div><div class="bg-slash b" aria-hidden="true"></div>
  <div class="cam">
    <div class="cam-top" dir="ltr">
      <span class="brand lat">GoB<i class="sl" aria-hidden="true"></i></span>
      <span class="mono dim model">CREATIVE AGENCY · CAM-01</span>
      <button type="button" class="shutter" data-act="shutter" aria-label="زر التصوير"></button>
      <span class="mono rec"><i></i>REC</span>
    </div>
    <div class="cam-main">
      <div class="screen">
        <div class="hud mono" dir="ltr"><span>BATT 12% · CARD 98%</span><span id="crumb"></span><span id="stat" class="y"></span></div>
        <div id="view" class="view"></div>
        <div class="corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <div class="grain" aria-hidden="true"></div>
        <div id="praise" class="praise" aria-live="assertive"></div>
        <div class="flash" aria-hidden="true"></div>
        <div id="toasts" aria-live="polite"></div>
      </div>
      <div class="controls" dir="ltr">
        <div class="dial mono" aria-hidden="true">M A S P</div>
        <button type="button" class="hw mono" data-act="menu">MENU</button>
        <div class="dpad">
          <button type="button" data-act="ok" aria-label="افتح أقدم طلب"><svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M7.5 1 2 5l5.5 4z" fill="currentColor"/></svg></button>
          <button type="button" class="okb mono" data-act="ok">OK</button>
          <button type="button" data-act="ok" aria-label="افتح أقدم طلب"><svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1 8 5 2.5 9z" fill="currentColor"/></svg></button>
        </div>
        <button type="button" class="hw y-bg mono" data-act="power">POWER</button>
      </div>
    </div>
  </div>
</div>`;
const PORTRAIT = '(max-aspect-ratio: 4/5)';
function fitCam() {
  const c = $('.cam');
  if (matchMedia(PORTRAIT).matches) { c.style.removeProperty('--cam-scale'); return; }
  c.style.setProperty('--cam-scale', Math.min(1, (innerWidth - 48) / 960, (innerHeight - 48) / 600));
}
function whenStyled(cb, t0 = performance.now()) {
  const c = $('.cam');
  const ready = c && getComputedStyle(c).position === 'relative';
  if (ready || performance.now() - t0 > 4000) return requestAnimationFrame(() => requestAnimationFrame(cb));
  requestAnimationFrame(() => whenStyled(cb, t0));
}
function boot() {
  fitCam();
  if (introWanted()) runIntro();
  else { $('#app').style.visibility = ''; showLock(); }
}
$('#app').style.visibility = 'hidden';
addEventListener('resize', fitCam);
if (document.readyState === 'complete') whenStyled(boot);
else addEventListener('load', () => whenStyled(boot), { once: true });