/**
 * dialog.js
 * Kotak Dialog Visual Novel (design.md §3.4):
 * - Potret karakter pemain (kiri bawah) & potret lawan bicara (kanan bawah)
 * - Kotak dialog krem berbingkai kayu + name tag pembicara
 * - Pilihan reaksi untuk NPC maupun aksi spesial pasangan (Puk-puk, Bonk, Kasih Jajan, Tunggu/Ajak Jalan)
 */

export class DialogSystem {
  constructor(callbacks) {
    this.cb = callbacks; // { onLoveDelta, onGiveItem, onPartnerBonk, onToggleWait, onOpenInventory, onToast }
    this.isOpen = false;

    this.overlay = document.getElementById('vn-dialog-overlay');
    this.leftImg = document.getElementById('vn-portrait-left');
    this.rightImg = document.getElementById('vn-portrait-right');
    this.speakerEl = document.getElementById('vn-speaker-name');
    this.textEl = document.getElementById('vn-dialog-text');
    this.choicesEl = document.getElementById('vn-choices');
    this.btnClose = document.getElementById('vn-btn-close');

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.close());
    }
  }

  openNpcDialog(activeChar, npc) {
    this.isOpen = true;
    this.overlay.classList.remove('hidden');

    this.leftImg.src = `assets/${activeChar.id}/${activeChar.id}_portrait.png`;
    this.leftImg.alt = activeChar.config.displayName;

    this.rightImg.src = `assets/npcs/${npc.sprite}.png`;
    this.rightImg.alt = npc.name;

    this.speakerEl.textContent = npc.name;
    this.textEl.textContent = npc.dialog?.text || 'Halo!';
    this._renderNpcChoices(npc, npc.dialog?.choices || []);
  }

  openPartnerDialog(activeChar, partnerChar) {
    this.isOpen = true;
    this.overlay.classList.remove('hidden');

    this.leftImg.src = `assets/${activeChar.id}/${activeChar.id}_portrait.png`;
    this.leftImg.alt = activeChar.config.displayName;

    this.rightImg.src = `assets/${partnerChar.id}/${partnerChar.id}_portrait.png`;
    this.rightImg.alt = partnerChar.config.displayName;

    this.speakerEl.textContent = `${partnerChar.config.displayName} (${partnerChar.config.nick})`;

    if (partnerChar.ngambekTimer > 0) {
      this.textEl.textContent =
        partnerChar.id === 'ruhana'
          ? 'Dihh! Lagian kakak iseng banget sih noel-noel! Aku lagi ngambek nih!'
          : 'Hehe iya deh maaf haann, jangan ngambek dong...';
    } else if (partnerChar.partnerState === 'WAIT') {
      this.textEl.textContent =
        partnerChar.id === 'ruhana'
          ? 'Kakakkk lama banget deh, udah siap jalan lagi belum?'
          : 'Ruhan udah beres? Yuk jalan lagi!';
    } else {
      this.textEl.textContent =
        partnerChar.id === 'ruhana'
          ? 'Mau ke mana lagi kita kak? Jajan Dubay Kuki atau keliling Danau Bekasi?'
          : 'Gimana haann, mau aku temenin ke mana sekarang?';
    }

    this._renderPartnerActions(activeChar, partnerChar);
  }

  _renderNpcChoices(npc, choices) {
    this.choicesEl.innerHTML = '';

    if (!choices.length) {
      const btn = this._makeChoiceBtn('Oke, terima kasih!', () => this.close());
      this.choicesEl.appendChild(btn);
      return;
    }

    for (const ch of choices) {
      const btn = this._makeChoiceBtn(ch.label, () => {
        this.textEl.textContent = ch.reply || 'Oke!';
        if (ch.love) this.cb.onLoveDelta(ch.love);
        if (ch.giveItem) this.cb.onGiveItem(ch.giveItem);

        // Ganti tombol jadi [Lanjut / Tutup]
        this.choicesEl.innerHTML = '';
        this.choicesEl.appendChild(
          this._makeChoiceBtn('Lanjut', () => this.close(), 'choice-primary')
        );
      });
      this.choicesEl.appendChild(btn);
    }
  }

  _renderPartnerActions(activeChar, partnerChar) {
    this.choicesEl.innerHTML = '';

    // 1. Puk-puk Kepala
    this.choicesEl.appendChild(
      this._makeChoiceBtn('Puk-puk Kepala', () => {
        partnerChar.clearNgambek();
        partnerChar.sayEmote(
          partnerChar.id === 'ruhana' ? 'Hehe makasihh kakak~' : 'Hehe makasih haann~',
          2.6
        );
        this.cb.onLoveDelta(3);
        this.textEl.textContent =
          partnerChar.id === 'ruhana'
            ? 'Ih apaan sih puk-puk... hehe tapi makasihh kakak sayang dehh!'
            : 'Wah adem banget di-puk-puk, semangat lagi nih!';
        this.choicesEl.innerHTML = '';
        this.choicesEl.appendChild(this._makeChoiceBtn('Tutup', () => this.close(), 'choice-primary'));
      })
    );

    // 2. Usilin / Bonk (atau Roasting)
    const usilLabel = activeChar.id === 'azzam' ? 'Usilin / Bonk' : 'Roasting / Yeuu';
    this.choicesEl.appendChild(
      this._makeChoiceBtn(usilLabel, () => {
        this.close();
        this.cb.onPartnerBonk();
      })
    );

    // 3. Kasih Jajan -> Buka Inventory
    this.choicesEl.appendChild(
      this._makeChoiceBtn('Kasih Jajan', () => {
        this.close();
        this.cb.onOpenInventory();
      })
    );

    // 4. Tunggu di Sini / Ajak Jalan
    const waitLabel = partnerChar.partnerState === 'WAIT' ? 'Ajak Jalan (Follow)' : 'Tunggu di Sini';
    this.choicesEl.appendChild(
      this._makeChoiceBtn(waitLabel, () => {
        this.cb.onToggleWait();
        this.close();
      })
    );
  }

  _makeChoiceBtn(label, onClick, extraClass = '') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `vn-choice-btn ${extraClass}`.trim();
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }

  close() {
    this.isOpen = false;
    this.overlay.classList.add('hidden');
  }
}
