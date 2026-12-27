#!/usr/bin/env python3
"""Generate crisp PNG app icons for Polyglot + IELTS PWA using only Python stdlib."""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "icons"


def write_png(path: Path, width: int, height: int, pixels: bytearray) -> None:
    """Write RGBA bytearray (width * height * 4) to a PNG file."""
    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)  # filter type 0 (None)
        raw.extend(pixels[y * stride : (y + 1) * stride])

    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    header = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)  # 8-bit RGBA
    idat = zlib.compress(bytes(raw), level=9)
    png = header + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


def clamp01(v: float) -> float:
    return 0.0 if v < 0.0 else (1.0 if v > 1.0 else v)


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = clamp01((x - edge0) / (edge1 - edge0))
    return t * t * (3.0 - 2.0 * t)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def blend(dst: list[float], r: float, g: float, b: float, a: float) -> None:
    if a <= 0.0:
        return
    if a >= 1.0:
        dst[0], dst[1], dst[2], dst[3] = r, g, b, 1.0
        return
    inv = 1.0 - a
    out_a = a + dst[3] * inv
    if out_a <= 1e-6:
        return
    dst[0] = (r * a + dst[0] * dst[3] * inv) / out_a
    dst[1] = (g * a + dst[1] * dst[3] * inv) / out_a
    dst[2] = (b * a + dst[2] * dst[3] * inv) / out_a
    dst[3] = out_a


def sd_round_rect(px: float, py: float, hx: float, hy: float, r: float) -> float:
    qx = abs(px) - (hx - r)
    qy = abs(py) - (hy - r)
    out = math.hypot(max(qx, 0.0), max(qy, 0.0))
    ins = min(max(qx, qy), 0.0)
    return out + ins - r


def sd_segment(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    pax, pay = px - ax, py - ay
    bax, bay = bx - ax, by - ay
    denom = bax * bax + bay * bay
    h = 0.0 if denom < 1e-9 else clamp01((pax * bax + pay * bay) / denom)
    return math.hypot(pax - bax * h, pay - bay * h)


def sd_triangle(px: float, py: float, ax: float, ay: float, bx: float, by: float, cx: float, cy: float) -> float:
    e0x, e0y = bx - ax, by - ay
    e1x, e1y = cx - bx, cy - by
    e2x, e2y = ax - cx, ay - cy
    v0x, v0y = px - ax, py - ay
    v1x, v1y = px - bx, py - by
    v2x, v2y = px - cx, py - cy
    pq0 = clamp01((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y))
    pq1 = clamp01((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y))
    pq2 = clamp01((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y))
    d0 = (v0x - e0x * pq0) ** 2 + (v0y - e0y * pq0) ** 2
    d1 = (v1x - e1x * pq1) ** 2 + (v1y - e1y * pq1) ** 2
    d2 = (v2x - e2x * pq2) ** 2 + (v2y - e2y * pq2) ** 2
    s = 1.0 if (e0x * e2y - e0y * e2x) >= 0.0 else -1.0
    c0 = s * (v0x * e0y - v0y * e0x)
    c1 = s * (v1x * e1y - v1y * e1x)
    c2 = s * (v2x * e2y - v2y * e2x)
    d = math.sqrt(min(d0, d1, d2))
    inside = min(c0, c1, c2) >= 0.0
    return -d if inside else d


def render_icon(size: int, maskable: bool = False) -> bytearray:
    """Render Polyglot 4.53-inspired blue Material icon with stylized 'P' + speech bubble + accent bar."""
    pixels = bytearray(size * size * 4)
    aa = 1.5 / size  # smooth anti-aliasing edge in normalized [0..1] coords

    # Scale inner glyph into Android adaptive icon safe zone (72%) when maskable
    scale = 0.72 if maskable else 0.90

    # Colors (APK 4.53 Material palette)
    # Top-left bright #03A9F4 -> Bottom-right deep #01579B
    c_top = (3.0, 169.0, 244.0)
    c_mid = (2.0, 136.0, 209.0)
    c_bot = (1.0, 87.0, 155.0)
    c_accent = (255.0, 167.0, 38.0)   # #FFA726 progress amber
    c_green = (76.0, 175.0, 80.0)     # #4CAF50 mastered green

    for y in range(size):
        ny = (y + 0.5) / size
        cy = ny - 0.5
        for x in range(size):
            nx = (x + 0.5) / size
            cx = nx - 0.5

            # Background diagonal gradient
            t = clamp01(0.55 * ny + 0.45 * nx)
            if t < 0.55:
                k = t / 0.55
                br = lerp(c_top[0], c_mid[0], k)
                bg = lerp(c_top[1], c_mid[1], k)
                bb = lerp(c_top[2], c_mid[2], k)
            else:
                k = (t - 0.55) / 0.45
                br = lerp(c_mid[0], c_bot[0], k)
                bg = lerp(c_mid[1], c_bot[1], k)
                bb = lerp(c_mid[2], c_bot[2], k)

            # Subtle radial highlight near top-left
            hl = math.exp(-((nx - 0.25) ** 2 + (ny - 0.18) ** 2) * 5.0) * 28.0
            br = min(255.0, br + hl)
            bg = min(255.0, bg + hl)
            bb = min(255.0, bb + hl * 0.6)

            col = [0.0, 0.0, 0.0, 0.0]

            if maskable:
                blend(col, br, bg, bb, 1.0)
            else:
                # Rounded Material icon tile
                d_bg = sd_round_rect(cx, cy, 0.47, 0.47, 0.18)
                a_bg = 1.0 - smoothstep(-aa, aa, d_bg)
                if a_bg <= 0.0:
                    idx = (y * size + x) * 4
                    pixels[idx : idx + 4] = b"\x00\x00\x00\x00"
                    continue
                blend(col, br, bg, bb, a_bg)

            # Transform coordinates into glyph space
            gx = cx / scale
            gy = cy / scale

            # Soft drop shadow under speech bubble
            d_b_sh = min(
                sd_round_rect(gx, gy - 0.015, 0.30, 0.24, 0.10),
                sd_triangle(gx, gy - 0.015, -0.18, 0.19, -0.02, 0.19, -0.19, 0.34),
            )
            sh_alpha = (1.0 - smoothstep(-0.04, 0.05, d_b_sh)) * 0.22
            blend(col, 0.0, 35.0, 75.0, sh_alpha)

            # White speech bubble (center slightly up to balance tail)
            d_bubble_body = sd_round_rect(gx, gy + 0.045, 0.29, 0.225, 0.095)
            d_bubble_tail = sd_triangle(gx, gy + 0.045, -0.175, 0.18, -0.015, 0.18, -0.19, 0.33)
            d_bubble = min(d_bubble_body, d_bubble_tail)
            a_bubble = 1.0 - smoothstep(-aa / scale, aa / scale, d_bubble)
            blend(col, 255.0, 255.0, 255.0, a_bubble)

            # Bold geometric Cyrillic "П" inside the white speech bubble in #0277BD
            # Note: in SDF f(gx - x0, gy - y0), negative y0 is TOP, positive y0 is BOTTOM.
            # Bubble body is centered at y = -0.045, height 0.45 (y from -0.270 to +0.180).
            d_left = sd_round_rect(gx + 0.105, gy + 0.035, 0.040, 0.125, 0.015)
            d_right = sd_round_rect(gx - 0.105, gy + 0.035, 0.040, 0.125, 0.015)
            d_top = sd_round_rect(gx, gy + 0.130, 0.145, 0.036, 0.015)
            d_glyph = min(d_left, d_right, d_top)
            a_glyph = 1.0 - smoothstep(-aa / scale, aa / scale, d_glyph)
            blend(col, 2.0, 119.0, 189.0, a_glyph)  # #0277BD

            # Green mastery badge dot on top-right corner of bubble
            d_badge_ring = math.hypot(gx - 0.255, gy + 0.185) - 0.108
            a_ring = 1.0 - smoothstep(-aa / scale, aa / scale, d_badge_ring)
            blend(col, 255.0, 255.0, 255.0, a_ring)

            d_badge = math.hypot(gx - 0.255, gy + 0.185) - 0.084
            a_badge = 1.0 - smoothstep(-aa / scale, aa / scale, d_badge)
            blend(col, c_green[0], c_green[1], c_green[2], a_badge)

            # White checkmark inside green badge (centered at x=0.255, y=-0.185)
            d_ck1 = sd_segment(gx, gy, 0.218, -0.180, 0.246, -0.150) - 0.018
            d_ck2 = sd_segment(gx, gy, 0.246, -0.150, 0.296, -0.212) - 0.018
            d_ck = min(d_ck1, d_ck2)
            a_ck = 1.0 - smoothstep(-aa / scale, aa / scale, d_ck)
            blend(col, 255.0, 255.0, 255.0, a_ck)

            # Clean amber accent bar at bottom right (subtle nod to #FFA726 badge)
            d_pill = sd_round_rect(gx - 0.11, gy - 0.275, 0.105, 0.024, 0.024)
            a_pill = 1.0 - smoothstep(-aa / scale, aa / scale, d_pill)
            blend(col, c_accent[0], c_accent[1], c_accent[2], a_pill)

            # Clip to outer rounded rect for non-maskable
            if not maskable:
                d_clip = sd_round_rect(cx, cy, 0.47, 0.47, 0.18)
                col[3] *= 1.0 - smoothstep(-aa, aa, d_clip)

            idx = (y * size + x) * 4
            pixels[idx] = int(round(clamp01(col[0] / 255.0) * 255.0))
            pixels[idx + 1] = int(round(clamp01(col[1] / 255.0) * 255.0))
            pixels[idx + 2] = int(round(clamp01(col[2] / 255.0) * 255.0))
            pixels[idx + 3] = int(round(clamp01(col[3]) * 255.0))

    return pixels


def main() -> None:
    targets = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-512.png", 512, True),
    ]
    for filename, size, maskable in targets:
        px = render_icon(size, maskable=maskable)
        out = ICONS_DIR / filename
        write_png(out, size, size, px)
        print(f"Generated {out} ({size}x{size}, maskable={maskable}, {out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
