# Game Design Document

## Concept

**Title:** Driftwell
**Genre:** Action roguelite (top-down, wave-based survival)
**Platform:** Web (HTML5 / Phaser, desktop browser primary)
**Target audience:** Casual-to-midcore players who enjoy short-session action games (20–30 min runs). Fans of *Vampire Survivors*, *Brotato*, and *Halls of Torment*.
**Pitch:** You are a lone warden standing at the edge of a collapsing world. Monsters pour from rifts in the earth. You can't stop the rifts — you can only survive long enough to seal them. Move, dodge, and let your auto-attacking weapons do the work. Each run, choose upgrades that stack into absurd combos. Die, learn, unlock, try again. Runs are 15–20 minutes. One more run is always tempting.

**What makes it unique:** The "drift" mechanic — the player's movement direction continuously rotates their attack cone, so positioning and momentum *are* aiming. Stand still and you're safe from nothing. Keep moving and your weapons sweep the field. It creates a dance-like flow state where dodging and attacking are the same verb.

## Core Mechanic

**The Drift:** The player moves in 8 directions with WASD / left stick. The player has no manual attack button. Instead, equipped weapons auto-fire in a **forward arc** based on the player's **current velocity direction**. Change direction → the attack cone sweeps to match.

- **Input:** Movement direction (WASD / stick)
- **Action:** Player moves; weapons fire in movement direction
- **Feedback:** Projectiles stream from the player in the direction of travel; visual trail shows the active arc; enemies pop with hit-stop and particles
- **Consequence:** Positioning *is* combat. Walking into a gap between enemy groups sweeps your cone through both clusters. Standing still leaves you vulnerable with a fixed forward cone.

This single verb (move) drives both survival and offense, keeping the control scheme simple while creating deep tactical decisions.

## Game Loop

### Moment-to-moment (5 seconds)

Move to avoid enemy projectiles and contact damage. Your weapons auto-fire as you move, sweeping across enemies in your path. Pick up XP gems dropped by kills. Watch the wave timer — the next wave is coming.

### Session loop (15–20 minutes)

1. **Choose a character** (each starts with different base stats and one unique weapon).
2. **Survive waves** of increasing enemy count and variety. Between waves (or every N seconds), a **level-up screen** pauses the action and offers 3 random upgrades (weapons, stat boosts, weapon evolutions).
3. **Build synergies** — weapon combos create emergent power (e.g., orbiting shield + piercing projectile = sweeping death corridor).
4. **Face the Rift Guardian** at minute 15. Defeat it to win the run.
5. **Die or win** → results screen → meta progression unlocks.

### Meta loop (multi-session)

- **Unlock new characters** by completing challenges (e.g., "reach wave 10 without taking damage").
- **Unlock new weapons** that enter the upgrade pool for future runs.
- **Unlock persistent buffs** (small stat boosts that carry between runs, capped to maintain challenge).
- **Discover lore fragments** hidden in each arena that piece together the world's story.
- **Ascension difficulty tiers** — after first win, unlock harder modifiers (faster enemies, fewer heals, elite waves).

## Mechanics

| Mechanic | Description | Introduced | Interacts with |
| :------- | :---------- | :--------- | :------------- |
| Movement (Drift) | 8-directional movement determines attack direction | Start | All weapons, dodge |
| Auto-attack | Weapons fire automatically in movement-facing arc | Start | Movement, upgrade choices |
| XP gems | Enemies drop gems; collecting them fills level-up bar | Start | Level-up, magnet upgrades |
| Level-up choices | 3 random options: new weapon, stat boost, or weapon evolution | Wave 1 end | Upgrade pool, synergies |
| Weapon evolution | Combining a max-level weapon + a specific passive triggers evolution | Mid-run | Level-up, weapon combos |
| Wave system | Enemy spawns increase in count and variety over time | Start | Enemy types, difficulty |
| Rift Guardian | Boss encounter at minute 15; win condition | Minute 15 | All mechanics |
| Dodge dash | Short invincibility dash on Space / right trigger; cooldown-based | Wave 3 | Movement, enemy patterns |
| Magnetism | XP gems are pulled toward player within radius | Start (small radius) | XP gems, stat upgrades |
| Health / damage | Player HP; contact and projectile damage from enemies | Start | Healing items, HP upgrades |

## Progression

### Intra-run (within a single run)

1. **XP-based leveling** — killing enemies drops gems → collect → level up → choose 1 of 3 upgrades.
2. **Weapon levels** — each weapon has 5 levels; picking the same weapon again upgrades it (more damage, wider arc, faster fire rate, etc.).
3. **Weapon evolution** — at weapon level 5 + specific passive item equipped, weapon transforms (e.g., "Fireball" → "Meteor Rain").
4. **Difficulty ramp** — enemy HP and count scale every 30 seconds. New enemy types introduced at minutes 1, 3, 5, 8, 12, 15.

### Meta (between runs)

| Unlock | Condition | Effect |
| :----- | :-------- | :----- |
| New character | Complete specific challenge | Different base stats + unique starting weapon |
| New weapon | Survive to minute X with character Y | Adds weapon to global upgrade pool |
| Persistent buff | Spend unlock currency earned per run | Small permanent stat boost (max 10 stacks each) |
| Lore fragment | Find hidden in arena | Unlocks journal entry |
| Ascension tier | Win a run | +1 ascension modifier (harder, better rewards) |

### Difficulty gates

- **Skill gates:** Enemy patterns require learning dodge timing. Wave composition forces adaptation.
- **Content gates:** New characters/weapons locked behind achievements, not grinding.
- **No grinding required:** A skilled player can unlock everything in ~10 runs. A casual player in ~20.

## Economy

### Resources

| Resource | Source | Sink |
| :------- | :----- | :--- |
| XP gems | Enemy kills | Level-up upgrades |
| HP orb | Rare enemy drop / wave reward | Restore 10–25 HP |
| Unlock currency (Echoes) | Earned at run end (amount = time survived × kill count modifier) | Meta unlocks (characters, weapons, buffs) |
| Evolution catalyst | Dropped by elite enemies | Triggers weapon evolution when paired with max-level weapon |

### Balance targets

- **XP curve:** Level 1→2 takes ~15 seconds. Each subsequent level takes +5 seconds more. Level cap at 30.
- **Currency earn rate:** ~50 Echoes per 10-minute run. Character unlock: 200 Echoes. Weapon unlock: 100 Echoes. Buff upgrade: 75 Echoes.
- **HP economy:** Player starts with 100 HP. Enemies deal 5–20 HP per hit. HP orbs restore 10–25 HP. Expect 3–8 hits taken per run for an average player.

## Win / Lose

### Session win
- **Win:** Defeat the Rift Guardian boss at minute 15.
- **Win reward:** Large Echoes bonus + guaranteed lore fragment + ascension tier unlock (if first win at current tier).

### Session lose
- **Lose:** Player HP reaches 0.
- **Lose recovery:** Player keeps all Echoes earned during the run. Run summary shows kills, level, time survived. "Try again" is one click away.

### Game completion
- No hard "end" — the game is a roguelite. The goal is to win with all characters, at all ascension tiers, and discover all lore fragments. Completionists can aim for 100% unlock.

### Fail states
- Taking damage has clear visual feedback (screen flash, HP bar pulse, hit-stop on player).
- No permanent setbacks — dying is part of the loop, not a punishment.

## Controls

| Action | Keyboard | Gamepad | Touch (mobile fallback) |
| :----- | :------- | :------ | :---------------------- |
| Move | W/A/S/D or Arrow keys | Left stick | Virtual joystick (left side) |
| Dash | Space | Right trigger / B button | Tap right side of screen |
| Pause | Escape | Start | Pause button (top right) |
| Confirm / select | Enter / Space | A button | Tap |

**Responsiveness targets:**
- Input-to-movement: < 50ms (1 frame at 60fps)
- Dash activation: < 33ms (input buffering of 2 frames)
- No input lag from key press to visual response
- Coyote time on dash: 80ms (can dash slightly after taking damage)

## Game Feel

These invisible design elements make the game *feel* right:

| Element | Value | Purpose |
| :------ | :---- | :------ |
| Hit-stop on damage | 40ms (player), 60ms (enemies) | Makes hits feel impactful |
| Screen shake | Light (2–3px) on enemy kill; medium (5px) on boss hit; heavy (8px) on player damage | Communicates severity |
| XP gem magnetism | Starts at 40px radius; maxes at 120px with upgrades | Satisfying collection feel |
| Damage numbers | Float up from hit enemy, fade over 0.5s | Instant feedback on damage dealt |
| Death burst | Enemies explode into 5–8 particles matching their color | Juicy kill feedback |
| Player trail | Fading afterimage (3 frames) during dash | Communicates speed and invincibility |
| Level-up screen | Time-frozen; radial selection menu; selection confirms with flash + sound | Dramatic moment; player never rushed |
| Boss entrance | 1-second screen darkening + boss name display + stinger SFX | Builds anticipation |

## Art Direction

**Style:** Pixel art, 16×16 sprites for characters and enemies, 32×32 for bosses. Clean silhouettes with strong outlines for readability against chaotic backgrounds.

**Color language:**
- **Player:** Warm white/gold (stands out against dark arenas)
- **Enemies:** Cool tones — dark greens, purples, blues (threatening, recessive)
- **XP gems:** Bright cyan (immediately noticeable, rewarding)
- **HP orbs:** Warm green (healing = safety)
- **Hazards / elite enemies:** Red accents (danger signal)
- **Pickups / upgrades:** Gold/yellow glow (valuable)
- **Background:** Dark slate with subtle grid pattern (arena feel, doesn't compete with sprites)

**References:**
- *Vampire Survivors* — UI clarity, upgrade readability, chaos management
- *Halls of Torment* — dark atmosphere, satisfying auto-attack visual feedback
- *Nuclear Throne* — pixel art juice, screen shake, hit-stop

**Silhouette readability:** Every enemy type must be distinguishable by silhouette alone (no color needed). Player character is always the brightest element on screen.

## Audio Direction

**Music:**
- Style: Dark synth / ambient electronic. Low, pulsing bassline. Builds intensity as run timer progresses.
- Adaptive triggers:
  - Minutes 0–5: Calm, minimal percussion
  - Minutes 5–10: Add rhythmic elements, bass intensifies
  - Minutes 10–15: Full arrangement, tension peak
  - Boss entrance: Music cuts → 2-second silence → boss theme (aggressive, driving)
  - Victory: Triumphant resolution chord
  - Death: Music fades to single sustained low tone over 2 seconds

**SFX:**
| Sound | When | Style |
| :---- | :--- | :---- |
| Weapon fire | Every auto-attack cycle | Short, punchy; varies per weapon |
| Enemy hit | Damage dealt | Satisfying "thwack"; layered with enemy type |
| Enemy death | Enemy HP → 0 | Pop/burst; pitch varies slightly for variety |
| XP collect | Gem enters magnetism radius | Soft chime; pitched higher for larger gems |
| Level-up | Level-up triggered | Rising arpeggio; feels rewarding |
| Upgrade selected | Player picks upgrade | Confident "ding" |
| Dash | Player dashes | Whoosh; short reverb tail |
| Player damage | Player takes hit | Low thud + brief distortion |
| Boss entrance | Rift Guardian spawns | Deep rumble → stinger |
| Wave start | New wave begins | Subtle drum hit (increasing intensity) |

## Tuning Parameters

### Player
| Parameter | Default | Range | Affects |
| :-------- | :------ | :---- | :------ |
| `player_speed` | 150 | 100–250 | Movement speed in pixels/second |
| `player_hp` | 100 | 50–200 | Maximum health points |
| `player_dash_speed` | 400 | 300–600 | Speed during dodge dash |
| `player_dash_duration` | 150 | 100–250 | Dash duration in milliseconds |
| `player_dash_cooldown` | 1500 | 800–3000 | Time between dashes in milliseconds |
| `player_dash_iframes` | 150 | 100–250 | Invincibility frames during dash in milliseconds |
| `player_magnet_base` | 40 | 20–120 | XP gem attraction radius in pixels |
| `player_hurt_cooldown` | 500 | 300–1000 | Invincibility after taking damage in milliseconds |

### Weapons
| Parameter | Default | Range | Affects |
| :-------- | :------ | :---- | :------ |
| `weapon_fire_interval` | 800 | 200–2000 | Time between auto-attacks in milliseconds |
| `weapon_arc_degrees` | 45 | 15–120 | Width of attack cone in degrees |
| `weapon_projectile_speed` | 300 | 150–600 | Projectile speed in pixels/second |
| `weapon_projectile_count` | 1 | 1–5 | Projectiles per attack cycle |
| `weapon_damage_base` | 10 | 5–50 | Base damage per projectile |
| `weapon_pierce` | 1 | 1–5 | Enemies hit per projectile before despawn |

### Enemies
| Parameter | Default | Range | Affects |
| :-------- | :------ | :---- | :------ |
| `enemy_speed_basic` | 60 | 30–120 | Basic enemy move speed in pixels/second |
| `enemy_speed_fast` | 100 | 60–180 | Fast enemy move speed |
| `enemy_speed_elite` | 50 | 30–90 | Elite enemy move speed (slower, tankier) |
| `enemy_hp_basic` | 20 | 10–60 | Basic enemy HP |
| `enemy_hp_elite` | 100 | 50–300 | Elite enemy HP |
| `enemy_damage_contact` | 10 | 5–25 | Contact damage to player |
| `enemy_damage_projectile` | 8 | 3–20 | Projectile damage to player |
| `enemy_xp_drop` | 1 | 1–10 | XP gems dropped on death |
| `enemy_spawn_rate_base` | 2.0 | 0.5–5.0 | Enemies spawned per second at wave 1 |
| `enemy_spawn_rate_scale` | 0.15 | 0.05–0.3 | Spawn rate increase per wave |
| `enemy_hp_scale` | 1.1 | 1.0–1.3 | HP multiplier increase per wave |

### Boss (Rift Guardian)
| Parameter | Default | Range | Affects |
| :-------- | :------ | :---- | :------ |
| `boss_hp` | 2000 | 500–5000 | Rift Guardian HP |
| `boss_speed` | 40 | 20–80 | Boss move speed |
| `boss_damage` | 20 | 10–40 | Boss contact/projectile damage |
| `boss_phase2_threshold` | 0.5 | 0.3–0.7 | HP% at which boss enters phase 2 |
| `boss_attack_interval` | 2000 | 1000–4000 | Time between boss attack patterns |

### Economy
| Parameter | Default | Range | Affects |
| :-------- | :------ | :---- | :------ |
| `xp_per_level_base` | 10 | 5–20 | XP needed for level 2 |
| `xp_per_level_scale` | 1.15 | 1.0–1.3 | XP requirement multiplier per level |
| `echoes_per_minute` | 25 | 10–50 | Base Echoes earned per minute survived |
| `echoes_kill_bonus` | 0.1 | 0–0.5 | Additional Echoes per kill |
| `hp_orb_drop_chance` | 0.05 | 0.01–0.15 | Probability of HP orb per enemy kill |
| `hp_orb_restore` | 15 | 5–30 | HP restored by health orb |
| `xp_gem_magnet_speed` | 200 | 100–400 | Speed at which gems fly to player when in range |

### Waves
| Parameter | Default | Range | Affects |
| :-------- | :------ | :---- | :------ |
| `wave_duration` | 30 | 15–60 | Seconds per wave |
| `wave_count_to_boss` | 30 | 15–45 | Waves before Rift Guardian spawns |
| `elite_spawn_start_wave` | 5 | 3–10 | Wave at which elites begin appearing |
| `elite_spawn_chance` | 0.03 | 0.01–0.1 | Chance per spawn to be elite (scales with wave) |

## Characters (Starting Roster)

| Character | HP | Speed | Starting Weapon | Unlock |
| :-------- | :-- | :---- | :--------------- | :----- |
| Warden | 100 | 150 | Bolt (straight projectile) | Default |
| Strider | 80 | 200 | Blade (short-range sweep) | Survive to minute 10 |
| Bastion | 150 | 120 | Shield (orbiting barrier) | Defeat boss without taking damage |

## Weapons (Initial Pool)

| Weapon | Type | Damage | Fire Rate | Behavior |
| :----- | :--- | :----- | :-------- | :------- |
| Bolt | Projectile | 10 | 800ms | Single piercing projectile forward |
| Blade | Melee | 15 | 600ms | Arc slash in movement direction |
| Shield | Orbit | 5 | 200ms (tick) | Rotating barrier; damages on contact |
| Fireball | Projectile | 8 | 1000ms | Slow but explodes on impact (AoE) |
| Lightning | Chain | 6 | 1200ms | Hits nearest enemy, chains to 2 more |

## Weapon Evolutions

| Base Weapon (Level 5) | + Passive | = Evolution | Effect |
| :-------------------- | :-------- | :---------- | :----- |
| Bolt | Attack Speed Up | Hyperbolt | 3x projectile speed, pierces all enemies |
| Blade | Crit Chance Up | Guillotine | 2x arc width, 30% chance to instakill basic enemies |
| Shield | Magnetism Up | Storm Wall | Shield orbits faster + pulls enemies inward |
| Fireball | Damage Up | Meteor Rain | Periodic meteors fall on random enemies |
| Lightning | Cooldown Down | Thunderstorm | Chains to 5 enemies + stuns for 500ms |

---

*This document is the single source of truth for game design. All implementation, art, and audio decisions flow from here. Update this document before changing code.*
