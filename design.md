## 1. Identitas Visual & Estetika UI

# 1.1 Tema & Suasana (Mood & Vibe)
* **Nama Game:** Aku, Kamu, dan Kita
* **Subjudul:** *POV Azzam • POV Ruhana • Cerita Kita*
* **Gaya Visual:** 16-Bit Cozy Retro Pixel RPG (terinspirasi dari *Pokémon FireRed/Emerald* dan *Stardew Valley*).
* **Prinsip Tata Letak:** *Clean & Thumb-Friendly*. Elemen HUD di tepi layar harus ringkas agar pandangan ke karakter dan map Top-Down tetap luas, serta semua tombol berada dalam jangkauan ibu jari saat dimainkan di HP.

# 1.2 Palet Warna UI (Color Tokens)
Semua komponen antarmuka menggunakan palet warna hangat dan kontras tinggi agar mudah dibaca:
* `--bg-dark-navy`: `#14121F` (Latar belakang utama bingkai luar & bayangan kotak).
* `--panel-cream`: `#F5E6C8` (Latar kotak dialog & panel menu utama bergaya kertas/retro).
* `--panel-cream-dark`: `#D6C3A5` (Aksen bingkai dalam dan pembatas *slot inventory*).
* `--border-wood`: `#4A3525` (Garis tepi piksel tebal 3px–4px untuk seluruh kotak UI).
* `--text-primary`: `#231915` (Teks utama di atas panel krem).
* `--text-light`: `#FFF8EB` (Teks putih hangat di atas latar gelap).
* `--accent-azzam`: `#5D9CEC` (Biru lembut untuk indikator POV Azzam & stamina).
* `--accent-ruhana`: `#AC92EC` (Ungu lembut/lilac untuk indikator POV Ruhana & status).
* `--accent-love`: `#FF6B8B` (Merah muda hangat untuk *Love Meter* & ikon hati).
* `--accent-ngambek`: `#E9573F` (Merah tegas untuk indikator *Mode Ngambek Aktif*).

# 1.3 Tipografi Pixel
* **Font Utama (Judul & Tombol):** `'Press Start 2P', monospace` — Ukuran `16px–20px` untuk judul utama, `10px–12px` untuk tombol menu & HUD.
* **Font Dialog & Deskripsi:** `'VT323', 'Silkscreen', monospace` — Ukuran `16px–20px` dengan `line-height: 1.4` agar teks obrolan chat dan teka-teki mudah dibaca tanpa membuat mata lelah.
* **Aturan Rendering:** Wajib menerapkan `image-rendering: pixelated;` pada `<canvas>` dan seluruh ikon `<img>` agar tidak buram (*blur*) saat diperbesar.

---

## 2. Arsitektur Layar & Responsivitas (*Viewport Scaling*)

# 2.1 Mode Layar HP (Mobile-First — Prioritas Utama)
* **Orientasi Potret (9:16) — Mode Standar HP:**
  * **65% Layar Atas:** Area kanvas permainan utama (*Viewport Game* dengan kamera mengikuti karakter pemain di tengah).
  * **35% Layar Bawah:** Area *Controller Deck* khusus yang memuat Virtual Analog di kiri dan *Action Pad* di kanan (tidak menutupi area karakter).
* **Orientasi Lanskap (16:9):**
  * Kanvas memenuhi 100% layar penuh (*fullscreen*); kontrol Virtual Analog dan tombol aksi tampil transparan (`opacity: 0.75`) di sudut kiri bawah dan kanan bawah.

# 2.2 Mode Layar Desktop / Laptop
* Kanvas permainan berada di tengah layar dengan rasio bingkai retro (`max-width: 800px`, `aspect-ratio: 16/10`) dikelilingi latar gelap `#14121F`.
* Virtual Analog otomatis disembunyikan (atau dapat diaktifkan lewat tombol *toggle* HUD), digantikan panduan singkat tombol keyboard di bagian bawah bingkai.

---

## 3. Spesifikasi Komponen Antarmuka (*UI Screens*)

# 3.1 Halaman Utama (*Title / Home Screen*)
* **Latar Belakang:** *Live background* animasi piksel panorama Gunung Batu dan danau Bekasi dengan awan bergerak perlahan.
* **Logo Judul:** Teks besar bergaya piksel **"AKU, KAMU, DAN KITA"** dengan efek bayangan *drop-shadow* 4px di bagian atas-tengah layar.
* **3 Tombol Menu Utama (Tersusun Vertikal di Tengah-Bawah):**
  1. **`[ AKU (POV Azzam) ]`** — Memulai petualangan dari sudut pandang Azzam (aksen biru `#5D9CEC`).
  2. **`[ KAMU (POV Ruhana) ]`** — Memulai petualangan dari sudut pandang Ruhana (aksen ungu `#AC92EC`).
  3. **`[ KITA (Album Memori) ]`** — Membuka layar statistik log chat (14x maaf, 18x *yeuu/dihh*, koleksi jajanan & item memori).

# 3.2 HUD Dalam Permainan (*In-Game Heads-Up Display*)
* **Pojok Kiri Atas (Status Karakter Aktif):**
  * Avatar kotak `36x36px` karakter yang sedang dikendalikan + indikator *switch* (`⇄`).
  * Nama karakter & status efek aktif (misal ikon sepatu bersayap `+SPEED` jika *Tas Ruhana* dititipkan ke Azzam).
  * Bar **Love Meter** (`0% – 100%`) dengan ikon hati berdetak.
* **Pojok Kanan Atas (Status Pasangan & Lokasi):**
  * Nama zona lokasi saat ini (misal: `CFD & Danau Bekasi`, `Rumah Ruhana`, `Sekolah`).
  * Indikator status pasangan (*Follow*, *Waiting + Timer Hitung Mundur*, atau ikon awan petir merah **`NGAMBEK!`**).
  * Tombol pintas kecil: `[HP]` (buka HP *in-game*), `[TAS]` (buka *Inventory*), dan `[MAP]` (lihat petunjuk misi aktif / *Cancel Misi*).

# 3.3 Kontrol Sentuh (*Virtual Analog & Action Pad*)
* **Sisi Kiri Bawah — Virtual Analog:**
  * Lingkaran dasar diameter `110px` dengan kenop tengah `44px` yang mendukung gerakan 4 arah mulus.
* **Sisi Kanan Bawah — Gugus Tombol Aksi:**
  * **Tombol Utama (`A / K` — Besar `56px`):** Warna krem emas; berubah ikon sesuai konteks (ikon Gelembung Bicara saat dekat NPC, ikon Tangan saat dekat pintu/item, atau ikon *Bonk* usil saat dekat pasangan).
  * **Tombol Sekunder (Ukuran `42px` melingkari tombol utama):**
    * `RUN`: Tahan untuk berlari (*Sprint*).
    * `JUMP`: Melompat.
    * `EMOTE`: Membuka roda 5 pilihan emote cepat sesuai karakter aktif.
    * `ACTION`: Aksi khusus karakter (`Tidur` untuk Azzam / `Mode Ngambek` untuk Ruhana / `Suruh Tunggu` saat pasangan dalam *Follow Mode*).

# 3.4 Kotak Dialog Visual Novel (*Interaction Overlay*)
* Muncul saat menekan tombol interaksi (`K` / `A`) di depan NPC atau pasangan.
* **Tata Letak:**
  * Potret karakter pemain (`96x96px` berbingkai) muncul di **kiri bawah** di atas kotak dialog.
  * Potret karakter lawan bicara (`96x96px` berbingkai) muncul di **kanan bawah** di atas kotak dialog.
  * **Kotak Dialog Utama:** Panel krem `#F5E6C8` selebar `92%` layar di bagian bawah dengan *name tag* pembicara di sudut kiri atas kotak.
* **Menu Aksi Khusus Pasangan (Azzam <-> Ruhana):**
  * Di samping tombol `[Lanjut]`, tersedia tombol interaksi cepat: `[Puk-puk Kepala]`, `[Usilin / Bonk]`, `[Kasih Jajan]`, dan `[Tunggu di Sini]`.

# 3.5 Antarmuka HP In-Game (*Smartphone Overlay*)
* Saat ikon `[HP]` ditekan, muncul bingkai layar ponsel retro di tengah layar dengan 3 aplikasi utama:
  1. **Aplikasi Chat (WhatsApp Style):** Menampilkan riwayat pesan masuk (termasuk notifikasi darurat saat pasangan kelamaan menunggu seperti *"Kakakkk lama banget"* -> *"Y"*) beserta 2–3 tombol balasan cepat (*Preset Reply* / tombol `[Beliin Dimsum Mentai]`).
  2. **Mini-Game Kuis Memori:** Tampilan kartu kuis pilihan ganda berlatar ungu-krem seputar statistik chat asli kalian.
  3. **Daftar Misi (*Quest Log*):** Menampilkan objektif misi yang sedang diklaim beserta tombol `[Batalkan Misi]`.

# 3.6 Layar Inventory (*Shared Bag Grid*)
* Grid kotak `4 kolom x 3 baris` berbingkai kayu piksel.
* Mengklik salah satu item menampilkan panel deskripsi singkat di bagian bawah beserta tombol aksi: **`[Gunakan / Makan]`**, **`[Berikan ke Pasangan]`**, atau **`[Titipkan Tas (+Speed)]`**.