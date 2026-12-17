// One AI function for the whole app. Calls /api/ai (Vercel function that holds your Anthropic key).
// (When previewed inside claude.ai it uses Claude directly.)
let sp;
const smp = () => sp || (sp = (async () => { try { return window.claude?.use ? await claude.use('sample') : null; } catch { return null; } })());
export async function askAI(prompt, o = {}) {
  const msgs = o.history || [{ role: 'user', content: prompt }];
  const s = await smp();
  if (s) {
    try {
      if (o.json) return await s.json(prompt, { cache: false });
      const r = await s(o.history || prompt, { cache: false, onText: o.onText && (x => o.onText(x.text)) });
      return r.text;
    } catch { return null; }
  }
  try {
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: msgs }) });
    if (!r.ok) return null;
    const { text } = await r.json();
    if (!text) return null;
    if (!o.json) { o.onText && o.onText(text); return text; }
    const m = text.match(/[\[{][\s\S]*[\]}]/);
    return m ? JSON.parse(m[0]) : null;
  } catch { return null; }
}
