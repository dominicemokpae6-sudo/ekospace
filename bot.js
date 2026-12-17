// Lumi, the reading-buddy pet. Pops up with questions, reads aloud, quizzes you, logs your reading.
import { askAI } from './ai.js';

export function mountBot(c, B) {
  const { $, $$, S, save, toast, esc, addXP, pick } = c;
  const NAME = 'Lumi', synth = window.speechSynthesis;
  const el = document.createElement('div'); el.id = 'bot';
  el.innerHTML = `<div class="bubble" id="bub"><p id="bt"></p><div class="bact" id="ba"></div></div>
    <div class="bot-panel hide" id="bp"><header><b>🦉 ${NAME}</b><small>your reading buddy</small><button id="bv" title="Let Lumi talk">🔇</button><button id="bx" aria-label="Close">×</button></header>
      <div id="bm"></div><div class="picker" id="bq"></div>
      <form id="bf"><input id="bi" placeholder="Talk to ${NAME}…" autocomplete="off"><button class="btn primary small">Send</button></form></div>
    <button class="pet" id="pet" aria-label="Open ${NAME}"><span>🦉</span><i></i></button>`;
  document.body.append(el);
  const n1 = () => (S.user && S.user.name ? S.user.name.split(' ')[0] : 'friend');
  const TIPS = ['Tip: read a few pages every day. Small and steady wins.', 'Tip: after each chapter, say out loud what happened. It helps you remember.', 'Tip: when you meet a new word, guess its meaning from the sentence first.', 'Tip: take a 5 minute break after 25 minutes of reading.'];
  let hb, hist = [];
  const talk = t => { if (S.botVoice && synth) { try { synth.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 1.05; synth.speak(u); } catch { } } };
  function say(m, acts = [], ms = 13000) {
    $('#bt').textContent = m; const a = $('#ba'); a.replaceChildren(...acts.map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { hide(); f(); }; return b; }));
    $('#bub').classList.add('show'); $('#pet').classList.add('talk'); setTimeout(() => $('#pet').classList.remove('talk'), 1500); talk(m);
    clearTimeout(hb); hb = setTimeout(hide, ms);
  }
  const hide = () => $('#bub').classList.remove('show');
  const add = (t, r) => { const d = document.createElement('div'); d.className = 'msg ' + r; d.textContent = t; $('#bm').append(d); d.scrollIntoView({ block: 'end' }); return d; };
  function open(pre) { hide(); $('#bp').classList.remove('hide'); if (!$('#bm').children.length) add(`Hi ${n1()}! I'm ${NAME} 🦉 Your reading buddy. What shall we do?`, 'ai'); if (pre) $('#bi').value = pre; menu(); }
  function menu() {
    const b = B.bk(), nx = B.next();
    const acts = [['📖 Read to me', () => { if (nx >= 0 || b) B.readChapter(nx >= 0 ? nx : (b.cur || 0)); else { add('Add your novel in Story Book first.', 'ai'); location.hash = '#/book'; } }], ['❓ Quiz me', () => { if (b) location.hash = '#/book/read/' + (b.cur || 0); else location.hash = '#/exam'; }], ['📝 Log my reading', logAsk]];
    $('#bq').replaceChildren(...acts.map(([t, f]) => { const x = document.createElement('button'); x.className = 'mchip'; x.textContent = t; x.onclick = f; return x; }));
  }
  function logAsk() {
    add('How many minutes did you read today?', 'ai');
    $('#bq').replaceChildren(...[10, 20, 30, 45, 60].map(m => { const x = document.createElement('button'); x.className = 'mchip'; x.textContent = m + ' min'; x.onclick = () => { const d = new Date().toDateString(); S.readLog = S.readLog || {}; S.readLog[d] = (S.readLog[d] || 0) + m; save(); addXP(5); add(`${m} minutes logged. Well done, ${n1()}! +5 XP 🎉`, 'ai'); menu(); }; return x; }));
  }
  const prompts = () => {
    const b = B.bk(), nx = B.next(), L = [];
    if (!b) L.push({ m: `Hi ${n1()}! I'm ${NAME}. Add your JAMB novel in Story Book and I'll read it with you.`, a: [['Open Story Book', () => location.hash = '#/book']] });
    else {
      if (nx >= 0) L.push({ m: `Have you finished "${b.chapters[nx].t}" yet?`, a: [['Yes ✅', () => { B.markRead(nx); say('Great reading! Want a quick quiz on it?', [['Quiz me', () => location.hash = '#/book/read/' + nx]]); }], ['Not yet', () => say('No stress. Want me to read it to you?', [['Read to me', () => B.readChapter(nx)]])]] });
      L.push({ m: 'Quick check: what is one thing you remember from your last chapter?', a: [['Tell Lumi', () => open('I remember that ')]] });
    }
    L.push({ m: pick(TIPS) }, { m: `Streak check, ${n1()}: have you read or practised today?`, a: [['Yes 🔥', () => { addXP(3); say('Keep it up! 💪'); }], ['Not yet', () => say("Let's do 10 minutes now!", [['Start a quiz', () => location.hash = '#/exam']])]] }, { m: 'Want to log your reading minutes today?', a: [['Log it', () => { open(); logAsk(); }]] });
    return L;
  };
  const ready = () => S.user && $('#login').classList.contains('out');
  function nudge() { if (!ready() || !$('#bp').classList.contains('hide') || document.hidden || /#\/quiz/.test(location.hash)) return; const p = pick(prompts()); say(p.m, p.a || []); }
  $('#pet').onclick = () => $('#bp').classList.contains('hide') ? open() : $('#bp').classList.add('hide');
  $('#bx').onclick = () => $('#bp').classList.add('hide');
  $('#bv').onclick = () => { S.botVoice = !S.botVoice; save(); $('#bv').textContent = S.botVoice ? '🔊' : '🔇'; toast(S.botVoice ? 'Lumi will talk' : 'Lumi is quiet'); };
  $('#bv').textContent = S.botVoice ? '🔊' : '🔇';
  $('#bf').onsubmit = async e => {
    e.preventDefault(); const q = $('#bi').value.trim(); if (!q) return; $('#bi').value = ''; add(q, 'me'); hist.push({ role: 'user', content: q }); const d = add('…', 'ai');
    const b = B.bk(), cur = b ? B.text(b.cur || 0).slice(0, 2500) : '';
    const SYS = `You are Lumi, a cheerful owl reading buddy inside a Nigerian students' learning app. Student: ${n1()}. Keep replies to 3 short sentences, encourage the reading journey, then ask ONE simple question back. Plain text only. ${b ? `The student is reading "${b.title}" (JAMB 2027 novel). Chapters read: ${Object.keys(b.read).length}/${b.chapters.length}. Current chapter excerpt (use only this for story facts, never invent plot): ${cur}` : 'No novel is loaded yet; do not invent facts about the novel.'}\n\n`;
    const m = hist.slice(-13).map((x, i) => i ? x : { ...x, content: SYS + x.content });
    const r = await askAI(null, { history: m });
    if (!r) { hist.pop(); d.textContent = "I can't reach my brain right now. Try again soon!"; return; }
    d.textContent = r; hist.push({ role: 'assistant', content: r }); talk(r); addXP(1);
  };
  setTimeout(() => { if (ready()) say(`Hi ${n1()}! I'm ${NAME} 🦉 I'll pop in to help with your reading. Tap me anytime!`, [['Say hi', () => open()]]); }, 5000);
  setInterval(nudge, 110000);
}
