# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

- **api-server** — Express 5 API. Mounted at `/api`. Routes: `/api/healthz`, `/api/chat` (Claude Sonnet via `@workspace/integrations-anthropic-ai`).
- **mobile** — Expo / React Native app "E-mate" (Gen Z EdTech tutor for Indian students).
- **mockup-sandbox** — Vite component preview surface for canvas iframes.

## E-mate (mobile) features

- **Auth** (`context/UserContext.tsx`) — AsyncStorage profile (`@emate/user/v2`) with name, email, isGuest, classLevel, board, subjects, goal, track, onboarded. `AuthGate` in `app/_layout.tsx` redirects to `/login` or `/onboarding`.
- **Login** (`app/login.tsx`) — name + email, social mocks, "Continue as guest".
- **Onboarding** (`app/onboarding.tsx`) — 5-step (Track → Year → Stream → Subjects → Goal) with skip; writes profile + `onboarded=true`.
- **Personalized home** (`app/index.tsx`) — greets by name, swaps orb queries by track, shows profile context line, locks Hard mode for guests, upsell card.
- **Question paper** (`app/paper.tsx`) — filters subjects to user's selection, locks Hard mode for guests with sign-in CTA.
- **Topper's notes** (`app/notes.tsx`) — filters by user's subjects, guests see preview-only with upsell card.
- **AI chat** (`app/ask.tsx`) — real Claude calls via `lib/api.ts → POST /api/chat` with `{messages, mode, profile}`. Voice mode toggle: web uses `SpeechRecognition` for STT (en-IN) and `expo-speech` for TTS; native gets TTS only.

