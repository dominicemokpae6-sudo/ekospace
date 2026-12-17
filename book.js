// Story Book: JAMB 2027 novel reader (student adds their own copy), read-aloud, AI summary + quiz, progress export.
import { askAI } from './ai.js';

export function mountBook(c) {
  const { $, $$, view, S, save, toast, esc, addXP, confetti } = c;
  const enc = encodeURIComponent, NAME = 'Wounds to Wings', AUTH = 'Samuel Adekoya';
  const bk = () => (S.book && S.book.chapters && S.book.chapters.length ? S.book : null);
  const synth = window.speechSynthesis; let playing = false;
  const load = m => `<div class="loader"><i></i><i></i><i></i><p>${esc(m)}</p></div>`;

  /* ----- read aloud ----- */
  const setBtn = () => { const b = $('#rd'); if (b) b.textContent = playing ? '⏹ Stop' : '🔊 Read aloud'; };
  function stop() { playing = false; try { synth && synth.cancel(); } catch { } setBtn(); }
  function speak(text, onEnd) {
    if (!synth) return toast('This browser cannot read aloud');
    stop();
    const parts = (text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*\s*/g) || [text]).flatMap(s => s.length > 220 ? s.match(/.{1,200}(\s|$)/g) : [s]);
    const vs = synth.getVoices(), v = vs.find(x => /en-NG/i.test(x.lang)) || vs.find(x => /en-GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang));
    let i = 0; playing = true; setBtn();
    const next = () => {
      if (!playing || i >= parts.length) { const was = playing; playing = false; setBtn(); if (was && onEnd) onEnd(); return; }
      const u = new SpeechSynthesisUtterance(parts[i++]); u.rate = +S.rate || 1; if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
      u.onend = next; u.onerror = next; synth.speak(u);
    };
    next();
  }
  addEventListener('hashchange', () => { if (!location.hash.startsWith('#/book/read')) stop(); });

  /* ----- book data ----- */
  function split(t) {
    t = t.replace(/\r/g, '').trim();
    const parts = t.split(/\n\s*(?=chapter\s+(?:\d+|[a-z]+)\b)/i).map(x => x.trim()).filter(x => x.length > 80);
    if (parts.length > 1) return parts.map((p, i) => { const nl = p.indexOf('\n'), has = nl > 0 && nl < 70; return { t: has ? p.slice(0, nl).trim() : 'Chapter ' + (i + 1), txt: has ? p.slice(nl).trim() : p }; });
    const out = []; let cur = '';
    t.split(/\n{2,}/).forEach(p => { if ((cur + p).length > 3200 && cur) { out.push(cur); cur = ''; } cur += p + '\n\n'; });
    if (cur.trim()) out.push(cur);
    return out.map((x, i) => ({ t: 'Part ' + (i + 1), txt: x.trim() }));
  }
  function markRead(i) {
    const b = bk(); if (!b || b.read[i]) return;
    b.read[i] = 1; b.min = (b.min || 0) + Math.max(1, Math.round(b.chapters[i].txt.split(/\s+/).length / 200)); save(); addXP(10);
    if (Object.keys(b.read).length === b.chapters.length) { confetti(); toast('You finished the whole book! 🏆'); } else toast('Chapter done +10 XP ✅');
  }
  const words = t => t.split(/\s+/).length;

  /* ----- pages ----- */
  function book(mode, idx) {
    const b = bk();
    if (b && mode === 'read') return read(+idx || 0);
    const done = b ? Object.keys(b.read).length : 0, pct = b ? Math.round(done / b.chapters.length * 100) : 0;
    view.innerHTML = `<h1 class="page-title">Story Book <span class="grad">📖</span></h1>
    <div class="card bookhero"><div class="cover"><b>${NAME}</b><small>${AUTH}</small></div>
      <div><span class="pill">JAMB UTME 2027 · Use of English</span><h2>${NAME}</h2>
      <p class="muted">By ${AUTH}. The prescribed novel for the 2027 UTME, replacing The Lekki Headmaster. News reports say JAMB gives each candidate a copy after registration. Add your copy here and Lumi will read it aloud, summarise chapters and quiz you.</p>
      <div class="row"><a class="btn small" href="https://myschoolgist.com/news/wounds-to-wings-utme-196280/" target="_blank" rel="noopener">About the novel ↗</a><a class="btn small" href="https://www.abstechconnect.com/blogs/wounds-to-wings-jamb-2027-reading-text-summary-and-guide" target="_blank" rel="noopener">Study guide ↗</a></div></div></div>
    ${b ? `<div class="card"><div class="row" style="justify-content:space-between"><b>${done}/${b.chapters.length} chapters read</b><span class="muted">${pct}%</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
      <div class="grid tiles">${b.chapters.map((ch, i) => `<a class="card tile" href="#/book/read/${i}"><span class="big-emoji">${b.read[i] ? '✅' : '📘'}</span><b>${esc(ch.t.slice(0, 28))}</b><small>${Math.max(1, Math.round(words(ch.txt) / 200))} min${b.quiz && b.quiz[i] != null ? ' · quiz ' + b.quiz[i] + '%' : ''}</small></a>`).join('')}</div>
      <button class="btn ghost small" id="rm">Remove my copy</button>`
      : `<div class="card"><h3>Add your copy</h3><textarea id="bkt" class="answer-bar" rows="8" placeholder="Paste the novel text here (copy it from your PDF)…"></textarea>
      <div class="row"><input type="file" id="bkf" accept=".txt,text/plain"><button class="btn primary" id="bks">Save book</button></div>
      <small class="muted">Your copy stays on this device. Only the chapter you ask about is sent to the AI.</small></div>`}`;
    $('#bkf') && ($('#bkf').onchange = async e => { const f = e.target.files[0]; if (f) $('#bkt').value = await f.text(); });
    $('#bks') && ($('#bks').onclick = () => {
      const t = $('#bkt').value.trim(); if (t.length < 500) return toast('That looks too short. Paste the full text.');
      S.book = { title: NAME, chapters: split(t), read: {}, quiz: {}, cur: 0, min: 0 }; save(); toast('Book saved 📚'); confetti(); book();
    });
    $('#rm') && ($('#rm').onclick = () => { if (confirm('Remove your copy and reading progress?')) { S.book = null; save(); book(); } });
  }
  function read(i) {
    const b = bk(), ch = b && b.chapters[i]; if (!ch) return book();
    b.cur = i; save(); const fs = S.fs || 18;
    view.innerHTML = `<a class="back" href="#/book">← all chapters</a><span class="pill">${NAME} · ${i + 1}/${b.chapters.length}</span><h1 class="page-title">${esc(ch.t)}</h1>
    <div class="card reader-ctl"><button class="btn small" id="rd">🔊 Read aloud</button><button class="btn small" id="ps">⏸</button>
      <label>Speed <select id="sp">${[.8, .9, 1, 1.1, 1.25].map(r => `<option ${(+S.rate || 1) === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
      <button class="btn small" id="fm">A−</button><button class="btn small" id="fp">A+</button>
      <button class="btn small" id="sm">✦ Summary</button><button class="btn small" id="qz">❓ Quiz me</button><button class="btn small primary" id="mk">${b.read[i] ? 'Read ✅' : 'Mark as read ✅'}</button></div>
    <article class="card reader" style="font-size:${fs}px">${ch.txt.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</article>
    <div id="aib"></div><div id="qzb"></div>
    <div class="row"><button class="btn" id="pv" ${i ? '' : 'disabled'}>← Prev</button><button class="btn primary" id="nx" ${i < b.chapters.length - 1 ? '' : 'disabled'}>Next →</button></div>`;
    $('#rd').onclick = () => playing ? stop() : speak(ch.txt, () => { markRead(i); read(i); });
    $('#ps').onclick = () => { try { synth.speaking && (synth.paused ? synth.resume() : synth.pause()); } catch { } };
    $('#sp').onchange = e => { S.rate = +e.target.value; save(); };
    $('#fm').onclick = () => { S.fs = Math.max(14, (S.fs || 18) - 2); save(); $('.reader').style.fontSize = S.fs + 'px'; };
    $('#fp').onclick = () => { S.fs = Math.min(30, (S.fs || 18) + 2); save(); $('.reader').style.fontSize = S.fs + 'px'; };
    $('#mk').onclick = () => { markRead(i); read(i); };
    $('#pv').onclick = () => location.hash = `#/book/read/${i - 1}`; $('#nx').onclick = () => location.hash = `#/book/read/${i + 1}`;
    $('#sm').onclick = async () => {
      $('#aib').innerHTML = `<div class="card">${load('Summarising…')}</div>`;
      const r = await askAI(`Summarise this novel chapter in 5 short bullet lines for a Nigerian secondary school student. Use only the text below. Plain text, no markdown symbols.\n\n${ch.txt.slice(0, 7000)}`);
      $('#aib').innerHTML = `<div class="card"><b>✦ Summary</b><p>${r ? esc(r).replace(/\n/g, '<br>') : 'The AI is not available right now.'}</p></div>`;
    };
    $('#qz').onclick = () => quiz(i, ch);
  }
  async function quiz(i, ch) {
    const z = $('#qzb'); z.innerHTML = `<div class="card">${load('Writing questions from this chapter…')}</div>`; z.scrollIntoView({ behavior: 'smooth' });
    const r = await askAI(`Write 5 multiple-choice comprehension questions based ONLY on this novel chapter, suitable for JAMB Use of English novel questions. Return ONLY valid JSON: [{"q":"","o":["","","",""],"a":0,"e":"short explanation"}] where a is the index 0-3 of the correct option.\n\n${ch.txt.slice(0, 7000)}`, { json: true });
    const M = (Array.isArray(r) ? r : []).filter(x => x && x.q && Array.isArray(x.o) && x.o.length === 4 && x.a >= 0 && x.a < 4);
    if (M.length < 3) { z.innerHTML = '<div class="card"><b>The AI is not available right now.</b></div>'; return; }
    const sel = Array(M.length).fill(null);
    z.innerHTML = `${M.map((x, k) => `<div class="card tq"><h3 class="qtext">${k + 1}. ${esc(x.q)}</h3><div class="opts">${x.o.map((o, n) => `<button class="opt" data-q="${k}" data-n="${n}"><kbd>${'ABCD'[n]}</kbd>${esc(o)}</button>`).join('')}</div></div>`).join('')}<button class="btn primary full" id="qs">Submit ✓</button><div id="qr"></div>`;
    $$('.opt[data-q]', z).forEach(b => b.onclick = () => { const q = +b.dataset.q; sel[q] = +b.dataset.n; $$(`.opt[data-q="${q}"]`, z).forEach(x => x.classList.toggle('picked', x === b)); });
    $('#qs').onclick = () => {
      const sc = M.reduce((n, x, k) => n + (sel[k] === +x.a), 0), pct = Math.round(sc / M.length * 100); $('#qs').disabled = true;
      const b = bk(); b.quiz = b.quiz || {}; b.quiz[i] = Math.max(b.quiz[i] || 0, pct); S.history.push({ mode: 'book', label: ch.t, pct, at: Date.now() }); S.history = S.history.slice(-30); save(); addXP(sc * 5); if (pct >= 70) confetti();
      $$('.opt[data-q]', z).forEach(x => { const q = M[+x.dataset.q]; x.disabled = true; if (+x.dataset.n === +q.a) x.classList.add('right'); else if (x.classList.contains('picked')) x.classList.add('wrong'); });
      $('#qr').innerHTML = `<div class="result card glass"><div class="ring" style="--v:${pct}"><b>${pct}%</b></div><h2>${sc} / ${M.length}</h2><p class="muted">${M.map((x, k) => `${k + 1}. ${esc(x.e || '')}`).join('<br>')}</p></div>`;
    };
  }

  /* ----- progress export ----- */
  const level = () => Math.floor(Math.sqrt(S.xp / 20)) + 1;
  function stats() {
    const b = bk(), done = b ? Object.keys(b.read).length : 0, n = b ? b.chapters.length : 0;
    const qs = b ? Object.values(b.quiz || {}) : [], avg = qs.length ? Math.round(qs.reduce((a, x) => a + x, 0) / qs.length) : null;
    const mins = Math.round((b ? b.min || 0 : 0) + Object.values(S.readLog || {}).reduce((a, x) => a + x, 0));
    return { name: S.user ? S.user.name : 'Eko Space learner', xp: S.xp, lvl: level(), streak: S.streak, done, n, avg, mins, lessons: Object.keys(S.lessons || {}).length };
  }
  const shareText = () => { const s = stats(); return `${s.name} on Eko Space: level ${s.lvl}, ${s.streak}-day streak, ${s.xp} XP. Reading "${NAME}": ${s.done}/${s.n || '?'} chapters${s.avg != null ? ', quiz average ' + s.avg + '%' : ''}, ${s.mins} minutes read. ${location.origin}`; };
  async function card() {
    const s = stats(), cv = document.createElement('canvas'); cv.width = 800; cv.height = 1000; const x = cv.getContext('2d'), F = 'Space Grotesk, system-ui, sans-serif';
    const g = x.createLinearGradient(0, 0, 800, 1000); g.addColorStop(0, '#2a1a8a'); g.addColorStop(.5, '#0f7a9a'); g.addColorStop(1, '#a0236f'); x.fillStyle = g; x.fillRect(0, 0, 800, 1000);
    [[120, 160, 240, '#7cf7ff55'], [700, 820, 280, '#ff5fa255'], [650, 260, 160, '#a78bfa55']].forEach(([a, b, r, col]) => { const rg = x.createRadialGradient(a, b, 0, a, b, r); rg.addColorStop(0, col); rg.addColorStop(1, 'transparent'); x.fillStyle = rg; x.fillRect(0, 0, 800, 1000); });
    const glass = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = 'rgba(255,255,255,.14)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; x.stroke(); };
    glass(50, 50, 700, 900, 48);
    x.fillStyle = '#fff'; x.font = `700 30px ${F}`; x.fillText('eko', 100, 120); x.fillStyle = '#7cf7ff'; x.fillText('Space ✦', 160, 120);
    let pic = null; if (S.user && S.user.pic) pic = await new Promise(r => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => r(im); im.onerror = () => r(null); im.src = S.user.pic; setTimeout(() => r(null), 1500); });
    x.save(); x.beginPath(); x.arc(160, 230, 60, 0, 7); x.clip(); if (pic) x.drawImage(pic, 100, 170, 120, 120); else { x.fillStyle = '#7cf7ff'; x.fillRect(100, 170, 120, 120); x.fillStyle = '#000'; x.font = `700 60px ${F}`; x.textAlign = 'center'; x.fillText(s.name[0].toUpperCase(), 160, 252); x.textAlign = 'left'; } x.restore();
    x.fillStyle = '#fff'; x.font = `700 44px ${F}`; x.fillText(s.name.slice(0, 18), 240, 225); x.fillStyle = '#ffffffb0'; x.font = `500 24px ${F}`; x.fillText(`Level ${s.lvl} · ${s.xp} XP`, 240, 265);
    [[s.streak + '🔥', 'DAY STREAK'], [s.mins + '', 'MIN READ'], [s.lessons + '', 'LESSONS']].forEach((v, i) => { glass(90 + i * 215, 340, 195, 130, 28); x.fillStyle = '#fff'; x.font = `700 44px ${F}`; x.fillText(v[0], 112 + i * 215, 410); x.fillStyle = '#ffffffa0'; x.font = `600 16px ${F}`; x.fillText(v[1], 112 + i * 215, 445); });
    x.fillStyle = '#fff'; x.font = `700 30px ${F}`; x.fillText('📖 ' + NAME, 100, 560); x.fillStyle = '#ffffffb0'; x.font = `500 22px ${F}`; x.fillText('by ' + AUTH + ' · JAMB UTME 2027', 100, 596);
    const p = s.n ? s.done / s.n : 0; glass(100, 630, 600, 36, 18); x.beginPath(); x.roundRect(104, 634, Math.max(28, 592 * p), 28, 14); x.fillStyle = '#7cf7ff'; x.fill();
    x.fillStyle = '#fff'; x.font = `700 28px ${F}`; x.fillText(s.n ? `${s.done} of ${s.n} chapters read (${Math.round(p * 100)}%)` : 'Starting my reading journey', 100, 730);
    x.fillStyle = '#ffffffb0'; x.font = `500 24px ${F}`; x.fillText(s.avg != null ? `Chapter quiz average: ${s.avg}%` : 'Chapter quizzes coming up', 100, 775);
    if (S.dream && S.dream.school) { x.fillStyle = '#fff'; x.font = `600 24px ${F}`; x.fillText('⭐ ' + ((S.dream.course || 'Dream') + ' at ' + S.dream.school).slice(0, 44), 100, 850); }
    x.fillStyle = '#ffffff90'; x.font = `500 20px ${F}`; x.fillText('Learning with Eko Space', 100, 910);
    return cv;
  }
  async function progress() {
    view.innerHTML = `<h1 class="page-title">My progress <span class="grad">📤</span></h1><p class="sub">Download your progress card or share it with friends and family.</p>
    <div class="card share-wrap">${load('Drawing your card…')}</div>`;
    const cv = await card();
    view.innerHTML = `<h1 class="page-title">My progress <span class="grad">📤</span></h1><p class="sub">Download your progress card or share it with friends and family.</p>
    <div class="card share-wrap"><img id="pimg" alt="Your progress card" src="${cv.toDataURL('image/png')}">
    <div class="row center"><button class="btn primary" id="dl">⬇ Download image</button><button class="btn" id="sh">Share</button><button class="btn" id="cp">Copy text</button><button class="btn ghost" id="js">Backup (.json)</button></div></div>`;
    const file = () => new Promise(r => cv.toBlob(r, 'image/png'));
    const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    $('#dl').onclick = async () => dl(await file(), 'eko-space-progress.png');
    $('#sh').onclick = async () => { const f = new File([await file()], 'eko-space-progress.png', { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: shareText() }); else if (navigator.share) await navigator.share({ text: shareText() }); else { await navigator.clipboard.writeText(shareText()); toast('Copied. Paste to share.'); } } catch { } };
    $('#cp').onclick = () => navigator.clipboard.writeText(shareText()).then(() => toast('Copied. Paste to share.')).catch(() => toast(shareText()));
    $('#js').onclick = () => dl(new Blob([JSON.stringify({ exported: new Date().toISOString(), stats: stats(), history: S.history, lessons: S.lessons, readLog: S.readLog, dream: S.dream }, null, 2)], { type: 'application/json' }), 'eko-space-backup.json');
  }

  /* ----- API for Lumi ----- */
  const text = i => { const b = bk(); return b && b.chapters[i] ? b.chapters[i].txt : ''; };
  return {
    routes: { book, progress },
    bk, markRead, speak, stop, text,
    readChapter(i) { const t = text(i); if (!t) { location.hash = '#/book'; return; } location.hash = `#/book/read/${i}`; speak(t, () => { markRead(i); }); },
    next() { const b = bk(); return b ? b.chapters.findIndex((_, i) => !b.read[i]) : -1; }
  };
}
