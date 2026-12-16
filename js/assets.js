/**
 * assets.js
 * Preloader seluruh sprite PNG transparan dari folder `assets/`
 * (Karakter Azzam & Ruhana, 17 NPC, 10 Warga Latar, 14 Item, 24 Bangunan,
 *  45 Props/Monumen/Pohon/Pagar, 13 Jalan Modular, dan Tileset Terrain & Interior).
 */

const CHARACTER_MANIFEST = {
  azzam: [
    'portrait',
    'idle_down', 'idle_up', 'idle_left', 'idle_right',
    'walk_down_0', 'walk_down_1', 'walk_down_2', 'walk_down_3',
    'walk_up_0', 'walk_up_1', 'walk_up_2', 'walk_up_3',
    'walk_left_0', 'walk_left_1', 'walk_left_2', 'walk_left_3',
    'walk_right_0', 'walk_right_1', 'walk_right_2', 'walk_right_3',
    'sleep', 'bonk', 'pusing', 'phone',
  ],
  ruhana: [
    'portrait',
    'idle_down', 'idle_up', 'idle_left', 'idle_right',
    'walk_down_0', 'walk_down_1', 'walk_down_2', 'walk_down_3',
    'walk_up_0', 'walk_up_1', 'walk_up_2', 'walk_up_3',
    'walk_left_0', 'walk_left_1', 'walk_left_2', 'walk_left_3',
    'walk_right_0', 'walk_right_1', 'walk_right_2', 'walk_right_3',
    'sit', 'eating', 'ngambek', 'roasting',
  ],
};

// 24 Bangunan & Landmark (assets/buildings/)
export const ALL_BUILDINGS = [
  'rumah_ruhana',
  'rumah_azzam',
  'sekolah_l',
  'rumah_tetangga',
  'azrahstore',
  'gacoan_chatime',
  'warung_jajan',
  'ruko_minimarket',
  'kampus_upi',
  'masjid',
  'rumah_ocid',
  'gunung_batu',
  'jembatan_kayu',
  'pohon_taman',
  'rumah_minimalis',
  'rumah_klasik',
  'rumah_tingkat_hijau',
  'rumah_sudut',
  'pos_ronda',
  'coffee_shop',
  'toko_buku',
  'barbershop',
  'apotek',
  'halte_bus',
];

// 13 Potongan Jalan Aspal Modular (assets/roads/)
export const ALL_ROADS = [
  'road_straight_h',
  'road_straight_v',
  'road_corner_br',
  'road_corner_bl',
  'road_corner_tl',
  'road_corner_tr',
  'road_t_down',
  'road_t_left',
  'road_t_up',
  'road_t_right',
  'road_crossroad',
  'road_zebra_h',
  'road_zebra_v',
];

// 9 Ubin Terrain Cozy & Semen Trotoar Seamless (assets/tiles/)
export const TERRAIN_TILES = [
  'tile_grass_cozy',
  'tile_grass_flowers',
  'tile_dirt_path',
  'tile_paving_plaza',
  'tile_sidewalk_cement',
  'tile_concrete_grey',
  'tile_asphalt_lot',
  'tile_water_lake',
  'tile_highland_grass',
];

// 45 Properti Kota, Monumen, Pohon, Pagar, Jembatan & Kendaraan (assets/props/)
export const ALL_PROPS = [
  // Dasar (8)
  'pohon_rindang',
  'pohon_pinus',
  'semak_bunga',
  'lampu_jalan',
  'bangku_sampah',
  'motor_parkir',
  'tiang_petunjuk',
  'hydrant_pot',
  // Arsitektur, Jembatan & Pagar (7)
  'jembatan_batu_h',
  'jembatan_batu_v',
  'tangga_batu',
  'pagar_kayu_h',
  'pagar_kayu_v',
  'pagar_besi_h',
  'dinding_tebing',
  // Monumen, Taman Bermain, Camping, Dermaga & Kendaraan (15)
  'monumen_tugu',
  'taman_bermain',
  'tenda_camping',
  'dermaga_perahu',
  'mobil_merah',
  'mobil_biru',
  'lampu_lalu_lintas',
  'gerobak_es',
  'gapura_komplek',
  'pohon_willow',
  'pohon_sakura',
  'taman_bunga',
  'pagar_kayu',
  'batu_gunung',
  'bunga_teratai',
  // Extra Flora, Danau, Gunung & Jalanan (15)
  'pohon_bulat_besar',
  'pohon_cemara',
  'pohon_palem',
  'semak_bulat',
  'semak_pakis',
  'papan_info_taman',
  'lampu_taman',
  'tenda_kembar',
  'perahu_dayung',
  'dermaga_kayu',
  'rambu_stop',
  'pot_bunga_jalan',
  'meja_payung_kafe',
  'parkir_motor_baris',
  'api_unggun_kayu',
];

const WORLD_TILES = [
  ...TERRAIN_TILES,
  'tile_bedroom_floor_wall',
  'tile_kitchen_dining',
  'tile_school_classroom',
  'tile_laundry_balcony',
  'prop_bed',
  'prop_study_desk',
  'prop_coding_pc',
  'prop_gaming_chair',
  'prop_school_desk_1',
  'prop_school_desk_2',
  'prop_podium',
  'prop_kitchen_stove',
  'prop_fridge',
  'prop_dining_table',
  'prop_plant',
  'prop_portal',
];

const ALL_NPCS = [
  'npc_umi_ruhana',
  'npc_abi_ruhana',
  'npc_khansa',
  'npc_syafiq',
  'npc_ubay',
  'npc_bina',
  'npc_dini',
  'npc_hanun',
  'npc_ustadzah',
  'npc_ust_fashelwash',
  'npc_umi_azzam',
  'npc_abi_azzam',
  'npc_ocid',
  'npc_teteh_kantor',
  'npc_fulan',
  'npc_warung_vendor',
  'npc_cfd_runner',
];

export const AMBIENT_NPCS = [
  'warga_cowok_1',
  'warga_cowok_2',
  'warga_cowok_3',
  'warga_cowok_4',
  'warga_cowok_5',
  'warga_cewek_1',
  'warga_cewek_2',
  'warga_cewek_3',
  'warga_cewek_4',
  'warga_cewek_5',
];

const ALL_ITEMS = [
  'item_dubay_cookie',
  'item_sempol',
  'item_cimory_tiramisu',
  'item_mie_gacoan',
  'item_chatime',
  'item_dimsum_mentai',
  'item_tas_ruhana',
  'item_novel_bab2',
  'item_hp_lowbat',
  'item_voucher_icloud',
  'item_pashmina_baru',
  'item_karcis_parkir',
  'item_payung_lipat',
  'item_kunci_motor',
];

export const Assets = {
  azzam: {},
  ruhana: {},
  buildings: {},
  roads: {},
  props: {},
  tiles: {},
  npcs: {},
  ambient: {},
  items: {},
  loaded: false,
};

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn('[Assets] Gagal memuat:', src);
      resolve(null);
    };
    img.src = src;
  });
}

export async function preloadAllAssets(onProgress) {
  const jobs = [];

  for (const [charKey, frames] of Object.entries(CHARACTER_MANIFEST)) {
    for (const frame of frames) {
      jobs.push({
        bucket: Assets[charKey],
        key: frame,
        src: `assets/${charKey}/${charKey}_${frame}.png`,
      });
    }
  }

  for (const b of ALL_BUILDINGS) {
    jobs.push({ bucket: Assets.buildings, key: b, src: `assets/buildings/${b}.png` });
  }
  for (const r of ALL_ROADS) {
    jobs.push({ bucket: Assets.roads, key: r, src: `assets/roads/${r}.png` });
  }
  for (const p of ALL_PROPS) {
    jobs.push({ bucket: Assets.props, key: p, src: `assets/props/${p}.png` });
  }
  for (const tile of WORLD_TILES) {
    jobs.push({ bucket: Assets.tiles, key: tile, src: `assets/tiles/${tile}.png` });
  }
  for (const npc of ALL_NPCS) {
    jobs.push({ bucket: Assets.npcs, key: npc, src: `assets/npcs/${npc}.png` });
  }
  for (const amb of AMBIENT_NPCS) {
    jobs.push({ bucket: Assets.ambient, key: amb, src: `assets/npcs/ambient/${amb}.png` });
  }
  for (const item of ALL_ITEMS) {
    jobs.push({ bucket: Assets.items, key: item, src: `assets/items/${item}.png` });
  }

  let done = 0;
  const total = jobs.length;

  await Promise.all(
    jobs.map(async (job) => {
      job.bucket[job.key] = await loadImage(job.src);
      done += 1;
      if (onProgress) onProgress(done / total, done, total);
    })
  );

  Assets.loaded = true;
  return Assets;
}
