# NOVA

Open-source, **local-first** AI desktop assistant for Windows (Ubuntu roadmap later).

NOVA aims to let ordinary users talk to their computer, run local models without mandatory cloud API keys, and automate desktop tasks with explicit permissions.

> **Current status (Phase 0–1):** Electron desktop shell with a secure IPC bridge, SQLite activity persistence, and the existing React UI. Local LLM inference, microphone/wake-word, screen vision, and real OS automation are **not** implemented yet. Computer-control actions are **dry-run only**.

## Features in this release

- Existing NOVA React UI (dashboard, assistant, control, vision, memory, skills, models, activity, settings)
- Electron main + sandboxed preload with `contextBridge`
- Typed `window.novaAPI` (no raw Node access in the renderer)
- Allowlisted IPC channels with payload validation
- SQLite-backed activity log persistence
- Honest dry-run staging for desktop actions (no shell/filesystem execution)

## Requirements

- Node.js 20+
- Windows 10/11 recommended for desktop runs
- npm 10+

## Quick start

```bash
npm install
npm run dev:electron
```

This starts the Vite UI on `http://127.0.0.1:3000` and opens the Electron window.

### UI-only (browser preview)

```bash
npm run dev
```

Browser preview uses a prototype bridge. Top bar shows **Desktop UI Prototype** when Electron is not connected.

### Production-style local run

```bash
npm run start
```

Builds the renderer and Electron bundles, then launches Electron loading `dist/`.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite UI only |
| `npm run dev:electron` | Vite + Electron (development) |
| `npm run build` | Production renderer build |
| `npm run build:electron` | Bundle Electron main/preload |
| `npm run build:app` | Renderer + Electron bundles |
| `npm run start` | Build and run Electron against `dist/` |
| `npm run typecheck` | TypeScript (renderer + Electron) |
| `npm run lint` | Typecheck + ESLint |
| `npm run clean` | Remove build artifacts |

## Architecture

```
src/                     React renderer (existing UI)
electron/main/           Electron main process
electron/preload/        contextBridge → window.novaAPI
electron/services/       runtime, activity (SQLite), permissions
```

Security defaults:

- `nodeIntegration: false`
- `contextIsolation: true`
- `sandbox: true`
- CSP headers on renderer responses
- IPC allowlist only — no arbitrary channel invoke from the UI

## Local AI and cloud APIs

NOVA is designed for **local models** (Ollama and similar) without requiring an API key.

Cloud providers are intentionally **out of scope** for Phase 0–1. Optional cloud integrations may appear later behind explicit opt-in settings. There is no Gemini (or other) API key in the default product path.

## License

MIT — see [LICENSE](./LICENSE).

Dependency licenses in this stack (React, Vite, Electron, sql.js, Lucide, Tailwind) are MIT/compatible open-source licenses suitable for MIT distribution. Re-check when adding new dependencies.
