# Mission HQ

**Live preview: [riazturton27.github.io/mission-hq](https://riazturton27.github.io/mission-hq/)**

Mission HQ is the human command layer for CES (ChopMan Engineering System) — a "dispatch tower" for managing portfolio backlog, project backlog, a Kanban story-execution board, AI agent allocation, terminal supervision, and a persistent semantic memory system.

This is a **front-end-only UI mockup**: realistic mock data, no real backend or API calls. Every state-changing action (move a card, allocate an agent, override a gate) routes through a single simulated command round-trip (`dispatchCommand`) that resolves to allowed or blocked-with-reason — never a silent local mutation — so the shape is ready to swap in a real API later.

## Stack

React + TypeScript + Vite, Zustand, TanStack Query, Tailwind CSS, xterm.js, Recharts, custom pointer-event drag-and-drop (no native HTML5 DnD).

## Surfaces

- **Portfolio Command Console** — cross-project gate health/artifact freshness, blocked-item triage, decision forum queue, model usage & spend
- **Project Command Console** — Kanban board (Backlog → Stories → Specification → Implementation → Testing → Deployed), backlog stage list, artifact timeline, agent cards, memory panel
- **Work Item Scope & Impact Guard** — manual checklist + AI-assisted classification modes, with Human Decision Record overrides for any block
- **Terminal dock** — persistent bottom panel (xterm-backed), stays mounted and streaming across every tab; project/agent/build-test/audit sessions

## Run it

```bash
npm install
npm run dev
```

```bash
npm run typecheck
npm run build
```
