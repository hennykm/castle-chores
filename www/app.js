{
const A = window.Art, HS = A.HOUSES;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = n => Math.round((+n || 0) * 100) / 100;
const money = n => { const v = r2(n); return Number.isInteger(v) ? String(v) : v.toFixed(2); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- dates (local) ----------
const pad = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ds(d); };
const today = () => ds(new Date());
const weekOf = s => { const d = parse(s); d.setDate(d.getDate() - d.getDay()); return ds(d); };
const W = () => weekOf(today());
const dow = () => new Date().getDay();
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const nice = s => { const d = parse(s); return `${MON[d.getMonth()]} ${d.getDate()}`; };
const ageOf = b => { if (!b) return 99; const d = parse(b), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--; return a; };
const dueDate = t => addDays(t.week, t.due);

// ---------- state ----------
const COLLS = ['members', 'chores', 'plans', 'tasks', 'ledger', 'goals', 'requests', 'reviews', 'settings'];
const S = { db: null, d: {}, fresh: {}, ready: false, me: null, view: 'title', ui: { tab: 'review', shop: 'pets' }, modal: null, err: '', gen: new Set() };
COLLS.forEach(c => S.d[c] = {});
const me = () => S.d.members[S.me];
const isParent = m => m?.role === 'parent';
const kids = () => Object.values(S.d.members).filter(m => m.role === 'kid').sort((a, b) => (a.birthday || '').localeCompare(b.birthday || ''));
const members = () => Object.values(S.d.members).sort((a, b) => (a.role === b.role ? 0 : a.role === 'parent' ? 1 : -1) || (a.birthday || '').localeCompare(b.birthday || ''));
const chores = kind => Object.values(S.d.chores).filter(c => !kind || c.kind === kind).sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.title.localeCompare(b.title));
const DEF = { extraBonus: 2, extraCap: 2, goalInterest: 2, prices: {} };
const settings = () => ({ ...DEF, ...(S.d.settings.main || {}) });
const price = (id, base) => { const p = settings().prices?.[id]; return p == null || p === '' ? base : +p; };
const inSeason = c => { const m = c.season || 'auto'; if (m === 'on') return true; if (m === 'off') return false; return !c.months?.length || c.months.includes(new Date().getMonth() + 1); };
const BADGES = { first: 'First chore done', prefect: 'Prefect: 7-day streak', explorer: 'Explorer: cleaned 5 rooms', petowner: 'Pet keeper', saver: 'Saver: made a goal', generous: 'Generous heart' };

// ---------- db ----------
const queues = {};
function serial(key, fn) { const p = (queues[key] || Promise.resolve()).then(fn, fn); queues[key] = p.catch(() => { }); return p; }
function fail(e) { console.warn(e); toast(e?.code === 'permission-denied' ? 'This device is not connected to your castle. A professor can reconnect it in Settings.' : e?.code === 'invalid_argument' ? "This device can't save changes. Is it signed in to the family's Claude account?" : e?.code === 'quota_exceeded' ? 'The castle vaults are full: delete old items.' : 'Could not save. Please try again.'); }
const put = (c, id, data) => serial(c + '/' + id, () => S.db.collection(c).doc(id).set(data)).catch(fail);
const upd = (c, id, data) => serial(c + '/' + id, () => S.db.collection(c).doc(id).update(data)).catch(fail);
const del = (c, id) => serial(c + '/' + id, () => S.db.collection(c).doc(id).delete()).catch(fail);
const ledger = (mid, vault, amt, note, goalId) => put('ledger', uid(), { mid, vault, amt: r2(amt), note, goalId: goalId || null, at: today(), ts: Date.now(), by: S.me });
const addPoints = (mid, n) => { const m = S.d.members[mid]; if (m) return upd('members', mid, { points: Math.max(0, (m.points || 0) + n) }); };
function saveSettings(patch) { return put('settings', 'main', { ...settings(), ...patch }); }

const FB = !!window.FIREBASE_CONFIG;
async function connectFirebase() {
  if (String(window.FIREBASE_CONFIG.apiKey || '').includes('PASTE')) throw new Error('nocfg');
  firebase.initializeApp(window.FIREBASE_CONFIG);
  const auth = firebase.auth();
  const user = await new Promise(r => { const off = auth.onAuthStateChanged(x => { off(); r(x); }); });
  if (!user) { S.needConnect = true; render(); await new Promise(r => S.onConnected = r); }
  return firebase.firestore();
}
async function boot(saved) {
  if (saved?.me) { S.me = saved.me; S.view = saved.view || 'room'; }
  render();
  let fdb = null;
  if (FB) { try { fdb = await connectFirebase(); } catch (e) { S.err = e.message === 'nocfg' ? 'This app is not linked to your family database yet. Paste your Firebase settings into www/firebase-config.js (see the setup guide).' : 'Could not reach the castle. Check the internet connection and reopen the app.'; render(); return; } }
  const timer = setTimeout(() => { if (!S.ready) { S.err = 'The castle is hard to reach right now. Check the internet connection; it will keep trying.'; render(); } }, 10000);
  let db = null;
  try { db = fdb || await window.claude?.use?.('db'); } catch (e) { }
  if (!db) { clearTimeout(timer); S.err = FB ? 'Could not open the family database.' : 'Open this page while signed in to Claude so it can reach the castle.'; render(); return; }
  S.db = db;
  const cutoff = addDays(W(), -63);
  for (const c of COLLS) {
    let q = db.collection(c); if (c === 'tasks') q = q.where('week', '>=', cutoff);
    q.onSnapshot(snap => {
      const o = {}; snap.docs.forEach(x => o[x.id] = { id: x.id, ...x.data() }); S.d[c] = o;
      if (!snap.metadata.fromCache) S.fresh[c] = true;
      if (!S.ready && COLLS.every(k => S.fresh[k])) { S.ready = true; clearTimeout(timer); S.err = ''; }
      changed();
    }, e => { clearTimeout(timer); S.err = 'Lost touch with the castle (' + e.code + '). Reload the page to try again.'; render(); });
  }
}
let raf = 0;
function changed() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (S.ready) maybeGenerate(); render(); }); }

// ---------- weekly task generation ----------
function mk(mid, c, kind, due, w) {
  const pts = kind === 'chore' ? 5 : kind === 'bedroom' ? 15 : kind === 'room' ? 20 : (c.points || (kind === 'extra' ? 25 : 10));
  return { week: w, memberId: mid, choreId: c.id, kind, title: c.title, steps: [...(c.subtasks || [])], checks: [], due, done: false, points: pts, paid: kind === 'extra' || (kind === 'bonus' && !!c.paid), createdAt: Date.now() };
}
function genTask(id, data) { if (S.d.tasks[id] || S.gen.has(id)) return; S.gen.add(id); put('tasks', id, data); }
function maybeGenerate() {
  const w = W(), bed = chores('bedroom')[0];
  for (const m of kids()) {
    if (bed) genTask(`${w}_${m.id}_bedroom`, mk(m.id, bed, 'bedroom', 6, w));
    for (const p of Object.values(S.d.plans)) {
      if (p.memberId !== m.id) continue;
      const c = S.d.chores[p.choreId]; if (!c || !inSeason(c)) continue;
      for (const d of p.days || []) { if (p.editWeek === w && d < p.editDay) continue; genTask(`${w}_${m.id}_${c.id}_${d}`, { ...mk(m.id, c, 'chore', d, w), planId: p.id }); }
    }
  }
}

// ---------- queries ----------
const myTasks = mid => { const w = W(); return Object.values(S.d.tasks).filter(t => t.memberId === mid && (t.week === w || (t.week < w && !t.done && !S.d.reviews[`${t.week}_${mid}`]))); };
const overdue = t => !t.done && today() > dueDate(t);
const tasksFor = (mid, week) => Object.values(S.d.tasks).filter(t => t.memberId === mid && t.week === week);
const weeklyRoom = mid => Object.values(S.d.tasks).find(t => t.memberId === mid && t.week === W() && t.kind === 'room');
const paidThisWeek = mid => Object.values(S.d.tasks).filter(t => t.memberId === mid && t.week === W() && t.paid).length;
function bal(mid, vault, gid) { let s = 0; for (const e of Object.values(S.d.ledger)) if (e.mid === mid && e.vault === vault && (vault !== 'goal' || e.goalId === gid)) s += e.amt; return r2(s); }
function goalBal(gid) { let s = 0; for (const e of Object.values(S.d.ledger)) if (e.vault === 'goal' && e.goalId === gid) s += e.amt; return r2(s); }
const pendingAmt = (mid, vault, gid) => r2(Object.values(S.d.requests).filter(r => r.memberId === mid && r.status === 'pending' && r.vault === vault && (vault !== 'goal' || r.goalId === gid)).reduce((s, r) => s + r.amount, 0));
const avail = (mid, vault, gid) => r2((vault === 'goal' ? goalBal(gid) : bal(mid, vault)) - pendingAmt(mid, vault, gid));
const goalsOf = owner => Object.values(S.d.goals).filter(g => g.owner === owner).sort((a, b) => (a.created || 0) - (b.created || 0));
function totalG(mid) { return r2(bal(mid, 'save') + bal(mid, 'spend') + bal(mid, 'tithe') + goalsOf(mid).reduce((s, g) => s + goalBal(g.id), 0)); }
function petMood(m) {
  const ts = myTasks(m.id); if (ts.some(overdue)) return 'sad';
  const td = ts.filter(t => t.week === W() && t.due === dow() && t.kind === 'chore');
  if (ts.some(t => t.doneAt === today()) && td.every(t => t.done)) return 'happy';
  return 'ok';
}
const unreviewed = () => { const w = W(), out = []; for (const k of kids()) { const weeks = [...new Set(Object.values(S.d.tasks).filter(t => t.memberId === k.id && t.week < w).map(t => t.week))].filter(x => !S.d.reviews[`${x}_${k.id}`]).sort(); weeks.forEach(x => out.push({ k, week: x })); } return out; };
const unseenLetter = m => Object.values(S.d.reviews).filter(r => r.memberId === m.id && !(m.lettersSeen || []).includes(r.id)).sort((a, b) => a.week.localeCompare(b.week)).pop();

// ---------- sound ----------
const SND = { ctx: null, fx: true, music: false, timer: 0 };
try { SND.fx = localStorage.getItem('hw-fx') !== '0'; } catch (e) { }
function ctx() {
  if (!SND.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    const c = SND.ctx = new C();
    // soft hall reverb + echo so every sound shimmers
    const out = c.createGain(); out.gain.value = .9; out.connect(c.destination);
    const dry = c.createGain(); dry.gain.value = .75; dry.connect(out);
    const verb = c.createConvolver(), len = c.sampleRate * 2.8, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir; const wet = c.createGain(); wet.gain.value = .55; verb.connect(wet).connect(out);
    const dly = c.createDelay(); dly.delayTime.value = .19; const fb = c.createGain(); fb.gain.value = .32; const dg = c.createGain(); dg.gain.value = .22;
    dly.connect(fb).connect(dly); dly.connect(dg).connect(out);
    const bus = c.createGain(); bus.connect(dry); bus.connect(verb); bus.connect(dly); SND.bus = bus;
  }
  if (SND.ctx.state === 'suspended') SND.ctx.resume();
  return SND.ctx;
}
// a little bell: a pure tone plus soft "glass" overtones, ringing out
function bell(f, t = 0, d = 1.2, g = .06) {
  const c = ctx(); if (!c) return; const s = c.currentTime + t; f *= 0.5; g *= 1.3;
  for (const [mult, amp, dec] of [[1, 1, 1], [2.01, .28, .6], [3.98, .07, .35], [5.43, .025, .2]]) {
    const o = c.createOscillator(), v = c.createGain(); o.type = 'sine'; o.frequency.value = f * mult;
    v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g * amp, s + .006); v.gain.exponentialRampToValueAtTime(.0001, s + d * dec);
    o.connect(v).connect(SND.bus); o.start(s); o.stop(s + d * dec + .05);
  }
}
const PENTA = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637, 3136, 3520];
function shimmer(n = 8, t = 0, step = .045, g = .03) { for (let i = 0; i < n; i++) bell(PENTA[Math.floor(Math.random() * PENTA.length)], t + i * step + Math.random() * .02, .9, g); }
function whoosh(t = 0, d = .8, g = .12) {
  const c = ctx(); if (!c) return; const s = c.currentTime + t, n = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = n.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), bp = c.createBiquadFilter(), v = c.createGain(); src.buffer = n; bp.type = 'bandpass'; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(300, s); bp.frequency.exponentialRampToValueAtTime(2400, s + d * .5); bp.frequency.exponentialRampToValueAtTime(500, s + d);
  v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + d * .35); v.gain.exponentialRampToValueAtTime(.0001, s + d);
  src.connect(bp).connect(v).connect(SND.bus); src.start(s); src.stop(s + d);
}
const tone = (f, t, d, type, g) => bell(f, t, (d || .4) * 2, g || .05);
const sfx = n => { if (!SND.fx) return; try { ({
  tap: () => { const f = PENTA[Math.floor(Math.random() * 5)]; bell(f, 0, .7, .045); bell(f * 1.5, .05, .6, .025); },
  chime: () => [1319, 1568, 2093, 2637].forEach((f, i) => bell(f, i * .09, 1.4, .05)),
  coin: () => { bell(2637, 0, .5, .05); bell(3520, .07, .9, .05); shimmer(5, .12, .04, .02); },
  bad: () => { bell(784, 0, .9, .04); bell(659, .14, 1.1, .035); },
  magic: () => { [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => bell(f, i * .055, 1.3, .04)); shimmer(10, .3, .05, .022); whoosh(0, .7, .05); },
  fire: () => { whoosh(0, 1, .16); bell(523, .05, 1.6, .035); shimmer(6, .25, .07, .018); },
})[n]?.(); } catch (e) { } };
const TUNE = [659, 784, 880, 784, 659, 587, 523, 587, 659, 0, 659, 784, 988, 880, 784, 659, 587, 0, 523, 587, 659, 784, 659, 587, 523, 494, 523, 0];
function music(on) { SND.music = on; clearInterval(SND.timer); if (!on) return; let i = 0; SND.timer = setInterval(() => { const f = TUNE[i++ % TUNE.length]; if (f) { bell(f * 2, 0, 1.8, .018); bell(f, 0, 2.2, .012); } }, 420); }

// ---------- effects ----------
function toast(msg) { document.querySelector('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
function sparkles(x, y, n = 16) { for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'sparkle'; s.style.left = x + 'px'; s.style.top = y + 'px'; const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 90; s.style.setProperty('--x', Math.cos(a) * r + 'px'); s.style.setProperty('--y', Math.sin(a) * r + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 1100); } }
const celebrate = () => { sparkles(innerWidth / 2, innerHeight / 2, 28); sfx('magic'); };

// ---------- render ----------
const isTyping = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !/checkbox|radio|range|button/.test(a.type); };
document.addEventListener('focusout', () => setTimeout(() => { if (S.pending && !isTyping()) { S.pending = false; render(); } }, 50));
function setHouse(k) { const H = HS[k] || HS.g; document.documentElement.style.setProperty('--c1', H.c1); document.documentElement.style.setProperty('--c2', H.c2); }
function render() {
  if (isTyping()) { S.pending = true; return; }
  const app = $('#app'); let html = '';
  const m = me();
  if (S.needConnect) html = connectView();
  else if (S.err && !S.ready) html = `<div class="loading"><div>${A.hat()}<h2>The castle gates are closed</h2><p>${esc(S.err)}</p></div></div>`;
  else if (!S.ready) html = `<div class="loading"><div>${A.hat()}<h2>Opening the castle gates…</h2></div></div>`;
  else if (!m) { setHouse('g'); html = S.view === 'code' && S.d.members[S.ui.pick] ? codeView() : Object.keys(S.d.members).length ? titleView() : setupView(); }
  else { setHouse(m.house); html = !m.house ? sortView(m) : !m.avatarDone || S.view === 'avatar' ? avatarView(m) : shell(m); }
  if (S.err && S.ready) html = `<div class="banner" style="background:#7a1f12">${esc(S.err)}</div>` + html;
  app.className = m && S.view === 'office' ? 'wide' : '';
  app.innerHTML = html + modalHtml();
  const vk = (m?.id || '') + S.view + (m?.house ? 1 : 0) + (m?.avatarDone ? 1 : 0); if (vk !== S.lastView) { S.lastView = vk; window.scrollTo(0, 0); }
  if (m && S.view === 'room' && !S.modal && !isParent(m)) autoPrompts(m);
  tickTimers();
}

// ---------- title / login ----------
function connectView() {
  return `<div class="title"><img class="castleimg" src="img/castle.webp" alt="The castle at dusk"><div class="inner"><h1>Connect this device</h1><p>A professor does this once on each phone or tablet. Use your family castle email and password.</p>
  <div class="card" style="text-align:left"><label for="cn-email">Family castle email</label><input id="cn-email" type="email" autocomplete="username">
  <label for="cn-pass">Password</label><input id="cn-pass" type="password" autocomplete="current-password">
  <div class="err" id="cn-err" aria-live="polite"></div><button data-a="connect" style="width:100%">Connect</button></div></div></div>`;
}
function setupView() {
  return `<div class="title"><img class="castleimg" src="img/castle.webp" alt="The castle at dusk"><div class="inner"><h1>Welcome, Professor</h1><p>Set up the first professor's account. You'll add your students next, from the Professor's Office.</p>
  <div class="card" style="text-align:left"><label for="su-name">Your name (what the kids will call you)</label><input id="su-name" placeholder="e.g. Mom">
  <label for="su-pin">Choose a 6-digit PIN</label><input id="su-pin" inputmode="numeric" maxlength="6" autocomplete="off">
  <label for="su-pin2">Type the PIN again</label><input id="su-pin2" inputmode="numeric" maxlength="6" autocomplete="off">
  <div class="err" id="su-err" aria-live="polite"></div><button data-a="setup" style="width:100%">Enter the castle</button></div></div></div>`;
}
function titleView() {
  return `<div class="title"><img class="castleimg" src="img/castle.webp" alt="The castle at dusk"><div class="inner"><h1>Welcome to the castle</h1><p class="muted">Who is coming in?</p>
  <div class="who">${members().map(m => `<button data-a="pick" data-x="${esc(m.id)}">${m.avatarDone ? A.avatar(m.avatar, m.house, { parent: isParent(m) }) : A.hat()}<span>${isParent(m) ? 'Professor ' : ''}${esc(m.name)}</span><span class="tag">${m.house ? esc(HS[m.house].name) : 'Not sorted yet'}</span></button>`).join('')}</div></div></div>`;
}
function codeView() {
  const m = S.d.members[S.ui.pick], entered = S.ui.code || [];
  if (isParent(m)) return `<div class="pad center"><button class="soft sm" data-a="back-title">Back</button><h2 style="margin-top:16px">Professor ${esc(m.name)}</h2><p class="muted">Enter your 6-digit PIN</p>
    <div class="dots ${S.ui.shake ? 'shake' : ''}">${[0, 1, 2, 3, 4, 5].map(i => `<span style="width:24px;height:24px">${entered[i] != null ? '●' : ''}</span>`).join('')}</div>
    <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(n => n === '' ? '<span></span>' : `<button data-a="pin" data-x="${n}" aria-label="${n === '⌫' ? 'Delete' : n}">${n}</button>`).join('')}</div></div>`;
  return `<div class="pad center"><button class="soft sm" data-a="back-title">Back</button><div style="margin-top:12px">${A.avatar(m.avatar, m.house, { cls: 'av', bust: true }).replace('class="av"', 'class="av" style="width:90px;height:90px"')}</div><h2>${esc(m.name)}</h2><p>Tap your 4 secret symbols</p>
    <div class="dots ${S.ui.shake ? 'shake' : ''}">${[0, 1, 2, 3].map(i => `<span>${entered[i] ? A.sym(entered[i]) : ''}</span>`).join('')}</div>
    <div class="symgrid">${Object.keys(A.SYMBOLS).map(k => `<button data-a="sym" data-x="${k}" aria-label="${k}">${A.sym(k)}</button>`).join('')}</div>
    <button class="soft sm" data-a="sym-clear">Start over</button><p class="small muted" style="margin-top:14px">Forgot your symbols? Ask a professor to reset them.</p></div>`;
}

// ---------- sorting ----------
const QUIZ = [
  ['It\'s a free afternoon at the castle. Where do you go?', ['Climb the tallest tower to see how far you can see', 'g'], ['Curl up in the library with a book of spells', 'r'], ['Help in the greenhouse and share snacks with friends', 'h'], ['Explore a secret passage nobody else knows about', 's']],
  ['Pick a magical treasure:', ['A sword that glows when danger is near', 'g'], ['A book that answers any question', 'r'], ['A teapot that never runs out of cocoa', 'h'], ['A ring that grants one wish', 's']],
  ['What would you most like to be known for?', ['Being brave', 'g'], ['Being clever', 'r'], ['Being kind', 'h'], ['Being great at what I do', 's']],
  ['A friend is stuck in a tricky spot during a game. You…', ['Jump in right away to help', 'g'], ['Think up the smartest way out', 'r'], ['Stay right beside them until it\'s fixed', 'h'], ['Make a plan so the whole team still wins', 's']],
  ['Choose a path through the enchanted forest:', ['The torch-lit path toward a mighty roar', 'g'], ['The starlit path with riddles carved in the trees', 'r'], ['The sunny path with flowers and friendly creatures', 'h'], ['The shadowy path toward a glint of treasure', 's']],
  ['What should your magic potion smell like?', ['A crackling campfire', 'g'], ['Old books and fresh parchment', 'r'], ['Warm bread and honey', 'h'], ['Rain on cool stone', 's']],
];
const HAT_SAYS = { g: 'Plenty of courage, I see… a bold heart…', r: 'A sharp mind, full of questions… oh, very clever…', h: 'Such a kind and loyal heart… you work hard for others…', s: 'Ambition! You know what you want and how to get it…' };
function sortView(m) {
  const st = S.ui.sort ||= { i: 0, sc: { g: 0, r: 0, h: 0, s: 0 } };
  if (st.i < QUIZ.length) {
    const q = QUIZ[st.i], opts = q.slice(1);
    return `<div class="sorting"><img class="hallimg" src="img/great-hall.webp" alt="The Great Hall with the Sorting Hat on its stool"><p class="muted">The Sorting Hat · question ${st.i + 1} of ${QUIZ.length}</p><h2>${esc(q[0])}</h2><div class="opts">${opts.map((o, i) => `<button data-a="answer" data-x="${o[1]}">${esc(o[0])}</button>`).join('')}</div></div>`;
  }
  if (!st.rank) { st.rank = Object.keys(st.sc).sort((a, b) => st.sc[b] - st.sc[a] || Math.random() - .5); st.idx = 0; }
  const k = st.rank[st.idx], H = HS[k];
  return `<div class="sorting" style="--c1:${H.c1}"><img class="hallimg talkimg" src="img/great-hall.webp" alt="The Sorting Hat"><p style="margin-top:12px"><em>"${esc(HAT_SAYS[k])} Better be…"</em></p><div class="reveal">${H.name.toUpperCase()}!</div>${A.crest(k)}
    <div class="opts" style="margin-top:18px"><button data-a="sort-yes" style="background:${H.c1};color:#fff;text-align:center;font-weight:700">Yes! This is my house</button><button data-a="sort-again" class="soft" style="text-align:center;color:var(--parch);background:rgba(255,255,255,.1)">Ask the Hat for another</button></div></div>`;
}

// ---------- avatar ----------
const AVDEF = { skin: 1, hair: 'long', hairColor: 1, eyes: 0, glasses: 0, freckles: false, scarf: true, outfit: 'robe', acc: 'none', wand: false, lashes: true };
function avatarView(m) {
  const a = S.ui.av ||= { ...AVDEF, ...(m.avatar || {}), outfit: m.avatar?.outfit || (isParent(m) ? 'prof' : 'robe') };
  const owned = new Set(['robe', ...(m.owned || [])]);
  const sw = (key, arr) => `<div class="chips">${arr.map((c, i) => `<button class="swatch ${a[key] === i ? 'on' : ''}" style="background:${c}" data-a="av" data-x="${key}:${i}" aria-label="${key} ${i + 1}"></button>`).join('')}</div>`;
  const ch = (key, opts) => `<div class="chips">${opts.map(([v, l, lock]) => `<button class="chip ${a[key] === v ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="av" data-x="${key}:${v}" ${lock ? 'disabled' : ''}>${esc(l)}${lock ? ' (locked)' : ''}</button>`).join('')}</div>`;
  const outfits = isParent(m) ? [['prof', 'Professor robes'], ['robe', 'School robes'], ['cloak', 'Winter cloak'], ['dress', 'Starry dress robes']] : Object.entries(A.OUTFITS).map(([k, o]) => [k, o.name, !owned.has(k)]);
  return `<div class="pad builder"><h2>${m.avatarDone ? 'Change your look' : 'Create your student'}</h2><p class="muted">${m.avatarDone ? 'Make any changes, then save.' : 'Make them look just like you!'}</p>
  <div class="preview">${A.avatar(a, m.house, { parent: isParent(m) })}</div>
  <label>Skin</label>${sw('skin', A.SKIN)}<label>Hair style</label>${ch('hair', A.HAIRS.map(h => [h, A.HAIR_L[h]]))}
  <label>Hair color</label>${sw('hairColor', A.HAIR_C)}<label>Eye color</label>${sw('eyes', A.EYES)}
  <label>Glasses</label>${ch('glasses', [[0, 'None'], [1, 'Round gold'], [2, 'Square'], [3, 'Half-moon']])}
  <label>Eyes style</label>${ch('lashes', [[true, 'Long lashes'], [false, 'Simple']])}
  <label>Extras</label>${ch('freckles', [[true, 'Freckles'], [false, 'No freckles']])}<div style="height:8px"></div>${ch('scarf', [[true, 'House scarf'], [false, 'No scarf']])}
  <label>Outfit</label>${ch('outfit', outfits)}
  <label>Accessory</label>${ch('acc', A.ACCS.map(([k, l]) => [k, l, k !== 'none' && !isParent(m) && !owned.has(k)]))}
  <div style="height:8px"></div>${ch('wand', [[false, 'No wand'], [true, 'Wand', !isParent(m) && !owned.has('wand')]])}
  ${isParent(m) ? '' : '<p class="small muted">Locked outfits and accessories can be bought with house points at the robe shop in Diagon Alley.</p>'}
  <div class="row" style="margin-top:18px">${m.avatarDone ? '<button class="soft" data-a="go" data-x="room">Cancel</button>' : ''}<button class="house grow" data-a="av-save">${m.avatarDone ? 'Save my look' : 'Enter the common room'}</button></div></div>`;
}

// ---------- game shell ----------
const ICON = {
  room: '<path d="M4 22V10l4-3 4 3V4l4-2 4 2v18z" fill="currentColor" opacity=".9"/><path d="M14 22v-5a2 2 0 0 1 4 0v5" fill="#000" opacity=".35"/>',
  quests: '<path d="M6 3h11a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="2"/>',
  alley: '<path d="M3 10l2-6h14l2 6z" fill="currentColor"/><path d="M5 10v11h14V10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 21v-6h4v6" fill="currentColor"/>',
  bank: '<path d="M2 9l10-6 10 6z" fill="currentColor"/><path d="M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18" stroke="currentColor" stroke-width="2"/>',
  office: '<circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 12l9 9M17 17l3-3M15 19l2-2" stroke="currentColor" stroke-width="2.4"/>',
};
function shell(m) {
  const P = isParent(m), tabs = P ? [['room', 'Common room'], ['bank', 'Gringotts'], ['office', "Prof's Office"]] : [['room', 'Common room'], ['quests', 'Chores'], ['alley', 'Diagon Alley'], ['bank', 'Gringotts']];
  if (!tabs.some(t => t[0] === S.view) && !['task', 'map'].includes(S.view)) S.view = 'room';
  const body = { room: roomView, quests: questsView, task: taskView, map: mapView, alley: alleyView, bank: bankView, office: officeView }[S.view](m);
  const navOn = S.view === 'task' ? 'quests' : S.view === 'map' ? 'quests' : S.view;
  const reviewN = P ? unreviewed().length + Object.values(S.d.requests).filter(r => r.status === 'pending').length : 0;
  return `<div class="hud"><button class="bust" data-a="go" data-x="avatar" aria-label="Change my look" style="padding:0;min-height:40px">${A.avatar(m.avatar, m.house, { bust: true, parent: P })}</button>
   <div class="grow"><div class="name">${P ? 'Professor ' : ''}${esc(m.name)}</div><div class="small muted">${A.crest(m.house, 'crest xs')} ${esc(HS[m.house].name)}</div></div>
   ${P ? '' : `<span class="pill" title="House points">${A.ptsIcon()} ${m.points || 0}</span>`}<span class="pill" title="Galleons">${A.coin()} ${money(P ? goalsOf(m.id).reduce((s, g) => s + goalBal(g.id), 0) : totalG(m.id))}</span>
   <button class="iconbtn" data-a="snd" aria-label="Sound effects ${SND.fx ? 'on' : 'off'}" title="Sound effects"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>${SND.fx ? '<path d="M16 8a5 5 0 0 1 0 8M18.5 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2"/>' : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2"/>'}</svg></button><button class="iconbtn" data-a="mus" aria-label="Music ${SND.music ? 'on' : 'off'}" title="Music" style="${SND.music ? 'background:var(--c1)' : ''}">♪</button><button class="iconbtn" data-a="logout">Leave</button></div>
   <div class="view">${body}</div>
   <nav class="nav">${tabs.map(([k, l]) => `<button class="${navOn === k ? 'on' : ''}" data-a="go" data-x="${k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${l}${k === 'office' && reviewN ? ` (${reviewN})` : ''}</button>`).join('')}</nav>`;
}

// ---------- common room ----------
function roomView(m) {
  const P = isParent(m), ts = P ? [] : myTasks(m.id), due = ts.filter(t => !t.done && (t.due === dow() || overdue(t)) && t.week <= W());
  let top = '';
  if (!P) {
    if (!weeklyRoom(m.id) && chores('room').length) top += `<div class="banner">${A.sym('owl', 'sym" style="width:36px;height:36px')}<span class="grow">An owl has arrived! Choose your room to clean this week.</span><button class="sm" data-a="map" data-x="room">Choose</button></div>`;
    const tonight = ts.filter(t => !t.done && t.due === dow() && t.week === W() && t.choreId === 'dumpster');
    if (tonight.length) top += `<div class="banner" style="background:#7a4a12"><span class="grow">Reminder: put the dumpster out tonight!</span></div>`;
  } else {
    const n = unreviewed().length, rq = Object.values(S.d.requests).filter(r => r.status === 'pending').length;
    if (n) top += `<div class="banner"><span class="grow">${n} week${n > 1 ? 's' : ''} of chores ready for your review.</span><button class="sm" data-a="office" data-x="review">Review</button></div>`;
    if (rq) top += `<div class="banner" style="background:#5a4a1a"><span class="grow">${rq} Gringotts request${rq > 1 ? 's' : ''} waiting.</span><button class="sm" data-a="office" data-x="bank">Open</button></div>`;
  }
  const sc = A.roomScene(m.house, { decor: (m.owned || []).filter(x => A.DECOR[x]), pet: m.pet, petMood: P ? 'ok' : petMood(m), avatar: A.avatar(m.avatar, m.house, { parent: P }), dueCount: due.length, parent: P });
  const mates = members().filter(x => x.id !== m.id && x.house);
  return `${top}<div class="roomwrap" id="room">${sc}</div>
   <div class="small muted center" style="padding:6px 12px">${P ? `Tap the glowing ${esc(A.ROOMS[m.house].hint)} to open your office.` : `Tap the glowing ${esc(A.ROOMS[m.house].hint)} to find your chores. Tap the fire, your pet and anything else for a little magic!`}</div>
   ${mates.length ? `<h3 style="padding:4px 12px 0">Classmates & professors</h3><div class="classmates">${mates.map(x => `<div class="mate">${A.avatar(x.avatar, x.house, { parent: isParent(x) })}${x.pet ? A.pet(x.pet.kind, 'ok') : ''}<div>${isParent(x) ? 'Prof. ' : ''}${esc(x.name)}</div><div>${A.crest(x.house, 'crest xs')}</div></div>`).join('')}</div>` : ''}
   ${!P && (m.badges || []).length ? `<h3 style="padding:4px 12px 0">Badges</h3><div class="row" style="padding:4px 12px 16px">${m.badges.map(b => `<span class="pill">${A.ptsIcon()} ${esc(BADGES[b] || b)}</span>`).join('')}${m.streak > 1 ? `<span class="pill">Streak: ${m.streak} days</span>` : ''}</div>` : ''}`;
}
function autoPrompts(m) {
  const l = unseenLetter(m);
  if (l) { S.modal = { t: 'letter', id: l.id }; setTimeout(() => { sfx('chime'); render(); }, 400); }
}

// ---------- quests ----------
function questRow(t) {
  const late = overdue(t), n = (t.steps || []).length, c = (t.checks || []).filter(Boolean).length;
  const when = t.kind === 'chore' ? (t.week < W() ? `Was due ${DAYL[t.due]}` : t.due === dow() ? (t.choreId === 'dumpster' ? 'Due tonight' : 'Due today') : `Due ${DAYL[t.due]}`) : t.week < W() ? 'From last week' : 'Due by Saturday';
  const tag = t.kind === 'room' ? 'My room pick' : t.kind === 'extra' ? `Extra room +${money(settings().extraBonus)}G` : t.kind === 'bonus' ? (t.paid ? `Bonus +${money(settings().extraBonus)}G` : 'Bonus quest') : t.kind === 'bedroom' ? 'Every week' : '';
  return `<button class="quest ${t.done ? 'done' : ''} ${late ? 'late' : ''}" data-a="task" data-x="${esc(t.id)}"><span class="ck">${t.done ? '✓' : ''}</span><span class="grow"><span class="t">${esc(t.title)}</span><span class="s">${t.done ? (t.late ? 'Done late' : 'Done!') : late ? 'Overdue: still counts for half' : esc(when)}${n && !t.done ? ` · ${c}/${n} steps` : ''}</span></span>${tag ? `<span class="tagx ${t.paid ? 'green' : ''}">${esc(tag)}</span>` : ''}<span class="tagx">+${t.points}</span></button>`;
}
function questsView(m) {
  const ts = myTasks(m.id), w = W(), d = dow();
  const od = ts.filter(overdue), todays = ts.filter(t => !overdue(t) && t.week === w && t.kind === 'chore' && t.due === d);
  const weekly = ts.filter(t => !overdue(t) && t.week === w && ['bedroom', 'room', 'extra', 'bonus'].includes(t.kind));
  const later = ts.filter(t => !overdue(t) && t.week === w && t.kind === 'chore' && t.due > d).sort((a, b) => a.due - b.due);
  const earlier = ts.filter(t => t.week === w && t.kind === 'chore' && t.due < d && t.done);
  const sec = (title, list) => list.length ? `<div class="sect">${title}</div>${list.map(questRow).join('')}` : '';
  const cap = settings().extraCap, used = paidThisWeek(m.id), bonus = bonusList(m);
  const hasRoom = weeklyRoom(m.id);
  return `<div class="board"><h2 style="margin-top:8px">Notice board</h2>
   ${!hasRoom && chores('room').length ? `<div class="card"><h3>Choose your room</h3><p>Pick one room of the house to clean this week.</p><button class="house" data-a="map" data-x="room">Open the house map</button></div>` : ''}
   ${sec('Overdue', od)}${sec('Today', todays)}${sec('This week', weekly)}${sec('Later this week', later)}${sec('Done earlier this week', earlier)}
   ${!ts.length ? '<p class="muted">No chores yet. A professor will post them soon!</p>' : ''}
   <div class="sect">Bonus quests</div><p class="small muted" style="margin:0 4px">Earn house points to spend in Diagon Alley. First to claim gets it!</p>
   <button class="quest" data-a="map" data-x="extra" ${hasRoom ? '' : 'disabled'}><span class="ck">+</span><span class="grow"><span class="t">Clean an extra room</span><span class="s">${hasRoom ? `Earns ${money(settings().extraBonus)} Galleons + points · ${Math.max(0, cap - used)} of ${cap} paid extras left this week` : 'Choose your weekly room first'}</span></span><span class="tagx green">+${money(settings().extraBonus)}G</span></button>
   ${bonus.map(({ c, task, locked }) => {
    const mine = task?.memberId === m.id, other = task && !mine ? S.d.members[task.memberId] : null;
    if (mine) return '';
    return `<button class="quest ${locked || other ? 'locked' : ''}" data-a="claim" data-x="${esc(c.id)}" ${locked || other ? 'disabled' : ''}><span class="ck">${locked ? '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>' : '+'}</span><span class="grow"><span class="t">${esc(c.title)}</span><span class="s">${locked ? `Unlocks at age ${c.minAge}` : other ? `Claimed by ${esc(other.name)}` : (c.subtasks || []).length + ' steps'}</span></span>${c.paid ? `<span class="tagx green">+${money(settings().extraBonus)}G</span>` : ''}<span class="tagx">+${c.points || 10}</span></button>`;
  }).join('')}</div>`;
}
function bonusList(m) {
  const w = W(), planned = new Set(Object.values(S.d.plans).filter(p => p.days?.length).map(p => p.choreId));
  return chores('chore').filter(c => !planned.has(c.id) && inSeason(c)).map(c => ({ c, task: S.d.tasks[`${w}_bonus_${c.id}`], locked: ageOf(m.birthday) < (c.minAge || 0) }));
}
function taskView(m) {
  const t = S.d.tasks[S.ui.task]; if (!t) return `<div class="pad"><button class="soft sm" data-a="go" data-x="quests">← Notice board</button><div class="card"><h2>Opening your chore…</h2></div></div>`;
  const steps = t.steps || [], ck = t.checks || [], all = steps.every((_, i) => ck[i]);
  const reviewed = !!S.d.reviews[`${t.week}_${t.memberId}`];
  return `<div class="pad"><button class="soft sm" data-a="go" data-x="quests">← Notice board</button>
  <div class="card"><h2>${esc(t.title)}</h2><p class="muted">${t.kind === 'chore' ? (t.week < W() ? 'Was due ' : 'Due ') + DAYL[t.due] : 'Due by Saturday'} · +${t.points} house points${t.paid ? ` · +${money(settings().extraBonus)} Galleons` : ''}</p>
  ${steps.length ? `<div class="prog"><i style="width:${Math.round(ck.filter(Boolean).length / steps.length * 100)}%"></i></div>` : ''}
  <ul class="steps">${steps.map((s, i) => `<li><button class="${ck[i] ? 'on' : ''}" data-a="step" data-x="${i}" ${t.done ? 'disabled' : ''}><span class="bx">${ck[i] ? '✓' : ''}</span><span>${esc(s)}</span></button>${/let .*sit/i.test(s) && !t.done ? hourglass(t.id + '_' + i) : ''}</li>`).join('')}</ul>
  ${t.done ? `<p><b>Finished${t.late ? ' (late)' : ''}!</b> Wonderful work.</p>${reviewed ? '' : '<button class="soft sm" data-a="undo" style="color:var(--ink);background:#e8d6ad">Oops, not done yet</button>'}`
      : `<button class="house" style="width:100%" data-a="finish" ${all ? '' : 'disabled'}>${all ? 'Mischief managed! Finish chore' : 'Check off every step to finish'}</button>`}
  ${!t.done && ['bonus', 'extra', 'room'].includes(t.kind) && t.week === W() ? `<button class="soft" style="width:100%;margin-top:10px;color:var(--ink);background:#e8d6ad" data-a="giveback">${t.kind === 'room' ? 'Oops! Pick a different room' : 'Oops! Give this quest back'}</button>` : ''}
  </div></div>`;
}
const TIMERS = {};
function hourglass(key) {
  const end = TIMERS[key];
  return `<div class="hourglass"><svg viewBox="0 0 34 44" class="hg" aria-hidden="true"><path d="M4 2h26M4 42h26M7 2c0 12 20 12 20 20S7 30 7 42M27 2c0 12-20 12-20 20s20 8 20 20" fill="none" stroke="#6b4a2b" stroke-width="2.4"/><path d="M11 36h12l-6-6z" fill="#d9a54f"/></svg>${end ? `<b data-timer="${key}">…</b>` : `<button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="timer" data-x="${key}">Start the 3-minute hourglass</button>`}</div>`;
}
let tick = 0;
function tickTimers() {
  clearInterval(tick);
  if (!document.querySelector('[data-timer]')) return;
  const run = () => document.querySelectorAll('[data-timer]').forEach(el => { const left = Math.max(0, Math.round((TIMERS[el.dataset.timer] - Date.now()) / 1000)); el.textContent = left ? `${Math.floor(left / 60)}:${pad(left % 60)} left. Let the magic soak in!` : 'Time\'s up! Go scrub!'; if (!left && !el.dataset.rang) { el.dataset.rang = 1; sfx('chime'); } });
  run(); tick = setInterval(run, 1000);
}

// ---------- house map ----------
function mapView(m) {
  const mode = S.ui.mapMode || 'room', w = W(), pw = addDays(w, -7), mine = weeklyRoom(m.id);
  const cap = settings().extraCap, used = paidThisWeek(m.id);
  const rooms = chores('room');
  return `<div class="pad"><button class="soft sm" data-a="go" data-x="quests">← Notice board</button></div><div class="map"><h2>The House Map</h2>
  <p class="center small">${mode === 'room' ? 'Choose the room you will clean this week. Rooms someone already picked are taken, and you can\'t pick the room you cleaned last week.' : `Pick an extra room for ${money(settings().extraBonus)} bonus Galleons and points. ${Math.max(0, cap - used)} of ${cap} paid extras left this week.`}</p>
  ${mode === 'extra' && used >= cap ? '<p class="center"><b>You\'ve used all your paid extras this week. Great job!</b></p>' : ''}
  <div class="rooms">${rooms.map(r => {
    const tk = S.d.tasks[`${w}_room_${r.id}`], lt = S.d.tasks[`${pw}_room_${r.id}`];
    const takenBy = tk ? S.d.members[tk.memberId] : null, last = lt && lt.memberId === m.id && lt.kind === 'room';
    const dis = takenBy || last || (mode === 'room' && mine) || (mode === 'extra' && used >= cap);
    return `<button class="roombtn ${takenBy ? 'taken' : ''} ${last ? 'last' : ''}" data-a="pickroom" data-x="${esc(r.id)}" ${dis ? 'disabled' : ''}>${takenBy ? A.crest(takenBy.house, 'crest sm') : ''}<span>${esc(r.title)}</span><span class="small">${takenBy ? (takenBy.id === m.id ? 'Yours this week' : `Taken by ${esc(takenBy.name)}`) : last ? 'You cleaned this last week! Try somewhere new.' : (r.subtasks || []).length + ' steps'}</span></button>`;
  }).join('')}</div></div>`;
}

// ---------- Diagon Alley ----------
function alleyView(m) {
  const tab = S.ui.shop, owned = new Set(m.owned || []), pts = m.points || 0;
  let items = '';
  if (tab === 'pets') items = Object.entries(A.PETS).map(([k, p]) => { const pr = price(k, p.price), has = m.pet?.kind === k; return `<div class="item"><div class="pv">${A.pet(k, 'happy')}</div><b>${esc(p.name)}</b>${has ? `<span class="tagx green">${esc(m.pet.name)} lives with you</span>` : m.pet ? '<span class="small muted">You already have a pet</span>' : `<button class="sm" data-a="buy" data-x="pet:${k}" ${pts < pr ? 'disabled' : ''}>${A.ptsIcon()} ${pr}</button>${pts < pr ? `<div class="prog gold"><i style="width:${Math.min(100, pts / pr * 100)}%"></i></div><span class="small">${pts} of ${pr} points</span>` : ''}`}</div>`; }).join('');
  if (tab === 'robes') items = Object.entries(A.OUTFITS).filter(([k]) => k !== 'robe').map(([k, o]) => { const pr = price(k, o.price), has = owned.has(k), wearing = m.avatar?.outfit === k; return `<div class="item"><div class="pv">${A.avatar({ ...m.avatar, outfit: k }, m.house)}</div><b>${esc(o.name)}</b>${has ? (wearing ? '<span class="tagx green">Wearing</span>' : `<button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="wear" data-x="${k}">Wear it</button>`) : `<button class="sm" data-a="buy" data-x="outfit:${k}" ${pts < pr ? 'disabled' : ''}>${A.ptsIcon()} ${pr}</button>`}</div>`; }).join('');
  if (tab === 'robes') items += Object.entries(A.ACCESSORIES).map(([k, o]) => { const pr = price(k, o.price), has = owned.has(k), wearing = k === 'wand' ? !!m.avatar?.wand : m.avatar?.acc === k; const look = k === 'wand' ? { ...m.avatar, wand: true } : { ...m.avatar, acc: k }; return `<div class="item"><div class="pv">${A.avatar(look, m.house, { bust: k !== 'wand' })}</div><b>${esc(o.name)}</b>${has ? `<button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="wearacc" data-x="${k}">${wearing ? 'Take it off' : 'Wear it'}</button>` : `<button class="sm" data-a="buy" data-x="acc:${k}" ${pts < pr ? 'disabled' : ''}>${A.ptsIcon()} ${pr}</button>`}</div>`; }).join('');
  if (tab === 'decor') items = Object.entries(A.DECOR).map(([k, d]) => { const pr = price(k, d.price), has = owned.has(k); return `<div class="item"><div class="pv"><svg viewBox="${decorBox(k)}">${A.decorPiece(k, HS[m.house])}</svg></div><b>${esc(d.name)}</b>${has ? '<span class="tagx green">In your common room</span>' : `<button class="sm" data-a="buy" data-x="decor:${k}" ${pts < pr ? 'disabled' : ''}>${A.ptsIcon()} ${pr}</button>`}</div>`; }).join('');
  const shops = [['pets', 'Magical Menagerie'], ['robes', 'Robes & Accessories'], ['decor', 'Common Room Curios']];
  const season = A.SEASON(new Date().getMonth()), shopImg = { pets: 'img/shop-pets.webp', robes: 'img/shop-robes.webp' }[tab];
  return `<img class="hdrimg tall" src="img/alley-${season}.webp" alt="Diagon Alley in ${season}"><div class="pad" style="padding-bottom:0"><h2>Diagon Alley</h2><p class="muted">Spend your house points. You have <b>${pts}</b> ${A.ptsIcon()}.</p></div>
  <div class="tabs">${shops.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-a="shop" data-x="${k}">${l}</button>`).join('')}</div>${shopImg ? `<img class="shopimg" src="${shopImg}" alt="">` : ''}<div class="items">${items}</div>`;
}
const decorBox = k => ({ banner: '280 40 70 140', candles: '50 0 330 70', plant: '340 460 60 110', rug: '70 496 270 80', armchair: '0 440 125 115', lantern: '95 0 50 110', bookshelf: '290 325 108 122', portrait: '30 70 90 110' }[k]);

// ---------- Gringotts ----------
function bankView(m) {
  if (isParent(m)) return parentBank(m);
  const req = myTasks(m.id).filter(t => t.week === W() && ['chore', 'bedroom', 'room'].includes(t.kind));
  const pct = req.length ? req.filter(t => t.done).length / req.length : 0, sofar = r2((m.allowance || 0) * pct);
  const extras = Object.values(S.d.tasks).filter(t => t.memberId === m.id && t.week === W() && t.paid && t.done).length * settings().extraBonus;
  const mg = goalsOf(m.id), fam = goalsOf('family');
  const reqs = Object.values(S.d.requests).filter(r => r.memberId === m.id).sort((a, b) => b.ts - a.ts).slice(0, 4);
  const hist = Object.values(S.d.ledger).filter(e => e.mid === m.id).sort((a, b) => b.ts - a.ts).slice(0, 6);
  return `<img class="hdrimg" src="img/bank-hall.webp" alt="The great hall of Gringotts" style="object-position:50% 40%"><div class="vaultbg"><div class="total"><div class="small">Your Gringotts vaults hold</div><div class="amt">${money(totalG(m.id))} Galleons</div><div class="small">1 Galleon = $1</div></div>
  <div class="vaults">${[['save', 'Save'], ['spend', 'Spend'], ['tithe', 'Tithe']].map(([v, l]) => `<div class="vault"><div class="lab">${l}</div><div class="amt">${money(bal(m.id, v))}</div></div>`).join('')}</div></div>
  <div class="pad"><div class="card"><h3>This week so far</h3><p>You've done <b>${Math.round(pct * 100)}%</b> of this week's chores: about <b>${money(sofar)}</b> of your ${money(m.allowance || 0)} Galleon allowance${extras ? `, plus ${money(extras)} in extras` : ''}. It's pending until the Sunday review.</p><div class="prog gold"><i style="width:${pct * 100}%"></i></div></div>
  <div class="grid2"><button data-a="m-move">Move Galleons</button><button class="house" data-a="m-withdraw">Take some out</button></div>
  <h3 style="margin-top:18px">My savings goals</h3><p class="small muted">Goal money earns ${settings().goalInterest}% goblin interest every month!</p>
  ${mg.map(g => goalCard(g, true)).join('') || '<p class="muted">No goals yet.</p>'}<button class="soft" data-a="m-goal" style="width:100%">+ New savings goal</button>
  ${fam.length ? `<h3 style="margin-top:18px">Family vault</h3>${fam.map(g => goalCard(g, false, true)).join('')}` : ''}
  ${reqs.length ? `<h3 style="margin-top:18px">My requests</h3>${reqs.map(r => `<div class="card"><b>${money(r.amount)} G</b> from ${esc(vaultName(r.vault, r.goalId))}${r.note ? ': ' + esc(r.note) : ''}<br><span class="tagx ${r.status === 'approved' ? 'green' : r.status === 'denied' ? 'red' : ''}">${r.status === 'pending' ? 'Waiting for a professor' : r.status}</span></div>`).join('')}` : ''}
  ${hist.length ? `<h3 style="margin-top:18px">Recent vault activity</h3><div class="card">${hist.map(e => `<div class="lrow"><span class="grow">${esc(e.note || '')}<br><span class="small muted">${esc(vaultName(e.vault, e.goalId))} · ${nice(e.at)}</span></span><b style="color:${e.amt < 0 ? 'var(--bad)' : 'var(--ok)'}">${e.amt > 0 ? '+' : ''}${money(e.amt)}</b></div>`).join('')}</div>` : ''}</div>`;
}
function vaultName(v, gid) { return v === 'goal' ? (S.d.goals[gid]?.name || 'Goal') : { save: 'Save', spend: 'Spend', tithe: 'Tithe' }[v] || v; }
function goalCard(g, own, fam) {
  const b = goalBal(g.id), p = g.target ? Math.min(100, b / g.target * 100) : 0;
  return `<div class="card"><div class="row"><b class="grow">${esc(g.name)}</b><span>${money(b)} / ${money(g.target)} G</span></div><div class="prog gold" style="margin:8px 0"><i style="width:${p}%"></i></div>${p >= 100 ? '<p><b>Goal reached!</b></p>' : ''}
   <div class="row">${own ? `<button class="sm" data-a="m-togoal" data-x="${esc(g.id)}">Add from Save</button>` : ''}${fam ? `<button class="sm" data-a="m-give" data-x="${esc(g.id)}">Give from Spend</button>` : ''}${g.owner === S.me && isParent(me()) ? `<button class="sm" data-a="m-deposit" data-x="${esc(g.id)}">Add Galleons</button>` : ''}</div></div>`;
}
function parentBank(m) {
  return `<img class="hdrimg" src="img/bank-hall.webp" alt="The great hall of Gringotts" style="object-position:50% 40%"><div class="pad"><h2>Gringotts</h2><p class="muted">The kids' vaults, requests and interest are in your Professor's Office under Gringotts.</p>
  <h3>Family vault</h3>${goalsOf('family').map(g => goalCard(g, false)).map((s, i) => s.replace('<div class="row">', `<div class="row"><button class="sm" data-a="m-deposit" data-x="${esc(goalsOf('family')[i].id)}">Add Galleons</button>`)).join('') || '<p class="muted">No family goal yet.</p>'}
  <button class="soft" style="width:100%" data-a="m-goal" data-x="family">+ New family goal</button>
  <h3 style="margin-top:18px">My own savings goals</h3>${goalsOf(m.id).map(g => goalCard(g, false)).join('') || '<p class="muted">Show the kids how it\'s done!</p>'}
  <button class="soft" style="width:100%" data-a="m-goal">+ New goal for me</button></div>`;
}

// ---------- Professor's Office ----------
function officeView(m) {
  if (!isParent(m)) { S.view = 'room'; return roomView(m); }
  maybeInterest();
  const tab = S.ui.tab, nR = unreviewed().length, nQ = Object.values(S.d.requests).filter(r => r.status === 'pending').length;
  const tabs = [['review', `Sunday review${nR ? ' (' + nR + ')' : ''}`], ['assign', 'Assign chores'], ['chores', 'Chores & rooms'], ['students', 'Students'], ['bank', `Gringotts${nQ ? ' (' + nQ + ')' : ''}`], ['settings', 'Settings']];
  const body = { review: offReview, assign: offAssign, chores: offChores, students: offStudents, bank: offBank, settings: offSettings }[tab]();
  return `<img class="hdrimg" src="img/office.webp" alt="The Professor's study" style="object-position:50% 45%"><div class="office"><h2 style="margin-top:12px">Professor's Office</h2><div class="otabs">${tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-a="otab" data-x="${k}">${l}</button>`).join('')}</div>${body}</div>`;
}
function maybeInterest() {
  if (!S.d.settings.main) return; const s = settings(), mo = today().slice(0, 7); if (s.lastInterest === mo || S.interestDone) return; S.interestDone = true;
  if (s.lastInterest) { const rate = (+s.goalInterest || 0) / 100; for (const g of Object.values(S.d.goals)) { const k = S.d.members[g.owner]; if (!k || k.role !== 'kid') continue; const amt = r2(goalBal(g.id) * rate); if (amt >= .01) ledger(g.owner, 'goal', amt, `Goblin interest for ${MON[new Date().getMonth()]}`, g.id); } }
  saveSettings({ lastInterest: mo });
}
const rvKey = (mid, w) => `${w}_${mid}`;
const rvStatus = (t, st) => st?.[t.id] || (t.done ? (t.late ? 'late' : 'done') : 'not');
function calcReview(mid, week) {
  const m = S.d.members[mid], st = S.ui.rv?.[rvKey(mid, week)] || {}, ts = tasksFor(mid, week);
  const req = ts.filter(t => ['chore', 'bedroom', 'room'].includes(t.kind)).sort((a, b) => a.due - b.due), extra = ts.filter(t => ['extra', 'bonus'].includes(t.kind));
  const val = t => ({ done: 1, late: .5, not: 0 })[rvStatus(t, st)];
  const pct = req.length ? req.reduce((s, t) => s + val(t), 0) / req.length : 0, pay = r2((m.allowance || 0) * pct), b = settings().extraBonus;
  const extras = r2(extra.filter(t => t.paid).reduce((s, t) => s + val(t) * b, 0)), total = r2(pay + extras);
  const sp = m.split || { tithe: 10, save: 30, spend: 60 }, tithe = r2(total * sp.tithe / 100), save = r2(total * sp.save / 100), spend = r2(total - tithe - save);
  return { m, st, req, extra, pct, pay, extras, total, tithe, save, spend };
}
function offReview() {
  const list = unreviewed();
  if (!list.length) return `<div class="card"><h3>All caught up!</h3><p>Each Sunday, last week's chores show up here for you to check off and pay out. ${kids().length ? '' : 'Add your students first (Students tab).'}</p></div>`;
  return list.map(({ k, week }) => {
    const c = calcReview(k.id, week), key = rvKey(k.id, week);
    const row = t => { const s = rvStatus(t, c.st); return `<div class="rv"><span class="grow"><b>${esc(t.title)}</b><span class="small muted">${t.kind === 'chore' ? DAYL[t.due] : t.kind === 'room' ? 'Room pick' : t.kind === 'bedroom' ? 'Bedroom' : t.paid ? 'Paid extra' : 'Bonus quest (points)'}${t.done ? ` · checked off ${nice(t.doneAt)}` : ''}</span></span><button class="st ${s}" data-a="rvcycle" data-x="${esc(key)}|${esc(t.id)}">${{ done: '✓ Done', late: '½ Late', not: '✗ Not done' }[s]}</button></div>`; };
    return `<div class="card"><div class="row"><h3 class="grow" style="margin:0">${esc(k.name)}: week of ${nice(week)}</h3>${A.crest(k.house, 'crest sm')}</div><p class="small muted">Tap a chore to switch between done, late and not done.</p>
     ${c.req.map(row).join('')}${c.extra.length ? `<h3 style="margin-top:12px">Bonus</h3>${c.extra.map(row).join('')}` : ''}
     <div style="margin-top:12px"><b>${Math.round(c.pct * 100)}%</b> of required chores × ${money(c.m.allowance || 0)} allowance = <b>${money(c.pay)}</b>${c.extras ? ` + ${money(c.extras)} extras` : ''} = <b>${money(c.total)} Galleons</b><br><span class="small muted">Tithe ${money(c.tithe)} · Save ${money(c.save)} · Spend ${money(c.spend)}</span></div>
     <button class="house" style="width:100%;margin-top:10px" data-a="payout" data-x="${esc(k.id)}|${week}">Pay out & send owl</button></div>`;
  }).join('');
}
function offAssign() {
  const ks = kids(); if (!ks.length) return '<div class="card">Add a student first.</div>';
  const kid = S.d.members[S.ui.akid] || ks[0]; S.ui.akid = kid.id;
  const planned = {}; Object.values(S.d.plans).forEach(p => { if (p.days?.length) (planned[p.choreId] ||= []).push(p); });
  return `<div class="tabs" style="padding:0 0 8px">${ks.map(k => `<button class="${k.id === kid.id ? 'on' : ''}" data-a="akid" data-x="${esc(k.id)}">${esc(k.name)}</button>`).join('')}</div>
  <div class="card"><p class="small muted">Tap days to assign a chore to ${esc(kid.name)}. Chores nobody is assigned become bonus quests anyone can claim for points. Bedroom cleaning is automatic every week.</p>
  ${chores('chore').map(c => { const p = S.d.plans[`${kid.id}_${c.id}`], days = p?.days || [], others = (planned[c.id] || []).filter(x => x.memberId !== kid.id).map(x => S.d.members[x.memberId]?.name).filter(Boolean); const young = ageOf(kid.birthday) < (c.minAge || 0);
    return `<div class="lrow" style="display:block"><span class="grow"><b>${esc(c.title)}</b> <span class="small muted">${!inSeason(c) ? 'Out of season · ' : ''}${young ? `Age ${c.minAge}+ · ` : ''}${others.length ? 'Also: ' + esc(others.join(', ')) : days.length ? '' : 'Bonus quest when unassigned'}</span></span><div class="days" style="margin-top:6px">${DAYS.map((d, i) => `<button class="${days.includes(i) ? 'on' : ''}" data-a="aday" data-x="${esc(c.id)}|${i}" aria-label="${DAYL[i]}" aria-pressed="${days.includes(i)}">${d}</button>`).join('')}</div></div>`; }).join('')}</div>`;
}
function offChores() {
  const sec = (title, kind, note) => `<div class="card"><div class="row"><h3 class="grow" style="margin:0">${title}</h3>${kind !== 'bedroom' ? `<button class="sm" data-a="m-chore" data-x="new:${kind}">+ Add</button>` : ''}</div><p class="small muted">${note}</p>${chores(kind).map(c => `<div class="lrow"><span class="grow"><b>${esc(c.title)}</b><span class="small muted">${(c.subtasks || []).length} steps · ${c.points || ''}${c.points ? ' pts' : ''}${c.minAge ? ` · age ${c.minAge}+` : ''}${c.paid ? ' · pays extra' : ''}${c.months?.length ? ` · ${c.season === 'auto' || !c.season ? 'seasonal' : c.season}` : ''}</span></span><button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="m-chore" data-x="${esc(c.id)}">Edit</button></div>`).join('')}</div>`;
  return sec('Regular chores', 'chore', 'Assign these on the Assign tab. Unassigned ones become bonus quests.') + sec('Rooms on the house map', 'room', 'Kids pick one each week. Extra rooms pay the bonus.') + sec('Bedroom (automatic)', 'bedroom', 'Every student gets this every week.');
}
function offStudents() {
  return `<div class="row" style="margin-bottom:6px"><button data-a="m-member" data-x="new:kid">+ Add student</button><button class="soft" data-a="m-member" data-x="new:parent">+ Add professor</button></div>
  ${members().map(x => `<div class="card"><div class="row"><div style="width:56px">${x.avatarDone ? A.avatar(x.avatar, x.house, { bust: true, parent: isParent(x) }) : A.hat()}</div><div class="grow"><b>${isParent(x) ? 'Professor ' : ''}${esc(x.name)}</b><div class="small muted">${x.house ? esc(HS[x.house].name) : 'Not sorted yet'}${x.role === 'kid' ? ` · age ${ageOf(x.birthday) < 99 ? ageOf(x.birthday) : '?'} · ${money(x.allowance || 0)} G/week · ${x.points || 0} pts` : ''}</div></div></div>
   <div class="row" style="margin-top:8px"><button class="sm" data-a="m-member" data-x="${esc(x.id)}">Edit</button><button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="m-code" data-x="${esc(x.id)}">Reset ${isParent(x) ? 'PIN' : 'passcode'}</button>${x.role === 'kid' ? `<button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="m-points" data-x="${esc(x.id)}">Award points</button>` : ''}</div></div>`).join('')}`;
}
function offBank() {
  const pend = Object.values(S.d.requests).filter(r => r.status === 'pending');
  return `${pend.length ? `<div class="card"><h3>Waiting for you</h3>${pend.map(r => `<div class="lrow"><span class="grow"><b>${esc(S.d.members[r.memberId]?.name)}: ${money(r.amount)} G</b><span class="small muted">From ${esc(vaultName(r.vault, r.goalId))}${r.note ? ' · ' + esc(r.note) : ''}</span></span><button class="sm" data-a="req" data-x="${esc(r.id)}|approved">Hand it over</button><button class="sm danger" data-a="req" data-x="${esc(r.id)}|denied">Deny</button></div>`).join('')}</div>` : ''}
  ${kids().map(k => `<div class="card"><div class="row"><h3 class="grow" style="margin:0">${esc(k.name)}</h3><b>${money(totalG(k.id))} G</b></div><p class="small">Save ${money(bal(k.id, 'save'))} · Spend ${money(bal(k.id, 'spend'))} · Tithe ${money(bal(k.id, 'tithe'))}${goalsOf(k.id).map(g => ` · ${esc(g.name)} ${money(goalBal(g.id))}`).join('')}</p><button class="sm" data-a="m-spend" data-x="${esc(k.id)}">Log spending</button> <button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="m-adjust" data-x="${esc(k.id)}">Add Galleons</button></div>`).join('')}
  <div class="card"><h3>Family vault</h3>${goalsOf('family').map(g => `<div class="lrow"><span class="grow"><b>${esc(g.name)}</b><span class="small muted">${money(goalBal(g.id))} of ${money(g.target)} G</span></span><button class="sm" data-a="m-deposit" data-x="${esc(g.id)}">Add</button><button class="sm danger" data-a="delgoal" data-x="${esc(g.id)}">Remove</button></div>`).join('') || '<p class="muted">No family goal yet.</p>'}<button class="sm" data-a="m-goal" data-x="family">+ New family goal</button></div>
  <div class="card"><p class="small">Goal money earns <b>${settings().goalInterest}%</b> interest on the 1st of each month (paid when a professor opens the office). Change the rate in Settings.</p></div>`;
}
function offSettings() {
  const s = settings(), pr = s.prices || {};
  const pin = (id, base, name) => `<div class="lrow"><span class="grow">${esc(name)}</span><input style="width:90px" id="pr-${id}" type="number" min="0" value="${esc(pr[id] ?? base)}" aria-label="${esc(name)} price"></div>`;
  return `<div class="card"><h3>Money</h3><label for="st-bonus">Extra room / paid bonus (Galleons)</label><input id="st-bonus" type="number" step="0.5" min="0" value="${esc(s.extraBonus)}">
  <label for="st-cap">Paid extras allowed per week</label><input id="st-cap" type="number" min="0" value="${esc(s.extraCap)}">
  <label for="st-int">Monthly interest on savings goals (%)</label><input id="st-int" type="number" step="0.5" min="0" value="${esc(s.goalInterest)}"></div>
  <div class="card"><h3>Diagon Alley prices (house points)</h3>${Object.entries(A.PETS).map(([k, p]) => pin(k, p.price, p.name)).join('')}${Object.entries(A.OUTFITS).filter(([k]) => k !== 'robe').map(([k, p]) => pin(k, p.price, p.name)).join('')}${Object.entries(A.ACCESSORIES).map(([k, p]) => pin(k, p.price, p.name)).join('')}${Object.entries(A.DECOR).map(([k, p]) => pin(k, p.price, p.name)).join('')}</div>
  <button class="house" style="width:100%" data-a="savesettings">Save settings</button>
  ${FB ? '<div class="card"><h3>This device</h3><p class="small">Disconnecting means a professor will need the family castle email and password to use the app here again.</p><button class="danger" data-a="disconnect">Disconnect this device</button></div>' : '<div class="card"><h3>Share the app</h3><p class="small">Use this button to share the app with another Claude account.</p><claude-share></claude-share></div>'}`;
}

// ---------- modals ----------
const field = (id, lab, val = '', attrs = '') => `<label for="${id}">${lab}</label><input id="${id}" value="${esc(val)}" ${attrs}>`;
function modalHtml() {
  const M = S.modal; if (!M) return ''; const m = me(); let h = '';
  const close = '<button class="soft" style="color:var(--ink);background:#e8d6ad" data-a="close">Cancel</button>';
  const err = '<div class="err" id="m-err" aria-live="polite"></div>';
  if (M.t === 'letter') {
    const r = S.d.reviews[M.id]; if (!r) return '';
    h = `<div class="letter"><div class="seal">${esc(HS[m.house].name[0])}</div><p><em>Owl Post · week of ${nice(r.week)}</em></p><p>Dear ${esc(m.name)},</p><p>The professors have reviewed your week. You finished <b>${Math.round(r.pct * 100)}%</b> of your chores${r.pct >= 1 ? ', every single one. Outstanding!' : r.pct >= .75 ? '. Very well done!' : '. Keep going, you can do it!'}</p>
      <p>The goblins at Gringotts have placed <b>${money(r.total)} Galleons</b> in your vaults:<br>Save ${money(r.split?.save)} · Spend ${money(r.split?.spend)} · Tithe ${money(r.split?.tithe)}</p>${m.streak > 1 ? `<p>Your streak is <b>${m.streak} days</b>.</p>` : ''}<p>You now have <b>${m.points || 0}</b> house points.</p><p>Yours magically,<br><em>Professor ${esc(S.d.members[r.by]?.name || '')}</em></p></div><button class="house" style="width:100%;margin-top:14px" data-a="letter-ok" data-x="${esc(r.id)}">Thank you, Professor!</button>`;
  }
  if (M.t === 'confirmroom') { const c = S.d.chores[M.id]; h = `<h2>${esc(c.title)}</h2><p>${S.ui.mapMode === 'extra' ? `Clean this as an extra room for ${money(settings().extraBonus)} Galleons and ${c.points || 25} points?` : 'Make this your room for the week?'}</p><ul>${(c.subtasks || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul><div class="row">${close}<button class="house grow" data-a="claimroom" data-x="${esc(c.id)}">Claim it!</button></div>`; }
  if (M.t === 'buy') { const [kind, id] = M.id.split(':'); const it = kind === 'pet' ? A.PETS[id] : kind === 'outfit' ? A.OUTFITS[id] : kind === 'acc' ? A.ACCESSORIES[id] : A.DECOR[id]; const pr = price(id, it.price);
    h = `<h2>${esc(it.name)}</h2><div class="center">${kind === 'pet' ? A.pet(id, 'happy').replace('class="pet"', 'class="pet" style="width:140px;height:140px"') : ''}</div><p>Spend <b>${pr}</b> house points? You have ${m.points || 0}.</p>${kind === 'pet' ? field('m-petname', 'What will you name your pet?', '', 'maxlength="20"') : ''}${err}<div class="row">${close}<button class="house grow" data-a="buy-ok">Buy it</button></div>`; }
  if (M.t === 'move') { const opts = [['save', 'Save'], ['spend', 'Spend'], ...goalsOf(m.id).map(g => ['goal:' + g.id, g.name])];
    h = `<h2>Move Galleons</h2><p class="small muted">Tithe Galleons stay set aside for giving.</p><label for="mv-from">From</label><select id="mv-from">${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)} (${money(v.startsWith('goal') ? avail(m.id, 'goal', v.slice(5)) : avail(m.id, v))})</option>`).join('')}</select><label for="mv-to">To</label><select id="mv-to">${opts.map(([v, l], i) => `<option value="${esc(v)}" ${i === 1 ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${field('mv-amt', 'How many Galleons?', '', 'type="number" min="0" step="0.25" inputmode="decimal"')}${err}<div class="row">${close}<button class="house grow" data-a="move-ok">Move</button></div>`; }
  if (M.t === 'withdraw') { const opts = [['spend', 'Spend'], ['tithe', 'Tithe (for giving)'], ['save', 'Save'], ...goalsOf(m.id).map(g => ['goal:' + g.id, g.name])];
    h = `<h2>Take Galleons out</h2><p class="small muted">A professor will hand you the real money.</p><label for="wd-from">From</label><select id="wd-from">${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)} (${money(v.startsWith('goal') ? avail(m.id, 'goal', v.slice(5)) : avail(m.id, v))})</option>`).join('')}</select>${field('wd-amt', 'How many Galleons?', '', 'type="number" min="0" step="0.25" inputmode="decimal"')}${field('wd-note', 'What is it for?', '', 'maxlength="60"')}${err}<div class="row">${close}<button class="house grow" data-a="withdraw-ok">Send request</button></div>`; }
  if (M.t === 'goal') h = `<h2>${M.owner === 'family' ? 'New family goal' : 'New savings goal'}</h2>${field('g-name', 'What are you saving for?', '', 'maxlength="40"')}${field('g-target', 'How many Galleons do you need?', '', 'type="number" min="1" inputmode="decimal"')}${err}<div class="row">${close}<button class="house grow" data-a="goal-ok">Create goal</button></div>`;
  if (M.t === 'togoal' || M.t === 'give' || M.t === 'deposit') { const g = S.d.goals[M.id]; const from = M.t === 'togoal' ? 'save' : 'spend';
    h = `<h2>${esc(g.name)}</h2><p>${M.t === 'deposit' ? 'Add Galleons to this goal.' : `You have ${money(avail(m.id, from))} in ${from === 'save' ? 'Save' : 'Spend'}.`}</p>${field('t-amt', 'How many Galleons?', '', 'type="number" min="0" step="0.25" inputmode="decimal"')}${err}<div class="row">${close}<button class="house grow" data-a="togoal-ok">${M.t === 'give' ? 'Give' : 'Add'}</button></div>`; }
  if (M.t === 'chore') { const c = M.id.startsWith('new:') ? { kind: M.id.slice(4), subtasks: [], points: M.id.endsWith('room') ? 25 : 15 } : S.d.chores[M.id];
    h = `<h2>${M.id.startsWith('new:') ? 'New ' + (c.kind === 'room' ? 'room' : 'chore') : 'Edit'}</h2>${field('c-title', 'Name', c.title || '', 'maxlength="60"')}<label for="c-steps">Steps (one per line)</label><textarea id="c-steps">${esc((c.subtasks || []).join('\n'))}</textarea>
     ${c.kind !== 'bedroom' ? field('c-pts', c.kind === 'room' ? 'House points as an extra room' : 'House points as a bonus quest', c.points ?? 15, 'type="number" min="0"') : ''}${c.kind === 'chore' ? field('c-age', 'Minimum age (0 for any age)', c.minAge || 0, 'type="number" min="0" max="18"') + `<label><input type="checkbox" id="c-paid" style="width:auto;min-height:0" ${c.paid ? 'checked' : ''}> Pays the extra-room bonus when claimed as a bonus quest</label>
     <label for="c-season">Season</label><select id="c-season">${[['auto', 'Automatic by month'], ['on', 'Always on'], ['off', 'Off']].map(([v, l]) => `<option value="${v}" ${(c.season || 'auto') === v ? 'selected' : ''}>${l}</option>`).join('')}</select><label>Months (leave all off for all year)</label><div class="days">${MON.map((mo, i) => `<button class="${(c.months || []).includes(i + 1) ? 'on' : ''}" data-a="cmonth" data-x="${i + 1}">${mo}</button>`).join('')}</div>` : ''}
     ${err}<div class="row" style="margin-top:12px">${!M.id.startsWith('new:') && c.kind !== 'bedroom' ? `<button class="danger" data-a="chore-del">Delete</button>` : ''}${close}<button class="house grow" data-a="chore-ok">Save</button></div>`; }
  if (M.t === 'member') { const x = M.id.startsWith('new:') ? { role: M.id.slice(4), allowance: 5, split: { tithe: 10, save: 30, spend: 60 } } : S.d.members[M.id]; const kid = x.role === 'kid', sp = x.split || {};
    h = `<h2>${M.id.startsWith('new:') ? (kid ? 'New student' : 'New professor') : 'Edit ' + esc(x.name)}</h2>${field('mb-name', 'Name', x.name || '', 'maxlength="24"')}
     ${kid ? field('mb-bday', 'Birthday', x.birthday || '', 'type="date"') + field('mb-allow', 'Weekly allowance (Galleons = dollars)', x.allowance ?? 5, 'type="number" min="0" step="0.5"') + `<label>Vault split (%, adds up to 100)</label><div class="grid3"><div>${field('mb-t', 'Tithe', sp.tithe ?? 10, 'type="number" min="0" max="100"')}</div><div>${field('mb-s', 'Save', sp.save ?? 30, 'type="number" min="0" max="100"')}</div><div>${field('mb-p', 'Spend', sp.spend ?? 60, 'type="number" min="0" max="100"')}</div></div>` : ''}
     ${M.id.startsWith('new:') ? (kid ? `<label>Secret symbols (tap 4)</label><div class="dots">${[0, 1, 2, 3].map(i => `<span style="border-color:#8a6a3a">${M.code?.[i] ? A.sym(M.code[i]) : ''}</span>`).join('')}</div><div class="symgrid" style="grid-template-columns:repeat(3,minmax(0,70px))">${Object.keys(A.SYMBOLS).map(k => `<button data-a="mcode" data-x="${k}" aria-label="${k}" style="height:66px;background:#fffaf0">${A.sym(k)}</button>`).join('')}</div><button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="mcode" data-x="">Clear</button>` : field('mb-pin', '6-digit PIN', '', 'inputmode="numeric" maxlength="6" autocomplete="off"')) : ''}
     ${!M.id.startsWith('new:') ? `<label for="mb-house">House</label><select id="mb-house">${Object.values(HS).map(H => `<option value="${H.key}" ${x.house === H.key ? 'selected' : ''}>${H.name}</option>`).join('')}<option value="">Let them take the Sorting quiz again</option></select>` : ''}
     ${err}<div class="row" style="margin-top:12px">${!M.id.startsWith('new:') && M.id !== S.me ? '<button class="danger" data-a="member-del">Remove</button>' : ''}${close}<button class="house grow" data-a="member-ok">Save</button></div>`; }
  if (M.t === 'code') { const x = S.d.members[M.id];
    h = `<h2>Reset ${esc(x.name)}'s ${isParent(x) ? 'PIN' : 'symbols'}</h2>${isParent(x) ? field('rc-pin', 'New 6-digit PIN', '', 'inputmode="numeric" maxlength="6" autocomplete="off"') : `<div class="dots">${[0, 1, 2, 3].map(i => `<span style="border-color:#8a6a3a">${M.code?.[i] ? A.sym(M.code[i]) : ''}</span>`).join('')}</div><div class="symgrid" style="grid-template-columns:repeat(3,minmax(0,70px))">${Object.keys(A.SYMBOLS).map(k => `<button data-a="mcode" data-x="${k}" aria-label="${k}" style="height:66px;background:#fffaf0">${A.sym(k)}</button>`).join('')}</div><button class="sm soft" style="color:var(--ink);background:#e8d6ad" data-a="mcode" data-x="">Clear</button>`}${err}<div class="row" style="margin-top:12px">${close}<button class="house grow" data-a="code-ok">Save</button></div>`; }
  if (M.t === 'points') { const x = S.d.members[M.id]; h = `<h2>Award points to ${esc(x.name)}</h2><p>${esc(x.name)} has ${x.points || 0} points.</p><div class="row">${[5, 10, 20, -10].map(n => `<button class="sm ${n < 0 ? 'danger' : ''}" data-a="pts" data-x="${n}">${n > 0 ? '+' : ''}${n}</button>`).join('')}</div>${field('pt-n', 'Or type an amount (use - to take away)', '', 'type="number"')}${err}<div class="row" style="margin-top:12px">${close}<button class="house grow" data-a="pts" data-x="">Award</button></div>`; }
  if (M.t === 'spend' || M.t === 'adjust') { const x = S.d.members[M.id];
    h = `<h2>${M.t === 'spend' ? 'Log spending' : 'Add Galleons'} for ${esc(x.name)}</h2><label for="sp-v">Vault</label><select id="sp-v">${[['spend', 'Spend'], ['save', 'Save'], ['tithe', 'Tithe']].map(([v, l]) => `<option value="${v}">${l} (${money(bal(x.id, v))})</option>`).join('')}</select>${field('sp-amt', 'Galleons', '', 'type="number" min="0" step="0.25" inputmode="decimal"')}${field('sp-note', 'Note', M.t === 'adjust' ? 'Gift' : '', 'maxlength="60"')}${err}<div class="row" style="margin-top:12px">${close}<button class="house grow" data-a="spend-ok">Save</button></div>`; }
  const fresh = S.modal !== S.lastModal; S.lastModal = S.modal;
  return `<div class="modal" data-a="backdrop"><div class="sheet${fresh ? ' in' : ''}" role="dialog" aria-modal="true">${h}</div></div>`;
}
const mErr = t => { const e = $('#m-err'); if (e) e.textContent = t; sfx('bad'); };
const num = id => { const v = parseFloat($('#' + id)?.value); return isNaN(v) ? null : v; };
const val = id => ($('#' + id)?.value || '').trim();

// ---------- actions ----------
const go = v => { S.view = v; S.modal = null; window.scrollTo(0, 0); render(); };
const ACT = {
  async connect() {
    const e = $('#cn-err'), em = val('cn-email'), pw = $('#cn-pass').value;
    if (!em || !pw) return e.textContent = 'Enter the email and password.';
    e.textContent = 'Connecting…';
    try { await firebase.auth().signInWithEmailAndPassword(em, pw); S.needConnect = false; render(); S.onConnected?.(); }
    catch (x) { e.textContent = /network/i.test(x.code || '') ? 'No internet connection. Try again.' : 'That email or password didn\'t work.'; }
  },
  async disconnect() { if (!S.sureDisc) { S.sureDisc = true; return toast('Tap Disconnect again to confirm.'); } await firebase.auth().signOut(); location.reload(); },
  async setup() {
    const n = val('su-name'), p = val('su-pin'), p2 = val('su-pin2'), e = $('#su-err');
    if (!n) return e.textContent = 'Enter your name.'; if (!/^\d{6}$/.test(p)) return e.textContent = 'The PIN must be 6 digits.'; if (p !== p2) return e.textContent = 'The two PINs don\'t match.';
    if (window.CASTLE_SEED && !Object.keys(S.d.chores).length) { e.textContent = 'Stocking the castle with your chores…'; for (const [path, doc] of Object.entries(window.CASTLE_SEED)) await S.db.doc(path).set(doc).catch(fail); }
    const id = uid(); await put('members', id, { name: n, role: 'parent', pin: p, created: Date.now() });
    if (!S.d.settings.main) saveSettings({});
    S.me = id; S.view = 'room'; render();
  },
  pick(id) { S.ui.pick = id; S.ui.code = []; S.view = 'code'; sfx('tap'); render(); },
  'back-title'() { S.view = 'title'; render(); },
  sym(k) { const c = S.ui.code ||= []; if (c.length >= 4) return; c.push(k); sfx('tap'); S.ui.shake = false; if (c.length === 4) return checkCode(); render(); },
  'sym-clear'() { S.ui.code = []; render(); },
  pin(n) { const c = S.ui.code ||= []; if (n === '⌫') c.pop(); else if (c.length < 6) c.push(n); sfx('tap'); S.ui.shake = false; if (c.length === 6) return checkCode(); render(); },
  logout() { S.me = null; S.view = 'title'; S.ui = { tab: 'review', shop: 'pets' }; S.modal = null; render(); },
  answer(k) { const st = S.ui.sort; st.sc[k] += 1; st.i++; sfx('tap'); render(); },
  'sort-again'() { const st = S.ui.sort; st.idx = (st.idx + 1) % 4; sfx('magic'); render(); },
  async 'sort-yes'() { const st = S.ui.sort, k = st.rank[st.idx]; S.ui.sort = null; await upd('members', S.me, { house: k }); celebrate(); },
  av(x) { const [k, v] = x.split(':'); S.ui.av[k] = ['skin', 'hairColor', 'eyes', 'glasses'].includes(k) ? +v : v === 'true' ? true : v === 'false' ? false : v; sfx('tap'); render(); },
  async 'av-save'() { const a = S.ui.av; S.ui.av = null; await upd('members', S.me, { avatar: a, avatarDone: true }); S.view = 'room'; celebrate(); },
  go(v) { if (v === 'avatar') S.ui.av = null; sfx('tap'); go(v); },
  office(t) { S.ui.tab = t; go('office'); },
  snd() { SND.fx = !SND.fx; try { localStorage.setItem('hw-fx', SND.fx ? '1' : '0'); } catch (e) { } render(); },
  mus() { ctx(); music(!SND.music); render(); },
  quests() { go(isParent(me()) ? 'office' : 'quests'); },
  alley() { go('alley'); },
  task(id) { S.ui.task = id; sfx('tap'); go('task'); },
  step(i) { const t = S.d.tasks[S.ui.task]; const ck = [...(t.checks || [])]; ck[+i] = !ck[+i]; sfx(ck[+i] ? 'tap' : 'bad'); upd('tasks', t.id, { checks: ck }); },
  timer(k) { TIMERS[k] = Date.now() + 180000; sfx('magic'); render(); },
  async finish() {
    const t = S.d.tasks[S.ui.task], m = me(); if (!t || t.done) return;
    const late = today() > dueDate(t);
    await upd('tasks', t.id, { done: true, doneAt: today(), late, pointsGiven: t.points });
    const patch = { points: (m.points || 0) + t.points }, b = new Set(m.badges || []); b.add('first');
    const todayDue = myTasks(m.id).filter(x => x.week === W() && x.due === dow() && x.kind === 'chore');
    if (todayDue.length && todayDue.every(x => x.id === t.id || x.done) && m.streakDay !== today()) { patch.streak = m.streakDay === addDays(today(), -1) ? (m.streak || 0) + 1 : 1; patch.streakDay = today(); if (patch.streak >= 7) b.add('prefect'); }
    if (t.kind === 'room' || t.kind === 'extra') { const rc = new Set(m.roomsCleaned || []); rc.add(t.choreId); patch.roomsCleaned = [...rc]; if (rc.size >= 5) b.add('explorer'); }
    patch.badges = [...b]; await upd('members', m.id, patch);
    celebrate(); toast(`+${t.points} house points!${late ? ' (Done late: counts for half.)' : ''}`); go('quests');
  },
  async giveback() {
    const t = S.d.tasks[S.ui.task]; if (!t || t.done) return;
    if (S.ui.giveSure !== t.id) { S.ui.giveSure = t.id; return toast(t.kind === 'room' ? 'Tap again to choose a different room.' : 'Tap again to give it back. Someone else can claim it.'); }
    S.ui.giveSure = null; const kind = t.kind; await del('tasks', t.id); sfx('tap');
    if (kind === 'room') { S.ui.mapMode = 'room'; go('map'); } else { toast('Quest given back.'); go('quests'); }
  },
  async undo() { const t = S.d.tasks[S.ui.task]; await upd('tasks', t.id, { done: false, doneAt: null, late: false, pointsGiven: 0 }); addPoints(t.memberId, -(t.pointsGiven || 0)); },
  map(mode) { S.ui.mapMode = mode; go('map'); },
  pickroom(id) { S.modal = { t: 'confirmroom', id }; sfx('tap'); render(); },
  async claimroom(id) {
    const m = me(), w = W(), mode = S.ui.mapMode, c = S.d.chores[id], key = `${w}_room_${id}`;
    if (mode === 'room' && weeklyRoom(m.id)) return go('quests');
    if (mode === 'extra' && paidThisWeek(m.id) >= settings().extraCap) return toast('No paid extras left this week.');
    const snap = await S.db.doc('tasks/' + key).get().catch(() => null);
    if (snap?.exists) { S.modal = null; toast('Oh no, someone just claimed that room!'); return render(); }
    await put('tasks', key, mk(m.id, c, mode === 'extra' ? 'extra' : 'room', 6, w));
    celebrate(); S.ui.task = key; go('task');
  },
  async claim(id) {
    const m = me(), w = W(), c = S.d.chores[id], key = `${w}_bonus_${id}`;
    if (c.paid && paidThisWeek(m.id) >= settings().extraCap) return toast('No paid extras left this week. You can still do other bonus quests!');
    const snap = await S.db.doc('tasks/' + key).get().catch(() => null);
    if (snap?.exists) return toast('Someone already claimed that one!');
    await put('tasks', key, mk(m.id, c, 'bonus', 6, w)); sfx('magic'); S.ui.task = key; go('task');
  },
  shop(k) { S.ui.shop = k; sfx('tap'); render(); },
  buy(x) { S.modal = { t: 'buy', id: x }; sfx('tap'); render(); },
  async 'buy-ok'() {
    const m = me(), [kind, id] = S.modal.id.split(':'), it = kind === 'pet' ? A.PETS[id] : kind === 'outfit' ? A.OUTFITS[id] : kind === 'acc' ? A.ACCESSORIES[id] : A.DECOR[id], pr = price(id, it.price);
    if ((m.points || 0) < pr) return mErr('Not enough house points yet.');
    const patch = { points: (m.points || 0) - pr };
    if (kind === 'pet') { const nm = val('m-petname'); if (!nm) return mErr('Give your pet a name first.'); patch.pet = { kind: id, name: nm }; patch.badges = [...new Set([...(m.badges || []), 'petowner'])]; }
    else { patch.owned = [...new Set([...(m.owned || []), id])]; if (kind === 'outfit') patch.avatar = { ...(m.avatar || {}), outfit: id }; if (kind === 'acc') patch.avatar = id === 'wand' ? { ...(m.avatar || {}), wand: true } : { ...(m.avatar || {}), acc: id }; }
    await upd('members', m.id, patch); S.modal = null; sfx('coin'); celebrate(); toast(kind === 'pet' ? `${patch.pet.name} is waiting in your common room!` : 'Bought!'); if (kind === 'pet' || kind === 'decor') go('room'); else render();
  },
  wearacc(k) { const m = me(), a = { ...(m.avatar || {}) }; if (k === 'wand') a.wand = !a.wand; else a.acc = a.acc === k ? 'none' : k; upd('members', m.id, { avatar: a }); sfx('magic'); },
  wear(k) { const m = me(); upd('members', m.id, { avatar: { ...(m.avatar || {}), outfit: k } }); sfx('magic'); },
  'm-move'() { S.modal = { t: 'move' }; render(); },
  'm-withdraw'() { S.modal = { t: 'withdraw' }; render(); },
  'm-goal'(owner) { S.modal = { t: 'goal', owner: owner || S.me }; render(); },
  'm-togoal'(id) { S.modal = { t: 'togoal', id }; render(); },
  'm-give'(id) { S.modal = { t: 'give', id }; render(); },
  'm-deposit'(id) { S.modal = { t: 'deposit', id }; render(); },
  async 'move-ok'() {
    const m = me(), f = val('mv-from'), to = val('mv-to'), a = r2(num('mv-amt'));
    if (f === to) return mErr('Choose two different vaults.'); if (!(a > 0)) return mErr('Enter how many Galleons.');
    const [fv, fg] = f.split(':'), [tv, tg] = to.split(':'); if (a > avail(m.id, fv, fg)) return mErr('There aren\'t that many Galleons in that vault.');
    await ledger(m.id, fv, -a, `Moved to ${vaultName(tv, tg)}`, fg); await ledger(m.id, tv, a, `Moved from ${vaultName(fv, fg)}`, tg);
    S.modal = null; sfx('coin'); render();
  },
  async 'withdraw-ok'() {
    const m = me(), f = val('wd-from'), a = r2(num('wd-amt')), [v, g] = f.split(':');
    if (!(a > 0)) return mErr('Enter how many Galleons.'); if (a > avail(m.id, v, g)) return mErr('There aren\'t that many Galleons in that vault.');
    await put('requests', uid(), { memberId: m.id, vault: v, goalId: g || null, amount: a, note: val('wd-note'), status: 'pending', ts: Date.now() });
    S.modal = null; sfx('chime'); toast('Your request flew off to the professors!'); render();
  },
  async 'goal-ok'() {
    const n = val('g-name'), t = r2(num('g-target')); if (!n) return mErr('Name your goal.'); if (!(t > 0)) return mErr('Enter how many Galleons you need.');
    const owner = S.modal.owner; await put('goals', uid(), { owner, name: n, target: t, created: Date.now() });
    const m = me(); if (!isParent(m)) upd('members', m.id, { badges: [...new Set([...(m.badges || []), 'saver'])] });
    S.modal = null; celebrate(); render();
  },
  async 'togoal-ok'() {
    const m = me(), M = S.modal, g = S.d.goals[M.id], a = r2(num('t-amt')); if (!(a > 0)) return mErr('Enter how many Galleons.');
    if (M.t === 'deposit') { await ledger(g.owner, 'goal', a, 'Added by Professor ' + m.name, g.id); }
    else { const from = M.t === 'togoal' ? 'save' : 'spend'; if (a > avail(m.id, from)) return mErr('There aren\'t that many Galleons there.');
      await ledger(m.id, from, -a, (M.t === 'give' ? 'Gave to ' : 'Saved toward ') + g.name); await ledger(g.owner === 'family' ? 'family' : m.id, 'goal', a, M.t === 'give' ? `${m.name} added ${money(a)} G` : 'Added from Save', g.id);
      if (M.t === 'give') upd('members', m.id, { badges: [...new Set([...(m.badges || []), 'generous'])] }); }
    S.modal = null; sfx('coin'); celebrate(); render();
  },
  'letter-ok'(id) { const m = me(); upd('members', m.id, { lettersSeen: [...(m.lettersSeen || []), id].slice(-30) }); S.modal = null; render(); },
  otab(k) { S.ui.tab = k; sfx('tap'); render(); },
  rvcycle(x) { const [key, tid] = x.split('|'), t = S.d.tasks[tid]; const st = (S.ui.rv ||= {})[key] ||= {}; const cur = rvStatus(t, st); st[tid] = { done: 'late', late: 'not', not: 'done' }[cur]; sfx('tap'); render(); },
  async payout(x) {
    const [mid, week] = x.split('|'), c = calcReview(mid, week), key = rvKey(mid, week);
    let dp = 0; const statuses = {};
    for (const t of [...c.req, ...c.extra]) { const s = rvStatus(t, c.st); statuses[t.id] = s; dp += (s === 'not' ? 0 : t.points) - (t.pointsGiven || 0); }
    const note = `Allowance: week of ${nice(week)}`;
    for (const [v, a] of [['tithe', c.tithe], ['save', c.save], ['spend', c.spend]]) if (a) await ledger(mid, v, a, note);
    await put('reviews', key, { week, memberId: mid, pct: c.pct, pay: c.pay, extras: c.extras, total: c.total, split: { tithe: c.tithe, save: c.save, spend: c.spend }, statuses, by: S.me, at: today() });
    if (dp) await addPoints(mid, dp);
    if (S.ui.rv) delete S.ui.rv[key];
    sfx('coin'); toast(`${money(c.total)} Galleons sent to ${c.m.name}'s vaults. An owl is on its way!`); render();
  },
  akid(id) { S.ui.akid = id; render(); },
  async aday(x) {
    const [cid, d] = x.split('|'), day = +d, mid = S.ui.akid, pid = `${mid}_${cid}`, p = S.d.plans[pid], days = new Set(p?.days || []), w = W();
    const removing = days.has(day); removing ? days.delete(day) : days.add(day);
    const list = [...days].sort();
    if (removing) { const tk = S.d.tasks[`${w}_${mid}_${cid}_${day}`]; if (tk && !tk.done && day >= dow()) del('tasks', tk.id); }
    if (list.length) await put('plans', pid, { memberId: mid, choreId: cid, days: list, editWeek: w, editDay: dow() });
    else await del('plans', pid);
    sfx('tap');
  },
  'm-chore'(id) { const c = S.d.chores[id]; S.modal = { t: 'chore', id, months: [...(c?.months || [])] }; render(); },
  cmonth(n) { const ms = new Set(S.modal.months); ms.has(+n) ? ms.delete(+n) : ms.add(+n); S.modal.months = [...ms].sort((a, b) => a - b); const b = document.querySelector(`[data-a="cmonth"][data-x="${n}"]`); b?.classList.toggle('on'); },
  async 'chore-ok'() {
    const M = S.modal, isNew = M.id.startsWith('new:'), old = isNew ? { kind: M.id.slice(4) } : S.d.chores[M.id];
    const title = val('c-title'); if (!title) return mErr('Give it a name.');
    const doc = { ...old, title, subtasks: $('#c-steps').value.split('\n').map(s => s.trim()).filter(Boolean) };
    if (old.kind !== 'bedroom') doc.points = num('c-pts') ?? 15;
    if (old.kind === 'chore') { doc.minAge = num('c-age') || 0; doc.paid = $('#c-paid').checked; doc.season = val('c-season'); doc.months = M.months; }
    delete doc.id; const id = isNew ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + uid().slice(-4) : M.id;
    if (isNew) doc.order = 50; await put('chores', id, doc); S.modal = null; render();
  },
  async 'chore-del'() { const id = S.modal.id; for (const p of Object.values(S.d.plans)) if (p.choreId === id) await del('plans', p.id); await del('chores', id); S.modal = null; render(); },
  'm-member'(id) { S.modal = { t: 'member', id, code: [] }; render(); },
  mcode(k) { const c = S.modal.code ||= []; if (!k) c.length = 0; else if (c.length < 4) c.push(k); sfx('tap'); keepFields(render); },
  async 'member-ok'() {
    const M = S.modal, isNew = M.id.startsWith('new:'), old = isNew ? { role: M.id.slice(4), points: 0 } : S.d.members[M.id], kid = old.role === 'kid';
    const name = val('mb-name'); if (!name) return mErr('Enter a name.');
    const doc = { ...old, name }; delete doc.id;
    if (kid) { const t = num('mb-t') ?? 0, s = num('mb-s') ?? 0, p = num('mb-p') ?? 0; if (Math.round(t + s + p) !== 100) return mErr('The vault split must add up to 100%.'); doc.birthday = val('mb-bday'); doc.allowance = r2(num('mb-allow') ?? 0); doc.split = { tithe: t, save: s, spend: p }; }
    if (isNew) { if (kid) { if ((M.code || []).length !== 4) return mErr('Tap 4 secret symbols.'); doc.code = M.code; } else { const p = val('mb-pin'); if (!/^\d{6}$/.test(p)) return mErr('The PIN must be 6 digits.'); doc.pin = p; } doc.created = Date.now(); }
    else { const h = val('mb-house'); if (h !== (old.house || '')) doc.house = h || null; }
    await put('members', isNew ? uid() : M.id, doc); S.modal = null; toast(isNew ? `${name} has joined the castle!` : 'Saved'); render();
  },
  async 'member-del'() { const x = S.d.members[S.modal.id]; if (S.modal.sure !== true) { S.modal.sure = true; return mErr(`Tap Remove again to remove ${x.name} for good.`); } await del('members', x.id); for (const p of Object.values(S.d.plans)) if (p.memberId === x.id) await del('plans', p.id); S.modal = null; render(); },
  'm-code'(id) { S.modal = { t: 'code', id, code: [] }; render(); },
  async 'code-ok'() { const x = S.d.members[S.modal.id]; if (isParent(x)) { const p = val('rc-pin'); if (!/^\d{6}$/.test(p)) return mErr('The PIN must be 6 digits.'); await upd('members', x.id, { pin: p }); } else { if ((S.modal.code || []).length !== 4) return mErr('Tap 4 symbols.'); await upd('members', x.id, { code: S.modal.code }); } S.modal = null; toast('Passcode reset.'); render(); },
  'm-points'(id) { S.modal = { t: 'points', id }; render(); },
  async pts(n) { const v = n ? +n : num('pt-n'); if (!v) return mErr('Enter an amount.'); await addPoints(S.modal.id, v); S.modal = null; sfx('chime'); toast(`${v > 0 ? '+' : ''}${v} house points`); render(); },
  'm-spend'(id) { S.modal = { t: 'spend', id }; render(); },
  'm-adjust'(id) { S.modal = { t: 'adjust', id }; render(); },
  async 'spend-ok'() { const M = S.modal, a = r2(num('sp-amt')), v = val('sp-v'); if (!(a > 0)) return mErr('Enter an amount.'); if (M.t === 'spend' && a > bal(M.id, v)) return mErr('Not enough in that vault.'); await ledger(M.id, v, M.t === 'spend' ? -a : a, val('sp-note') || (M.t === 'spend' ? 'Spent' : 'Added')); S.modal = null; sfx('coin'); render(); },
  async req(x) {
    const [id, st] = x.split('|'), r = S.d.requests[id];
    if (st === 'approved') { const have = r.vault === 'goal' ? goalBal(r.goalId) : bal(r.memberId, r.vault); if (r.amount > have) return toast('Not enough Galleons in that vault anymore.'); await ledger(r.memberId, r.vault, -r.amount, r.note || 'Taken out', r.goalId); }
    await upd('requests', id, { status: st, by: S.me }); sfx(st === 'approved' ? 'coin' : 'tap');
  },
  async delgoal(id) { const g = S.d.goals[id]; if (goalBal(id) > 0) return toast('Empty this goal first (it still holds Galleons).'); await del('goals', g.id); },
  async savesettings() {
    const prices = {}; for (const k of [...Object.keys(A.PETS), ...Object.keys(A.OUTFITS), ...Object.keys(A.ACCESSORIES), ...Object.keys(A.DECOR)]) { const v = num('pr-' + k); if (v != null) prices[k] = v; }
    await saveSettings({ extraBonus: num('st-bonus') ?? 2, extraCap: num('st-cap') ?? 2, goalInterest: num('st-int') ?? 0, prices }); toast('Settings saved'); render();
  },
  close() { S.modal = null; render(); },
  backdrop(_, el, ev) { if (ev.target === el && S.modal?.t !== 'letter') { S.modal = null; render(); } },
};
function keepFields(fn) { const vals = {}; document.querySelectorAll('.modal input,.modal select,.modal textarea').forEach(e => vals[e.id] = e.type === 'checkbox' ? e.checked : e.value); fn(); for (const [id, v] of Object.entries(vals)) { const e = document.getElementById(id); if (e) e.type === 'checkbox' ? e.checked = v : e.value = v; } }
function checkCode() {
  const m = S.d.members[S.ui.pick], c = S.ui.code;
  const ok = isParent(m) ? c.join('') === m.pin : JSON.stringify(c) === JSON.stringify(m.code || []);
  if (ok) { S.me = m.id; S.view = 'room'; S.ui.code = []; S.ui.sort = null; S.ui.av = null; sfx('magic'); render(); sparkles(innerWidth / 2, innerHeight / 2, 24); }
  else { S.ui.shake = true; S.ui.code = []; sfx('bad'); render(); }
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (el && !el.disabled) { const f = ACT[el.dataset.a]; if (f) { if (el.dataset.a !== 'backdrop') ev.preventDefault(); f(el.dataset.x, el, ev); } return; }
  const fx = ev.target.closest('[data-fx]'); const act = ev.target.closest('[data-act]');
  if (act) { ACT[act.dataset.act]?.(); return; }
  if (fx) { const k = fx.dataset.fx + '-go', tgt = fx.dataset.fx === 'fire' ? fx.closest('.room') || fx : fx; tgt.classList.remove(k); void tgt.offsetWidth; tgt.classList.add(k); setTimeout(() => tgt.classList.remove(k), 1800); sfx(fx.dataset.fx === 'fire' ? 'fire' : fx.dataset.fx === 'spark' ? 'tap' : 'magic'); sparkles(ev.clientX, ev.clientY, fx.dataset.fx === 'spark' ? 8 : 14); if (fx.dataset.fx === 'fire' || fx.dataset.fx === 'stars') { const c = document.querySelector('.candles'); c?.classList.add('candles-go'); setTimeout(() => c?.classList.remove('candles-go'), 1700); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.modal && S.modal.t !== 'letter') { S.modal = null; render(); } if (e.key === 'Enter' && e.target.matches?.('.modal input')) { const b = document.querySelector('.modal .house.grow'); b?.click(); } });

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ me: S.me, view: S.view }));
hot?.ready ? hot.ready(d => boot(d)) : boot(hot?.data);
}
