/**
 * editor.js
 * Visual Drag-and-Drop Map Editor (3200x1800) untuk "Aku, Kamu, dan Kita".
 * Memuat seluruh sprite PNG asli (jalan modular, terrain cozy, 24 bangunan,
 * 45 props/pohon/pagar/monumen/kendaraan, 10 warga NPC) + blueprint tracing overlay,
 * serta export langsung ke `map.js`.
 */

import {
  Assets,
  preloadAllAssets,
  ALL_BUILDINGS,
  ALL_ROADS,
  TERRAIN_TILES,
  ALL_PROPS,
  AMBIENT_NPCS,
} from './assets.js';
import { MAP_CONFIG, PROP_DEFAULT_SIZES } from './map.js';
import {
  WaterShorelineCache,
  drawGlobalTerrainLayers,
  getDefaultBuildingBase,
} from './terrain_render.js';

const DRAFT_KEY = 'akdk_map_editor_draft_v1';

// ============================================================================
// KATALOG PALET ASET BERKATEGORI
// ============================================================================
const FRIENDLY_NAMES = {
  // Roads
  road_straight_h: 'Jalan Lurus (H)',
  road_straight_v: 'Jalan Lurus (V)',
  road_corner_br: 'Belok Kanan-Bawah',
  road_corner_bl: 'Belok Kiri-Bawah',
  road_corner_tl: 'Belok Kiri-Atas',
  road_corner_tr: 'Belok Kanan-Atas',
  road_t_down: 'Pertigaan T Bawah',
  road_t_left: 'Pertigaan T Kiri',
  road_t_up: 'Pertigaan T Atas',
  road_t_right: 'Pertigaan T Kanan',
  road_crossroad: 'Perempatan (+)',
  road_zebra_h: 'Zebra Cross (H)',
  road_zebra_v: 'Zebra Cross (V)',
  // Terrain
  tile_grass_cozy: 'Rumput Cozy',
  tile_grass_flowers: 'Rumput Bunga',
  tile_dirt_path: 'Tanah Setapak',
  tile_paving_plaza: 'Paving Plaza',
  tile_sidewalk_cement: 'Semen Trotoar',
  tile_concrete_grey: 'Semen Abu-abu',
  tile_asphalt_lot: 'Aspal Parkir',
  tile_water_lake: 'Air Danau (Auto-Tepian)',
  tile_highland_grass: 'Rumput Gunung',
  // Buildings
  rumah_ruhana: 'Rumah Ruhana',
  rumah_azzam: 'Rumah Azzam (2 Lt)',
  sekolah_l: 'Sekolah (Bentuk L)',
  rumah_tetangga: 'Rumah Tetangga',
  azrahstore: 'Kantor Azrahstore',
  gacoan_chatime: 'Gacoan & Chatime',
  warung_jajan: 'Warung Jajan',
  ruko_minimarket: 'Ruko Minimarket',
  kampus_upi: 'Kampus UPI',
  masjid: 'Masjid Al-Ikhlas',
  rumah_ocid: 'Rumah Ocid',
  gunung_batu: 'Gunung Batu',
  jembatan_kayu: 'Jembatan Kayu',
  pohon_taman: 'Pohon Taman',
  rumah_minimalis: 'Rumah Minimalis',
  rumah_klasik: 'Rumah Klasik',
  rumah_tingkat_hijau: 'Rumah Tingkat Hijau',
  rumah_sudut: 'Rumah Sudut',
  pos_ronda: 'Pos Ronda',
  coffee_shop: 'Coffee Shop',
  toko_buku: 'Toko Buku',
  barbershop: 'Barbershop',
  apotek: 'Apotek & Klinik',
  halte_bus: 'Halte Bus',
  // Props
  pohon_rindang: 'Pohon Rindang',
  pohon_pinus: 'Pohon Pinus',
  pohon_bulat_besar: 'Pohon Bulat Besar',
  pohon_cemara: 'Pohon Cemara',
  pohon_palem: 'Pohon Palem',
  pohon_willow: 'Pohon Willow',
  pohon_sakura: 'Pohon Sakura',
  semak_bunga: 'Semak Bunga',
  semak_bulat: 'Semak Bulat',
  semak_pakis: 'Semak Pakis',
  taman_bunga: 'Taman Bunga',
  batu_gunung: 'Batu Gunung',
  bunga_teratai: 'Teratai Danau',
  dinding_tebing: 'Tebing Rumput',
  monumen_tugu: 'Monumen Tugu',
  taman_bermain: 'Taman Bermain',
  gapura_komplek: 'Gapura Komplek',
  tenda_camping: 'Tenda Camping',
  tenda_kembar: 'Tenda Kembar',
  api_unggun_kayu: 'Api Unggun',
  dermaga_perahu: 'Dermaga & Perahu',
  dermaga_kayu: 'Dermaga Kayu',
  perahu_dayung: 'Perahu Dayung',
  papan_info_taman: 'Papan Info Taman',
  tangga_batu: 'Tangga Batu',
  jembatan_batu_h: 'Jembatan Batu (H)',
  jembatan_batu_v: 'Jembatan Batu (V)',
  pagar_kayu_h: 'Pagar Kayu (H)',
  pagar_kayu_v: 'Pagar Kayu (V)',
  pagar_kayu: 'Pagar Kebun',
  pagar_besi_h: 'Pagar Besi Taman',
  lampu_lalu_lintas: 'Lampu Merah',
  lampu_jalan: 'Lampu Jalan',
  lampu_taman: 'Lampu Taman',
  rambu_stop: 'Rambu Stop',
  tiang_petunjuk: 'Tiang Petunjuk',
  mobil_merah: 'Mobil Merah',
  mobil_biru: 'Mobil Biru',
  motor_parkir: 'Motor Parkir',
  parkir_motor_baris: 'Parkir Motor Baris',
  gerobak_es: 'Gerobak Jajan',
  meja_payung_kafe: 'Meja Payung Kafe',
  bangku_sampah: 'Bangku & Sampah',
  hydrant_pot: 'Hydrant & Pot',
  pot_bunga_jalan: 'Pot Bunga Jalan',
};

const BUILDING_DEFAULT_SIZES = {
  rumah_ruhana: { w: 256, h: 192 },
  rumah_azzam: { w: 192, h: 224 },
  sekolah_l: { w: 320, h: 224 },
  kampus_upi: { w: 320, h: 224 },
  gunung_batu: { w: 384, h: 352 },
  masjid: { w: 224, h: 224 },
  gacoan_chatime: { w: 256, h: 160 },
  azrahstore: { w: 160, h: 192 },
  ruko_minimarket: { w: 192, h: 192 },
  rumah_ocid: { w: 192, h: 160 },
  warung_jajan: { w: 128, h: 96 },
  pos_ronda: { w: 96, h: 96 },
  halte_bus: { w: 128, h: 96 },
  coffee_shop: { w: 160, h: 160 },
  toko_buku: { w: 160, h: 160 },
  barbershop: { w: 160, h: 160 },
  apotek: { w: 160, h: 160 },
  rumah_tingkat_hijau: { w: 160, h: 192 },
  rumah_tetangga: { w: 160, h: 160 },
  rumah_minimalis: { w: 160, h: 160 },
  rumah_klasik: { w: 160, h: 160 },
  rumah_sudut: { w: 160, h: 160 },
  jembatan_kayu: { w: 160, h: 96 },
  pohon_taman: { w: 96, h: 96 },
};

const GROUND_OVERRIDE_SPRITES = new Set([
  ...ALL_ROADS,
  ...TERRAIN_TILES,
  'jembatan_batu_h',
  'jembatan_batu_v',
  'jembatan_kayu',
  'tangga_batu',
  'dermaga_kayu',
]);

const DRAG_PAINT_SPRITES = new Set([
  ...ALL_ROADS,
  ...TERRAIN_TILES,
  'pagar_kayu_h',
  'pagar_kayu_v',
  'pagar_kayu',
  'pagar_besi_h',
  'dinding_tebing',
]);

const CATEGORIES = [
  {
    id: 'roads',
    label: '🛣️ Jalan',
    items: ALL_ROADS.map((s) => ({
      sprite: s,
      bucket: 'roads',
      target: 'groundTiles',
      w: 128,
      h: 128,
      src: `assets/roads/${s}.png`,
    })),
  },
  {
    id: 'terrain',
    label: '🌿 Terrain',
    items: TERRAIN_TILES.map((s) => ({
      sprite: s,
      bucket: 'tiles',
      target: 'groundTiles',
      w: 64,
      h: 64,
      src: `assets/tiles/${s}.png`,
    })),
  },
  {
    id: 'buildings',
    label: '🏠 Bangunan',
    items: ALL_BUILDINGS.filter((s) => s !== 'jembatan_kayu' && s !== 'pohon_taman').map((s) => {
      const sz = BUILDING_DEFAULT_SIZES[s] || { w: 160, h: 160 };
      return {
        sprite: s,
        bucket: 'buildings',
        target: 'buildings',
        w: sz.w,
        h: sz.h,
        src: `assets/buildings/${s}.png`,
      };
    }),
  },
  {
    id: 'flora',
    label: '🌳 Pohon',
    items: [
      { sprite: 'pohon_taman', bucket: 'buildings', target: 'props', w: 96, h: 96, src: 'assets/buildings/pohon_taman.png' },
      ...[
        'pohon_rindang', 'pohon_pinus', 'pohon_bulat_besar', 'pohon_cemara', 'pohon_palem',
        'pohon_willow', 'pohon_sakura', 'semak_bunga', 'semak_bulat', 'semak_pakis',
        'taman_bunga', 'batu_gunung', 'bunga_teratai', 'dinding_tebing',
      ].map((s) => {
        const sz = PROP_DEFAULT_SIZES[s] || { w: 72, h: 72 };
        return { sprite: s, bucket: 'props', target: 'props', w: sz.w, h: sz.h, src: `assets/props/${s}.png` };
      }),
    ],
  },
  {
    id: 'parks',
    label: '🏛️ Taman',
    items: [
      'monumen_tugu', 'taman_bermain', 'gapura_komplek', 'tenda_camping', 'tenda_kembar',
      'api_unggun_kayu', 'dermaga_perahu', 'dermaga_kayu', 'perahu_dayung',
      'papan_info_taman', 'tangga_batu',
    ].map((s) => {
      const sz = PROP_DEFAULT_SIZES[s] || { w: 96, h: 96 };
      return {
        sprite: s,
        bucket: 'props',
        target: GROUND_OVERRIDE_SPRITES.has(s) ? 'groundTiles' : 'props',
        w: sz.w,
        h: sz.h,
        src: `assets/props/${s}.png`,
      };
    }),
  },
  {
    id: 'street',
    label: '🚧 Pagar & Jalan',
    items: [
      { sprite: 'jembatan_kayu', bucket: 'buildings', target: 'groundTiles', w: 160, h: 96, src: 'assets/buildings/jembatan_kayu.png' },
      ...[
        'jembatan_batu_h', 'jembatan_batu_v', 'pagar_kayu_h', 'pagar_kayu_v', 'pagar_kayu',
        'pagar_besi_h', 'lampu_lalu_lintas', 'lampu_jalan', 'lampu_taman', 'rambu_stop',
        'tiang_petunjuk', 'mobil_merah', 'mobil_biru', 'motor_parkir', 'parkir_motor_baris',
        'gerobak_es', 'meja_payung_kafe', 'bangku_sampah', 'hydrant_pot', 'pot_bunga_jalan',
      ].map((s) => {
        const sz = PROP_DEFAULT_SIZES[s] || { w: 64, h: 64 };
        return {
          sprite: s,
          bucket: 'props',
          target: GROUND_OVERRIDE_SPRITES.has(s) ? 'groundTiles' : 'props',
          w: sz.w,
          h: sz.h,
          src: `assets/props/${s}.png`,
        };
      }),
    ],
  },
  {
    id: 'npcs',
    label: '🧑 Warga',
    items: AMBIENT_NPCS.map((s) => ({
      sprite: s,
      bucket: 'ambient',
      target: 'ambientNPCs',
      w: 38,
      h: 58,
      src: `assets/npcs/ambient/${s}.png`,
    })),
  },
];

// ============================================================================
// STATE EDITOR
// ============================================================================
function cloneConfig(cfg) {
  const c = JSON.parse(JSON.stringify(cfg));
  c.roads = c.roads || [];
  c.water = c.water || [];
  c.bridges = c.bridges || [];
  c.paths = c.paths || [];
  c.groundTiles = c.groundTiles || [];
  c.buildings = c.buildings || [];
  c.props = c.props || [];
  c.ambientNPCs = c.ambientNPCs || [];
  return c;
}

const state = {
  data: cloneConfig(MAP_CONFIG),
  waterCache: new WaterShorelineCache(),
  undoStack: [],
  tool: 'select', // 'select' | 'stamp' | 'delete'
  activeCat: 'roads',
  activeAsset: CATEGORIES[0].items[0],
  selected: null, // { layer, index }
  snap: 32,
  camX: 0,
  camY: 0,
  zoom: 0.45,
  mouseMapX: 0,
  mouseMapY: 0,
  isPanning: false,
  spaceDown: false,
  panStart: null,
  dragMode: null, // null | 'move' | 'resize' | 'paint'
  dragStart: null,
  lastPaintKey: null,
  paintOrigin: null,
  blueprintImg: null,
  showBlueprint: false,
  bpOpacity: 0.45,
  bpOnTop: true,
  layers: {
    roads: true,
    water: true,
    paths: true,
    groundTiles: true,
    bridges: true,
    buildings: true,
    buildingBases: true,
    props: true,
    ambientNPCs: true,
    colliders: false,
    grid: false,
  },
};

// ============================================================================
// DOM REFS
// ============================================================================
const canvas = document.getElementById('editor-canvas');
const ctx = canvas.getContext('2d');
const viewportEl = document.getElementById('viewport');
const loadingEl = document.getElementById('loading-overlay');
const loadingTextEl = document.getElementById('loading-text');
const toastEl = document.getElementById('toast');
const coordLabel = document.getElementById('coord-label');
const toolLabel = document.getElementById('tool-label');
const zoomLabel = document.getElementById('zoom-label');
const catTabsEl = document.getElementById('cat-tabs');
const paletteGridEl = document.getElementById('palette-grid');
const paletteCountEl = document.getElementById('palette-count');
const searchInput = document.getElementById('asset-search');
const layerListEl = document.getElementById('layer-list');
const inspectorBodyEl = document.getElementById('inspector-body');
const draftStatusEl = document.getElementById('draft-status');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// ============================================================================
// HELPER SPRITE, UKURAN & DRAFT
// ============================================================================
function resolveSprite(name) {
  return (
    Assets.buildings[name] ||
    Assets.props[name] ||
    Assets.roads[name] ||
    Assets.tiles[name] ||
    Assets.ambient[name] ||
    null
  );
}

function getSpriteSrc(name) {
  if (ALL_ROADS.includes(name)) return `assets/roads/${name}.png`;
  if (TERRAIN_TILES.includes(name)) return `assets/tiles/${name}.png`;
  if (ALL_BUILDINGS.includes(name)) return `assets/buildings/${name}.png`;
  if (AMBIENT_NPCS.includes(name)) return `assets/npcs/ambient/${name}.png`;
  return `assets/props/${name}.png`;
}

function getPropSize(p) {
  const def = PROP_DEFAULT_SIZES[p.sprite] || { w: 64, h: 64 };
  return { w: p.w || def.w, h: p.h || def.h };
}

function getItemBounds(layer, item) {
  if (layer === 'ambientNPCs') {
    return { x: item.x - 19, y: item.y - 58, w: 38, h: 58 };
  }
  if (layer === 'props') {
    const sz = getPropSize(item);
    return { x: item.x, y: item.y, w: sz.w, h: sz.h };
  }
  if (layer === 'groundTiles') {
    return { x: item.x, y: item.y, w: item.w || 128, h: item.h || 128 };
  }
  return { x: item.x, y: item.y, w: item.w || 128, h: item.h || 128 };
}

function snapVal(v) {
  if (!state.snap) return Math.round(v);
  return Math.round(v / state.snap) * state.snap;
}

function pushUndo() {
  state.undoStack.push(JSON.stringify(state.data));
  if (state.undoStack.length > 40) state.undoStack.shift();
}

function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state.data));
    draftStatusEl.textContent = 'Tersimpan';
  } catch {
    draftStatusEl.textContent = 'Draft penuh';
  }
}

function loadDraftIfAny() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.width && Array.isArray(parsed.buildings)) {
      state.data = cloneConfig(parsed);
      // Migrasi otomatis ubin jalan lama (120x120) & jembatan batu lama (128x108/108x128) ke modul genap 128x128
      for (const gt of state.data.groundTiles) {
        if (gt.sprite && gt.sprite.startsWith('road_') && gt.w === 120 && gt.h === 120) {
          gt.w = 128;
          gt.h = 128;
        }
        if ((gt.sprite === 'jembatan_batu_h' || gt.sprite === 'jembatan_batu_v') && (gt.w !== 128 || gt.h !== 128)) {
          gt.w = 128;
          gt.h = 128;
        }
      }
      draftStatusEl.textContent = 'Draft dimuat';
    }
  } catch {
    // ignore corrupted storage
  }
}

function screenToMap(sx, sy) {
  return {
    x: sx / state.zoom + state.camX,
    y: sy / state.zoom + state.camY,
  };
}

function mapToScreen(mx, my) {
  return {
    x: (mx - state.camX) * state.zoom,
    y: (my - state.camY) * state.zoom,
  };
}

function fitMapToViewport() {
  const vw = viewportEl.clientWidth || 800;
  const vh = viewportEl.clientHeight || 500;
  const pad = 28;
  const z = Math.min((vw - pad * 2) / state.data.width, (vh - pad * 2) / state.data.height);
  state.zoom = Math.max(0.2, Math.min(1.5, z));
  state.camX = (state.data.width - vw / state.zoom) / 2;
  state.camY = (state.data.height - vh / state.zoom) / 2;
  updateZoomUI();
}

function updateZoomUI() {
  zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;
}

// ============================================================================
// PALET & SIDEBAR UI
// ============================================================================
function renderCategoryTabs() {
  catTabsEl.innerHTML = '';
  for (const cat of CATEGORIES) {
    const btn = document.createElement('button');
    btn.className = `cat-tab${state.activeCat === cat.id ? ' active' : ''}`;
    btn.textContent = `${cat.label} (${cat.items.length})`;
    btn.onclick = () => {
      state.activeCat = cat.id;
      searchInput.value = '';
      renderCategoryTabs();
      renderPaletteGrid();
    };
    catTabsEl.appendChild(btn);
  }
}

function renderPaletteGrid() {
  const q = searchInput.value.trim().toLowerCase();
  let list = [];
  if (q) {
    for (const cat of CATEGORIES) {
      for (const item of cat.items) {
        const label = (FRIENDLY_NAMES[item.sprite] || item.sprite).toLowerCase();
        if (label.includes(q) || item.sprite.toLowerCase().includes(q)) {
          list.push(item);
        }
      }
    }
  } else {
    const cat = CATEGORIES.find((c) => c.id === state.activeCat) || CATEGORIES[0];
    list = cat.items;
  }

  paletteCountEl.textContent = `${list.length} aset`;
  paletteGridEl.innerHTML = '';

  for (const item of list) {
    const card = document.createElement('div');
    const isSel = state.activeAsset && state.activeAsset.sprite === item.sprite;
    card.className = `asset-card${isSel ? ' selected' : ''}`;
    const label = FRIENDLY_NAMES[item.sprite] || item.sprite;
    card.innerHTML = `
      <div class="asset-thumb-wrap"><img src="${item.src}" alt="${label}" loading="lazy" /></div>
      <div class="asset-name">${label}</div>
      <div class="asset-sub">${item.w}×${item.h}</div>
    `;
    card.onclick = () => {
      state.activeAsset = item;
      setTool('stamp');
      renderPaletteGrid();
      showToast(`Siap pasang: ${label} (klik di peta)`);
    };
    paletteGridEl.appendChild(card);
  }
}

const LAYER_DEFS = [
  { key: 'roads', label: 'Jalan Kotak (roads)', countFn: () => state.data.roads.length },
  { key: 'water', label: 'Air / Danau (water)', countFn: () => state.data.water.length },
  { key: 'paths', label: 'Semen / Paving / Tanah', countFn: () => state.data.paths.length },
  { key: 'groundTiles', label: 'Ubin Modular (groundTiles)', countFn: () => state.data.groundTiles.length },
  { key: 'bridges', label: 'Jembatan Bawaan', countFn: () => state.data.bridges.length },
  { key: 'buildings', label: 'Bangunan (buildings)', countFn: () => state.data.buildings.length },
  { key: 'buildingBases', label: 'Alas Semen Bangunan', countFn: null },
  { key: 'props', label: 'Props & Pohon (props)', countFn: () => state.data.props.length },
  { key: 'ambientNPCs', label: 'Warga NPC (ambient)', countFn: () => state.data.ambientNPCs.length },
  { key: 'colliders', label: 'Tampilkan Collider Merah', countFn: null },
  { key: 'grid', label: 'Tampilkan Garis Grid', countFn: null },
];

function renderLayerList() {
  layerListEl.innerHTML = '';
  for (const def of LAYER_DEFS) {
    const row = document.createElement('div');
    row.className = 'layer-row';
    const cnt = def.countFn ? `<span class="layer-count">${def.countFn()}</span>` : '';
    row.innerHTML = `
      <label>
        <input type="checkbox" ${state.layers[def.key] ? 'checked' : ''} />
        <span>${def.label}</span>
      </label>
      ${cnt}
    `;
    row.querySelector('input').onchange = (e) => {
      state.layers[def.key] = e.target.checked;
    };
    layerListEl.appendChild(row);
  }
}

// ============================================================================
// INSPECTOR PANEL
// ============================================================================
function getSelectedItem() {
  if (!state.selected) return null;
  const arr = state.data[state.selected.layer];
  if (!arr || state.selected.index < 0 || state.selected.index >= arr.length) {
    state.selected = null;
    return null;
  }
  return arr[state.selected.index];
}

function renderInspector() {
  const item = getSelectedItem();
  if (!item) {
    inspectorBodyEl.innerHTML = `
      <div class="empty-hint">
        Klik objek di peta untuk menggeser atau mengubah ukurannya.<br /><br />
        Atau klik aset di <b>Palet Kiri</b> lalu klik di peta untuk memasangnya!
      </div>
    `;
    return;
  }

  const { layer } = state.selected;
  const bounds = getItemBounds(layer, item);
  const spriteName = item.sprite || layer;
  const thumbHtml = item.sprite
    ? `<img src="${getSpriteSrc(item.sprite)}" alt="${spriteName}" />`
    : `<div style="width:44px;height:44px;border-radius:4px;background:#3a4562;display:flex;align-items:center;justify-content:center;font-size:18px">${layer === 'water' ? '💧' : layer === 'roads' ? '🛣️' : '🟫'}</div>`;

  let extraFields = '';
  if (layer === 'buildings') {
    const curBase = getDefaultBuildingBase(item);
    const curFront = item.baseFront ?? 32;
    const curPad = item.basePad ?? 0;
    extraFields = `
      <div class="field">
        <label>Alas Lantai (Halaman)</label>
        <select id="inp-base" class="ctrl">
          <option value="cement" ${curBase === 'cement' ? 'selected' : ''}>Semen Trotoar (Nyatu Jalan)</option>
          <option value="concrete" ${curBase === 'concrete' ? 'selected' : ''}>Semen Abu-abu</option>
          <option value="paving" ${curBase === 'paving' ? 'selected' : ''}>Paving Plaza</option>
          <option value="none" ${curBase === 'none' ? 'selected' : ''}>Rumput Polos (Tanpa Alas)</option>
        </select>
      </div>
      <div class="field-grid">
        <div class="field"><label>Depan Semen</label><input id="inp-bfront" class="ctrl" type="number" min="0" max="160" value="${Math.round(curFront)}" /></div>
        <div class="field"><label>Samping Semen</label><input id="inp-bpad" class="ctrl" type="number" min="0" max="80" value="${Math.round(curPad)}" /></div>
      </div>
      <div class="field">
        <label>Label Papan Nama</label>
        <input id="inp-label" class="ctrl" type="text" value="${escapeAttr(item.label || '')}" placeholder="(kosong = tanpa papan)" />
      </div>
      <div class="field-grid">
        <div class="field"><label>Coll X</label><input id="inp-cx" class="ctrl" type="number" value="${Math.round(item.collX ?? item.x)}" /></div>
        <div class="field"><label>Coll Y</label><input id="inp-cy" class="ctrl" type="number" value="${Math.round(item.collY ?? item.y)}" /></div>
        <div class="field"><label>Coll W</label><input id="inp-cw" class="ctrl" type="number" value="${Math.round(item.collW ?? item.w)}" /></div>
        <div class="field"><label>Coll H</label><input id="inp-ch" class="ctrl" type="number" value="${Math.round(item.collH ?? Math.round(item.h * 0.5))}" /></div>
      </div>
      <button id="btn-auto-coll" class="btn sm" style="width:100%;justify-content:center">📐 Auto-Hitung Collider Bawah</button>
    `;
  } else if (layer === 'water') {
    const curShape = item.shape || '';
    extraFields = `
      <div class="field">
        <label>Jenis Air</label>
        <select id="inp-type" class="ctrl">
          <option value="river" ${item.type === 'river' ? 'selected' : ''}>Sungai (river)</option>
          <option value="lake" ${item.type === 'lake' ? 'selected' : ''}>Danau (lake)</option>
        </select>
      </div>
      <div class="field">
        <label>Bentuk Tepian Air</label>
        <select id="inp-shape" class="ctrl">
          <option value="" ${curShape === '' ? 'selected' : ''}>Otomatis Organik</option>
          <option value="ellipse" ${curShape === 'ellipse' ? 'selected' : ''}>Danau Oval / Lengkung</option>
          <option value="organic_lake" ${curShape === 'organic_lake' ? 'selected' : ''}>Danau Lebar Lengkung</option>
          <option value="organic_river" ${curShape === 'organic_river' ? 'selected' : ''}>Sungai Mengalir</option>
          <option value="rect" ${curShape === 'rect' ? 'selected' : ''}>Kotak Rapi</option>
        </select>
      </div>
    `;
  } else if (layer === 'paths') {
    extraFields = `
      <div class="field">
        <label>Jenis Permukaan</label>
        <select id="inp-type" class="ctrl">
          <option value="cement" ${item.type === 'cement' ? 'selected' : ''}>Semen Trotoar (Nyatu Jalan)</option>
          <option value="concrete" ${item.type === 'concrete' ? 'selected' : ''}>Semen Abu-abu</option>
          <option value="asphalt" ${item.type === 'asphalt' ? 'selected' : ''}>Aspal Parkir</option>
          <option value="paving" ${item.type === 'paving' ? 'selected' : ''}>Paving Plaza</option>
          <option value="dirt" ${item.type === 'dirt' ? 'selected' : ''}>Tanah Setapak</option>
          <option value="sand" ${item.type === 'sand' ? 'selected' : ''}>Bak Pasir</option>
        </select>
      </div>
    `;
  } else if (layer === 'ambientNPCs') {
    extraFields = `
      <div class="field">
        <label>Nama Warga</label>
        <input id="inp-label" class="ctrl" type="text" value="${escapeAttr(item.label || '')}" />
      </div>
      <div class="field">
        <label>Bubble Chat (K)</label>
        <input id="inp-chat" class="ctrl" type="text" value="${escapeAttr(item.chat || '')}" />
      </div>
    `;
  }

  const sizeFields = layer === 'ambientNPCs'
    ? ''
    : `
      <div class="field"><label>Lebar (W)</label><input id="inp-w" class="ctrl" type="number" min="16" value="${Math.round(bounds.w)}" /></div>
      <div class="field"><label>Tinggi (H)</label><input id="inp-h" class="ctrl" type="number" min="16" value="${Math.round(bounds.h)}" /></div>
    `;

  inspectorBodyEl.innerHTML = `
    <div class="insp-preview">
      ${thumbHtml}
      <div style="min-width:0">
        <span class="badge">${layer}</span>
        <div style="font-weight:700;margin-top:3px;word-break:break-word">${FRIENDLY_NAMES[spriteName] || spriteName}</div>
        ${item.portal ? `<div style="font-size:10px;color:#3ec98c;margin-top:2px">🚪 Portal → ${item.portal.target}</div>` : ''}
      </div>
    </div>

    <div class="field-grid">
      <div class="field"><label>Posisi X</label><input id="inp-x" class="ctrl" type="number" value="${Math.round(item.x)}" /></div>
      <div class="field"><label>Posisi Y</label><input id="inp-y" class="ctrl" type="number" value="${Math.round(item.y)}" /></div>
      ${sizeFields}
    </div>

    ${extraFields}

    <div class="insp-actions">
      <button id="btn-snap-sel" class="btn sm" style="grid-column:1/-1;justify-content:center" title="Bulatkan posisi & ukuran ke grid 32px genap">🧲 Rapikan ke Grid 32px</button>
      <button id="btn-dup-sel" class="btn sm">📋 Duplikat (D)</button>
      <button id="btn-del-sel" class="btn sm danger">🗑️ Hapus</button>
      <button id="btn-front-sel" class="btn sm">⬆️ Depan</button>
      <button id="btn-back-sel" class="btn sm">⬇️ Belakang</button>
    </div>
  `;

  const bindNum = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.onchange = () => {
      const val = parseInt(el.value, 10);
      if (!Number.isFinite(val)) return;
      pushUndo();
      fn(val);
      saveDraft();
      renderInspector();
    };
  };

  bindNum('inp-x', (v) => {
    const dx = v - item.x;
    item.x = v;
    if (layer === 'buildings' && typeof item.collX === 'number') item.collX += dx;
  });
  bindNum('inp-y', (v) => {
    const dy = v - item.y;
    item.y = v;
    if (layer === 'buildings' && typeof item.collY === 'number') item.collY += dy;
  });
  bindNum('inp-w', (v) => {
    const nw = Math.max(16, v);
    if (layer === 'buildings') {
      const ratio = nw / (item.w || nw);
      item.w = nw;
      item.collW = Math.round((item.collW || nw) * ratio);
    } else {
      item.w = nw;
    }
  });
  bindNum('inp-h', (v) => {
    const nh = Math.max(16, v);
    if (layer === 'buildings') {
      const ratio = nh / (item.h || nh);
      item.h = nh;
      item.collH = Math.round((item.collH || nh * 0.5) * ratio);
    } else {
      item.h = nh;
    }
  });

  if (layer === 'buildings') {
    bindNum('inp-bfront', (v) => { item.baseFront = Math.max(0, v); });
    bindNum('inp-bpad', (v) => { item.basePad = Math.max(0, v); });
    bindNum('inp-cx', (v) => { item.collX = v; });
    bindNum('inp-cy', (v) => { item.collY = v; });
    bindNum('inp-cw', (v) => { item.collW = Math.max(8, v); });
    bindNum('inp-ch', (v) => { item.collH = Math.max(8, v); });
    document.getElementById('inp-base').onchange = (e) => {
      pushUndo();
      item.base = e.target.value;
      saveDraft();
    };
    document.getElementById('inp-label').onchange = (e) => {
      pushUndo();
      const val = e.target.value.trim();
      if (val) item.label = val;
      else delete item.label;
      saveDraft();
    };
    document.getElementById('btn-auto-coll').onclick = () => {
      pushUndo();
      item.collX = Math.round(item.x + 6);
      item.collY = Math.round(item.y + item.h * 0.45);
      item.collW = Math.max(16, Math.round(item.w - 12));
      item.collH = Math.max(16, Math.round(item.h * 0.48));
      saveDraft();
      renderInspector();
      showToast('Collider bangunan dihitung otomatis!');
    };
  }

  if (layer === 'water' || layer === 'paths') {
    document.getElementById('inp-type').onchange = (e) => {
      pushUndo();
      item.type = e.target.value;
      saveDraft();
    };
    const shapeEl = document.getElementById('inp-shape');
    if (shapeEl) {
      shapeEl.onchange = (e) => {
        pushUndo();
        if (e.target.value) item.shape = e.target.value;
        else delete item.shape;
        saveDraft();
      };
    }
  }

  if (layer === 'ambientNPCs') {
    document.getElementById('inp-label').onchange = (e) => {
      pushUndo();
      item.label = e.target.value;
      saveDraft();
    };
    document.getElementById('inp-chat').onchange = (e) => {
      pushUndo();
      item.chat = e.target.value;
      saveDraft();
    };
  }

  document.getElementById('btn-snap-sel').onclick = snapSelectedToGrid;
  document.getElementById('btn-dup-sel').onclick = duplicateSelected;
  document.getElementById('btn-del-sel').onclick = deleteSelected;
  document.getElementById('btn-front-sel').onclick = () => reorderSelected(1);
  document.getElementById('btn-back-sel').onclick = () => reorderSelected(-1);
}

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// ============================================================================
// AKSI EDITING (STAMP, SELECT, DUPLICATE, DELETE, REORDER, UNDO)
// ============================================================================
function setTool(t) {
  state.tool = t;
  document.getElementById('tool-select').classList.toggle('active', t === 'select');
  document.getElementById('tool-stamp').classList.toggle('active', t === 'stamp');
  document.getElementById('tool-delete').classList.toggle('active', t === 'delete');
  toolLabel.textContent = t === 'select' ? 'Pilih / Geser' : t === 'stamp' ? 'Pasang Aset' : 'Hapus Objek';
  canvas.style.cursor = t === 'stamp' ? 'crosshair' : t === 'delete' ? 'not-allowed' : 'default';
}

function hitTest(mx, my) {
  const order = ['ambientNPCs', 'props', 'buildings', 'bridges', 'groundTiles', 'roads', 'paths', 'water'];
  for (const layer of order) {
    if (!state.layers[layer]) continue;
    const arr = state.data[layer];
    for (let i = arr.length - 1; i >= 0; i--) {
      const b = getItemBounds(layer, arr[i]);
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        return { layer, index: i };
      }
    }
  }
  return null;
}

function isOnResizeHandle(sx, sy) {
  const item = getSelectedItem();
  if (!item || state.selected.layer === 'ambientNPCs') return false;
  const b = getItemBounds(state.selected.layer, item);
  const br = mapToScreen(b.x + b.w, b.y + b.h);
  return Math.abs(sx - br.x) <= 9 && Math.abs(sy - br.y) <= 9;
}

function computeStampPos(asset, mx, my, isPaintMove = false) {
  if (asset.target === 'ambientNPCs') {
    return { x: snapVal(mx), y: snapVal(my) };
  }
  if (isPaintMove && state.paintOrigin) {
    // Saat seret-pasang (drag paint), loncat pas sebesar ukuran ubin (mis. 128px jalan, 64px terrain, 96px pagar)
    const ox = state.paintOrigin.x;
    const oy = state.paintOrigin.y;
    const stepX = Math.max(32, asset.w);
    const stepY = Math.max(32, asset.h);
    return {
      x: ox + Math.round((mx - asset.w / 2 - ox) / stepX) * stepX,
      y: oy + Math.round((my - asset.h / 2 - oy) / stepY) * stepY,
    };
  }
  if (asset.target === 'groundTiles') {
    const step = state.snap >= 32 ? state.snap : 32;
    return {
      x: Math.floor(mx / step) * step,
      y: Math.floor(my / step) * step,
    };
  }
  return {
    x: snapVal(mx - asset.w / 2),
    y: snapVal(my - asset.h / 2),
  };
}

function snapSelectedToGrid() {
  const item = getSelectedItem();
  if (!item) return;
  const { layer } = state.selected;
  pushUndo();
  const grid = 32;
  const nx = Math.round(item.x / grid) * grid;
  const ny = Math.round(item.y / grid) * grid;
  const dx = nx - item.x;
  const dy = ny - item.y;
  item.x = nx;
  item.y = ny;
  if (layer === 'groundTiles' && item.sprite && (item.sprite.startsWith('road_') || item.sprite === 'jembatan_batu_h' || item.sprite === 'jembatan_batu_v')) {
    item.w = 128;
    item.h = 128;
  } else if (layer !== 'ambientNPCs') {
    const b = getItemBounds(layer, item);
    item.w = Math.max(grid, Math.round(b.w / grid) * grid);
    item.h = Math.max(grid, Math.round(b.h / grid) * grid);
  }
  if (layer === 'buildings') {
    if (typeof item.collX === 'number') item.collX += dx;
    if (typeof item.collY === 'number') item.collY += dy;
  }
  saveDraft();
  renderInspector();
  showToast('Objek dirapikan ke grid genap 32px!');
}

function stampAssetAt(mx, my, isPaintMove = false) {
  const asset = state.activeAsset;
  if (!asset) return;

  const pos = computeStampPos(asset, mx, my, isPaintMove);
  const x = pos.x;
  const y = pos.y;
  if (!isPaintMove) state.paintOrigin = { x, y };

  const paintKey = `${asset.sprite}:${x}:${y}`;
  if (isPaintMove && state.lastPaintKey === paintKey) return;
  state.lastPaintKey = paintKey;

  if (!isPaintMove) pushUndo();

  if (asset.target === 'groundTiles') {
    // Ganti ubin bila menimpa koordinat yang sama agar tidak menumpuk ganda
    const existing = state.data.groundTiles.findIndex(
      (g) => Math.abs(g.x - x) < 8 && Math.abs(g.y - y) < 8 && (g.w || 128) === asset.w && (g.h || 128) === asset.h
    );
    const tileObj = { sprite: asset.sprite, x, y, w: asset.w, h: asset.h };
    if (existing >= 0) {
      state.data.groundTiles[existing] = tileObj;
      state.selected = { layer: 'groundTiles', index: existing };
    } else {
      state.data.groundTiles.push(tileObj);
      state.selected = { layer: 'groundTiles', index: state.data.groundTiles.length - 1 };
    }
  } else if (asset.target === 'buildings') {
    const uid = `${asset.sprite}_${Date.now().toString(36).slice(-4)}`;
    const obj = {
      id: uid,
      sprite: asset.sprite,
      x,
      y,
      w: asset.w,
      h: asset.h,
      collX: Math.round(x + 6),
      collY: Math.round(y + asset.h * 0.45),
      collW: Math.max(16, asset.w - 12),
      collH: Math.max(16, Math.round(asset.h * 0.48)),
    };
    state.data.buildings.push(obj);
    state.selected = { layer: 'buildings', index: state.data.buildings.length - 1 };
  } else if (asset.target === 'ambientNPCs') {
    const uid = `npc_${Date.now().toString(36).slice(-4)}`;
    const obj = {
      id: uid,
      sprite: asset.sprite,
      x: snapVal(mx),
      y: snapVal(my),
      dir: 'down',
      label: 'Warga Kota',
      chat: 'Halo! Cuaca hari ini cerah banget ya.',
    };
    state.data.ambientNPCs.push(obj);
    state.selected = { layer: 'ambientNPCs', index: state.data.ambientNPCs.length - 1 };
  } else {
    const obj = { sprite: asset.sprite, x, y };
    const def = PROP_DEFAULT_SIZES[asset.sprite];
    if (!def || def.w !== asset.w || def.h !== asset.h) {
      obj.w = asset.w;
      obj.h = asset.h;
    }
    state.data.props.push(obj);
    state.selected = { layer: 'props', index: state.data.props.length - 1 };
  }

  saveDraft();
  renderLayerList();
  renderInspector();
}

function duplicateSelected() {
  const item = getSelectedItem();
  if (!item) return;
  pushUndo();
  const { layer } = state.selected;
  const copy = JSON.parse(JSON.stringify(item));
  const step = state.snap || 24;
  copy.x += step;
  copy.y += step;
  if (layer === 'buildings') {
    copy.id = `${copy.sprite}_${Date.now().toString(36).slice(-4)}`;
    if (typeof copy.collX === 'number') copy.collX += step;
    if (typeof copy.collY === 'number') copy.collY += step;
    delete copy.portal; // portal unik tidak diduplikasi sembarangan
  } else if (layer === 'ambientNPCs') {
    copy.id = `npc_${Date.now().toString(36).slice(-4)}`;
  }
  state.data[layer].push(copy);
  state.selected = { layer, index: state.data[layer].length - 1 };
  saveDraft();
  renderLayerList();
  renderInspector();
  showToast('Objek diduplikasi!');
}

function deleteSelected() {
  const item = getSelectedItem();
  if (!item) return;
  pushUndo();
  const { layer, index } = state.selected;
  state.data[layer].splice(index, 1);
  state.selected = null;
  saveDraft();
  renderLayerList();
  renderInspector();
  showToast('Objek dihapus');
}

function reorderSelected(dir) {
  const item = getSelectedItem();
  if (!item) return;
  const { layer, index } = state.selected;
  const arr = state.data[layer];
  const next = dir > 0 ? arr.length - 1 : 0;
  if (next === index) return;
  pushUndo();
  arr.splice(index, 1);
  arr.splice(next, 0, item);
  state.selected = { layer, index: next };
  saveDraft();
  renderInspector();
}

function undo() {
  if (!state.undoStack.length) {
    showToast('Tidak ada riwayat Undo');
    return;
  }
  const prev = state.undoStack.pop();
  state.data = cloneConfig(JSON.parse(prev));
  state.selected = null;
  saveDraft();
  renderLayerList();
  renderInspector();
  showToast('Undo berhasil');
}

function addRectShape(layer, subType = null) {
  const vw = viewportEl.clientWidth || 800;
  const vh = viewportEl.clientHeight || 500;
  const center = screenToMap(vw / 2, vh / 2);
  pushUndo();
  const w = layer === 'roads' ? 256 : layer === 'water' ? 256 : 192;
  const h = layer === 'roads' ? 128 : layer === 'water' ? 192 : 128;
  const x = snapVal(center.x - w / 2);
  const y = snapVal(center.y - h / 2);
  const obj = { x, y, w, h };
  if (layer === 'water') {
    obj.type = 'lake';
    obj.shape = subType || 'ellipse';
  }
  if (layer === 'paths') obj.type = subType || 'paving';
  state.data[layer].push(obj);
  state.layers[layer] = true;
  state.selected = { layer, index: state.data[layer].length - 1 };
  setTool('select');
  saveDraft();
  renderLayerList();
  renderInspector();
  showToast(`Area ${subType || layer} ditambahkan — geser/resize atau tumpang-tindihkan untuk menyatukannya!`);
}

// ============================================================================
// EXPORT MAP_CONFIG & DOWNLOAD map.js
// ============================================================================
function fmtInline(obj) {
  const parts = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (typeof v === 'string') parts.push(`${k}: ${JSON.stringify(v)}`);
    else if (typeof v === 'number') parts.push(`${k}: ${Math.round(v)}`);
    else parts.push(`${k}: ${JSON.stringify(v)}`);
  }
  return `{ ${parts.join(', ')} }`;
}

function serializeMapConfig(d) {
  const lines = [];
  lines.push('export const MAP_CONFIG = {');
  lines.push(`  width: ${d.width},`);
  lines.push(`  height: ${d.height},`);
  lines.push(`  tileSize: ${d.tileSize || 32},`);
  lines.push('');

  lines.push('  // 1. JALAN ASPAL KOTAK');
  lines.push('  roads: [');
  for (const r of d.roads) lines.push(`    ${fmtInline(r)},`);
  lines.push('  ],');
  lines.push('');

  lines.push('  // 2. SUNGAI & DANAU');
  lines.push('  water: [');
  for (const w of d.water) lines.push(`    ${fmtInline(w)},`);
  lines.push('  ],');
  lines.push('  bridges: [');
  for (const br of d.bridges) lines.push(`    ${fmtInline(br)},`);
  lines.push('  ],');
  lines.push('');

  lines.push('  // 2b. JALAN SETAPAK & AREA TANAH / PAVING');
  lines.push('  paths: [');
  for (const p of d.paths) lines.push(`    ${fmtInline(p)},`);
  lines.push('  ],');
  lines.push('');

  lines.push('  // 3. BANGUNAN');
  lines.push('  buildings: [');
  for (const b of d.buildings) {
    lines.push('    {');
    lines.push(`      id: ${JSON.stringify(b.id)},`);
    lines.push(`      sprite: ${JSON.stringify(b.sprite)},`);
    lines.push(`      x: ${Math.round(b.x)}, y: ${Math.round(b.y)}, w: ${Math.round(b.w)}, h: ${Math.round(b.h)},`);
    lines.push(`      collX: ${Math.round(b.collX ?? b.x)}, collY: ${Math.round(b.collY ?? b.y)}, collW: ${Math.round(b.collW ?? b.w)}, collH: ${Math.round(b.collH ?? Math.round(b.h * 0.5))},`);
    if (b.portal) {
      lines.push(`      portal: ${fmtInline(b.portal)},`);
    }
    if (b.base !== undefined) {
      lines.push(`      base: ${JSON.stringify(b.base)},`);
    }
    if (typeof b.baseFront === 'number') {
      lines.push(`      baseFront: ${Math.round(b.baseFront)},`);
    }
    if (typeof b.basePad === 'number') {
      lines.push(`      basePad: ${Math.round(b.basePad)},`);
    }
    if (b.label) {
      lines.push(`      label: ${JSON.stringify(b.label)},`);
    }
    lines.push('    },');
  }
  lines.push('  ],');
  lines.push('');

  lines.push('  // 4. UBIN JALAN MODULAR, TERRAIN & JEMBATAN (Lapisan Bawah)');
  lines.push('  groundTiles: [');
  for (const gt of d.groundTiles) lines.push(`    ${fmtInline(gt)},`);
  lines.push('  ],');
  lines.push('');

  lines.push('  // 5. PROPS (Pohon, Pagar, Monumen, Taman, Kendaraan, Lampu)');
  lines.push('  props: [');
  for (const p of d.props) lines.push(`    ${fmtInline(p)},`);
  lines.push('  ],');
  lines.push('');

  lines.push('  // 6. AMBIENT NPC (IDLE ONLY)');
  lines.push('  ambientNPCs: [');
  for (const a of d.ambientNPCs) lines.push(`    ${fmtInline(a)},`);
  lines.push('  ],');
  lines.push('};');
  return lines.join('\n');
}

async function copyConfigToClipboard() {
  const code = serializeMapConfig(state.data);
  try {
    await navigator.clipboard.writeText(code);
    showToast('MAP_CONFIG berhasil disalin ke clipboard!');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = code;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('MAP_CONFIG disalin ke clipboard!');
  }
}

async function downloadFullMapJs() {
  try {
    const res = await fetch(`js/map.js?t=${Date.now()}`);
    if (!res.ok) throw new Error('Gagal membaca template js/map.js');
    const orig = await res.text();
    const newBlock = serializeMapConfig(state.data);
    const pattern = /export const MAP_CONFIG = \{[\s\S]*?\n\};/;
    if (!pattern.test(orig)) throw new Error('Blok MAP_CONFIG tidak ditemukan di js/map.js');

    const updated = orig.replace(pattern, newBlock);
    const blob = new Blob([updated], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'map.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('map.js berhasil di-download! Timpa js/map.js lalu refresh game.');
  } catch (err) {
    console.error(err);
    showToast(`Gagal export: ${err.message}`);
  }
}

// ============================================================================
// RENDER CANVAS (WYSIWYG SAMA PERSIS DENGAN GAME)
// ============================================================================
function drawWorld() {
  const vw = viewportEl.clientWidth;
  const vh = viewportEl.clientHeight;
  if (canvas.width !== vw || canvas.height !== vh) {
    canvas.width = vw;
    canvas.height = vh;
  }

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0d1018';
  ctx.fillRect(0, 0, vw, vh);

  ctx.save();
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-state.camX, -state.camY);

  const W = state.data.width;
  const H = state.data.height;

  // Clip seluruh dunia 3200x1800
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  // 1-6. Terrain terpadu (rumput cozy, air organik bertepian tanah+buih, semen bangunan menyatu trotoar, jalan, groundTiles, jembatan)
  drawGlobalTerrainLayers(
    ctx,
    state.data,
    { x: 0, y: 0, w: W, h: H },
    state.waterCache,
    {
      paths: state.layers.paths,
      water: state.layers.water,
      roads: state.layers.roads,
      bridges: state.layers.bridges,
      groundTiles: state.layers.groundTiles,
      buildingBases: state.layers.buildingBases && state.layers.buildings,
    }
  );

  // Blueprint di bawah bangunan/props (jika mode 'Di Bawah')
  if (state.showBlueprint && !state.bpOnTop && state.blueprintImg) {
    ctx.save();
    ctx.globalAlpha = state.bpOpacity;
    ctx.drawImage(state.blueprintImg, 0, 0, W, H);
    ctx.restore();
  }

  // 7. Y-sorted Buildings, Props, Ambient NPCs
  const renderables = [];
  if (state.layers.buildings) {
    for (const b of state.data.buildings) {
      renderables.push({
        sortY: b.y + b.h,
        draw: () => {
          const img = resolveSprite(b.sprite);
          if (img) ctx.drawImage(img, Math.round(b.x), Math.round(b.y), b.w, b.h);
          if (b.label) {
            ctx.font = '13px VT323, monospace';
            ctx.textAlign = 'center';
            const tw = ctx.measureText(b.label).width + 10;
            ctx.fillStyle = 'rgba(20, 18, 31, 0.78)';
            ctx.fillRect(Math.round(b.x + b.w / 2 - tw / 2), b.y - 16, tw, 14);
            ctx.fillStyle = '#F5E6C8';
            ctx.fillText(b.label, b.x + b.w / 2, b.y - 5);
          }
          if (state.layers.colliders) {
            ctx.fillStyle = 'rgba(233, 91, 106, 0.28)';
            ctx.strokeStyle = '#ff6b7b';
            ctx.lineWidth = 2;
            ctx.fillRect(b.collX, b.collY, b.collW, b.collH);
            ctx.strokeRect(b.collX, b.collY, b.collW, b.collH);
          }
        },
      });
    }
  }
  if (state.layers.props) {
    for (const p of state.data.props) {
      const sz = getPropSize(p);
      renderables.push({
        sortY: p.y + sz.h,
        draw: () => {
          const img = resolveSprite(p.sprite);
          if (img) ctx.drawImage(img, Math.round(p.x), Math.round(p.y), sz.w, sz.h);
        },
      });
    }
  }
  if (state.layers.ambientNPCs) {
    for (const a of state.data.ambientNPCs) {
      renderables.push({
        sortY: a.y,
        draw: () => {
          const img = Assets.ambient[a.sprite];
          if (img) {
            const nw = Math.round(img.width * 0.155);
            const nh = Math.round(img.height * 0.155);
            ctx.drawImage(img, Math.round(a.x - nw / 2), Math.round(a.y - nh), nw, nh);
          }
        },
      });
    }
  }

  renderables.sort((a, b) => a.sortY - b.sortY);
  for (const r of renderables) r.draw();

  // Blueprint di atas objek (transparan panduan jiplak)
  if (state.showBlueprint && state.bpOnTop && state.blueprintImg) {
    ctx.save();
    ctx.globalAlpha = state.bpOpacity;
    ctx.drawImage(state.blueprintImg, 0, 0, W, H);
    ctx.restore();
  }

  // Optional Grid
  if (state.layers.grid) {
    const step = Math.max(32, state.snap || 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1 / state.zoom;
    ctx.beginPath();
    for (let x = 0; x <= W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y <= H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  }

  ctx.restore(); // end map clip

  // Map Border
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3 / state.zoom;
  ctx.strokeRect(0, 0, W, H);

  // Ghost Preview in Stamp Mode
  if (state.tool === 'stamp' && state.activeAsset && !state.isPanning) {
    const a = state.activeAsset;
    const pos = computeStampPos(a, state.mouseMapX, state.mouseMapY, state.dragMode === 'paint');
    const gx = a.target === 'ambientNPCs' ? pos.x - a.w / 2 : pos.x;
    const gy = a.target === 'ambientNPCs' ? pos.y - a.h : pos.y;
    const img = resolveSprite(a.sprite);
    ctx.save();
    ctx.globalAlpha = 0.7;
    if (img) ctx.drawImage(img, gx, gy, a.w, a.h);
    ctx.strokeStyle = '#3ec98c';
    ctx.lineWidth = 2 / state.zoom;
    ctx.setLineDash([6 / state.zoom, 4 / state.zoom]);
    ctx.strokeRect(gx, gy, a.w, a.h);
    ctx.restore();
  }

  // Selection Box + Resize Handle
  const selItem = getSelectedItem();
  if (selItem && state.layers[state.selected.layer]) {
    const b = getItemBounds(state.selected.layer, selItem);
    ctx.save();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2.5 / state.zoom;
    ctx.setLineDash([7 / state.zoom, 4 / state.zoom]);
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.setLineDash([]);

    if (state.selected.layer !== 'ambientNPCs') {
      const hs = 11 / state.zoom;
      ctx.fillStyle = '#f2c14e';
      ctx.strokeStyle = '#141722';
      ctx.lineWidth = 1.5 / state.zoom;
      ctx.fillRect(b.x + b.w - hs / 2, b.y + b.h - hs / 2, hs, hs);
      ctx.strokeRect(b.x + b.w - hs / 2, b.y + b.h - hs / 2, hs, hs);
    }
    ctx.restore();
  }

  ctx.restore();
}

function loop() {
  drawWorld();
  requestAnimationFrame(loop);
}

// ============================================================================
// INTERAKSI MOUSE & KEYBOARD CANVAS
// ============================================================================
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  const m = screenToMap(sx, sy);

  // Panning: Middle click, Right click, or Space + Left click
  if (e.button === 1 || e.button === 2 || (e.button === 0 && state.spaceDown)) {
    state.isPanning = true;
    state.panStart = { sx, sy, camX: state.camX, camY: state.camY };
    canvas.style.cursor = 'grabbing';
    return;
  }

  if (e.button !== 0) return;

  if (state.tool === 'delete') {
    const hit = hitTest(m.x, m.y);
    if (hit) {
      state.selected = hit;
      deleteSelected();
    }
    return;
  }

  if (state.tool === 'stamp') {
    state.lastPaintKey = null;
    stampAssetAt(m.x, m.y, false);
    if (state.activeAsset && DRAG_PAINT_SPRITES.has(state.activeAsset.sprite)) {
      state.dragMode = 'paint';
    }
    return;
  }

  // Select tool
  if (isOnResizeHandle(sx, sy)) {
    const item = getSelectedItem();
    const b = getItemBounds(state.selected.layer, item);
    pushUndo();
    state.dragMode = 'resize';
    state.dragStart = {
      mx: m.x,
      my: m.y,
      origW: b.w,
      origH: b.h,
      origCollW: item.collW,
      origCollH: item.collH,
    };
    return;
  }

  const hit = hitTest(m.x, m.y);
  state.selected = hit;
  renderInspector();

  if (hit) {
    const item = getSelectedItem();
    pushUndo();
    state.dragMode = 'move';
    state.dragStart = {
      mx: m.x,
      my: m.y,
      origX: item.x,
      origY: item.y,
      origCollX: item.collX,
      origCollY: item.collY,
    };
  }
});

window.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  const m = screenToMap(sx, sy);
  state.mouseMapX = m.x;
  state.mouseMapY = m.y;
  coordLabel.textContent = `${Math.round(m.x)}, ${Math.round(m.y)}`;

  if (state.isPanning && state.panStart) {
    state.camX = state.panStart.camX - (sx - state.panStart.sx) / state.zoom;
    state.camY = state.panStart.camY - (sy - state.panStart.sy) / state.zoom;
    return;
  }

  if (state.dragMode === 'paint') {
    stampAssetAt(m.x, m.y, true);
    return;
  }

  if (state.dragMode === 'move' && state.dragStart) {
    const item = getSelectedItem();
    if (!item) return;
    const nx = snapVal(state.dragStart.origX + (m.x - state.dragStart.mx));
    const ny = snapVal(state.dragStart.origY + (m.y - state.dragStart.my));
    const dx = nx - state.dragStart.origX;
    const dy = ny - state.dragStart.origY;
    item.x = nx;
    item.y = ny;
    if (state.selected.layer === 'buildings' && typeof state.dragStart.origCollX === 'number') {
      item.collX = state.dragStart.origCollX + dx;
      item.collY = state.dragStart.origCollY + dy;
    }
    return;
  }

  if (state.dragMode === 'resize' && state.dragStart) {
    const item = getSelectedItem();
    if (!item) return;
    const nw = Math.max(16, snapVal(state.dragStart.origW + (m.x - state.dragStart.mx)));
    const nh = Math.max(16, snapVal(state.dragStart.origH + (m.y - state.dragStart.my)));
    item.w = nw;
    item.h = nh;
    if (state.selected.layer === 'buildings') {
      if (typeof state.dragStart.origCollW === 'number') {
        item.collW = Math.max(16, Math.round(state.dragStart.origCollW * (nw / state.dragStart.origW)));
      }
      if (typeof state.dragStart.origCollH === 'number') {
        item.collH = Math.max(16, Math.round(state.dragStart.origCollH * (nh / state.dragStart.origH)));
      }
    }
    return;
  }

  // Hover cursor feedback
  if (state.tool === 'select' && !state.spaceDown) {
    if (isOnResizeHandle(sx, sy)) canvas.style.cursor = 'nwse-resize';
    else canvas.style.cursor = 'default';
  }
});

window.addEventListener('mouseup', () => {
  if (state.isPanning) {
    state.isPanning = false;
    state.panStart = null;
    setTool(state.tool);
  }
  if (state.dragMode) {
    const finished = state.dragMode;
    state.dragMode = null;
    state.dragStart = null;
    state.lastPaintKey = null;
    state.paintOrigin = null;
    if (finished === 'move' || finished === 'resize') {
      saveDraft();
      renderInspector();
    }
  }
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  const before = screenToMap(sx, sy);

  const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
  state.zoom = Math.max(0.2, Math.min(2.2, state.zoom * factor));
  state.camX = before.x - sx / state.zoom;
  state.camY = before.y - sy / state.zoom;
  updateZoomUI();
}, { passive: false });

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.code === 'Space' && !typing) {
    e.preventDefault();
    state.spaceDown = true;
    canvas.style.cursor = 'grab';
    return;
  }
  if (typing) return;

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    undo();
    return;
  }

  const k = e.key.toLowerCase();
  if (k === 'v') setTool('select');
  else if (k === 'b') setTool('stamp');
  else if (k === 'x') setTool('delete');
  else if (k === 'd') duplicateSelected();
  else if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    deleteSelected();
  } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
    const item = getSelectedItem();
    if (!item) return;
    e.preventDefault();
    const step = e.shiftKey ? 16 : (state.snap ? Math.min(state.snap, 16) : 2);
    const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
    const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
    item.x += dx;
    item.y += dy;
    if (state.selected.layer === 'buildings') {
      if (typeof item.collX === 'number') item.collX += dx;
      if (typeof item.collY === 'number') item.collY += dy;
    }
    saveDraft();
    renderInspector();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    state.spaceDown = false;
    if (!state.isPanning) setTool(state.tool);
  }
});

// ============================================================================
// TOOLBAR & CONTROLS BINDING
// ============================================================================
document.getElementById('tool-select').onclick = () => setTool('select');
document.getElementById('tool-stamp').onclick = () => setTool('stamp');
document.getElementById('tool-delete').onclick = () => setTool('delete');
document.getElementById('snap-select').onchange = (e) => { state.snap = parseInt(e.target.value, 10) || 0; };
document.getElementById('btn-zoom-in').onclick = () => {
  state.zoom = Math.min(2.2, state.zoom * 1.2);
  updateZoomUI();
};
document.getElementById('btn-zoom-out').onclick = () => {
  state.zoom = Math.max(0.2, state.zoom / 1.2);
  updateZoomUI();
};
document.getElementById('btn-zoom-fit').onclick = fitMapToViewport;
document.getElementById('btn-undo').onclick = undo;

document.getElementById('chk-blueprint').onchange = (e) => {
  state.showBlueprint = e.target.checked;
};
document.getElementById('bp-opacity').oninput = (e) => {
  state.bpOpacity = parseInt(e.target.value, 10) / 100;
};
const bpOrderBtn = document.getElementById('btn-bp-order');
bpOrderBtn.onclick = () => {
  state.bpOnTop = !state.bpOnTop;
  bpOrderBtn.textContent = state.bpOnTop ? 'Di Atas' : 'Di Bawah';
};

document.getElementById('btn-copy-config').onclick = copyConfigToClipboard;
document.getElementById('btn-download-map').onclick = downloadFullMapJs;
document.getElementById('add-cement-rect').onclick = () => addRectShape('paths', 'cement');
document.getElementById('add-road-rect').onclick = () => addRectShape('roads');
document.getElementById('add-water-rect').onclick = () => addRectShape('water', 'ellipse');
document.getElementById('add-path-rect').onclick = () => addRectShape('paths', 'paving');

document.getElementById('btn-clear-roads').onclick = () => {
  if (!state.data.roads.length) return showToast('Jalan kotak sudah kosong');
  pushUndo();
  state.data.roads = [];
  state.selected = null;
  saveDraft();
  renderLayerList();
  renderInspector();
  showToast('Jalan kotak dikosongkan — silakan susun jalan modular dari Palet Kiri! (Ctrl+Z untuk batal)');
};

document.getElementById('btn-reset-map').onclick = () => {
  if (!confirm('Reset semua perubahan draft dan muat ulang dari js/map.js asli?')) return;
  localStorage.removeItem(DRAFT_KEY);
  state.data = cloneConfig(MAP_CONFIG);
  state.undoStack = [];
  state.selected = null;
  draftStatusEl.textContent = 'Reset asli';
  renderLayerList();
  renderInspector();
  showToast('Map di-reset ke js/map.js asli');
};

searchInput.oninput = renderPaletteGrid;

// ============================================================================
// BOOT
// ============================================================================
async function init() {
  loadDraftIfAny();

  // Muat gambar blueprint sebagai referensi tracing
  const bpImg = new Image();
  bpImg.onload = () => { state.blueprintImg = bpImg; };
  bpImg.src = 'raw_assets/map_blueprint.jpg';

  await preloadAllAssets((done, total) => {
    loadingTextEl.textContent = `Memuat aset pixel art (${done}/${total})...`;
  });

  loadingEl.classList.add('hidden');
  renderCategoryTabs();
  renderPaletteGrid();
  renderLayerList();
  renderInspector();
  fitMapToViewport();
  loop();
}

init();
