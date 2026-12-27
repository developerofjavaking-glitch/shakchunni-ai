# Cat

A cute, fun, **text-only** AI chatbot inspired by the classic ChatGPT interface — featuring an **animated illustrated Cat logo** and built for lighthearted chats with friends in natural **বাংলা (Bangla)**.

Powered by **OpenRouter (`openai/gpt-4o-mini`)** with real-time streaming responses, persistent **`localStorage`** chat memory, a matching SVG/PNG favicon, and rich social link-preview cards.

---

## Features

- **Clean ChatGPT-Style UI**: Collapsible sidebar, centered welcome screen with quick Bangla starter prompts, user/assistant message layout, markdown formatting, copyable code blocks, stop-generating button, copy & regenerate actions, and auto-scroll.
- **Animated Illustrated Cat Logo**: Custom vector illustration with smooth CSS animations (floating head, blinking blue eyes, twitching ears, wiggling whiskers, sparkling eye highlights, and a playful bounce while replying). Not a static photo!
- **Strictly Text-Only**: No file upload, attachment, or image-generation buttons anywhere in the interface.
- **Always Replies in Bangla**: Understands Bangla, Banglish, and English inputs, and responds naturally in expressive **বাংলা** (never Banglish), warmly addressing the user as **Miss Queen Raisa 👑** in natural conversation without repeating canned lines.
- **Persistent Chat Memory (`localStorage`)**:
  - Conversations (`shakchunni_chats_v1`), active open chat (`shakchunni_active_chat_v1`), and theme (`shakchunni_theme`) are saved automatically in browser `localStorage` (existing saved chats are preserved!).
  - Reloading the page restores your active chat right where you left off.
  - Up to **40 recent messages** are sent to `openai/gpt-4o-mini` on every turn for continuous context.
  - Search chats, rename conversations inline, delete individual chats, or clear all history.
- **Light & Dark Mode**: Instant theme toggle with zero flash on load (defaults to ChatGPT-style dark mode).
- **Rich Link Previews**: Includes a `1200×630` OpenGraph / Twitter Card preview image (`public/assets/og-preview.png`) with the illustrated Cat logo plus JSON-LD structured data.
- **Dual Runtime Support**: Runs seamlessly on both **Node.js/Express** (`server.ts` for local dev & Cloud Run) and **Vercel Serverless Functions** (`api/chat.ts`, `api/health.ts`, `vercel.json`).

---

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Lucide Icons, `react-markdown` + `remark-gfm`
- **Backend / API**:
  - Express + Vite middleware (`server.ts`) for local development and Node hosting
  - Vercel Serverless Functions (`api/chat.ts`, `api/health.ts`) for Vercel hosting
- **AI Provider**: [OpenRouter](https://openrouter.ai/) API using `openai/gpt-4o-mini` (SSE streaming)
- **Persistence**: Browser `localStorage` (no database or login required)
- **Fonts**: `Plus Jakarta Sans`, `Noto Sans Bengali`, and `JetBrains Mono`

---

## Project Structure

```text
├── api/
│   ├── chat.ts                 # Vercel serverless SSE chat endpoint (OpenRouter)
│   └── health.ts               # Vercel serverless health check endpoint
├── public/
│   ├── favicon.svg             # Illustrated circular Cat SVG favicon
│   ├── favicon.png             # PNG fallback & apple-touch icon
│   └── assets/
│       └── og-preview.png      # 1200×630 social link preview card
├── src/
│   ├── components/
│   │   ├── CatLogo.tsx         # Animated illustrated Cat logo component
│   │   ├── Composer.tsx        # Strictly text-only auto-growing message input
│   │   ├── MarkdownContent.tsx # Safe Markdown & copyable code block renderer
│   │   ├── MessageItem.tsx     # Chat bubble, avatar, streaming dot, copy/retry
│   │   └── Sidebar.tsx         # Collapsible history drawer, search, rename, theme
│   ├── App.tsx                 # Main chat shell, streaming client & localStorage sync
│   ├── index.css               # Tailwind v4 theme, dark variant & cat logo animations
│   ├── main.tsx                # React root entry point
│   └── types.ts                # Types, starter prompts & date grouping helpers
├── index.html                  # Fonts, theme init & OpenGraph/Twitter meta tags
├── server.ts                   # Express + Vite dev/prod server with dynamic OG URLs
├── vercel.json                 # Vercel build & SPA rewrite configuration
├── .env.example                # Environment variable template
└── package.json
```

---

## Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `OPENROUTER_API_KEY` | **Yes** | Your private OpenRouter API key from [openrouter.ai/keys](https://openrouter.ai/keys). Used strictly on the server. |
| `APP_URL` | Optional | Your deployed site URL (e.g., `https://cat-ai.vercel.app`). Sent as `HTTP-Referer` to OpenRouter and used for absolute OpenGraph preview URLs in `server.ts`. |

> **Security Note:** Never prefix `OPENROUTER_API_KEY` with `VITE_` and never commit a `.env` file containing real keys to GitHub.

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create your `.env` file**
   ```bash
   cp .env.example .env
   ```
   Add your OpenRouter API key:
   ```env
   OPENROUTER_API_KEY="sk-or-v1-your-real-key-here"
   APP_URL="http://localhost:3000"
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Build & lint**
   ```bash
   npm run build
   npm run lint
   ```

---

## Deploying to Vercel

This project is pre-configured for **Vercel** via `vercel.json` and the serverless endpoints in `api/`.

1. **Push your code to GitHub** (make sure `.env` is not committed — it is already in `.gitignore`).
2. **Import the repo on [vercel.com/new](https://vercel.com/new)** — Vercel automatically detects:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. **Add Environment Variables** in **Settings → Environment Variables**:
   - `OPENROUTER_API_KEY` = your real OpenRouter key (`sk-or-v1-...`)
   - `APP_URL` *(optional)* = your live Vercel URL (e.g., `https://cat-ai.vercel.app`)
4. **Deploy**, then *(for WhatsApp / Facebook / Messenger link previews on Vercel static HTML)* optionally replace `content="/assets/og-preview.png"` in `index.html` with your full deployed URL (`https://your-app.vercel.app/assets/og-preview.png`) and redeploy.

---

## Security Highlights

- **Server-Side API Key**: `OPENROUTER_API_KEY` is read exclusively on the server (`server.ts` and `api/chat.ts`) and never exposed to the browser bundle.
- **Role & Input Validation**: Incoming messages are validated and restricted strictly to `user` and `assistant` roles (capped at 40 messages, 8,000 characters each) so callers cannot override the system prompt.
- **Safe Rendering**: AI responses render via `react-markdown` without raw HTML injection.
- **Clean Cancellation**: Aborting or disconnecting cancels the upstream OpenRouter stream immediately.

---

## Troubleshooting

- **`OPENROUTER_API_KEY is not configured yet`**: Add `OPENROUTER_API_KEY` in `.env` (local), **Settings → Secrets** (AI Studio), or **Vercel → Settings → Environment Variables**, then restart/redeploy.
- **`401 / 403` invalid API key**: Check that your OpenRouter key has no extra quotes or spaces.
- **`402` insufficient credits**: Check your credit balance at [openrouter.ai/credits](https://openrouter.ai/credits).
- **`429` rate limit**: Wait a few seconds and retry.
- **Local chats disappeared**: Chats are stored in browser `localStorage` per domain, so clearing site data or using a different browser/device starts fresh.
