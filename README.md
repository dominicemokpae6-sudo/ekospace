# Eko Space (flat folder, ready for Vercel)

All website files sit together in this one folder. The only sub-folder is `api/` (1 small file). Vercel requires that name for its server function, so do not rename or move it.

## Deploy on Vercel
1. Upload this whole folder to a GitHub repo (or run `vercel` inside it with the Vercel CLI).
2. Vercel > Add New > Project > import it. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
3. Settings > Environment Variables: add `ANTHROPIC_API_KEY` (your Anthropic key). This powers AI lessons, tests, the tutor and Lumi.
4. Deploy. After changing a variable, press Redeploy.

Tip: in the Anthropic console, set a monthly spend limit. Anyone who opens your site can use the AI, so the limit protects you.

## Daily news
Edit `news.js`: add a new item at the TOP with a NEW `id`, save and push.

## Story Book (Wounds to Wings, JAMB 2027)
The book text is not included. Each student pastes or uploads their own copy; it stays on their device.

## 3D models
Put a new .glb in this folder, name it `subject__name.glb` (example `biology__heart.glb`), run `python scan_models.py`, redeploy.
