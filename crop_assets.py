"""
crop_assets.py
--------------
Memotong 5 lembar spritesheet mentah di `raw_assets/` menjadi sprite PNG
individual berlatar transparan di dalam folder `assets/`:
  - assets/azzam/
  - assets/ruhana/
  - assets/npcs/
  - assets/items/
  - assets/tiles/

Menggunakan Pillow + NumPy + SciPy flood-fill agar background kotak-kotak biru
gelap terhapus bersih tanpa memakan warna baju/aksesoris karakter dan tanpa
memotong kepala/kaki karakter.
"""

import os
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "raw_assets"
OUT_DIR = ROOT / "assets"


def ensure_dirs():
    for sub in ["azzam", "ruhana", "npcs", "npcs/ambient", "items", "tiles", "buildings", "props", "roads"]:
        (OUT_DIR / sub).mkdir(parents=True, exist_ok=True)


def sample_border_bg(arr_rgb: np.ndarray) -> np.ndarray:
    """Ambil median warna tepi ROI sebagai referensi warna background blueprint."""
    top = arr_rgb[0:3, :, :].reshape(-1, 3)
    bot = arr_rgb[-3:, :, :].reshape(-1, 3)
    left = arr_rgb[:, 0:3, :].reshape(-1, 3)
    right = arr_rgb[:, -3:, :].reshape(-1, 3)
    border = np.concatenate([top, bot, left, right], axis=0)
    return np.median(border, axis=0)


def remove_blueprint_bg(
    pil_crop: Image.Image,
    bg_rgb=None,
    tol: int = 22,
    grid_boost: int = 38,
    remove_inner_holes: bool = True,
    keep_opaque: bool = False,
) -> Image.Image:
    """
    Hapus background blueprint biru gelap + garis grid menggunakan flood-fill dari tepi.
    Memakai guard rona biru (B - R dan G - R) agar rambut hitam, celana gelap, outline,
    dan rok abu-abu TIDAK pernah termakan oleh penghapusan background.
    """
    rgba = pil_crop.convert("RGBA")
    arr = np.array(rgba, dtype=np.int16)
    rgb = arr[:, :, :3]

    if bg_rgb is None:
        bg = sample_border_bg(rgb)
    else:
        bg = np.array(bg_rgb, dtype=np.int16)

    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    bg_br = int(bg[2] - bg[0])  # ~34 pada azzam/ruhana/items/tiles, ~92 pada npcs
    min_br = max(18, int(bg_br * 0.55))
    min_gr = max(10, int((bg[1] - bg[0]) * 0.45))

    # 1. Pixel yang sangat dekat dengan warna dasar blueprint DAN berona biru-slate
    dist = np.abs(rgb - bg).max(axis=2)
    is_blueprint_hue = ((b - r) >= min_br) & ((g - r) >= min_gr) & (b >= g + 4)
    is_base_bg = (dist <= tol) & is_blueprint_hue

    # 2. Pixel garis grid tipis blueprint (sedikit lebih terang sepanjang vektor warna bg)
    is_grid_line = (
        is_blueprint_hue
        & (r >= bg[0] - 12)
        & (r <= bg[0] + grid_boost)
        & (g >= bg[1] - 12)
        & (g <= bg[1] + grid_boost + 10)
        & (b >= bg[2] - 12)
        & (b <= bg[2] + grid_boost + 14)
        & (np.abs((b - g) - (bg[2] - bg[1])) <= 14)
    )

    bg_candidate = is_base_bg | is_grid_line

    # Flood-fill dari seluruh pinggir luar ROI (4-connectivity)
    labeled, _ = ndimage.label(bg_candidate)
    border_labels = set()
    border_labels.update(np.unique(labeled[0, :]).tolist())
    border_labels.update(np.unique(labeled[-1, :]).tolist())
    border_labels.update(np.unique(labeled[:, 0]).tolist())
    border_labels.update(np.unique(labeled[:, -1]).tolist())
    border_labels.discard(0)

    is_exterior_bg = np.isin(labeled, list(border_labels))

    if remove_inner_holes and not keep_opaque:
        # Lubang kecil tertutup (mis. sela kaki/lengan) yang MURNI warna blueprint
        strict_bg = (dist <= 14) & ((b - r) >= max(22, int(bg_br * 0.65))) & ((g - r) >= min_gr)
        inner_labeled, num_inner = ndimage.label(strict_bg & ~is_exterior_bg)
        inner_holes = np.zeros_like(is_exterior_bg)
        if num_inner > 0:
            counts = np.bincount(inner_labeled.ravel())
            for lbl in range(1, num_inner + 1):
                if 6 <= counts[lbl] <= 2200:
                    inner_holes |= inner_labeled == lbl
        final_bg = is_exterior_bg | inner_holes
    else:
        final_bg = is_exterior_bg

    # Anti-halo 1px lembut hanya untuk piksel tepi yang jelas berona biru blueprint
    if not keep_opaque:
        edge_zone = ndimage.binary_dilation(final_bg, iterations=1) & ~final_bg
        semi_bg = (
            edge_zone
            & ((b - r) >= max(20, int(bg_br * 0.6)))
            & ((g - r) >= min_gr)
            & (r <= bg[0] + 30)
            & (b <= bg[2] + 38)
        )
        final_bg = final_bg | semi_bg

    out = arr.astype(np.uint8)
    out[final_bg, 3] = 0
    return Image.fromarray(out, mode="RGBA")


def trim_transparent(img: Image.Image, pad: int = 2) -> Image.Image:
    """Crop ketat mengikuti bounding-box alpha > 0 dengan sedikit padding aman."""
    arr = np.array(img)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 0)
    if len(ys) == 0:
        return img
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(arr.shape[0], int(ys.max()) + 1 + pad)
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(arr.shape[1], int(xs.max()) + 1 + pad)
    return img.crop((x0, y0, x1, y1))


def find_components_in_strip(
    img_rgb: Image.Image,
    roi: tuple,
    expected_count: int,
    bg_rgb,
    tol: int = 22,
    grid_boost: int = 38,
    dilate_x: int = 8,
    dilate_y: int = 12,
    min_area: int = 800,
    remove_inner_holes: bool = True,
):
    """
    Potong ROI horizontal lalu deteksi komponen sprite terpisah dari kiri ke kanan.
    Menggunakan dilasi untuk menyatukan efek melayang (mis. Zzz, tanda seru, hati, uap).
    """
    x0, y0, x1, y1 = roi
    strip = img_rgb.crop((x0, y0, x1, y1))
    clean = remove_blueprint_bg(
        strip,
        bg_rgb=bg_rgb,
        tol=tol,
        grid_boost=grid_boost,
        remove_inner_holes=remove_inner_holes,
    )
    arr = np.array(clean)
    fg = arr[:, :, 3] > 0

    # Dilasi selektif agar efek dekat kepala (Zzz, ?, tanda marah, hati) menyatu ke sprite induk
    struct = np.ones((dilate_y * 2 + 1, dilate_x * 2 + 1), dtype=bool)
    fg_dil = ndimage.binary_dilation(fg, structure=struct)
    labeled, num = ndimage.label(fg_dil)
    objs = ndimage.find_objects(labeled)

    found = []
    for i, sl in enumerate(objs, start=1):
        if sl is None:
            continue
        ys, xs = sl
        # Hitung area foreground asli di dalam komponen ini
        comp_mask = fg & (labeled == i)
        area = int(comp_mask.sum())
        if area < min_area:
            continue
        cy, cx = np.where(comp_mask)
        bx0, bx1 = int(cx.min()), int(cx.max()) + 1
        by0, by1 = int(cy.min()), int(cy.max()) + 1
        found.append((bx0, by0, bx1, by1, area))

    # Urutkan dari kiri ke kanan
    found.sort(key=lambda b: b[0])

    # Jika jumlah komponen lebih banyak dari expected_count, ambil yang terbesar lalu urutkan lagi
    if len(found) > expected_count:
        found = sorted(found, key=lambda b: b[4], reverse=True)[:expected_count]
        found.sort(key=lambda b: b[0])

    results = []
    for bx0, by0, bx1, by1, _ in found:
        pad = 2
        cx0 = max(0, bx0 - pad)
        cy0 = max(0, by0 - pad)
        cx1 = min(clean.width, bx1 + pad)
        cy1 = min(clean.height, by1 + pad)
        results.append(clean.crop((cx0, cy0, cx1, cy1)))
    return results


def normalize_character_frames(frames_dict: dict, out_dir: Path):
    """
    Menyamakan ukuran kanvas semua frame idle & walk karakter dengan jangkar
    bottom-center agar animasi jalan mulus tanpa loncat/jitter.
    """
    max_w = max(im.width for im in frames_dict.values())
    max_h = max(im.height for im in frames_dict.values())
    # Tambah margin kecil agar rapi dan genap
    canvas_w = max_w + (max_w % 2) + 4
    canvas_h = max_h + (max_h % 2) + 4

    for name, im in frames_dict.items():
        canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
        dx = (canvas_w - im.width) // 2
        dy = canvas_h - im.height - 2  # Rata bawah (kaki menapak sejajar)
        canvas.paste(im, (dx, dy), im)
        canvas.save(out_dir / f"{name}.png")
    return canvas_w, canvas_h


def process_character_sheet(sheet_file: str, prefix: str, out_subdir: str, bg_rgb):
    img = Image.open(RAW_DIR / sheet_file).convert("RGB")
    out_dir = OUT_DIR / out_subdir
    saved = []

    # 1. Portrait (kotak kiri atas, bersih tanpa bingkai luar)
    portrait = img.crop((46, 224, 421, 563))
    portrait.convert("RGBA").save(out_dir / f"{prefix}_portrait.png")
    saved.append(f"{prefix}_portrait.png")

    # 2. Idle 4 arah + Walk 4x4 (normalisasi ukuran agar bottom-center konsisten)
    anim_frames = {}

    idle_sprites = find_components_in_strip(
        img, roi=(1195, 305, 2285, 560), expected_count=4, bg_rgb=bg_rgb, dilate_x=6, dilate_y=6
    )
    idle_names = ["idle_down", "idle_up", "idle_left", "idle_right"]
    assert len(idle_sprites) == 4, f"{prefix} idle count={len(idle_sprites)}"
    for nm, sp in zip(idle_names, idle_sprites):
        anim_frames[f"{prefix}_{nm}"] = sp

    walk_rows = [
        ("walk_down", (520, 598, 2285, 780)),
        ("walk_up", (520, 816, 2285, 998)),
        ("walk_left", (520, 1033, 2285, 1215)),
        ("walk_right", (520, 1251, 2285, 1433)),
    ]
    for row_name, roi in walk_rows:
        sprites = find_components_in_strip(
            img, roi=roi, expected_count=4, bg_rgb=bg_rgb, dilate_x=6, dilate_y=6
        )
        assert len(sprites) == 4, f"{prefix} {row_name} count={len(sprites)}"
        for idx, sp in enumerate(sprites):
            anim_frames[f"{prefix}_{row_name}_{idx}"] = sp

    cw, ch = normalize_character_frames(anim_frames, out_dir)
    saved.extend([f"{k}.png" for k in anim_frames.keys()])
    print(f"[{prefix}] Normalized {len(anim_frames)} idle/walk frames to {cw}x{ch}")

    # 3. Special Actions (4 pose, di atas teks label y=1660)
    # Gunakan dilate_x=22 agar Zzz, gelembung marah, tanda ?, dan ikon hati ikut tergabung
    special_names = (
        ["sleep", "bonk", "pusing", "phone"]
        if prefix == "azzam"
        else ["sit", "eating", "ngambek", "roasting"]
    )
    # Potong per slot kolom yang jelas agar antar pose spesial tidak pernah tercampur
    special_cols = [
        (530, 1468, 940, 1658),
        (960, 1468, 1390, 1658),
        (1400, 1468, 1830, 1658),
        (1840, 1468, 2260, 1658),
    ]
    for nm, roi in zip(special_names, special_cols):
        sp = remove_blueprint_bg(img.crop(roi), bg_rgb=bg_rgb, tol=22, grid_boost=38)
        sp = trim_transparent(sp, pad=3)
        sp.save(out_dir / f"{prefix}_{nm}.png")
        saved.append(f"{prefix}_{nm}.png")

    print(f"[{prefix}] Total saved: {len(saved)} sprites -> assets/{out_subdir}/")


def process_npcs():
    img = Image.open(RAW_DIR / "NPCkarakter.webp").convert("RGB")
    out_dir = OUT_DIR / "npcs"

    # 5 kolom presisi pada NPCkarakter.webp
    cols = [
        (580, 900),
        (920, 1230),
        (1250, 1560),
        (1580, 1880),
        (1900, 2200),
    ]
    rows = [
        (
            (240, 526),
            ["npc_umi_ruhana", "npc_abi_ruhana", "npc_khansa", "npc_syafiq", "npc_ubay"],
            True,
        ),
        (
            (608, 898),
            ["npc_bina", "npc_dini", "npc_hanun", "npc_ustadzah", "npc_ust_fashelwash"],
            False,  # Dini & Ustadzah pakai hijab biru-gelap, jangan lubangi bagian dalam
        ),
        (
            (982, 1272),
            ["npc_umi_azzam", "npc_abi_azzam", "npc_ocid", "npc_teteh_kantor"],
            True,
        ),
        (
            (1356, 1646),
            ["npc_fulan", "npc_warung_vendor", "npc_cfd_runner"],
            True,
        ),
    ]

    total = 0
    for (y0, y1), names, inner_holes in rows:
        for col_idx, nm in enumerate(names):
            x0, x1 = cols[col_idx]
            crop = img.crop((x0, y0, x1, y1))
            sp = remove_blueprint_bg(
                crop,
                bg_rgb=None,  # sample otomatis dari tepi lokal tiap kolom
                tol=34,
                grid_boost=48,
                remove_inner_holes=inner_holes,
            )
            sp = trim_transparent(sp, pad=2)
            sp.save(out_dir / f"{nm}.png")
            total += 1

    print(f"[npcs] Total saved: {total} sprites -> assets/npcs/")


def remove_flat_navy_bg(pil_crop: Image.Image, tol: int = 8, remove_inner_holes: bool = False) -> Image.Image:
    """
    Hapus background navy datar (27, 35, 54) secara presisi via flood-fill dari tepi.
    Jika `remove_inner_holes=True`, lubang tertutup (mis. celah pagar jembatan kayu,
    celah bangku, atau batang pohon) yang identik warna bg datar ikut dihapus.
    """
    rgba = pil_crop.convert("RGBA")
    arr = np.array(rgba, dtype=np.int16)
    rgb = arr[:, :, :3]
    bg = sample_border_bg(rgb)
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]

    dist = np.abs(rgb - bg).max(axis=2)
    is_navy = ((b - r) >= 16) & (b >= g + 10)
    bg_cand = (dist <= tol) & is_navy

    # Flood-fill dari tepi ROI
    labeled, _ = ndimage.label(bg_cand)
    border_labels = set()
    border_labels.update(np.unique(labeled[0, :]).tolist())
    border_labels.update(np.unique(labeled[-1, :]).tolist())
    border_labels.update(np.unique(labeled[:, 0]).tolist())
    border_labels.update(np.unique(labeled[:, -1]).tolist())
    border_labels.discard(0)
    is_exterior = np.isin(labeled, list(border_labels))

    if remove_inner_holes:
        strict_bg = (dist <= 5) & ((b - r) >= 18) & (b >= g + 12)
        inner_lbl, num_inner = ndimage.label(strict_bg & ~is_exterior)
        inner_holes = np.zeros_like(is_exterior)
        if num_inner > 0:
            counts = np.bincount(inner_lbl.ravel())
            for lbl in range(1, num_inner + 1):
                if 8 <= counts[lbl] <= 12000:
                    inner_holes |= inner_lbl == lbl
        final_bg = is_exterior | inner_holes
    else:
        final_bg = is_exterior

    # Anti-halo 1px super tipis khusus piksel anti-alias tepat di perbatasan luar bg
    edge_zone = ndimage.binary_dilation(final_bg, iterations=1) & ~final_bg
    semi_bg = edge_zone & (dist <= 13) & ((b - r) >= 16) & (b >= g + 10)
    final_bg = final_bg | semi_bg

    out = arr.astype(np.uint8)
    out[final_bg, 3] = 0
    return Image.fromarray(out, mode="RGBA")


def process_ambient_npcs():
    """Potong 10 NPC warga latar (5 cowok, 5 cewek) ke assets/npcs/ambient/."""
    candidates = [RAW_DIR / "ambient_npcs.png", RAW_DIR / "ambient_npcs.png.webp"]
    src_path = next((p for p in candidates if p.exists()), None)
    if src_path is None:
        print("[ambient_npcs] File raw_assets/ambient_npcs.png(.webp) tidak ditemukan, dilewati.")
        return

    img = Image.open(src_path).convert("RGB")
    out_dir = OUT_DIR / "npcs" / "ambient"
    out_dir.mkdir(parents=True, exist_ok=True)

    cols = [
        (200, 480),
        (710, 990),
        (1220, 1500),
        (1730, 2010),
        (2240, 2530),
    ]
    rows = [
        ((385, 788), [f"warga_cowok_{i}" for i in range(1, 6)]),
        ((1002, 1404), [f"warga_cewek_{i}" for i in range(1, 6)]),
    ]

    total = 0
    for (y0, y1), names in rows:
        for (x0, x1), nm in zip(cols, names):
            crop = img.crop((x0, y0, x1, y1))
            sp = remove_flat_navy_bg(crop, tol=8)
            sp = trim_transparent(sp, pad=2)
            sp.save(out_dir / f"{nm}.png")
            total += 1

    print(f"[ambient_npcs] Total saved: {total} sprites -> assets/npcs/ambient/")


def _count_row1_items(img_rgb: Image.Image) -> int:
    """Deteksi otomatis sheet Landmarks (4 item baris 1) vs Extra Houses & Props (5 item baris 1)."""
    arr = np.array(img_rgb, dtype=int)
    bg = np.array([27, 35, 54])
    fg = np.abs(arr[180:555] - bg).max(axis=2) > 16
    xs = np.where(fg.sum(axis=0) > 8)[0]
    spans = []
    for x in xs:
        if not spans or x > spans[-1][1] + 25:
            spans.append([int(x), int(x)])
        else:
            spans[-1][1] = int(x)
    return len(spans)


def process_buildings_and_props():
    """
    Potong seluruh 32 aset bangunan & properti dari `buildings_landmarks.*` dan
    `extra_houses_props.*` ke `assets/buildings/` (24) & `assets/props/` (8).
    Otomatis mendeteksi isi masing-masing lembar agar kebal terhadap nama file tertukar.
    """
    candidates = []
    for base in ["buildings_landmarks", "extra_houses_props"]:
        for ext in [".png", ".png.webp", ".webp", ".jpg"]:
            p = RAW_DIR / f"{base}{ext}"
            if p.exists():
                candidates.append(p)
                break

    landmarks_img = None
    extras_img = None
    for p in candidates:
        im = Image.open(p).convert("RGB")
        n_row1 = _count_row1_items(im)
        if n_row1 == 4:
            landmarks_img = im
            print(f"[buildings] Detected Landmarks sheet (4+5+5): {p.name}")
        elif n_row1 == 5:
            extras_img = im
            print(f"[buildings] Detected Extra Houses & Props sheet (5+5+8): {p.name}")

    b_dir = OUT_DIR / "buildings"
    p_dir = OUT_DIR / "props"
    b_dir.mkdir(parents=True, exist_ok=True)
    p_dir.mkdir(parents=True, exist_ok=True)

    # 1. Landmarks Sheet (14 bangunan/landmark -> assets/buildings/)
    if landmarks_img is not None:
        landmark_boxes = [
            # Baris 1 (4)
            ("rumah_ruhana", (80, 162, 665, 568), False),
            ("rumah_azzam", (780, 162, 1190, 568), False),
            ("sekolah_l", (1280, 162, 2085, 568), False),
            ("rumah_tetangga", (2210, 162, 2600, 568), False),
            # Baris 2 (5)
            ("azrahstore", (80, 640, 515, 990), False),
            ("gacoan_chatime", (580, 640, 1085, 990), False),
            ("warung_jajan", (1150, 640, 1575, 990), True),
            ("ruko_minimarket", (1630, 640, 2070, 990), False),
            ("kampus_upi", (2135, 640, 2640, 990), False),
            # Baris 3 (5)
            ("masjid", (85, 1080, 525, 1440), False),
            ("rumah_ocid", (615, 1080, 1050, 1440), False),
            ("gunung_batu", (1140, 1080, 1580, 1440), False),
            ("jembatan_kayu", (1665, 1080, 2075, 1440), True),
            ("pohon_taman", (2130, 1080, 2645, 1440), True),
        ]
        for name, roi, holes in landmark_boxes:
            sp = remove_flat_navy_bg(landmarks_img.crop(roi), tol=9, remove_inner_holes=holes)
            sp = trim_transparent(sp, pad=2)
            sp.save(b_dir / f"{name}.png")
        print(f"[buildings] Saved 14 landmarks -> assets/buildings/")

    # 2. Extra Houses & City Props Sheet (10 bangunan -> assets/buildings/, 8 props -> assets/props/)
    if extras_img is not None:
        extra_buildings = [
            # Baris 1 (Rumah)
            ("rumah_minimalis", (95, 166, 560, 568), False),
            ("rumah_klasik", (630, 166, 1075, 568), False),
            ("rumah_tingkat_hijau", (1145, 166, 1575, 568), False),
            ("rumah_sudut", (1640, 166, 2150, 568), False),
            ("pos_ronda", (2230, 166, 2610, 568), True),
            # Baris 2 (Kota)
            ("coffee_shop", (95, 670, 555, 1020), False),
            ("toko_buku", (650, 670, 1045, 1020), False),
            ("barbershop", (1155, 670, 1570, 1020), False),
            ("apotek", (1630, 670, 2075, 1020), False),
            ("halte_bus", (2175, 670, 2625, 1020), False),
        ]
        for name, roi, holes in extra_buildings:
            sp = remove_flat_navy_bg(extras_img.crop(roi), tol=9, remove_inner_holes=holes)
            sp = trim_transparent(sp, pad=2)
            sp.save(b_dir / f"{name}.png")

        extra_props = [
            # Baris 3 (Props)
            ("pohon_rindang", (105, 1115, 390, 1440), False),
            ("pohon_pinus", (455, 1115, 695, 1440), False),
            ("semak_bunga", (745, 1115, 1030, 1440), False),
            ("lampu_jalan", (1120, 1115, 1240, 1440), False),
            ("bangku_sampah", (1370, 1115, 1680, 1440), True),
            ("motor_parkir", (1780, 1115, 2015, 1440), True),
            ("tiang_petunjuk", (2090, 1115, 2300, 1440), False),
            ("hydrant_pot", (2385, 1115, 2595, 1440), False),
        ]
        for name, roi, holes in extra_props:
            sp = remove_flat_navy_bg(extras_img.crop(roi), tol=9, remove_inner_holes=holes)
            sp = trim_transparent(sp, pad=2)
            sp.save(p_dir / f"{name}.png")

        print(f"[buildings] Saved 10 extra buildings -> assets/buildings/")
        print(f"[props] Saved 8 city props -> assets/props/")


def process_tiles_terrain_roads():
    """
    Potong 18 ubin dasar dari `raw_assets/tiles_terrain_roads.png` + hasilkan variasi rotasi
    jalan (4 tikungan, 4 pertigaan, zebra H/V, jembatan batu H/V):
      - Row 1 -> assets/tiles/ (6 ubin rumput/tanah/paving/air seamless)
      - Row 2 -> assets/roads/ (13 potongan jalan aspal modular)
      - Row 3 -> assets/props/ (7 jembatan batu, tangga, pagar kayu H/V, pagar besi, tebing)
    """
    src_path = RAW_DIR / "tiles_terrain_roads.png"
    if not src_path.exists():
        print("[terrain_roads] raw_assets/tiles_terrain_roads.png tidak ditemukan, dilewati.")
        return

    img = Image.open(src_path).convert("RGB")
    t_dir = OUT_DIR / "tiles"
    r_dir = OUT_DIR / "roads"
    p_dir = OUT_DIR / "props"
    for d in (t_dir, r_dir, p_dir):
        d.mkdir(parents=True, exist_ok=True)

    # 6 kolom presisi pada 1344x756 (inset 2px untuk ubin persegi seamless agar bebas pinggir navy)
    sq_cols = [(54, 221), (268, 435), (482, 649), (695, 862), (908, 1075), (1122, 1289)]

    # Row 1: Seamless Terrain Tiles (y=80..247 -> 167x167 -> simpan rapi 128x128 NEAREST)
    terrain_names = [
        "tile_grass_cozy",
        "tile_grass_flowers",
        "tile_dirt_path",
        "tile_paving_plaza",
        "tile_water_lake",
        "tile_highland_grass",
    ]
    for (x0, x1), nm in zip(sq_cols, terrain_names):
        tile = img.crop((x0, 80, x1, 247)).convert("RGBA").resize((128, 128), Image.Resampling.NEAREST)
        tile.save(t_dir / f"{nm}.png")

    # Row 2: Modular Asphalt Roads (y=294..461 -> 128x128 + rotasi lengkap!)
    def crop_road(col_idx):
        x0, x1 = sq_cols[col_idx]
        return img.crop((x0, 294, x1, 461)).convert("RGBA").resize((128, 128), Image.Resampling.NEAREST)

    crop_road(0).save(r_dir / "road_straight_h.png")
    crop_road(1).save(r_dir / "road_straight_v.png")

    # Tikungan 90°: asli = belok Kanan-Bawah (br) -> buat semua 4 arah!
    corner_br = crop_road(2)
    corner_br.save(r_dir / "road_corner_br.png")
    corner_br.transpose(Image.Transpose.ROTATE_270).save(r_dir / "road_corner_bl.png")
    corner_br.transpose(Image.Transpose.ROTATE_180).save(r_dir / "road_corner_tl.png")
    corner_br.transpose(Image.Transpose.ROTATE_90).save(r_dir / "road_corner_tr.png")

    # Pertigaan (T-junction): asli = cabang ke Bawah (down) -> buat semua 4 arah!
    t_down = crop_road(3)
    t_down.save(r_dir / "road_t_down.png")
    t_down.transpose(Image.Transpose.ROTATE_270).save(r_dir / "road_t_left.png")
    t_down.transpose(Image.Transpose.ROTATE_180).save(r_dir / "road_t_up.png")
    t_down.transpose(Image.Transpose.ROTATE_90).save(r_dir / "road_t_right.png")

    # Perempatan & Zebra Cross H/V
    crop_road(4).save(r_dir / "road_crossroad.png")
    zebra_h = crop_road(5)
    zebra_h.save(r_dir / "road_zebra_h.png")
    zebra_h.transpose(Image.Transpose.ROTATE_90).save(r_dir / "road_zebra_v.png")

    # Row 3: Bridges, Stairs, Fences, Cliff Wall (transparan via flat-navy flood-fill)
    row3_items = [
        ("jembatan_batu_h", (44, 496, 232, 686), True),
        ("tangga_batu", (258, 496, 446, 686), False),
        ("pagar_kayu_h", (470, 496, 660, 686), True),
        ("pagar_kayu_v", (720, 496, 836, 686), True),
        ("pagar_besi_h", (898, 496, 1086, 686), True),
        ("dinding_tebing", (1112, 496, 1300, 686), False),
    ]
    for nm, roi, holes in row3_items:
        sp = remove_flat_navy_bg(img.crop(roi), tol=12, remove_inner_holes=holes)
        sp = trim_transparent(sp, pad=2)
        sp.save(p_dir / f"{nm}.png")
        if nm == "jembatan_batu_h":
            sp.transpose(Image.Transpose.ROTATE_90).save(p_dir / "jembatan_batu_v.png")

    print("[terrain_roads] Saved 6 terrain tiles, 13 modular roads, & 7 architectural props!")


def process_city_monuments_vehicles():
    """Potong 15 aset monumen, taman bermain, camping, dermaga, mobil, lampu lalu lintas, flora."""
    src_path = RAW_DIR / "city_monuments_vehicles.png"
    if not src_path.exists():
        print("[city_monuments] raw_assets/city_monuments_vehicles.png tidak ditemukan, dilewati.")
        return

    img = Image.open(src_path).convert("RGB")
    p_dir = OUT_DIR / "props"
    p_dir.mkdir(parents=True, exist_ok=True)

    items = [
        ("monumen_tugu", (60, 50, 300, 270), False),
        ("taman_bermain", (330, 50, 690, 270), True),
        ("tenda_camping", (720, 50, 990, 270), False),
        ("dermaga_perahu", (1020, 50, 1290, 270), True),
        ("mobil_merah", (60, 295, 300, 505), False),
        ("mobil_biru", (340, 295, 565, 505), False),
        ("lampu_lalu_lintas", (625, 295, 715, 505), False),
        ("gerobak_es", (775, 295, 975, 505), True),
        ("gapura_komplek", (1005, 295, 1295, 505), True),
        ("pohon_willow", (60, 525, 235, 710), True),
        ("pohon_sakura", (255, 525, 440, 710), True),
        ("taman_bunga", (455, 525, 665, 710), False),
        ("pagar_kayu", (680, 525, 920, 710), True),
        ("batu_gunung", (935, 525, 1115, 710), False),
        ("bunga_teratai", (1130, 525, 1290, 710), False),
    ]
    for name, roi, holes in items:
        sp = remove_flat_navy_bg(img.crop(roi), tol=12, remove_inner_holes=holes)
        sp = trim_transparent(sp, pad=2)
        sp.save(p_dir / f"{name}.png")

    print(f"[city_monuments] Saved {len(items)} monument/vehicle/flora props -> assets/props/")


def process_extra_flora_street():
    """Potong 15 aset pohon, tanaman, papan taman, tenda kembar, perahu, dermaga, rambu, & kafe."""
    src_path = RAW_DIR / "extra_flora_street.png"
    if not src_path.exists():
        print("[extra_flora] raw_assets/extra_flora_street.png tidak ditemukan, dilewati.")
        return

    img = Image.open(src_path).convert("RGB")
    p_dir = OUT_DIR / "props"
    p_dir.mkdir(parents=True, exist_ok=True)

    items = [
        # Row 1: Pohon & Semak (y=55..270)
        ("pohon_bulat_besar", (115, 55, 325, 270), False),
        ("pohon_cemara", (365, 55, 525, 270), False),
        ("pohon_palem", (575, 55, 770, 270), True),
        ("semak_bulat", (805, 55, 990, 270), False),
        ("semak_pakis", (1020, 55, 1225, 270), True),
        # Row 2: Taman, Gunung & Danau (y=315..480)
        ("papan_info_taman", (135, 315, 310, 480), True),
        ("lampu_taman", (400, 315, 495, 480), False),
        ("tenda_kembar", (555, 315, 790, 480), False),
        ("perahu_dayung", (805, 315, 995, 480), False),
        ("dermaga_kayu", (1020, 315, 1230, 480), True),
        # Row 3: Jalanan & Kafe (y=530..710)
        ("rambu_stop", (165, 530, 280, 710), False),
        ("pot_bunga_jalan", (375, 530, 515, 710), False),
        ("meja_payung_kafe", (570, 530, 775, 710), True),
        ("parkir_motor_baris", (795, 530, 1005, 710), True),
        ("api_unggun_kayu", (1025, 530, 1220, 710), False),
    ]
    for name, roi, holes in items:
        sp = remove_flat_navy_bg(img.crop(roi), tol=12, remove_inner_holes=holes)
        sp = trim_transparent(sp, pad=2)
        sp.save(p_dir / f"{name}.png")

    print(f"[extra_flora] Saved {len(items)} flora/street props -> assets/props/")


def process_items():
    img = Image.open(RAW_DIR / "makananicon.webp").convert("RGB")
    out_dir = OUT_DIR / "items"
    bg_rgb = (35, 60, 79)

    rows = [
        (
            (60, 355, 2275, 650),
            [
                "item_dubay_cookie",
                "item_sempol",
                "item_cimory_tiramisu",
                "item_mie_gacoan",
                "item_chatime",
                "item_dimsum_mentai",
            ],
            True,
        ),
        (
            (350, 868, 2000, 1162),
            [
                "item_tas_ruhana",
                "item_novel_bab2",
                "item_hp_lowbat",
                "item_voucher_icloud",
            ],
            False,  # Voucher iCloud & HP Lowbat punya aksen biru/gelap di dalam
        ),
        (
            (350, 1372, 2000, 1632),
            [
                "item_pashmina_baru",
                "item_karcis_parkir",
                "item_payung_lipat",
                "item_kunci_motor",
            ],
            False,
        ),
    ]

    total = 0
    for roi, names, inner_holes in rows:
        sprites = find_components_in_strip(
            img,
            roi=roi,
            expected_count=len(names),
            bg_rgb=bg_rgb,
            tol=22,
            grid_boost=38,
            dilate_x=22,
            dilate_y=18,
            min_area=1200,
            remove_inner_holes=inner_holes,
        )
        assert len(sprites) == len(names), f"Items row {names[0]}: got {len(sprites)} expected {len(names)}"
        for nm, sp in zip(names, sprites):
            sp.save(out_dir / f"{nm}.png")
            total += 1

    print(f"[items] Total saved: {total} sprites -> assets/items/")


def process_tiles():
    img = Image.open(RAW_DIR / "rowmap.webp").convert("RGB")
    out_dir = OUT_DIR / "tiles"
    bg_rgb = (35, 58, 76)

    # ROI eksplisit yang presisi untuk ROW 1 (Global Map) dan ROW 2 (Interior Floors & Walls)
    # serta ekstraksi komponen untuk ROW 3 (Interior Furniture & Props)
    manual_boxes = {
        # ROW 1: Global Map Terrain & Landmarks
        "tile_grass_dirt": ((65, 355, 475, 742), True),
        "tile_cfd_lake": ((515, 355, 925, 742), True),
        "tile_gunung_batu": ((960, 332, 1380, 742), False),
        "tile_rumah_ruhana": ((1395, 328, 1658, 520), False),
        "tile_rumah_azzam": ((1662, 318, 1835, 520), False),
        "tile_sekolah_L": ((1400, 522, 1835, 742), False),
        "tile_warung_jajan": ((1880, 330, 2240, 522), False),
        "tile_gacoan_chatime": ((1858, 528, 2066, 742), False),
        "tile_azrahstore": ((2070, 522, 2270, 742), False),
        # ROW 2: Interior Floors & Walls
        "tile_bedroom_floor_wall": ((65, 935, 588, 1254), False),
        "tile_kitchen_dining": ((625, 935, 1152, 1254), False),
        "tile_school_classroom": ((1188, 935, 1712, 1254), False),
        "tile_laundry_balcony": ((1748, 935, 2272, 1254), False),
    }

    total = 0
    for name, (roi, keep_opaque) in manual_boxes.items():
        crop = img.crop(roi)
        cleaned = remove_blueprint_bg(
            crop,
            bg_rgb=bg_rgb,
            tol=22,
            grid_boost=38,
            remove_inner_holes=False,
            keep_opaque=keep_opaque,
        )
        cleaned = trim_transparent(cleaned, pad=1)
        cleaned.save(out_dir / f"{name}.png")
        total += 1

    # ROW 3: Interior Furniture & Props (dipotong per item)
    prop_boxes = {
        "prop_bed": (78, 1445, 225, 1648),
        "prop_study_desk": (232, 1445, 420, 1648),
        "prop_coding_pc": (475, 1445, 742, 1648),
        "prop_gaming_chair": (742, 1445, 845, 1648),
        "prop_school_desk_1": (905, 1455, 1025, 1648),
        "prop_school_desk_2": (1030, 1455, 1192, 1648),
        "prop_podium": (1192, 1455, 1275, 1648),
        "prop_kitchen_stove": (1325, 1445, 1525, 1648),
        "prop_fridge": (1525, 1440, 1605, 1648),
        "prop_dining_table": (1608, 1445, 1830, 1648),
        "prop_street_lamp": (1865, 1430, 1922, 1648),
        "prop_park_bench": (1922, 1465, 2080, 1648),
        "prop_plant": (2078, 1480, 2145, 1648),
        "prop_portal": (2145, 1440, 2265, 1648),
    }
    for name, roi in prop_boxes.items():
        crop = img.crop(roi)
        cleaned = remove_blueprint_bg(
            crop,
            bg_rgb=bg_rgb,
            tol=22,
            grid_boost=38,
            remove_inner_holes=(name not in ("prop_portal", "prop_coding_pc", "prop_gaming_chair")),
        )
        cleaned = trim_transparent(cleaned, pad=2)
        cleaned.save(out_dir / f"{name}.png")
        total += 1

    print(f"[tiles] Total saved: {total} tiles/props -> assets/tiles/")


def generate_verification_sheet():
    """
    Buat contact sheet verifikasi sementara di assets/_verify_sheet.png
    dengan latar magenta kontras agar mudah memeriksa kualitas potongan & transparansi.
    """
    folders = ["azzam", "ruhana", "npcs", "items", "tiles"]
    items = []
    for sub in folders:
        for p in sorted((OUT_DIR / sub).glob("*.png")):
            items.append((f"{sub}/{p.stem}", Image.open(p).convert("RGBA")))

    cell = 130
    cols = 10
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * cell, rows * cell), (255, 0, 255, 255))

    for idx, (label, im) in enumerate(items):
        r, c = divmod(idx, cols)
        # Checkerboard kecil di belakang setiap sel
        thumb = im.copy()
        thumb.thumbnail((cell - 12, cell - 12), Image.Resampling.NEAREST)
        dx = c * cell + (cell - thumb.width) // 2
        dy = r * cell + (cell - thumb.height) // 2
        sheet.paste(thumb, (dx, dy), thumb)

    verify_path = OUT_DIR / "_verify_sheet.png"
    sheet.save(verify_path)
    print(f"[verify] Contact sheet saved: {verify_path} ({len(items)} total sprites)")


def main():
    ensure_dirs()
    process_character_sheet("azzamkarakter.webp", "azzam", "azzam", bg_rgb=(38, 58, 72))
    process_character_sheet("ruhankarakter.webp", "ruhana", "ruhana", bg_rgb=(36, 56, 70))
    process_npcs()
    process_ambient_npcs()
    process_buildings_and_props()
    process_tiles_terrain_roads()
    process_city_monuments_vehicles()
    process_extra_flora_street()
    process_items()
    process_tiles()
    print("DONE! Semua aset berhasil dipotong ke folder assets/.")


if __name__ == "__main__":
    main()
