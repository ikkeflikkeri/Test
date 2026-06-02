# Placeholder Art Assets

All assets follow the Driftwell GDD Art Direction (pixel art, strong outlines, readable silhouettes).

## Sprites (`sprites/`)

| File | Size | Description |
|------|------|-------------|
| `player.png` | 64×16 | Player spritesheet (4 frames: down, up, left, right) |
| `enemies.png` | 64×16 | Enemy spritesheet (4 types: grunt, crawler, elite, ranged) |
| `enemy_grunt.png` | 16×16 | Basic grunt — dark green blob |
| `enemy_crawler.png` | 16×16 | Fast crawler — purple insectoid |
| `enemy_elite.png` | 16×16 | Elite — blue armored with red accents |
| `enemy_ranged.png` | 16×16 | Ranged — dark blue with eye stalk |
| `enemy_swarm.png` | 16×16 | Swarm — tiny dark purple bat |
| `boss_rift_guardian.png` | 32×32 | Rift Guardian boss |
| `xp_gem.png` | 8×8 | XP pickup — bright cyan diamond |
| `hp_orb.png` | 8×8 | HP pickup — warm green sphere |

## Tiles (`tiles/`)

| File | Size | Description |
|------|------|-------------|
| `ground.png` | 16×16 | Ground tile — dark slate with grid |
| `wall.png` | 16×16 | Wall tile — raised stone blocks |
| `obstacle.png` | 16×16 | Obstacle — rocky debris |

## Backgrounds (`backgrounds/`)

| File | Size | Description |
|------|------|-------------|
| `prototype_arena.png` | 320×320 | Prototype arena background with vignette |

## Color Palette

- **Player:** Warm white/gold (`#FFDC64`, `#FFE0AA`, `#C8AA3C`)
- **Enemies:** Cool tones — dark greens, purples, blues
- **XP gems:** Bright cyan (`#50F0FF`)
- **HP orbs:** Warm green (`#50DC50`)
- **Hazards/elite:** Red accents (`#C83228`)
- **Background:** Dark slate (`#232832`)

## Regeneration

Run `python3 generate_sprites.py` to regenerate all assets from the programmatic definitions.
