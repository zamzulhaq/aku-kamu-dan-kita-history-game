/**
 * map.js
 * Global World Map terikat penuh pada data koordinat `MAP_CONFIG`
 * (roads, water, bridges, buildings, props, ambientNPCs) + 4 interior bangunan.
 */

import { Assets } from './assets.js';
import { WaterShorelineCache, drawGlobalTerrainLayers } from './terrain_render.js';

// ============================================================================
// KONFIGURASI & KOORDINAT MAP GLOBAL — AKU, KAMU, DAN KITA
// ============================================================================
export const MAP_CONFIG = {
  width: 3200,
  height: 1800,
  tileSize: 32,

  // 1. JALAN ASPAL KOTAK
  roads: [
  ],

  // 2. SUNGAI & DANAU
  water: [
    { x: 850, y: 0, w: 90, h: 1210, type: "river" },
  ],
  bridges: [
    { x: 832, y: 768, w: 138, h: 120 },
    { x: 826, y: 240, w: 138, h: 90 },
  ],

  // 2b. JALAN SETAPAK & AREA TANAH / PAVING
  paths: [
    { x: 1700, y: 1175, w: 130, h: 90, type: "paving" },
    { x: 1760, y: 1195, w: 130, h: 90, type: "paving" },
    { x: 1820, y: 1215, w: 130, h: 90, type: "paving" },
    { x: 1880, y: 1235, w: 130, h: 90, type: "paving" },
    { x: 1940, y: 1255, w: 130, h: 90, type: "paving" },
    { x: 2000, y: 1275, w: 130, h: 90, type: "paving" },
    { x: 2060, y: 1295, w: 130, h: 90, type: "paving" },
    { x: 1150, y: 1440, w: 320, h: 170, type: "dirt" },
    { x: 1360, y: 1500, w: 90, h: 70, type: "sand" },
    { x: 590, y: 1625, w: 290, h: 110, type: "dirt" },
  ],

  // 3. BANGUNAN
  buildings: [
    {
      id: "rumah_ruhana",
      sprite: "rumah_ruhana",
      x: 64, y: 960, w: 288, h: 256,
      collX: 64, collY: 1040, collW: 288, collH: 133,
      portal: { target: "rumah_ruhana", spawnX: 280, spawnY: 465 },
      label: "Rumah Ruhana (1 Lt & Pagar)",
    },
    {
      id: "rumah_azzam",
      sprite: "rumah_azzam",
      x: 480, y: 960, w: 256, h: 256,
      collX: 480, collY: 1080, collW: 256, collH: 103,
      portal: { target: "rumah_azzam_lt1", spawnX: 320, spawnY: 392 },
      label: "Rumah Azzam (2 Lt)",
    },
    {
      id: "rumah_tetangga_1",
      sprite: "rumah_tetangga",
      x: 32, y: 1344, w: 256, h: 224,
      collX: 32, collY: 1404, collW: 256, collH: 126,
      label: "Rumah Tetangga",
    },
    {
      id: "rumah_minimalis_1",
      sprite: "rumah_minimalis",
      x: 75, y: 1620, w: 160, h: 160,
      collX: 75, collY: 1680, collW: 160, collH: 90,
      label: "Rumah Minimalis",
    },
    {
      id: "masjid_ikhlas",
      sprite: "masjid",
      x: 928, y: 928, w: 352, h: 320,
      collX: 928, collY: 1028, collW: 352, collH: 157,
      label: "Masjid Al-Ikhlas",
    },
    {
      id: "kampus_upi",
      sprite: "kampus_upi",
      x: 256, y: 224, w: 350, h: 256,
      collX: 256, collY: 324, collW: 350, collH: 140,
      label: "Gedung Kampus UPI",
    },
    {
      id: "fakultas_upi",
      sprite: "kampus_upi",
      x: 32, y: 480, w: 256, h: 192,
      collX: 32, collY: 550, collW: 256, collH: 110,
      label: "FPMIPA UPI",
    },
    {
      id: "minimarket_kota",
      sprite: "ruko_minimarket",
      x: 992, y: 544, w: 224, h: 224,
      collX: 992, collY: 634, collW: 224, collH: 105,
      label: "Ruko & Minimarket",
    },
    {
      id: "coffee_shop_1",
      sprite: "coffee_shop",
      x: 1216, y: 576, w: 160, h: 160,
      collX: 1216, collY: 646, collW: 160, collH: 67,
      label: "Coffee Shop",
    },
    {
      id: "toko_buku_1",
      sprite: "toko_buku",
      x: 1376, y: 576, w: 160, h: 160,
      collX: 1376, collY: 646, collW: 160, collH: 67,
      label: "Toko Buku & ATK",
    },
    {
      id: "gacoan_chatime",
      sprite: "gacoan_chatime",
      x: 1664, y: 608, w: 256, h: 160,
      collX: 1664, collY: 678, collW: 256, collH: 80,
      label: "Gacoan & Chatime",
    },
    {
      id: "kantor_azrahstore",
      sprite: "azrahstore",
      x: 1920, y: 576, w: 256, h: 192,
      collX: 1920, collY: 666, collW: 256, collH: 90,
      label: "Kantor Azrahstore",
    },
    {
      id: "warung_jajan_center",
      sprite: "warung_jajan",
      x: 2336, y: 672, w: 128, h: 96,
      collX: 2336, collY: 712, collW: 128, collH: 50,
      label: "Warung Jajan",
    },
    {
      id: "barbershop_1",
      sprite: "barbershop",
      x: 1504, y: 1088, w: 144, h: 144,
      collX: 1504, collY: 1158, collW: 144, collH: 60,
      label: "Barbershop",
    },
    {
      id: "apotek_1",
      sprite: "apotek",
      x: 1856, y: 928, w: 160, h: 160,
      collX: 1856, collY: 998, collW: 160, collH: 67,
      label: "Apotek & Klinik",
    },
    {
      id: "rumah_ocid",
      sprite: "rumah_ocid",
      x: 1664, y: 320, w: 192, h: 160,
      collX: 1664, collY: 390, collW: 192, collH: 80,
      label: "Rumah Ocid (Pasteur)",
    },
    {
      id: "rumah_klasik_1",
      sprite: "rumah_klasik",
      x: 1856, y: 320, w: 160, h: 160,
      collX: 1856, collY: 380, collW: 160, collH: 85,
      label: "Rumah Warga",
    },
    {
      id: "rumah_tingkat_hijau_1",
      sprite: "rumah_tingkat_hijau",
      x: 2016, y: 288, w: 160, h: 192,
      collX: 2016, collY: 378, collW: 160, collH: 90,
      label: "Rumah Warga",
    },
    {
      id: "gunung_batu_peak",
      sprite: "gunung_batu",
      x: 2592, y: 32, w: 608, h: 512,
      collX: 2592, collY: 132, collW: 608, collH: 337,
      label: "Gunung Batu (Peak)",
    },
    {
      id: "rumah_utara_1",
      sprite: "rumah_klasik",
      x: 990, y: 55, w: 160, h: 160,
      collX: 998, collY: 120, collW: 144, collH: 85,
    },
    {
      id: "rumah_utara_2",
      sprite: "rumah_minimalis",
      x: 1180, y: 55, w: 160, h: 160,
      collX: 1188, collY: 120, collW: 144, collH: 85,
    },
    {
      id: "rumah_utara_3",
      sprite: "rumah_tingkat_hijau",
      x: 1360, y: 40, w: 160, h: 175,
      collX: 1368, collY: 120, collW: 144, collH: 85,
    },
    {
      id: "rumah_tengah_1",
      sprite: "rumah_minimalis",
      x: 960, y: 352, w: 192, h: 160,
      collX: 968, collY: 406, collW: 172, collH: 85,
    },
    {
      id: "rumah_tengah_2",
      sprite: "rumah_klasik",
      x: 1152, y: 352, w: 152, h: 132,
      collX: 1160, collY: 406, collW: 136, collH: 70,
    },
    {
      id: "rumah_tengah_3",
      sprite: "rumah_tingkat_hijau",
      x: 1312, y: 352, w: 148, h: 136,
      collX: 1320, collY: 408, collW: 132, collH: 72,
    },
    {
      id: "sekolah_l_0igy",
      sprite: "sekolah_l",
      x: 480, y: 1312, w: 544, h: 320,
      collX: 486, collY: 1413, collW: 523, collH: 154,
      portal: { target: "sekolah_ruhana", spawnX: 600, spawnY: 485 },
      label: "Sekolah Ruhana (Bentuk L)",
    },
    {
      id: "apotek_aryh",
      sprite: "apotek",
      x: 1248, y: 832, w: 160, h: 160,
      collX: 1254, collY: 904, collW: 148, collH: 77,
    },
    {
      id: "rumah_tetangga_fhwq",
      sprite: "rumah_tetangga",
      x: 1664, y: 128, w: 160, h: 160,
      collX: 1670, collY: 200, collW: 148, collH: 77,
    },
    {
      id: "ruko_minimarket_hj1u",
      sprite: "ruko_minimarket",
      x: 1632, y: 960, w: 288, h: 256,
      collX: 1638, collY: 1046, collW: 270, collH: 123,
    },
    {
      id: "warung_jajan_hmhd",
      sprite: "warung_jajan",
      x: 1792, y: 1120, w: 128, h: 96,
      collX: 1798, collY: 1163, collW: 116, collH: 46,
    },
    {
      id: "toko_buku_hss5",
      sprite: "toko_buku",
      x: 1504, y: 992, w: 160, h: 160,
      collX: 1510, collY: 1064, collW: 148, collH: 77,
    },
    {
      id: "halte_bus_i5fh",
      sprite: "halte_bus",
      x: 1504, y: 928, w: 128, h: 96,
      collX: 1510, collY: 971, collW: 116, collH: 46,
    },
  ],

  // 4. UBIN JALAN MODULAR, TERRAIN & JEMBATAN (Lapisan Bawah)
  groundTiles: [
    { sprite: "road_straight_v", x: 1536, y: 640, w: 128, h: 128 },
    { sprite: "road_crossroad", x: 1536, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1424, y: 528, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1312, y: 528, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1200, y: 528, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1088, y: 528, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 960, y: 512, w: 128, h: 128 },
    { sprite: "jembatan_batu_h", x: 832, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 704, y: 512, w: 128, h: 128 },
    { sprite: "road_corner_br", x: 576, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 576, y: 640, w: 128, h: 128 },
    { sprite: "tile_paving_plaza", x: 512, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 512, y: 576, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 512, y: 640, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 512, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 512, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 512, y: 832, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 960, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 960, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1024, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1152, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1216, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1280, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1344, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1408, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1472, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1024, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1152, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1216, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1280, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1344, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1408, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1472, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 768, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 704, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 640, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 736, y: 288, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 672, y: 288, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 608, y: 288, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 544, y: 288, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 544, y: 224, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 608, y: 224, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 512, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 512, y: 320, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 480, y: 224, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 480, y: 256, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 480, y: 192, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 448, y: 192, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 416, y: 192, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 416, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 352, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 288, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 288, y: 64, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 224, y: 64, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 224, y: 0, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 160, y: 0, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 256, y: 96, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 256, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 320, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 352, y: 96, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 384, y: 160, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 512, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 640, y: 32, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 576, y: 32, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 576, y: -32, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 640, y: -32, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 704, y: 32, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 640, y: 96, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 704, y: 96, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 768, y: 160, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 736, y: 160, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 768, y: 96, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 704, y: 128, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 448, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 384, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 320, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 256, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 256, y: 576, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 320, y: 576, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 384, y: 576, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 448, y: 576, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 448, y: 640, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 384, y: 640, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 320, y: 640, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 256, y: 640, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 32, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 96, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 160, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 224, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 288, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 352, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 416, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 480, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 416, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 352, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 288, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 224, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 160, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 96, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 32, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 480, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 480, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 416, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 352, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 288, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 224, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 160, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 96, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 32, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 832, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 768, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 704, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 640, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 576, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 32, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 96, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 160, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 224, y: 512, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 224, y: 448, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 160, y: 448, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 96, y: 448, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 32, y: 448, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 448, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 224, y: 384, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 160, y: 384, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 96, y: 384, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 32, y: 384, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: -32, y: 384, w: 64, h: 64 },
    { sprite: "road_straight_h", x: 448, y: 896, w: 128, h: 128 },
    { sprite: "road_corner_br", x: 352, y: 896, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 352, y: 1024, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 352, y: 1152, w: 128, h: 128 },
    { sprite: "road_crossroad", x: 352, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 224, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 96, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: -32, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 480, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 608, y: 1248, w: 128, h: 128 },
    { sprite: "tile_water_lake", x: 896, y: 1696, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 896, y: 1824, w: 64, h: 64 },
    { sprite: "road_straight_h", x: 736, y: 1248, w: 128, h: 128 },
    { sprite: "jembatan_batu_h", x: 864, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 992, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1120, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1248, y: 1248, w: 128, h: 128 },
    { sprite: "tile_water_lake", x: 896, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 864, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 832, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 832, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 864, y: 1152, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 448, y: 704, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 960, y: 448, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 960, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1088, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1152, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1248, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1312, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1376, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1408, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1472, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1472, y: 448, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1472, y: 480, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1472, y: 448, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1504, y: 448, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1472, y: 416, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1504, y: 384, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 960, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 960, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1024, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1120, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1120, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1024, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1088, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1088, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1152, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1152, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1216, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1216, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1280, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1280, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1344, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1408, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1472, y: 192, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1472, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1408, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 1344, y: 128, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 96, y: 160, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 160, y: 160, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 160, y: 224, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 96, y: 224, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 32, y: 224, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 0, y: 288, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 0, y: 192, w: 64, h: 64 },
    { sprite: "tile_concrete_grey", x: 960, y: 640, w: 64, h: 64 },
    { sprite: "tile_concrete_grey", x: 960, y: 704, w: 64, h: 64 },
    { sprite: "road_straight_h", x: 960, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1088, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1216, y: 768, w: 128, h: 128 },
    { sprite: "road_t_up", x: 1536, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1440, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1344, y: 768, w: 128, h: 128 },
    { sprite: "road_t_right", x: 576, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 704, y: 768, w: 128, h: 128 },
    { sprite: "road_corner_tl", x: 576, y: 896, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1664, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1792, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1920, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2048, y: 768, w: 128, h: 128 },
    { sprite: "road_t_down", x: 1376, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1376, y: 896, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1376, y: 1024, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1376, y: 1120, w: 128, h: 128 },
    { sprite: "road_t_up", x: 1376, y: 1248, w: 128, h: 128 },
    { sprite: "road_t_down", x: 1504, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1504, y: 1376, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1504, y: 1504, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1504, y: 1632, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1504, y: 1760, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1632, y: 1248, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1760, y: 1248, w: 128, h: 128 },
    { sprite: "road_corner_tl", x: 1888, y: 1248, w: 128, h: 128 },
    { sprite: "road_corner_br", x: 1888, y: 1120, w: 128, h: 128 },
    { sprite: "road_corner_tl", x: 2016, y: 1120, w: 128, h: 128 },
    { sprite: "road_corner_br", x: 2016, y: 992, w: 128, h: 128 },
    { sprite: "road_corner_tl", x: 2144, y: 992, w: 128, h: 128 },
    { sprite: "road_crossroad", x: 2144, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 2144, y: 896, w: 128, h: 96 },
    { sprite: "road_straight_h", x: 2272, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2400, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2528, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2656, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2784, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2912, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 3040, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 3168, y: 768, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 2144, y: 640, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 2144, y: 608, w: 128, h: 128 },
    { sprite: "road_corner_bl", x: 2144, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 2016, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1952, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1824, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1792, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 1664, y: 512, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1536, y: 384, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1536, y: 256, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1536, y: 128, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 1536, y: 0, w: 128, h: 128 },
    { sprite: "tile_sidewalk_cement", x: 1312, y: 1024, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1248, y: 1024, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1248, y: 1088, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1312, y: 1088, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1312, y: 1152, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1248, y: 1152, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1312, y: 1216, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 1248, y: 1216, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 1248, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1184, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1184, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1120, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1056, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 992, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 992, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 960, y: 896, w: 32, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 960, y: 960, w: 32, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1056, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1120, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 2080, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 2016, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 2080, y: 960, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 2016, y: 960, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 1952, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1952, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1888, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1824, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1760, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1696, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1632, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1568, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1504, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1504, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1568, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1632, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1696, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1760, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1824, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1664, y: 320, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1728, y: 320, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1792, y: 320, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 2176, y: 384, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 2176, y: 448, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1824, y: 288, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1824, y: 352, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 1888, y: 352, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 1024, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 1088, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 1152, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 1216, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 1216, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 1152, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 1088, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 1024, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 1120, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 1184, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 1056, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1024, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2432, y: 992, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2496, y: 992, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2496, y: 1056, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2432, y: 1056, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2368, y: 1056, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2368, y: 992, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2400, y: 1120, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 2336, y: 1120, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2336, y: 1088, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2304, y: 1088, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2336, y: 1056, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2304, y: 1152, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 2272, y: 1152, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 2272, y: 1120, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2240, y: 1152, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2208, y: 1184, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 2208, y: 1152, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2176, y: 1184, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 2144, y: 1216, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2144, y: 1248, w: 32, h: 64 },
    { sprite: "tile_paving_plaza", x: 2144, y: 1280, w: 32, h: 64 },
    { sprite: "tile_paving_plaza", x: 2112, y: 1280, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2048, y: 1280, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2048, y: 1312, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2048, y: 1344, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1984, y: 1344, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1984, y: 1376, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1920, y: 1408, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1920, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1888, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1824, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1760, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1728, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1696, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1664, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1664, y: 1472, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1952, y: 1376, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1888, y: 1376, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1824, y: 1376, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1632, y: 1440, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1664, y: 1504, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1632, y: 1504, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2048, y: 1376, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2016, y: 1408, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1952, y: 1408, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2176, y: 1152, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2112, y: 1248, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1792, y: 1408, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 1728, y: 1408, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2496, y: 960, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2432, y: 960, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2432, y: 896, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2496, y: 896, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2464, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2400, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2400, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2400, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2336, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2336, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2400, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2464, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2464, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2464, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2528, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2528, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2656, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2720, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2720, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2784, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2720, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2656, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2656, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2528, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2560, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2528, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2464, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2528, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2656, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2400, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2400, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2464, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2528, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2656, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2720, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2720, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2656, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2720, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2784, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2784, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2784, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2784, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2848, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2912, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2912, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2976, y: 1344, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2912, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2912, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2848, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2848, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2848, y: 1408, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2848, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2912, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2912, y: 1152, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2976, y: 1152, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3040, y: 1216, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3040, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2976, y: 1280, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2624, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2688, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3200, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2688, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1120, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3200, y: 1248, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3200, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1248, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1248, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1184, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1248, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1248, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1440, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1440, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1376, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1440, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1504, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1440, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1440, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1504, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1504, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2688, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2624, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2624, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2560, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2496, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2560, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1504, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1504, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1504, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1536, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3200, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3200, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1792, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1792, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3072, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1792, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1792, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3008, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 3136, y: 1472, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2944, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1792, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1792, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2688, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2688, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2624, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2624, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2688, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2752, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2816, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1728, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2880, y: 1664, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2432, y: 1152, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2368, y: 1184, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2304, y: 1184, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2304, y: 1248, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2240, y: 1248, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2240, y: 1312, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2176, y: 1312, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2240, y: 1376, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2176, y: 1376, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2304, y: 1312, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2496, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2432, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2368, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2304, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2240, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2176, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2112, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2048, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1984, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1920, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1856, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1792, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1728, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1664, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1664, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1728, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1792, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1856, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1920, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1984, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2112, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2176, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2240, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2304, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2368, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2432, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2048, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1632, y: 1600, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 1632, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2560, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2496, y: 1632, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2368, y: 1568, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2496, y: 1664, w: 64, h: 64 },
    { sprite: "tile_water_lake", x: 2592, y: 1696, w: 64, h: 64 },
    { sprite: "jembatan_batu_v", x: 2176, y: 1600, w: 128, h: 128 },
    { sprite: "tile_highland_grass", x: 2560, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2560, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2560, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2624, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2624, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2624, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2688, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2688, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2688, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2752, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2752, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2752, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2816, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2816, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2880, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2880, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2880, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2944, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2944, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2944, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2816, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3008, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3072, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3072, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3008, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3008, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3072, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3136, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3136, y: 1024, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3136, y: 896, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 3200, y: 960, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2592, y: 1056, w: 64, h: 64 },
    { sprite: "tile_highland_grass", x: 2560, y: 1056, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 640, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 704, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 768, y: 640, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 768, y: 704, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 768, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 704, y: 1024, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 640, y: 1024, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 768, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 288, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 288, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 224, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 224, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 160, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 160, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 96, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 96, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 896, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 960, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 896, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 608, y: 352, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 608, y: 416, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 672, y: 352, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 736, y: 352, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 736, y: 416, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 672, y: 416, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 672, y: 480, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 608, y: 480, w: 64, h: 32 },
    { sprite: "tile_paving_plaza", x: 736, y: 480, w: 64, h: 32 },
    { sprite: "tile_dirt_path", x: 2880, y: 544, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2816, y: 544, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2752, y: 544, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2688, y: 544, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2688, y: 608, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2752, y: 608, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2816, y: 608, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2880, y: 608, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2880, y: 672, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2816, y: 672, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2752, y: 672, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2688, y: 672, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2688, y: 736, w: 64, h: 32 },
    { sprite: "tile_dirt_path", x: 2688, y: 640, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2688, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2624, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2560, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2560, y: 640, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2624, y: 640, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2496, y: 640, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2496, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2432, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 576, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 640, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2496, y: 544, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2496, y: 480, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2432, y: 480, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 416, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 352, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 288, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2432, y: 352, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2432, y: 416, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2496, y: 416, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 480, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 224, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 224, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 160, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2368, y: 160, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 288, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 352, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2304, y: 192, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2240, y: 192, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2240, y: 128, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2240, y: 64, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2176, y: 64, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2112, y: 64, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 2112, y: 0, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2240, y: 1216, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2208, y: 1216, w: 64, h: 64 },
    { sprite: "tile_paving_plaza", x: 2176, y: 1280, w: 64, h: 64 },
    { sprite: "road_straight_v", x: 352, y: 1376, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 352, y: 1504, w: 128, h: 128 },
    { sprite: "road_t_left", x: 352, y: 1600, w: 128, h: 128 },
    { sprite: "road_straight_v", x: 352, y: 1728, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 256, y: 1600, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 128, y: 1600, w: 128, h: 128 },
    { sprite: "road_straight_h", x: 0, y: 1600, w: 128, h: 128 },
    { sprite: "road_straight_h", x: -128, y: 1600, w: 128, h: 128 },
    { sprite: "tile_sidewalk_cement", x: 0, y: 1376, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 0, y: 1440, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 0, y: 1504, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 0, y: 1568, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 64, y: 1408, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 64, y: 1376, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 128, y: 1376, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 192, y: 1376, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 256, y: 1376, w: 64, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 256, y: 1408, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 192, y: 1408, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 128, y: 1408, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 320, y: 1408, w: 32, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 320, y: 1376, w: 32, h: 32 },
    { sprite: "tile_sidewalk_cement", x: 256, y: 1472, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 320, y: 1472, w: 32, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 320, y: 1536, w: 32, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 256, y: 1536, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 288, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 224, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 160, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 96, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 32, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -32, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -96, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: -160, y: 1728, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1376, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1440, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1504, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1568, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 480, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 544, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 544, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 544, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 608, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 608, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 608, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 672, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 672, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 736, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 736, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 672, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 736, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 800, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 864, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 800, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 864, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 864, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 928, y: 1696, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 928, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 800, y: 1632, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 928, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 992, y: 1760, w: 64, h: 64 },
    { sprite: "tile_sidewalk_cement", x: 992, y: 1696, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1024, y: 1376, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 960, y: 1376, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1024, y: 1440, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 1440, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 1376, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 1504, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 1568, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1088, y: 1632, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1152, y: 1632, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1216, y: 1632, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1280, y: 1632, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1280, y: 1568, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1216, y: 1568, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1152, y: 1568, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1344, y: 1568, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1408, y: 1568, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1408, y: 1632, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1344, y: 1632, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1216, y: 1696, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1152, y: 1696, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1280, y: 1696, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1344, y: 1696, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1344, y: 1760, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1408, y: 1760, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1408, y: 1696, w: 64, h: 64 },
    { sprite: "tile_dirt_path", x: 1472, y: 1696, w: 32, h: 64 },
    { sprite: "tile_dirt_path", x: 1472, y: 1632, w: 32, h: 64 },
    { sprite: "tile_dirt_path", x: 1472, y: 1568, w: 32, h: 64 },
  ],

  // 5. PROPS (Pohon, Pagar, Monumen, Taman, Kendaraan, Lampu)
  props: [
    { sprite: "lampu_jalan", x: 1344, y: 576 },
    { sprite: "lampu_jalan", x: 1536, y: 576 },
    { sprite: "lampu_jalan", x: 1536, y: 448 },
    { sprite: "lampu_jalan", x: 1664, y: 704 },
    { sprite: "lampu_jalan", x: 1984, y: 704 },
    { sprite: "lampu_jalan", x: 2238, y: 762 },
    { sprite: "hydrant_pot", x: 1312, y: 512 },
    { sprite: "motor_parkir", x: 1312, y: 736 },
    { sprite: "motor_parkir", x: 1933, y: 974 },
    { sprite: "bangku_sampah", x: 1289, y: 974 },
    { sprite: "bangku_sampah", x: 2016, y: 960 },
    { sprite: "pohon_rindang", x: 8, y: 1108 },
    { sprite: "pohon_rindang", x: 271, y: 1144 },
    { sprite: "pohon_rindang", x: 683, y: 1144 },
    { sprite: "semak_bunga", x: 101, y: 1163 },
    { sprite: "semak_bunga", x: 241, y: 1163 },
    { sprite: "lampu_jalan", x: 288, y: 1172 },
    { sprite: "lampu_jalan", x: 688, y: 1172 },
    { sprite: "lampu_jalan", x: 1088, y: 1172 },
    { sprite: "tiang_petunjuk", x: 490, y: 1194 },
    { sprite: "pohon_rindang", x: 483, y: 1568 },
    { sprite: "pohon_rindang", x: 672, y: 352 },
    { sprite: "pohon_rindang", x: 608, y: 320 },
    { sprite: "pohon_rindang", x: 1216, y: 1344 },
    { sprite: "pohon_rindang", x: 1440, y: 1376 },
    { sprite: "pohon_rindang", x: 1273, y: 1358 },
    { sprite: "bangku_sampah", x: 1344, y: 1536 },
    { sprite: "lampu_jalan", x: 1788, y: 1076 },
    { sprite: "lampu_jalan", x: 2028, y: 1076 },
    { sprite: "lampu_jalan", x: 2336, y: 960 },
    { sprite: "bangku_sampah", x: 1280, y: 1216 },
    { sprite: "bangku_sampah", x: 1536, y: 1216 },
    { sprite: "pohon_rindang", x: 2784, y: 1024 },
    { sprite: "pohon_rindang", x: 2944, y: 992 },
    { sprite: "pohon_rindang", x: 2496, y: 1696 },
    { sprite: "pohon_rindang", x: 2363, y: 1608 },
    { sprite: "pohon_pinus", x: 2447, y: 462 },
    { sprite: "pohon_pinus", x: 2400, y: 480 },
    { sprite: "pohon_pinus", x: 2437, y: 632 },
    { sprite: "pohon_rindang", x: 55, y: 95 },
    { sprite: "pohon_rindang", x: 555, y: 95 },
    { sprite: "semak_bunga", x: 185, y: 495 },
    { sprite: "semak_bunga", x: 704, y: 448 },
    { sprite: "semak_bunga", x: 1125, y: 465 },
    { sprite: "semak_bunga", x: 1315, y: 465 },
    { sprite: "pohon_rindang", x: 1695, y: 430 },
    { sprite: "pohon_rindang", x: 1985, y: 430 },
    { sprite: "semak_bunga", x: 1825, y: 485 },
    { sprite: "semak_bunga", x: 2310, y: 270 },
    { sprite: "pohon_rindang", x: 265, y: 1580 },
    { sprite: "semak_bunga", x: 265, y: 1715 },
    { sprite: "semak_bunga", x: 1150, y: 1685 },
    { sprite: "pohon_rindang", x: 2095, y: 1645 },
    { sprite: "semak_bunga", x: 2624, y: 1088 },
    { sprite: "api_unggun_kayu", x: 416, y: 32 },
    { sprite: "papan_info_taman", x: 192, y: 64 },
    { sprite: "pagar_kayu", x: 704, y: 320 },
    { sprite: "pagar_kayu", x: 608, y: 320 },
    { sprite: "pagar_kayu", x: 512, y: 320 },
    { sprite: "pagar_kayu", x: 672, y: 224 },
    { sprite: "pagar_kayu", x: 736, y: 224 },
    { sprite: "pagar_kayu", x: 576, y: 192 },
    { sprite: "pagar_kayu", x: 480, y: 160 },
    { sprite: "pagar_kayu", x: 416, y: 96 },
    { sprite: "pagar_kayu", x: 352, y: 64 },
    { sprite: "pagar_kayu", x: 288, y: 32 },
    { sprite: "pagar_kayu", x: 256, y: 160 },
    { sprite: "pagar_kayu", x: 320, y: 192 },
    { sprite: "pagar_kayu", x: 352, y: 224 },
    { sprite: "tiang_petunjuk", x: 480, y: 96 },
    { sprite: "semak_bulat", x: 0, y: 352 },
    { sprite: "semak_bulat", x: 192, y: 352 },
    { sprite: "semak_bulat", x: 128, y: 352 },
    { sprite: "semak_bulat", x: 96, y: 352 },
    { sprite: "semak_bulat", x: 32, y: 352 },
    { sprite: "semak_bulat", x: 64, y: 352 },
    { sprite: "semak_bulat", x: 128, y: 352 },
    { sprite: "semak_bulat", x: 160, y: 352 },
    { sprite: "semak_bulat", x: 0, y: 864 },
    { sprite: "semak_bulat", x: 32, y: 864 },
    { sprite: "semak_bulat", x: 64, y: 864 },
    { sprite: "semak_bulat", x: 128, y: 864 },
    { sprite: "semak_bulat", x: 224, y: 864 },
    { sprite: "semak_bulat", x: 192, y: 864 },
    { sprite: "semak_bulat", x: 288, y: 864 },
    { sprite: "pohon_pinus", x: 608, y: 352 },
    { sprite: "pohon_pinus", x: 608, y: 416 },
    { sprite: "pohon_pinus", x: 768, y: 352 },
    { sprite: "pohon_pinus", x: 768, y: 416 },
    { sprite: "pohon_pinus", x: 672, y: 416 },
    { sprite: "pohon_pinus", x: 736, y: 320 },
    { sprite: "semak_bunga", x: 2368, y: 896 },
    { sprite: "semak_bunga", x: 2400, y: 928 },
    { sprite: "semak_bunga", x: 2368, y: 928 },
    { sprite: "semak_bunga", x: 2368, y: 960 },
    { sprite: "semak_bunga", x: 2336, y: 992 },
    { sprite: "semak_bunga", x: 2336, y: 992 },
    { sprite: "semak_pakis", x: 2144, y: 1120 },
    { sprite: "semak_pakis", x: 2336, y: 896 },
    { sprite: "semak_pakis", x: 2304, y: 928 },
    { sprite: "semak_bulat", x: 2336, y: 992 },
    { sprite: "semak_bulat", x: 2304, y: 1024 },
    { sprite: "semak_bulat", x: 2272, y: 1056 },
    { sprite: "semak_bulat", x: 2272, y: 1056 },
    { sprite: "semak_bulat", x: 2240, y: 1088 },
    { sprite: "semak_bulat", x: 2208, y: 1120 },
    { sprite: "semak_bulat", x: 2144, y: 1152 },
    { sprite: "semak_bulat", x: 2144, y: 1184 },
    { sprite: "semak_bulat", x: 2080, y: 1248 },
    { sprite: "semak_bulat", x: 2048, y: 1248 },
    { sprite: "semak_bulat", x: 1984, y: 1280 },
    { sprite: "semak_bulat", x: 1984, y: 1344 },
    { sprite: "semak_bulat", x: 1888, y: 1344 },
    { sprite: "semak_bulat", x: 1920, y: 1344 },
    { sprite: "semak_bulat", x: 1984, y: 1312 },
    { sprite: "semak_bulat", x: 2016, y: 1248 },
    { sprite: "semak_bulat", x: 2112, y: 1216 },
    { sprite: "semak_bulat", x: 1856, y: 1344 },
    { sprite: "semak_bulat", x: 1824, y: 1376 },
    { sprite: "semak_bulat", x: 1792, y: 1376 },
    { sprite: "semak_bulat", x: 1760, y: 1376 },
    { sprite: "semak_bulat", x: 1696, y: 1376 },
    { sprite: "semak_bulat", x: 1696, y: 1376 },
    { sprite: "semak_bulat", x: 1664, y: 1408 },
    { sprite: "semak_bulat", x: 1632, y: 1408 },
    { sprite: "semak_bulat", x: 2560, y: 896 },
    { sprite: "bangku_sampah", x: 2272, y: 1312 },
    { sprite: "meja_payung_kafe", x: 1888, y: 1472 },
    { sprite: "meja_payung_kafe", x: 2080, y: 1440 },
    { sprite: "meja_payung_kafe", x: 1696, y: 1504 },
    { sprite: "gerobak_es", x: 2656, y: 992 },
    { sprite: "gerobak_es", x: 2720, y: 864 },
    { sprite: "gerobak_es", x: 2880, y: 960 },
    { sprite: "meja_payung_kafe", x: 2752, y: 928 },
    { sprite: "meja_payung_kafe", x: 2976, y: 896 },
    { sprite: "hydrant_pot", x: 2560, y: 960 },
    { sprite: "parkir_motor_baris", x: 2528, y: 992 },
    { sprite: "parkir_motor_baris", x: 2528, y: 1024 },
    { sprite: "parkir_motor_baris", x: 2528, y: 1056 },
    { sprite: "pot_bunga_jalan", x: 2464, y: 1088 },
    { sprite: "pohon_bulat_besar", x: 3072, y: 992 },
    { sprite: "pohon_bulat_besar", x: 3008, y: 992 },
    { sprite: "pohon_bulat_besar", x: 2880, y: 992 },
    { sprite: "pohon_bulat_besar", x: 2720, y: 992 },
    { sprite: "pohon_bulat_besar", x: 2624, y: 1056 },
    { sprite: "pohon_bulat_besar", x: 2592, y: 1088 },
    { sprite: "pohon_bulat_besar", x: 2528, y: 1088 },
    { sprite: "pohon_bulat_besar", x: 2496, y: 1120 },
    { sprite: "pohon_bulat_besar", x: 2432, y: 1696 },
    { sprite: "pohon_bulat_besar", x: 2400, y: 1664 },
    { sprite: "pohon_rindang", x: 2176, y: 1696 },
    { sprite: "pohon_rindang", x: 2176, y: 1728 },
    { sprite: "pohon_rindang", x: 2304, y: 1728 },
    { sprite: "pohon_rindang", x: 2240, y: 1696 },
    { sprite: "pohon_rindang", x: 1984, y: 1696 },
    { sprite: "pohon_rindang", x: 1920, y: 1728 },
    { sprite: "pohon_rindang", x: 1856, y: 1728 },
    { sprite: "pohon_rindang", x: 1792, y: 1728 },
    { sprite: "pohon_rindang", x: 1728, y: 1728 },
    { sprite: "pohon_rindang", x: 1696, y: 1728 },
    { sprite: "pohon_rindang", x: 1632, y: 1696 },
    { sprite: "pohon_rindang", x: 1664, y: 1696 },
    { sprite: "pohon_rindang", x: 1792, y: 1728 },
    { sprite: "pohon_rindang", x: 2048, y: 1728 },
    { sprite: "pohon_willow", x: 2112, y: 1696 },
    { sprite: "pohon_willow", x: 2048, y: 1696 },
    { sprite: "pohon_willow", x: 1920, y: 1696 },
    { sprite: "pohon_willow", x: 1824, y: 1696 },
    { sprite: "pohon_willow", x: 1760, y: 1696 },
    { sprite: "pohon_willow", x: 1696, y: 1728 },
    { sprite: "pohon_willow", x: 1696, y: 1728 },
    { sprite: "pohon_willow", x: 2304, y: 1728 },
    { sprite: "pohon_willow", x: 2496, y: 1696 },
    { sprite: "pohon_willow", x: 2336, y: 1440 },
    { sprite: "pohon_willow", x: 2336, y: 1440 },
    { sprite: "pohon_willow", x: 2304, y: 1504 },
    { sprite: "semak_bunga", x: 2080, y: 1568 },
    { sprite: "semak_bunga", x: 2176, y: 1568 },
    { sprite: "semak_bunga", x: 2048, y: 1568 },
    { sprite: "semak_bunga", x: 1952, y: 1568 },
    { sprite: "semak_bunga", x: 1888, y: 1568 },
    { sprite: "semak_bunga", x: 1792, y: 1568 },
    { sprite: "semak_bunga", x: 2560, y: 1184 },
    { sprite: "semak_bunga", x: 2848, y: 1056 },
    { sprite: "semak_bunga", x: 2912, y: 1056 },
    { sprite: "semak_bunga", x: 3104, y: 1088 },
    { sprite: "semak_bunga", x: 3168, y: 864 },
    { sprite: "semak_bunga", x: 3104, y: 864 },
    { sprite: "semak_bunga", x: 3040, y: 864 },
    { sprite: "semak_bunga", x: 2976, y: 864 },
    { sprite: "semak_bunga", x: 2816, y: 896 },
    { sprite: "semak_bunga", x: 2720, y: 896 },
    { sprite: "semak_bunga", x: 2624, y: 896 },
    { sprite: "pohon_pinus", x: 2272, y: 832 },
    { sprite: "pohon_pinus", x: 2272, y: 896 },
    { sprite: "pohon_pinus", x: 2240, y: 960 },
    { sprite: "pohon_pinus", x: 2272, y: 928 },
    { sprite: "pohon_pinus", x: 2336, y: 864 },
    { sprite: "pohon_pinus", x: 2240, y: 832 },
    { sprite: "pohon_pinus", x: 2368, y: 864 },
    { sprite: "pohon_pinus", x: 2272, y: 896 },
    { sprite: "pohon_pinus", x: 1632, y: 1312 },
    { sprite: "pohon_pinus", x: 1632, y: 1312 },
    { sprite: "pohon_pinus", x: 1664, y: 1312 },
    { sprite: "pohon_pinus", x: 1600, y: 1312 },
    { sprite: "pohon_bulat_besar", x: 2368, y: 1696 },
    { sprite: "pohon_bulat_besar", x: 2336, y: 1728 },
    { sprite: "pohon_bulat_besar", x: 2240, y: 1728 },
    { sprite: "pohon_bulat_besar", x: 2208, y: 1728 },
    { sprite: "pohon_bulat_besar", x: 2176, y: 1728 },
    { sprite: "pohon_bulat_besar", x: 2112, y: 1728 },
    { sprite: "pohon_bulat_besar", x: 2080, y: 1728 },
    { sprite: "pohon_rindang", x: 2560, y: 1728 },
    { sprite: "pohon_rindang", x: 2432, y: 1728 },
    { sprite: "pohon_rindang", x: 2400, y: 1728 },
    { sprite: "pohon_rindang", x: 2368, y: 1696 },
    { sprite: "pohon_rindang", x: 2048, y: 1728 },
    { sprite: "pohon_rindang", x: 1952, y: 1728 },
    { sprite: "pohon_rindang", x: 1920, y: 1728 },
    { sprite: "pohon_rindang", x: 2016, y: 1728 },
    { sprite: "pohon_rindang", x: 1952, y: 1760 },
    { sprite: "pohon_rindang", x: 1856, y: 1760 },
    { sprite: "pohon_rindang", x: 1760, y: 1728 },
    { sprite: "pohon_rindang", x: 1696, y: 1728 },
    { sprite: "pohon_rindang", x: 1696, y: 1728 },
    { sprite: "pohon_rindang", x: 1632, y: 1728 },
    { sprite: "pohon_palem", x: 2336, y: 1440 },
    { sprite: "pohon_palem", x: 2592, y: 1088 },
    { sprite: "pohon_palem", x: 2976, y: 992 },
    { sprite: "semak_bulat", x: 672, y: 1024 },
    { sprite: "semak_bulat", x: 704, y: 1024 },
    { sprite: "semak_bulat", x: 736, y: 1024 },
    { sprite: "semak_bulat", x: 736, y: 1056 },
    { sprite: "semak_bulat", x: 736, y: 1056 },
    { sprite: "semak_bulat", x: 736, y: 1088 },
    { sprite: "semak_bulat", x: 736, y: 1120 },
    { sprite: "semak_bulat", x: 736, y: 1152 },
    { sprite: "semak_bulat", x: 736, y: 1184 },
    { sprite: "semak_bulat", x: 0, y: 992 },
    { sprite: "semak_bulat", x: 32, y: 992 },
    { sprite: "semak_bulat", x: 96, y: 992 },
    { sprite: "semak_bulat", x: 160, y: 992 },
    { sprite: "semak_bulat", x: 224, y: 992 },
    { sprite: "semak_bulat", x: 256, y: 992 },
    { sprite: "semak_bulat", x: 256, y: 992 },
    { sprite: "semak_bulat", x: 288, y: 992 },
    { sprite: "semak_bulat", x: 128, y: 864 },
    { sprite: "semak_bulat", x: 160, y: 864 },
    { sprite: "semak_bulat", x: 96, y: 864 },
    { sprite: "batu_gunung", x: 736, y: 640 },
    { sprite: "batu_gunung", x: 704, y: 672 },
    { sprite: "batu_gunung", x: 704, y: 704 },
    { sprite: "batu_gunung", x: 768, y: 672 },
    { sprite: "bunga_teratai", x: 2688, y: 1248 },
    { sprite: "bunga_teratai", x: 2688, y: 1280 },
    { sprite: "bunga_teratai", x: 2720, y: 1280 },
    { sprite: "bunga_teratai", x: 2912, y: 1408 },
    { sprite: "bunga_teratai", x: 2912, y: 1440 },
    { sprite: "bunga_teratai", x: 2976, y: 1440 },
    { sprite: "bunga_teratai", x: 2560, y: 1504 },
    { sprite: "bunga_teratai", x: 2560, y: 1536 },
    { sprite: "bunga_teratai", x: 2624, y: 1536 },
    { sprite: "bunga_teratai", x: 3040, y: 1152 },
    { sprite: "bunga_teratai", x: 2880, y: 1728 },
    { sprite: "bunga_teratai", x: 2944, y: 1728 },
    { sprite: "bunga_teratai", x: 2912, y: 1696 },
    { sprite: "semak_pakis", x: 2112, y: 1568 },
    { sprite: "semak_pakis", x: 1984, y: 1568 },
    { sprite: "semak_pakis", x: 2688, y: 1056 },
    { sprite: "semak_pakis", x: 2752, y: 1056 },
    { sprite: "semak_pakis", x: 2816, y: 1056 },
    { sprite: "semak_pakis", x: 3008, y: 1056 },
    { sprite: "semak_pakis", x: 2944, y: 1056 },
    { sprite: "semak_pakis", x: 3072, y: 1056 },
    { sprite: "semak_pakis", x: 3136, y: 1056 },
    { sprite: "semak_pakis", x: 2560, y: 1152 },
    { sprite: "batu_gunung", x: 2432, y: 288 },
    { sprite: "batu_gunung", x: 2400, y: 224 },
    { sprite: "batu_gunung", x: 2496, y: 224 },
    { sprite: "semak_bulat", x: 768, y: 992 },
    { sprite: "semak_bulat", x: 768, y: 864 },
    { sprite: "semak_bulat", x: 768, y: 896 },
    { sprite: "semak_bulat", x: 768, y: 896 },
    { sprite: "semak_bulat", x: 768, y: 928 },
    { sprite: "semak_bulat", x: 768, y: 960 },
    { sprite: "semak_bulat", x: 768, y: 992 },
    { sprite: "semak_bulat", x: 800, y: 608 },
    { sprite: "semak_bulat", x: 800, y: 640 },
    { sprite: "semak_bulat", x: 800, y: 672 },
    { sprite: "semak_bulat", x: 800, y: 704 },
    { sprite: "semak_bulat", x: 800, y: 736, w: 64, h: 32 },
    { sprite: "semak_bulat", x: 928, y: 608 },
    { sprite: "semak_bulat", x: 928, y: 640 },
    { sprite: "semak_bulat", x: 928, y: 672 },
    { sprite: "semak_bulat", x: 928, y: 704 },
    { sprite: "semak_bulat", x: 960, y: 864 },
    { sprite: "semak_bulat", x: 960, y: 896 },
    { sprite: "semak_bulat", x: 928, y: 928 },
    { sprite: "semak_bulat", x: 928, y: 928 },
    { sprite: "semak_bulat", x: 928, y: 960 },
    { sprite: "semak_bulat", x: 928, y: 992 },
    { sprite: "semak_bulat", x: 928, y: 1024 },
    { sprite: "pohon_rindang", x: 1472, y: 288 },
    { sprite: "pohon_willow", x: 1408, y: 320 },
    { sprite: "pohon_willow", x: 1376, y: 288 },
    { sprite: "pohon_willow", x: 1312, y: 288 },
    { sprite: "pohon_pinus", x: 1472, y: 288 },
    { sprite: "pohon_pinus", x: 1376, y: 288 },
    { sprite: "pohon_pinus", x: 1344, y: 288 },
    { sprite: "pohon_pinus", x: 1248, y: 288 },
    { sprite: "pohon_pinus", x: 1216, y: 288 },
    { sprite: "pohon_pinus", x: 1184, y: 288 },
    { sprite: "pohon_pinus", x: 1152, y: 288 },
    { sprite: "pohon_pinus", x: 1056, y: 288 },
    { sprite: "pohon_pinus", x: 1024, y: 288 },
    { sprite: "pohon_pinus", x: 992, y: 288 },
    { sprite: "pohon_pinus", x: 928, y: 288 },
    { sprite: "pohon_pinus", x: 1120, y: 288 },
    { sprite: "pohon_pinus", x: 704, y: 128 },
    { sprite: "pohon_pinus", x: 672, y: 128 },
    { sprite: "pohon_pinus", x: 608, y: 96 },
    { sprite: "pohon_pinus", x: 192, y: 96 },
    { sprite: "pohon_pinus", x: 256, y: 128 },
    { sprite: "pohon_pinus", x: 288, y: 192 },
    { sprite: "pohon_pinus", x: 96, y: -32 },
    { sprite: "pohon_pinus", x: 0, y: 0 },
    { sprite: "pohon_pinus", x: -32, y: 64 },
    { sprite: "pohon_pinus", x: 32, y: 0 },
    { sprite: "pohon_pinus", x: 32, y: -32 },
    { sprite: "pohon_pinus", x: 0, y: 0 },
    { sprite: "pohon_pinus", x: 96, y: 32 },
    { sprite: "pohon_pinus", x: 96, y: 32 },
    { sprite: "pohon_pinus", x: 64, y: 64 },
    { sprite: "pohon_pinus", x: 32, y: 64 },
    { sprite: "pohon_pinus", x: 32, y: 64 },
    { sprite: "pohon_pinus", x: 32, y: 0 },
    { sprite: "pohon_pinus", x: 32, y: -32 },
    { sprite: "pohon_pinus", x: 288, y: -32 },
    { sprite: "pohon_pinus", x: 416, y: -32 },
    { sprite: "pohon_pinus", x: 448, y: -32 },
    { sprite: "pohon_pinus", x: 480, y: -32 },
    { sprite: "pohon_pinus", x: 416, y: -32 },
    { sprite: "pohon_pinus", x: 544, y: -32 },
    { sprite: "pohon_pinus", x: 512, y: 0 },
    { sprite: "pohon_pinus", x: 1472, y: -32 },
    { sprite: "pohon_pinus", x: 1472, y: 32 },
    { sprite: "pohon_pinus", x: 1472, y: 64 },
    { sprite: "pohon_pinus", x: 1472, y: 64 },
    { sprite: "pohon_pinus", x: 1632, y: -32 },
    { sprite: "pohon_pinus", x: 1632, y: 32 },
    { sprite: "pohon_pinus", x: 1632, y: 32 },
    { sprite: "pohon_pinus", x: 1632, y: 64 },
    { sprite: "pohon_pinus", x: 1632, y: 64 },
    { sprite: "pohon_pinus", x: 1632, y: 96 },
    { sprite: "tenda_kembar", x: 2336, y: 64 },
    { sprite: "api_unggun_kayu", x: 2496, y: 128 },
    { sprite: "tenda_camping", x: 2496, y: 0 },
    { sprite: "perahu_dayung", x: 2720, y: 1120 },
    { sprite: "papan_info_taman", x: 2368, y: 1088 },
    { sprite: "dermaga_perahu", x: 2848, y: 1088, w: 96, h: 64 },
    { sprite: "pohon_cemara", x: 2336, y: 448 },
    { sprite: "pohon_cemara", x: 2304, y: 416 },
    { sprite: "pohon_cemara", x: 2240, y: 384 },
    { sprite: "pohon_cemara", x: 2272, y: 448 },
    { sprite: "pohon_cemara", x: 2272, y: 480 },
    { sprite: "pohon_cemara", x: 2272, y: 544 },
    { sprite: "pohon_cemara", x: 2272, y: 576 },
    { sprite: "pohon_cemara", x: 2272, y: 608 },
    { sprite: "pohon_cemara", x: 2272, y: 608 },
    { sprite: "pohon_cemara", x: 2304, y: 384 },
    { sprite: "pohon_cemara", x: 2240, y: 384 },
    { sprite: "pohon_cemara", x: 2240, y: 352 },
    { sprite: "pohon_cemara", x: 2240, y: 288 },
    { sprite: "pohon_cemara", x: 2176, y: 288 },
    { sprite: "pohon_cemara", x: 2144, y: 288 },
    { sprite: "pohon_cemara", x: 2080, y: 288 },
    { sprite: "pohon_cemara", x: 2048, y: 256 },
    { sprite: "pohon_cemara", x: 1984, y: 256 },
    { sprite: "pohon_cemara", x: 1952, y: 288 },
    { sprite: "pohon_cemara", x: 1888, y: 256 },
    { sprite: "pohon_cemara", x: 1856, y: 224 },
    { sprite: "pohon_cemara", x: 1856, y: 224 },
    { sprite: "pohon_cemara", x: 1824, y: 224 },
    { sprite: "pohon_cemara", x: 1824, y: 192 },
    { sprite: "pohon_cemara", x: 1824, y: 192 },
    { sprite: "pohon_cemara", x: 1792, y: 160 },
    { sprite: "pohon_cemara", x: 1792, y: 128 },
    { sprite: "pohon_cemara", x: 1792, y: 96 },
    { sprite: "pohon_cemara", x: 1728, y: 32 },
    { sprite: "pohon_cemara", x: 1664, y: 32 },
    { sprite: "pohon_cemara", x: 1664, y: 0 },
    { sprite: "pohon_bulat_besar", x: 2144, y: 96 },
    { sprite: "pohon_bulat_besar", x: 2048, y: 64 },
    { sprite: "pohon_bulat_besar", x: 1984, y: 32 },
    { sprite: "pohon_bulat_besar", x: 1888, y: 32 },
    { sprite: "pohon_bulat_besar", x: 1920, y: 128 },
    { sprite: "pohon_rindang", x: 2080, y: 96 },
    { sprite: "pohon_rindang", x: 2048, y: 96 },
    { sprite: "pohon_rindang", x: 1984, y: 128 },
    { sprite: "pohon_rindang", x: 1920, y: 96 },
    { sprite: "pohon_rindang", x: 1856, y: 64 },
    { sprite: "pohon_rindang", x: 1792, y: 32 },
    { sprite: "pohon_willow", x: 2112, y: 192 },
    { sprite: "pohon_willow", x: 2176, y: 256 },
    { sprite: "pohon_willow", x: 2208, y: 288 },
    { sprite: "pohon_willow", x: 2208, y: 288 },
    { sprite: "pohon_willow", x: 2208, y: 224 },
    { sprite: "pohon_willow", x: 2176, y: 192 },
    { sprite: "pohon_willow", x: 2048, y: 160 },
    { sprite: "pohon_willow", x: 1952, y: 160 },
    { sprite: "pohon_willow", x: 1856, y: 128 },
    { sprite: "pohon_pinus", x: 1920, y: 192 },
    { sprite: "pohon_pinus", x: 1920, y: 192 },
    { sprite: "pohon_pinus", x: 1856, y: 128 },
    { sprite: "pohon_pinus", x: 1792, y: 32 },
    { sprite: "pohon_pinus", x: 1952, y: 0 },
    { sprite: "pohon_pinus", x: 2016, y: 32 },
    { sprite: "pohon_pinus", x: 1984, y: 96 },
    { sprite: "pohon_pinus", x: 1952, y: 160 },
    { sprite: "pohon_pinus", x: 2048, y: 224 },
    { sprite: "pohon_pinus", x: 2048, y: 224 },
    { sprite: "pohon_pinus", x: 1952, y: 192 },
    { sprite: "pohon_pinus", x: 1856, y: 128 },
    { sprite: "pohon_pinus", x: 1824, y: 64 },
    { sprite: "pohon_pinus", x: 2272, y: 32 },
    { sprite: "pohon_pinus", x: 2720, y: 32 },
    { sprite: "pohon_pinus", x: 2656, y: 0 },
    { sprite: "pohon_pinus", x: 2624, y: 32 },
    { sprite: "pohon_pinus", x: 2624, y: 64 },
    { sprite: "pohon_pinus", x: 2656, y: 96 },
    { sprite: "pohon_pinus", x: 3104, y: 32 },
    { sprite: "pohon_pinus", x: 3008, y: 32 },
    { sprite: "pohon_pinus", x: 2944, y: 32 },
    { sprite: "pohon_pinus", x: 3104, y: 32 },
    { sprite: "pohon_pinus", x: 3104, y: 96 },
    { sprite: "pohon_pinus", x: 3104, y: 160 },
    { sprite: "pohon_pinus", x: 3136, y: 224 },
    { sprite: "pohon_pinus", x: 3168, y: 224 },
    { sprite: "pohon_pinus", x: 2432, y: 608 },
    { sprite: "pohon_pinus", x: 2400, y: 608 },
    { sprite: "pohon_pinus", x: 2336, y: 608 },
    { sprite: "pohon_pinus", x: 2304, y: 640 },
    { sprite: "pohon_pinus", x: 2272, y: 640 },
    { sprite: "pohon_pinus", x: 2272, y: 448 },
    { sprite: "pohon_pinus", x: 2240, y: 448 },
    { sprite: "pohon_pinus", x: 2240, y: 384 },
    { sprite: "pohon_pinus", x: 2240, y: 320 },
    { sprite: "pohon_pinus", x: 2208, y: 288 },
    { sprite: "pohon_pinus", x: 2144, y: 224 },
    { sprite: "pohon_pinus", x: 2144, y: 224 },
    { sprite: "pohon_pinus", x: 2080, y: 192 },
    { sprite: "pohon_pinus", x: 2016, y: 192 },
    { sprite: "pohon_pinus", x: 1984, y: 192 },
    { sprite: "pohon_pinus", x: 1888, y: 192 },
    { sprite: "pohon_pinus", x: 1856, y: 160 },
    { sprite: "pohon_pinus", x: 2400, y: 480 },
    { sprite: "pohon_pinus", x: 2368, y: 480 },
    { sprite: "pohon_pinus", x: 2336, y: 480 },
    { sprite: "pohon_pinus", x: 2304, y: 480 },
    { sprite: "pohon_pinus", x: 2304, y: 480 },
    { sprite: "pagar_kayu_h", x: 2496, y: 672 },
    { sprite: "pagar_kayu_h", x: 2592, y: 672 },
    { sprite: "pagar_kayu_h", x: 2592, y: 544 },
    { sprite: "pagar_kayu_h", x: 2560, y: 544 },
    { sprite: "pagar_kayu_h", x: 2112, y: 0 },
    { sprite: "pagar_kayu_h", x: 2208, y: 0 },
    { sprite: "pagar_kayu_h", x: 2240, y: 0 },
    { sprite: "pagar_kayu_h", x: 2048, y: 0 },
    { sprite: "pagar_kayu_h", x: 1952, y: 0 },
    { sprite: "pagar_kayu_h", x: 1920, y: 0 },
    { sprite: "pagar_kayu_h", x: 1856, y: 0 },
    { sprite: "pagar_kayu_h", x: 1792, y: 0 },
    { sprite: "pagar_kayu_h", x: 1728, y: 0 },
    { sprite: "pagar_kayu_h", x: 1664, y: 0 },
    { sprite: "pagar_kayu_h", x: 2336, y: 0 },
    { sprite: "pagar_kayu_h", x: 2400, y: 0 },
    { sprite: "pagar_kayu_h", x: 2432, y: 0 },
    { sprite: "pagar_kayu_h", x: 2464, y: 0 },
    { sprite: "pagar_kayu_h", x: 2528, y: 0 },
    { sprite: "pagar_kayu_h", x: 2560, y: 0 },
    { sprite: "pagar_kayu_h", x: 2624, y: 0 },
    { sprite: "pagar_kayu_h", x: 2688, y: 0 },
    { sprite: "pagar_kayu_h", x: 2720, y: 0 },
    { sprite: "pagar_kayu_h", x: 2784, y: 0 },
    { sprite: "pagar_kayu_h", x: 2848, y: 0 },
    { sprite: "pagar_kayu_h", x: 2944, y: 0 },
    { sprite: "pagar_kayu_h", x: 2976, y: 0 },
    { sprite: "pagar_kayu_h", x: 3072, y: 0 },
    { sprite: "pagar_kayu_h", x: 3040, y: 0 },
    { sprite: "pagar_kayu_h", x: 3136, y: 0 },
    { sprite: "pagar_kayu_h", x: 3136, y: 0 },
    { sprite: "pagar_kayu_h", x: 3136, y: 0 },
    { sprite: "pagar_kayu_v", x: 2560, y: 480 },
    { sprite: "lampu_lalu_lintas", x: 2144, y: 800 },
    { sprite: "lampu_lalu_lintas", x: 1632, y: 448 },
    { sprite: "pagar_besi_h", x: 256, y: 960 },
    { sprite: "pagar_besi_h", x: 224, y: 960 },
    { sprite: "pagar_besi_h", x: 128, y: 960 },
    { sprite: "pagar_besi_h", x: 32, y: 960 },
    { sprite: "pagar_besi_h", x: 0, y: 960 },
    { sprite: "pagar_besi_h", x: -32, y: 960 },
    { sprite: "pagar_besi_h", x: 0, y: 736 },
    { sprite: "pagar_besi_h", x: 96, y: 736 },
    { sprite: "pagar_besi_h", x: 192, y: 736 },
    { sprite: "pagar_besi_h", x: 288, y: 736 },
    { sprite: "pagar_besi_h", x: 384, y: 736 },
    { sprite: "hydrant_pot", x: 352, y: 864 },
    { sprite: "parkir_motor_baris", x: 0, y: 800 },
    { sprite: "mobil_biru", x: 96, y: 832 },
    { sprite: "mobil_merah", x: 160, y: 832 },
    { sprite: "bangku_sampah", x: 384, y: 768 },
    { sprite: "rambu_stop", x: 544, y: 832 },
    { sprite: "lampu_jalan", x: 704, y: 576 },
    { sprite: "lampu_jalan", x: 2048, y: 1248 },
    { sprite: "lampu_jalan", x: 2208, y: 1120 },
    { sprite: "lampu_jalan", x: 2432, y: 928 },
    { sprite: "lampu_jalan", x: 1728, y: 1376 },
    { sprite: "lampu_taman", x: 2304, y: 1408 },
    { sprite: "lampu_taman", x: 2496, y: 1120 },
    { sprite: "tiang_petunjuk", x: 2784, y: 640 },
    { sprite: "rambu_stop", x: 2624, y: 704 },
    { sprite: "gerobak_es", x: 1056, y: 1504 },
    { sprite: "meja_payung_kafe", x: 1088, y: 1632 },
    { sprite: "pot_bunga_jalan", x: 1056, y: 1568 },
    { sprite: "pot_bunga_jalan", x: 1248, y: 1728 },
    { sprite: "bangku_sampah", x: 1408, y: 1664 },
    { sprite: "bangku_sampah", x: 1120, y: 1376 },
    { sprite: "pohon_pinus", x: 1376, y: 1344 },
    { sprite: "pohon_pinus", x: 1312, y: 1344 },
    { sprite: "pohon_pinus", x: 1248, y: 1344 },
    { sprite: "pohon_pinus", x: 1472, y: 1408 },
    { sprite: "pohon_pinus", x: 1472, y: 1408 },
    { sprite: "pohon_pinus", x: 1024, y: 1440 },
    { sprite: "pohon_pinus", x: 1024, y: 1504 },
    { sprite: "pohon_pinus", x: 1024, y: 1568 },
    { sprite: "pohon_pinus", x: 992, y: 1600 },
    { sprite: "pohon_pinus", x: 1024, y: 1600 },
    { sprite: "pohon_pinus", x: 1024, y: 1632 },
    { sprite: "pohon_pinus", x: 1056, y: 1664 },
    { sprite: "pohon_pinus", x: 1056, y: 1696 },
    { sprite: "pohon_pinus", x: 1088, y: 1696 },
    { sprite: "pohon_pinus", x: 1088, y: 1728 },
    { sprite: "pohon_pinus", x: 1088, y: 1728 },
    { sprite: "pohon_pinus", x: 1184, y: 1728 },
    { sprite: "pohon_pinus", x: 1216, y: 1728 },
    { sprite: "pohon_pinus", x: 1216, y: 1728 },
    { sprite: "pohon_pinus", x: 1152, y: 1696 },
    { sprite: "pohon_pinus", x: 1120, y: 1696 },
    { sprite: "pohon_pinus", x: 1056, y: 1728 },
    { sprite: "taman_bermain", x: 1248, y: 1408 },
    { sprite: "monumen_tugu", x: 384, y: 544 },
    { sprite: "gapura_komplek", x: 2656, y: 672 },
    { sprite: "papan_info_taman", x: 2592, y: 512 },
    { sprite: "pagar_kayu_h", x: 2784, y: 736 },
    { sprite: "pagar_kayu_h", x: 2880, y: 736 },
    { sprite: "pagar_kayu_h", x: 2944, y: 736 },
    { sprite: "pagar_kayu_h", x: 3008, y: 736 },
    { sprite: "pagar_kayu_h", x: 3104, y: 736 },
    { sprite: "pagar_kayu_h", x: 3136, y: 736 },
    { sprite: "pohon_pinus", x: 64, y: 96 },
    { sprite: "pohon_pinus", x: 96, y: 96 },
    { sprite: "pohon_pinus", x: 32, y: 160 },
    { sprite: "pohon_pinus", x: 0, y: 128 },
    { sprite: "pohon_pinus", x: 32, y: 32 },
    { sprite: "pohon_pinus", x: 160, y: 64 },
    { sprite: "pohon_pinus", x: 160, y: 96 },
    { sprite: "pohon_pinus", x: 160, y: 128 },
    { sprite: "pohon_pinus", x: 160, y: 192 },
    { sprite: "pohon_pinus", x: 224, y: 192 },
    { sprite: "pohon_pinus", x: 224, y: 160 },
    { sprite: "pohon_pinus", x: 224, y: 224 },
    { sprite: "pohon_pinus", x: 192, y: 256 },
    { sprite: "pohon_pinus", x: 160, y: 288 },
    { sprite: "pohon_pinus", x: 96, y: 96 },
    { sprite: "pohon_pinus", x: 64, y: 160 },
    { sprite: "pohon_pinus", x: 96, y: 192 },
    { sprite: "pohon_pinus", x: 96, y: 224 },
    { sprite: "pohon_pinus", x: 128, y: 224 },
    { sprite: "pohon_pinus", x: 96, y: 256 },
    { sprite: "pohon_pinus", x: 32, y: 256 },
    { sprite: "pohon_pinus", x: -64, y: 256 },
    { sprite: "pohon_pinus", x: -32, y: 160 },
    { sprite: "pohon_pinus", x: 96, y: 160 },
    { sprite: "pohon_pinus", x: 160, y: 192 },
    { sprite: "pohon_pinus", x: 160, y: 224 },
    { sprite: "pohon_pinus", x: 32, y: 256 },
    { sprite: "pohon_rindang", x: 256, y: 224 },
    { sprite: "pohon_rindang", x: 224, y: 192 },
    { sprite: "pohon_rindang", x: 160, y: 160 },
    { sprite: "pohon_rindang", x: 128, y: 160 },
    { sprite: "pohon_rindang", x: 0, y: 256 },
    { sprite: "pohon_rindang", x: -32, y: 256 },
    { sprite: "pohon_rindang", x: -32, y: 256 },
    { sprite: "pohon_rindang", x: 64, y: 96 },
    { sprite: "pohon_rindang", x: 32, y: 0 },
    { sprite: "pohon_rindang", x: 0, y: 0 },
    { sprite: "pohon_rindang", x: 0, y: 96 },
    { sprite: "pohon_rindang", x: 0, y: 160 },
    { sprite: "pohon_rindang", x: 64, y: 224 },
    { sprite: "pohon_rindang", x: 64, y: 224 },
    { sprite: "pohon_rindang", x: 64, y: 256 },
    { sprite: "pohon_rindang", x: 32, y: 288 },
    { sprite: "pohon_rindang", x: 0, y: 288 },
    { sprite: "pohon_rindang", x: -64, y: 160 },
    { sprite: "pohon_rindang", x: -32, y: 0 },
    { sprite: "pohon_rindang", x: 64, y: 96 },
    { sprite: "pohon_pinus", x: 1184, y: -32 },
    { sprite: "pohon_pinus", x: 1088, y: -32 },
    { sprite: "pohon_pinus", x: 960, y: 32 },
    { sprite: "pohon_pinus", x: 928, y: 32 },
    { sprite: "pohon_pinus", x: 960, y: -32 },
    { sprite: "pohon_pinus", x: 1024, y: 0 },
    { sprite: "pohon_pinus", x: 1024, y: 32 },
    { sprite: "pohon_pinus", x: 960, y: 64 },
    { sprite: "pohon_pinus", x: 960, y: 96 },
    { sprite: "pohon_pinus", x: 960, y: 96 },
    { sprite: "pohon_pinus", x: 960, y: 96 },
    { sprite: "pohon_pinus", x: 1152, y: -32 },
    { sprite: "pohon_pinus", x: 1184, y: 0 },
    { sprite: "pohon_pinus", x: 1120, y: 64 },
    { sprite: "pohon_pinus", x: 1088, y: 32 },
    { sprite: "pohon_pinus", x: 992, y: 0 },
    { sprite: "pohon_pinus", x: 960, y: -32 },
    { sprite: "pohon_pinus", x: 1216, y: -32 },
    { sprite: "pohon_pinus", x: 1312, y: -32 },
    { sprite: "pohon_pinus", x: 1280, y: 0 },
    { sprite: "pohon_pinus", x: 1248, y: 0 },
    { sprite: "pohon_pinus", x: 1408, y: 0 },
    { sprite: "pohon_pinus", x: 1408, y: 0 },
    { sprite: "pohon_pinus", x: 1312, y: 64 },
    { sprite: "pohon_pinus", x: 1376, y: -32 },
    { sprite: "pohon_pinus", x: 1440, y: -32 },
    { sprite: "pohon_pinus", x: 1376, y: 0 },
    { sprite: "pohon_pinus", x: 1248, y: -32 },
    { sprite: "pohon_pinus", x: 1056, y: -32 },
    { sprite: "pohon_pinus", x: 960, y: -32 },
    { sprite: "pohon_pinus", x: 960, y: -32 },
    { sprite: "pohon_pinus", x: 800, y: -32 },
    { sprite: "pohon_pinus", x: 768, y: -32 },
    { sprite: "pohon_pinus", x: 704, y: -32 },
    { sprite: "pohon_pinus", x: 672, y: -64 },
    { sprite: "pohon_pinus", x: 448, y: -64 },
    { sprite: "pohon_pinus", x: 384, y: -64 },
    { sprite: "pohon_pinus", x: 288, y: -32 },
    { sprite: "pohon_pinus", x: 288, y: -32 },
    { sprite: "pohon_pinus", x: 384, y: -32 },
    { sprite: "pohon_pinus", x: 384, y: -32 },
    { sprite: "pohon_pinus", x: 704, y: -32 },
    { sprite: "pohon_pinus", x: 640, y: -32 },
    { sprite: "pohon_pinus", x: 544, y: -32 },
    { sprite: "pohon_pinus", x: 2176, y: -32 },
    { sprite: "pohon_pinus", x: 2240, y: -32 },
    { sprite: "pohon_pinus", x: 2336, y: -32 },
    { sprite: "pohon_pinus", x: 2304, y: -32 },
    { sprite: "pohon_pinus", x: 2304, y: 0 },
  ],

  // 6. AMBIENT NPC (IDLE ONLY)
  ambientNPCs: [
    { id: "w_cowok_1", sprite: "warga_cowok_1", x: 576, y: 544, dir: "down", label: "Mahasiswa UPI", chat: "Halaman Kampus UPI adem banget ya kak." },
    { id: "w_cewek_1", sprite: "warga_cewek_1", x: 250, y: 780, dir: "right", label: "Mahasiswi UPI", chat: "Ayo buruan, ada kuliah di FPMIPA!" },
    { id: "w_cowok_2", sprite: "warga_cowok_2", x: 2000, y: 1170, dir: "right", label: "Pelari CFD", chat: "Udah muterin danau berapa kali bro?" },
    { id: "w_cewek_2", sprite: "warga_cewek_2", x: 2528, y: 1024, dir: "left", label: "Pelari Pagi", chat: "Semangat lari paginya! Udara danau seger banget." },
    { id: "w_cowok_3", sprite: "warga_cowok_3", x: 1830, y: 1005, dir: "down", label: "Barista", chat: "Beli Gacoan apa Chatime dulu nih?" },
    { id: "w_cowok_4", sprite: "warga_cowok_4", x: 2112, y: 1024, dir: "left", label: "Karyawan Batik", chat: "Halo! Cari Azrahstore ya? Itu gedungnya di sebelah." },
    { id: "w_cewek_4", sprite: "warga_cewek_4", x: 1376, y: 1088, dir: "right", label: "Warga Kota", chat: "Di sini ruko sama minimarketnya lengkap banget." },
    { id: "w_cowok_5", sprite: "warga_cowok_5", x: 1100, y: 1240, dir: "down", label: "Bapak Kompleks", chat: "Mari mampir ke Masjid Al-Ikhlas." },
    { id: "w_cewek_5", sprite: "warga_cewek_5", x: 300, y: 1222, dir: "right", label: "Ibu Kompleks", chat: "Ehh nak Azzam/Ruhan, baru pulang ya?" },
    { id: "w_cewek_3", sprite: "warga_cewek_3", x: 734, y: 1675, dir: "up", label: "Siswi SMA", chat: "Bel masuk kelas L-Shape sebentar lagi bunyi nih." },
    { id: "npc_5rrb", sprite: "warga_cewek_4", x: 1536, y: 736, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_5us1", sprite: "warga_cewek_4", x: 2496, y: 1024, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_5zm6", sprite: "warga_cewek_5", x: 1504, y: 1248, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_63yo", sprite: "warga_cewek_3", x: 288, y: 768, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_662o", sprite: "warga_cewek_1", x: 1152, y: 768, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_69lz", sprite: "warga_cowok_5", x: 1216, y: 1216, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_6asj", sprite: "warga_cowok_5", x: 1216, y: 1248, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_6dbh", sprite: "warga_cowok_4", x: 1184, y: 1248, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_6gmq", sprite: "warga_cowok_1", x: 1824, y: 768, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_6kfy", sprite: "warga_cowok_1", x: 1984, y: 1472, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_6lr1", sprite: "warga_cewek_1", x: 2016, y: 1472, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_6oex", sprite: "warga_cowok_2", x: 2272, y: 1216, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_cq3c", sprite: "warga_cewek_2", x: 1280, y: 1664, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_cr4l", sprite: "warga_cewek_3", x: 1312, y: 1664, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_cswq", sprite: "warga_cewek_2", x: 704, y: 1696, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_cvtg", sprite: "warga_cewek_1", x: 800, y: 1760, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
    { id: "npc_cy65", sprite: "warga_cowok_1", x: 832, y: 1760, dir: "down", label: "Warga Kota", chat: "Halo! Cuaca hari ini cerah banget ya." },
  ],
};

// Ukuran render proporsional default untuk seluruh 45 props & 13 jalan modular
export const PROP_DEFAULT_SIZES = {
  // Props dasar (8)
  pohon_rindang: { w: 74, h: 92 },
  pohon_pinus: { w: 66, h: 98 },
  semak_bunga: { w: 58, h: 33 },
  lampu_jalan: { w: 24, h: 84 },
  bangku_sampah: { w: 82, h: 38 },
  motor_parkir: { w: 54, h: 38 },
  tiang_petunjuk: { w: 44, h: 62 },
  hydrant_pot: { w: 46, h: 34 },
  pos_ronda: { w: 96, h: 96 },
  halte_bus: { w: 128, h: 96 },
  // Arsitektur, Jembatan & Pagar (7) — exact 32/64/128px grid multiples!
  jembatan_batu_h: { w: 128, h: 128 },
  jembatan_batu_v: { w: 128, h: 128 },
  tangga_batu: { w: 96, h: 96 },
  pagar_kayu_h: { w: 96, h: 32 },
  pagar_kayu_v: { w: 32, h: 96 },
  pagar_besi_h: { w: 96, h: 64 },
  dinding_tebing: { w: 128, h: 64 },
  // Monumen, Taman Bermain, Camping, Dermaga & Kendaraan (15)
  monumen_tugu: { w: 136, h: 138 },
  taman_bermain: { w: 210, h: 119 },
  tenda_camping: { w: 146, h: 115 },
  dermaga_perahu: { w: 154, h: 102 },
  mobil_merah: { w: 92, h: 63 },
  mobil_biru: { w: 86, h: 65 },
  lampu_lalu_lintas: { w: 26, h: 94 },
  gerobak_es: { w: 74, h: 84 },
  gapura_komplek: { w: 126, h: 92 },
  pohon_willow: { w: 84, h: 92 },
  pohon_sakura: { w: 86, h: 90 },
  taman_bunga: { w: 96, h: 68 },
  pagar_kayu: { w: 108, h: 34 },
  batu_gunung: { w: 80, h: 61 },
  bunga_teratai: { w: 74, h: 48 },
  // Extra Flora, Danau, Gunung & Jalanan (15)
  pohon_bulat_besar: { w: 92, h: 104 },
  pohon_cemara: { w: 68, h: 112 },
  pohon_palem: { w: 86, h: 114 },
  semak_bulat: { w: 64, h: 52 },
  semak_pakis: { w: 72, h: 52 },
  papan_info_taman: { w: 66, h: 74 },
  lampu_taman: { w: 28, h: 76 },
  tenda_kembar: { w: 132, h: 84 },
  perahu_dayung: { w: 88, h: 58 },
  dermaga_kayu: { w: 108, h: 64 },
  rambu_stop: { w: 34, h: 74 },
  pot_bunga_jalan: { w: 50, h: 60 },
  meja_payung_kafe: { w: 96, h: 90 },
  parkir_motor_baris: { w: 92, h: 72 },
  api_unggun_kayu: { w: 88, h: 66 },
};

function buildGlobalPortalsFromConfig() {
  const portals = [];
  for (const b of MAP_CONFIG.buildings) {
    if (!b.portal) continue;
    const pw = 48;
    const ph = 24;
    const px = Math.round(b.x + b.w / 2 - pw / 2);
    const py = Math.round((b.collY + b.collH) + 2);
    portals.push({
      id: `enter_${b.id}`,
      x: px,
      y: py,
      w: pw,
      h: ph,
      targetMap: b.portal.target,
      spawnX: b.portal.spawnX,
      spawnY: b.portal.spawnY,
      label: `Masuk ${(b.label || b.id).split(' (')[0]}`,
      color: b.id === 'rumah_ruhana' ? '#AC92EC' : '#5D9CEC',
    });
  }
  return portals;
}

function createMapDefinitions() {
  return {
    // =========================================================================
    // 1. GLOBAL MAP (Terikat penuh pada MAP_CONFIG)
    // =========================================================================
    global_map: {
      id: 'global_map',
      title: 'Kota Kita — Global Map',
      width: MAP_CONFIG.width,
      height: MAP_CONFIG.height,
      isInterior: false,
      zones: [
        { name: 'Kampus UPI', x: 0, y: 0, w: 850, h: 850 },
        { name: 'Residential & School District', x: 0, y: 970, w: 1540, h: 830 },
        { name: 'Pasteur — Rumah Ocid', x: 1660, y: 0, w: 530, h: 500 },
        { name: 'Gunung Batu Highlands', x: 2190, y: 0, w: 1010, h: 840 },
        { name: 'Commercial & City Center', x: 940, y: 500, w: 1260, h: 650 },
        { name: 'CFD & Danau Bekasi', x: 1680, y: 1150, w: 1520, h: 650 },
      ],
      portals: buildGlobalPortalsFromConfig(),
      props: [],
      staticColliders: [],
      // NPC Utama cerita (Visual Novel Dialog)
      npcs: [
        {
          id: 'warung_vendor',
          sprite: 'npc_warung_vendor',
          name: 'Abang Jajan',
          x: 2400,
          y: 788,
          dialog: {
            text: 'Halo kak! Dubay Chuwi Kuki hangat khusus Jumat, Sempol 20 tusuk, sama Cimory Tiramisu ready semua nih!',
            choices: [
              { label: 'Beli Dubay Chuwi Kuki', reply: 'Siap! Ini Dubay Chuwi Kuki paling renyah buat Ruhana!', giveItem: 'dubay_cookie', love: 2 },
              { label: 'Beli Dimsum Mentai', reply: 'Mantap! Dimsum Mentai anti-ngambek sudah masuk tas ya!', giveItem: 'dimsum_mentai', love: 2 },
              { label: 'Lihat-lihat dulu bang', reply: 'Oke siap, mampir lagi ya!' },
            ],
          },
        },
        {
          id: 'teteh_kantor',
          sprite: 'npc_teteh_kantor',
          name: 'Teteh Kantor',
          x: 2048,
          y: 788,
          dialog: {
            text: 'Wah Azzam kerjanya rapi dan cepet banget hari ini di Azrahstore, keren deh!',
            choices: [
              { label: 'Makasih teh, biasa aja kok', reply: 'Sama-sama Zam! Eh itu di belakang kayaknya ada yang mulai cemburu tuh haha.', love: 1 },
              { label: 'Hehe makasih, izin pamit dulu!', reply: 'Oke hati-hati di jalan ya!' },
            ],
          },
        },
        {
          id: 'ocid',
          sprite: 'npc_ocid',
          name: 'Ocid (Pasteur)',
          x: 1760,
          y: 496,
          dialog: {
            text: 'Zam! Mabar bentar yuk di rumahku di Pasteur, tapi jangan sampai telat bales chat Ruhana lagi ya haha!',
            choices: [
              { label: 'Bentar doang ya Cid!', reply: 'Gas! Nanti kalau HP bunyi langsung bales biar gak dapet balasan "Y".' },
              { label: 'Lagi nemenin Ruhana nih', reply: 'Cieeee, mantap lah! Salam buat Ruhana ya!', love: 2 },
            ],
          },
        },
        {
          id: 'cfd_runner',
          sprite: 'npc_cfd_runner',
          name: 'Pelari CFD',
          x: 2100,
          y: 1250,
          dialog: {
            text: 'Semangat jogging CFD-nya! Katanya ada yang kalah lomba bangun subuh 4-0 ya?',
            choices: [
              { label: 'Haha iya, besok balas!', reply: 'Keren! Habis jogging enak tuh duduk santai di pinggir Danau Bekasi.' },
              { label: 'Yeuu sok tau deh!', reply: 'Waduh ampun deh, lanjut lari dulu ya!' },
            ],
          },
        },
        {
          id: 'fulan',
          sprite: 'npc_fulan',
          name: 'Fulan (?)',
          x: 3110,
          y: 560,
          dialog: {
            text: '... (Siluet hitam bertanda tanya dari masa lalu di sudut tersembunyi Gunung Batu. Tidak ada yang perlu dibahas lagi.)',
            choices: [
              { label: 'Skip, fokus ke cerita kita!', reply: '(Siluet Fulan hanya terdiam lalu memudar di angin Gunung Batu.)', love: 3 },
            ],
          },
        },
      ],
      ambientNpcs: MAP_CONFIG.ambientNPCs.map((a) => ({
        ...a,
        name: a.label,
        barks: [a.chat],
        isAmbient: true,
        bubbleText: '',
        bubbleTimer: 0,
        barkIdx: 0,
      })),
    },

    // =========================================================================
    // 2. INTERIOR: RUMAH RUHANA
    // =========================================================================
    rumah_ruhana: {
      id: 'rumah_ruhana',
      title: 'Rumah Ruhana (1 Lantai)',
      width: 760,
      height: 540,
      isInterior: true,
      zones: [
        { name: 'Rumah Ruhana — Kamar Ruhana', x: 20, y: 20, w: 220, h: 220 },
        { name: 'Rumah Ruhana — Kamar Adik', x: 250, y: 20, w: 270, h: 220 },
        { name: 'Rumah Ruhana — Halaman Pengajian', x: 530, y: 20, w: 210, h: 500 },
        { name: 'Rumah Ruhana — Kamar Umi & Dapur', x: 20, y: 250, w: 500, h: 270 },
      ],
      portals: [
        {
          id: 'exit_rumah_ruhana',
          x: 254,
          y: 492,
          w: 56,
          h: 26,
          targetMap: 'global_map',
          spawnX: 208,
          spawnY: 1236,
          label: 'Keluar ke Kota',
          color: '#AC92EC',
        },
      ],
      props: [
        { id: 'rr_bed', tile: 'prop_bed', x: 46, y: 78, w: 56, h: 78, collider: { dx: 4, dy: 24, dw: 48, dh: 48 } },
        { id: 'rr_desk', tile: 'prop_study_desk', x: 122, y: 82, w: 80, h: 68, collider: { dx: 4, dy: 22, dw: 72, dh: 40 } },
        { id: 'rr_bed_adik', tile: 'prop_bed', x: 272, y: 78, w: 52, h: 74, collider: { dx: 4, dy: 22, dw: 44, dh: 46 } },
        { id: 'rr_stove', tile: 'prop_kitchen_stove', x: 325, y: 285, w: 88, h: 62, collider: { dx: 4, dy: 20, dw: 80, dh: 38 } },
        { id: 'rr_fridge', tile: 'prop_fridge', x: 422, y: 265, w: 44, h: 82, collider: { dx: 4, dy: 30, dw: 36, dh: 48 } },
        { id: 'rr_dining', tile: 'prop_dining_table', x: 355, y: 385, w: 102, h: 68, collider: { dx: 6, dy: 22, dw: 90, dh: 40 } },
        { id: 'rr_plant_1', tile: 'prop_plant', x: 680, y: 95, w: 32, h: 48, collider: { dx: 6, dy: 26, dw: 20, dh: 18 } },
        { id: 'rr_plant_2', tile: 'prop_plant', x: 680, y: 420, w: 32, h: 48, collider: { dx: 6, dy: 26, dw: 20, dh: 18 } },
      ],
      staticColliders: [
        { x: 0, y: 0, w: 760, h: 52 },
        { x: 0, y: 0, w: 24, h: 540 },
        { x: 736, y: 0, w: 24, h: 540 },
        { x: 0, y: 518, w: 250, h: 22 },
        { x: 314, y: 518, w: 446, h: 22 },
        { x: 236, y: 52, w: 14, h: 170 },
        { x: 24, y: 215, w: 96, h: 14 },
        { x: 180, y: 215, w: 70, h: 14 },
        { x: 516, y: 52, w: 16, h: 188 },
        { x: 516, y: 318, w: 16, h: 200 },
      ],
      npcs: [
        {
          id: 'umi_ruhana',
          sprite: 'npc_umi_ruhana',
          name: 'Umi (Ruhana)',
          x: 118,
          y: 360,
          dialog: {
            text: 'Assalamualaikum nak! Umi lagi masak di dapur, jangan lupa bawa bekal dan salam buat Azzam ya.',
            choices: [
              { label: 'Siap Umi, makasih ya!', reply: 'Hati-hati di jalan, kalau pulang sekolah jangan kemalaman ya.', love: 2 },
              { label: 'Bantu siapin bekal dong Mi', reply: 'Alhamdulillah rajin banget anak Umi! Ini Cimory Tiramisu buat bekal.', giveItem: 'cimory_tiramisu', love: 3 },
            ],
          },
        },
        {
          id: 'abi_ruhana',
          sprite: 'npc_abi_ruhana',
          name: 'Abi (Ruhana)',
          x: 245,
          y: 350,
          dialog: {
            text: 'Mau berangkat ya? Jangan lupa berdoa dulu. Halaman pengajian samping juga sudah rapi buat nanti sore.',
            choices: [{ label: 'Iya Bi, pamit dulu ya!', reply: 'Waalaikumsalam, jaga diri baik-baik ya nak.', love: 2 }],
          },
        },
        {
          id: 'khansa',
          sprite: 'npc_khansa',
          name: 'Khansa (Adik)',
          x: 358,
          y: 156,
          dialog: {
            text: 'Kak Haan! Nanti kalau beli Sempol atau Dubay Kuki sisain buat Khansa dong!',
            choices: [
              { label: 'Oke nanti kakak beliin!', reply: 'Yeayy makasih kak!!', love: 1 },
              { label: 'Belajar dulu kelas 6 SD!', reply: 'Hehe siap kak, ini lagi ngerjain PR kok!' },
            ],
          },
        },
        {
          id: 'syafiq',
          sprite: 'npc_syafiq',
          name: 'Syafiq (Adik)',
          x: 416,
          y: 168,
          dialog: {
            text: 'Kak Azzam mana? Kemarin katanya mau main bareng lagi!',
            choices: [{ label: 'Ada nih, salam buat Syafiq!', reply: 'Asik! Jangan lupa ajak Ubay juga ya kak.' }],
          },
        },
        {
          id: 'ubay',
          sprite: 'npc_ubay',
          name: 'Ubay (Bungsu)',
          x: 468,
          y: 162,
          dialog: {
            text: 'Kakaaak! Ubay mau ikut jalan-jalan ke danau!',
            choices: [{ label: 'Ubay di rumah sama Umi dulu ya', reply: 'Oke deh, tapi bawa pulang jajanan yaa!' }],
          },
        },
      ],
    },

    // =========================================================================
    // 3. INTERIOR: RUMAH AZZAM LANTAI 1
    // =========================================================================
    rumah_azzam_lt1: {
      id: 'rumah_azzam_lt1',
      title: 'Rumah Azzam — Lantai 1',
      width: 640,
      height: 460,
      isInterior: true,
      zones: [
        { name: 'Rumah Azzam Lt.1 — Kamar Umi', x: 20, y: 20, w: 220, h: 420 },
        { name: 'Rumah Azzam Lt.1 — Dapur & Taman', x: 240, y: 20, w: 380, h: 420 },
      ],
      portals: [
        {
          id: 'stairs_up_azzam',
          x: 288,
          y: 66,
          w: 64,
          h: 32,
          targetMap: 'rumah_azzam_lt2',
          spawnX: 318,
          spawnY: 385,
          label: 'Tangga ke Lt. 2',
          color: '#5D9CEC',
        },
        {
          id: 'exit_rumah_azzam',
          x: 292,
          y: 412,
          w: 56,
          h: 26,
          targetMap: 'global_map',
          spawnX: 608,
          spawnY: 1236,
          label: 'Keluar ke Kota',
          color: '#5D9CEC',
        },
      ],
      props: [
        { id: 'ra1_bed', tile: 'prop_bed', x: 52, y: 92, w: 56, h: 78, collider: { dx: 4, dy: 24, dw: 48, dh: 48 } },
        { id: 'ra1_stove', tile: 'prop_kitchen_stove', x: 418, y: 80, w: 88, h: 62, collider: { dx: 4, dy: 20, dw: 80, dh: 38 } },
        { id: 'ra1_fridge', tile: 'prop_fridge', x: 518, y: 66, w: 44, h: 82, collider: { dx: 4, dy: 30, dw: 36, dh: 48 } },
        { id: 'ra1_dining', tile: 'prop_dining_table', x: 426, y: 210, w: 102, h: 68, collider: { dx: 6, dy: 22, dw: 90, dh: 40 } },
        { id: 'ra1_plant', tile: 'prop_plant', x: 556, y: 342, w: 34, h: 50, collider: { dx: 6, dy: 26, dw: 22, dh: 18 } },
      ],
      staticColliders: [
        { x: 0, y: 0, w: 640, h: 52 },
        { x: 0, y: 0, w: 24, h: 460 },
        { x: 616, y: 0, w: 24, h: 460 },
        { x: 0, y: 438, w: 286, h: 22 },
        { x: 352, y: 438, w: 288, h: 22 },
        { x: 222, y: 52, w: 14, h: 170 },
      ],
      npcs: [
        {
          id: 'umi_azzam',
          sprite: 'npc_umi_azzam',
          name: 'Umi (Azzam)',
          x: 138,
          y: 268,
          dialog: {
            text: 'Zam, nanti tolong bantu Umi jemur baju di balkon lantai 2 ya! Eh itu Ruhana juga ikut main?',
            choices: [
              { label: 'Siap Mi, langsung ke atas!', reply: 'Makasih ya Zam, anak sholeh! Jangan lupa bangun sebelum subuh juga biar gak kalah 4-0 lagi haha.', love: 2 },
              { label: 'Iya Mi, salam dari Ruhana', reply: 'Waalaikumsalam, sering-sering main ke sini ya nak!' },
            ],
          },
        },
      ],
    },

    // =========================================================================
    // 4. INTERIOR: RUMAH AZZAM LANTAI 2
    // =========================================================================
    rumah_azzam_lt2: {
      id: 'rumah_azzam_lt2',
      title: 'Rumah Azzam — Lantai 2',
      width: 680,
      height: 460,
      isInterior: true,
      zones: [
        { name: 'Rumah Azzam Lt.2 — Kamar Azzam', x: 20, y: 20, w: 230, h: 420 },
        { name: 'Rumah Azzam Lt.2 — Ruang TV & Abi', x: 250, y: 20, w: 210, h: 420 },
        { name: 'Rumah Azzam Lt.2 — Balkon Jemuran', x: 460, y: 20, w: 200, h: 420 },
      ],
      portals: [
        {
          id: 'stairs_down_azzam',
          x: 288,
          y: 408,
          w: 64,
          h: 30,
          targetMap: 'rumah_azzam_lt1',
          spawnX: 318,
          spawnY: 122,
          label: 'Turun ke Lt. 1',
          color: '#5D9CEC',
        },
      ],
      props: [
        { id: 'ra2_bed', tile: 'prop_bed', x: 42, y: 80, w: 54, h: 76, collider: { dx: 4, dy: 24, dw: 46, dh: 46 } },
        { id: 'ra2_pc', tile: 'prop_coding_pc', x: 112, y: 84, w: 108, h: 76, collider: { dx: 6, dy: 28, dw: 96, dh: 44 }, label: 'Setup Ngoding' },
        { id: 'ra2_chair', tile: 'prop_gaming_chair', x: 148, y: 162, w: 38, h: 56, collider: { dx: 6, dy: 26, dw: 26, dh: 24 } },
        { id: 'ra2_bed_abi', tile: 'prop_bed', x: 295, y: 80, w: 54, h: 76, collider: { dx: 4, dy: 24, dw: 46, dh: 46 } },
        { id: 'ra2_balcony', tile: 'tile_laundry_balcony', x: 478, y: 84, w: 172, h: 126, collider: { dx: 10, dy: 16, dw: 152, dh: 78 }, label: 'Balkon Jemuran' },
      ],
      staticColliders: [
        { x: 0, y: 0, w: 680, h: 52 },
        { x: 0, y: 0, w: 24, h: 460 },
        { x: 656, y: 0, w: 24, h: 460 },
        { x: 0, y: 438, w: 284, h: 22 },
        { x: 356, y: 438, w: 324, h: 22 },
        { x: 236, y: 52, w: 14, h: 195 },
        { x: 458, y: 52, w: 14, h: 188 },
        { x: 458, y: 332, w: 14, h: 108 },
      ],
      npcs: [
        {
          id: 'abi_azzam',
          sprite: 'npc_abi_azzam',
          name: 'Abi (Azzam)',
          x: 375,
          y: 195,
          dialog: {
            text: 'Lagi ngoding lagi Zam? Jangan lupa istirahat dan bantu Umi di balkon jemuran sebelah ya.',
            choices: [
              { label: 'Siap Bi, ini mau jemur baju!', reply: 'Bagus, jemuran jangan sampai kehujanan lagi ya.', love: 2 },
              { label: 'Lagi bikin game buat Ruhana Bi!', reply: 'Wah mantap sekali! Lanjutkan nak!', love: 3 },
            ],
          },
        },
      ],
    },

    // =========================================================================
    // 5. INTERIOR: SEKOLAH RUHANA (Bentuk L)
    // =========================================================================
    sekolah_ruhana: {
      id: 'sekolah_ruhana',
      title: 'Sekolah Ruhana (Bentuk L)',
      width: 780,
      height: 560,
      isInterior: true,
      isLShape: true,
      zones: [
        { name: 'Sekolah — Ruang Kelas Utama', x: 20, y: 20, w: 480, h: 270 },
        { name: 'Sekolah — Lorong Belokan L', x: 480, y: 20, w: 280, h: 520 },
      ],
      portals: [
        {
          id: 'exit_sekolah',
          x: 574,
          y: 510,
          w: 58,
          h: 26,
          targetMap: 'global_map',
          spawnX: 752,
          spawnY: 1648,
          label: 'Keluar ke Kota',
          color: '#5D9CEC',
        },
      ],
      props: [
        { id: 'sc_podium', tile: 'prop_podium', x: 64, y: 84, w: 36, h: 58, collider: { dx: 4, dy: 24, dw: 28, dh: 30 } },
        { id: 'sc_desk1', tile: 'prop_school_desk_1', x: 145, y: 108, w: 54, h: 52, collider: { dx: 4, dy: 16, dw: 46, dh: 30 } },
        { id: 'sc_desk2', tile: 'prop_school_desk_2', x: 235, y: 108, w: 68, h: 52, collider: { dx: 4, dy: 16, dw: 60, dh: 30 } },
        { id: 'sc_desk3', tile: 'prop_school_desk_1', x: 145, y: 185, w: 54, h: 52, collider: { dx: 4, dy: 16, dw: 46, dh: 30 } },
        { id: 'sc_desk4', tile: 'prop_school_desk_2', x: 235, y: 185, w: 68, h: 52, collider: { dx: 4, dy: 16, dw: 60, dh: 30 } },
        { id: 'sc_plant', tile: 'prop_plant', x: 695, y: 92, w: 34, h: 50, collider: { dx: 6, dy: 26, dw: 22, dh: 18 } },
      ],
      staticColliders: [
        { x: 0, y: 0, w: 780, h: 54 },
        { x: 0, y: 0, w: 24, h: 295 },
        { x: 756, y: 0, w: 24, h: 560 },
        { x: 0, y: 284, w: 486, h: 276 },
        { x: 486, y: 536, w: 88, h: 24 },
        { x: 634, y: 536, w: 146, h: 24 },
      ],
      npcs: [
        {
          id: 'bina',
          sprite: 'npc_bina',
          name: 'Bina (Bestie)',
          x: 360,
          y: 140,
          dialog: {
            text: 'Haaann! Pulang sekolah jadi dibeliin Gacoan sama Chatime nggak nih sama Kak Azzam?',
            choices: [
              { label: 'Jadi dong, buat sekelas!', reply: 'Wihiiiy terbaik emang Kak Azzam! Bilangin makasih ya!', love: 2 },
              { label: 'Hehe rahasia dong Bin!', reply: 'Cieeee senyum-senyum sendiri nih!' },
            ],
          },
        },
        {
          id: 'dini',
          sprite: 'npc_dini',
          name: 'Dini',
          x: 418,
          y: 196,
          dialog: {
            text: 'Assalamualaikum Haan, catatan pelajaran hari ini udah lengkap? Nanti kita jajan bareng ya.',
            choices: [{ label: 'Udah Din, yuk nanti ke kantin!', reply: 'Siap, jangan lupa Dubay Chuwi Kuki hari Jumat!' }],
          },
        },
        {
          id: 'hanun',
          sprite: 'npc_hanun',
          name: 'Hanun',
          x: 356,
          y: 242,
          dialog: {
            text: 'Haan, tadi ada Ust. Fashelwash lewat lorong sebelah lagi caper tuh, hati-hati ya haha!',
            choices: [{ label: 'Yeuu malesin banget sih!', reply: 'Haha bener kan, mending langsung roasting aja kalau nyapa!' }],
          },
        },
        {
          id: 'ustadzah',
          sprite: 'npc_ustadzah',
          name: 'Ustadzah',
          x: 112,
          y: 192,
          dialog: {
            text: 'Semangat belajarnya ya anak-anak. Jaga adab dan jangan lupa murojaah di rumah.',
            choices: [{ label: 'Baik Ustadzah, terima kasih!', reply: 'Barakallahu fiikum, sukses terus ya.' }],
          },
        },
        {
          id: 'ust_fashelwash',
          sprite: 'npc_ust_fashelwash',
          name: 'Ust. Fashelwash',
          x: 645,
          y: 355,
          dialog: {
            text: 'Ehem... pagi yang cerah ya, kayak wajah saya habis cuci muka pakai facial wash baru nih~',
            choices: [
              { label: 'Yeuu! Dihh caper banget!', reply: 'Lho kok di-roasting sih?! Padahal saya cuma mau pamer glowing...', love: 3 },
              { label: 'Permisi pak, mau lewat!', reply: 'Eits buru-buru amat, nggak mau tanya merek sabun mukanya dulu?' },
            ],
          },
        },
      ],
    },
  };
}

export class WorldMap {
  constructor() {
    this.maps = createMapDefinitions();
    this.currentMapId = 'global_map';
    this.current = this.maps.global_map;
    this.waterCache = new WaterShorelineCache();
  }

  get width() {
    return this.current.width;
  }

  get height() {
    return this.current.height;
  }

  get npcs() {
    return this.current.npcs;
  }

  get portals() {
    return this.current.portals;
  }

  setMap(mapId) {
    if (!this.maps[mapId]) return false;
    this.currentMapId = mapId;
    this.current = this.maps[mapId];
    return true;
  }

  getZoneName(x, y) {
    for (const z of this.current.zones) {
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        return z.name;
      }
    }
    return this.current.title;
  }

  checkPortal(x, y) {
    for (const p of this.current.portals) {
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        return p;
      }
    }
    return null;
  }

  updateAmbient(dt) {
    const list = this.current.ambientNpcs;
    if (!list) return;
    for (const a of list) {
      if (a.bubbleTimer > 0) {
        a.bubbleTimer -= dt;
        if (a.bubbleTimer <= 0) {
          a.bubbleTimer = 0;
          a.bubbleText = '';
        }
      }
    }
  }

  triggerAmbientChat(ambientNpc) {
    const barks = ambientNpc.barks || [ambientNpc.chat || 'Halo!'];
    ambientNpc.bubbleText = barks[ambientNpc.barkIdx % barks.length];
    ambientNpc.barkIdx += 1;
    ambientNpc.bubbleTimer = 3.2;
  }

  _isOnWalkableCrossing(cx, cy) {
    // Cek apakah titik berada di atas Jembatan, Jalan Raya, atau ubin jembatan/jalan modular
    for (const br of MAP_CONFIG.bridges) {
      if (cx >= br.x && cx <= br.x + br.w && cy >= br.y && cy <= br.y + br.h) {
        return true;
      }
    }
    for (const rd of MAP_CONFIG.roads) {
      if (cx >= rd.x && cx <= rd.x + rd.w && cy >= rd.y && cy <= rd.y + rd.h) {
        return true;
      }
    }
    for (const gt of MAP_CONFIG.groundTiles || []) {
      if (
        (gt.sprite.startsWith('road_') || gt.sprite.startsWith('jembatan_') || gt.sprite.startsWith('dermaga_')) &&
        cx >= gt.x && cx <= gt.x + (gt.w || 128) &&
        cy >= gt.y && cy <= gt.y + (gt.h || 128)
      ) {
        return true;
      }
    }
    return false;
  }

  collides(cx, cy, halfW, halfH) {
    const left = cx - halfW;
    const right = cx + halfW;
    const top = cy - halfH;
    const bottom = cy + halfH;

    if (this.currentMapId === 'global_map') {
      // 1. Kolisi Bangunan dari MAP_CONFIG.buildings
      for (const b of MAP_CONFIG.buildings) {
        if (
          right > b.collX &&
          left < b.collX + b.collW &&
          bottom > b.collY &&
          top < b.collY + b.collH
        ) {
          return true;
        }
      }

      // 2. Kolisi Sungai & Danau organik (sesuai siluet tepian air + ubin tile_water_lake)
      if (!this._isOnWalkableCrossing(cx, cy)) {
        this.waterCache.ensureBuilt(MAP_CONFIG, true);
        if (
          this.waterCache.isPointInWater(cx, cy) ||
          this.waterCache.isPointInWater(left, top) ||
          this.waterCache.isPointInWater(right, top) ||
          this.waterCache.isPointInWater(left, bottom) ||
          this.waterCache.isPointInWater(right, bottom)
        ) {
          return true;
        }
      }
    } else {
      // Interior props & static colliders
      for (const p of this.current.props) {
        if (!p.collider) continue;
        const bx = p.x + p.collider.dx;
        const by = p.y + p.collider.dy;
        const bw = p.collider.dw;
        const bh = p.collider.dh;
        if (right > bx && left < bx + bw && bottom > by && top < by + bh) {
          return true;
        }
      }

      for (const c of this.current.staticColliders) {
        if (right > c.x && left < c.x + c.w && bottom > c.y && top < c.y + c.h) {
          return true;
        }
      }
    }

    // 3. Badan NPC Utama
    for (const n of this.current.npcs) {
      if (right > n.x - 10 && left < n.x + 10 && bottom > n.y - 6 && top < n.y + 6) {
        return true;
      }
    }

    // 4. Badan Ambient NPCs (IDLE ONLY)
    if (this.current.ambientNpcs) {
      for (const a of this.current.ambientNpcs) {
        if (right > a.x - 9 && left < a.x + 9 && bottom > a.y - 5 && top < a.y + 5) {
          return true;
        }
      }
    }

    return false;
  }

  findNearestInteractable(x, y, maxDist = 66) {
    let best = null;
    let bestD = maxDist;

    for (const n of this.current.npcs) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < bestD) {
        bestD = d;
        best = { type: 'npc', target: n, dist: d };
      }
    }

    if (this.current.ambientNpcs) {
      for (const a of this.current.ambientNpcs) {
        const d = Math.hypot(a.x - x, a.y - y);
        if (d < bestD) {
          bestD = d;
          best = { type: 'ambient', target: a, dist: d };
        }
      }
    }

    return best;
  }

  // ===========================================================================
  // RENDER LAPISAN TANAH, JALAN, SUNGAI, DANAU & JEMBATAN DARI MAP_CONFIG
  // ===========================================================================
  drawGround(ctx, camX, camY, viewW, viewH, timeSec) {
    if (this.currentMapId === 'global_map') {
      this._drawGlobalGround(ctx, camX, camY, viewW, viewH, timeSec);
    } else if (this.currentMapId === 'rumah_ruhana') {
      this._drawRumahRuhanaFloor(ctx);
    } else if (this.currentMapId === 'rumah_azzam_lt1') {
      this._drawRumahAzzamLt1Floor(ctx);
    } else if (this.currentMapId === 'rumah_azzam_lt2') {
      this._drawRumahAzzamLt2Floor(ctx);
    } else if (this.currentMapId === 'sekolah_ruhana') {
      this._drawSekolahLFloor(ctx);
    }

    this._drawPortals(ctx, timeSec);
  }

  _drawGlobalGround(ctx, camX, camY, viewW, viewH) {
    drawGlobalTerrainLayers(
      ctx,
      MAP_CONFIG,
      { x: camX, y: camY, w: viewW, h: viewH },
      this.waterCache,
      { paths: true, water: true, roads: true, bridges: true, groundTiles: true, buildingBases: true }
    );

    ctx.strokeStyle = '#3B5C2E';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
  }

  _drawZebraH(ctx, x, y, w) {
    ctx.fillStyle = '#F5F7FA';
    for (let px = x; px < x + w - 4; px += 14) {
      ctx.fillRect(px, y, 8, 14);
    }
  }

  _drawPortals(ctx, timeSec) {
    const pulse = 0.55 + 0.35 * Math.sin(timeSec * 4.5);
    for (const p of this.current.portals) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 18, 31, 0.55)';
      ctx.fillRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);

      ctx.fillStyle = p.color || '#F5E6C8';
      ctx.globalAlpha = pulse;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFF8EB';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);

      ctx.font = '11px VT323, monospace';
      ctx.textAlign = 'center';
      const lx = Math.round(p.x + p.w / 2);
      const ly = Math.round(p.y - 4);
      const tw = ctx.measureText(p.label).width + 8;
      ctx.fillStyle = 'rgba(20, 18, 31, 0.8)';
      ctx.fillRect(Math.round(lx - tw / 2), ly - 10, tw, 11);
      ctx.fillStyle = '#FFE8A3';
      ctx.fillText(p.label, lx, ly - 1);
      ctx.restore();
    }
  }

  // --- Interior Floor Renderers ---
  _drawRumahRuhanaFloor(ctx) {
    ctx.fillStyle = '#14121F';
    ctx.fillRect(-40, -40, this.width + 80, this.height + 80);
    ctx.fillStyle = '#D9C2A0';
    ctx.fillRect(24, 10, 492, 46);
    ctx.fillStyle = '#6E4B32';
    ctx.fillRect(24, 48, 492, 8);
    ctx.fillStyle = '#C79B6B';
    ctx.fillRect(24, 56, 492, 462);
    ctx.fillStyle = '#BA8E5F';
    for (let y = 56; y < 518; y += 24) ctx.fillRect(24, y, 492, 2);
    for (let y = 264; y < 480; y += 24) {
      for (let x = 308; x < 512; x += 24) {
        ctx.fillStyle = (((x + y) / 24) % 2 === 0) ? '#F2E5D2' : '#D9A78B';
        ctx.fillRect(x, y, 24, 24);
      }
    }
    ctx.fillStyle = '#5C3D28';
    ctx.fillRect(236, 52, 14, 170);
    ctx.fillRect(24, 215, 96, 14);
    ctx.fillRect(180, 215, 70, 14);
    ctx.fillRect(516, 52, 16, 188);
    ctx.fillRect(516, 318, 16, 200);
    ctx.fillStyle = '#6FA856';
    ctx.fillRect(532, 52, 204, 466);
    ctx.fillStyle = '#3B8A75';
    ctx.fillRect(560, 130, 112, 260);
    ctx.strokeStyle = '#F5E6C8';
    ctx.lineWidth = 3;
    ctx.strokeRect(566, 136, 100, 248);
    this._drawRoomTag(ctx, 128, 70, 'Kamar Ruhana');
    this._drawRoomTag(ctx, 384, 70, 'Kamar Adik');
    this._drawRoomTag(ctx, 115, 250, 'Kamar Umi');
    this._drawRoomTag(ctx, 634, 74, 'Halaman Pengajian');
  }

  _drawRumahAzzamLt1Floor(ctx) {
    ctx.fillStyle = '#14121F';
    ctx.fillRect(-40, -40, this.width + 80, this.height + 80);
    ctx.fillStyle = '#D7C4A8';
    ctx.fillRect(24, 10, 592, 46);
    ctx.fillStyle = '#5B402D';
    ctx.fillRect(24, 48, 592, 8);
    ctx.fillStyle = '#D8C5A5';
    ctx.fillRect(24, 56, 592, 382);
    for (let y = 56; y < 300; y += 24) {
      for (let x = 396; x < 612; x += 24) {
        ctx.fillStyle = (((x + y) / 24) % 2 === 0) ? '#F5E9D6' : '#D5B096';
        ctx.fillRect(x, y, 24, 24);
      }
    }
    ctx.fillStyle = '#6FA856';
    ctx.fillRect(450, 320, 166, 118);
    ctx.fillStyle = '#5C3D28';
    ctx.fillRect(222, 52, 14, 170);
    this._drawRoomTag(ctx, 122, 70, 'Kamar Umi');
    this._drawRoomTag(ctx, 504, 70, 'Dapur & Makan');
    this._drawRoomTag(ctx, 532, 336, 'Taman');
  }

  _drawRumahAzzamLt2Floor(ctx) {
    ctx.fillStyle = '#14121F';
    ctx.fillRect(-40, -40, this.width + 80, this.height + 80);
    ctx.fillStyle = '#CFC3B4';
    ctx.fillRect(24, 10, 632, 46);
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(24, 48, 632, 8);
    ctx.fillStyle = '#B88D63';
    ctx.fillRect(24, 56, 434, 382);
    ctx.fillStyle = '#AA8057';
    for (let y = 56; y < 438; y += 24) ctx.fillRect(24, y, 434, 2);
    ctx.fillStyle = '#9EA7B3';
    ctx.fillRect(472, 56, 184, 382);
    ctx.strokeStyle = '#6B7480';
    ctx.lineWidth = 2;
    for (let y = 80; y < 438; y += 32) {
      ctx.beginPath();
      ctx.moveTo(472, y);
      ctx.lineTo(656, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(236, 52, 14, 195);
    ctx.fillRect(458, 52, 14, 188);
    ctx.fillRect(458, 332, 14, 108);
    this._drawRoomTag(ctx, 128, 70, 'Kamar Azzam');
    this._drawRoomTag(ctx, 348, 70, 'Kamar Abi & TV');
    this._drawRoomTag(ctx, 562, 70, 'Balkon Jemuran');
  }

  _drawSekolahLFloor(ctx) {
    ctx.fillStyle = '#14121F';
    ctx.fillRect(-40, -40, this.width + 80, this.height + 80);
    ctx.fillStyle = '#D4DCE0';
    ctx.fillRect(24, 10, 732, 46);
    ctx.fillStyle = '#3B6E52';
    ctx.fillRect(140, 16, 150, 30);
    ctx.strokeStyle = '#6E4B32';
    ctx.lineWidth = 3;
    ctx.strokeRect(140, 16, 150, 30);
    ctx.fillStyle = '#DDD6C5';
    ctx.fillRect(24, 54, 732, 230);
    ctx.fillRect(486, 284, 270, 252);
    ctx.strokeStyle = 'rgba(74, 53, 37, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 24; x < 756; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 54);
      ctx.lineTo(x, x >= 486 ? 536 : 284);
      ctx.stroke();
    }
    for (let y = 54; y < 536; y += 28) {
      ctx.beginPath();
      ctx.moveTo(y >= 284 ? 486 : 24, y);
      ctx.lineTo(756, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4A3525';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(24, 54);
    ctx.lineTo(756, 54);
    ctx.lineTo(756, 536);
    ctx.lineTo(486, 536);
    ctx.lineTo(486, 284);
    ctx.lineTo(24, 284);
    ctx.closePath();
    ctx.stroke();
    this._drawRoomTag(ctx, 215, 70, 'Ruang Kelas SMA');
    this._drawRoomTag(ctx, 622, 304, 'Lorong Bentuk L');
  }

  _drawRoomTag(ctx, cx, y, label) {
    ctx.save();
    ctx.font = '12px VT323, monospace';
    ctx.textAlign = 'center';
    const w = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(20, 18, 31, 0.76)';
    ctx.fillRect(Math.round(cx - w / 2), y - 10, w, 12);
    ctx.fillStyle = '#F5E6C8';
    ctx.fillText(label, cx, y - 1);
    ctx.restore();
  }

  _drawSpeechBubble(ctx, cx, bottomY, text) {
    ctx.save();
    ctx.font = '13px VT323, monospace';
    const tw = ctx.measureText(text).width;
    const boxW = Math.ceil(tw + 14);
    const boxH = 18;
    const bx = Math.round(cx - boxW / 2);
    const by = Math.round(bottomY - boxH);

    ctx.fillStyle = '#4A3525';
    ctx.fillRect(bx - 2, by - 2, boxW + 4, boxH + 4);
    ctx.fillStyle = '#FFF8EB';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(cx - 3, by + boxH + 1, 6, 3);
    ctx.fillStyle = '#231915';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, by + boxH / 2 + 1);
    ctx.restore();
  }

  _resolveSprite(name) {
    return (
      Assets.buildings[name] ||
      Assets.props[name] ||
      Assets.roads[name] ||
      Assets.tiles[name] ||
      null
    );
  }

  getRenderables() {
    const list = [];

    if (this.currentMapId === 'global_map') {
      // 1. Seluruh Bangunan dari MAP_CONFIG.buildings via ctx.drawImage
      for (const b of MAP_CONFIG.buildings) {
        const img = this._resolveSprite(b.sprite);
        list.push({
          sortY: b.y + b.h - 4,
          draw: (ctx) => {
            if (img) ctx.drawImage(img, Math.round(b.x), Math.round(b.y), b.w, b.h);
            if (b.label) this._drawRoomTag(ctx, b.x + b.w / 2, b.y - 4, b.label);
          },
        });
      }

      // 2. Seluruh Dekorasi & Props dari MAP_CONFIG.props via ctx.drawImage
      for (const p of MAP_CONFIG.props) {
        const img = this._resolveSprite(p.sprite);
        const def = PROP_DEFAULT_SIZES[p.sprite] || { w: 48, h: 48 };
        const w = p.w || def.w;
        const h = p.h || def.h;
        list.push({
          sortY: p.y + h - 4,
          draw: (ctx) => {
            if (img) ctx.drawImage(img, Math.round(p.x), Math.round(p.y), w, h);
          },
        });
      }
    } else {
      // Interior props
      for (const p of this.current.props) {
        const img = this._resolveSprite(p.tile || p.sprite);
        list.push({
          sortY: p.y + p.h - 4,
          draw: (ctx) => {
            if (img) ctx.drawImage(img, Math.round(p.x), Math.round(p.y), p.w, p.h);
            if (p.label) this._drawRoomTag(ctx, p.x + p.w / 2, p.y - 4, p.label);
          },
        });
      }
    }

    // 3. NPC Utama
    for (const n of this.current.npcs) {
      const img = Assets.npcs[n.sprite];
      list.push({
        sortY: n.y,
        draw: (ctx) => {
          ctx.fillStyle = 'rgba(20, 18, 31, 0.32)';
          ctx.beginPath();
          ctx.ellipse(Math.round(n.x), Math.round(n.y - 1), 11, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();

          let nh = 54;
          if (img) {
            const scale = 0.24;
            const nw = Math.round(img.width * scale);
            nh = Math.round(img.height * scale);
            ctx.drawImage(img, Math.round(n.x - nw / 2), Math.round(n.y - nh), nw, nh);
          }
          this._drawRoomTag(ctx, n.x, n.y - nh - 4, n.name);
        },
      });
    }

    // 4. 10 Ambient NPCs (IDLE ONLY) dari MAP_CONFIG.ambientNPCs
    if (this.current.ambientNpcs) {
      for (const a of this.current.ambientNpcs) {
        const img = Assets.ambient[a.sprite];
        list.push({
          sortY: a.y,
          draw: (ctx) => {
            ctx.fillStyle = 'rgba(20, 18, 31, 0.3)';
            ctx.beginPath();
            ctx.ellipse(Math.round(a.x), Math.round(a.y - 1), 10, 4, 0, 0, Math.PI * 2);
            ctx.fill();

            let nh = 58;
            if (img) {
              const scale = 0.155;
              const nw = Math.round(img.width * scale);
              nh = Math.round(img.height * scale);
              ctx.drawImage(img, Math.round(a.x - nw / 2), Math.round(a.y - nh), nw, nh);
            }
            if (a.bubbleText) {
              this._drawSpeechBubble(ctx, Math.round(a.x), Math.round(a.y - nh - 8), a.bubbleText);
            }
          },
        });
      }
    }

    return list;
  }
}
