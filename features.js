// Eko Space features: home slideshow, classes + AI lessons, exams (JAMB & WAEC), dream school,
// news + notifications, name entry, AI tutor, calculator, animations.
import { askAI } from './ai.js';
import { mountBook } from './book.js';
import { mountBot } from './bot.js';

const STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
// F = Federal, S = State (public), P = Private. A starter list: always check the current JAMB brochure.
const SCH = {
  "Lagos": { F: ["University of Lagos (UNILAG)"], S: ["Lagos State University (LASU)", "Lagos State University of Science & Technology"], P: ["Pan-Atlantic University", "Caleb University", "Augustine University", "Anchor University"] },
  "Ogun": { F: ["Federal University of Agriculture, Abeokuta (FUNAAB)"], S: ["Olabisi Onabanjo University", "Tai Solarin University of Education"], P: ["Covenant University", "Babcock University", "Bells University", "McPherson University", "Crawford University"] },
  "Oyo": { F: ["University of Ibadan"], S: ["Ladoke Akintola University of Technology (LAUTECH)"], P: ["Ajayi Crowther University", "Lead City University", "Kola Daisi University"] },
  "Osun": { F: ["Obafemi Awolowo University (OAU)"], S: ["Osun State University (UNIOSUN)"], P: ["Bowen University", "Redeemer's University", "Adeleke University"] },
  "Ondo": { F: ["Federal University of Technology, Akure (FUTA)"], S: ["Adekunle Ajasin University"], P: ["Elizade University", "Achievers University", "Wesley University"] },
  "Ekiti": { F: ["Federal University Oye-Ekiti"], S: ["Ekiti State University"], P: ["Afe Babalola University"] },
  "Edo": { F: ["University of Benin"], S: ["Ambrose Alli University"], P: ["Igbinedion University", "Benson Idahosa University"] },
  "Delta": { F: ["Federal University of Petroleum Resources, Effurun"], S: ["Delta State University, Abraka"], P: ["Novena University"] },
  "Rivers": { F: ["University of Port Harcourt"], S: ["Rivers State University"], P: [] },
  "Anambra": { F: ["Nnamdi Azikiwe University, Awka"], S: ["Chukwuemeka Odumegwu Ojukwu University"], P: ["Madonna University", "Tansian University", "Paul University"] },
  "Enugu": { F: ["University of Nigeria, Nsukka"], S: ["Enugu State University of Science & Technology"], P: ["Godfrey Okoye University", "Caritas University"] },
  "Imo": { F: ["Federal University of Technology, Owerri"], S: ["Imo State University"], P: ["Hezekiah University"] },
  "Abia": { F: ["Michael Okpara University of Agriculture, Umudike"], S: ["Abia State University"], P: ["Gregory University", "Clifford University"] },
  "Ebonyi": { F: ["Federal University Ndufu-Alike"], S: ["Ebonyi State University"], P: ["Evangel University"] },
  "Cross River": { F: ["University of Calabar"], S: ["Cross River University of Technology"], P: [] },
  "Akwa Ibom": { F: ["University of Uyo"], S: ["Akwa Ibom State University"], P: ["Obong University", "Ritman University"] },
  "Kwara": { F: ["University of Ilorin"], S: ["Kwara State University"], P: ["Landmark University", "Al-Hikmah University"] },
  "Kaduna": { F: ["Ahmadu Bello University, Zaria"], S: ["Kaduna State University"], P: [] },
  "Kano": { F: ["Bayero University, Kano"], S: ["Yusuf Maitama Sule University", "Aliko Dangote University of Science & Technology"], P: ["Skyline University Nigeria"] },
  "Plateau": { F: ["University of Jos"], S: ["Plateau State University"], P: [] },
  "FCT Abuja": { F: ["University of Abuja"], S: [], P: ["Nile University", "Baze University", "Veritas University"] },
  "Niger": { F: ["Federal University of Technology, Minna"], S: ["Ibrahim Badamasi Babangida University"], P: [] },
  "Borno": { F: ["University of Maiduguri"], S: ["Borno State University"], P: [] },
  "Sokoto": { F: ["Usmanu Danfodiyo University"], S: ["Sokoto State University"], P: [] },
  "Benue": { F: ["Federal University of Agriculture, Makurdi"], S: ["Benue State University"], P: [] },
  "Adamawa": { F: ["Modibbo Adama University"], S: ["Adamawa State University"], P: ["American University of Nigeria"] },
  "Bauchi": { F: ["Abubakar Tafawa Balewa University"], S: ["Bauchi State University"], P: [] },
  "Katsina": { F: ["Federal University Dutsin-Ma"], S: ["Umaru Musa Yar'adua University"], P: [] },
  "Kogi": { F: ["Federal University Lokoja"], S: ["Prince Abubakar Audu University"], P: ["Salem University"] },
  "Nasarawa": { F: ["Federal University Lafia"], S: ["Nasarawa State University"], P: ["Bingham University"] },
  "Bayelsa": { F: ["Federal University Otuoke"], S: ["Niger Delta University"], P: [] },
  "Taraba": { F: ["Federal University Wukari"], S: ["Taraba State University"], P: [] },
  "Gombe": { F: ["Federal University Kashere"], S: ["Gombe State University"], P: [] }
};
const TYPES = [["F", "Federal", "🇳🇬"], ["S", "State (public)", "🏛️"], ["P", "Private", "🏢"]];
const EXTRA_Q = {
  "further-maths": [["The derivative of x² is…", ["x", "2x", "x²", "2"], 1, "d/dx(xⁿ) = nxⁿ⁻¹, so d/dx(x²) = 2x."], ["A matrix with equal rows and columns is a…", ["Row matrix", "Square matrix", "Null matrix", "Unit matrix"], 1, "Square matrix: n × n."]],
  crs: [["Who led the Israelites out of Egypt?", ["Joshua", "Moses", "Aaron", "Samuel"], 1, "Moses led the Exodus."], ["How many disciples did Jesus choose?", ["7", "10", "12", "70"], 2, "Twelve disciples."]],
  "visual-art": [["The three primary colours are…", ["Red, green, blue", "Red, yellow, blue", "Orange, green, purple", "Black, white, grey"], 1, "Red, yellow and blue cannot be made by mixing other pigments."], ["A drawing made with a pencil is a…", ["Sculpture", "Sketch", "Mosaic", "Collage"], 1, "A sketch is a quick pencil drawing."]],
  music: [["How many lines does a musical staff have?", ["4", "5", "6", "8"], 1, "The staff has 5 lines and 4 spaces."], ["Which is a percussion instrument?", ["Flute", "Violin", "Drum", "Trumpet"], 2, "Percussion instruments are struck or shaken."]],
  business: [["The ability to start and run a business is…", ["Entrepreneurship", "Taxation", "Insurance", "Inflation"], 0, "An entrepreneur takes the risk of starting a business."], ["A document that lists goods sold and the price is…", ["Invoice", "Memo", "Minutes", "Agenda"], 0, "An invoice is the seller's bill."]],
  marketing: [["The 4Ps of marketing are Product, Price, Place and…", ["People", "Promotion", "Profit", "Packaging"], 1, "Product, Price, Place, Promotion."], ["Finding out what customers want is…", ["Market research", "Auditing", "Banking", "Budgeting"], 0, "Market research gathers customer information."]]
};
const SL = [
  { k: "✦ Eko Space", e: "🚀", c: "#3b1d8f,#0b0b12", t: "Learn smarter.<br><span class='grad'>Pass faster.</span>", s: "Primary to SS3 lessons, JAMB & WAEC practice, a 3D lab and an AI tutor in one app.", a: ["#/classes", "Start learning"], b: ["#/tutor", "Ask AI tutor 🤖"] },
  { k: "🎯 Exams", e: "🎯", c: "#0e5a8a,#0b0b12", t: "JAMB & WAEC<br><span class='grad'>CBT mock exams</span>", s: "Pick any subjects, race the timer and see your score.", a: ["#/exam", "Start a mock"], b: ["#/track/science", "Browse subjects"] },
  { k: "📖 Story Book", e: "📖", c: "#0e6b8a,#0b0b12", t: "Read the JAMB<br><span class='grad'>2027 novel</span>", s: "Add your copy of Wounds to Wings. Lumi reads it aloud, summarises chapters and quizzes you.", a: ["#/book", "Open Story Book"], b: ["#/progress", "My progress"] },
  { k: "⭐ Dream school", e: "🏫", c: "#8a1d6e,#0b0b12", t: "Pick your<br><span class='grad'>dream school</span>", s: "Choose your state, Federal, State or Private, then your school and course.", a: ["#/dream", "Set my dream"], b: ["#/exam", "Check my readiness"] },
  { k: "🧊 3D Lab", lab: 1, c: "#0f6b4f,#0b0b12", t: "Study in<br><span class='grad'>3D</span>", s: "Spin real models and learn the parts. Drag to rotate, scroll to zoom.", a: ["#/lab/tilapia", "Open 3D Lab"], b: ["#/track/science", "Science subjects"] },
  { k: "📰 News", e: "📰", c: "#8a5a0e,#0b0b12", t: "Eko Space<br><span class='grad'>News</span>", s: "Fresh updates, study tips and announcements, with notifications.", a: ["#/news", "Read the news"], b: ["#/classes", "Browse classes"] }
];
const TILES = [["📖", "Story Book", "JAMB 2027 novel", "#/book"], ["📤", "My Progress", "Export & share", "#/progress"], ["🏫", "Classes", "Primary 1 to SS3", "#/classes"], ["🎯", "JAMB & WAEC", "CBT with every subject", "#/exam"], ["⭐", "Dream School", "State, type, school", "#/dream"], ["📰", "News", "Daily updates", "#/news"], ["🤖", "AI Tutor", "Ask anything", "#/tutor"], ["🧊", "3D Lab", "Spin real models", "#/lab"], ["📚", "Subjects", "Science, Arts, Commerce", "#/track/science"]];

export function mount(c) {
  const { $, $$, view, D, S, save, addXP, toast, esc, pick, confetti, mountViewer } = c;
  const enc = encodeURIComponent;
  S.cache = S.cache || {}; S.lessons = S.lessons || {};
  Object.entries(EXTRA_Q).forEach(([k, v]) => { if (!D.questions[k]) D.questions[k] = v; });
  const LV = [
    ["Primary", "🧒", ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6"], ["English Studies", "Mathematics", "Basic Science", "Social Studies", "Civic Education", "CRS/IRS", "Cultural & Creative Arts", "Computer Studies", "Agricultural Science", "Home Economics"]],
    ["Junior Secondary", "📘", ["JSS 1", "JSS 2", "JSS 3"], ["English Studies", "Mathematics", "Basic Science", "Basic Technology", "Social Studies", "Civic Education", "Business Studies", "Computer Studies", "Agricultural Science", "CRS/IRS", "Home Economics", "Cultural & Creative Arts"]],
    ["Senior Secondary", "🎓", ["SS 1", "SS 2", "SS 3"], Object.values(D.subjects).map(s => s.name)]
  ];
  const subjectsFor = cls => (LV.find(l => l[2].includes(cls)) || [])[3];
  const load = m => `<div class="loader"><i></i><i></i><i></i><p>${esc(m)}</p></div>`;
  const noAI = () => `<div class="card"><h3>AI is switched off 🔌</h3><p class="muted">Start the app with <code>start.bat</code> and put your Anthropic key in <code>key.txt</code> (see README) to unlock AI lessons, quizzes and the tutor.</p></div>`;
  const back = (h, t = '← back') => `<a class="back" href="${h}">${t}</a>`;
  async function gen(k, p) { if (S.cache[k]) return S.cache[k]; const r = await askAI(p, { json: true }); if (r) { S.cache[k] = r; save(); } return r; }
  const okQ = x => x && x.q && Array.isArray(x.o) && x.o.length === 4 && x.a >= 0 && x.a < 4;
  const news = () => window.EKO_NEWS || [];

  /* ---------- HOME (slideshow) ---------- */
  function home() {
    const fish = D.models.find(m => m.id === 'tilapia'), items = news().slice(0, 6);
    const dr = S.dream;
    view.innerHTML = `
    <section class="slides" id="slides">
      ${SL.map((x, i) => `<article class="slide ${i ? '' : 'on'}" style="--g0:${x.c.split(',')[0]};--g1:${x.c.split(',')[0]}">
        <div class="sl-copy"><span class="pill">${x.k}</span><h1>${x.t}</h1><p class="sub">${x.s}</p>
          <div class="row"><a class="btn primary" href="${x.a[0]}">${x.a[1]}</a><a class="btn" href="${x.b[0]}">${x.b[1]}</a></div></div>
        ${x.lab ? `<div class="sl-art card glass"><div class="stage" id="heroStage"></div><div class="stage-tag"><span>${fish.emoji} ${fish.name}</span><em>${fish.sci}</em></div></div>`
          : `<div class="sl-art"><span class="orb">${x.e}</span><i class="ring r1"></i><i class="ring r2"></i><i class="ring r3"></i></div>`}
      </article>`).join('')}
      <button class="sl-nav prev" aria-label="Previous slide">‹</button><button class="sl-nav next" aria-label="Next slide">›</button>
      <div class="dots">${SL.map((_, i) => `<button data-i="${i}" class="${i ? '' : 'on'}" aria-label="Slide ${i + 1}"><i></i></button>`).join('')}</div>
    </section>
    ${items.length ? `<div class="ticker"><div>${[...items, ...items].map(n => `<a href="#/news">${n.emoji} ${esc(n.title)}</a>`).join('')}</div></div>` : ''}
    ${dr?.school ? `<a class="card dreamcard" href="#/dream"><span class="big-emoji">⭐</span><div><small>YOUR DREAM</small><b>${esc(dr.course || 'Course')} at ${esc(dr.school)}</b><em>${esc(dr.state)} · ${TYPES.find(t => t[0] === dr.type)?.[1] || ''}${dr.target ? ' · target ' + dr.target + '/400' : ''}</em></div></a>` : ''}
    <h2 class="h">Jump in <small>everything in Eko Space</small></h2>
    <div class="grid tiles">${TILES.map(([e, t, d, l]) => `<a class="card tile" href="${l}"><span class="big-emoji">${e}</span><b>${t}</b><small>${d}</small></a>`).join('')}</div>
    <h2 class="h">Pick your lane <small>choose a department</small></h2>
    <div class="grid tracks">${Object.entries(D.tracks).map(([k, t]) => `
      <a class="card track" href="#/track/${k}" style="--c:${t.color}"><span class="big-emoji">${t.emoji}</span><h3>${t.name}</h3><p>${t.tagline}</p>
      <div class="tags">${t.subjects.slice(0, 4).map(s => `<span>${D.subjects[s].name}</span>`).join('')}<span>+${Math.max(0, t.subjects.length - 4)}</span></div><i class="arrow">↗</i></a>`).join('')}</div>`;
    mountViewer($('#heroStage'), fish, { mini: true });
    let i = 0, tm; const sl = $$('.slide'), dots = $$('.dots button');
    const go = n => { i = (n + sl.length) % sl.length; sl.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); clearInterval(tm); tm = setInterval(() => { if (!$('#slides')) return clearInterval(tm); go(i + 1); }, 5500); };
    go(0);
    $('.sl-nav.prev').onclick = () => go(i - 1); $('.sl-nav.next').onclick = () => go(i + 1);
    dots.forEach(d => d.onclick = () => go(+d.dataset.i));
    let x0 = 0; const sw = $('#slides'); sw.onpointerdown = e => x0 = e.clientX; sw.onpointerup = e => { const d = e.clientX - x0; if (Math.abs(d) > 60) go(i + (d < 0 ? 1 : -1)); };
  }

  /* ---------- CLASSES: scheme of work, lessons, tests ---------- */
  function classes() {
    view.innerHTML = `<h1 class="page-title">Classes <span class="grad">🏫</span></h1><p class="sub">Primary 1 to SS3. Pick a class, open a subject, follow the scheme of work, learn the topic and test yourself.</p>
    ${LV.map(([n, e, cl]) => `<h2 class="h">${e} ${n}</h2><div class="grid tiles">${cl.map(x => `<a class="card tile" href="#/class/${enc(x)}"><span class="big-emoji">${e}</span><b>${x}</b><small>${subjectsFor(x).length} subjects</small></a>`).join('')}</div>`).join('')}`;
  }
  function klass(cls) {
    const subs = subjectsFor(cls); if (!subs) return classes();
    const lv = LV.find(l => l[2].includes(cls));
    view.innerHTML = `${back('#/classes')}<h1 class="page-title">${lv[1]} ${esc(cls)}</h1><p class="sub">Choose a subject to open its scheme of work.</p>
    <div class="seg">${lv[2].map(x => `<a href="#/class/${enc(x)}" class="${x === cls ? 'on' : ''}">${x}</a>`).join('')}</div>
    <div class="grid subjects">${subs.map(s => `<a class="card subject" href="#/scheme/${enc(cls)}/${enc(s)}"><span class="big-emoji">📘</span><h3>${esc(s)}</h3><small class="muted">Scheme of work · lessons · tests</small></a>`).join('')}</div>`;
  }
  async function scheme(cls, sub) {
    if (!cls || !sub) return classes();
    const bk = `#/class/${enc(cls)}`;
    view.innerHTML = back(bk) + load('Writing your scheme of work…');
    const r = await gen(`s.${cls}.${sub}`, `You are a Nigerian curriculum expert (NERDC). Write the scheme of work for ${cls} ${sub} for First, Second and Third Term, with 6 to 8 topics each in weekly order. Return ONLY valid JSON: {"terms":[{"term":"First Term","topics":["..."]},{"term":"Second Term","topics":["..."]},{"term":"Third Term","topics":["..."]}]}`);
    if (!r?.terms) { view.innerHTML = back(bk) + noAI(); return; }
    view.innerHTML = `${back(bk)}<h1 class="page-title">${esc(sub)}</h1><p class="sub">${esc(cls)} · scheme of work. Tap a topic to learn it.</p>
    ${r.terms.map((t, ti) => `<details class="card term" ${ti ? '' : 'open'}><summary><b>${esc(t.term)}</b><small>${t.topics.length} topics</small></summary><ol class="tlist">${t.topics.map((tp, k) => {
      const sc = S.lessons[`${cls}|${sub}|${tp}`];
      return `<li><a href="#/lesson/${enc(cls)}/${enc(sub)}/${enc(tp)}"><span>${k + 1}</span>${esc(tp)}${sc != null ? `<em class="${sc >= 50 ? 'ok' : 'no'}">${sc}%</em>` : ''}</a></li>`;
    }).join('')}</ol></details>`).join('')}`;
  }
  async function lesson(cls, sub, tp) {
    if (!tp) return classes();
    const bk = `#/scheme/${enc(cls)}/${enc(sub)}`;
    view.innerHTML = back(bk) + load(`Preparing "${tp}"…`);
    const r = await gen(`l.${cls}.${sub}.${tp}`, `Teach the topic "${tp}" (${sub}, ${cls}, Nigerian curriculum) in simple, clear language with Nigerian examples. Return ONLY valid JSON: {"intro":"2-3 sentences","points":[{"h":"short heading","p":"explanation"}],"example":"one worked or real-life example","summary":["3 to 5 key takeaways"]} with 4 to 6 items in points.`);
    if (!r?.points) { view.innerHTML = back(bk) + noAI(); return; }
    view.innerHTML = `${back(bk)}<span class="pill">${esc(cls)} · ${esc(sub)}</span><h1 class="page-title">${esc(tp)}</h1>
    <div class="card lesson-intro"><p>${esc(r.intro)}</p></div>
    <div class="grid two">${r.points.map((p, i) => `<div class="card pt"><span class="num">${i + 1}</span><h3>${esc(p.h)}</h3><p>${esc(p.p)}</p></div>`).join('')}</div>
    ${r.example ? `<div class="card example"><b>💡 Example</b><p>${esc(r.example)}</p></div>` : ''}
    <div class="card"><b>✅ Key takeaways</b><ul class="tips">${(r.summary || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <a class="btn primary full" href="#/test/${enc(cls)}/${enc(sub)}/${enc(tp)}">I've read it. Test me! ✅</a>`;
  }
  async function test(cls, sub, tp) {
    if (!tp) return classes();
    const bk = `#/lesson/${enc(cls)}/${enc(sub)}/${enc(tp)}`;
    view.innerHTML = back(bk, '← back to lesson') + load('Writing your test…');
    const r = await askAI(`Make a short test on "${tp}" (${sub}, ${cls}, Nigerian curriculum). Return ONLY valid JSON: {"mcq":[{"q":"","o":["","","",""],"a":0,"e":"short explanation"}],"open":"one question asking the student to explain in their own words what they have learnt about this topic"} with exactly 5 items in mcq (a is the index 0-3 of the correct option).`, { json: true });
    const M = (r?.mcq || []).filter(okQ);
    if (M.length < 3 || !r.open) { view.innerHTML = back(bk) + noAI(); return; }
    const sel = Array(M.length).fill(null);
    view.innerHTML = `${back(bk, '← back to lesson')}<span class="pill">Test · ${esc(sub)}</span><h1 class="page-title">${esc(tp)}</h1>
    ${M.map((x, i) => `<div class="card tq"><div class="qmeta"><span>Question ${i + 1}</span></div><h3 class="qtext">${esc(x.q)}</h3><div class="opts">${x.o.map((o, n) => `<button class="opt" data-q="${i}" data-n="${n}"><kbd>${'ABCD'[n]}</kbd>${esc(o)}</button>`).join('')}</div></div>`).join('')}
    <div class="card tq"><div class="qmeta"><span>What have you learnt?</span><span>5 marks</span></div><h3 class="qtext">${esc(r.open)}</h3><textarea id="open" class="answer-bar" rows="4" placeholder="Type your answer here…"></textarea></div>
    <button class="btn primary full" id="sub">Submit test ✓</button><div id="res"></div>`;
    $$('.opt[data-q]').forEach(b => b.onclick = () => { const q = +b.dataset.q; sel[q] = +b.dataset.n; $$(`.opt[data-q="${q}"]`).forEach(x => x.classList.toggle('picked', x === b)); });
    $('#sub').onclick = async () => {
      if (sel.includes(null) && !confirm('Some questions are unanswered. Submit anyway?')) return;
      $('#sub').disabled = true; $('#res').innerHTML = load('Marking your answers…');
      const mc = M.reduce((n, x, i) => n + (sel[i] === +x.a), 0), ans = $('#open').value.trim();
      let os = 0, fb = 'You did not write an answer.';
      if (ans) {
        const g = await askAI(`A Nigerian student studied "${tp}" (${sub}, ${cls}). Question: ${r.open}\nStudent answer: ${ans}\nMark it out of 5 and give 2 short encouraging sentences of feedback, mentioning what to improve. Return ONLY valid JSON: {"score":0,"feedback":""}`, { json: true });
        os = Math.max(0, Math.min(5, +g?.score || 0)); fb = g?.feedback || 'The AI could not mark this answer. Compare it with the lesson summary.';
      }
      const total = mc + os, out = M.length + 5, pct = Math.round(total / out * 100);
      S.lessons[`${cls}|${sub}|${tp}`] = Math.max(S.lessons[`${cls}|${sub}|${tp}`] || 0, pct);
      S.history.push({ mode: 'class', label: `${cls} · ${tp}`, pct, at: Date.now() }); S.history = S.history.slice(-30); addXP(total * 5);
      if (pct >= 70) confetti();
      $$('.opt[data-q]').forEach(b => { const x = M[+b.dataset.q]; b.disabled = true; if (+b.dataset.n === +x.a) b.classList.add('right'); else if (b.classList.contains('picked')) b.classList.add('wrong'); });
      $('#res').innerHTML = `<div class="result card glass"><span class="pill">Your score</span><div class="ring" style="--v:${pct}"><b>${pct}%</b></div>
        <h2>${total} / ${out}</h2><p>Objective: ${mc}/${M.length} · Written: ${os}/5</p><p class="muted">${esc(fb)}</p>
        <div class="row center"><a class="btn primary" href="#/test/${enc(cls)}/${enc(sub)}/${enc(tp)}" onclick="location.reload()">New test 🔁</a><a class="btn" href="${bk}">Review lesson</a><a class="btn" href="#/scheme/${enc(cls)}/${enc(sub)}">Scheme of work</a></div></div>
        <div class="review">${M.map((x, i) => `<div class="card rv ${sel[i] === +x.a ? 'ok' : 'no'}"><b>${i + 1}. ${esc(x.q)}</b><p>Answer: <mark>${esc(x.o[x.a])}</mark></p><small>${esc(x.e || '')}</small></div>`).join('')}</div>`;
      $('#res').scrollIntoView({ behavior: 'smooth' });
    };
  }

  /* ---------- EXAMS: JAMB & WAEC (same CBT, all subjects) ---------- */
  let em = 'jamb'; const chosen = new Set();
  function exam() {
    const days = S.examDate ? Math.ceil((new Date(S.examDate) - new Date()) / 864e5) : null, hist = S.history.slice(-6).reverse();
    const all = Object.keys(D.subjects).filter(k => k !== 'english' && !(em === 'waec' && k === 'maths'));
    view.innerHTML = `<h1 class="page-title">Exams <span class="grad">🎯</span></h1>
    <div class="seg"><a href="#/exam" data-m="jamb" class="${em === 'jamb' ? 'on' : ''}">JAMB UTME</a><a href="#/exam" data-m="waec" class="${em === 'waec' ? 'on' : ''}">WAEC / WASSCE</a></div>
    <div class="card countdown"><div><b class="num">${days != null && days >= 0 ? days : '∞'}</b><span>${days != null && days >= 0 ? 'days left. Lock in. 🔒' : 'set your exam date to start the countdown'}</span></div><label>Exam date <input type="date" id="examDate" value="${S.examDate}"></label></div>
    <section class="card exam-card ${em}"><b>${em === 'jamb' ? 'JAMB UTME · CBT simulator' : 'WAEC / WASSCE · CBT simulator'}</b>
      <p>${em === 'jamb' ? 'Use of English is compulsory. Pick any 3 more subjects.' : 'English and Mathematics are compulsory. Pick 1 to 7 more subjects.'} Subjects marked ✦AI get fresh AI-written questions.</p>
      <div class="picker" id="pk"><span class="mchip locked">🗣️ English ✓</span>${em === 'waec' ? '<span class="mchip locked">📐 Mathematics ✓</span>' : ''}
      ${all.map(k => `<button class="mchip ${chosen.has(k) ? 'on' : ''}" data-s="${k}">${D.subjects[k].emoji} ${D.subjects[k].name}${(D.questions[k] || []).length ? '' : ' <small>✦AI</small>'}</button>`).join('')}</div>
      <button class="btn primary" id="go" disabled></button></section>
    <div class="grid two"><section class="card"><h3>Survival tips 💡</h3><ul class="tips"><li><b>JAMB:</b> it is CBT. Practise reading off a screen and pace yourself.</li><li><b>WAEC:</b> objectives and theory. Show workings and label diagrams.</li><li>Do past questions timed. Sleep is part of revision.</li></ul></section>
    <section class="card"><h3>Recent attempts 📊</h3>${hist.length ? `<ul class="hist">${hist.map(h => `<li><span>${h.mode.toUpperCase()} · ${esc(h.label)}</span><b class="${h.pct >= 50 ? 'ok' : 'no'}">${h.pct}%</b></li>`).join('')}</ul>` : '<p class="muted">No attempts yet. Your first W is waiting.</p>'}</section></div>`;
    $('#examDate').onchange = e => { S.examDate = e.target.value; save(); exam(); };
    $$('.seg a[data-m]').forEach(a => a.onclick = e => { e.preventDefault(); em = a.dataset.m; chosen.clear(); exam(); });
    const max = em === 'jamb' ? 3 : 7, upd = () => { const g = $('#go'), n = chosen.size, ok = em === 'jamb' ? n === 3 : n >= 1; g.disabled = !ok; g.textContent = ok ? 'Start CBT →' : em === 'jamb' ? `Pick ${3 - n} more` : 'Pick at least 1'; };
    $$('#pk button').forEach(b => b.onclick = () => { const k = b.dataset.s; if (chosen.has(k)) chosen.delete(k); else if (chosen.size < max) chosen.add(k); else return toast(`Max ${max} 🙅`); b.classList.toggle('on', chosen.has(k)); upd(); });
    upd();
    $('#go').onclick = () => location.hash = `#/quiz/${em}/${(em === 'jamb' ? ['english'] : ['english', 'maths']).concat([...chosen]).join(',')}`;
  }
  async function quiz(mode = 'quick', subs = 'biology') {
    const list = subs.split(',').filter(k => D.subjects[k]);
    const miss = list.filter(k => !(D.questions[k] || []).length);
    if (miss.length) {
      view.innerHTML = load(`Writing ${miss.map(k => D.subjects[k].name).join(', ')} questions…`);
      for (const k of miss) {
        const r = await gen(`q.${k}`, `Write 8 JAMB/WAEC-style objective questions for ${D.subjects[k].name}. Return ONLY valid JSON: [{"q":"","o":["","","",""],"a":0,"e":"short explanation"}] where a is the index 0-3 of the correct option.`);
        if (Array.isArray(r)) { const q = r.filter(okQ).map(x => [x.q, x.o, +x.a, x.e || '']); if (q.length) D.questions[k] = q; }
      }
    }
    if (!list.some(k => (D.questions[k] || []).length)) { view.innerHTML = noAI(); return; }
    c.quizRun(mode, list.filter(k => (D.questions[k] || []).length).join(','));
  }

  /* ---------- DREAM SCHOOL ---------- */
  function dream() {
    const d = S.dream = S.dream || {}; const extra = S.moreSch = S.moreSch || {};
    const list = d.state && d.type ? [...new Set([...((SCH[d.state] || {})[d.type] || []), ...(extra[d.state + d.type] || [])])] : [];
    view.innerHTML = `<h1 class="page-title">Dream school <span class="grad">⭐</span></h1><p class="sub">Tell us where you want to study. We keep it for you and show it on your home page.</p>
    <div class="steps">
    <section class="card step"><span class="num">1</span><div><h3>Which state do you want to study in?</h3><select id="st"><option value="">Choose a state</option>${STATES.map(s => `<option ${d.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></section>
    ${d.state ? `<section class="card step"><span class="num">2</span><div><h3>Federal, State (public) or Private?</h3><div class="picker">${TYPES.map(([k, n, e]) => `<button class="mchip ${d.type === k ? 'on' : ''}" data-t="${k}">${e} ${n}</button>`).join('')}</div></div></section>` : ''}
    ${d.state && d.type ? `<section class="card step"><span class="num">3</span><div><h3>Pick your school</h3>${list.length ? '' : '<p class="muted">No schools saved for this choice yet. Ask the AI below, or type your school.</p>'}
      <div class="picker">${list.map(s => `<button class="mchip ${d.school === s ? 'on' : ''}" data-sc="${esc(s)}">🏫 ${esc(s)}</button>`).join('')}</div>
      <div class="row"><button class="btn small" id="more">✦ Ask AI for more schools</button><input id="own" placeholder="Or type a school name"><button class="btn small" id="addown">Add</button></div><small class="muted">Lists change each year. Confirm on the official JAMB brochure.</small></div></section>` : ''}
    ${d.school ? `<section class="card step"><span class="num">4</span><div><h3>Course and target</h3><div class="row"><input id="crs" placeholder="Course (e.g. Medicine)" value="${esc(d.course || '')}"><input id="tg" type="number" min="100" max="400" placeholder="Target UTME score" value="${d.target || ''}"><button class="btn primary" id="sv">Save my dream ✨</button></div>
      <button class="btn small" id="ask">✦ What will it take?</button><div id="ai" class="aibox"></div></div></section>` : ''}</div>`;
    const re = () => { save(); dream(); };
    $('#st').onchange = e => { d.state = e.target.value; d.type = ''; d.school = ''; re(); };
    $$('[data-t]').forEach(b => b.onclick = () => { d.type = b.dataset.t; d.school = ''; re(); });
    $$('[data-sc]').forEach(b => b.onclick = () => { d.school = b.dataset.sc; re(); });
    $('#addown') && ($('#addown').onclick = () => { const v = $('#own').value.trim(); if (!v) return; (extra[d.state + d.type] = extra[d.state + d.type] || []).push(v); d.school = v; re(); });
    $('#more') && ($('#more').onclick = async () => {
      $('#more').textContent = 'Asking…'; const tn = TYPES.find(t => t[0] === d.type)[1];
      const r = await askAI(`List up to 8 ${tn} universities in ${d.state}, Nigeria. Return ONLY a JSON array of school names.`, { json: true });
      if (Array.isArray(r) && r.length) { extra[d.state + d.type] = r.map(String); re(); } else { toast('AI is not available right now'); $('#more').textContent = '✦ Ask AI for more schools'; }
    });
    $('#sv') && ($('#sv').onclick = () => { d.course = $('#crs').value.trim(); d.target = +$('#tg').value || 0; save(); confetti(); toast('Dream saved ⭐'); });
    $('#ask') && ($('#ask').onclick = async () => {
      d.course = $('#crs').value.trim() || 'my course'; $('#ai').innerHTML = load('Thinking…');
      const r = await askAI(`A Nigerian student wants to study ${d.course} at ${d.school} (${d.state}). In 5 short lines: the usual JAMB subject combination for this course, a realistic UTME score range to aim for (say it changes yearly and to check the school), and 2 study tips. Plain text, no markdown.`);
      $('#ai').innerHTML = r ? `<p>${esc(r).replace(/\n/g, '<br>')}</p>` : noAI();
    });
  }

  /* ---------- NEWS + NOTIFICATIONS ---------- */
  const seen = () => S.seenNews || (S.seenNews = []), told = () => S.notified || (S.notified = []);
  const badge = () => { const n = news().filter(x => !seen().includes(x.id)).length; $$('[data-badge]').forEach(b => { b.textContent = n; b.hidden = !n; }); };
  function newsPage() {
    const L = news(), fresh = new Set(L.filter(x => !seen().includes(x.id)).map(x => x.id)), [f, ...rest] = L;
    const date = d => new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
    view.innerHTML = `<h1 class="page-title">Eko Space <span class="grad">News</span> 📰</h1><p class="sub">Fresh updates, study tips and announcements.</p>
    <div class="row"><button class="btn small" id="nt">🔔 Turn on notifications</button><button class="btn small ghost" id="nr">Mark all read</button></div>
    ${f ? `<article class="card nfeat"><span class="nemo">${f.emoji}</span><div><span class="pill">${esc(f.tag)}</span>${fresh.has(f.id) ? '<span class="new">NEW</span>' : ''}<h2>${esc(f.title)}</h2><p>${esc(f.body)}</p><small>${date(f.date)}</small>${f.link ? `<a class="btn small" href="${esc(f.link)}" target="_blank" rel="noopener">Read more ↗</a>` : ''}</div></article>` : '<p class="muted">No news yet.</p>'}
    <div class="grid news">${rest.map((n, i) => `<article class="card ncard" style="--h:${(i * 57 + 200) % 360}"><div class="nhead"><span>${n.emoji}</span>${fresh.has(n.id) ? '<em class="new">NEW</em>' : ''}</div><div class="nbody"><span class="pill">${esc(n.tag)}</span><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small>${date(n.date)}</small>${n.link ? `<a class="btn small" href="${esc(n.link)}" target="_blank" rel="noopener">Read more ↗</a>` : ''}</div></article>`).join('')}</div>`;
    $('#nt').onclick = () => { try { Notification.requestPermission().then(p => toast(p === 'granted' ? 'Notifications on 🔔' : 'Notifications blocked. In-app alerts still work.')); } catch { toast('Not supported here. In-app alerts still work.'); } };
    $('#nr').onclick = () => { S.seenNews = L.map(x => x.id); save(); badge(); toast('All caught up ✅'); };
    setTimeout(() => { S.seenNews = L.map(x => x.id); save(); badge(); }, 2500);
  }
  function check() {
    const u = news().filter(x => !told().includes(x.id)); if (!u.length) return;
    u.forEach(x => told().push(x.id)); save(); badge();
    const p = $('#pop'); p.innerHTML = `<span>${u[0].emoji}</span><div><b>${u.length > 1 ? u.length + ' new updates' : 'New on Eko Space'}</b><small>${esc(u[0].title)}</small></div><button aria-label="Close">×</button>`;
    p.classList.add('show'); p.onclick = e => { p.classList.remove('show'); if (e.target.tagName !== 'BUTTON') location.hash = '#/news'; };
    setTimeout(() => p.classList.remove('show'), 9000);
    try { if (Notification.permission === 'granted') new Notification('Eko Space: ' + u[0].title, { body: u[0].body.slice(0, 100) }); } catch { }
  }
  const poll = () => { const s = document.createElement('script'); s.src = 'news.js?t=' + Date.now(); s.onload = () => { check(); badge(); s.remove(); }; document.head.append(s); };
  setInterval(poll, 120000); setTimeout(check, 1800); badge();

  /* ---------- NAME ENTRY ---------- */
  const lg = $('#login');
  function renderUser() { const u = S.user, b = $('#userBtn'); b.innerHTML = u ? `<i>${esc(u.name[0].toUpperCase())}</i><span>${esc(u.name.split(' ')[0])}</span>` : '<i>👤</i><span>Your name</span>'; }
  function setUser(u) { S.user = u; save(); lg.classList.add('out'); renderUser(); toast(`Welcome, ${u.name.split(' ')[0]}! 🎉`); }
  $('#userBtn').onclick = () => { if (!S.user) lg.classList.remove('out'); else if (confirm(`Change your name from ${S.user.name}?`)) { S.user = null; save(); renderUser(); lg.classList.remove('out'); } };
  $('#lGo').onclick = () => { const n = $('#lName').value.trim(); if (n) setUser({ name: n }); };
  $('#lName').onkeydown = e => { if (e.key === 'Enter') $('#lGo').click(); };
  $('#lSkip').onclick = () => setUser({ name: 'Friend' });
  if (S.user) lg.classList.add('out'); renderUser();

  /* ---------- AI TUTOR ---------- */
  let tut = [];
  function tutor() {
    view.innerHTML = `<h1 class="page-title">AI Tutor <span class="grad">🤖</span></h1><p class="sub">Ask about any class, subject, JAMB or WAEC question.</p>
    <div class="card chat"><div id="msgs"></div><div class="picker">${['Explain photosynthesis simply', 'Give me a JAMB Maths shortcut', 'Quiz me on Government'].map(t => `<button class="mchip">${t}</button>`).join('')}</div>
    <form id="tf"><input id="ti" placeholder="Ask anything…" autocomplete="off"><button class="btn primary">Send</button></form></div>`;
    const add = (t, r) => { const d = document.createElement('div'); d.className = 'msg ' + r; d.textContent = t; $('#msgs').append(d); d.scrollIntoView({ block: 'end' }); return d; };
    tut.forEach(m => add(m.content, m.role === 'user' ? 'me' : 'ai'));
    $$('.chat .mchip').forEach(b => b.onclick = () => { $('#ti').value = b.textContent; $('#tf').requestSubmit(); });
    $('#tf').onsubmit = async e => {
      e.preventDefault(); const q = $('#ti').value.trim(); if (!q) return; $('#ti').value = ''; add(q, 'me'); tut.push({ role: 'user', content: q }); const d = add('Thinking…', 'ai');
      const SYS = `You are Eko, a friendly expert tutor for Nigerian students from primary school to SS3, JAMB and WAEC. Explain step by step in simple language with Nigerian examples, plain text only, and end with a short check question. Student: ${S.user?.name || 'a student'}.\n\n`;
      const m = tut.slice(-13).map((x, i) => i ? x : { ...x, content: SYS + x.content });
      const r = await askAI(null, { history: m, onText: t => { d.textContent = t; } });
      if (!r) { tut.pop(); d.textContent = "I can't reach the AI right now. Start the app with start.bat and add your key (see README)."; return; }
      d.textContent = r; tut.push({ role: 'assistant', content: r }); addXP(2);
    };
  }

  /* ---------- CALCULATOR ---------- */
  let ce = ''; const KEYS = ['sin(', 'cos(', 'tan(', 'C', 'log(', 'ln(', '√(', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '^', '+', '(', ')', 'π', '='];
  const key = k => {
    if (k === 'C') ce = ''; else if (k === '⌫') ce = ce.slice(0, -1);
    else if (k === '=') { try { if (/[a-z]/i.test(ce.replace(/sin|cos|tan|log|ln/g, ''))) throw 0; const x = ce.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**').replace(/π/g, 'Math.PI').replace(/√\(/g, 'Math.sqrt(').replace(/sin\(/g, 'S(').replace(/cos\(/g, 'Cs(').replace(/tan\(/g, 'T(').replace(/log\(/g, 'Math.log10(').replace(/ln\(/g, 'Math.log('); const r = Function('S', 'Cs', 'T', 'return (' + x + ')')(v => Math.sin(v * Math.PI / 180), v => Math.cos(v * Math.PI / 180), v => Math.tan(v * Math.PI / 180)); ce = Number.isFinite(r) ? String(+r.toPrecision(10)) : 'Error'; } catch { ce = 'Error'; } }
    else { if (ce === 'Error') ce = ''; ce += k; }
    $('#cd').textContent = ce || '0';
  };
  $('#ck').append(...KEYS.map(k => { const b = document.createElement('button'); b.textContent = k; b.className = 'ck' + (k === '=' ? ' eq' : ''); b.onclick = () => key(k); return b; }));
  $('#calcBtn').onclick = () => $('#cp').classList.toggle('hide'); $('#cd').textContent = '0';

  /* ---------- ANIMATION HELPERS ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .06 }) : null;
  let rq; new MutationObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => {
    $$('.card:not([data-rv]),.h:not([data-rv]),.page-title:not([data-rv]),.seg:not([data-rv])', view).forEach((el, i) => { if (el.closest('#qcard') || el.id === 'qcard') return; el.dataset.rv = 1; el.classList.add('rv'); el.style.setProperty('--i', i % 8); io ? io.observe(el) : el.classList.add('in'); });
  }); }).observe(view, { childList: true, subtree: true });
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.btn'); if (!b) return; const r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'ripple'; s.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`; b.append(s); setTimeout(() => s.remove(), 650); });

  document.addEventListener('pointermove', e => { const k = e.target.closest && e.target.closest('.card'); if (!k) return; const r = k.getBoundingClientRect(); k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  const B = mountBook(c); mountBot(c, B);
  return { '': home, exam, quiz, classes, class: klass, scheme, lesson, test, dream, news: newsPage, tutor, ...B.routes };
}
