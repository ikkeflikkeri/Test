# Roadmap: Test

**Goal**: Build and ship a playable game.

**Current Phase**: Prototype

---

## Phase 1 — Concept ✅

**Goal**: Define what we're building and validate the core idea before writing production code.

| # | Task | Owner | Status |
|---|------|-------|--------|
| TES-2 | Create Game Design Document | Game Designer | Done |
| TES-3 | Evaluate and document technology choices | Engineer | Done |
| TES-4 | Initialize GitHub repository | Engineer | Done |

**Deliverables**:
- `docs/GDD.md` — game design document (genre, core mechanic, loop, progression, controls, audience)
- `docs/TECH-STACK.md` — engine, language, tooling decisions with rationale
- Git repo on main with README and branch protection

**Exit criteria**: GDD reviewed and approved. Tech stack documented. Repo live.

---

## Phase 2 — Prototype

**Goal**: Prove the core mechanic works in a playable vertical slice. Ugly but functional.

| # | Task | Owner | Status |
|---|------|-------|--------|
| TES-6 | Scaffold project with chosen engine and build pipeline | Engineer | Assigned |
| TES-7 | Implement core game loop (input → update → render) | Engineer | Blocked (TES-6) |
| TES-8 | Create placeholder art assets (sprites, tiles, backgrounds) | Game Artist | Assigned |
| TES-9 | Implement core mechanic prototype (playable interaction) | Engineer | Blocked (TES-6, TES-7) |
| TES-10 | Integrate basic audio (placeholder SFX and music) | Audio Designer | Blocked (TES-6) |
| TES-11 | Internal playtest: does the core mechanic feel good? | Game Designer | Blocked (TES-9) |

**Deliverables**:
- Playable prototype with core mechanic working end-to-end
- Placeholder art and audio integrated
- Build runs locally with one command

**Exit criteria**: Core mechanic is playable and internally validated. Team agrees it's fun enough to continue.

---

## Phase 3 — Vertical Slice

**Goal**: One polished level/area that represents the final quality bar. Art, audio, UI, and gameplay at shippable quality for one slice.

| # | Task | Owner | Status |
|---|------|-------|--------|
| TES-12 | Design first level/area layout and encounter progression | Game Designer | Planned |
| TES-13 | Implement player progression systems (scoring, health, upgrades) | Engineer | Planned |
| TES-14 | Create final art for vertical slice (characters, environment, UI) | Game Artist | Planned |
| TES-15 | Build UI system (HUD, menus, pause, game-over) | Engineer | Planned |
| TES-16 | Compose and integrate music and SFX for vertical slice | Audio Designer | Planned |
| TES-17 | Implement save/load system | Engineer | Planned |
| TES-18 | Vertical slice QA and polish pass | Engineer + Game Designer | Planned |

**Deliverables**:
- One complete level/area at final visual and audio quality
- Full game loop (start → play → end) for the slice
- UI and HUD functional
- Save/load working

**Exit criteria**: Vertical slice plays start to finish without crashes. Visual and audio quality meets target. Stakeholder sign-off.

---

## Phase 4 — Production

**Goal**: Build all content. Every level, every enemy, every asset. Full game scope.

| # | Task | Owner | Status |
|---|------|-------|--------|
| TES-19 | Build all remaining levels/areas | Engineer | Planned |
| TES-20 | Create all game art assets | Game Artist | Planned |
| TES-21 | Compose full soundtrack and SFX library | Audio Designer | Planned |
| TES-22 | Implement all enemy/NPC types and AI behaviors | Engineer | Planned |
| TES-23 | Balance pass: difficulty, economy, progression curve | Game Designer | Planned |
| TES-24 | Localization and accessibility features | Engineer | Planned |

**Deliverables**:
- All game content complete and integrated
- Full playthrough possible
- Difficulty balanced
- Accessibility and localization scaffolded

**Exit criteria**: Full game playable end-to-end. Content complete. No placeholder assets.

---

## Phase 5 — Polish & Ship

**Goal**: Fix bugs, optimize performance, and ship.

| # | Task | Owner | Status |
|---|------|-------|--------|
| TES-25 | Performance optimization pass | Engineer | Planned |
| TES-26 | Full QA pass and bug fix sprint | Engineer | Planned |
| TES-27 | Final art and audio polish | Game Artist + Audio Designer | Planned |
| TES-28 | Build distribution packages (Web, Desktop, Mobile) | Engineer | Planned |
| TES-29 | Store pages, screenshots, trailer | Game Artist + Game Designer | Planned |
| TES-30 | Launch | CEO | Planned |

**Deliverables**:
- Shippable builds for target platforms
- Store pages live
- Known bugs at acceptable threshold

**Exit criteria**: Game ships on target platform(s). Post-launch monitoring active.

---

## Dependencies

```
Concept ──→ Prototype ──→ Vertical Slice ──→ Production ──→ Polish & Ship
```

Each phase gates the next. No phase starts until the previous exit criteria are met.

## Resolved Questions

- [x] What is the game genre and core mechanic? — Action roguelite, "The Drift" movement-based auto-attack (GDD)
- [x] What engine are we using? — Phaser (HTML5 game engine, per GDD)
- [x] Target platform(s)? — Web (HTML5, desktop browser primary)
- [ ] Monetization model? — TBD
- [x] Art style direction? — Pixel art, 16×16 sprites, dark atmosphere (GDD Art Direction)
