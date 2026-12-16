/**
 * main.js
 * Entry point game "Aku, Kamu, dan Kita" (Tahap 1, 2 & 3):
 * - Title Screen live pixel panorama (Gunung Batu & Danau Bekasi) + pilihan POV
 * - Multi-Layer Map & Portal Pintu (Rumah Ruhana, Rumah Azzam 2 Lt, Sekolah Bentuk L)
 * - State Ngambek berbasis timer (4.5 detik, otomatis kembali FOLLOW & menyusul)
 * - Kotak Dialog Visual Novel (K), HP In-Game (P), & Shared Inventory + Tas Ruhana (I)
 */

import { preloadAllAssets } from './assets.js';
import { InputManager } from './input.js';
import { Character } from './player.js';
import { WorldMap } from './map.js';
import { DialogSystem } from './dialog.js';
import { PhoneSystem } from './phone.js';
import { InventorySystem } from './inventory.js';

// ============================================================================
// DOM ELEMENTS
// ============================================================================
const titleScreen = document.getElementById('title-screen');
const gameScreen = document.getElementById('game-screen');
const gameShell = document.getElementById('game-shell');

const titleHotspots = document.getElementById('title-hotspots');

const gameCanvas = document.getElementById('game-canvas');
const gameCtx = gameCanvas.getContext('2d');
const viewportWrap = document.getElementById('viewport-wrap');
const portalFade = document.getElementById('portal-fade');

const btnPovAzzam = document.getElementById('btn-pov-azzam');
const btnPovRuhana = document.getElementById('btn-pov-ruhana');
const btnAlbumKita = document.getElementById('btn-album-kita');
const btnTitleSetting = document.getElementById('btn-title-setting');
const albumModal = document.getElementById('album-modal');
const btnCloseAlbum = document.getElementById('btn-close-album');

const settingsModal = document.getElementById('settings-modal');
const btnCloseSettings = document.getElementById('btn-close-settings');
const settingsTabBtns = document.querySelectorAll('.settings-tab-btn');
const settingsTabGuide = document.getElementById('settings-tab-guide');
const settingsTabPrefs = document.getElementById('settings-tab-prefs');
const btnPrefPad = document.getElementById('btn-pref-pad');
const prefHomeWrap = document.getElementById('pref-home-wrap');

const loadingWrap = document.getElementById('loading-bar-wrap');
const loadingText = document.getElementById('loading-text');
const loadingFill = document.getElementById('loading-fill');

const hudAvatarBox = document.getElementById('hud-avatar-box');
const hudAvatar = document.getElementById('hud-avatar');
const hudCharName = document.getElementById('hud-char-name');
const hudSpeedBadge = document.getElementById('hud-speed-badge');
const hudZoneName = document.getElementById('hud-zone-name');
const hudPartnerStatus = document.getElementById('hud-partner-status');
const hudLoveFill = document.getElementById('hud-love-fill');
const hudLovePct = document.getElementById('hud-love-pct');

const btnSwitchChar = document.getElementById('btn-switch-char');
const btnOpenPhone = document.getElementById('btn-open-phone');
const btnOpenInv = document.getElementById('btn-open-inv');
const btnOpenSettings = document.getElementById('btn-open-settings');
const btnBackHome = document.getElementById('btn-back-home');

const emoteWheel = document.getElementById('emote-wheel');
const emoteList = document.getElementById('emote-list');
const toastBanner = document.getElementById('toast-banner');

const deckPoseLabel = document.getElementById('deck-pose-label');
const deckCoords = document.getElementById('deck-coords');

// ============================================================================
// STATE GAME
// ============================================================================
const state = {
  mode: 'TITLE', // 'TITLE' | 'PLAYING'
  activeCharId: 'azzam', // 'azzam' | 'ruhana'
  loveMeter: 78,
  world: new WorldMap(),
  chars: {
    azzam: new Character('azzam', 680, 520),
    ruhana: new Character('ruhana', 735, 520),
  },
  camera: { x: 0, y: 0 },
  viewW: 480,
  viewH: 300,
  timeSec: 0,
  toastTimer: 0,
  portalCooldown: 0,
};

const input = new InputManager();

// ============================================================================
// HELPERS: TOAST, LOVE METER, HUD
// ============================================================================
function showToast(msg, duration = 2.6) {
  toastBanner.textContent = msg;
  toastBanner.classList.remove('hidden');
  state.toastTimer = duration;
}

function getActiveChar() {
  return state.chars[state.activeCharId];
}

function getPartnerChar() {
  return state.chars[state.activeCharId === 'azzam' ? 'ruhana' : 'azzam'];
}

function addLove(delta) {
  state.loveMeter = Math.max(0, Math.min(100, Math.round(state.loveMeter + delta)));
  updateHudIdentity();
}

function updateHudIdentity() {
  const active = getActiveChar();
  const partner = getPartnerChar();

  hudCharName.textContent = active.config.displayName;
  hudAvatar.src = `assets/${active.id}/${active.id}_portrait.png`;
  hudAvatarBox.classList.toggle('pov-azzam', active.id === 'azzam');
  hudAvatarBox.classList.toggle('pov-ruhana', active.id === 'ruhana');

  // Tampilkan badge +SPEED jika Tas Ruhana dititipkan ke Azzam & Ruhana aktif
  const speedActive = inventory.isSpeedBoostActive() && active.id === 'ruhana';
  hudSpeedBadge.classList.toggle('hidden', !speedActive);

  const isNgambek = partner.ngambekTimer > 0 || partner.partnerState === 'NGAMBEK';
  const pState = isNgambek
    ? `NGAMBEK (${Math.ceil(partner.ngambekTimer)}s)`
    : partner.partnerState;

  hudPartnerStatus.textContent = `${partner.config.displayName}: ${pState}`;
  hudPartnerStatus.className =
    'status-pill ' +
    (isNgambek
      ? 'status-ngambek'
      : partner.partnerState === 'WAIT'
      ? 'status-wait'
      : 'status-follow');

  const clampedLove = Math.max(0, Math.min(100, Math.round(state.loveMeter)));
  hudLoveFill.style.width = `${clampedLove}%`;
  hudLovePct.textContent = `${clampedLove}%`;
}

// ============================================================================
// MODUL TAHAP 3: INVENTORY, PHONE, DIALOG
// ============================================================================
const inventory = new InventorySystem({
  getActiveChar,
  getPartnerChar,
  getRuhanaChar: () => state.chars.ruhana,
  onLoveDelta: (d) => addLove(d),
  onSpeedEffectChange: () => updateHudIdentity(),
  onToast: (m) => showToast(m, 3.0),
});

const phone = new PhoneSystem({
  getActiveCharId: () => state.activeCharId,
  onLoveDelta: (d) => addLove(d),
  onToast: (m) => showToast(m, 2.6),
  onPartnerReply: (replyText) => {
    const partner = getPartnerChar();
    const shortMsg = replyText.length > 36 ? replyText.slice(0, 34) + '...' : replyText;
    partner.sayEmote(shortMsg, 2.8);
  },
});

const dialog = new DialogSystem({
  onLoveDelta: (d) => addLove(d),
  onGiveItem: (itemId) => {
    inventory.addItem(itemId, 1);
    showToast('Item baru masuk ke Tas Bersama (Inventory)!', 2.4);
  },
  onPartnerBonk: () => handleSpecialAction(),
  onToggleWait: () => togglePartnerWait(),
  onOpenInventory: () => inventory.open(),
  onToast: (m) => showToast(m, 2.6),
});

function isOverlayBlocking() {
  return dialog.isOpen || phone.isOpen || inventory.isOpen || !settingsModal.classList.contains('hidden');
}

// ============================================================================
// MODAL SETTING & BANTUAN
// ============================================================================
function openSettings(defaultTab = 'guide') {
  if (phone.isOpen) phone.close();
  if (inventory.isOpen) inventory.close();
  if (dialog.isOpen) dialog.close();
  emoteWheel.classList.add('hidden');
  prefHomeWrap.classList.toggle('hidden', state.mode !== 'PLAYING');
  switchSettingsTab(defaultTab);
  settingsModal.classList.remove('hidden');
}

function closeSettings() {
  settingsModal.classList.add('hidden');
}

function switchSettingsTab(tab) {
  settingsTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.stab === tab));
  settingsTabGuide.classList.toggle('hidden', tab !== 'guide');
  settingsTabPrefs.classList.toggle('hidden', tab !== 'prefs');
}

// Layout tombol kayu title screen kini 100% responsif via CSS Flexbox di atas background full-bleed
function positionTitleHotspots() {
  // Tidak perlu lagi kalkulasi pixel hotspot manual karena tombol sudah elemen kayu pixel asli
}

// ============================================================================
// EMOTE, SWITCH, INTERAKSI, SPECIAL ACTION (BONK TIMER 4.5s)
// ============================================================================
function rebuildEmoteWheel() {
  const active = getActiveChar();
  emoteList.innerHTML = '';
  for (const text of active.config.emotes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emote-chip';
    btn.textContent = text;
    btn.addEventListener('click', () => {
      active.sayEmote(text, 2.8);
      emoteWheel.classList.add('hidden');
      if (text.toLowerCase().includes('sayang')) {
        addLove(2);
      }
    });
    emoteList.appendChild(btn);
  }
}

function toggleEmoteWheel() {
  if (isOverlayBlocking()) return;
  if (emoteWheel.classList.contains('hidden')) {
    rebuildEmoteWheel();
    emoteWheel.classList.remove('hidden');
  } else {
    emoteWheel.classList.add('hidden');
  }
}

function switchCharacter() {
  if (isOverlayBlocking()) return;
  const prev = getActiveChar();
  prev.clearNgambek();
  prev.partnerState = 'FOLLOW';
  state.activeCharId = state.activeCharId === 'azzam' ? 'ruhana' : 'azzam';
  const next = getActiveChar();
  next.clearSpecial();
  next.clearNgambek();
  emoteWheel.classList.add('hidden');
  updateHudIdentity();
  showToast(`Beralih ke POV ${next.config.displayName} (${next.config.nick})!`, 2.0);
}

function togglePartnerWait() {
  const partner = getPartnerChar();
  if (partner.ngambekTimer > 0) {
    showToast(`${partner.config.displayName} masih ngambek (${Math.ceil(partner.ngambekTimer)} dtk lagi)!`, 2.0);
    return;
  }
  if (partner.partnerState === 'FOLLOW') {
    partner.partnerState = 'WAIT';
    partner.sayEmote('Oke, aku tunggu sini ya', 2.2);
    showToast(`${partner.config.displayName} menunggu di sini.`, 2.2);
  } else {
    partner.partnerState = 'FOLLOW';
    partner.clearSpecial();
    partner.sayEmote('Yuk jalan lagi!', 2.0);
    showToast(`${partner.config.displayName} kembali mengikuti (FOLLOW).`, 2.0);
  }
  updateHudIdentity();
}

function handleInteract() {
  if (phone.isOpen || inventory.isOpen) return;
  if (dialog.isOpen) {
    dialog.close();
    return;
  }

  const active = getActiveChar();
  const partner = getPartnerChar();

  // 1. Titik interaksi sedikit ke arah hadap pemain agar terasa natural (ala Pokémon/Stardew)
  const dirOffset = {
    up: { x: 0, y: -22 },
    down: { x: 0, y: 22 },
    left: { x: -22, y: 0 },
    right: { x: 22, y: 0 },
  }[active.dir] || { x: 0, y: 0 };

  const probeX = active.x + dirOffset.x;
  const probeY = active.y + dirOffset.y;

  const nearNpc = state.world.findNearestInteractable(probeX, probeY, 64);
  const distPartner = Math.hypot(partner.x - probeX, partner.y - probeY);

  if (nearNpc && nearNpc.dist <= distPartner + 12) {
    if (nearNpc.type === 'ambient') {
      // Warga latar: cukup bubble chat singkat di atas kepala tanpa Visual Novel penuh
      state.world.triggerAmbientChat(nearNpc.target);
    } else {
      dialog.openNpcDialog(active, nearNpc.target);
    }
    return;
  }

  // 2. Jika dekat pasangan -> buka Kotak Dialog Visual Novel Pasangan
  if (Math.hypot(partner.x - active.x, partner.y - active.y) < 74) {
    dialog.openPartnerDialog(active, partner);
    return;
  }

  showToast('Dekati pasangan atau NPC lalu tekan K untuk berdialog.', 2.0);
}

/**
 * Aksi Spesial tombol Z:
 * - Azzam dekat Ruhana: Bonk/Noel usil -> memicu state Ngambek otomatis berbasis timer (4.5 dtk),
 *   BUKAN toggle permanen! Selama 4.5 detik Ruhana diam di tempat (stop follow) dengan pose ngambek
 *   & balon ("Dihh!" / "Parah ah!"), Azzam membalas "Maaf sayang hehe", lalu setelah timer habis
 *   Ruhana otomatis kembali ke FOLLOW dan menyusul Azzam.
 */
function handleSpecialAction() {
  if (isOverlayBlocking()) return;
  const active = getActiveChar();
  const partner = getPartnerChar();
  const distPartner = Math.hypot(partner.x - active.x, partner.y - active.y);

  if (active.id === 'azzam') {
    if (distPartner < 80) {
      active.triggerSpecial('bonk', 1.1);
      active.sayEmote('Maaf sayang hehe', 2.8);
      partner.triggerTimedNgambek(4.5);
      showToast('Ruhana ngambek 4.5 detik gara-gara di-bonk! Coba jalan menjauh, nanti dia nyusul.', 3.2);
      updateHudIdentity();
    } else {
      const toggled = active.triggerSpecial('sleep', Infinity);
      if (toggled) {
        active.sayEmote('Zzz... ngantuk', 2.2);
      }
    }
  } else {
    if (distPartner < 80) {
      active.triggerSpecial('roasting', 2.0);
      active.sayEmote('Yeuu dasar kakak!', 2.4);
      partner.triggerSpecial('pusing', 2.0);
      partner.sayEmote('Maaf haann hehe', 2.4);
    } else {
      const toggled = active.triggerSpecial('ngambek', 3.0);
      if (toggled) {
        active.sayEmote('Dihh, ngambek ah!', 2.2);
      }
    }
  }
}

// ============================================================================
// PORTAL PINTU (Multi-Layer Map Transition)
// ============================================================================
function enterPortal(portal) {
  state.portalCooldown = 0.7;
  portalFade.classList.add('active');

  setTimeout(() => {
    state.world.setMap(portal.targetMap);

    const active = getActiveChar();
    const partner = getPartnerChar();
    active.x = portal.spawnX;
    active.y = portal.spawnY;

    // Pindahkan pasangan tepat di belakang/samping pemain
    partner.x = Math.max(36, Math.min(state.world.width - 36, portal.spawnX + 32));
    partner.y = Math.max(60, Math.min(state.world.height - 28, portal.spawnY));
    partner.clearNgambek();
    partner.partnerState = 'FOLLOW';

    // Snap kamera
    const maxCamX = Math.max(0, state.world.width - state.viewW);
    const maxCamY = Math.max(0, state.world.height - state.viewH);
    state.camera.x = Math.max(0, Math.min(maxCamX, active.x - state.viewW / 2));
    state.camera.y = Math.max(0, Math.min(maxCamY, active.y - state.viewH / 2 - 14));

    updateHudIdentity();
    showToast(`Memasuki: ${state.world.current.title}`, 2.4);

    setTimeout(() => {
      portalFade.classList.remove('active');
    }, 90);
  }, 150);
}

// ============================================================================
// RESPONSIVE LOGICAL RESOLUTION (100% Fullscreen Desktop & Mobile)
// ============================================================================
function resizeGameCanvas() {
  const rect = viewportWrap.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const aspect = rect.width / rect.height;
  const targetShort = window.innerWidth <= 768 ? 320 : 420;

  if (aspect >= 1) {
    state.viewH = targetShort;
    state.viewW = Math.round(targetShort * aspect);
  } else {
    state.viewW = targetShort;
    state.viewH = Math.round(targetShort / aspect);
  }

  gameCanvas.width = state.viewW;
  gameCanvas.height = state.viewH;
  gameCtx.imageSmoothingEnabled = false;
}

// ============================================================================
// MAIN GAME UPDATE & RENDER
// ============================================================================
function updateGame(dt) {
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) {
      toastBanner.classList.add('hidden');
    }
  }
  if (state.portalCooldown > 0) {
    state.portalCooldown -= dt;
  }

  // Shortcut Escape untuk menutup modal/dialog
  if (input.consume('escape')) {
    if (dialog.isOpen) dialog.close();
    if (phone.isOpen) phone.close();
    if (inventory.isOpen) inventory.close();
    closeSettings();
    emoteWheel.classList.add('hidden');
  }

  // Shortcut P (HP) & I (Tas)
  if (input.consume('phone')) {
    if (inventory.isOpen) inventory.close();
    if (dialog.isOpen) dialog.close();
    phone.toggle();
  }
  if (input.consume('inventory')) {
    if (phone.isOpen) phone.close();
    if (dialog.isOpen) dialog.close();
    inventory.toggle();
  }

  if (input.consume('interact')) handleInteract();

  // Jika dialog / HP / Inventory terbuka, jeda gerakan karakter
  if (isOverlayBlocking()) {
    input.consume('jump');
    input.consume('special');
    input.consume('emote');
    input.consume('switchChar');
    return;
  }

  if (input.consume('switchChar')) switchCharacter();
  if (input.consume('emote')) toggleEmoteWheel();
  if (input.consume('special')) handleSpecialAction();

  const active = getActiveChar();
  const partner = getPartnerChar();

  if (input.consume('jump')) {
    active.triggerJump();
  }

  const wasNgambek = partner.ngambekTimer > 0;
  active.updateControlled(dt, input, state.world);
  const ngambekFinished = partner.updatePartner(dt, active, state.world);
  state.world.updateAmbient(dt);

  // Sync HUD countdown saat ngambek atau begitu selesai ngambek -> FOLLOW
  if (wasNgambek || ngambekFinished) {
    updateHudIdentity();
    if (ngambekFinished) {
      showToast(`${partner.config.displayName} sudah nggak ngambek lagi dan langsung menyusul!`, 2.4);
    }
  }

  // Cek Portal Pintu
  if (state.portalCooldown <= 0) {
    const portal = state.world.checkPortal(active.x, active.y);
    if (portal) {
      enterPortal(portal);
      return;
    }
  }

  // Kamera mengikuti pemain aktif
  const targetCamX = active.x - state.viewW / 2;
  const targetCamY = active.y - state.viewH / 2 - 14;
  const lerp = Math.min(1, dt * 8.5);
  state.camera.x += (targetCamX - state.camera.x) * lerp;
  state.camera.y += (targetCamY - state.camera.y) * lerp;

  const maxCamX = Math.max(0, state.world.width - state.viewW);
  const maxCamY = Math.max(0, state.world.height - state.viewH);
  state.camera.x = Math.max(0, Math.min(maxCamX, state.camera.x));
  state.camera.y = Math.max(0, Math.min(maxCamY, state.camera.y));

  hudZoneName.textContent = state.world.getZoneName(active.x, active.y);
  if (deckPoseLabel) deckPoseLabel.textContent = active.getPoseLabel();
  if (deckCoords) deckCoords.textContent = `X:${Math.round(active.x)} Y:${Math.round(active.y)}`;
}

function renderGame() {
  const ctx = gameCtx;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, state.viewW, state.viewH);

  const camX = Math.round(state.camera.x);
  const camY = Math.round(state.camera.y);

  ctx.save();
  ctx.translate(-camX, -camY);

  state.world.drawGround(ctx, camX, camY, state.viewW, state.viewH, state.timeSec);

  const renderables = state.world.getRenderables();
  const active = getActiveChar();
  const partner = getPartnerChar();

  renderables.push({
    sortY: active.y,
    draw: (c) => active.draw(c, true),
  });
  renderables.push({
    sortY: partner.y,
    draw: (c) => partner.draw(c, false),
  });

  renderables.sort((a, b) => a.sortY - b.sortY);
  for (const item of renderables) {
    item.draw(ctx);
  }

  ctx.restore();
}

// ============================================================================
// FLOW START / BACK HOME
// ============================================================================
function startGame(povCharId) {
  state.activeCharId = povCharId;
  state.world.setMap('global_map');

  if (povCharId === 'azzam') {
    // Spawn tepat di depan Rumah Azzam (sesuai mapFIX.js user)
    state.chars.azzam.x = 608;
    state.chars.azzam.y = 1236;
    state.chars.ruhana.x = 656;
    state.chars.ruhana.y = 1236;
  } else {
    // Spawn tepat di depan Rumah Ruhana (sesuai mapFIX.js user)
    state.chars.ruhana.x = 208;
    state.chars.ruhana.y = 1236;
    state.chars.azzam.x = 256;
    state.chars.azzam.y = 1236;
  }

  state.chars.azzam.clearSpecial();
  state.chars.ruhana.clearSpecial();
  state.chars.azzam.clearNgambek();
  state.chars.ruhana.clearNgambek();
  state.chars.azzam.partnerState = 'FOLLOW';
  state.chars.ruhana.partnerState = 'FOLLOW';

  titleScreen.classList.remove('active');
  gameScreen.classList.add('active');
  state.mode = 'PLAYING';

  resizeGameCanvas();
  const active = getActiveChar();
  state.camera.x = Math.max(0, Math.min(state.world.width - state.viewW, active.x - state.viewW / 2));
  state.camera.y = Math.max(0, Math.min(state.world.height - state.viewH, active.y - state.viewH / 2 - 14));

  updateHudIdentity();
}

function backToTitle() {
  state.mode = 'TITLE';
  dialog.close();
  phone.close();
  inventory.close();
  closeSettings();
  emoteWheel.classList.add('hidden');
  gameScreen.classList.remove('active');
  titleScreen.classList.add('active');
  positionTitleHotspots();
}

// ============================================================================
// EVENT LISTENERS & BOOTSTRAP
// ============================================================================
btnPovAzzam.addEventListener('click', () => startGame('azzam'));
btnPovRuhana.addEventListener('click', () => startGame('ruhana'));
btnAlbumKita.addEventListener('click', () => albumModal.classList.remove('hidden'));
btnTitleSetting.addEventListener('click', () => openSettings('guide'));
btnCloseAlbum.addEventListener('click', () => albumModal.classList.add('hidden'));
albumModal.addEventListener('click', (e) => {
  if (e.target === albumModal) albumModal.classList.add('hidden');
});

btnOpenSettings.addEventListener('click', () => openSettings('guide'));
btnCloseSettings.addEventListener('click', closeSettings);
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) closeSettings();
});
settingsTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchSettingsTab(btn.dataset.stab));
});
btnPrefPad.addEventListener('click', () => {
  const isOn = gameShell.classList.toggle('show-desktop-pad');
  btnPrefPad.textContent = isOn ? 'AKTIF' : 'MATI';
  btnPrefPad.classList.toggle('on', isOn);
});

btnSwitchChar.addEventListener('click', switchCharacter);
btnOpenPhone.addEventListener('click', () => {
  if (inventory.isOpen) inventory.close();
  if (dialog.isOpen) dialog.close();
  closeSettings();
  phone.toggle();
});
btnOpenInv.addEventListener('click', () => {
  if (phone.isOpen) phone.close();
  if (dialog.isOpen) dialog.close();
  closeSettings();
  inventory.toggle();
});
btnBackHome.addEventListener('click', backToTitle);

window.addEventListener('resize', () => {
  if (state.mode === 'PLAYING') {
    resizeGameCanvas();
  } else {
    positionTitleHotspots();
  }
});

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  state.timeSec += dt;

  if (state.mode === 'PLAYING') {
    updateGame(dt);
    renderGame();
  }

  requestAnimationFrame(loop);
}

async function init() {
  btnPovAzzam.disabled = true;
  btnPovRuhana.disabled = true;
  positionTitleHotspots();
  requestAnimationFrame(loop);

  await preloadAllAssets((pct, done, total) => {
    loadingFill.style.width = `${Math.round(pct * 100)}%`;
    loadingText.textContent = `Memuat seluruh sprite (${done}/${total})...`;
  });

  loadingWrap.classList.add('hidden');
  btnPovAzzam.disabled = false;
  btnPovRuhana.disabled = false;
}

init();
