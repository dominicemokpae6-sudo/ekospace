// Eko Space — app shell: router, views, quiz engine, gamification.
import { Viewer } from './viewer.js';
import { mount } from './features.js';

const D = window.EDU;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view');

/* ---------------- auto-detected models ----------------
   scan_models.py lists every .glb in models/<subject>/. Files found are live;
   new files get a model card made for them automatically.                    */
if (Array.isArray(window.EDU_FOUND)) {
  const found = new Set(window.EDU_FOUND.map(f => f.file));
  D.models.forEach(m => m.ready = found.has(m.file));
  window.EDU_FOUND.forEach(({ subject, file }) => {
    if (D.models.some(m => m.file === file)) return;
    const base = file.split('/').pop().replace(/\.(glb|gltf)$/i, '');
    if (!D.subjects[subject]) D.subjects[subject] = { name: subject.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), emoji: '🧊', topics: [] };
    D.models.push({
      id: `${subject}-${base}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      name: base.replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      subject, file, ready: true, emoji: D.subjects[subject].emoji,
      blurb: `3D model for ${D.subjects[subject].name}. Drag to spin, scroll to zoom.`, facts: []
    });
  });
}

/* ---------------- state (localStorage) ---------------- */
const KEY = 'eko.v1';
const S = Object.assign({ xp: 0, streak: 0, lastDay: null, vibe: 0, examDate: '', done: {}, history: [] },
  JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('eduar.v1') || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const VIBES = [
  { name: 'Aurora',      a: '#7cf7ff', b: '#a78bfa' },
  { name: 'Sunset Glass', a: '#ffb86b', b: '#ff5fa2' },
  { name: 'Mint Fizz',   a: '#6dffb3', b: '#38bdf8' },
  { name: 'Berry Pop',   a: '#ff7ad9', b: '#7c6cff' },
];
function applyVibe() {
  const v = VIBES[S.vibe % VIBES.length];
  document.documentElement.style.setProperty('--accent', v.a);
  document.documentElement.style.setProperty('--accent2', v.b);
  viewers.forEach(x => x.setAccent(v.a));
}
$('#vibeBtn').onclick = () => { S.vibe = (S.vibe + 1) % VIBES.length; save(); applyVibe(); toast(`Vibe: ${VIBES[S.vibe].name} 🎨`); };

function bumpStreak() {
  const today = new Date().toDateString();
  if (S.lastDay === today) return;
  const y = new Date(Date.now() - 864e5).toDateString();
  S.streak = S.lastDay === y ? S.streak + 1 : 1;
  S.lastDay = today; save();
}
function addXP(n) { S.xp += n; bumpStreak(); save(); renderStats(); }
function renderStats() { $('#xp').textContent = S.xp; $('#streak').textContent = S.streak; }
const level = () => Math.floor(Math.sqrt(S.xp / 20)) + 1;

/* ---------------- ui helpers ---------------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

function confetti() {
  const c = $('#confetti'), x = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight;
  const cols = [accent(), '#fff', '#ff4fd8', '#38e1ff', '#ffb23d'];
  const P = Array.from({ length: 160 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 3, c: pick(cols), a: Math.random() * 6 }));
  let f = 0;
  (function step() {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += .45; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .5); x.restore(); });
    if (f++ < 140) requestAnimationFrame(step); else x.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------------- viewers lifecycle ---------------- */
let viewers = [];
function mountViewer(el, model, opts) {
  const v = new Viewer(el, { accent: accent(), ...opts });
  viewers.push(v);
  if (model?.ready) {
    el.classList.add('loading');
    v.load(model.file, p => el.style.setProperty('--p', p))
      .then(() => el.classList.remove('loading'))
      .catch(() => { el.classList.remove('loading'); el.classList.add('missing'); });
  } else v.showPlaceholder();
  return v;
}
function killViewers() { viewers.forEach(v => v.dispose()); viewers = []; }

/* ---------------- router ---------------- */
let quizTimer;
const routes = {
  '': home, 'lab': lab, 'track': track, 'subject': subject, 'exam': exam, 'quiz': quizRoute,
};
function router() {
  clearInterval(quizTimer);
  killViewers();
  const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/');
  (routes[name] || home)(...args.map(decodeURIComponent));
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === ({ subject: 'track', quiz: 'exam', class: 'classes', scheme: 'classes', lesson: 'classes', test: 'classes' }[name] || name || 'home')));
  view.focus({ preventScroll: true }); scrollTo(0, 0);
}
addEventListener('hashchange', router);

/* ---------------- HOME ---------------- */
function home() {
  const fish = D.models.find(m => m.id === 'tilapia');
  const days = S.examDate ? Math.ceil((new Date(S.examDate) - new Date()) / 864e5) : null;
  view.innerHTML = `
  <section class="hero">
    <div class="hero-copy">
      <span class="pill">✦ Eko Space · lvl ${level()}</span>
      <h1>Study in <span class="grad">3D.</span><br>Pass with <span class="scribble">vibes.</span></h1>
      <p class="sub">Spin real 3D models, speed-run topics, and grind JAMB & WAEC practice — all in one place. No cap.</p>
      <div class="row">
        <a class="btn primary" href="#/lab/tilapia">Open 3D Lab 🧊</a>
        <a class="btn" href="#/exam">Start exam prep 🎯</a>
      </div>
      <div class="mini-stats">
        <div><b>${S.xp}</b><span>XP earned</span></div>
        <div><b>${S.streak}🔥</b><span>day streak</span></div>
        <div><b>${days != null && days >= 0 ? days : '—'}</b><span>${days != null && days >= 0 ? 'days to exam' : 'set exam date'}</span></div>
      </div>
    </div>
    <div class="hero-3d card glass">
      <div class="stage" id="heroStage"></div>
      <div class="stage-tag"><span>${fish.emoji} ${fish.name}</span><em>${fish.sci}</em></div>
    </div>
  </section>

  <h2 class="h">Pick your lane <small>choose a department</small></h2>
  <div class="grid tracks">
    ${Object.entries(D.tracks).map(([k, t]) => `
      <a class="card track" href="#/track/${k}" style="--c:${t.color}">
        <span class="big-emoji">${t.emoji}</span>
        <h3>${t.name}</h3><p>${t.tagline}</p>
        <div class="tags">${t.subjects.slice(0, 4).map(s => `<span>${D.subjects[s].name}</span>`).join('')}<span>+${Math.max(0, t.subjects.length - 4)}</span></div>
        <i class="arrow">↗</i>
      </a>`).join('')}
  </div>

  <h2 class="h">Exam szn <small>JAMB · WAEC revision</small></h2>
  <div class="grid two">
    <a class="card exam-card jamb" href="#/exam"><b>JAMB UTME</b><p>CBT simulator · timed · English + 3 subjects</p><span class="btn small">Let's go →</span></a>
    <a class="card exam-card waec" href="#/exam"><b>WAEC / WASSCE</b><p>Subject drills · explanations for every answer</p><span class="btn small">Let's go →</span></a>
  </div>`;
  mountViewer($('#heroStage'), fish, { mini: true });
}

/* ---------------- 3D LAB ---------------- */
function lab(id) {
  const filter = id && D.subjects[id] ? id : null;
  const current = D.models.find(m => m.id === id) || D.models.find(m => m.ready);
  const list = filter ? D.models.filter(m => m.subject === filter) : D.models;
  const subjects = [...new Set(D.models.map(m => m.subject))];
  view.innerHTML = `
  <h1 class="page-title">3D Lab <span class="grad">🧊</span></h1>
  <p class="sub">Drag to spin, scroll to zoom. More meshes dropping soon — slots are open.</p>
  <div class="lab">
    <div class="card glass viewer-wrap">
      <div class="stage big" id="labStage"></div>
      <div class="viewer-ui">
        <button data-act="play" title="Play / pause animation">⏯</button>
        <button data-act="spin" title="Auto-rotate">🔄</button>
        <button data-act="wire" title="Wireframe">🕸️</button>
        <button data-act="reset" title="Reset view">🎯</button>
        <button data-act="snap" title="Screenshot">📸</button>
        <button data-act="full" title="Fullscreen">⛶</button>
      </div>
      ${current.ready ? '' : `<div class="slot-msg"><b>Slot open 👀</b><span>Export <code>${esc(current.file.split('/').pop())}</code> from Blender into <code>app/models/</code>, then set <code>ready: true</code> in <code>js/data.js</code>.</span></div>`}
    </div>
    <aside class="card info">
      <span class="pill">${D.subjects[current.subject]?.emoji || ''} ${D.subjects[current.subject]?.name || current.subject}</span>
      <h2>${current.emoji} ${current.name}</h2>
      ${current.sci ? `<em class="sci">${current.sci}</em>` : ''}
      <p>${current.blurb}</p>
      <div class="facts">${current.facts.map(([t, d], i) => `<details ${i === 0 ? 'open' : ''}><summary>${t}</summary><p>${d}</p></details>`).join('')}</div>
      ${D.questions[current.subject] ? `<a class="btn primary full" href="#/quiz/quick/${current.subject}">Quiz me on ${D.subjects[current.subject].name} ⚡</a>` : ''}
    </aside>
  </div>

  <div class="filters">
    <a href="#/lab" class="${!filter ? 'on' : ''}">All</a>
    ${subjects.map(s => `<a href="#/lab/${s}" class="${filter === s ? 'on' : ''}">${D.subjects[s].emoji} ${D.subjects[s].name}</a>`).join('')}
  </div>
  <div class="grid models">
    ${list.map(m => `
      <a class="card model ${m.ready ? '' : 'soon'} ${m.id === current.id ? 'active' : ''}" href="#/lab/${m.id}">
        <span class="big-emoji">${m.emoji}</span><b>${m.name}</b>
        <small>${m.ready ? '● live' : '○ slot open'}</small>
      </a>`).join('')}
    <label class="card model drop" id="drop">
      <input type="file" accept=".glb,.gltf" hidden>
      <span class="big-emoji">＋</span><b>Test your own mesh</b><small>drop a .glb here</small>
    </label>
  </div>`;

  const v = mountViewer($('#labStage'), current);
  $$('.viewer-ui button').forEach(b => b.onclick = () => {
    const a = b.dataset.act;
    if (a === 'play') toast(v.togglePlay() ? 'Playing ▶' : 'Paused ⏸');
    if (a === 'spin') toast(v.toggleSpin() ? 'Spin on 🔄' : 'Spin off');
    if (a === 'wire') toast(v.toggleWire() ? 'Wireframe mode 🕸️' : 'Solid mode');
    if (a === 'reset') v.reset();
    if (a === 'snap') { const l = document.createElement('a'); l.href = v.screenshot(); l.download = `${current.id}.png`; l.click(); }
    if (a === 'full') $('.viewer-wrap').requestFullscreen?.();
  });

  const drop = $('#drop'), inp = $('input', drop);
  const useFile = f => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    $('.slot-msg')?.remove();
    v.load(url).then(() => toast(`Loaded ${f.name} ✨`)).catch(() => toast('Could not read that file 😬'));
    scrollTo({ top: 0, behavior: 'smooth' });
  };
  inp.onchange = () => useFile(inp.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); useFile(e.dataTransfer.files[0]); };
}

/* ---------------- TRACKS ---------------- */
function track(k = 'science') {
  const t = D.tracks[k] || D.tracks.science;
  view.innerHTML = `
  <div class="seg">${Object.entries(D.tracks).map(([key, x]) => `<a href="#/track/${key}" class="${x === t ? 'on' : ''}">${x.emoji} ${x.name}</a>`).join('')}</div>
  <h1 class="page-title" style="--c:${t.color}">${t.emoji} <span class="tint">${t.name}</span></h1>
  <p class="sub">${t.tagline}</p>
  <div class="grid subjects">
    ${t.subjects.map(id => {
      const s = D.subjects[id], done = Object.keys(S.done[id] || {}).length, pct = Math.round(done / s.topics.length * 100);
      const models = D.models.filter(m => m.subject === id).length, qs = (D.questions[id] || []).length;
      return `<a class="card subject" href="#/subject/${id}" style="--c:${t.color}">
        <span class="big-emoji">${s.emoji}</span><h3>${s.name}</h3>
        <div class="meta"><span>${s.topics.length} topics</span>${models ? `<span>🧊 ${models}</span>` : ''}${qs ? `<span>❓ ${qs}</span>` : ''}</div>
        <div class="bar"><i style="width:${pct}%"></i></div><small>${pct}% vibe-checked</small>
      </a>`;
    }).join('')}
  </div>`;
}

/* ---------------- SUBJECT ---------------- */
function subject(id) {
  const s = D.subjects[id]; if (!s) return track();
  const done = S.done[id] || (S.done[id] = {});
  // live models first so the page opens on something you can spin
  const models = D.models.filter(m => m.subject === id).sort((a, b) => b.ready - a.ready);
  const qs = D.questions[id] || [];
  const backTrack = Object.entries(D.tracks).find(([, t]) => t.subjects.includes(id))?.[0] || 'science';
  view.innerHTML = `
  <a class="back" href="#/track/${backTrack}">← back</a>
  <h1 class="page-title">${s.emoji} ${s.name}</h1>
  ${models.length ? `
  <section class="card glass subj-3d">
    <div class="stage" id="subjStage"></div>
    <div class="subj-3d-side">
      <span class="pill">🧊 ${s.name} in 3D</span>
      <div class="model-tabs">${models.map((m, n) => `<button class="mchip ${n === 0 ? 'on' : ''} ${m.ready ? '' : 'soon'}" data-m="${m.id}">${m.emoji} ${m.name}${m.ready ? '' : ' <small>soon</small>'}</button>`).join('')}</div>
      <div id="subjInfo"></div>
    </div>
  </section>` : ''}
  <div class="grid subj-layout">
    <section class="card">
      <h2 class="h small">Topics checklist <small id="pct"></small></h2>
      <ul class="topics">${s.topics.map((t, i) => `<li><label><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul>
    </section>
    <section class="stack">
      <div class="card cta">
        <h3>Quick quiz ⚡</h3>
        <p>${qs.length ? `${qs.length} questions ready. Instant feedback, +10 XP each W.` : 'AI will write fresh questions for you. Instant feedback.'}</p>
        ${true ? `<a class="btn primary" href="#/quiz/quick/${id}">Start</a> <a class="btn" href="#/quiz/waec/${id}">WAEC mode</a>` : ''}
      </div>
    </section>
  </div>`;

  if (models.length) {
    const stage = $('#subjStage');
    const v = mountViewer(stage, models[0], { mini: false });
    const showInfo = m => {
      $('#subjInfo').innerHTML = `
        <h2>${m.emoji} ${m.name}</h2>${m.sci ? `<em class="sci">${m.sci}</em>` : ''}
        <p class="muted">${m.ready ? m.blurb : `Coming soon — drop <code>${esc(m.file.split('/').pop())}</code> into <code>models/${esc(m.subject)}/</code> and restart.`}</p>
        ${m.facts.length ? `<div class="facts">${m.facts.slice(0, 4).map(([t, d], i) => `<details ${i === 0 ? 'open' : ''}><summary>${t}</summary><p>${d}</p></details>`).join('')}</div>` : ''}
        <a class="btn small" href="#/lab/${m.id}" style="margin-top:12px">Open in 3D Lab ↗</a>`;
    };
    showInfo(models[0]);
    $$('.model-tabs button').forEach(b => b.onclick = () => {
      const m = models.find(x => x.id === b.dataset.m);
      $$('.model-tabs button').forEach(x => x.classList.toggle('on', x === b));
      showInfo(m);
      if (m.ready) { stage.classList.add('loading'); v.load(m.file).finally(() => stage.classList.remove('loading')); }
      else v.showPlaceholder();
    });
  }
  const upd = () => { $('#pct').textContent = `${Object.keys(done).length}/${s.topics.length} done`; };
  upd();
  $$('.topics input').forEach(cb => cb.onchange = () => {
    if (cb.checked) { done[cb.dataset.i] = 1; addXP(5); toast('+5 XP · topic secured ✅'); } else delete done[cb.dataset.i];
    save(); upd();
    if (Object.keys(done).length === s.topics.length) { confetti(); toast(`${s.name} fully cleared 🏆`); }
  });
}

/* ---------------- EXAM HUB ---------------- */
function exam() {
  const avail = Object.keys(D.questions).filter(k => k !== 'english');
  const days = S.examDate ? Math.ceil((new Date(S.examDate) - new Date()) / 864e5) : null;
  const hist = S.history.slice(-6).reverse();
  view.innerHTML = `
  <h1 class="page-title">Exam szn <span class="grad">🎯</span></h1>
  <p class="sub">Practise like it's the real thing. Your scores save on this device.</p>

  <div class="card countdown">
    <div><b class="num">${days != null && days >= 0 ? days : '∞'}</b><span>${days != null && days >= 0 ? 'days left. lock in. 🔒' : 'set your exam date to start the countdown'}</span></div>
    <label>Exam date <input type="date" id="examDate" value="${S.examDate}"></label>
  </div>

  <div class="grid two">
    <section class="card exam-card jamb">
      <b>JAMB UTME · CBT sim</b>
      <p>Use of English is compulsory — pick 3 more. Timed, question palette, just like the centre.</p>
      <div class="picker" id="jambPick">
        <span class="mchip locked">🗣️ English ✓</span>
        ${avail.map(k => `<button class="mchip" data-s="${k}">${D.subjects[k].emoji} ${D.subjects[k].name}</button>`).join('')}
      </div>
      <button class="btn primary" id="jambGo" disabled>Pick 3 subjects</button>
    </section>
    <section class="card exam-card waec">
      <b>WAEC / WASSCE · objectives</b>
      <p>One subject at a time. Every answer comes with an explanation so you actually learn it.</p>
      <div class="picker">${Object.keys(D.questions).map(k => `<a class="mchip" href="#/quiz/waec/${k}">${D.subjects[k].emoji} ${D.subjects[k].name}</a>`).join('')}</div>
    </section>
  </div>

  <div class="grid two">
    <section class="card">
      <h3>Survival tips 💡</h3>
      <ul class="tips">
        <li><b>JAMB:</b> it's CBT — practise reading off a screen & pacing yourself. Don't marinate on one question.</li>
        <li><b>WAEC:</b> objectives + theory. Write neat, label diagrams, show workings.</li>
        <li>Use the official syllabus & recommended texts as your map.</li>
        <li>Past questions > vibes. Do them timed.</li>
        <li>Sleep is part of revision. Fr.</li>
      </ul>
    </section>
    <section class="card">
      <h3>Recent attempts 📊</h3>
      ${hist.length ? `<ul class="hist">${hist.map(h => `<li><span>${h.mode.toUpperCase()} · ${esc(h.label)}</span><b class="${h.pct >= 50 ? 'ok' : 'no'}">${h.pct}%</b></li>`).join('')}</ul>` : '<p class="muted">No attempts yet. Your first W is waiting.</p>'}
    </section>
  </div>`;

  $('#examDate').onchange = e => { S.examDate = e.target.value; save(); exam(); };
  const chosen = new Set();
  $$('#jambPick button').forEach(b => b.onclick = () => {
    const k = b.dataset.s;
    if (chosen.has(k)) chosen.delete(k); else if (chosen.size < 3) chosen.add(k); else return toast('Max 3 + English 🙅');
    b.classList.toggle('on', chosen.has(k));
    const go = $('#jambGo'); go.disabled = chosen.size !== 3;
    go.textContent = chosen.size === 3 ? 'Start CBT →' : `Pick ${3 - chosen.size} more`;
  });
  $('#jambGo').onclick = () => location.hash = `#/quiz/jamb/${['english', ...chosen].join(',')}`;
}

/* ---------------- QUIZ ENGINE ---------------- */
function quizRoute(mode = 'quick', subs = 'biology') {
  const list = subs.split(',').filter(k => D.questions[k]);
  if (!list.length) return exam();
  // build question set (tag with subject)
  let Q = list.flatMap(k => shuffle(D.questions[k]).map(([q, o, a, e]) => ({ k, q, o, a, e })));
  if (mode === 'quick') Q = Q.slice(0, 8);
  const label = list.map(k => D.subjects[k].name).join(' · ');
  const timed = mode !== 'quick';
  let secs = mode === 'jamb' ? Q.length * 45 : Q.length * 60;
  const ans = Array(Q.length).fill(null);
  let i = 0, finished = false;

  view.innerHTML = `
  <div class="quiz ${mode}">
    <header class="qhead">
      <div><span class="pill">${mode === 'jamb' ? 'JAMB CBT' : mode === 'waec' ? 'WAEC' : 'Quick quiz'}</span><h2>${esc(label)}</h2></div>
      ${timed ? `<div class="timer" id="timer">--:--</div>` : `<div class="timer">⚡ ${Q.length} Qs</div>`}
    </header>
    <div class="progress"><i id="prog"></i></div>
    <div class="card qcard" id="qcard"></div>
    ${mode === 'quick' ? '' : `<div class="palette" id="pal">${Q.map((_, n) => `<button data-n="${n}">${n + 1}</button>`).join('')}</div>`}
  </div>`;

  const renderQ = () => {
    const x = Q[i], picked = ans[i], reveal = mode === 'quick' && picked != null;
    $('#qcard').innerHTML = `
      <div class="qmeta"><span>${D.subjects[x.k].emoji} ${D.subjects[x.k].name}</span><span>Q${i + 1}/${Q.length}</span></div>
      <h3 class="qtext">${esc(x.q)}</h3>
      <div class="opts">${x.o.map((o, n) => `<button class="opt ${picked === n ? 'picked' : ''} ${reveal && n === x.a ? 'right' : ''} ${reveal && picked === n && n !== x.a ? 'wrong' : ''}" data-n="${n}" ${reveal ? 'disabled' : ''}><kbd>${'ABCD'[n]}</kbd>${esc(o)}</button>`).join('')}</div>
      ${reveal ? `<div class="explain ${picked === x.a ? 'ok' : 'no'}"><b>${picked === x.a ? pick(D.hype.right) : pick(D.hype.wrong)}</b><p>${esc(x.e)}</p></div>` : ''}
      <div class="qnav">
        ${mode === 'quick' ? '' : `<button class="btn" id="prev" ${i === 0 ? 'disabled' : ''}>← Prev</button>`}
        ${i < Q.length - 1 ? `<button class="btn primary" id="next" ${mode === 'quick' && !reveal ? 'disabled' : ''}>Next →</button>` : ''}
        ${(i === Q.length - 1 && (mode !== 'quick' || reveal)) || mode !== 'quick' ? `<button class="btn ${i === Q.length - 1 ? 'primary' : 'ghost'}" id="submit">Submit ✓</button>` : ''}
      </div>`;
    $$('.opt', $('#qcard')).forEach(b => b.onclick = () => {
      ans[i] = +b.dataset.n;
      if (mode === 'quick' && ans[i] === Q[i].a) addXP(10);
      renderQ();
    });
    $('#prev') && ($('#prev').onclick = () => { i--; renderQ(); });
    $('#next') && ($('#next').onclick = () => { i++; renderQ(); });
    $('#submit') && ($('#submit').onclick = () => {
      const left = ans.filter(a => a == null).length;
      if (mode !== 'quick' && left && !confirm(`${left} unanswered. Submit anyway?`)) return;
      finish();
    });
    $('#prog').style.width = `${(ans.filter(a => a != null).length / Q.length) * 100}%`;
    $$('#pal button').forEach(b => { const n = +b.dataset.n; b.classList.toggle('done', ans[n] != null); b.classList.toggle('cur', n === i); });
  };
  $$('#pal button').forEach(b => b.onclick = () => { i = +b.dataset.n; renderQ(); });

  const keyH = e => {
    if (finished || !document.body.contains($('#qcard'))) return removeEventListener('keydown', keyH);
    const n = 'abcd'.indexOf(e.key.toLowerCase());
    if (n >= 0) $$('.opt')[n]?.click();
    if (e.key === 'ArrowRight') $('#next')?.click();
    if (e.key === 'ArrowLeft') $('#prev')?.click();
  };
  addEventListener('keydown', keyH);

  if (timed) {
    const tick = () => {
      const m = Math.floor(secs / 60), s = secs % 60;
      const t = $('#timer'); if (!t) return clearInterval(quizTimer);
      t.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      t.classList.toggle('hot', secs <= 30);
      if (secs-- <= 0) { toast("Time's up ⏰"); finish(); }
    };
    tick(); quizTimer = setInterval(tick, 1000);
  }

  function finish() {
    finished = true; clearInterval(quizTimer);
    const score = Q.reduce((n, x, k) => n + (ans[k] === x.a), 0);
    const pct = Math.round(score / Q.length * 100);
    if (mode !== 'quick') addXP(score * 10);
    S.history.push({ mode, label, pct, at: Date.now() }); S.history = S.history.slice(-30); save();
    if (pct >= 70) confetti();
    const jambScore = Math.round(pct * 4); // scaled to UTME's 400
    const verdict = pct >= 80 ? 'Absolute menace 😤🔥' : pct >= 60 ? 'Solid. Keep cooking 🍳' : pct >= 40 ? 'Mid, but fixable 🛠️' : 'Down bad — run it back 🔁';
    view.innerHTML = `
    <div class="result card glass">
      <span class="pill">${mode.toUpperCase()} results</span>
      <div class="ring" style="--v:${pct}"><b>${pct}%</b></div>
      <h2>${verdict}</h2>
      <p>${score}/${Q.length} correct${mode === 'jamb' ? ` · est. UTME score <b>${jambScore}/400</b>` : ''}</p>
      <div class="row center">
        <button class="btn primary" id="again">Run it back 🔁</button>
        <a class="btn" href="#/exam">Exam hub</a>
      </div>
    </div>
    <h2 class="h">Review <small>learn from every miss</small></h2>
    <div class="review">${Q.map((x, k) => `
      <div class="card rv ${ans[k] === x.a ? 'ok' : 'no'}">
        <div class="qmeta"><span>${D.subjects[x.k].name}</span><span>${ans[k] === x.a ? '✅' : ans[k] == null ? '⏭ skipped' : '❌'}</span></div>
        <b>${k + 1}. ${esc(x.q)}</b>
        <p>Answer: <mark>${esc(x.o[x.a])}</mark>${ans[k] != null && ans[k] !== x.a ? ` · you picked <s>${esc(x.o[ans[k]])}</s>` : ''}</p>
        <small>${esc(x.e)}</small>
      </div>`).join('')}</div>`;
    $('#again').onclick = () => { scrollTo(0, 0); quizRoute(mode, subs); };
  }
  renderQ();
}

/* ---------------- boot ---------------- */
Object.assign(routes, mount({ $, $$, view, D, S, save, addXP, toast, esc, pick, shuffle, confetti, mountViewer, quizRun: quizRoute, router }));
applyVibe(); renderStats(); router();
