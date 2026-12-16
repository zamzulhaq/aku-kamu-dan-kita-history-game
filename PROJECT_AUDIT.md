# PROJECT AUDIT — AKU, KAMU, DAN KITA
**Mode:** READ ONLY (audit berbasis source code aktual)  
**Tanggal audit:** 2026-12-15  
**Cakupan:** `index.html`, `css/style.css`, `js/*.js`, `assets/`, `raw_assets/`, `AGENTGAME.md`, `PRDGAME.md`, `design.md`, script utilitas Python.

> Catatan: Dokumen ini mendeskripsikan implementasi aktual. PRD/design dipakai hanya sebagai pembanding (Bagian 8), bukan bukti fitur berjalan.

---

## 1) PROJECT STRUCTURE AUDIT

### 1.1 Struktur folder aktual (ringkas)

```text
kamu aku dan kita/
├─ index.html
├─ AGENTGAME.md
├─ PRDGAME.md
├─ design.md
├─ PROJECT_AUDIT.md
├─ build_world_map.py
├─ crop_assets.py
├─ css/style.css
├─ js/{assets.js,dialog.js,input.js,inventory.js,main.js,map.js,phone.js,player.js}
├─ assets/
│  ├─ azzam/ ruhana/ buildings/ props/ tiles/ items/ npcs/ npcs/ambient/ title_bg.jpg
├─ raw_assets/ (9 file)
└─ __pycache__/crop_assets.cpython-311.pyc
```

**Inventaris kode/konfig:** 1 HTML, 1 CSS, 8 JS modules, 2 Python utilitas, 3 dokumen desain/PRD/agent.  
**Inventaris aset runtime:** 28 sprite Azzam + 25 Ruhana + 24 bangunan + 8 props + 28 tiles + 14 item + 17 NPC + 10 ambient NPC + 1 title bg.

### 1.2 Tabel audit file

| File | Fungsi Aktual | Modul yang Terhubung | Status |
|---|---|---|---|
| `index.html` | Entry HTML tunggal; container Title Screen, Album modal, Game Screen (canvas+HUD+VN+Phone+Inventory+Controller), Settings modal; load module `js/main.js`. | `css/style.css`, `js/main.js`, `assets/*` | AKTIF (entry point) |
| `css/style.css` | Styling UI pixel retro, layout title hotspot, HUD, modal, VN dialog, phone, inventory, analog/action pad, responsive portrait/landscape. | DOM `index.html` | AKTIF |
| `js/main.js` | Orkestrator utama: state global, preload bootstrap, start/back home, game loop RAF, update/render, input actions, portal transition, wiring dialog/phone/inventory, HUD/toast/title hotspot. | Semua modul JS + DOM | AKTIF (core/orchestrator) |
| `js/assets.js` | Manifest + preload image ke `Assets` (azzam/ruhana/buildings/props/tiles/npcs/ambient/items). | `main.js`, `map.js`, `player.js` | AKTIF |
| `js/input.js` | Input keyboard + virtual analog + action pad; edge-trigger action (`consume`), move vector, sprint. | `main.js`, DOM controls | AKTIF |
| `js/map.js` | `MAP_CONFIG` global map + definisi 4 interior + `WorldMap` (zone/portal/collision/render ground/renderables/ambient bubble). | `assets.js`, `main.js` | AKTIF (monolit map/data/render/collision) |
| `js/player.js` | `CHAR_CONFIG` + `Character` (move 4 arah, sprint, jump, anim, special pose, ngambek timer, follow/wait AI, draw). | `assets.js`, `main.js` | AKTIF |
| `js/dialog.js` | VN dialog untuk NPC utama & partner; pilihan aksi; callback ke main/inventory. | `main.js`, DOM VN | AKTIF (basic) |
| `js/phone.js` | HP modal 3 tab: chat preset + auto-reply, kuis memori 5 soal, quest log claim/cancel (state in-memory). | `main.js`, DOM phone | AKTIF (parsial/placeholder quest) |
| `js/inventory.js` | Shared inventory 4x3, use/give/inspect item, Tas Ruhana toggle holder (+45% speed Ruhana). | `main.js`, DOM inventory | AKTIF (basic) |
| `AGENTGAME.md` | Instruksi agent lama (struktur target `npc.js`, `quests.js`, dll). | Tidak dipakai runtime | DOKUMEN STALE (konflik dgn struktur aktual) |
| `PRDGAME.md` | PRD game. | Tidak dipakai runtime | DOKUMEN referensi |
| `design.md` | Spesifikasi UI/responsif. | Tidak dipakai runtime | DOKUMEN referensi |
| `build_world_map.py` | Generator offline `assets/tiles/global_terrain.png`. | Tidak dipakai runtime; output ada | UTILITAS OFFLINE / tidak sinkron dgn runtime |
| `crop_assets.py` | Crop spritesheet `raw_assets/` -> `assets/`. | Tidak dipakai runtime | UTILITAS OFFLINE |
| `raw_assets/*` | Sumber aset mentah. | Dipakai tool offline | ASET MENTAH |
| `__pycache__/crop_assets.cpython-311.pyc` | Bytecode Python. | Tidak dipakai | ARTEFAK sampah |
| `assets/tiles/global_terrain.png` | Tile terrain global hasil generator. | Tidak direferensikan JS/HTML | ASET TIDAK TERPAKAI runtime |
| `assets/tiles/tile_*` (mayoritas) | Tile tambahan. | Hanya `tile_laundry_balcony` dipakai interior prop | MAYORITAS TIDAK TERPAKAI runtime |
| `assets/tiles/prop_street_lamp.png` | Duplikat lampu (nama beda). | Tidak direferensikan; runtime pakai `props/lampu_jalan.png` | DUPLIKAT/tidak terpakai |
| `assets/npcs/npc_ustadz.png` | Sprite NPC ustadz. | Dipreload oleh `assets.js`, tapi tidak dipakai map/dialog | ASET TERPRELOAD TAPI TIDAK DIPAKAI |

### 1.3 Entry point & urutan load

**Entry point:** `index.html` (satu-satunya halaman).

**Urutan pemuatan aktual:**
1. Browser load `index.html` + `css/style.css` + font Google + `assets/title_bg.jpg`.
2. Browser load `js/main.js` (`type="module"`).
3. `main.js` import `assets.js`, `input.js`, `player.js`, `map.js`, `dialog.js`, `phone.js`, `inventory.js` (ESM resolve graph).
4. `main.js` init state (`WorldMap`, 2 `Character`), `InputManager`, `InventorySystem`, `PhoneSystem`, `DialogSystem`, bind DOM events.
5. `init()` posisikan hotspot title, start `requestAnimationFrame(loop)`, lalu `preloadAllAssets()` untuk semua gambar.
6. Saat preload selesai: loading bar hidden, tombol POV aktif. Klik POV memicu `startGame()` (mode PLAYING).

### 1.4 Temuan struktur (konflik/tumpang tindih)
- **Tidak ada `npc.js` / `quests.js`** padahal disebut `AGENTGAME.md`; NPC/quest logic tersebar di `map.js`, `phone.js`, `main.js`.
- **Dua jalur peta tidak sinkron:** generator tile `build_world_map.py` + `global_terrain.png` vs runtime global map yang digambar prosedural di `map.js`.
- **Aset preload berlebih:** semua tile dipreload walau mayoritas tidak dipakai runtime.
- **Tidak ada persistence layer** (localStorage/sessionStorage/save).

---

## 2) ACTUAL GAME FLOW

### 2.1 Flow aktual (fakta kode)

1. User buka `index.html` -> title screen aktif.
2. `main.js` membuat state awal (`mode='TITLE'`, love 78, world global, 2 karakter, camera, input/UI systems).
3. `init()` memulai RAF loop lebih dulu, lalu preload semua asset; progress bar diperbarui.
4. Title screen tampil: tombol POV Azzam/Ruhana, Album KITA, Setting. Hotspot diposisikan absolut sesuai rasio gambar title (desktop) atau fallback tombol (mobile portrait).
5. User pilih POV -> `startGame()` set `activeCharId`, set map `global_map`, set spawn char sesuai POV, reset special/ngambek, set FOLLOW, switch screen ke game, resize canvas, snap camera, update HUD.
6. Loop (`requestAnimationFrame`) setiap frame: update + render saat mode `PLAYING`.
7. `updateGame(dt)`: update toast/portalCooldown, handle shortcut ESC/P/I, block movement saat overlay (dialog/phone/inventory/settings), handle interact/switch/emote/special/jump.
8. Input keyboard/touch diolah `InputManager`; movement active char pakai collision axis-separated; partner pakai AI follow/wait/ngambek timer.
9. Kamera lerp mengikuti active char dan clamp ke bounds map.
10. Render: clear canvas, draw ground (procedural), kumpulkan renderables (buildings/props/npcs/ambient/chars), sort by `sortY`, draw.
11. Interaksi: K/Enter cek NPC/ambient terdekat di arah hadap; ambient => bubble chat; NPC utama => VN dialog; dekat partner => dialog partner.
12. Portal: overlap rect portal + cooldown habis => fade, `setMap`, reposition active+partner ke spawn target, reset partner ngambek/FOLLOW, snap camera, toast.
13. Modal UI: Phone/Inventory/Dialog/Settings/Album dibuka-tutup via tombol/ESC/backdrop; settings punya tab panduan/pengaturan dan toggle desktop PAD.
14. Kembali Home: tombol "Kembali ke Home Page" di settings -> `backToTitle()`; close overlay, mode TITLE, tampil title, reposition hotspot. **State gameplay tidak di-reset** (love, inventory, chat, quest, quiz tetap di memori object).

### 2.2 Penyimpanan/perubahan state

| State | Lokasi | Cara berubah |
|---|---|---|
| `state.mode` | `main.js` | `TITLE` <-> `PLAYING` (`startGame`, `backToTitle`) |
| `state.activeCharId` | `main.js` | Pilih POV awal / switch char |
| `state.loveMeter` | `main.js` | `addLove()` dari dialog/chat/quiz/inventory/special |
| `state.world.currentMapId/current` | `main.js`+`map.js` | `setMap()` saat start/portal |
| `state.chars.*` | `player.js` | posisi, arah, anim, jump, special, emote, `partnerState`, `ngambekTimer`, `bonusSpeedMultiplier` |
| `state.camera/viewW/viewH/timeSec/toastTimer/portalCooldown` | `main.js` | loop/render/resize/portal |
| `inventory.items/selectedId/tasHolder/isOpen` | `inventory.js` | UI aksi item/tas |
| `phone.messages/quizIndex/quizScore/claimedQuestId/activeTab/isOpen` | `phone.js` | UI tab chat/quiz/quest |
| `dialog.isOpen` | `dialog.js` | buka/tutup dialog |
| `input.*` | `input.js` | key/pointer events |

**Tidak ada persistensi** ke `localStorage`/file/server.

### 2.3 Mermaid actual flow

```mermaid
flowchart TD
    A[Open index.html] --> B[Init state + systems + event listeners]
    B --> C[Start RAF loop]
    C --> D[Preload assets]
    D --> E[Title Screen]
    E -->|Pilih POV| F[startGame: set map global + spawn + HUD]
    F --> G{RAF frame}
    G -->|PLAYING| H[updateGame]
    H --> I{Overlay blocking?}
    I -->|Yes| J[Consume actions, no movement]
    I -->|No| K[Process input + move chars + AI + ambient]
    K --> L{Portal overlap?}
    L -->|Yes| M[enterPortal: fade,setMap,respawn,snap camera]
    L -->|No| N[Camera/HUD update]
    J --> O[renderGame]
    M --> O
    N --> O
    O --> G
    E -->|Album/Setting| P[Modal open/close]
    G -->|Settings > Home| Q[backToTitle]
    Q --> E
```

### 2.4 Mermaid state

```mermaid
stateDiagram-v2
    [*] --> TITLE
    TITLE --> PLAYING: POV selected
    PLAYING --> TITLE: Back to Home
    PLAYING --> PLAYING: portal/map transition
    PLAYING --> PLAYING: modal/dialog open-close
```

---

## 3) MAP SYSTEM AUDIT (PRIORITAS TERTINGGI)

### 3.A Struktur dunia

- **Maps aktual (5):** `global_map`, `rumah_ruhana`, `rumah_azzam_lt1`, `rumah_azzam_lt2`, `sekolah_ruhana`.
- **Koordinat:** pixel world 2D, origin kiri-atas. Movement/collision pakai rect; bukan tile collision grid.
- **Global map:** 3200x1800 (`MAP_CONFIG`), `tileSize:32` untuk pola rumput prosedural.
- **Interiors:** ukuran fixed per map, floor/wall digambar prosedural, props image+collider rect.
- **Spawn awal:** Azzam POV (594,1240)/(644,1240), Ruhana POV (203,1225)/(253,1225).
- **Spawn portal:** fixed per portal (lihat tabel). Return ke global selalu fixed spawn point depan bangunan.

#### Inventaris map

| Map ID | Nama Map | Ukuran | Spawn Point | Portal | Status |
|---|---|---:|---|---|---|
| `global_map` | Kota Kita — Global Map | 3200x1800 | Start Azzam (594,1240),(644,1240); Start Ruhana (203,1225),(253,1225) | 3 masuk: rumah_ruhana (179,1172,48x24)->(280,465), rumah_azzam (570,1202,48x24)->(320,392), sekolah (710,1612,48x24)->(600,485) | WORKING (manual/hardcoded) |
| `rumah_ruhana` | Rumah Ruhana (1 Lantai) | 760x540 | from global (280,465) | exit (254,492,56x26)->global (203,1225) | WORKING |
| `rumah_azzam_lt1` | Rumah Azzam — Lantai 1 | 640x460 | from global (320,392), from lt2 (318,122) | stairs up (288,66,64x32)->lt2 (318,385); exit (292,412,56x26)->global (594,1240) | WORKING |
| `rumah_azzam_lt2` | Rumah Azzam — Lantai 2 | 680x460 | from lt1 (318,385) | stairs down (288,408,64x30)->lt1 (318,122) | WORKING |
| `sekolah_ruhana` | Sekolah Ruhana (Bentuk L) | 780x560 | from global (600,485) | exit (574,510,58x26)->global (734,1660) | WORKING (collider manual) |

#### Hubungan map

```mermaid
flowchart LR
  G[global_map] <--> RR[rumah_ruhana]
  G <--> A1[rumah_azzam_lt1]
  A1 <--> A2[rumah_azzam_lt2]
  G <--> S[sekolah_ruhana]
```

### 3.B Rendering map

- **Global ground:** prosedural (`_drawGlobalGround`) pakai `fillRect` untuk rumput/path/air/jalan/zebra/border; animasi air pakai `timeSec`.
- **Bangunan global:** sprite PNG `drawImage` dari `MAP_CONFIG.buildings` (renderable sortY).
- **Props global:** sprite PNG `drawImage` dari `MAP_CONFIG.props`.
- **Interior:** floor/wall prosedural + props sprite.
- **Portal visual:** rect pulse + label (`_drawPortals`) di atas ground.
- **Depth sorting:** satu list renderable, sort `sortY` ascending. Basis Y campuran (`y+h-4` untuk objek, `y` feet untuk karakter/NPC).
- **Collision visual mismatch risk:** collider rect terpisah dari sprite visual (manual). Tidak ada debug overlay.
- **Penggunaan fillRect:** ada banyak untuk environment/floor/label/shadow/portal; **tidak ada fillRect untuk sprite bangunan utama**.

### 3.C Collision

- **Engine:** AABB rectangle (`WorldMap.collides`).
- **Global:** cek bangunan (`collX/Y/W/H`), air (`MAP_CONFIG.water`) kecuali bila point ada di road/bridge rect (`_isOnWalkableCrossing`), NPC utama, ambient NPC.
- **Interior:** cek prop collider + staticColliders + NPC.
- **Player hitbox:** `halfW=10, halfH=6` (kaki). Gerak axis-separated (slide di dinding).
- **Masalah aktual:**
  - Props global (pohon/lampu/bangku/motor/dll) **tidak punya collision**.
  - Walkable crossing memakai seluruh area road rect, bukan mask jembatan spesifik atas air.
  - Collision check berbasis titik tengah + halfW/H; air-crossing check pakai center point saja.
  - Tidak ada collision boundary object untuk tepi map selain clamp posisi karakter.

### 3.D Kamera

- Follow active char dengan lerp (`dt*8.5`), offset Y -14.
- Clamp ke map bounds.
- Resize canvas logical dinamis berdasar aspect viewport (`320` short side mobile, `420` desktop short side).
- `imageSmoothingEnabled=false` saat resize/render.
- Potensi isu: framing berubah antar device karena logical resolution tidak fixed.

### 3.E Portal & interior

- **Portal masuk global:** 3 portal otomatis dari building config (`rumah_ruhana`, `rumah_azzam_lt1`, `sekolah_ruhana`).
- **Portal interior:** exit ke global + stairs Azzam lt1<->lt2.
- **Trigger:** overlap otomatis (tanpa tombol interaksi), dicegat `portalCooldown` 0.7s.
- **Efek transisi:** fade overlay, setMap, reposition active+partner, clear ngambek, set partner FOLLOW, snap camera, toast.
- **State dipertahankan:** object char/inventory/phone/quest/love tetap sama. **Posisi overworld tidak dipertahankan** (selalu spawn fixed return).

### 3.F Koordinat penting (NPC/objek/portal)

**Global buildings with portals (3):**  
- `rumah_ruhana`: building (75,990,256,192), coll (75,1070,256,100), portal rect (179,1172,48,24), to `rumah_ruhana` spawn (280,465).  
- `rumah_azzam`: building (498,990,192,224), coll (498,1110,192,90), portal rect (570,1202,48,24), to `rumah_azzam_lt1` spawn (320,392).  
- `sekolah_ruhana`: building (574,1400,320,224), coll (574,1500,320,110), portal rect (710,1612,48,24), to `sekolah_ruhana` spawn (600,485).

**Global main NPCs:** warung_vendor (2260,836), teteh_kantor (2090,836), ocid (1796,390), cfd_runner (2100,1250), fulan (3100,440).  
**Ambient NPCs (10):** w_cowok_1 (344,520), w_cewek_1 (250,780), w_cowok_2 (2000,1170), w_cewek_2 (2700,1150), w_cowok_3 (1830,1005), w_cowok_4 (2090,1005), w_cewek_4 (1120,1005), w_cowok_5 (1100,1240), w_cewek_5 (300,1222), w_cewek_3 (734,1675).

**Interior interactables/portal:**
- Rumah Ruhana: exit (254,492,56,26)->global (203,1225); NPC umi/abi/khansa/syafiq/ubay.
- Azzam Lt1: stairs up (288,66,64,32)->lt2 (318,385); exit (292,412,56,26)->global (594,1240); NPC umi_azzam.
- Azzam Lt2: stairs down (288,408,64,30)->lt1 (318,122); NPC abi_azzam.
- Sekolah: exit (574,510,58,26)->global (734,1660); NPC bina/dini/hanun/ustadzah/ust_fashelwash.

**Catatan mismatch aset/data:** `npc_ustadz` ada di assets/manifest, tapi tidak ditempatkan di map.

---

## 4) CHARACTER & PARTNER SYSTEM

### 4.1 Implementasi aktual

- **Karakter:** Azzam & Ruhana (`player.js`, `CHAR_CONFIG`), 2 instance persisten.
- **Dual POV:** pilih saat start; switch in-game (HUD button / `E` / `Tab`).
- **Movement:** 4 arah facing (up/down/left/right), vector movement (analog bisa diagonal), axis-separated collision.
- **Animasi:** idle 4 arah, walk 4 frame/arah, jump arc (`z/vz`), special pose override.
- **Sprint/Jump:** ada (`Shift`/RUN, `Space`/JUMP).
- **Follow mode:** partner mengikuti active char saat jarak > 44px, catch-up speed adaptif.
- **Wait mode:** toggle manual (`togglePartnerWait` / dialog). Ruhana duduk saat WAIT.
- **Ngambek mode:** timed ngambek 4.5 dtk (dipicu bonk Azzam dekat Ruhana) set state `NGAMBEK`, pose ngambek, stop follow, auto balik FOLLOW setelah timer habis. Ruhana juga punya special manual ngambek 3 dtk (pose), bukan timer partner yang sama.
- **Bonk/Usil:** Azzam dekat Ruhana => bonk + Ruhana timed ngambek + toast; Ruhana dekat Azzam => roasting + pusing.
- **Tas Ruhana (+SPEED):** inventory toggle holder; saat dibawa Azzam, `ruhana.bonusSpeedMultiplier=1.45` (efek pada Ruhana).

### 4.2 State transition aktual

```mermaid
stateDiagram-v2
    [*] --> FOLLOW
    FOLLOW --> WAIT: toggle wait
    WAIT --> FOLLOW: toggle wait
    FOLLOW --> NGAMBEK_TIMER: bonk oleh Azzam
    WAIT --> NGAMBEK_TIMER: bonk kena partner
    NGAMBEK_TIMER --> FOLLOW: timer habis (4.5s)
    NGAMBEK_TIMER --> FOLLOW: clearNgambek (puk-puk / kasih jajan)
```

**Bukti:** `player.triggerTimedNgambek()`, `player.updatePartner()`, `main.togglePartnerWait()`, `main.handleSpecialAction()`, `dialog` puk-puk, `inventory` kasih jajan.

### 4.3 Gap vs ekspektasi PRD
- Tidak ada wait-timer escalation (notif HP "lama banget"/"Y", respon pilihan, auto ngambek karena nunggu kelamaan).
- Partner AI tidak menghindari obstacle (bisa nyangkut).
- Switch char mereset state partner aktif secara sederhana (selalu FOLLOW).

---

## 5) NPC & INTERACTION SYSTEM

### 5.1 Inventaris NPC

**A. NPC utama (VN dialog, statis):** 5 global + 12 interior = 17 NPC.
- Global: `warung_vendor`, `teteh_kantor`, `ocid`, `cfd_runner`, `fulan`.
- Rumah Ruhana: `umi_ruhana`, `abi_ruhana`, `khansa`, `syafiq`, `ubay`.
- Rumah Azzam: `umi_azzam` (Lt1), `abi_azzam` (Lt2).
- Sekolah: `bina`, `dini`, `hanun`, `ustadzah`, `ust_fashelwash`.

**B. NPC ambient (idle bubble, statis):** 10 global (`w_cowok_1..5`, `w_cewek_1..5`).

**C. Kategori by role:**
- Keluarga: umi/abi/khansa/syafiq/ubay (7)
- Teman: ocid, bina, dini, hanun, ocid context (4)
- Sekolah/figuran: ustadzah, ust_fashelwash, warung_vendor, teteh_kantor, cfd_runner, warga ambient (18)
- Easter egg: fulan (1)

### 5.2 Mekanik interaksi

- **Trigger:** tombol Interaksi (`K/Enter`/action pad) memanggil `handleInteract()`.
- **Targeting:** probe point 22px di depan arah hadap player; cari NPC/ambient terdekat <=64px (`findNearestInteractable`), bandingkan dengan jarak partner (<74px).
- **Ambient:** `triggerAmbientChat()` set bubble text 3.2s (tanpa VN).
- **NPC utama:** `DialogSystem.openNpcDialog()` (VN portrait + choices).
- **Partner:** `DialogSystem.openPartnerDialog()` dengan aksi khusus (puk-puk, usilin/roasting, kasih jajan, tunggu/ajak).
- **Collision:** NPC utama dan ambient memblok gerak (AABB kecil).
- **Patrol:** tidak ada. Semua NPC statis.

### 5.3 Status implementasi NPC

| Aspek | Status | Bukti |
|---|---|---|
| NPC utama statis + dialog | WORKING | `map.js` npc defs + `dialog.js` |
| NPC keluarga inti | PARTIAL | Ada di rumah Azzam/Ruhana, tapi interaksi terbatas 1 dialog |
| NPC teman | PARTIAL | Bina/Dini/Hanun/Ocid ada; tidak ada quest chain |
| NPC warga latar idle only | WORKING | `ambientNpcs` + `updateAmbient()` timer bubble saja, no movement |
| Patrol/behavior kompleks | NOT IMPLEMENTED | tidak ada path/patrol update |
| Dialog belum terhubung | YA | sebagian besar one-off, tidak ubah world/quest state |

---

## 6) UI & GAMEPLAY SYSTEM

### 6.1 Status fitur

| Fitur | Status | Bukti aktual | Dependensi/Catatan |
|---|---|---|---|
| Home Screen | WORKING | Title bg + hotspot 4 tombol + loading bar | `positionTitleHotspots()`, modal album/settings |
| HUD | PARTIAL | Avatar, nama, love bar, zone, partner status, tombol HP/TAS/Setting/Switch | Partner status hanya FOLLOW/WAIT/NGAMBEK(timer) |
| Dialog Visual Novel | WORKING | Overlay VN + portrait + choices + close | NPC & partner only |
| Bubble Chat NPC | WORKING | Ambient bubble text timer + draw bubble | 1 bark per NPC |
| In-Game Phone | PARTIAL | 3 tab Chat/Quiz/Misi | Shell UI ok, logic gameplay minim |
| Chat Preset | PARTIAL | Preset POV + auto reply + love delta + partner emote | Tidak persist, tidak ubah quest |
| Memory Quiz | WORKING | 5 soal, skor, restart, love reward benar | Hardcoded |
| Quest System | PLACEHOLDER | 3 quest statis claim/cancel saja | Tidak ada objective/progress/completion auto |
| Shared Inventory | WORKING | Grid 12 slot, use/give/inspect, tas speed buff | In-memory only |
| Mini-Map | NOT IMPLEMENTED | Tidak ada UI/canvas mini-map | Hanya nama zona |
| Setting | WORKING | Tab panduan/pengaturan, toggle desktop PAD, back home | Setting terbatas |
| Virtual Analog / Touch Pad | WORKING | Analog pointer + action pad + keyboard map | Desktop hidden by default unless toggled |
| Album Memori | WORKING (static) | Modal statistik + item koleksi hardcoded | Tidak dinamis |

### 6.2 Interaksi/dependensi
- `main.js` mengontrol visibilitas modal dan pause movement (`isOverlayBlocking()`).
- `Dialog/Phone/Inventory` memicu efek global via callback (`onLoveDelta`, `onToast`, `onGiveItem`, `onPartnerBonk`, `onToggleWait`).
- Tidak ada event bus/state store; coupling lewat callback langsung.

---

## 7) BUG & ARCHITECTURE FINDINGS

### A. Critical
| ID | File/Fungsi | Masalah | Bukti | Dampak | Modul terdampak |
|---|---|---|---|---|---|
| C-01 | seluruh JS | Tidak ada save/load state | Tidak ada `localStorage/sessionStorage` | Refresh menghapus progres | semua |

### B. High
| ID | File/Fungsi | Masalah | Bukti | Dampak | Modul terdampak |
|---|---|---|---|---|---|
| H-01 | `map.js` `collides()`, `_isOnWalkableCrossing()` | Props global tidak solid; air passability pakai rect road luas | collision global hanya buildings/water/NPC; crossing true jika point di road/bridge | Objek tembus; navigasi air/jalan tidak presisi | map, movement |
| H-02 | `map.js` | Monolit 1500+ baris: data+render+collision+NPC+dialog data | satu file memuat semua concern | sulit maintain, rawan regresi map | map/all |
| H-03 | `main.js`/`player.js`/`phone.js` | PRD wait-timer+HP notif+ngambek escalation belum ada | wait manual only; ngambek timer hanya dari bonk 4.5s | core mechanic tidak sesuai | partner, phone, flow |
| H-04 | `phone.js` | Quest system placeholder (claim/cancel tanpa objective/progress) | `QUEST_DATA` statis; toggle `claimedQuestId` saja | tidak ada progression gameplay | phone/quest |
| H-05 | `main.js` `enterPortal()` | Portal auto-trigger saat overlap + fixed return spawn | check tiap frame; spawn hardcoded | teleport tak sengaja; posisi balik tidak natural | map/navigation UX |
| H-06 | `assets.js`/`assets` | Aset tidak terpakai tapi dipreload (`global_terrain`, banyak tile, `npc_ustadz`) | manifest load semua tile; map runtime prosedural; npc_ustadz tidak di map | load lebih berat, kebingungan source of truth | assets/perf/maintainability |

### C. Medium
| ID | File/Fungsi | Masalah | Bukti | Dampak | Modul terdampak |
|---|---|---|---|---|---|
| M-01 | `main.js` | Logical resolution dinamis per aspect | `resizeGameCanvas()` pakai short side 320/420 | feel kamera/scale tidak konsisten | render/camera |
| M-02 | `main.js` | Title hotspot hardcoded ke dimensi image 2752x1536 | `positionTitleHotspots()` fixed size | rawan meleset jika aset title berubah | title UI |
| M-03 | `dialog.js` | Dialog partner generik, minim konteks state | teks fixed by status ngambek/wait | narrative repetitif | dialog/story |
| M-04 | `phone.js` | Quiz/quest/chat tidak sinkron | quest "lulus kuis" tidak auto-complete | inkonsistensi UX | phone |
| M-05 | `main.js` | `backToTitle()` tidak reset game state | state object tetap | ambigu (lanjut sesi lama tanpa indikator) | flow |
| M-06 | `map.js` | Tidak ada collision debug/visual validator | semua rect hardcoded | sulit diagnosa map berantakan | map tooling |
| M-07 | `input.js` | preventDefault terbatas pada arrows/Space/Tab | key handling lain tanpa preventDefault | potensi shortcut browser/input noise | input |

### D. Low
| ID | File/Fungsi | Masalah | Bukti | Dampak | Modul terdampak |
|---|---|---|---|---|---|
| L-01 | `AGENTGAME.md` | Struktur target usang vs implementasi | sebut `npc.js`,`quests.js` | onboarding agent membingungkan | docs |
| L-02 | root/assets | `__pycache__` dan duplikat aset (`lampu_jalan`/`prop_street_lamp`) | file ada di repo | repo noise | maintenance |
| L-03 | `map.js` | Zona pakai rect overlap sederhana; first-match | `getZoneName()` linear return first | label zona bisa kurang akurat di batas | HUD |
| L-04 | `player.js` | Partner steering lurus, no pathfinding | follow vector + axis collision | nyangkut di obstacle | partner UX |

---

## 8) PRD VS IMPLEMENTATION

Dokumen pembanding tersedia: `AGENTGAME.md`, `PRDGAME.md`, `design.md`.

| Fitur | Spesifikasi Dokumen | Implementasi Aktual | Gap |
|---|---|---|---|
| Struktur modul | AGENTGAME: `main/map/player/npc/dialog/quests/phone/inventory` | Aktual: `main/map/player/dialog/phone/inventory/assets/input` (tanpa npc.js/quests.js) | Arsitektur menyimpang |
| Multi-layer map + tileset | AGENTGAME/PRD: layer map jelas | Global map prosedural + renderables sorted; bukan tilemap layer data | Tidak sesuai desain teknis map |
| Portal interior | PRD/AGENTGAME: portal pintu | 3 interior + tangga lt1/lt2 bekerja | OK (subset lokasi) |
| Dual POV + switch | PRD: pilih POV & bisa switch | Implemented | OK |
| Movement 4 arah + sprint + jump | PRD | Implemented | OK |
| Follow/Wait/Wait timer/Ngambek notif HP | PRD detail | Follow+Wait ada; ngambek timer hanya bonk; no wait timeout notif | GAP besar |
| Dialog VN tombol K | PRD | Implemented basic | OK basic |
| HP Chat/Quiz/Quest log | PRD | Implemented UI 3 tab | Quest belum nyata |
| Quest claim/cancel by POV | PRD | Claim/cancel global 1 quest aktif saja | GAP besar |
| Shared inventory + tas speed + konsumsi | PRD | Implemented core | Sebagian (belum semua item flow/quest) |
| NPC keluarga/teman/warga/antagonis | PRD | Subset ada; patrol/behavior minim | GAP konten+AI |
| Mini-map / quest indicator map | design/PRD hint | Tidak ada | GAP |
| Responsif mobile/desktop | design | Ada, tapi tidak identik spesifikasi fixed-ratio canvas | GAP minor-medium |

---

## 9) RECOMMENDED REBUILD PLAN

### 9.1 Urutan pembenahan prioritas
1. **Arsitektur & state management**: pusatkan state + state machine (mode, overlay, quest, partner, map transition).
2. **Map architecture & koordinat**: ekstrak data map (spawn/portal/collider/zones/entities) dari `map.js`; buat schema & validator.
3. **Rendering layer & depth sorting**: tetapkan layer/anchor rules; debug overlay.
4. **Collision system**: tambah solid props, perbaiki water-crossing rule, collision debug.
5. **Portal/transisi interior**: trigger mode jelas (auto/press key), return-spawn policy, transition state aman.
6. **Character/partner behavior**: partner FSM (follow/wait/ngambek/wait-timeout) sesuai PRD.
7. **NPC & interaction**: pisah data NPC + dialog graph + scheduler/idle behaviors.
8. **UI/HUD/phone**: hubungkan quest nyata, notif, status tracker.
9. **Mobile responsiveness**: lock strategy logical resolution & test matrix.

### 9.2 Keep / Fix / Split / Rebuild

| Area | Keputusan | Alasan |
|---|---|---|
| `assets.js`, `input.js` | KEEP + FIX kecil | Fondasi sudah pakai dan sederhana |
| `player.js` | KEEP + REFACTOR | Movement/anim dasar bagus, butuh FSM rapi |
| `inventory.js` | KEEP | Core fitur sudah jalan |
| `dialog.js`, `phone.js` | KEEP + FIX integrasi | UI ada, logic/state perlu sinkron ke game state |
| `main.js` | SPLIT | Terlalu banyak tanggung jawab |
| `map.js` | REBUILD/RESTRUCTURE besar | Monolit, sumber utama bug map/flow |
| `index.html`, `style.css` | KEEP + POLISH | UI sudah terbentuk |

### 9.3 Strategi
**Refactor bertahap + rebuild selektif pada map system.** Jangan total rewrite semua; simpan fondasi yang jalan, tapi pecah `map.js`/`main.js` dan formalkan data map/state.

---

## EXECUTIVE SUMMARY

1. **Sebenarnya game ini sudah sampai tahap apa?**  
Prototype playable (vertical slice): title+POV, global map+3 interior, movement/sprint/jump, follow partner dasar, dialog VN dasar, phone 3 tab, inventory+tas speed, portal map.

2. **Apakah arsitektur saat ini masih layak dikembangkan?**  
Untuk prototype kecil: masih bisa. Untuk pengembangan lanjut: **kurang layak tanpa refactor** karena monolit (`map.js`, `main.js`) dan state tersebar.

3. **Apa penyebab utama map terasa berantakan?**  
Koordinat/collider/portal hardcoded manual di satu file, render global prosedural campur sprite tanpa tool/debug layer, collision props global tidak ada, dan ada aset/pipeline map ganda yang tidak sinkron (`global_terrain.png` vs procedural runtime).

4. **Apa penyebab utama gameplay flow terasa tidak konsisten?**  
Tidak ada state machine pusat; quest/HP/wait-timer/ngambek PRD belum terintegrasi; portal auto-trigger + fixed spawn balik; state tidak dipersist.

5. **Modul mana yang paling berisiko jika disentuh?**  
`js/map.js` (paling berisiko), lalu `js/main.js`.

6. **Apa tiga prioritas pembenahan paling penting?**  
(1) Pecah & rapikan map data/renderer/collision/portal. (2) Benahi collision+portal+spawn flow (termasuk debug). (3) Satukan game state + implementasi quest/partner wait-timer flow yang konsisten.

7. **Apakah lebih baik refactor bertahap atau membangun ulang beberapa sistem?**  
**Refactor bertahap dengan rebuild selektif sistem map (dan orkestrasi state).** Total rebuild tidak perlu; fondasi movement/UI/asset sudah bisa dipakai.
