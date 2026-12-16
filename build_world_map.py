"""
build_world_map.py
------------------
Menghasilkan peta dasar pixel-art beresolusi tinggi `assets/tiles/global_terrain.png`
(3200 x 1800 px) yang meniru persis tata letak jalan melengkung, sungai berkelok
dengan 5 jembatan batu, lintasan diagonal CFD, Danau Bekasi organik berdermaga,
dataran tinggi Gunung Batu, halaman Kampus UPI, dan Community Park dari
`raw_assets/map_blueprint.jpg`.

Seluruh bangunan, pohon, lampu, bangku, jembatan kayu, dan NPC tetap dirender
dinamis (Y-sorted) di `js/map.js` menggunakan 32 sprite PNG asli di `assets/buildings/`
& `assets/props/`.
"""

from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
OUT_PATH = ROOT / "assets" / "tiles" / "global_terrain.png"

# Render di resolusi pixel-art logis 1600x900 lalu upscale 2x NEAREST -> 3200x1800
# agar setiap piksel rumput, batu, air, dan jalan terasa 16-bit retro super tajam!
LW, LH = 1600, 900
SCALE = 2


def draw_pixel_grass_base():
    """Rumput 16-bit hangat bertekstur alami (mirip map_blueprint.jpg / Stardew)."""
    rng = np.random.default_rng(42)
    base = np.zeros((LH, LW, 3), dtype=np.uint8)
    base[:, :] = (126, 173, 94)  # Hijau hangat lembut (#7EAD5E)

    # Patch variasi rumput lembut (blok 16x16)
    gh, gw = LH // 16 + 1, LW // 16 + 1
    patch_noise = rng.integers(0, 4, size=(gh, gw))
    palette = np.array([
        [122, 169, 90],
        [128, 176, 96],
        [133, 181, 100],
        [118, 165, 87],
    ], dtype=np.uint8)
    patch_img = palette[patch_noise]
    patch_up = np.repeat(np.repeat(patch_img, 16, axis=0), 16, axis=1)[:LH, :LW]
    base = patch_up.copy()

    # Tambah helai rumput kecil (2x1 piksel gelap/terang) secara acak rapi
    ys = rng.integers(4, LH - 4, size=5500)
    xs = rng.integers(4, LW - 4, size=5500)
    for x, y in zip(xs[:3200], ys[:3200]):
        base[y, x] = (104, 149, 76)
        base[y, x + 1] = (104, 149, 76)
    for x, y in zip(xs[3200:], ys[3200:]):
        base[y, x] = (149, 195, 112)

    return Image.fromarray(base, mode="RGB")


def draw_polyline_thick(draw: ImageDraw.ImageDraw, pts, width: int, fill):
    draw.line(pts, fill=fill, width=width, joint="curve")
    r = width // 2
    for x, y in pts:
        draw.ellipse((x - r, y - r, x + r, y + r), fill=fill)


def draw_dashed_polyline(draw: ImageDraw.ImageDraw, pts, dash=14, gap=14, width=2, fill=(242, 244, 247)):
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        dist = math.hypot(x1 - x0, y1 - y0)
        if dist < 1:
            continue
        dx, dy = (x1 - x0) / dist, (y1 - y0) / dist
        pos = 10.0
        while pos + dash < dist - 8:
            sx, sy = x0 + dx * pos, y0 + dy * pos
            ex, ey = x0 + dx * (pos + dash), y0 + dy * (pos + dash)
            draw.line([(sx, sy), (ex, ey)], fill=fill, width=width)
            pos += dash + gap


def draw_stone_bridge_h(draw: ImageDraw.ImageDraw, cx, cy, w=56, h=46):
    x0, y0 = cx - w // 2, cy - h // 2
    x1, y1 = cx + w // 2, cy + h // 2
    # Dinding parapet batu atas & bawah
    draw.rectangle((x0, y0 - 5, x1, y1 + 5), fill=(122, 118, 110), outline=(74, 68, 62))
    draw.rectangle((x0 + 2, y0 - 3, x1 - 2, y0 + 2), fill=(186, 181, 170))
    draw.rectangle((x0 + 2, y1 - 2, x1 - 2, y1 + 3), fill=(186, 181, 170))
    # Permukaan jembatan
    draw.rectangle((x0, y0 + 3, x1, y1 - 3), fill=(166, 162, 154))
    # Garis sambungan batu
    for bx in range(x0 + 8, x1 - 4, 10):
        draw.line([(bx, y0 + 3), (bx, y1 - 3)], fill=(142, 138, 130), width=1)


def draw_stone_bridge_diag(draw: ImageDraw.ImageDraw, cx, cy):
    """Jembatan batu kecil di saluran selatan Danau Bekasi (mirip blueprint)."""
    pts = [(cx - 24, cy - 16), (cx + 24, cy + 16)]
    draw_polyline_thick(draw, pts, 32, (124, 120, 112))
    draw_polyline_thick(draw, pts, 24, (186, 182, 172))


def draw_zebra_h(draw: ImageDraw.ImageDraw, x0, y0, w, h=9):
    for x in range(x0, x0 + w - 3, 7):
        draw.rectangle((x, y0, x + 4, y0 + h), fill=(244, 246, 248))


def draw_zebra_v(draw: ImageDraw.ImageDraw, x0, y0, h, w=9):
    for y in range(y0, y0 + h - 3, 7):
        draw.rectangle((x0, y, x0 + w, y + 4), fill=(244, 246, 248))


def draw_wood_fence_h(draw: ImageDraw.ImageDraw, x0, x1, y):
    draw.line([(x0, y - 4), (x1, y - 4)], fill=(122, 85, 52), width=2)
    draw.line([(x0, y - 1), (x1, y - 1)], fill=(148, 104, 65), width=2)
    for x in range(x0, x1, 8):
        draw.rectangle((x, y - 8, x + 3, y + 2), fill=(158, 112, 70), outline=(82, 54, 34))


def draw_rowboat(draw: ImageDraw.ImageDraw, cx, cy, color=(166, 98, 56)):
    draw.ellipse((cx - 14, cy - 6, cx + 14, cy + 6), fill=(92, 52, 28))
    draw.ellipse((cx - 11, cy - 4, cx + 11, cy + 4), fill=color)
    draw.line([(cx - 4, cy - 4), (cx - 4, cy + 4)], fill=(110, 64, 34), width=2)
    draw.line([(cx + 4, cy - 4), (cx + 4, cy + 4)], fill=(110, 64, 34), width=2)


def draw_wooden_dock(draw: ImageDraw.ImageDraw, x0, y0, w, h):
    draw.rectangle((x0, y0, x0 + w, y0 + h), fill=(112, 72, 42), outline=(68, 42, 24))
    draw.rectangle((x0 + 2, y0 + 2, x0 + w - 2, y0 + h - 2), fill=(168, 116, 72))
    for px in range(x0 + 6, x0 + w - 2, 6):
        draw.line([(px, y0 + 2), (px, y0 + h - 2)], fill=(128, 84, 48), width=1)


def build_terrain():
    img = draw_pixel_grass_base()
    draw = ImageDraw.Draw(img)

    # =========================================================================
    # 1. ZONA TANAH KHUSUS (Kampus UPI, Gunung Batu Highlands, Community Park)
    # =========================================================================
    # Kiri Atas: Halaman & Jalur Kampus UPI (plaza krem hangat)
    draw.polygon([(20, 390), (220, 210), (350, 210), (350, 290), (195, 420), (20, 420)], fill=(212, 194, 152))
    draw.polygon([(200, 225), (340, 225), (340, 345), (200, 345)], fill=(212, 194, 152))
    draw.line([(20, 420), (350, 420)], fill=(176, 166, 146), width=5)

    # Kanan Atas: Dataran Tinggi Gunung Batu (tanah berbatu & tebing coklat-hijau)
    draw.polygon(
        [(1120, 0), (1600, 0), (1600, 425), (1205, 425), (1180, 330), (1120, 260)],
        fill=(154, 178, 102),
    )
    # Puncak bukit batu di latar belakang utara
    draw.polygon([(1125, 0), (1440, 0), (1380, 95), (1260, 115), (1160, 85)], fill=(156, 134, 106))
    draw.polygon([(1140, 0), (1420, 0), (1370, 72), (1265, 88), (1175, 65)], fill=(176, 155, 126))
    # Jalur tanah pendakian Gunung Batu
    trail_pts = [(1230, 425), (1250, 360), (1320, 315), (1385, 255)]
    draw_polyline_thick(draw, trail_pts, 38, (206, 179, 132))
    draw_polyline_thick(draw, trail_pts, 28, (218, 194, 148))
    # Tangga batu menanjak ke lereng Gunung Batu
    for step in range(7):
        sx = 1280 + step * 5
        sy = 335 - step * 6
        draw.rectangle((sx, sy, sx + 22, sy + 5), fill=(158, 152, 142), outline=(102, 96, 88))
    # Pagar kayu batas bawah Gunung Batu
    draw_wood_fence_h(draw, 1190, 1565, 418)

    # Kiri Bawah-Tengah: Community Park (jalur taman pasir krem)
    draw.rounded_rectangle((535, 705, 755, 878), radius=24, fill=(138, 184, 102))
    draw_polyline_thick(draw, [(555, 865), (610, 790), (675, 795), (735, 855)], 34, (214, 191, 142))
    draw.rounded_rectangle((610, 745, 720, 815), radius=14, fill=(224, 200, 148))

    # =========================================================================
    # 2. SUNGAI BERKELOK (Kiri-Tengah) & DANAU BEKASI ORGANIK (Kanan Bawah)
    # =========================================================================
    river_pts = [
        (472, -10),
        (468, 120),
        (478, 250),
        (468, 355),
        (422, 430),
        (426, 560),
        (434, 645),
    ]
    # Tepian pasir sungai + air luar + air dalam
    draw_polyline_thick(draw, river_pts, 52, (194, 176, 138))
    draw_polyline_thick(draw, river_pts, 40, (74, 156, 206))
    draw_polyline_thick(draw, river_pts, 26, (98, 180, 228))

    # Saluran air selatan menuju Danau Bekasi
    south_stream = [(845, 812), (990, 812), (1085, 775), (1145, 735)]
    draw_polyline_thick(draw, south_stream, 46, (194, 176, 138))
    draw_polyline_thick(draw, south_stream, 34, (74, 156, 206))
    draw_polyline_thick(draw, south_stream, 22, (98, 180, 228))

    # Danau Bekasi organik multi-lobus (persis bentuk di blueprint!)
    lake_blobs = [
        (1085, 675, 1310, 810),  # Lobus barat daya
        (1195, 625, 1390, 790),  # Leher tengah (tempat jembatan kayu!)
        (1275, 565, 1515, 795),  # Lobus timur laut besar
        (1320, 620, 1525, 825),  # Lobus tenggara
    ]
    for x0, y0, x1, y1 in lake_blobs:
        draw.ellipse((x0 - 10, y0 - 10, x1 + 10, y1 + 10), fill=(208, 190, 148))
    for x0, y0, x1, y1 in lake_blobs:
        draw.ellipse((x0, y0, x1, y1), fill=(72, 152, 202))
    for x0, y0, x1, y1 in lake_blobs:
        draw.ellipse((x0 + 8, y0 + 8, x1 - 8, y1 - 8), fill=(96, 178, 226))

    # Riak air piksel di Danau Bekasi & Sungai
    for rx, ry in [
        (1140, 740), (1185, 765), (1240, 715), (1320, 620), (1395, 605),
        (1445, 665), (1360, 725), (1415, 765), (1295, 755), (1450, 730),
        (468, 65), (474, 185), (446, 390), (426, 515), (920, 810),
    ]:
        draw.rectangle((rx, ry, rx + 12, ry + 2), fill=(174, 226, 248))

    # Dermaga kayu & perahu kecil di Danau Bekasi (persis blueprint!)
    draw_wooden_dock(draw, 1430, 588, 38, 16)
    draw_wooden_dock(draw, 1395, 775, 42, 16)
    draw_rowboat(draw, 1385, 650, (176, 108, 60))
    draw_rowboat(draw, 1468, 660, (152, 168, 184))
    draw_rowboat(draw, 1165, 750, (206, 98, 86))

    # =========================================================================
    # 3. JARINGAN JALAN ASPAL MELENGKUNG, TROTOAR, ZEBRA CROSS & CFD PROMENADE
    # =========================================================================
    SIDEWALK = (208, 201, 186)
    CURB = (152, 145, 132)
    ASPHALT = (94, 101, 114)

    # Daftar semua segmen jalan (mengikuti blueprint 1:1!)
    road_paths = [
        # Jalan Utama Horizontal Tengah (kiri ke kanan penuh)
        ([(0, 452), (1600, 452)], 44),
        # Jalan Utama Vertikal Tengah (atas ke bawah penuh)
        ([(796, 0), (796, 900)], 44),
        # Jalan Lingkar Atas (melengkung dari kiri atas sungai -> pusat -> Pasteur -> turun ke timur)
        ([(368, 452), (368, 365), (455, 290), (1085, 290), (1158, 338), (1158, 452)], 38),
        # Jalan Kompleks Kiri Bawah (vertikal & horizontal)
        ([(192, 452), (192, 900)], 38),
        ([(0, 646), (656, 646), (656, 452)], 36),
        ([(656, 646), (656, 682), (796, 682)], 36),
        # Lintasan Lebar Car Free Day (CFD) Diagonal (Kanan Bawah)
        ([(796, 682), (915, 682), (1145, 495), (1205, 452)], 46),
    ]

    # Pass 1: Trotoar luar
    for pts, w in road_paths:
        draw_polyline_thick(draw, pts, w + 18, CURB)
        draw_polyline_thick(draw, pts, w + 14, SIDEWALK)

    # Trotoar pedestrian lebar khusus CFD (sebelah kanan jalur CFD, sepanjang tepi danau)
    cfd_walk = [(900, 712), (1155, 515), (1235, 476)]
    draw_polyline_thick(draw, cfd_walk, 28, CURB)
    draw_polyline_thick(draw, cfd_walk, 24, (214, 206, 188))

    # Pass 2: Aspal
    for pts, w in road_paths:
        draw_polyline_thick(draw, pts, w, ASPHALT)

    # Pass 3: Marka putih putus-putus
    for pts, _ in road_paths:
        draw_dashed_polyline(draw, pts, dash=12, gap=12, width=2)

    # Zebra Cross persimpangan utama
    draw_zebra_h(draw, 777, 420, 38)
    draw_zebra_h(draw, 777, 478, 38)
    draw_zebra_v(draw, 764, 434, 36)
    draw_zebra_v(draw, 822, 434, 36)
    draw_zebra_h(draw, 777, 260, 38)
    draw_zebra_h(draw, 777, 314, 38)
    draw_zebra_h(draw, 176, 478, 32)
    draw_zebra_h(draw, 548, 628, 30)

    # =========================================================================
    # 4. 5 JEMBATAN BATU DI ATAS SUNGAI (persis posisi di blueprint!)
    # =========================================================================
    draw_stone_bridge_h(draw, 472, 138, w=58, h=30)   # Jembatan 1 (Kampus UPI utara)
    draw_stone_bridge_h(draw, 472, 290, w=62, h=46)   # Jembatan 2 (Ring Road atas)
    draw_stone_bridge_h(draw, 424, 452, w=66, h=52)   # Jembatan 3 (Jalan Utama tengah)
    draw_stone_bridge_h(draw, 432, 646, w=58, h=42)   # Jembatan 4 (Jalan Kompleks/Sekolah)
    draw_stone_bridge_diag(draw, 1035, 795)           # Jembatan 5 (Saluran Selatan Danau)

    # =========================================================================
    # 5. UPSCALE 2x NEAREST -> 3200x1800 CRISP 16-BIT PIXEL ART
    # =========================================================================
    final_img = img.resize((LW * SCALE, LH * SCALE), Image.Resampling.NEAREST)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    final_img.save(OUT_PATH, optimize=True)
    print(f"[world_map] Generated crisp 16-bit terrain: {OUT_PATH} ({final_img.size})")


if __name__ == "__main__":
    build_terrain()
