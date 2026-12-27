# Shakchunni Ai

A fun, fast, **text-only** AI chatbot inspired by the classic ChatGPT interface — built for lighthearted chats with friends in **English**, **Bangla (বাংলা)**, and **Banglish**.

Powered by **OpenRouter (`openai/gpt-4o-mini`)** with real-time streaming responses, persistent **`localStorage`** chat memory, a custom cropped logo & favicon, and rich social link-preview cards.

---

## Features

- **Clean ChatGPT-Style UI**: Collapsible sidebar, centered welcome screen with quick starter prompts, user/assistant message layout, markdown formatting, copyable code blocks, stop-generating button, copy & regenerate actions, and auto-scroll.
- **Strictly Text-Only**: No file upload, attachment, or image-generation buttons anywhere in the interface.
- **Multi-Language Fun Personality**: Speaks naturally in English, Bangla, and Banglish — matching whichever language you type in.
- **Custom Greeting**: Automatically greets users who say `hi`, `hello`, `hey`, etc. with:
  - `Hi! Miss Queen Raisa 👑. How can I help you? 🙃`
  - `Hello! Miss Queen Raisa 👑. How can I help you? 🙃` (when greeted with `hello`)
- **Persistent Chat Memory (`localStorage`)**:
  - All conversations (`shakchunni_chats_v1`), the currently open chat (`shakchunni_active_chat_v1`), and theme preference (`shakchunni_theme`) are saved automatically in your browser's `localStorage`.
  - Reloading the page reopens your active chat right where you left off.
  - Up to **40 recent messages** of the current conversation are sent to `openai/gpt-4o-mini` on every turn so the bot remembers context, names, and earlier jokes seamlessly.
  - Search chats, rename conversations inline, delete individual chats, or clear all history.
- **Light & Dark Mode**: Instant theme toggle with zero flash on load (defaults to ChatGPT-style dark mode).
- **Custom Logo & Rich Link Previews**:
  - Uses the cropped portrait logo (watermark removed, original artwork untouched) across the sidebar, header, avatars, welcome screen, and circular browser tab favicon.
  - Includes a `1200×630` OpenGraph / Twitter Card preview image (`public/assets/og-preview.png`) plus JSON-LD structured data so shared links show the bot's details and logo.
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
│   ├── favicon.png             # Circular cropped favicon
│   └── assets/
│       ├── og-preview.png      # 1200×630 social link preview card
│       └── shakchunni-logo.png # Cropped portrait logo (watermark removed)
├── src/
│   ├── components/
│   │   ├── Composer.tsx        # Strictly text-only auto-growing message input
│   │   ├── MarkdownContent.tsx # Safe Markdown & copyable code block renderer
│   │   ├── MessageItem.tsx     # Chat bubble, avatar, streaming dot, copy/retry
│   │   ├── ShakchunniLogo.tsx  # Centralized circular brand logo component
│   │   └── Sidebar.tsx         # Collapsible history drawer, search, rename, theme
│   ├── App.tsx                 # Main chat shell, streaming client & localStorage sync
│   ├── index.css               # Tailwind v4 theme, dark variant & scrollbars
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
| `APP_URL` | Optional | Your deployed site URL (e.g., `https://your-app.vercel.app`). Sent as `HTTP-Referer` to OpenRouter and used for absolute OpenGraph preview URLs in `server.ts`. |

> **Security Note:** Never prefix `OPENROUTER_API_KEY` with `VITE_` and never commit a `.env` file containing real keys to GitHub.

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create your `.env` file**
   Copy `.env.example` to `.env` and add your OpenRouter API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   OPENROUTER_API_KEY="sk-or-v1-your-real-key-here"
   APP_URL="http://localhost:3000"
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Build for production**
   ```bash
   npm run build
   npm run lint
   ```

---

## Deploying to Vercel

This project is pre-configured for **Vercel** via `vercel.json` and the serverless endpoints in `api/`.

### Step 1: Push your project to GitHub
Make sure `.env` is ignored (it is already in `.gitignore`) and push the repository to your GitHub account.

### Step 2: Import into Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Vercel will automatically detect the settings from `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### Step 3: Add Environment Variables
In your Vercel project, go to **Settings → Environment Variables** and add:
- **Name**: `OPENROUTER_API_KEY`
  **Value**: your real OpenRouter API key (`sk-or-v1-...`)
- **Name**: `APP_URL` *(optional)*
  **Value**: your live Vercel URL (e.g., `https://shakchunni-ai.vercel.app`)

Apply them to **Production** (and **Preview** if desired), then click **Deploy**.

### Step 4: Verify Live Preview Card on WhatsApp / Facebook / Messenger
When running through `server.ts` (Express), `og:image`, `twitter:image`, `og:url`, and `<link rel="canonical">` are automatically rewritten to full absolute URLs.

When hosting static `dist/index.html` on **Vercel**, some chat apps (like WhatsApp and Facebook Messenger) strictly require a full `https://` URL for preview images. After your first deploy, replace the two relative `content="/assets/og-preview.png"` values in `index.html` with your live URL:
```html
<meta property="og:image" content="https://your-app.vercel.app/assets/og-preview.png" />
<meta name="twitter:image" content="https://your-app.vercel.app/assets/og-preview.png" />
<meta property="og:url" content="https://your-app.vercel.app/" />
```
Commit and redeploy — your link previews will now appear automatically with the logo and description whenever you share the URL.

---

## Security Highlights

- **Server-Side API Key**: `OPENROUTER_API_KEY` is only accessed on the server (`server.ts` and `api/chat.ts`) and never exposed to the browser bundle.
- **Role & Input Validation**: Incoming messages are validated and restricted strictly to `user` and `assistant` roles (capped at 40 messages, 8,000 characters each) so callers cannot override the system prompt.
- **Safe Rendering**: AI responses are rendered through `react-markdown` with safe HTML handling (no raw HTML injection).
- **Clean Cancellation**: Aborting or closing a response cancels the upstream OpenRouter stream immediately.

---

## Troubleshooting

- **`OPENROUTER_API_KEY is not configured yet`**: Make sure `OPENROUTER_API_KEY` is added in your `.env` file (local), **Settings → Secrets** (AI Studio), or **Vercel → Settings → Environment Variables**, then redeploy/restart.
- **`401 / 403` invalid API key**: Double-check that your OpenRouter key is copied fully with no extra quotes or spaces.
- **`402` insufficient credits**: Check your OpenRouter credit balance at [openrouter.ai/credits](https://openrouter.ai/credits).
- **`429` rate limit**: Wait a few seconds and retry the message.
- **Local chats disappeared**: Chat history is stored in your browser's `localStorage` per domain, so clearing browser site data or opening from a different browser/device starts with a fresh list.
