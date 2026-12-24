#!/usr/bin/env python3
"""Generate simple PNG app icons without third-party image libraries."""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int, pixel) -> None:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixel(x, y, size))
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def dist2(x: float, y: float, cx: float, cy: float) -> float:
    return (x - cx) ** 2 + (y - cy) ** 2


def in_spade(nx: float, ny: float) -> bool:
    # Two lobes + inverted triangle body + stem, in 0-1 space.
    left_lobe = dist2(nx, ny, 0.38, 0.46) <= 0.145 ** 2
    right_lobe = dist2(nx, ny, 0.62, 0.46) <= 0.145 ** 2
    # Triangle pointing up, covering the top of the spade.
    top = 0.18
    bottom = 0.58
    if top <= ny <= bottom:
        half = 0.02 + (ny - top) * 0.62
        in_triangle = abs(nx - 0.5) <= half
    else:
        in_triangle = False
    stem = abs(nx - 0.5) <= 0.045 + max(0.0, ny - 0.62) * 0.18 and 0.56 <= ny <= 0.78
    base = abs(nx - 0.5) <= 0.16 and 0.76 <= ny <= 0.84
    return left_lobe or right_lobe or in_triangle or stem or base


def pixel(x: int, y: int, size: int) -> tuple[int, int, int, int]:
    nx = (x + 0.5) / size
    ny = (y + 0.5) / size

    margin = 0.04
    radius = 0.18
    px = min(nx - margin, 1 - margin - nx)
    py = min(ny - margin, 1 - margin - ny)
    inside = px >= 0 and py >= 0
    if px < radius and py < radius:
        inside = (radius - px) ** 2 + (radius - py) ** 2 <= radius * radius
    if nx < margin or ny < margin or nx > 1 - margin or ny > 1 - margin:
        # Keep outer rounded-rect test only.
        pass
    if not inside:
        return (8, 14, 12, 255)

    bg = (11, 28, 22, 255)
    gold = (212, 175, 90, 255)
    cream = (244, 236, 214, 255)
    felt = (16, 48, 36, 255)

    color = bg
    r = dist2(nx, ny, 0.5, 0.5) ** 0.5
    if r <= 0.36:
        color = felt
    if 0.33 <= r <= 0.36:
        color = gold
    if in_spade(nx, ny):
        color = cream
    return color


def main() -> None:
    PUBLIC.mkdir(parents=True, exist_ok=True)
    write_png(PUBLIC / "apple-touch-icon.png", 180, pixel)
    write_png(PUBLIC / "pwa-192.png", 192, pixel)
    write_png(PUBLIC / "pwa-512.png", 512, pixel)
    write_png(PUBLIC / "favicon-32.png", 32, pixel)


if __name__ == "__main__":
    main()
