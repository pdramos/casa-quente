# Publish Casa Quente (GitHub + Netlify)

The app is static, plus one Netlify Function (`/api/ask`) that holds the AI key. Host the whole thing on Netlify so the app and the function share one origin.

## 1. Code on GitHub (public repo, required by the hackathon)
1. Create a new public repository on github.com, e.g. `casa-quente`.
2. Upload / push the contents of this folder (`casa-quente-app`). `.gitignore` already excludes `.env`.
3. **Check no key is in the code**: search the repo for `gsk_`. There must be zero results.

## 2. Netlify (live link)
1. Sign in at netlify.com and choose **Add new project → Import from GitHub**, then pick the repo.
2. Build settings are read from `netlify.toml` (publish `.`, build command `node scripts/make-guides.mjs`).
3. Go to **Project configuration → Environment variables** and add:
   - `GROQ_API_KEY` = your Groq key (mark it as a secret)
   - optional `GROQ_MODEL` = a model id from your Groq console (the function also tries `llama-3.1-8b-instant`, `openai/gpt-oss-20b`, `llama-3.3-70b-versatile`)
4. Trigger a deploy. Your link will look like `https://<name>.netlify.app`.

## 3. Test
- Open the link on your iPhone in Safari, then Share → **Add to Home Screen**.
- More → Ask Casa Quente → "I feel dizzy near my heater". You should see "AI wording of the verified guide".
- Switch to airplane mode and ask again: you should still get the guide (offline fallback).

## Security notes
- The key lives only in Netlify's environment. The browser never sees it.
- The function only accepts a known guide id and a question up to 300 characters, refuses emergency phrases (the app handles those), limits requests per IP, and tells the model to answer only from the verified guide.
- If a key was ever pasted in a chat or committed by mistake, create a new one in the Groq console and delete the old one.
