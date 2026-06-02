# Driftwell

Action roguelite (top-down, wave-based survival) built with Phaser 3, TypeScript, and Vite.

You are a lone warden standing at the edge of a collapsing world. Monsters pour from rifts in the earth. Move, dodge, and let your auto-attacking weapons do the work. Each run, choose upgrades that stack into absurd combos.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Game Engine | Phaser 3 |
| Language | TypeScript 5 |
| Bundler | Vite 6 |

## Prerequisites

- Node.js >= 20
- npm >= 10

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Opens a dev server at `http://localhost:3000` with hot reload. You should see a dark canvas with the title "DRIFTWELL" confirming Phaser is initialized.

## Build

```bash
npm run build
npm run preview
```

## Other Commands

```bash
npm run typecheck   # TypeScript type-check without emitting
```

## Project Structure

```
├── docs/                   # Design documents (GDD, tech stack)
│   ├── GDD.md             # Game Design Document
│   └── TECH-STACK.md      # Web app tech stack (separate project)
├── public/
│   └── assets/
│       ├── .gitkeep       # Sprite assets go here
│       └── audio/
│           └── .gitkeep   # Audio assets go here
├── src/
│   ├── main.ts            # Game entry point — Phaser config & boot
│   ├── config/
│   │   └── gameConfig.ts  # Tuning parameters (GDD values)
│   └── scenes/
│       └── BootScene.ts   # Initial scene — renders blank canvas
├── index.html             # HTML shell
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Game Design

See [docs/GDD.md](docs/GDD.md) for the full game design document — mechanics, progression, economy, tuning parameters, and art/audio direction.
