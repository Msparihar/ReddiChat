# ReddiChat

[![Live app](https://img.shields.io/badge/live-ReddiChat-ff5722)](https://reddichat.manishsingh.tech/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Built with Next.js](https://img.shields.io/badge/stack-Next.js%20%2B%20TypeScript-222222)](#tech-stack)

**Ask a question across Reddit and follow the threads behind the answer.** ReddiChat combines streaming AI chat, Reddit research tools, and public profile lookup in one web app.

**[Open the live app](https://reddichat.manishsingh.tech/)**

![ReddiChat Demo](assets/demo.gif)

[Watch full HD demo video (MP4)](assets/demo.mp4)

The video shows the live landing page, sample answers with real Reddit citations, and the Chat entry screen. Sign in to ask your own questions.

## What you can do

- **Try a cited example.** Switch between local LLMs, self-hosting, and developer careers on the landing page. Open a citation to read the Reddit discussion.
- **Ask follow-up questions.** Choose a supported Gemini or OpenAI model. Chat streams responses and saves conversations for later.
- **Research across communities.** Ask chat to search Reddit, summarize a thread, compare subreddits, or find trending posts. Configure Tavily to add web search.
- **Look up a user.** Search for a Reddit username and browse public posts, comments, media, and karma.

## Architecture

1. The [Next.js App Router](frontend/app) serves the landing page, chat, subreddit pages, user profiles, and API routes from one application.
2. The [chat endpoint](frontend/app/api/chat/stream/route.ts) checks the session and usage limits. It streams text and tool events to the browser using server-sent events.
3. The [AI agent](frontend/lib/ai/agent.ts) uses the Vercel AI SDK with Gemini or OpenAI. Its tools use the [Reddit OAuth client](frontend/lib/reddit/index.ts) and optional Tavily search.
4. The [database schema](frontend/lib/db/schema.ts) uses Drizzle and PostgreSQL for accounts, conversations, messages, and usage. Better Auth handles sessions, and S3-compatible storage supports attachments.

## Tech stack

| Layer | Tools |
| --- | --- |
| Web | Next.js 15, React 19, TypeScript, Tailwind CSS |
| Client state | Zustand, TanStack Query |
| AI and search | Vercel AI SDK, Gemini, OpenAI, Reddit API, Tavily |
| Auth and storage | Better Auth, Drizzle ORM, PostgreSQL, S3-compatible storage |
| Build and deploy | Bun, Next.js standalone output, Docker |

## Run locally

Install Git, Node.js 20 or later, Bun, and PostgreSQL. Create a local PostgreSQL database named `reddichat`.

1. Clone the repository and install dependencies.

   ```sh
   git clone https://github.com/Msparihar/ReddiChat.git
   cd ReddiChat/frontend
   bun install --frozen-lockfile
   cp .env.example .env
   ```

2. Set `DATABASE_URL` in `.env` to your local connection string.
3. Generate a unique `BETTER_AUTH_SECRET` with `openssl rand -hex 32`.
4. Set at least one model API key for chat. Set Reddit credentials for live Reddit tools and profile data.
5. Apply the database schema and start the app.

   ```sh
   bun run db:push
   bun run dev
   ```

6. Open [localhost:3000](http://localhost:3000) and select **Start Chatting**. You can create a local account with email and password.

Run `bun run build` from `frontend/` to build for production. The [Dockerfile](frontend/Dockerfile) packages the standalone build.

## Environment variables

Copy [the example file](frontend/.env.example) for local defaults and placeholders.

| Variable | Use |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. |
| `BETTER_AUTH_SECRET` | Unique secret for Better Auth. |
| `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` | Auth and public app URLs. Use `http://localhost:3000` for both locally. |
| `GEMINI_API_KEY`, `OPENAI_API_KEY` | Set one or both to enable the corresponding model provider. |
| `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET` | Required for live Reddit search, subreddit views, and user profiles. |
| `TAVILY_API_KEY` | Enables web search in chat. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Enable Google sign-in with callback path `/api/auth/callback/google`. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Enable GitHub sign-in with callback path `/api/auth/callback/github`. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET`, `S3_ENDPOINT` | Configure optional uploads. Set `S3_ENDPOINT` for custom S3-compatible storage. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Configure optional email for password resets, sign-in alerts, and contact messages. |

## License

ReddiChat is available under the [MIT License](LICENSE).
