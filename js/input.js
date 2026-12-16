/**
 * input.js
 * Pengelola input terpadu: Keyboard (Desktop) + Virtual Analog & Action Pad (Mobile).
 */

export class InputManager {
  constructor() {
    this.keys = new Set();

    // Vektor analog virtual (-1 .. 1)
    this.analog = { x: 0, y: 0, active: false, pointerId: null };

    // Status tombol sentuh yang ditahan
    this.touchSprint = false;

    // Antrian aksi sekali-tekan (edge-triggered)
    this.pending = {
      jump: false,
      interact: false,
      special: false,
      emote: false,
      switchChar: false,
      phone: false,
      inventory: false,
      escape: false,
    };

    this._bindKeyboard();
    this._bindVirtualAnalog();
    this._bindActionPad();
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)
      ) {
        e.preventDefault();
      }

      if (!this.keys.has(code)) {
        if (code === 'Space') this.pending.jump = true;
        if (code === 'KeyK' || code === 'Enter') this.pending.interact = true;
        if (code === 'KeyZ') this.pending.special = true;
        if (code === 'KeyQ') this.pending.emote = true;
        if (code === 'KeyE' || code === 'Tab') this.pending.switchChar = true;
        if (code === 'KeyP') this.pending.phone = true;
        if (code === 'KeyI') this.pending.inventory = true;
        if (code === 'Escape') this.pending.escape = true;
      }

      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.touchSprint = false;
      this._resetAnalog();
    });
  }

  _bindVirtualAnalog() {
    const base = document.getElementById('analog-base');
    const knob = document.getElementById('analog-knob');
    if (!base || !knob) return;

    this._analogBase = base;
    this._analogKnob = knob;
    const maxRadius = 34;

    const updateFromClient = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      knob.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`;

      const normX = dx / maxRadius;
      const normY = dy / maxRadius;
      const deadzone = 0.16;

      if (Math.hypot(normX, normY) < deadzone) {
        this.analog.x = 0;
        this.analog.y = 0;
      } else {
        this.analog.x = normX;
        this.analog.y = normY;
      }
    };

    base.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      base.setPointerCapture(e.pointerId);
      this.analog.active = true;
      this.analog.pointerId = e.pointerId;
      knob.classList.add('active');
      updateFromClient(e.clientX, e.clientY);
    });

    base.addEventListener('pointermove', (e) => {
      if (!this.analog.active || e.pointerId !== this.analog.pointerId) return;
      e.preventDefault();
      updateFromClient(e.clientX, e.clientY);
    });

    const endAnalog = (e) => {
      if (e.pointerId !== this.analog.pointerId) return;
      this._resetAnalog();
    };

    base.addEventListener('pointerup', endAnalog);
    base.addEventListener('pointercancel', endAnalog);
  }

  _resetAnalog() {
    this.analog.active = false;
    this.analog.pointerId = null;
    this.analog.x = 0;
    this.analog.y = 0;
    if (this._analogKnob) {
      this._analogKnob.style.transform = 'translate(-50%, -50%)';
      this._analogKnob.classList.remove('active');
    }
  }

  _bindActionPad() {
    const bindHold = (id, onDown, onUp) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.classList.add('pressed');
        onDown();
      });
      const release = () => {
        el.classList.remove('pressed');
        if (onUp) onUp();
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointerleave', release);
      el.addEventListener('pointercancel', release);
    };

    bindHold(
      'btn-act-run',
      () => { this.touchSprint = true; },
      () => { this.touchSprint = false; }
    );
    bindHold('btn-act-jump', () => { this.pending.jump = true; });
    bindHold('btn-act-primary', () => { this.pending.interact = true; });
    bindHold('btn-act-special', () => { this.pending.special = true; });
    bindHold('btn-act-emote', () => { this.pending.emote = true; });
  }

  /**
   * Mengembalikan vektor gerakan 4/8 arah yang sudah dinormalisasi.
   */
  getMoveVector() {
    let x = 0;
    let y = 0;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y += 1;

    if (x === 0 && y === 0 && this.analog.active) {
      x = this.analog.x;
      y = this.analog.y;
    }

    const mag = Math.hypot(x, y);
    if (mag > 1) {
      x /= mag;
      y /= mag;
    }

    return { x, y, moving: mag > 0.14 };
  }

  isSprinting() {
    return (
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touchSprint
    );
  }

  consume(actionName) {
    const val = Boolean(this.pending[actionName]);
    this.pending[actionName] = false;
    return val;
  }
}
