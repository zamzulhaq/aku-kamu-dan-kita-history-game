/**
 * inventory.js
 * Sistem Shared Inventory (Grid 4x3) & Efek Item Spesial (design.md §3.6 & PRDGAME.md §4.3):
 * - Makanan/Minuman bisa dimakan sendiri atau diberikan ke pasangan (memicu animasi makan Ruhana)
 * - Item Spesial "Tas Ruhana": memindahkan ke inventory Azzam otomatis menambah movement speed Ruhana!
 */

const ITEM_CATALOG = {
  dubay_cookie: {
    id: 'dubay_cookie',
    name: 'Dubay Chuwi Kuki',
    category: 'Makanan',
    icon: 'assets/items/item_dubay_cookie.png',
    desc: 'Jajanan wajib Ruhana tiap hari Jumat. Renyah, lumer, bikin mood langsung naik!',
    loveBonus: 6,
  },
  sempol: {
    id: 'sempol',
    name: 'Sempol x20',
    category: 'Makanan',
    icon: 'assets/items/item_sempol.png',
    desc: 'Porsi 20 tusuk saus pedas manis favorit Ruhana sepulang sekolah.',
    loveBonus: 5,
  },
  cimory_tiramisu: {
    id: 'cimory_tiramisu',
    name: 'Cimory Tiramisu',
    category: 'Minuman',
    icon: 'assets/items/item_cimory_tiramisu.png',
    desc: 'Cimory Fresh Milk rasa Tiramisu dingin, cocok diminum habis jogging CFD.',
    loveBonus: 4,
  },
  mie_gacoan: {
    id: 'mie_gacoan',
    name: 'Mie Gacoan',
    category: 'Makanan',
    icon: 'assets/items/item_mie_gacoan.png',
    desc: 'Kejutan pulang sekolah favorit Ruhana dan teman sekelasnya!',
    loveBonus: 6,
  },
  chatime: {
    id: 'chatime',
    name: 'Chatime Boba',
    category: 'Minuman',
    icon: 'assets/items/item_chatime.png',
    desc: 'Minuman boba manis peneman ngobrol santai di tepi danau.',
    loveBonus: 5,
  },
  dimsum_mentai: {
    id: 'dimsum_mentai',
    name: 'Dimsum Mentai',
    category: 'Makanan',
    icon: 'assets/items/item_dimsum_mentai.png',
    desc: 'Item pamungkas anti-ngambek! Bikin Ruhana langsung terharu.',
    loveBonus: 8,
  },
  tas_ruhana: {
    id: 'tas_ruhana',
    name: 'Tas Ruhana (+Speed)',
    category: 'Item Memori',
    icon: 'assets/items/item_tas_ruhana.png',
    desc: 'Jika dititipkan ke inventory Azzam, kecepatan gerak Ruhana otomatis bertambah +45%!',
    special: 'tas_ruhana',
  },
  novel_bab2: {
    id: 'novel_bab2',
    name: 'Novel Bab 2',
    category: 'Item Memori',
    icon: 'assets/items/item_novel_bab2.png',
    desc: '"Jika Sore Itu Tidak Hujan" Bab 2 — hati-hati ada karakter cewek ber-cardigan abu-abu bernama Ara!',
  },
  hp_lowbat: {
    id: 'hp_lowbat',
    name: 'HP Lowbat 2%',
    category: 'Item Memori',
    icon: 'assets/items/item_hp_lowbat.png',
    desc: 'Baterai kritis 2%, alasan klasik saat chat hampir ketiduran.',
  },
  voucher_icloud: {
    id: 'voucher_icloud',
    name: 'Voucher iCloud',
    category: 'Item Memori',
    icon: 'assets/items/item_voucher_icloud.png',
    desc: 'Penyimpanan tambahan biar semua foto kenangan kita muat terus.',
  },
  pashmina_baru: {
    id: 'pashmina_baru',
    name: 'Pashmina Baru',
    category: 'Temuan',
    icon: 'assets/items/item_pashmina_baru.png',
    desc: 'Pashmina lembut warna krem abu-abu favorit haann.',
  },
  kunci_motor: {
    id: 'kunci_motor',
    name: 'Kunci Motor',
    category: 'Temuan',
    icon: 'assets/items/item_kunci_motor.png',
    desc: 'Kunci motor Azzam dengan gantungan beruang lucu.',
  },
};

export class InventorySystem {
  constructor(callbacks) {
    this.cb = callbacks; // { getActiveChar, getPartnerChar, getRuhanaChar, onLoveDelta, onSpeedEffectChange, onToast }
    this.isOpen = false;
    this.selectedId = 'tas_ruhana';

    // Pemegang Tas Ruhana: 'ruhana' (normal) | 'azzam' (Ruhana dapat buff +45% Speed!)
    this.tasHolder = 'ruhana';

    // 12 slot (4x3 grid)
    this.items = [
      { id: 'tas_ruhana', qty: 1 },
      { id: 'dubay_cookie', qty: 2 },
      { id: 'sempol', qty: 1 },
      { id: 'cimory_tiramisu', qty: 1 },
      { id: 'mie_gacoan', qty: 1 },
      { id: 'chatime', qty: 1 },
      { id: 'dimsum_mentai', qty: 2 },
      { id: 'novel_bab2', qty: 1 },
      { id: 'hp_lowbat', qty: 1 },
      { id: 'voucher_icloud', qty: 1 },
      { id: 'pashmina_baru', qty: 1 },
      { id: 'kunci_motor', qty: 1 },
    ];

    this.modal = document.getElementById('inventory-modal');
    this.btnClose = document.getElementById('btn-close-inv');
    this.gridEl = document.getElementById('inv-grid');
    this.detailNameEl = document.getElementById('inv-detail-name');
    this.detailCatEl = document.getElementById('inv-detail-cat');
    this.detailDescEl = document.getElementById('inv-detail-desc');
    this.detailActionsEl = document.getElementById('inv-detail-actions');

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.close());
    }
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
    }
  }

  open() {
    this.isOpen = true;
    this.modal.classList.remove('hidden');
    this.render();
  }

  close() {
    this.isOpen = false;
    this.modal.classList.add('hidden');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  addItem(itemId, amount = 1) {
    if (!ITEM_CATALOG[itemId]) return;
    const existing = this.items.find((it) => it.id === itemId);
    if (existing) {
      existing.qty += amount;
    } else if (this.items.length < 12) {
      this.items.push({ id: itemId, qty: amount });
    }
    if (this.isOpen) this.render();
  }

  isSpeedBoostActive() {
    return this.tasHolder === 'azzam';
  }

  render() {
    this.gridEl.innerHTML = '';

    for (let i = 0; i < 12; i++) {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'inv-slot';

      const entry = this.items[i];
      if (entry && entry.qty > 0) {
        const meta = ITEM_CATALOG[entry.id];
        if (this.selectedId === entry.id) slot.classList.add('selected');

        const badge =
          entry.id === 'tas_ruhana'
            ? `<span class="slot-badge ${this.tasHolder === 'azzam' ? 'badge-speed' : ''}">${
                this.tasHolder === 'azzam' ? '+SPD' : 'HAAN'
              }</span>`
            : `<span class="slot-qty">x${entry.qty}</span>`;

        slot.innerHTML = `
          <img src="${meta.icon}" alt="${meta.name}" class="pixel-img" />
          ${badge}
        `;
        slot.addEventListener('click', () => {
          this.selectedId = entry.id;
          this.render();
        });
      } else {
        slot.classList.add('empty');
        slot.disabled = true;
      }

      this.gridEl.appendChild(slot);
    }

    this._renderDetail();
  }

  _renderDetail() {
    const entry = this.items.find((it) => it.id === this.selectedId && it.qty > 0);
    if (!entry) {
      this.detailNameEl.textContent = 'Pilih Item';
      this.detailCatEl.textContent = '';
      this.detailDescEl.textContent = 'Klik salah satu kotak di atas untuk melihat detail item.';
      this.detailActionsEl.innerHTML = '';
      return;
    }

    const meta = ITEM_CATALOG[entry.id];
    this.detailNameEl.textContent = meta.name;
    this.detailCatEl.textContent =
      entry.id === 'tas_ruhana'
        ? `Dibawa: ${this.tasHolder === 'azzam' ? 'Azzam (Ruhana +45% Speed!)' : 'Ruhana (Normal)'}`
        : meta.category;
    this.detailDescEl.textContent = meta.desc;
    this.detailActionsEl.innerHTML = '';

    if (entry.id === 'tas_ruhana') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inv-act-btn btn-highlight';
      btn.textContent =
        this.tasHolder === 'ruhana'
          ? 'Titipkan ke Azzam (+Speed Ruhana)'
          : 'Kembalikan ke Ruhana';
      btn.addEventListener('click', () => {
        this.tasHolder = this.tasHolder === 'ruhana' ? 'azzam' : 'ruhana';
        const ruhana = this.cb.getRuhanaChar();
        if (ruhana) {
          ruhana.bonusSpeedMultiplier = this.tasHolder === 'azzam' ? 1.45 : 1.0;
          if (this.tasHolder === 'azzam') {
            ruhana.sayEmote('Ringan banget! +SPEED!', 2.5);
          }
        }
        this.cb.onSpeedEffectChange(this.tasHolder === 'azzam');
        this.cb.onToast(
          this.tasHolder === 'azzam'
            ? 'Tas Ruhana dititipkan ke Azzam! Movement speed Ruhana meningkat +45%!'
            : 'Tas Ruhana dikembalikan ke Ruhana (kecepatan kembali normal).'
        );
        this.render();
      });
      this.detailActionsEl.appendChild(btn);
      return;
    }

    const isConsumable = meta.category === 'Makanan' || meta.category === 'Minuman';
    if (isConsumable) {
      // Tombol Gunakan / Makan
      const btnUse = document.createElement('button');
      btnUse.type = 'button';
      btnUse.className = 'inv-act-btn';
      btnUse.textContent = 'Gunakan / Makan';
      btnUse.addEventListener('click', () => {
        entry.qty -= 1;
        const active = this.cb.getActiveChar();
        if (active.id === 'ruhana') {
          active.triggerSpecial('eating', 2.4);
          active.sayEmote(`Enak banget ${meta.name}!`, 2.4);
        } else {
          active.sayEmote(`Mantap, ${meta.name}!`, 2.2);
        }
        this.cb.onLoveDelta(2);
        this.cb.onToast(`${active.config.displayName} menikmati ${meta.name}!`);
        this.close();
      });
      this.detailActionsEl.appendChild(btnUse);

      // Tombol Berikan ke Pasangan
      const btnGive = document.createElement('button');
      btnGive.type = 'button';
      btnGive.className = 'inv-act-btn btn-highlight';
      btnGive.textContent = 'Berikan ke Pasangan';
      btnGive.addEventListener('click', () => {
        entry.qty -= 1;
        const partner = this.cb.getPartnerChar();
        partner.clearNgambek();
        if (partner.id === 'ruhana') {
          partner.triggerSpecial('eating', 2.8);
          partner.sayEmote('Makasihh kakak sayang dehh!', 2.8);
        } else {
          partner.sayEmote('Wah makasih haann!', 2.6);
        }
        this.cb.onLoveDelta(meta.loveBonus || 5);
        this.cb.onToast(
          `${meta.name} diberikan ke ${partner.config.displayName}! Love Meter +${meta.loveBonus || 5}%`
        );
        this.close();
      });
      this.detailActionsEl.appendChild(btnGive);
    } else {
      const btnInspect = document.createElement('button');
      btnInspect.type = 'button';
      btnInspect.className = 'inv-act-btn';
      btnInspect.textContent = 'Kenang Item Ini';
      btnInspect.addEventListener('click', () => {
        this.cb.onToast(`${meta.name}: ${meta.desc}`);
        this.close();
      });
      this.detailActionsEl.appendChild(btnInspect);
    }
  }
}
