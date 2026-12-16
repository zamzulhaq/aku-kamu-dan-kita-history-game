## Instruksi Pengembangan untuk CLI Agent / OpenCode

Gunakan dokumen ini bersama `PRD.md` sebagai panduan utama untuk membangun game **Azzam & Ruhana: Chat Quest RPG** berbasis HTML5 Canvas, CSS3, dan Vanilla JavaScript (ES6+ Modules).

### 1. Struktur Folder Proyek
Buat struktur direktori berikut di workspace:

```text
AkuKamudanKita/
├── index.html              # Halaman utama, UI Start Screen (Pilih POV), HUD, Dialog Box & Kontrol Sentuh
├── css/
│   └── style.css           # Styling retro 8-bit, Virtual Analog, D-Pad, HP In-Game UI, & Inventory Modal
├── js/
│   ├── main.js             # Game loop utama (requestAnimationFrame), state manager, & switch karakter
│   ├── map.js              # Sistem multi-layer map (Global Map + Portal Pintu ke Interior bangunan)
│   ├── player.js           # Pergerakan top-down 4 arah, sprint, jump, follow AI, & animasi spritesheet
│   ├── npc.js              # Data NPC, patrol/idle behavior, & trigger Mode Ngambek Aktif
│   ├── dialog.js           # Sistem dialog Visual Novel (Tombol K), aksi spesial (Bonk/Puk-puk), & Emote
│   ├── quests.js           # Manajemen Claim/Cancel Misi per POV & Teka-Teki Makanan CFD
│   ├── phone.js            # Aplikasi HP In-Game: Notifikasi Wait Timer, Chat Preset, & Kuis Memori Chat
│   └── inventory.js        # Shared inventory, konsumsi makanan otomatis, & efek +Speed Tas Ruhana
├── raw_assets/             # Tempat menyimpan 5 gambar lembar spritesheet mentah
│   ├── sheet_azzam.jpg
│   ├── sheet_ruhana.jpg
│   ├── sheet_npcs.jpg
│   ├── sheet_items.jpg
│   └── sheet_tileset.jpg
└── assets/                 # Hasil potongan sprite PNG transparan siap pakai
    ├── sprites/
    ├── npcs/
    ├── items/
    └── tiles/
```

### 2. Tahap 1: Pemotongan Aset Gambar (`crop_assets.py`)
Sebelum menulis kode game, buat skrip Python menggunakan library `Pillow` (`pip install pillow`) untuk memotong lembaran gambar di `raw_assets/` menjadi sprite individual berlatar transparan di folder `assets/`:
1. Deteksi bounding-box tiap karakter/ikon pada grid di `sheet_azzam.jpg`, `sheet_ruhana.jpg`, `sheet_npcs.jpg`, `sheet_items.jpg`, dan `sheet_tileset.jpg`.
2. Hapus background kotak-kotak biru gelap pada area tiap karakter/ikon (gunakan threshold warna background atau `rembg` jika tersedia) sehingga menghasilkan `.png` transparan yang bersih dengan `image-rendering: pixelated`.
3. Simpan dengan penamaan konsisten (contoh: `azzam_walk_down_0.png`, `ruhana_ngambek.png`, `npc_bina.png`, `item_dubay_cookie.png`, `tile_sekolah_L.png`).

### 3. Tahap 2: Spesifikasi Teknis Engine HTML5 Canvas
* **Resolusi Internal & Responsivitas:** Gunakan resolusi logis retro (misal `360x640` untuk mode potret HP atau `640x360` adaptif) dengan `ctx.imageSmoothingEnabled = false` agar pixel tetap tajam saat di-*scale*.
* **Sistem Portal Pintu:** Setiap pintu memiliki koordinat trigger `{ targetMap, spawnX, spawnY }`. Memasuki pintu akan memindahkan pemain dari `global_map` ke `rumah_ruhana`, `rumah_azzam_lt1`, `rumah_azzam_lt2`, `sekolah_ruhana`, dll.
* **Sistem Follow & Wait Timer:**
  * Jika `partner.state === 'FOLLOW'`, karakter pasangan mengikuti jejak koordinat pemain dengan jarak aman 32px.
  * Jika pemain menekan perintah **Tunggu di Sini**, `partner.state` berubah menjadi `'WAIT'` dan menjalankan `waitTimer`.
  * Setelah melewati ambang batas pertama, tampilkan animasi duduk dan kirim notifikasi ke `phone.js`.
  * Jika melewati batas maksimal tanpa direspons, ubah `partner.state = 'NGAMBEK'` dan kunci misi utama hingga pemain menyelesaikan *Apology Quest*.
* **Kontrol Mobile & Desktop:** Pastikan input sentuh (*touchstart*, *touchmove*, *touchend*) pada Virtual Analog tidak memicu *scrolling* halaman (`touch-action: none` pada CSS).

### 4. Tahap 3: Verifikasi Akhir
Setelah seluruh modul terhubung:
1. Jalankan server lokal (`python -m http.server 8080`).
2. Verifikasi pemilihan POV awal (Azzam vs Ruhana), perpindahan portal pintu interior, fungsi *Switch Character*, efek +Speed saat **Tas Ruhana** dipindahkan ke inventory Azzam, serta alur penuh **Mode Ngambek Aktif**.