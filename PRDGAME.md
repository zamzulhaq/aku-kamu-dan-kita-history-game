## 1. Ringkasan Produk & Konsep Dasar

# 1.1 Identitas Game
* **Judul Game:** Aku Kamu dan Kita
* **Genre:** Top-Down 2D Pixel Art Sandbox RPG & Interactive Story (Perspektif 3/4 ala *Pokémon* / *Stardew Valley*)
* **Platform Target:** Mobile-First Web (HTML5 Canvas responsif dengan Virtual Analog & Tombol Sentuh) dan Desktop Web (dukungan keyboard).
* **Sumber Cerita:** Diadaptasi dari log percakapan WhatsApp asli (8–14 Agustus 2026) serta *inside jokes* keseharian Azzam Khalifatulhaq (`Zaam`) dan Ruhana Hamizah (`haann`).

# 1.2 Pilar Gameplay
* **Dual-POV Storyline:** Di halaman awal (*Home Page*), pemain memilih peran sebagai **Azzam** atau **Ruhana**. Peta dunia (*map*) tetap sama, namun alur misi utama, perspektif dialog, dan objektif berbeda sesuai karakter yang dipilih.
* **Sandbox Free-Roam + Triggered Quests:** Pemain bebas menjelajahi seluruh kota dan masuk-keluar interior bangunan melalui portal pintu. Misi cerita aktif ketika pemain berinteraksi dengan NPC tertentu dan menekan tombol **Claim Misi** (dapat di-*cancel* kapan saja).
* **Zero Game-Over Philosophy:** Tidak ada pilihan yang mengakibatkan *Game Over* kaku. Pilihan pemain mengubah cabang dialog, reaksi emosional pasangan, atau memicu mekanik **Mode Ngambek Aktif**.

---

## 2. Arsitektur Karakter & Mekanik Kontrol

# 2.1 Karakter Utama & Sistem Switch
* **Azzam (`Zaam`):**
  * *Visual:* Rambut ikal hitam bervolume, kemeja/jaket kasual krem dengan tali *sling bag*, dan celana gelap.
  * *Aksi Spesial:* **Tidur (*Sleep*)** dan **Mukul Usil (*Bonk/Poke*)** — jika diarahkan ke NPC Ruhana, memicu Ruhana ngambek lalu otomatis/dapat dibalas Azzam dengan *"Maaf sayang hehe"*.
  * *Emote Preset:* `Dadahh`, `Yapyapp`, `Dasaar kamu`, `Iyaa haan`, `Sayang`.
* **Ruhana (`haann`):**
  * *Visual:* Wajah oval lembut dengan riasan natural, pashmina krem/abu-abu lembut, mengenakan **seragam SMA (putih abu-abu)**.
  * *Aksi Spesial:* **Marah / Ngambek** (aktif manual atau otomatis ketika diusili Azzam / ditunggu terlalu lama) serta **Roasting / Yeuu**.
  * *Emote Preset:* `Dadah`, `Yeuhh`, `Y`, `Okee kakk`, `Sayang deh`.
* **Aturan Switch Karakter:** Di luar misi wajib yang menjadikan salah satu karakter sebagai target NPC, pemain dapat berganti kendali antara Azzam dan Ruhana secara bebas dengan sistem *shared inventory*.

# 2.2 Sistem Kendali (UI Mobile & Desktop)
* **Gerakan Dasar:** 4 arah (Atas, Bawah, Kiri, Kanan), **Lari (*Sprint*)**, dan **Lompat (*Jump*)**.
* **Kontrol Layar Sentuh (Prioritas HP):** Virtual Analog di sisi kiri bawah; tombol aksi di sisi kanan bawah (`Interaksi / K`, `Sprint`, `Jump`, `Emote`, `Tas / Inventory`, `HP / Chat`).
* **Kontrol Keyboard (Laptop):** `WASD` / Panah (Gerak), `Shift` (Sprint), `Space` (Jump), `K` / `Enter` (Interaksi), `I` (Inventory), `P` (Buka HP).

---

## 3. Dunia Game & Peta Lokasi (*Multi-Layer Map*)

Perpindahan antara area luar (*Global Map*) dan dalam ruangan (*Interior Map*) menggunakan **Portal Pintu**.

# 3.1 Interior Bangunan
* **Rumah Ruhana (1 Lantai Luas + Halaman Pengajian):**
  * *Eksterior:* Rumah 1 lantai luas dengan halaman samping berpaga tertutup untuk tempat pengajian.
  * *Interior:* Kamar Ruhana (kasur, meja belajar, lemari), Kamar Adik (NPC **Khansa** [anak ke-2, kelas 6 SD], **Syafiq** [anak ke-3], dan **Ubay** [bungsu]), Kamar Umi (NPC **Umi**), Ruang Keluarga (NPC **Abi** di luar kamar), dan Dapur.
* **Rumah Azzam (2 Lantai):**
  * *Lantai 2:* Kamar Azzam (meja komputer *dual-monitor* ngoding), Kamar ke-2 (NPC **Abi**), Ruang TV, dan **Area Cuci/Jemur Baju** (lokasi *mini-quest* membantu Umi).
  * *Lantai 1:* Kamar Umi (NPC **Umi**), Dapur, Ruang Makan, dan Taman.
* **Sekolah Ruhana (Bangunan Bentuk L):**
  * *Eksterior:* Gedung sekolah memanjang lalu berbelok membentuk huruf **L**.
  * *Interior:* Ruang kelas dan halaman sekolah berisi NPC sahabat Ruhana (**Bina** [hijab nuansa ungu], **Dini** [wajah tirus, memakai cadar], **Hanun** [pipi bulat, tanpa kacamata]), **Ustadzah**, **Ustadz**, serta NPC antagonis komedi **Ust. Fashelwash (Cuci Muka)** yang caper/gatelan.

# 3.2 Zona Global Map
* **Area Jajan Sekolah & Gerai Kuliner:** Lapak *Dubay Chuwi Kuki*, *Sempol*, *Cimory Fresh Milk Tiramisu*, serta gerai **Gacoan** dan **Chatime**.
* **Zona CFD, Danau & Spot Bekasi:** Lintasan jogging CFD, area danau, dan bangku tepi danau yang merepresentasikan momen Azzam menyamperin Ruhana ke Bekasi.
* **Kampus UPI:** Area kampus Azzam.
* **Pasteur & Rumah Ocid:** Tempat nongkrong Azzam bersama teman dekatnya **Ocid** (bertubuh gemuk, rambut keriting) yang memicu telat membalas pesan.
* **Kantor Kerja (Azrahstore):** Kantor tempat Azzam bekerja dengan NPC **Teteh-teteh kantor** yang memuji kinerja Azzam (memicu rasa cemburu Ruhana).
* **Gunung Batu:** Area pendakian dengan mekanik zona sinyal lemah/delay saat mendaki puncak.
* **Easter Egg Tersembunyi:** Siluet karakter serba hitam dengan ikon tanda tanya (`?`) dan *name tag* **"Fulan"** sebagai sindiran masa lalu.

---

## 4. Mekanik Gameplay, Misi & Interaksi

# 4.1 Daftar Misi Aksi Per Zona (Berdasarkan POV)
* **Rumah Azzam & Ruhana:**
  * *POV Azzam:* Misi lomba bangun sebelum subuh (menjaga skor dari kekalahan `4-0`) dan *mini-game* menjemur baju di balkon lantai 2.
  * *POV Ruhana:* Misi menyiapkan bekal di dapur bersama Umi, berinteraksi dengan Khansa/Syafiq/Ubay, dan berpamitan ke Abi sebelum berangkat sekolah.
* **Sekolah & Gerai Makanan:**
  * *POV Azzam:* Misi kejutan pulang sekolah — membeli **Gacoan** (untuk Ruhana dan teman sekelasnya), **Chatime**, serta **Dubay Chuwi Kuki**, lalu mengantarkannya tepat waktu saat jam pulang.
  * *POV Ruhana:* Misi interaksi bebas bersama sahabat sekolah (**Bina**, **Dini**, **Hanun**), mengobrol dengan Ustadz/Ustadzah, serta menghindari/me-*roasting* **Ust. Fashelwash**.
* **CFD, Danau & Bekasi:**
  * *POV Azzam:* Misi menemani Ruhana jogging di CFD, menyelesaikan **Teka-Teki Makanan Favorit Ruhana** agar tidak salah membelikan jajanan, dilanjutkan *cutscene* ngobrol santai di danau Bekasi.
  * *POV Ruhana:* Misi jogging CFD, tebak-tebakan jajanan favorit, dan mendaki Gunung Batu sambil mencari titik sinyal hijau agar chat tidak *delay*.
* **Pasteur & Kantor:**
  * *POV Azzam:* Misi menyelesaikan pekerjaan kantor (dengan interaksi bersama teteh-teteh kantor) dan nongkrong di rumah **Ocid** di Pasteur.
  * *POV Ruhana:* Misi mengecek kesibukan Azzam di kantor/Pasteur saat chat mulai lambat dibalas.

# 4.2 Sistem Follow Mode, Wait Timer & Mode Ngambek Aktif
* **Perintah Tunggu (*Wait Command*):** Saat pasangan dalam mode mengikuti (*Follow Mode*), pemain dapat menginstruksikan pasangan untuk menunggu di tempat. Karakter yang menunggu akan diam, lalu duduk jika dibiarkan lama.
* **Notifikasi Timer & Cabang Respon (POV Azzam):**
  * Jika *timer* menunggu habis, HP Azzam berbunyi dengan pesan: *"Kakakkk lama banget"* diikuti *"Y"*.
  * Muncul 2 pilihan tombol di HP:
    1. **`[Beliin Langsung (Dimsum Mentai)]`:** Memicu reaksi terharu otomatis dari Ruhana (*"Makasihh kakak sayang dehh"*) dan menambah *Love Meter*.
    2. **`[Tanya "Ruhan mau apa?"]`:** Membuat Ruhana kesal dan meminta Azzam segera kembali serta mengaktifkan *Follow Mode* lagi.
* **Notifikasi Timer (POV Ruhana):**
  * Jika Azzam disuruh menunggu terlalu lama, muncul pesan dari Azzam: *"Ruhan lagi di mana?"* / *"Ih Ruhan gk ada kabar"*. Ruhana membalas *"Iya kak bentar lagi kok"* dan harus segera kembali menemui Azzam.
* **Konsekuensi Pelanggaran — Mode Ngambek Aktif:**
  * Apabila *timer* diabaikan hingga batas maksimal, pasangan memasuki **Mode Ngambek Aktif** (animasi cemberut, membelakangi pemain, dan menolak *Follow Mode* maupun misi utama).
  * **Cara Memulihkan (*Apology Quest*):** Pemain harus memberikan item makanan/jajanan kesukaan dari *Inventory* atau melakukan interaksi bujukan (*puk-puk kepala* / spam emote *"Sayang"* / *"Maaf"*) hingga indikator mood kembali normal.

# 4.3 Sistem Dialog Visual Novel, HP In-Game & Inventory
* **Dialog Visual Novel (`Tombol K`):** Menampilkan potret karakter di sisi kiri dan kanan layar dengan kotak dialog di bagian bawah. Khusus interaksi Azzam & Ruhana dilengkapi menu aksi khusus (*Bonk Usil*, *Puk-puk*, *Beri Barang*, *Gombal*).
* **Aplikasi HP In-Game:**
  * **Chat Preset:** Mengirim pesan cepat terstruktur antara Azzam dan Ruhana yang memengaruhi respons emosional masing-masing.
  * **Mini-Game Kuis Memori Chat (Data Asli Log Chat 8–14 Agt 2026):**
    * Total kata *"maaf"* / *"maap"* yang diucapkan Azzam: **14 kali**.
    * Kata andalan Ruhana saat me-*roasting*: **"Yeuu"** dan **"Dihh"** (masing-masing **18 kali**), selain *"Kak"* (55x) dan *"Iya"* (48x).
    * Jajanan wajib Ruhana tiap hari Jumat: **Dubay Chuwi Kuki** (selain *Sempol* porsi 20 tusuk dan *Cimory Fresh Milk Tiramisu*).
    * Insiden cukur rambut Azzam kena *nerf* ("atasnya dikit aja deh" malah jadi cepak/botak).
    * Ruhana kepanasan/cemburu membaca novel *Jika Sore Itu Tidak Hujan* bab 2 karena karakter Azam mencari cewek ber-cardigan abu-abu bernama "Ara".
* **Inventory & Efek Item Spesial:**
  * Kategori item: **Makanan/Minuman** (*Dubay Chuwi Kuki*, *Sempol x20*, *Cimory Tiramisu*, *Mie Gacoan*, *Chatime*, *Dimsum Mentai*), **Item Memori** (*Tas Ruhana*, *Novel Bab 2*, *HP Lowbat 2%*, *Voucher iCloud*), dan **Barang Temuan Random** (*Pashmina Baru*, *Karcis Parkir*, *Payung Lipat*, *Kunci Motor*).
  * *Mekanik Konsumsi Otomatis:* Makanan yang diberikan kepada Ruhana dapat langsung dimakan dengan animasi khusus (kecuali saat sedang kenyang atau dalam mode ngambek).
  * *Item Spesial — Tas Ruhana:* Jika item **Tas Ruhana** dipindahkan ke *Inventory* Azzam, kecepatan gerak (*movement speed*) karakter Ruhana otomatis bertambah secara signifikan.