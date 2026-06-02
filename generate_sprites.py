#!/usr/bin/env python3
"""
Placeholder pixel art generator for Driftwell prototype.
Follows GDD Art Direction:
  - 16x16 sprites for characters/enemies, 32x32 for bosses
  - Player: warm white/gold, strong outline
  - Enemies: cool tones (dark greens, purples, blues)
  - XP gems: bright cyan, HP orbs: warm green
  - Hazards/elites: red accents
  - Background: dark slate with subtle grid
"""

import struct
import zlib
import os

BASE = os.path.dirname(os.path.abspath(__file__))

# ── PNG writer ──────────────────────────────────────────────────────────────

def make_png(width, height, pixels):
    """pixels: list of rows, each row is list of (R,G,B,A) tuples."""
    def chunk(ctype, data):
        c = ctype + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    raw = b''
    for row in pixels:
        raw += b'\x00'  # filter: none
        for r, g, b, a in row:
            raw += struct.pack('BBBB', r, g, b, a)

    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    idat = chunk(b'IDAT', zlib.compress(raw, 9))
    iend = chunk(b'IEND', b'')
    return sig + ihdr + idat + iend


def blank(w, h, fill=(0, 0, 0, 0)):
    """Create blank canvas."""
    return [[fill for _ in range(w)] for _ in range(h)]


def plot(canvas, x, y, color):
    """Plot a single pixel (no-op if out of bounds)."""
    if 0 <= y < len(canvas) and 0 <= x < len(canvas[0]):
        canvas[y][x] = color


def rect(canvas, x1, y1, x2, y2, color):
    """Fill a rectangle (inclusive bounds)."""
    for y in range(max(0, y1), min(len(canvas), y2 + 1)):
        for x in range(max(0, x1), min(len(canvas[0]), x2 + 1)):
            canvas[y][x] = color


def rect_outline(canvas, x1, y1, x2, y2, color):
    """Draw rectangle outline (inclusive bounds)."""
    for x in range(max(0, x1), min(len(canvas[0]), x2 + 1)):
        plot(canvas, x, y1, color)
        plot(canvas, x, y2, color)
    for y in range(max(0, y1), min(len(canvas), y2 + 1)):
        plot(canvas, x1, y, color)
        plot(canvas, x2, y, color)


def circle(canvas, cx, cy, r, color, filled=True):
    """Draw a circle (midpoint algorithm)."""
    h = len(canvas)
    w = len(canvas[0])
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r, cx + r + 1):
            dx, dy = x - cx, y - cy
            if filled:
                if dx*dx + dy*dy <= r*r:
                    plot(canvas, x, y, color)
            else:
                if r*r - 2 < dx*dx + dy*dy <= r*r + r:
                    plot(canvas, x, y, color)


def save(path, width, height, pixels):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(make_png(width, height, pixels))
    print(f"  wrote {path} ({width}x{height})")


# ── Color palette (from GDD) ───────────────────────────────────────────────

# Player
OUTLINE     = (30, 20, 10, 255)
GOLD_BODY   = (255, 220, 100, 255)
GOLD_LIGHT  = (255, 240, 170, 255)
GOLD_DARK   = (200, 170, 60, 255)
WHITE_BRIGHT = (255, 255, 240, 255)

# Enemies
GRN_BODY    = (40, 80, 50, 255)
GRN_DARK    = (25, 55, 35, 255)
GRN_LIGHT   = (60, 110, 70, 255)
PURP_BODY   = (80, 40, 100, 255)
PURP_DARK   = (50, 25, 65, 255)
PURP_LIGHT  = (120, 70, 150, 255)
BLUE_BODY   = (40, 55, 100, 255)
BLUE_DARK   = (25, 35, 65, 255)
BLUE_LIGHT  = (70, 90, 150, 255)
RED_ACCENT  = (200, 50, 40, 255)
RED_LIGHT   = (255, 80, 60, 255)

# Tiles
SLATE_GROUND  = (35, 40, 50, 255)
SLATE_GRID    = (45, 52, 65, 255)
WALL_DARK     = (20, 24, 32, 255)
WALL_MID      = (30, 35, 45, 255)
WALL_LIGHT    = (42, 48, 58, 255)
OBSTACLE_BODY = (55, 50, 45, 255)
OBSTACLE_DARK = (38, 34, 30, 255)
OBSTACLE_LIGHT= (75, 68, 60, 255)

# Pickups
CYAN_BRIGHT  = (80, 240, 255, 255)
CYAN_MID     = (40, 180, 210, 255)
CYAN_DARK    = (20, 120, 150, 255)
GREEN_HP     = (80, 220, 80, 255)
GREEN_LIGHT  = (140, 255, 140, 255)
GREEN_DARK   = (50, 160, 50, 255)

# Boss
BOSS_BODY    = (50, 30, 70, 255)
BOSS_DARK    = (30, 18, 42, 255)
BOSS_LIGHT   = (80, 50, 110, 255)
BOSS_RED     = (180, 40, 30, 255)
BOSS_RED_LT  = (220, 70, 50, 255)
BOSS_EYE     = (255, 60, 30, 255)

# Transparent
TRANS = (0, 0, 0, 0)


# ── Player sprite (Warden) ─────────────────────────────────────────────────

def make_player():
    """16x16 player character — warm white/gold warden with cloak."""
    S = 16
    c = blank(S, S)

    # Outline pass
    outline_color = OUTLINE

    # Head (rows 3-5, cols 6-9) — helmet shape
    for y, xs in [(3, range(6,10)), (4, range(5,11)), (5, range(5,11))]:
        for x in xs:
            plot(c, x, y, outline_color)
    # Head fill
    rect(c, 7, 4, 8, 5, GOLD_BODY)
    rect(c, 6, 4, 6, 5, GOLD_DARK)  # helmet sides

    # Visor / eyes
    plot(c, 7, 4, WHITE_BRIGHT)
    plot(c, 8, 4, WHITE_BRIGHT)

    # Body (rows 6-10)
    for y, xs in [(6, range(5,11)), (7, range(4,12)), (8, range(4,12)),
                  (9, range(4,12)), (10, range(5,11))]:
        for x in xs:
            plot(c, x, y, outline_color)
    rect(c, 6, 6, 9, 10, GOLD_BODY)
    rect(c, 5, 7, 5, 9, GOLD_DARK)
    rect(c, 10, 7, 10, 9, GOLD_DARK)
    # Chest detail
    rect(c, 7, 7, 8, 8, GOLD_LIGHT)

    # Legs (rows 11-13)
    for y, xs in [(11, range(5,8)), (11, range(9,12)),
                  (12, range(5,7)), (12, range(10,12)),
                  (13, range(5,7)), (13, range(10,12))]:
        for x in xs:
            plot(c, x, y, outline_color)
    rect(c, 6, 11, 6, 13, GOLD_DARK)
    rect(c, 10, 11, 10, 13, GOLD_DARK)

    # Feet
    plot(c, 5, 14, outline_color)
    plot(c, 6, 14, outline_color)
    plot(c, 10, 14, outline_color)
    plot(c, 11, 14, outline_color)

    return c


def make_player_directional():
    """Create 4 directional frames as a 64x16 spritesheet (4 frames side by side)."""
    base = make_player()  # down-facing (default)

    # UP: rotate conceptually — move visor to back of head
    up = blank(16, 16)
    # Head back
    rect(up, 6, 3, 9, 5, OUTLINE)
    rect(up, 7, 3, 8, 5, GOLD_DARK)  # back of helmet
    # Body same
    for row in range(6, 11):
        for col in range(4, 12):
            up[row][col] = base[row][col]
    # Legs
    for row in range(11, 14):
        for col in range(5, 12):
            up[row][col] = base[row][col]
    # Feet
    up[14][5] = OUTLINE; up[14][6] = OUTLINE
    up[14][10] = OUTLINE; up[14][11] = OUTLINE

    # LEFT: side view — slim, facing left
    left = blank(16, 16)
    # Head
    rect(left, 6, 3, 9, 5, OUTLINE)
    rect(left, 7, 4, 8, 5, GOLD_BODY)
    plot(left, 6, 4, WHITE_BRIGHT)  # eye facing left
    # Body shifted left
    for row in range(6, 11):
        rect(left, 5, row, 10, row, OUTLINE)
        rect(left, 6, row, 9, row, GOLD_BODY)
        plot(left, 6, 7, GOLD_LIGHT)
    # Legs
    rect(left, 6, 11, 7, 13, OUTLINE)
    rect(left, 7, 11, 7, 13, GOLD_DARK)
    rect(left, 9, 11, 10, 13, OUTLINE)
    rect(left, 9, 11, 9, 13, GOLD_DARK)

    # RIGHT: mirror of left
    right = blank(16, 16)
    for row in range(16):
        for col in range(16):
            right[row][col] = left[row][15 - col]

    # Combine into spritesheet
    sheet = blank(64, 16)
    for frame, offset in [(base, 0), (up, 16), (left, 32), (right, 48)]:
        for row in range(16):
            for col in range(16):
                sheet[row][offset + col] = frame[row][col]

    return sheet


# ── Enemy sprites ───────────────────────────────────────────────────────────

def make_grunt():
    """16x16 basic grunt — dark green blob with glowing eyes."""
    S = 16
    c = blank(S, S)

    # Body blob outline
    circle(c, 8, 9, 5, OUTLINE)
    # Body fill
    circle(c, 8, 9, 4, GRN_BODY)
    # Shading
    circle(c, 6, 8, 2, GRN_DARK)
    # Eyes (2 bright dots)
    plot(c, 6, 7, (200, 255, 200, 255))
    plot(c, 10, 7, (200, 255, 200, 255))
    # Mouth
    plot(c, 7, 10, GRN_DARK)
    plot(c, 8, 10, GRN_DARK)
    plot(c, 9, 10, GRN_DARK)

    # Small feet
    rect(c, 5, 13, 6, 13, OUTLINE)
    rect(c, 5, 13, 5, 13, GRN_DARK)
    rect(c, 10, 13, 11, 13, OUTLINE)
    rect(c, 10, 13, 10, 13, GRN_DARK)

    return c


def make_crawler():
    """16x16 fast crawler — purple insectoid, low profile."""
    S = 16
    c = blank(S, S)

    # Low elongated body (rows 7-11)
    rect(c, 3, 7, 12, 11, OUTLINE)
    rect(c, 4, 8, 11, 10, PURP_BODY)
    # Head nub
    rect(c, 2, 8, 3, 10, OUTLINE)
    rect(c, 2, 9, 2, 9, PURP_BODY)
    # Eyes (red)
    plot(c, 3, 8, RED_ACCENT)
    # Legs (thin lines)
    for x in [4, 6, 8, 10]:
        plot(c, x, 12, OUTLINE)
        plot(c, x, 11, PURP_DARK)
    # Tail spike
    plot(c, 13, 9, OUTLINE)
    plot(c, 14, 9, PURP_LIGHT)
    plot(c, 13, 10, OUTLINE)

    # Antennae
    plot(c, 2, 7, OUTLINE)
    plot(c, 1, 6, PURP_LIGHT)
    plot(c, 3, 7, OUTLINE)
    plot(c, 2, 6, PURP_LIGHT)

    return c


def make_elite():
    """16x16 elite — blue armored with red accents."""
    S = 16
    c = blank(S, S)

    # Armored body (taller, bulkier)
    rect(c, 4, 4, 11, 12, OUTLINE)
    rect(c, 5, 5, 10, 11, BLUE_BODY)
    # Helmet/shoulders
    rect(c, 3, 4, 12, 6, OUTLINE)
    rect(c, 4, 5, 11, 5, BLUE_DARK)
    # Red accent stripe
    rect(c, 7, 5, 8, 11, RED_ACCENT)
    # Eyes (red glow)
    plot(c, 6, 5, RED_LIGHT)
    plot(c, 9, 5, RED_LIGHT)
    # Shield plates (sides)
    rect(c, 3, 7, 3, 10, OUTLINE)
    rect(c, 3, 8, 3, 9, BLUE_LIGHT)
    rect(c, 12, 7, 12, 10, OUTLINE)
    rect(c, 12, 8, 12, 9, BLUE_LIGHT)
    # Legs
    rect(c, 5, 12, 6, 13, OUTLINE)
    rect(c, 5, 12, 5, 13, BLUE_DARK)
    rect(c, 9, 12, 10, 13, OUTLINE)
    rect(c, 9, 12, 9, 13, BLUE_DARK)

    return c


def make_ranged():
    """16x16 ranged enemy — dark blue with eye stalk."""
    S = 16
    c = blank(S, S)

    # Body (medium blob)
    circle(c, 8, 10, 4, OUTLINE)
    circle(c, 8, 10, 3, BLUE_BODY)
    # Eye stalk (extends upward)
    rect(c, 7, 3, 9, 7, OUTLINE)
    rect(c, 8, 3, 8, 7, BLUE_DARK)
    # Large eye
    circle(c, 8, 4, 2, BLUE_LIGHT)
    plot(c, 8, 4, (255, 100, 100, 255))  # red pupil
    # Tentacle hints
    plot(c, 4, 12, OUTLINE)
    plot(c, 4, 13, BLUE_DARK)
    plot(c, 12, 12, OUTLINE)
    plot(c, 12, 13, BLUE_DARK)
    # Dark shading
    circle(c, 6, 10, 2, BLUE_DARK)

    return c


def make_swarm():
    """16x16 swarm enemy — tiny dark purple bat-like."""
    S = 16
    c = blank(S, S)

    # Small body center
    rect(c, 6, 7, 9, 10, OUTLINE)
    rect(c, 7, 8, 8, 9, PURP_BODY)
    # Wings (spread)
    for y in range(6, 11):
        plot(c, 3, y, OUTLINE)
        plot(c, 12, y, OUTLINE)
    for y in range(7, 10):
        plot(c, 4, y, PURP_DARK)
        plot(c, 11, y, PURP_DARK)
    # Wing tips
    plot(c, 2, 6, OUTLINE)
    plot(c, 13, 6, OUTLINE)
    # Eyes (bright)
    plot(c, 7, 7, (200, 150, 255, 255))
    plot(c, 8, 7, (200, 150, 255, 255))
    # Ears
    plot(c, 6, 6, OUTLINE)
    plot(c, 9, 6, OUTLINE)
    plot(c, 5, 6, PURP_LIGHT)
    plot(c, 10, 6, PURP_LIGHT)

    return c


# ── Boss sprite (Rift Guardian, 32x32) ──────────────────────────────────────

def make_boss():
    """32x32 Rift Guardian boss — large menacing figure with rift elements."""
    S = 32
    c = blank(S, S)

    # Main body outline
    circle(c, 16, 18, 10, OUTLINE)
    circle(c, 16, 18, 9, BOSS_BODY)
    # Inner body shading
    circle(c, 13, 17, 4, BOSS_DARK)

    # Horns/head crest
    for y, xs in [(3, range(10,13)), (4, range(9,14)), (5, range(8,15)),
                  (6, range(7,16)), (7, range(8,15))]:
        for x in xs:
            plot(c, x, y, OUTLINE)
    rect(c, 10, 4, 12, 7, BOSS_RED)
    rect(c, 8, 6, 9, 7, BOSS_RED_LT)
    rect(c, 13, 6, 14, 7, BOSS_RED_LT)
    # Horn tips
    plot(c, 9, 3, OUTLINE)
    plot(c, 10, 3, BOSS_RED)
    plot(c, 13, 3, OUTLINE)
    plot(c, 12, 3, BOSS_RED)

    # Eyes (glowing red, large)
    circle(c, 13, 10, 2, BOSS_EYE)
    circle(c, 19, 10, 2, BOSS_EYE)
    plot(c, 13, 10, (255, 200, 100, 255))  # bright pupil
    plot(c, 19, 10, (255, 200, 100, 255))

    # Mouth / rift maw
    rect(c, 12, 14, 19, 16, OUTLINE)
    rect(c, 13, 14, 18, 16, BOSS_RED)
    plot(c, 14, 15, (255, 100, 50, 255))
    plot(c, 17, 15, (255, 100, 50, 255))

    # Arms/claws
    rect(c, 4, 16, 7, 22, OUTLINE)
    rect(c, 5, 17, 6, 21, BOSS_DARK)
    plot(c, 4, 22, BOSS_RED)  # claw tips
    plot(c, 5, 22, BOSS_RED)
    plot(c, 7, 22, BOSS_RED)

    rect(c, 24, 16, 27, 22, OUTLINE)
    rect(c, 25, 17, 26, 21, BOSS_DARK)
    plot(c, 24, 22, BOSS_RED)
    plot(c, 25, 22, BOSS_RED)
    plot(c, 27, 22, BOSS_RED)

    # Legs
    rect(c, 10, 27, 13, 30, OUTLINE)
    rect(c, 11, 28, 12, 30, BOSS_DARK)
    rect(c, 18, 27, 21, 30, OUTLINE)
    rect(c, 19, 28, 20, 30, BOSS_DARK)

    # Rift energy emanating from body
    for y, x in [(8, 6), (9, 5), (8, 25), (9, 26), (14, 4), (14, 27)]:
        plot(c, x, y, (100, 50, 200, 200))

    # Floating rune circles
    for x, y in [(3, 10), (28, 10), (6, 26), (25, 26)]:
        plot(c, x, y, (150, 80, 220, 180))
        plot(c, x-1, y, (100, 50, 180, 120))
        plot(c, x+1, y, (100, 50, 180, 120))

    return c


# ── Tile sprites ────────────────────────────────────────────────────────────

def make_ground_tile():
    """16x16 ground tile — dark slate with subtle grid."""
    S = 16
    c = blank(S, S, SLATE_GROUND)
    # Subtle grid lines
    for i in range(0, S, 4):
        for x in range(S):
            plot(c, x, i, SLATE_GRID)
            plot(c, i, x, SLATE_GRID)
    # Slight noise variation
    plot(c, 2, 3, (38, 43, 53, 255))
    plot(c, 9, 7, (40, 46, 56, 255))
    plot(c, 13, 11, (37, 42, 52, 255))
    plot(c, 6, 13, (42, 48, 58, 255))
    return c


def make_wall_tile():
    """16x16 wall tile — darker, raised stone appearance."""
    S = 16
    c = blank(S, S, WALL_DARK)
    # Stone block pattern
    rect(c, 0, 0, 15, 7, WALL_MID)
    rect(c, 0, 8, 15, 15, WALL_DARK)
    # Horizontal mortar line
    rect(c, 0, 7, 15, 7, (25, 28, 38, 255))
    # Vertical mortar lines (offset per row)
    rect(c, 7, 0, 7, 7, (25, 28, 38, 255))
    rect(c, 3, 8, 3, 15, (25, 28, 38, 255))
    rect(c, 11, 8, 11, 15, (25, 28, 38, 255))
    # Top edge highlight
    rect(c, 0, 0, 15, 0, WALL_LIGHT)
    return c


def make_obstacle_tile():
    """16x16 obstacle — rocky debris."""
    S = 16
    c = blank(S, S, TRANS)
    # Rock shape (irregular)
    circle(c, 8, 9, 5, OUTLINE)
    circle(c, 8, 9, 4, OBSTACLE_BODY)
    # Shading
    circle(c, 6, 8, 2, OBSTACLE_DARK)
    # Highlight
    circle(c, 10, 7, 1, OBSTACLE_LIGHT)
    # Cracks
    plot(c, 8, 10, OBSTACLE_DARK)
    plot(c, 9, 11, OBSTACLE_DARK)
    plot(c, 7, 12, OBSTACLE_DARK)
    return c


# ── Pickup sprites ──────────────────────────────────────────────────────────

def make_xp_gem():
    """8x8 XP gem — bright cyan diamond."""
    S = 8
    c = blank(S, S)
    # Diamond shape
    for y, xs in [(0, [3,4]), (1, [2,3,4,5]), (2, [1,2,3,4,5,6]),
                  (3, range(1,7)), (4, range(2,6)),
                  (5, [2,3,4,5]), (6, [3,4])]:
        for x in xs:
            plot(c, x, y, CYAN_BRIGHT)
    # Outline
    for y, xs in [(0, [3,4]), (1, [2,5]), (2, [1,6]),
                  (3, [1,6]), (4, [2,5]), (5, [2,5]),
                  (6, [3,4])]:
        for x in xs:
            plot(c, x, y, CYAN_DARK)
    # Inner glow
    plot(c, 3, 3, (200, 255, 255, 255))
    plot(c, 4, 3, (200, 255, 255, 255))
    return c


def make_hp_orb():
    """8x8 HP orb — warm green sphere."""
    S = 8
    c = blank(S, S)
    # Circle
    circle(c, 4, 4, 3, GREEN_DARK)
    circle(c, 4, 4, 2, GREEN_HP)
    # Highlight
    plot(c, 3, 3, GREEN_LIGHT)
    # Cross/plus mark (healing symbol)
    plot(c, 4, 3, GREEN_LIGHT)
    plot(c, 4, 5, GREEN_LIGHT)
    plot(c, 3, 4, GREEN_LIGHT)
    plot(c, 5, 4, GREEN_LIGHT)
    return c


# ── Background ──────────────────────────────────────────────────────────────

def make_background(w=320, h=320):
    """320x320 prototype level background — dark slate with grid."""
    c = blank(w, h, SLATE_GROUND)
    # Grid pattern (every 16px)
    for x in range(0, w, 16):
        for y in range(h):
            c[y][x] = SLATE_GRID
    for y in range(0, h, 16):
        for x in range(w):
            c[y][x] = SLATE_GRID
    # Subtle variation (darker corners for vignette effect)
    for y in range(h):
        for x in range(w):
            # Distance from center
            dx = (x - w/2) / (w/2)
            dy = (y - h/2) / (h/2)
            d = (dx*dx + dy*dy) ** 0.5
            if d > 0.7:
                r, g, b, a = c[y][x]
                factor = max(0.5, 1.0 - (d - 0.7) * 1.5)
                c[y][x] = (int(r * factor), int(g * factor), int(b * factor), a)
    return c


# ── Spritesheet combiner ────────────────────────────────────────────────────

def make_enemy_spritesheet():
    """64x16 spritesheet with 4 enemy types side by side (grunt, crawler, elite, ranged)."""
    sprites = [make_grunt(), make_crawler(), make_elite(), make_ranged()]
    sheet = blank(64, 16)
    for i, sprite in enumerate(sprites):
        for row in range(16):
            for col in range(16):
                sheet[row][i * 16 + col] = sprite[row][col]
    return sheet


# ── Main ────────────────────────────────────────────────────────────────────

if __name__ == '__main__':
    ASSETS = os.path.join(BASE, 'assets')

    print("Generating Driftwell placeholder art assets...")

    # Player spritesheet (64x16: down, up, left, right)
    save(os.path.join(ASSETS, 'sprites', 'player.png'), 64, 16, make_player_directional())

    # Enemy spritesheet (64x16: grunt, crawler, elite, ranged)
    save(os.path.join(ASSETS, 'sprites', 'enemies.png'), 64, 16, make_enemy_spritesheet())

    # Individual enemy sprites for reference
    save(os.path.join(ASSETS, 'sprites', 'enemy_grunt.png'), 16, 16, make_grunt())
    save(os.path.join(ASSETS, 'sprites', 'enemy_crawler.png'), 16, 16, make_crawler())
    save(os.path.join(ASSETS, 'sprites', 'enemy_elite.png'), 16, 16, make_elite())
    save(os.path.join(ASSETS, 'sprites', 'enemy_ranged.png'), 16, 16, make_ranged())
    save(os.path.join(ASSETS, 'sprites', 'enemy_swarm.png'), 16, 16, make_swarm())

    # Boss (32x32)
    save(os.path.join(ASSETS, 'sprites', 'boss_rift_guardian.png'), 32, 32, make_boss())

    # Tiles
    save(os.path.join(ASSETS, 'tiles', 'ground.png'), 16, 16, make_ground_tile())
    save(os.path.join(ASSETS, 'tiles', 'wall.png'), 16, 16, make_wall_tile())
    save(os.path.join(ASSETS, 'tiles', 'obstacle.png'), 16, 16, make_obstacle_tile())

    # Pickups
    save(os.path.join(ASSETS, 'sprites', 'xp_gem.png'), 8, 8, make_xp_gem())
    save(os.path.join(ASSETS, 'sprites', 'hp_orb.png'), 8, 8, make_hp_orb())

    # Background
    save(os.path.join(ASSETS, 'backgrounds', 'prototype_arena.png'), 320, 320, make_background())

    print("\nAll assets generated successfully!")
    print(f"Total: 13 PNG files in {ASSETS}")
