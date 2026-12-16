/**
 * terrain_render.js
 * Renderer terpadu (dipakai bersama oleh `js/map.js` dan `js/editor.js`) untuk:
 * 1. Rumput 16-bit cozy (`tile_grass_cozy` + `tile_grass_flowers`).
 * 2. Air organik dengan tepian tanah cokelat + buih air putih + gradasi dangkal
 *    (menggabungkan seluruh `water` & ubin `tile_water_lake` otomatis tanpa garis kotak kaku).
 * 3. Trotoar & pelataran lantai semen bangunan (`tile_sidewalk_cement`, `tile_concrete_grey`,
 *    `tile_asphalt_lot`, `tile_paving_plaza`) yang menyatu mulus dengan jalan raya.
 */

import { Assets } from './assets.js';

const WATER_SCALE = 4; // 1 piksel mask = 4x4 px dunia (pas dengan skala pixel art 16-bit)

export function hash2d(x, y) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function drawWorldTiledRect(ctx, img, x, y, w, h, tileSize = 64) {
  if (!img || w <= 0 || h <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.clip();
  const sx = Math.floor(x / tileSize) * tileSize;
  const sy = Math.floor(y / tileSize) * tileSize;
  for (let py = sy; py < y + h; py += tileSize) {
    for (let px = sx; px < x + w; px += tileSize) {
      ctx.drawImage(img, px, py, tileSize, tileSize);
    }
  }
  ctx.restore();
}

export function getDefaultBuildingBase(b) {
  if (b.base !== undefined) return b.base;
  if (b.sprite === 'gunung_batu') return 'none';
  if (b.sprite === 'kampus_upi') return 'paving';
  return 'cement';
}

export function getBuildingBaseRect(b) {
  const padSide = b.basePad ?? 0;
  const padFront = b.baseFront ?? 32;
  // Snap seluruh 4 sisi alas semen ke grid ubin 32px agar TIDAK ada ubin setengah/terpotong!
  const left = Math.floor((b.x - padSide) / 32) * 32;
  const right = Math.ceil((b.x + b.w + padSide) / 32) * 32;
  const top = Math.floor((b.y + b.h * 0.52) / 32) * 32;
  const bottom = Math.ceil((b.y + b.h + padFront) / 32) * 32;
  return {
    x: left,
    y: top,
    w: Math.max(32, right - left),
    h: Math.max(32, bottom - top),
  };
}

// ============================================================================
// WATER SHORELINE CACHE (Auto-Merge + Tepian Tanah Organik + Buih Putih)
// ============================================================================
export class WaterShorelineCache {
  constructor() {
    this.key = '';
    this.maskW = 0;
    this.maskH = 0;
    this.mask = null;          // Uint8Array (0 = darat, 1 = air)
    this.bankCanvas = null;    // 800x450: tepian tanah cokelat + bayangan rumput + buih putih + rim dangkal
    this.interiorMask = null;  // 800x450: siluet air bersih
    this.bakedCanvas = null;   // 1600x900: hasil akhir tekstur air + tepian organik (1x drawImage per frame!)
  }

  _computeKey(config, includeGroundTiles) {
    const hasTex = Assets.tiles.tile_water_lake ? '1' : '0';
    const wPart = (config.water || [])
      .map((w) => `${Math.round(w.x)},${Math.round(w.y)},${Math.round(w.w)},${Math.round(w.h)},${w.type || ''},${w.shape || ''}`)
      .join('|');
    const gPart = includeGroundTiles
      ? (config.groundTiles || [])
          .filter((gt) => gt.sprite === 'tile_water_lake')
          .map((gt) => `${Math.round(gt.x)},${Math.round(gt.y)},${Math.round(gt.w || 96)},${Math.round(gt.h || 96)}`)
          .join('|')
      : '';
    return `${hasTex}#${config.width}x${config.height}#${wPart}#${gPart}`;
  }

  ensureBuilt(config, includeGroundTiles = true) {
    const nextKey = this._computeKey(config, includeGroundTiles);
    if (nextKey === this.key && this.mask) return;
    this.key = nextKey;

    const mw = Math.ceil(config.width / WATER_SCALE);
    const mh = Math.ceil(config.height / WATER_SCALE);
    this.maskW = mw;
    this.maskH = mh;

    // 1. Gambar siluet seluruh badan air pada offscreen mask (800x450)
    const mCanvas = document.createElement('canvas');
    mCanvas.width = mw;
    mCanvas.height = mh;
    const mCtx = mCanvas.getContext('2d');
    mCtx.fillStyle = '#FFFFFF';

    const waterList = config.water || [];
    for (let i = 0; i < waterList.length; i++) {
      const w = waterList[i];
      const sx = w.x / WATER_SCALE;
      const sy = w.y / WATER_SCALE;
      const sw = w.w / WATER_SCALE;
      const sh = w.h / WATER_SCALE;
      const shape = w.shape || (w.type === 'lake' ? 'organic_lake' : w.type === 'river' ? 'organic_river' : 'rect');
      this._traceWaterShape(mCtx, sx, sy, sw, sh, shape, i * 1.7 + 0.5, mw, mh);
      mCtx.fill();
    }

    if (includeGroundTiles) {
      for (const gt of config.groundTiles || []) {
        if (gt.sprite !== 'tile_water_lake') continue;
        const sx = gt.x / WATER_SCALE;
        const sy = gt.y / WATER_SCALE;
        const sw = (gt.w || 96) / WATER_SCALE;
        const sh = (gt.h || 96) / WATER_SCALE;
        this._traceRoundedRect(mCtx, sx, sy, sw, sh, Math.min(4, sw * 0.2, sh * 0.2));
        mCtx.fill();
      }
    }

    const imgData = mCtx.getImageData(0, 0, mw, mh);
    const px = imgData.data;
    const mask = new Uint8Array(mw * mh);
    for (let idx = 0; idx < mw * mh; idx++) {
      mask[idx] = px[idx * 4 + 3] > 120 ? 1 : 0;
    }
    this.mask = mask;

    // 2. Hitung jarak sederhana ke tepi (dalam radius 3 piksel) untuk membentuk tepian organik 16-bit
    //    - Di luar air (darat dekat air): tanah cokelat hangat + shadow rumput
    //    - Di dalam air (air dekat darat): buih putih kebiruan + rim biru dangkal
    const bankCanvas = document.createElement('canvas');
    bankCanvas.width = mw;
    bankCanvas.height = mh;
    const bCtx = bankCanvas.getContext('2d');
    const bankImg = bCtx.createImageData(mw, mh);
    const bd = bankImg.data;

    const interiorCanvas = document.createElement('canvas');
    interiorCanvas.width = mw;
    interiorCanvas.height = mh;
    const iCtx = interiorCanvas.getContext('2d');
    const intImg = iCtx.createImageData(mw, mh);
    const idata = intImg.data;

    const isWaterAt = (x, y) => {
      if (x < 0 || x >= mw || y < 0 || y >= mh) return 1; // tepi luar peta dianggap terbuka (sungai mengalir keluar)
      return mask[y * mw + x];
    };

    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const idx = y * mw + x;
        const o = idx * 4;
        const n = hash2d(x, y);

        if (mask[idx] === 1) {
          // Tandai piksel air pada interiorMask
          idata[o] = 255;
          idata[o + 1] = 255;
          idata[o + 2] = 255;
          idata[o + 3] = 255;

          // Cek jarak ke daratan (untuk buih air putih + tepi dangkal)
          const land1 =
            !isWaterAt(x - 1, y) || !isWaterAt(x + 1, y) ||
            !isWaterAt(x, y - 1) || !isWaterAt(x, y + 1);
          const land1Diag =
            !isWaterAt(x - 1, y - 1) || !isWaterAt(x + 1, y - 1) ||
            !isWaterAt(x - 1, y + 1) || !isWaterAt(x + 1, y + 1);
          const landAbove = !isWaterAt(x, y - 1) || !isWaterAt(x, y - 2);

          if (land1) {
            // Buih garis pantai lembut (#B8DFEC / #D2EEF7) — persis referensi tepian air
            if (n > 0.14) {
              const bright = n > 0.65;
              bd[o] = bright ? 206 : 168;
              bd[o + 1] = bright ? 235 : 213;
              bd[o + 2] = bright ? 244 : 228;
              bd[o + 3] = 215;
            } else {
              bd[o] = 110; bd[o + 1] = 172; bd[o + 2] = 198; bd[o + 3] = 175;
            }
          } else if (land1Diag || landAbove) {
            // Bayangan air dangkal tepat di bawah tepian tanah (#4583A2)
            bd[o] = 56;
            bd[o + 1] = 122;
            bd[o + 2] = 154;
            bd[o + 3] = landAbove ? 115 : 85;
          } else {
            // Ring dangkal ke-2 yang halus
            const land2 =
              !isWaterAt(x - 2, y) || !isWaterAt(x + 2, y) ||
              !isWaterAt(x, y - 2) || !isWaterAt(x, y + 2);
            if (land2) {
              bd[o] = 68;
              bd[o + 1] = 138;
              bd[o + 2] = 170;
              bd[o + 3] = 65;
            }
          }
        } else {
          // Darat: cek apakah berbatasan langsung dengan air -> gambar tepian tanah cokelat organik!
          const w1Card =
            (x > 0 && mask[idx - 1]) || (x + 1 < mw && mask[idx + 1]) ||
            (y > 0 && mask[idx - mw]) || (y + 1 < mh && mask[idx + mw]);
          const w1Diag =
            (x > 0 && y > 0 && mask[idx - mw - 1]) ||
            (x + 1 < mw && y > 0 && mask[idx - mw + 1]) ||
            (x > 0 && y + 1 < mh && mask[idx + mw - 1]) ||
            (x + 1 < mw && y + 1 < mh && mask[idx + mw + 1]);
          // Tepi atas air (darat di atas air -> y+1/y+2 adalah air) dibuat sedikit lebih tebal (efek 3/4 RPG)
          const waterBelow2 = (y + 2 < mh && mask[idx + mw * 2]);
          const w2Card =
            (x > 1 && mask[idx - 2]) || (x + 2 < mw && mask[idx + 2]) ||
            (y > 1 && mask[idx - mw * 2]) || waterBelow2;
          const w3Near =
            (x > 2 && mask[idx - 3]) || (x + 3 < mw && mask[idx + 3]) ||
            (y > 2 && mask[idx - mw * 3]) || (y + 3 < mh && mask[idx + mw * 3]);

          if (w1Card) {
            // Tepian tanah dalam (lembap/teduh dekat air: #6C5A43 / #79644A)
            const tone = n > 0.5 ? 1 : 0;
            bd[o] = tone ? 121 : 106;
            bd[o + 1] = tone ? 100 : 88;
            bd[o + 2] = tone ? 74 : 66;
            bd[o + 3] = 255;
          } else if (w1Diag || w2Card) {
            // Lereng tanah cokelat hangat (#8E7655 / #836B4C)
            const warm = n > 0.42;
            bd[o] = warm ? 142 : 126;
            bd[o + 1] = warm ? 119 : 104;
            bd[o + 2] = warm ? 86 : 75;
            bd[o + 3] = waterBelow2 || w1Diag ? 245 : 220;
          } else if (w3Near && n > 0.22) {
            // Transisi rumput-ke-tanah lembut (#748549) agar menyatu halus ke rumput cozy
            bd[o] = 114;
            bd[o + 1] = 128;
            bd[o + 2] = 72;
            bd[o + 3] = 145;
          }
        }
      }
    }

    bCtx.putImageData(bankImg, 0, 0);
    iCtx.putImageData(intImg, 0, 0);
    this.bankCanvas = bankCanvas;
    this.interiorMask = interiorCanvas;

    // 3. Bake sekali ke kanvas 1600x900 (skala 2px pixel-art) agar render 60 FPS super ringan
    const bw = mw * 2;
    const bh = mh * 2;
    if (!this.bakedCanvas || this.bakedCanvas.width !== bw || this.bakedCanvas.height !== bh) {
      this.bakedCanvas = document.createElement('canvas');
      this.bakedCanvas.width = bw;
      this.bakedCanvas.height = bh;
    }
    const fCtx = this.bakedCanvas.getContext('2d');
    fCtx.imageSmoothingEnabled = false;
    fCtx.globalCompositeOperation = 'source-over';
    fCtx.clearRect(0, 0, bw, bh);
    fCtx.drawImage(interiorCanvas, 0, 0, bw, bh);

    fCtx.globalCompositeOperation = 'source-atop';
    const waterImg = Assets.tiles.tile_water_lake;
    if (waterImg) {
      const tSize = 48; // 96px dunia / 2
      for (let py = 0; py < bh; py += tSize) {
        for (let px = 0; px < bw; px += tSize) {
          fCtx.drawImage(waterImg, px, py, tSize, tSize);
        }
      }
    } else {
      fCtx.fillStyle = '#5BAEE2';
      fCtx.fillRect(0, 0, bw, bh);
    }

    fCtx.globalCompositeOperation = 'source-over';
    fCtx.drawImage(bankCanvas, 0, 0, bw, bh);
  }

  _traceRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  _traceWaterShape(ctx, x, y, w, h, shape, seed, mw, mh) {
    if (shape === 'rect') {
      this._traceRoundedRect(ctx, x, y, w, h, 2);
      return;
    }

    if (shape === 'ellipse') {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rx = Math.max(2, w / 2);
      const ry = Math.max(2, h / 2);
      const steps = 84;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wob = 1 + 0.045 * Math.sin(3 * a + seed) + 0.025 * Math.cos(5 * a - seed * 1.4);
        const px = cx + Math.cos(a) * rx * wob;
        const py = cy + Math.sin(a) * ry * wob;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      return;
    }

    if (shape === 'organic_lake') {
      // Bentuk danau lengkung natural (sudut sangat membulat + tepi berombak halus seperti Danau Bekasi)
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rx = Math.max(4, w / 2);
      const ry = Math.max(4, h / 2);
      const steps = 96;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        // Superellipse n=2.5 (antara oval dan persegi panjang membulat -> natural untuk danau)
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72);
        const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.72);
        const wob =
          1 +
          0.042 * Math.sin(3 * a + seed) +
          0.028 * Math.cos(5 * a + seed * 0.7) +
          0.015 * Math.sin(8 * a - seed);
        const px = cx + sx * rx * wob;
        const py = cy + sy * ry * wob;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      return;
    }

    // organic_river: sungai mengalir luwes dengan tepi sedikit bergelombang
    const vertical = h >= w;
    if (vertical) {
      const topPad = y <= 2 ? -4 : 0;
      const botPad = y + h >= mh - 2 ? 4 : 0;
      const y0 = y + topPad;
      const y1 = y + h + botPad;
      const segs = Math.max(8, Math.ceil((y1 - y0) / 8));
      const amp = Math.min(3.0, w * 0.14);
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const py = y0 + (y1 - y0) * t;
        const wave = Math.sin(py * 0.055 + seed) * amp + Math.cos(py * 0.13 - seed) * (amp * 0.45);
        const px = x + wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = segs; i >= 0; i--) {
        const t = i / segs;
        const py = y0 + (y1 - y0) * t;
        const wave = Math.sin(py * 0.055 + seed + 0.5) * amp + Math.cos(py * 0.11 + seed) * (amp * 0.45);
        ctx.lineTo(x + w + wave, py);
      }
      ctx.closePath();
    } else {
      const leftPad = x <= 2 ? -4 : 0;
      const rightPad = x + w >= mw - 2 ? 4 : 0;
      const x0 = x + leftPad;
      const x1 = x + w + rightPad;
      const segs = Math.max(8, Math.ceil((x1 - x0) / 8));
      const amp = Math.min(3.0, h * 0.14);
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const px = x0 + (x1 - x0) * t;
        const wave = Math.sin(px * 0.055 + seed) * amp + Math.cos(px * 0.13 - seed) * (amp * 0.45);
        const py = y + wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = segs; i >= 0; i--) {
        const t = i / segs;
        const px = x0 + (x1 - x0) * t;
        const wave = Math.sin(px * 0.055 + seed + 0.5) * amp + Math.cos(px * 0.11 + seed) * (amp * 0.45);
        ctx.lineTo(px, y + h + wave);
      }
      ctx.closePath();
    }
  }

  isPointInWater(wx, wy) {
    if (!this.mask) return false;
    const mx = Math.floor(wx / WATER_SCALE);
    const my = Math.floor(wy / WATER_SCALE);
    if (mx < 0 || mx >= this.maskW || my < 0 || my >= this.maskH) return false;
    return this.mask[my * this.maskW + mx] === 1;
  }

  draw(ctx, config, viewRect, includeGroundTiles = true) {
    this.ensureBuilt(config, includeGroundTiles);
    if (!this.bakedCanvas) return;

    const bakeScale = WATER_SCALE / 2; // 2 world px per baked pixel
    const vx = Math.max(0, Math.floor((viewRect?.x ?? 0) / bakeScale) * bakeScale);
    const vy = Math.max(0, Math.floor((viewRect?.y ?? 0) / bakeScale) * bakeScale);
    const vw = Math.min(config.width - vx, Math.ceil(((viewRect?.w ?? config.width) + 8) / bakeScale) * bakeScale);
    const vh = Math.min(config.height - vy, Math.ceil(((viewRect?.h ?? config.height) + 8) / bakeScale) * bakeScale);
    if (vw <= 0 || vh <= 0) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.bakedCanvas,
      vx / bakeScale, vy / bakeScale, vw / bakeScale, vh / bakeScale,
      vx, vy, vw, vh
    );
    ctx.restore();
  }
}

// ============================================================================
// RENDER LAPISAN TANAH, AIR, SEMEN BANGUNAN, TROTOAR & JALAN (SHARED)
// ============================================================================
function resolveTerrainSprite(name) {
  return (
    Assets.buildings[name] ||
    Assets.props[name] ||
    Assets.roads[name] ||
    Assets.tiles[name] ||
    null
  );
}

export function drawGlobalTerrainLayers(ctx, config, viewRect, waterCache, opts = {}) {
  const show = {
    paths: opts.paths !== false,
    water: opts.water !== false,
    roads: opts.roads !== false,
    bridges: opts.bridges !== false,
    groundTiles: opts.groundTiles !== false,
    buildingBases: opts.buildingBases !== false,
  };

  const vx = viewRect?.x ?? 0;
  const vy = viewRect?.y ?? 0;
  const vw = viewRect?.w ?? config.width;
  const vh = viewRect?.h ?? config.height;

  // 1. Rumput 16-bit Cozy Pixel Art (`tile_grass_cozy` + `tile_grass_flowers`)
  const grassImg = Assets.tiles.tile_grass_cozy;
  const flowerImg = Assets.tiles.tile_grass_flowers;
  const gSize = 96;
  const gStartX = Math.max(0, Math.floor((vx - gSize) / gSize));
  const gStartY = Math.max(0, Math.floor((vy - gSize) / gSize));
  const gEndX = Math.min(Math.ceil(config.width / gSize), Math.ceil((vx + vw + gSize) / gSize));
  const gEndY = Math.min(Math.ceil(config.height / gSize), Math.ceil((vy + vh + gSize) / gSize));

  if (grassImg) {
    for (let ty = gStartY; ty < gEndY; ty++) {
      for (let tx = gStartX; tx < gEndX; tx++) {
        const h = hash2d(tx, ty);
        ctx.drawImage(flowerImg && h > 0.78 ? flowerImg : grassImg, tx * gSize, ty * gSize, gSize, gSize);
      }
    }
  } else {
    ctx.fillStyle = '#8FA85E';
    ctx.fillRect(vx - 4, vy - 4, vw + 8, vh + 8);
  }

  // 2. Jalan setapak tanah / pasir / paving (lapisan sebelum air & semen)
  const pavingImg = Assets.tiles.tile_paving_plaza;
  const dirtImg = Assets.tiles.tile_dirt_path;
  const cementImg = Assets.tiles.tile_sidewalk_cement;
  const concreteImg = Assets.tiles.tile_concrete_grey;
  const asphaltImg = Assets.tiles.tile_asphalt_lot;

  if (show.paths) {
    for (const p of config.paths || []) {
      if (p.x > vx + vw || p.x + p.w < vx || p.y > vy + vh || p.y + p.h < vy) continue;
      if (p.type === 'cement' || p.type === 'concrete' || p.type === 'asphalt') continue; // digambar di pass semen terpadu
      if (p.type === 'paving' && pavingImg) {
        drawWorldTiledRect(ctx, pavingImg, p.x, p.y, p.w, p.h, 80);
      } else if (p.type === 'sand') {
        ctx.fillStyle = '#7A5B3A';
        ctx.fillRect(p.x - 4, p.y - 4, p.w + 8, p.h + 8);
        if (dirtImg) drawWorldTiledRect(ctx, dirtImg, p.x, p.y, p.w, p.h, 80);
        else { ctx.fillStyle = '#EAD7A2'; ctx.fillRect(p.x, p.y, p.w, p.h); }
      } else if (dirtImg) {
        drawWorldTiledRect(ctx, dirtImg, p.x, p.y, p.w, p.h, 80);
      } else {
        ctx.fillStyle = '#C9A66B';
        ctx.fillRect(p.x, p.y, p.w, p.h);
      }
    }
  }

  // 3. Air Organik dengan Tepian Tanah Cokelat + Buih Putih (menggabungkan water + tile_water_lake)
  if (show.water) {
    waterCache.draw(ctx, config, { x: vx, y: vy, w: vw, h: vh }, show.groundTiles);
  }

  // 4. Lapisan Terpadu: Trotoar Jalan + Pelataran Lantai Semen Bangunan + Area Semen/Beton
  //    Menggambar pinggiran luar lebih dulu lalu mengisi ubin `tile_sidewalk_cement` sejajar grid dunia
  //    sehingga pelataran rumah/toko dan trotoar jalan MENYATU SEMPURNA tanpa garis pemisah!
  const cementPads = [];
  const otherPads = [];

  if (show.buildingBases) {
    for (const b of config.buildings || []) {
      const baseType = getDefaultBuildingBase(b);
      if (!baseType || baseType === 'none') continue;
      const rect = getBuildingBaseRect(b);
      if (rect.x > vx + vw || rect.x + rect.w < vx || rect.y > vy + vh || rect.y + rect.h < vy) continue;
      if (baseType === 'cement') cementPads.push(rect);
      else otherPads.push({ ...rect, type: baseType });
    }
  }

  if (show.paths) {
    for (const p of config.paths || []) {
      if (p.x > vx + vw || p.x + p.w < vx || p.y > vy + vh || p.y + p.h < vy) continue;
      if (p.type === 'cement') cementPads.push({ x: p.x, y: p.y, w: p.w, h: p.h });
      else if (p.type === 'concrete' || p.type === 'asphalt') otherPads.push(p);
    }
  }

  const roadSidewalkRects = [];
  if (show.roads) {
    for (const r of config.roads || []) {
      if (r.w >= r.h) roadSidewalkRects.push({ x: r.x, y: r.y - 16, w: r.w, h: r.h + 32 });
      else roadSidewalkRects.push({ x: r.x - 16, y: r.y, w: r.w + 32, h: r.h });
    }
  }

  // 4a. Pinggiran halus tepi luar semen/trotoar (menyatu otomatis bila saling bersentuhan)
  ctx.fillStyle = '#9E8E76';
  for (const rc of roadSidewalkRects) ctx.fillRect(rc.x - 2, rc.y - 2, rc.w + 4, rc.h + 4);
  for (const cp of cementPads) ctx.fillRect(cp.x - 2, cp.y - 2, cp.w + 4, cp.h + 4);

  // 4b. Isi ubin `tile_sidewalk_cement` sejajar grid 64px dunia
  for (const rc of roadSidewalkRects) {
    if (cementImg) drawWorldTiledRect(ctx, cementImg, rc.x, rc.y, rc.w, rc.h, 64);
    else { ctx.fillStyle = '#D2C6AD'; ctx.fillRect(rc.x, rc.y, rc.w, rc.h); }
  }
  for (const cp of cementPads) {
    if (cementImg) drawWorldTiledRect(ctx, cementImg, cp.x, cp.y, cp.w, cp.h, 64);
    else { ctx.fillStyle = '#D2C6AD'; ctx.fillRect(cp.x, cp.y, cp.w, cp.h); }
  }

  // 4c. Alas semen abu-abu, paving plaza bangunan, dan aspal parkir
  for (const op of otherPads) {
    ctx.fillStyle = op.type === 'asphalt' ? '#464C57' : '#8E8B84';
    ctx.fillRect(op.x - 2, op.y - 2, op.w + 4, op.h + 4);
    const img = op.type === 'concrete' ? concreteImg : op.type === 'asphalt' ? asphaltImg : pavingImg;
    if (img) drawWorldTiledRect(ctx, img, op.x, op.y, op.w, op.h, 64);
    else {
      ctx.fillStyle = op.type === 'concrete' ? '#B8B5AF' : op.type === 'asphalt' ? '#5D636F' : '#CCBDA3';
      ctx.fillRect(op.x, op.y, op.w, op.h);
    }
  }

  // 5. Aspal Jalan Kotak + Jembatan Batu + Marka + Zebra Cross
  if (show.roads) {
    // Pinggiran trotoar (kanstin/curb gelap tipis di tepi aspal)
    ctx.fillStyle = '#434954';
    for (const r of config.roads || []) {
      ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    }
    for (const r of config.roads || []) {
      ctx.fillStyle = '#5D6472';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    if (show.bridges) {
      for (const br of config.bridges || []) {
        if (br.sprite) continue;
        const stoneImg = Assets.props.jembatan_batu_h;
        if (stoneImg) {
          ctx.drawImage(stoneImg, br.x, br.y - 24, br.w, br.h + 48);
        } else {
          ctx.fillStyle = '#5D6472';
          ctx.fillRect(br.x, br.y, br.w, br.h);
        }
      }
    }

    ctx.fillStyle = '#ECEFF4';
    for (const r of config.roads || []) {
      if (r.w >= r.h) {
        const midY = r.y + Math.floor(r.h / 2) - 2;
        for (let px = r.x + 16; px < r.x + r.w - 20; px += 44) ctx.fillRect(px, midY, 22, 4);
      } else {
        const midX = r.x + Math.floor(r.w / 2) - 2;
        for (let py = r.y + 16; py < r.y + r.h - 20; py += 44) ctx.fillRect(midX, py, 4, 22);
      }
    }

    // Zebra cross otomatis di persimpangan jalan kotak
    const V = (config.roads || []).filter((r) => r.h > r.w);
    const Hh = (config.roads || []).filter((r) => r.w >= r.h);
    ctx.fillStyle = '#F5F7FA';
    for (const v of V) {
      for (const h of Hh) {
        const cross = v.x < h.x + h.w && v.x + v.w > h.x && h.y < v.y + v.h && h.y + h.h > v.y;
        if (!cross) continue;
        for (let px = v.x + 8; px < v.x + v.w - 12; px += 14) {
          ctx.fillRect(px, h.y - 22, 8, 14);
          ctx.fillRect(px, h.y + h.h + 8, 8, 14);
        }
      }
    }
  }

  // 6. Ubin Jalan Modular, Semen, Jembatan & Terrain dari `groundTiles`
  //    (kecuali `tile_water_lake` karena sudah menyatu mulus ke lapisan air organik di atas!)
  if (show.groundTiles) {
    for (const gt of config.groundTiles || []) {
      if (gt.sprite === 'tile_water_lake') continue;
      const img = resolveTerrainSprite(gt.sprite);
      if (img) ctx.drawImage(img, Math.round(gt.x), Math.round(gt.y), gt.w || 128, gt.h || 128);
    }
  }

  // 7. Bayangan kontak lembut di dasar bangunan agar bangunan terasa menapak di tanah/semen
  if (show.buildingBases) {
    ctx.fillStyle = 'rgba(28, 24, 20, 0.20)';
    for (const b of config.buildings || []) {
      if (b.sprite === 'gunung_batu') continue;
      ctx.fillRect(Math.round(b.x + 4), Math.round(b.y + b.h - 4), Math.round(b.w - 8), 8);
    }
  }

  // 8. Jembatan / dermaga kayu bersprite
  if (show.bridges) {
    for (const br of config.bridges || []) {
      if (!br.sprite) continue;
      const img = resolveTerrainSprite(br.sprite);
      if (img) ctx.drawImage(img, br.x, br.y, br.w, br.h);
    }
  }
}
