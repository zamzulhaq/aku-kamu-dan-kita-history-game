/**
 * player.js
 * Karakter Utama (Azzam & Ruhana):
 * - Gerakan Top-Down 4 arah + diagonal mulus + Sprint + Jump arc
 * - Animasi 4-frame walk cycle & pose spesial (Sleep/Bonk untuk Azzam; Sit/Ngambek/Roasting untuk Ruhana)
 * - Partner Follow AI / Wait mode
 * - Gelembung Emote cepat di atas kepala karakter
 */

import { Assets } from './assets.js';

export const CHAR_CONFIG = {
  azzam: {
    id: 'azzam',
    displayName: 'Azzam',
    nick: 'Zaam',
    accent: '#5D9CEC',
    emotes: ['Dadahh', 'Yapyapp', 'Dasaar kamu', 'Iyaa haan', 'Sayang'],
    defaultSpecial: 'sleep',
    partnerSpecial: 'bonk',
  },
  ruhana: {
    id: 'ruhana',
    displayName: 'Ruhana',
    nick: 'haann',
    accent: '#AC92EC',
    emotes: ['Dadah', 'Yeuhh', 'Y', 'Okee kakk', 'Sayang deh'],
    defaultSpecial: 'ngambek',
    partnerSpecial: 'roasting',
  },
};

const SPRITE_SCALE = 0.33; // 104x190 -> ~34x63 px di kanvas logis

export class Character {
  constructor(charId, x, y) {
    this.id = charId;
    this.config = CHAR_CONFIG[charId];
    this.x = x; // Pusat kaki (feet anchor X)
    this.y = y; // Pusat kaki (feet anchor Y)

    // Hitbox kaki untuk kolisi 3/4 Top-Down
    this.halfW = 10;
    this.halfH = 6;

    // Arah & gerak
    this.dir = 'down'; // 'down' | 'up' | 'left' | 'right'
    this.baseSpeed = 105; // px / detik
    this.sprintMultiplier = 1.62;
    this.bonusSpeedMultiplier = 1.0; // Efek +Speed (mis. Tas Ruhana dititipkan ke Azzam)
    this.moving = false;
    this.sprinting = false;

    // Animasi jalan (4 frame)
    this.animFrame = 0;
    this.animTimer = 0;

    // Lompat (Jump arc)
    this.z = 0;
    this.vz = 0;
    this.gravity = 560;

    // Pose spesial ('sleep' | 'bonk' | 'pusing' | 'phone' | 'sit' | 'eating' | 'ngambek' | 'roasting' | null)
    this.specialPose = null;
    this.specialTimer = 0;

    // Timer Mode Ngambek Otomatis (tidak toggle permanen saat di-Bonk Azzam)
    this.ngambekTimer = 0;

    // Gelembung emote
    this.emoteText = '';
    this.emoteTimer = 0;

    // Status partner AI ('FOLLOW' | 'WAIT' | 'NGAMBEK')
    this.partnerState = 'FOLLOW';
  }

  /**
   * Memicu state ngambek berbasis timer (default 4.5 detik).
   * Selama ngambekTimer > 0 karakter berhenti di tempat dan tidak mengikuti;
   * begitu habis, otomatis kembali ke FOLLOW dan menyusul pemain.
   */
  triggerTimedNgambek(duration = 4.5) {
    this.ngambekTimer = duration;
    this.specialPose = 'ngambek';
    this.specialTimer = duration;
    this.partnerState = 'NGAMBEK';
    this.moving = false;
    const reactions = ['Dihh!', 'Parah ah!'];
    const msg = reactions[Math.floor(Math.random() * reactions.length)];
    this.sayEmote(msg, Math.min(duration, 3.6));
  }

  clearNgambek() {
    this.ngambekTimer = 0;
    if (this.specialPose === 'ngambek') {
      this.specialPose = null;
      this.specialTimer = 0;
    }
    if (this.partnerState === 'NGAMBEK') {
      this.partnerState = 'FOLLOW';
    }
  }

  triggerJump() {
    if (this.z > 0) return false;
    this.clearSpecial();
    this.vz = 175;
    return true;
  }

  triggerSpecial(poseName, duration = 2.4) {
    if (this.specialPose === poseName && duration === Infinity) {
      this.clearSpecial();
      return false;
    }
    this.specialPose = poseName;
    this.specialTimer = duration;
    return true;
  }

  clearSpecial() {
    this.specialPose = null;
    this.specialTimer = 0;
  }

  sayEmote(text, duration = 2.6) {
    this.emoteText = text;
    this.emoteTimer = duration;
  }

  /**
   * Update karakter yang sedang dikendalikan pemain.
   */
  updateControlled(dt, input, worldMap) {
    this._tickTimers(dt);

    const move = input.getMoveVector();
    this.sprinting = input.isSprinting();

    if (move.moving) {
      this.clearSpecial();
      this.moving = true;

      // Tentukan arah menghadap dominan (4 arah)
      if (Math.abs(move.x) > Math.abs(move.y)) {
        this.dir = move.x < 0 ? 'left' : 'right';
      } else {
        this.dir = move.y < 0 ? 'up' : 'down';
      }

      const speed =
        this.baseSpeed *
        this.bonusSpeedMultiplier *
        (this.sprinting ? this.sprintMultiplier : 1);
      const dx = move.x * speed * dt;
      const dy = move.y * speed * dt;

      this._moveWithCollision(dx, dy, worldMap);

      // Laju animasi kaki menyesuaikan jalan vs lari
      const frameInterval = this.sprinting ? 0.1 : 0.15;
      this.animTimer += dt;
      if (this.animTimer >= frameInterval) {
        this.animTimer -= frameInterval;
        this.animFrame = (this.animFrame + 1) % 4;
      }
    } else {
      this.moving = false;
      this.animTimer = 0;
      this.animFrame = 0;
    }

    this._updateJump(dt);
  }

  /**
   * Update karakter pasangan (Partner AI: FOLLOW / WAIT / NGAMBEK berbasis timer).
   * Mengembalikan true jika terjadi transisi state (mis. selesai ngambek -> FOLLOW).
   */
  updatePartner(dt, leader, worldMap) {
    this._tickTimers(dt);
    this._updateJump(dt);

    // State Ngambek otomatis berbasis timer (ngambekTimer > 0)
    if (this.ngambekTimer > 0) {
      this.ngambekTimer -= dt;
      this.moving = false;
      this.animFrame = 0;
      this.specialPose = 'ngambek';
      this.partnerState = 'NGAMBEK';

      if (this.ngambekTimer <= 0) {
        this.ngambekTimer = 0;
        this.specialPose = null;
        this.specialTimer = 0;
        this.partnerState = 'FOLLOW';
        this.sayEmote('Hmph, tungguin ih!', 2.0);
        return true; // transisi selesai ngambek -> langsung susul
      }
      return false;
    }

    if (this.partnerState === 'WAIT') {
      this.moving = false;
      this.animFrame = 0;
      if (this.id === 'ruhana' && !this.specialPose) {
        this.specialPose = 'sit';
        this.specialTimer = Infinity;
      }
      return false;
    }

    const dx = leader.x - this.x;
    const dy = leader.y - this.y;
    const dist = Math.hypot(dx, dy);
    const followDist = 44;

    if (dist > followDist) {
      if (this.specialPose === 'sit' || this.specialPose === 'sleep') {
        this.clearSpecial();
      }
      this.moving = true;
      const nx = dx / dist;
      const ny = dy / dist;

      if (Math.abs(nx) > Math.abs(ny)) {
        this.dir = nx < 0 ? 'left' : 'right';
      } else {
        this.dir = ny < 0 ? 'up' : 'down';
      }

      const catchupSpeed =
        (dist > 110
          ? this.baseSpeed * 1.72
          : leader.sprinting
          ? this.baseSpeed * 1.5
          : this.baseSpeed * 1.02) * this.bonusSpeedMultiplier;

      this._moveWithCollision(nx * catchupSpeed * dt, ny * catchupSpeed * dt, worldMap);

      const frameInterval = catchupSpeed > 130 ? 0.1 : 0.15;
      this.animTimer += dt;
      if (this.animTimer >= frameInterval) {
        this.animTimer -= frameInterval;
        this.animFrame = (this.animFrame + 1) % 4;
      }
    } else {
      this.moving = false;
      this.animTimer = 0;
      this.animFrame = 0;
    }
    return false;
  }

  _tickTimers(dt) {
    if (this.specialTimer > 0 && Number.isFinite(this.specialTimer)) {
      this.specialTimer -= dt;
      if (this.specialTimer <= 0) {
        this.specialPose = null;
        this.specialTimer = 0;
      }
    }
    if (this.emoteTimer > 0) {
      this.emoteTimer -= dt;
      if (this.emoteTimer <= 0) {
        this.emoteText = '';
        this.emoteTimer = 0;
      }
    }
  }

  _updateJump(dt) {
    if (this.z > 0 || this.vz > 0) {
      this.z += this.vz * dt;
      this.vz -= this.gravity * dt;
      if (this.z <= 0) {
        this.z = 0;
        this.vz = 0;
      }
    }
  }

  _moveWithCollision(dx, dy, worldMap) {
    // Gerak sumbu X dulu agar bisa meluncur mulus di dinding
    const nextX = this.x + dx;
    if (!worldMap.collides(nextX, this.y, this.halfW, this.halfH)) {
      this.x = nextX;
    }

    // Lalu gerak sumbu Y
    const nextY = this.y + dy;
    if (!worldMap.collides(this.x, nextY, this.halfW, this.halfH)) {
      this.y = nextY;
    }

    // Clamp ke batas dunia
    this.x = Math.max(20, Math.min(worldMap.width - 20, this.x));
    this.y = Math.max(40, Math.min(worldMap.height - 16, this.y));
  }

  getCurrentSprite() {
    const bucket = Assets[this.id];
    if (!bucket) return null;

    if (this.specialPose && bucket[this.specialPose]) {
      return bucket[this.specialPose];
    }

    if (this.moving) {
      return bucket[`walk_${this.dir}_${this.animFrame}`] || bucket[`idle_${this.dir}`];
    }

    return bucket[`idle_${this.dir}`] || bucket.idle_down;
  }

  getPoseLabel() {
    if (this.specialPose) return this.specialPose.toUpperCase();
    if (this.z > 1) return 'JUMP';
    if (this.moving) return this.sprinting ? `RUN ${this.dir.toUpperCase()}` : `WALK ${this.dir.toUpperCase()}`;
    return `IDLE ${this.dir.toUpperCase()}`;
  }

  draw(ctx, isActivePlayer = false) {
    const img = this.getCurrentSprite();
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    // 1. Bayangan di tanah (mengecil saat melompat)
    const shadowScale = Math.max(0.55, 1 - this.z / 75);
    ctx.save();
    ctx.fillStyle = 'rgba(20, 18, 31, 0.34)';
    ctx.beginPath();
    ctx.ellipse(drawX, drawY - 1, 12 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Indikator cincin tipis di bawah kaki pemain aktif
    if (isActivePlayer) {
      ctx.save();
      ctx.strokeStyle = this.config.accent;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(drawX, drawY - 1, 14, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Sprite karakter (jangkar bottom-center)
    let spriteH = 62;
    if (img) {
      const w = Math.round(img.width * SPRITE_SCALE);
      const h = Math.round(img.height * SPRITE_SCALE);
      spriteH = h;
      ctx.drawImage(img, Math.round(drawX - w / 2), Math.round(drawY - h - this.z), w, h);
    }

    // 4. Name tag kecil
    ctx.save();
    ctx.font = 'bold 11px VT323, monospace';
    ctx.textAlign = 'center';
    const labelY = Math.round(drawY - spriteH - this.z - 4);
    ctx.fillStyle = 'rgba(20, 18, 31, 0.72)';
    const tagW = Math.max(34, ctx.measureText(this.config.nick).width + 8);
    ctx.fillRect(Math.round(drawX - tagW / 2), labelY - 10, tagW, 11);
    ctx.fillStyle = this.config.accent;
    ctx.fillText(this.config.nick, drawX, labelY - 1);
    ctx.restore();

    // 5. Gelembung Emote (jika aktif)
    if (this.emoteText) {
      this._drawEmoteBubble(ctx, drawX, labelY - 16, this.emoteText);
    }
  }

  _drawEmoteBubble(ctx, cx, bottomY, text) {
    ctx.save();
    ctx.font = '14px VT323, monospace';
    const textW = ctx.measureText(text).width;
    const padX = 7;
    const boxW = Math.ceil(textW + padX * 2);
    const boxH = 18;
    const bx = Math.round(cx - boxW / 2);
    const by = Math.round(bottomY - boxH);

    // Kotak krem berbingkai kayu piksel
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(bx - 2, by - 2, boxW + 4, boxH + 4);
    ctx.fillStyle = '#F5E6C8';
    ctx.fillRect(bx, by, boxW, boxH);

    // Ekor gelembung
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(cx - 3, by + boxH + 1, 6, 3);
    ctx.fillStyle = '#F5E6C8';
    ctx.fillRect(cx - 2, by + boxH, 4, 2);

    // Teks
    ctx.fillStyle = '#231915';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, by + boxH / 2 + 1);
    ctx.restore();
  }
}
