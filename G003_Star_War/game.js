/* =====================================================
   G003 - STAR WAR (CHIẾN BINH NGÂN HÀ)
   Version: 1.2.0 (Upright Ship + Shooting Enemies + Final Boss)
   Protocol: PyQuest Universal Game Contract v2.0
   ===================================================== */

(() => {
  "use strict";

  const BRIDGE_VERSION = "2.0";
  const MAX_GAME_SECONDS = 120;
  const INITIAL_SHIELDS = 3;
  const HELP_COST = 10;
  const BOMB_COST = HELP_COST * 2; // Tăng gấp đôi XP cho quyền bom (20 XP)
  const EMP_BLAST_COUNT = 6;
  const MAX_AMMO = 30;
  const INITIAL_AMMO = 30;
  const AMMO_PACK_AMOUNT = 15;

  // Kho ảnh động & sprite online (Twemoji / Animated GIF / Multi-frame sprites)
  const SPRITE_URLS = {
    player: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f680.png",
    ufo: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f6f8.png",
    meteor: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/2604.png",
    boss: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f47e.png",
    explosion: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f4a5.png",
    shield: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f6e1.png",
    ammoBox: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f4e6.png",
    spark: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/2728.png"
  };

  // Ảnh động (Animated GIF / Animated WebP) cho hiệu ứng nổ & năng lượng
  const ANIMATED_MEDIA_URLS = {
    explosionGif: "https://media.giphy.com/media/3o7abAHo2pUb5m29gI/giphy.gif",
    warpGif: "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif"
  };

  const SKIN_PRESETS = {
    cyber_falcon: {
      id: "cyber_falcon",
      name: "Ưng Bạc Cyber",
      bgTop: "#060b19",
      bgBottom: "#0c1938",
      nebulaColor: "rgba(56, 189, 248, 0.14)",
      starColor: "#e2e8f0",
      shipPrimary: "#38bdf8",
      shipSecondary: "#818cf8",
      shipCore: "#f8fafc",
      flameStart: "#fef08a",
      flameMid: "#38bdf8",
      laserColor: "#fde047",
      shieldColor: "#38bdf8",
      spriteKey: "player"
    },
    solar_phoenix: {
      id: "solar_phoenix",
      name: "Phượng Hoàng Lửa",
      bgTop: "#190906",
      bgBottom: "#351409",
      nebulaColor: "rgba(251, 146, 60, 0.18)",
      starColor: "#fef3c7",
      shipPrimary: "#f97316",
      shipSecondary: "#facc15",
      shipCore: "#fffbeb",
      flameStart: "#ffffff",
      flameMid: "#f97316",
      laserColor: "#fb923c",
      shieldColor: "#facc15",
      spriteKey: "player"
    },
    emerald_viper: {
      id: "emerald_viper",
      name: "Mãng Xà Ngọc Lục",
      bgTop: "#041511",
      bgBottom: "#092c24",
      nebulaColor: "rgba(52, 211, 153, 0.16)",
      starColor: "#d1fae5",
      shipPrimary: "#10b981",
      shipSecondary: "#2dd4bf",
      shipCore: "#ecfdf5",
      flameStart: "#bbf7d0",
      flameMid: "#10b981",
      laserColor: "#4ade80",
      shieldColor: "#34d399",
      spriteKey: "player"
    },
    nebula_phantom: {
      id: "nebula_phantom",
      name: "Bóng Ma Tinh Vân",
      bgTop: "#14071f",
      bgBottom: "#290d3f",
      nebulaColor: "rgba(232, 121, 249, 0.18)",
      starColor: "#fae8ff",
      shipPrimary: "#d946ef",
      shipSecondary: "#8b5cf6",
      shipCore: "#fdf4ff",
      flameStart: "#f5d0fe",
      flameMid: "#c026d3",
      laserColor: "#f472b6",
      shieldColor: "#e879f9",
      spriteKey: "player"
    }
  };

  const LEVELS = [
    {"level": 1, "title": "Khởi động", "enemySpeed": 1.15, "spawnIntervalMs": 1150, "targetKills": 12, "enemyHp": 1, "enemyShotChance": 0.15, "bossHp": 6},
    {"level": 2, "title": "Tuần tra", "enemySpeed": 1.35, "spawnIntervalMs": 950, "targetKills": 14, "enemyHp": 1, "enemyShotChance": 0.25, "bossHp": 8},
    {"level": 3, "title": "Chiến đấu", "enemySpeed": 1.65, "spawnIntervalMs": 780, "targetKills": 20, "enemyHp": 1, "enemyShotChance": 0.35, "bossHp": 12},
    {"level": 4, "title": "Bão thiên thạch", "enemySpeed": 1.95, "spawnIntervalMs": 640, "targetKills": 26, "enemyHp": 2, "enemyShotChance": 0.45, "bossHp": 16},
    {"level": 5, "title": "Hạm đội bóng tối", "enemySpeed": 2.3, "spawnIntervalMs": 520, "targetKills": 34, "enemyHp": 2, "enemyShotChance": 0.55, "bossHp": 22}
  ];

  const $ = (id) => document.getElementById(id);

  const canvas = $("starCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const levelDisplayElement = $("levelDisplay");
  const shieldValueElement = $("shieldValue");
  const killsValueElement = $("killsValue");
  const timerElement = $("timer");
  const progressTextElement = $("progressText");
  const progressBarElement = $("progressBar");
  const ammoValueElement = $("ammoValue");
  const weaponModeValueElement = $("weaponModeValue");
  const xpValueElement = $("xpValue");
  const messageElement = $("message");

  const repairShieldButton = $("repairShieldBtn");
  const empBlastButton = $("empBlastBtn");
  const refillAmmoButton = $("refillAmmoBtn");
  const specialCrateButton = $("specialCrateBtn");
  const preGameOverlay = $("preGameOverlay");
  const startBattleBtn = $("startBattleBtn");
  const skinSelect = $("skinSelect");
  const soundButton = $("soundBtn");
  const themeButton = $("themeBtn");

  const moveLeftBtn = $("moveLeftBtn");
  const moveRightBtn = $("moveRightBtn");
  const fireBtn = $("fireBtn");

  const resultModal = $("resultModal");
  const resultIcon = $("resultIcon");
  const resultTitle = $("resultTitle");
  const resultMessage = $("resultMessage");
  const finalKillsElement = $("finalKills");
  const finalShieldElement = $("finalShield");
  const finalTimeElement = $("finalTime");
  const finalXpSpentElement = $("finalXpSpent");
  const finalXpTextElement = $("finalXpText");

  let contractContext = {
    projectId: "standalone",
    currencyLabel: "XP",
    theme: "cyber_arena",
    language: "vi",
    mode: "normal",
    studentId: "",
    sessionId: "",
    subtopicId: "",
    winCount: 0,
    totalAttempts: 0,
    potentialRewardXp: 0,
    gameConfig: {}
  };

  let currentLevel = 0;
  let currentLevelConfig = LEVELS[0];

  let shields = INITIAL_SHIELDS;
  let ammo = INITIAL_AMMO;
  let maxAmmo = MAX_AMMO;
  let weaponMode = "normal"; // "normal" | "spread" | "piercing"
  let weaponTimerSec = 0;
  let lastAmmoDropTime = 0;
  let animClock = 0;
  let kills = 0;
  let targetKills = LEVELS[0].targetKills;
  let shotsFired = 0;
  let hitsLanded = 0;
  let currentStreak = 0;
  let maxCombo = 0;
  let helpUses = 0;

  let initialXp = 0;
  let currentXp = 0;
  let xpSpent = 0;

  let gameStarted = false;
  let gameFinished = false;
  let gameOverSent = false;
  let soundEnabled = true;
  let currentThemeMode = "dark";
  let currentSkinId = "cyber_falcon";
  let bridgeInitialized = false;

  let remainingSeconds = MAX_GAME_SECONDS;
  let startedAt = 0;
  let elapsedSeconds = 0;
  let timerInterval = null;
  let animFrameId = null;
  let lastFrameTime = 0;
  let lastSpawnTime = 0;
  let lastShotTime = 0;
  let screenShakeTime = 0;
  let screenShakeMagnitude = 0;
  let finalBossSpawned = false;
  let finalBossDefeated = false;

  let inputEventsCount = 0;
  let focusLostCount = 0;

  const loadedSprites = {};
  const animatedGifs = {};

  function preloadOnlineSprites() {
    Object.entries(SPRITE_URLS).forEach(([key, url]) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (img.naturalWidth > 0) {
          loadedSprites[key] = img;
        }
      };
      img.src = url;
    });

    Object.entries(ANIMATED_MEDIA_URLS).forEach(([key, url]) => {
      const gifImg = new Image();
      gifImg.crossOrigin = "anonymous";
      gifImg.decoding = "async";
      gifImg.onload = () => {
        if (gifImg.naturalWidth > 0) {
          animatedGifs[key] = gifImg;
        }
      };
      gifImg.src = url;
    });
  }

  let audioCtx = null;
  function getAudioContext() {
    if (!soundEnabled) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playSfx(type) {
    if (!soundEnabled) return;
    try {
      if (window.SoundManager && typeof window.SoundManager.play === "function") {
        window.SoundManager.play(type);
      }
    } catch (e) {}

    const ac = getAudioContext();
    if (!ac) return;

    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.connect(gain);
      gain.connect(ac.destination);

      if (type === "laser") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.09);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (type === "enemy_laser") {
        osc.type = "square";
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "hit") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.085);
      } else if (type === "explode") {
        osc.type = "square";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "boss_alert") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(280, now + 0.18);
        osc.frequency.linearRampToValueAtTime(120, now + 0.36);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.start(now);
        osc.stop(now + 0.39);
      } else if (type === "damage") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(65, now + 0.28);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (type === "powerup") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (type === "win") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === "gameover") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.4);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.41);
      }
    } catch (e) {}
  }

  const keys = {
    left: false,
    right: false,
    fire: false
  };

  const player = {
    x: 360,
    y: 486,
    w: 48,
    h: 48,
    speed: 440
  };

  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let ammoPacks = [];
  let explosions = [];
  let boss = null;
  let particles = [];
  let shockwaves = [];
  let floatingTexts = [];
  let stars = [];

  function triggerScreenShake(durationSec = 0.22, magnitude = 7) {
    screenShakeTime = Math.max(screenShakeTime, durationSec);
    screenShakeMagnitude = Math.max(screenShakeMagnitude, magnitude);
  }

  function spawnCollisionEffect(x, y, color = "#38bdf8", big = false) {
    const count = big ? 24 : 10;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = (big ? 115 : 65) + Math.random() * (big ? 200 : 110);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: (big ? 3.5 : 2.2) + Math.random() * 2.5,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6
      });
    }
    shockwaves.push({
      x,
      y,
      r: 6,
      maxR: big ? 64 : 26,
      color,
      life: big ? 0.34 : 0.18,
      maxLife: big ? 0.34 : 0.18
    });
  }

  function spawnFloatingLabel(text, x, y, color = "#fde047") {
    floatingTexts.push({
      text,
      x,
      y,
      vy: -42,
      color,
      life: 0.8,
      maxLife: 0.8
    });
  }

  function initStars() {
    const w = canvas ? canvas.width : 720;
    const h = canvas ? canvas.height : 540;
    stars = Array.from({ length: 65 }, (_, i) => ({
      x: (i * 97) % w,
      y: (i * 53) % h,
      r: (i % 3) + 1,
      v: 42 + (i % 4) * 26
    }));
  }

  function syncHudOffset() {
    const hud = document.getElementById("pq-shared-hud");
    if (hud) hud.remove();
    document.body.classList.remove("has-shared-hud");
  }

  function postToParent(payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, "*");
      }
    } catch (err) {
      console.warn("Không gửi được message lên parent:", err);
    }
  }

  function sendGameReady() {
    postToParent({
      type: "GAME_READY",
      bridgeVersion: BRIDGE_VERSION
    });
  }

  function sendXpUpdate() {
    postToParent({
      type: "XP_UPDATE",
      projectId: contractContext.projectId,
      studentId: contractContext.studentId,
      sessionId: contractContext.sessionId,
      xpSpent: xpSpent,
      xpAfter: currentXp
    });
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function getElapsedSeconds() {
    if (!startedAt) return Math.min(MAX_GAME_SECONDS, elapsedSeconds);
    return Math.min(MAX_GAME_SECONDS, Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
  }

  function applySoundSetting(enabled) {
    soundEnabled = Boolean(enabled);
    if (soundButton) {
      soundButton.textContent = soundEnabled ? "🔊" : "🔇";
      soundButton.setAttribute("aria-label", soundEnabled ? "Tắt âm thanh" : "Bật âm thanh");
    }
  }

  function updateThemeButton() {
    if (!themeButton) return;
    const isLight = currentThemeMode === "light";
    themeButton.textContent = isLight ? "🌙" : "☀️";
  }

  function getCurrentSkin() {
    return SKIN_PRESETS[currentSkinId] || SKIN_PRESETS.cyber_falcon;
  }

  function applySkinSetting(skinId, announce = false) {
    if (!SKIN_PRESETS[skinId]) return;
    currentSkinId = skinId;
    document.body.setAttribute("data-skin", currentSkinId);
    if (skinSelect && skinSelect.value !== currentSkinId) {
      skinSelect.value = currentSkinId;
    }
    if (announce) {
      setMessage(`Đã trang bị bộ skin: ${getCurrentSkin().name}!`, "success");
      spawnCollisionEffect(player.x, player.y, getCurrentSkin().shipPrimary, true);
      playSfx("powerup");
    }
  }

  function applyThemeSetting(theme) {
    if (!theme || typeof theme !== "string") return;
    contractContext.theme = theme;
    const isLight = theme === "light" || theme === "classroom_light";
    currentThemeMode = isLight ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentThemeMode);
    document.documentElement.setAttribute("data-pq-theme", theme);
    document.body.setAttribute("data-theme", currentThemeMode);
    updateThemeButton();
  }

  function setMessage(text, type = "") {
    if (!messageElement) return;
    messageElement.textContent = text;
    messageElement.className = "message";
    if (type) messageElement.classList.add(type);
  }

  function getBridgeState() {
    try {
      if (window.PyQuestBridge && window.PyQuestBridge.state) {
        return window.PyQuestBridge.state;
      }
    } catch (e) {}
    return {};
  }

  function getExternalRawLevel(state = {}) {
    if (state && state.level !== undefined && state.level !== null && String(state.level).trim() !== "") {
      return state.level;
    }
    if (state && state.gameConfig && state.gameConfig.level !== undefined && state.gameConfig.level !== null && String(state.gameConfig.level).trim() !== "") {
      return state.gameConfig.level;
    }
    try {
      const params = new URLSearchParams(window.location.search || "");
      const qLevel = params.get("level");
      if (qLevel !== null && String(qLevel).trim() !== "") return qLevel;
    } catch (e) {}
    try {
      if (window.name && window.name.trim().startsWith("{")) {
        const parsed = JSON.parse(window.name);
        if (parsed && parsed.level !== undefined && parsed.level !== null && String(parsed.level).trim() !== "") {
          return parsed.level;
        }
      }
    } catch (e) {}
    return null;
  }

  function resolveExternalLevel(state = {}) {
    const raw = getExternalRawLevel(state);
    if (raw === null || raw === undefined || String(raw).trim() === "") return 0;
    const num = Number(raw);
    if (!Number.isFinite(num)) return 0;
    const intLv = Math.floor(num);
    if (intLv < 1) return 0;
    return Math.min(5, intLv);
  }

  function updateLevelDisplay() {
    if (!levelDisplayElement) return;
    if (currentLevel <= 0) {
      levelDisplayElement.textContent = "Cấp 0";
    } else {
      const cfg = LEVELS[currentLevel - 1] || LEVELS[0];
      levelDisplayElement.textContent = `Cấp ${currentLevel} (${cfg.title})`;
    }
  }

  function getXpFromState(state = {}) {
    const candidates = [
      state?.currentXp,
      state?.xp,
      state?.initialXp,
      state?.userXp,
      state?.gameConfig?.currentXp,
      state?.gameConfig?.xp
    ];
    for (const raw of candidates) {
      if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
        const num = Number(raw);
        if (Number.isFinite(num)) return Math.max(0, Math.floor(num));
      }
    }
    return 0;
  }

  function getCurrentScore() {
    if (targetKills <= 0) return 0;
    return Math.min(100, Math.round((kills / targetKills) * 100));
  }

  function getAccuracyPercent() {
    if (shotsFired <= 0) return kills > 0 ? 100 : 0;
    return Math.min(100, Math.round((hitsLanded / shotsFired) * 100));
  }

  function buildSavedStateSnapshot() {
    return {
      level: currentLevel,
      shields,
      kills,
      targetKills,
      bossDefeated: finalBossDefeated,
      shotsFired,
      hitsLanded,
      maxCombo,
      helpUses,
      xpSpent,
      elapsedSeconds: getElapsedSeconds()
    };
  }

  function getWeaponLabel(mode) {
    if (mode === "spread") return "Đa hướng (3 tia)";
    if (mode === "piercing") return "Xuyên phá";
    return "Thường";
  }

  function updateHelpButtons() {
    const activePlay = gameStarted && !gameFinished;
    if (repairShieldButton) repairShieldButton.disabled = !activePlay || currentXp < HELP_COST;
    if (empBlastButton) empBlastButton.disabled = !activePlay || currentXp < BOMB_COST;
    if (refillAmmoButton) refillAmmoButton.disabled = !activePlay || currentXp < HELP_COST || ammo >= maxAmmo;
    if (specialCrateButton) specialCrateButton.disabled = !activePlay || currentXp < HELP_COST;
  }

  function syncShieldWarning() {
    const shieldBox = shieldValueElement && shieldValueElement.closest ? shieldValueElement.closest(".stat-item") : null;
    const boardColumn = canvas && canvas.closest ? canvas.closest(".board-column") : null;
    const banner = $("tensionBanner");
    const countEl = $("tensionShieldCount");
    const isLow = !gameFinished && kills < targetKills && shields > 0 && shields <= 1;

    if (shieldBox && shieldBox.classList) shieldBox.classList.toggle("shield-danger", isLow);
    if (boardColumn && boardColumn.classList) boardColumn.classList.toggle("board-tension", isLow);
    if (banner) banner.classList.toggle("hidden", !isLow);
    if (countEl) countEl.textContent = String(shields);
  }

  function updateStats() {
    if (shieldValueElement) shieldValueElement.textContent = String(shields);
    if (ammoValueElement) ammoValueElement.textContent = `${ammo}/${maxAmmo}`;
    if (weaponModeValueElement) {
      weaponModeValueElement.textContent =
        weaponMode === "normal"
          ? "Thường"
          : `${getWeaponLabel(weaponMode)} (${Math.ceil(weaponTimerSec)}s)`;
    }
    if (killsValueElement) killsValueElement.textContent = `${kills}/${targetKills}`;
    if (xpValueElement) xpValueElement.textContent = String(currentXp);

    const ammoBoxEl = ammoValueElement && ammoValueElement.closest ? ammoValueElement.closest(".stat-item") : null;
    if (ammoBoxEl && ammoBoxEl.classList) {
      ammoBoxEl.classList.toggle("ammo-empty", ammo <= 0);
    }

    const pct = targetKills > 0 ? Math.min(100, Math.round((kills / targetKills) * 100)) : 0;
    if (progressTextElement) progressTextElement.textContent = `${pct}%`;
    if (progressBarElement) progressBarElement.style.width = `${pct}%`;

    updateHelpButtons();
    syncShieldWarning();
  }

  function renderCountdownDisplay() {
    remainingSeconds = Math.max(0, MAX_GAME_SECONDS - elapsedSeconds);
    if (timerElement) timerElement.textContent = formatTime(remainingSeconds);
    const timeBox = timerElement && timerElement.closest ? timerElement.closest(".stat-item") : null;
    if (timeBox && timeBox.classList) {
      timeBox.classList.toggle("time-danger", remainingSeconds <= 15 && remainingSeconds > 0);
    }
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    elapsedSeconds = Math.min(MAX_GAME_SECONDS, elapsedSeconds);
    startedAt = Date.now() - elapsedSeconds * 1000;
    renderCountdownDisplay();

    timerInterval = setInterval(() => {
      if (!gameStarted || gameFinished) return;
      elapsedSeconds = getElapsedSeconds();
      renderCountdownDisplay();

      if (elapsedSeconds >= MAX_GAME_SECONDS) {
        if (kills >= targetKills) {
          finishGame(true);
        } else {
          setMessage("Đã hết 2 phút! Bạn chưa hoàn thành mục tiêu tiêu diệt.", "error");
          finishGame(false);
        }
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    elapsedSeconds = getElapsedSeconds();
    renderCountdownDisplay();
  }

  function reportProgress() {
    const percent = targetKills > 0 ? Math.min(100, Math.round((kills / targetKills) * 100)) : 0;
    const score = getCurrentScore();

    postToParent({
      type: "GAME_PROGRESS",
      projectId: contractContext.projectId,
      studentId: contractContext.studentId,
      sessionId: contractContext.sessionId,
      progress: percent,
      score: score
    });

    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.reportProgress === "function") {
        window.PyQuestBridge.reportProgress(percent);
      }
    } catch (e) {}
  }

  function reportCheckpoint() {
    const snap = buildSavedStateSnapshot();
    postToParent({
      type: "GAME_CHECKPOINT",
      projectId: contractContext.projectId,
      studentId: contractContext.studentId,
      sessionId: contractContext.sessionId,
      xpSpent: xpSpent,
      xpAfter: currentXp,
      savedState: snap
    });

    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.saveCheckpoint === "function") {
        window.PyQuestBridge.saveCheckpoint(snap);
      }
    } catch (e) {}
  }

  function finishGame(won) {
    if (gameFinished) return;
    gameFinished = true;
    gameStarted = false;
    stopTimer();
    updateStats();

    const score = getCurrentScore();
    if (resultModal) resultModal.classList.remove("hidden");

    if (won) {
      if (resultIcon) resultIcon.textContent = "🏆";
      if (resultTitle) resultTitle.textContent = "Chiến thắng!";
      if (resultMessage) resultMessage.textContent = `Bạn đã bắn hạ đủ ${targetKills} mục tiêu và bảo vệ ngân hà thành công!`;
      playSfx("win");
      if (window.PyQuestFX && typeof window.PyQuestFX.launchConfetti === "function") {
        window.PyQuestFX.launchConfetti();
      }
    } else {
      if (resultIcon) resultIcon.textContent = "💥";
      if (resultTitle) resultTitle.textContent = "Tàu chiến bị hạ";
      if (resultMessage) {
        resultMessage.textContent = remainingSeconds <= 0
          ? "Đã hết thời gian tối đa 2 phút mà chưa đạt mục tiêu."
          : "Lá chắn đã cạn! Hãy thử lại ở lượt tiếp theo nhé.";
      }
      playSfx("gameover");
    }

    if (finalKillsElement) finalKillsElement.textContent = `${kills}/${targetKills}`;
    if (finalShieldElement) finalShieldElement.textContent = String(Math.max(0, shields));
    if (finalTimeElement) finalTimeElement.textContent = formatTime(elapsedSeconds);
    if (finalXpSpentElement) finalXpSpentElement.textContent = String(xpSpent);
    if (finalXpTextElement) {
      finalXpTextElement.textContent = `XP ban đầu: ${initialXp} | XP còn lại: ${currentXp}`;
    }

    if (!gameOverSent) {
      gameOverSent = true;
      postToParent({
        type: "GAME_OVER",
        projectId: contractContext.projectId,
        studentId: contractContext.studentId,
        sessionId: contractContext.sessionId,
        xpSpent: xpSpent,
        xpAfter: currentXp,
        won: Boolean(won),
        score: score,
        durationSec: elapsedSeconds,
        stats: {
          accuracy: getAccuracyPercent(),
          movesUsed: shotsFired,
          maxCombo: maxCombo,
          kills: kills,
          targetKills: targetKills,
          bossDefeated: finalBossDefeated,
          shieldsRemaining: Math.max(0, shields),
          xpSpent: xpSpent
        },
        nextSavedState: {
          level: currentLevel,
          kills: kills,
          bossDefeated: finalBossDefeated,
          lastWon: Boolean(won),
          bestScore: score
        },
        antiCheat: {
          inputEvents: inputEventsCount,
          focusLostCount: focusLostCount
        }
      });
    }

    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.finishGame === "function") {
        window.PyQuestBridge.finishGame(won, score, {
          stats: {
            accuracy: getAccuracyPercent(),
            movesUsed: shotsFired,
            maxCombo: maxCombo,
            kills: kills,
            xpSpent: xpSpent
          },
          nextSavedState: {
            level: currentLevel,
            kills: kills,
            lastWon: Boolean(won),
            bestScore: score
          }
        });
      }
    } catch (e) {}
  }

  function spawnAmmoPack(x = null, y = -20, forcedType = null) {
    if (!canvas) return;
    const w = canvas.width;
    const px = x !== null ? x : 36 + Math.random() * Math.max(40, w - 72);
    const roll = Math.random();
    const crateType = forcedType || (roll < 0.36 ? "spread" : roll < 0.72 ? "piercing" : "normal");
    ammoPacks.push({
      x: px,
      y,
      vy: 95,
      r: 19,
      phase: Math.random() * Math.PI * 2,
      amount: crateType === "normal" ? AMMO_PACK_AMOUNT : 12,
      crateType
    });
  }

  function applyAmmoCrate(pack) {
    const gained = Math.min(maxAmmo - ammo, pack.amount);
    ammo = Math.min(maxAmmo, ammo + pack.amount);
    if (pack.crateType === "spread" || pack.crateType === "piercing") {
      weaponMode = pack.crateType;
      weaponTimerSec = 10;
      spawnFloatingLabel(`${getWeaponLabel(weaponMode).toUpperCase()} +${gained} ĐẠN!`, player.x, player.y - 30, "#38bdf8");
      setMessage(`Đã nhận hộp ${getWeaponLabel(weaponMode)} (+${gained} đạn, hiệu lực 10s)!`, "success");
    } else {
      spawnFloatingLabel(gained > 0 ? `+${gained} ĐẠN` : "ĐẠN ĐẦY", player.x, player.y - 26, "#4ade80");
      setMessage(`Đã nhặt hộp đạn thường (+${gained > 0 ? gained : 0} đạn)!`, "success");
    }
    spawnCollisionEffect(player.x, player.y, pack.crateType === "piercing" ? "#c084fc" : "#4ade80", true);
    playSfx("powerup");
    updateStats();
  }

  function grantSpecialAmmoCrate({ freeFromExternal = false } = {}) {
    if (gameFinished) return false;
    if (!gameStarted) startGame();
    if (!freeFromExternal && currentXp < HELP_COST) {
      setMessage("Bạn không đủ 10 XP để mở hộp đạn đặc biệt.", "warning");
      return false;
    }
    if (!freeFromExternal) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
      sendXpUpdate();
    }
    helpUses++;
    const nextType = weaponMode === "spread" ? "piercing" : "spread";
    applyAmmoCrate({ amount: 12, crateType: nextType });
    return true;
  }

  function refillAmmo({ freeFromExternal = false } = {}) {
    if (gameFinished) return false;
    if (!gameStarted) startGame();
    if (ammo >= maxAmmo) {
      setMessage("Hộp đạn đã đầy!", "info");
      return false;
    }
    if (!freeFromExternal && currentXp < HELP_COST) {
      setMessage("Bạn không đủ 10 XP để nạp thêm đạn.", "warning");
      return false;
    }
    if (!freeFromExternal) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
      sendXpUpdate();
    }
    const added = Math.min(maxAmmo - ammo, AMMO_PACK_AMOUNT);
    ammo += added;
    helpUses++;
    spawnCollisionEffect(player.x, player.y, "#4ade80", true);
    spawnFloatingLabel(`+${added} ĐẠN`, player.x, player.y - 28, "#4ade80");
    updateStats();
    setMessage(freeFromExternal ? `Đã nạp thêm +${added} viên đạn!` : `Đã nạp thêm +${added} viên đạn (-10 XP).`, "success");
    playSfx("powerup");
    return true;
  }

  function spawnAnimatedExplosion(x, y, size = 56) {
    explosions.push({
      x,
      y,
      size,
      life: 0.48,
      maxLife: 0.48
    });
  }

  function fireLaser() {
    if (!gameStarted || gameFinished || !canvas) return;
    const now = performance.now();
    if (now - lastShotTime < 175) return;
    if (ammo <= 0) {
      setMessage("Hết đạn! Hãy nhặt hộp đạn rơi xuống hoặc nhấn +15 Đạn (-10 XP).", "warning");
      return;
    }
    lastShotTime = now;
    ammo = Math.max(0, ammo - 1);
    shotsFired++;
    const baseSpeed = 620;
    const isPiercing = weaponMode === "piercing";
    if (weaponMode === "spread") {
      const angles = [-Math.PI / 2 - 0.22, -Math.PI / 2, -Math.PI / 2 + 0.22];
      for (const ang of angles) {
        bullets.push({
          x: player.x,
          y: player.y - player.h / 2 - 4,
          vx: Math.cos(ang) * baseSpeed,
          vy: Math.sin(ang) * baseSpeed,
          r: 4.5,
          piercing: false,
          hitIds: new Set()
        });
      }
    } else {
      bullets.push({
        x: player.x,
        y: player.y - player.h / 2 - 4,
        vx: 0,
        vy: -baseSpeed,
        r: isPiercing ? 6 : 4.5,
        piercing: isPiercing,
        hitIds: new Set()
      });
    }
    updateStats();
    playSfx("laser");
  }

  function spawnEnemyBullet(fromX, fromY, angleRad, speed) {
    enemyBullets.push({
      x: fromX,
      y: fromY,
      vx: Math.cos(angleRad) * speed,
      vy: Math.sin(angleRad) * speed,
      r: 5.5
    });
    playSfx("enemy_laser");
  }

  function spawnFinalBoss() {
    if (!canvas || finalBossSpawned || boss) return;
    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    finalBossSpawned = true;
    boss = {
      x: canvas.width / 2,
      y: 86,
      vx: 115 * Math.min(1.6, cfg.enemySpeed * 0.75),
      r: 36,
      hp: cfg.bossHp,
      maxHp: cfg.bossHp,
      shotTimer: 0.9,
      patternStep: 0
    };
    triggerScreenShake(0.32, 8);
    spawnFloatingLabel("BOSS CUỐI XUẤT HIỆN!", canvas.width / 2, 136, "#f43f5e");
    setMessage("CẢNH BÁO: Boss cuối cùng đã xuất hiện! Hãy né đạn và bắn hạ Boss!", "warning");
    playSfx("boss_alert");
  }

  function spawnEnemy() {
    if (!canvas) return;
    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    const w = canvas.width;
    const isMeteor = !boss && Math.random() < 0.35;
    const radius = isMeteor ? 22 : 21;
    const x = radius + 18 + Math.random() * Math.max(40, w - (radius + 18) * 2);
    enemies.push({
      x,
      y: -radius - 12,
      vx: (Math.random() - 0.5) * (isMeteor ? 70 : 145) * cfg.enemySpeed,
      r: radius,
      hp: cfg.enemyHp,
      maxHp: cfg.enemyHp,
      vy: (isMeteor ? 92 : 76) * cfg.enemySpeed,
      kind: isMeteor ? "meteor" : "ufo",
      canShoot: !isMeteor,
      shotCooldown: 0.85 + Math.random() * 1.0
    });
  }

  function repairShield({ freeFromExternal = false } = {}) {
    if (gameFinished) return false;
    if (!gameStarted) startGame();
    if (!freeFromExternal && currentXp < HELP_COST) {
      setMessage("Bạn không đủ 10 XP để tăng lá chắn.", "warning");
      return false;
    }
    if (!freeFromExternal) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
      sendXpUpdate();
    }
    shields += 1;
    helpUses++;
    spawnCollisionEffect(player.x, player.y, "#38bdf8", true);
    spawnFloatingLabel("+1 LÁ CHẮN", player.x, player.y - 28, "#38bdf8");
    updateStats();
    setMessage(freeFromExternal ? "Trang bị hỗ trợ đã cộng +1 lá chắn!" : "Đã cộng +1 lá chắn (-10 XP).", "success");
    playSfx("powerup");
    return true;
  }

  function triggerEmpBlast({ freeFromExternal = false } = {}) {
    if (gameFinished) return false;
    if (!gameStarted) startGame();
    if (!freeFromExternal && currentXp < BOMB_COST) {
      setMessage(`Quyền bom cần ${BOMB_COST} XP (tăng gấp đôi). Bạn chưa đủ XP!`, "warning");
      return false;
    }
    if (!freeFromExternal) {
      currentXp -= BOMB_COST;
      xpSpent += BOMB_COST;
      sendXpUpdate();
    }
    helpUses++;
    enemyBullets = [];

    if (boss) {
      const bossDmg = 4;
      boss.hp -= bossDmg;
      spawnCollisionEffect(boss.x, boss.y, "#f43f5e", true);
      spawnFloatingLabel(`EMP -${bossDmg} HP BOSS!`, boss.x, boss.y - 36, "#fde047");
      if (boss.hp <= 0) {
        const bx = boss.x;
        const by = boss.y;
        boss = null;
        finalBossDefeated = true;
        kills = Math.max(kills + 2, targetKills);
        spawnCollisionEffect(bx, by, "#fde047", true);
              spawnAnimatedExplosion(bx, by, 96);
      }
    }

    const toDestroy = Math.min(EMP_BLAST_COUNT, enemies.length);
    for (let i = 0; i < toDestroy; i++) {
      const removed = enemies.shift();
      if (removed) {
        spawnCollisionEffect(removed.x, removed.y, "#fde047", true);
      }
      kills++;
      hitsLanded++;
      currentStreak++;
      if (currentStreak > maxCombo) maxCombo = currentStreak;
    }
    triggerScreenShake(0.28, 9);
    updateStats();
    reportProgress();
    reportCheckpoint();
    playSfx("explode");
    setMessage(
      freeFromExternal
        ? `Xung kích EMP đã quét sạch ${toDestroy} mục tiêu!`
        : `Bom EMP đã hạ ${toDestroy} mục tiêu (-20 XP).`,
      "success"
    );
    if (kills >= targetKills && !boss) {
      finishGame(true);
    }
    return true;
  }

  function drawUprightShip(x, y, size) {
    const skin = getCurrentSkin();
    const img = loadedSprites[skin.spriteKey];
    const bobY = Math.sin(animClock * 7) * 2.5;
    const flameLen = 12 + Math.sin(animClock * 28) * 5;
    const wingSpan = size * (0.64 + Math.sin(animClock * 8) * 0.04);

    ctx.save();
    ctx.translate(x, y + bobY);

    // Cánh năng lượng đặc trưng theo bộ skin
    ctx.fillStyle = skin.shipSecondary;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.25);
    ctx.lineTo(wingSpan, size * 0.34);
    ctx.lineTo(size * 0.2, size * 0.22);
    ctx.lineTo(-size * 0.2, size * 0.22);
    ctx.lineTo(-wingSpan, size * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Ngọn lửa động cơ đôi theo màu skin
    const grad = ctx.createLinearGradient(0, size * 0.34, 0, size * 0.34 + flameLen);
    grad.addColorStop(0, skin.flameStart);
    grad.addColorStop(0.55, skin.flameMid);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-8, size * 0.34);
    ctx.lineTo(0, size * 0.34 + flameLen);
    ctx.lineTo(8, size * 0.34);
    ctx.closePath();
    ctx.fill();

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.rotate(-Math.PI / 4);
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.restore();
    } else {
      ctx.fillStyle = skin.shipPrimary;
      ctx.beginPath();
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(size * 0.44, size / 2);
      ctx.lineTo(0, size * 0.32);
      ctx.lineTo(-size * 0.44, size / 2);
      ctx.closePath();
      ctx.fill();
    }

    // Lõi tinh thể trên thân tàu
    ctx.fillStyle = skin.shipCore;
    ctx.beginPath();
    ctx.arc(0, 2, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSpriteOrFallback(spriteKey, x, y, size, fallbackDraw) {
    const img = loadedSprites[spriteKey];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    } else {
      fallbackDraw();
    }
  }

  function drawScene() {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    if (screenShakeTime > 0) {
      const dx = (Math.random() - 0.5) * screenShakeMagnitude * 2;
      const dy = (Math.random() - 0.5) * screenShakeMagnitude * 2;
      ctx.translate(dx, dy);
    }

    const skin = getCurrentSkin();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, skin.bgTop);
    bgGrad.addColorStop(1, skin.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Quầng tinh vân động theo bộ skin
    const nebX = w * 0.5 + Math.sin(animClock * 0.7) * 90;
    const nebY = h * 0.38 + Math.cos(animClock * 0.5) * 40;
    const nebGrad = ctx.createRadialGradient(nebX, nebY, 18, nebX, nebY, 240);
    nebGrad.addColorStop(0, skin.nebulaColor);
    nebGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = nebGrad;
    ctx.fillRect(0, 0, w, h);

    // Sao nền
    ctx.fillStyle = skin.starColor;
    for (const st of stars) {
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vòng sóng va chạm
    for (const sw of shockwaves) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Hạt mảnh vỡ va chạm
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Phi thuyền người chơi xoay thẳng lên trên
    drawUprightShip(player.x, player.y, player.w);

    if (shields > 0) {
      ctx.save();
      ctx.strokeStyle = shields === 1 ? "#f87171" : skin.shieldColor;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.w * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Đạn laser người chơi (hỗ trợ đa hướng & xuyên phá)
    for (const b of bullets) {
      ctx.save();
      ctx.fillStyle = b.piercing ? "#c084fc" : skin.laserColor;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      if (b.piercing) {
        ctx.strokeStyle = "#f0abfc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - b.r - 5);
        ctx.lineTo(b.x, b.y + b.r + 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Đạn địch
    ctx.fillStyle = "#fb7185";
    for (const eb of enemyBullets) {
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hộp đạn trên chiến trường (chuyển động nhấp nhô & phát sáng)
    for (const pack of ammoPacks) {
      const py = pack.y + Math.sin(animClock * 6 + pack.phase) * 3;
      const scale = 1 + Math.sin(animClock * 5 + pack.phase) * 0.08;
      ctx.save();
      ctx.translate(pack.x, py);
      ctx.scale(scale, scale);
      drawSpriteOrFallback("ammoBox", 0, 0, pack.r * 1.85, () => {
        ctx.fillStyle = pack.crateType === "piercing" ? "#c084fc" : pack.crateType === "spread" ? "#38bdf8" : "#4ade80";
        ctx.fillRect(-12, -12, 24, 24);
      });
      const tagText =
        pack.crateType === "spread"
          ? "ĐA HƯỚNG"
          : pack.crateType === "piercing"
          ? "XUYÊN PHÁ"
          : `+${pack.amount}`;
      ctx.fillStyle =
        pack.crateType === "piercing"
          ? "#e9d5ff"
          : pack.crateType === "spread"
          ? "#bae6fd"
          : "#bbf7d0";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(tagText, 0, -pack.r - 4);
      ctx.restore();
    }

    // Phi thuyền & thiên thạch địch (ảnh động xoay/nhún theo thời gian)
    for (const en of enemies) {
      ctx.save();
      ctx.translate(en.x, en.y);
      if (en.kind === "meteor") {
        ctx.rotate(animClock * 2.4 * (en.vx >= 0 ? 1 : -1));
      } else {
        ctx.rotate(Math.sin(animClock * 5 + en.x * 0.03) * 0.14);
      }
      drawSpriteOrFallback(en.kind, 0, 0, en.r * 1.95, () => {
        ctx.fillStyle = en.kind === "meteor" ? "#f97316" : "#ef4444";
        ctx.beginPath();
        ctx.arc(0, 0, en.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      if (en.hp > 1) {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 3;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText(`HP ${en.hp}`, en.x, en.y - en.r - 4);
        ctx.fillText(`HP ${en.hp}`, en.x, en.y - en.r - 4);
        ctx.restore();
      }
    }

    // Boss cuối cùng + ảnh động nhịp đập + thanh máu
    if (boss) {
      const bossPulse = 1 + Math.sin(animClock * 6) * 0.07;
      const bossTilt = Math.sin(animClock * 3) * 0.1;
      ctx.save();
      ctx.translate(boss.x, boss.y);
      ctx.rotate(bossTilt);
      ctx.scale(bossPulse, bossPulse);
      drawSpriteOrFallback("boss", 0, 0, boss.r * 2.15, () => {
        ctx.fillStyle = "#e11d48";
        ctx.beginPath();
        ctx.arc(0, 0, boss.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      const barW = 140;
      const barH = 9;
      const bx = boss.x - barW / 2;
      const by = boss.y - boss.r - 20;
      const hpPct = Math.max(0, Math.min(1, boss.hp / boss.maxHp));

      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(bx, by, barW * hpPct, barH);
      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, barW, barH);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`BOSS CUỐI (${boss.hp}/${boss.maxHp})`, boss.x, by - 5);
      ctx.restore();
    }

    // Ảnh động nổ (GIF / sprite nổ) trên canvas
    for (const ex of explosions) {
      const alpha = Math.max(0, ex.life / ex.maxLife);
      const expImg = animatedGifs.explosionGif || loadedSprites.explosion;
      if (expImg && expImg.complete && expImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(expImg, ex.x - ex.size / 2, ex.y - ex.size / 2, ex.size, ex.size);
        ctx.restore();
      }
    }

    // Chữ nổi va chạm
    for (const ft of floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ft.color;
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  function applyPlayerDamage(x, y, label = "-1 LÁ CHẮN") {
    shields -= 1;
    currentStreak = 0;
    spawnCollisionEffect(x, y, "#ef4444", true);
    spawnFloatingLabel(label, player.x, player.y - 26, "#f87171");
    triggerScreenShake(0.26, 8);
    playSfx("damage");
    updateStats();
    if (shields <= 0) {
      finishGame(false);
    }
  }

  function gameLoop(now) {
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    animClock += dt;

    for (let i = explosions.length - 1; i >= 0; i--) {
      explosions[i].life -= dt;
      if (explosions[i].life <= 0) explosions.splice(i, 1);
    }

    if (screenShakeTime > 0) {
      screenShakeTime = Math.max(0, screenShakeTime - dt);
      if (screenShakeTime === 0) screenShakeMagnitude = 0;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 14);
      sw.life -= dt;
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    if (gameStarted && !gameFinished && canvas) {
      if (weaponMode !== "normal") {
        weaponTimerSec = Math.max(0, weaponTimerSec - dt);
        if (weaponTimerSec <= 0) {
          weaponMode = "normal";
          setMessage("Hộp đạn đặc biệt đã hết hiệu lực, quay về đạn thường.", "info");
        }
        updateStats();
      }
      const w = canvas.width;
      const h = canvas.height;
      const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];

      for (const st of stars) {
        st.y += st.v * dt;
        if (st.y > h) {
          st.y = 0;
          st.x = Math.random() * w;
        }
      }

      if (keys.left) player.x -= player.speed * dt;
      if (keys.right) player.x += player.speed * dt;
      player.x = Math.max(player.w / 2 + 10, Math.min(w - player.w / 2 - 10, player.x));

      if (keys.fire) {
        fireLaser();
      }

      // Triệu hồi Boss cuối cùng khi đạt >= 75% mục tiêu tiêu diệt
      if (!finalBossSpawned && !boss && kills >= Math.max(1, Math.floor(targetKills * 0.75))) {
        spawnFinalBoss();
      }

      if (now - lastSpawnTime >= cfg.spawnIntervalMs) {
        lastSpawnTime = now;
        spawnEnemy();
      }

      // Thả hộp đạn định kỳ hoặc khi đạn còn ít
      const ammoDropInterval = ammo <= 8 ? 3600 : 6800;
      if (!lastAmmoDropTime) lastAmmoDropTime = now;
      if (now - lastAmmoDropTime >= ammoDropInterval) {
        lastAmmoDropTime = now;
        spawnAmmoPack();
      }

      // Cập nhật hộp đạn rơi và nhặt hộp đạn
      for (let i = ammoPacks.length - 1; i >= 0; i--) {
        const pack = ammoPacks[i];
        pack.y += pack.vy * dt;
        if (pack.y > h + 24) {
          ammoPacks.splice(i, 1);
          continue;
        }
        const dx = pack.x - player.x;
        const dy = pack.y - player.y;
        if (dx * dx + dy * dy <= (pack.r + player.w * 0.5) * (pack.r + player.w * 0.5)) {
          ammoPacks.splice(i, 1);
          applyAmmoCrate(pack);
        }
      }

      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += (b.vx || 0) * dt;
        b.y += b.vy * dt;
        if (b.y < -14 || b.x < -14 || b.x > w + 14) {
          bullets.splice(i, 1);
          continue;
        }

        // Bắn trúng hộp đạn / hộp loại đạn để thu thập ngay
        let collectedCrate = false;
        for (let p = ammoPacks.length - 1; p >= 0; p--) {
          const pack = ammoPacks[p];
          const cdx = b.x - pack.x;
          const cdy = b.y - pack.y;
          if (cdx * cdx + cdy * cdy <= (pack.r + b.r + 6) * (pack.r + b.r + 6)) {
            ammoPacks.splice(p, 1);
            hitsLanded++;
            applyAmmoCrate(pack);
            if (!b.piercing) {
              bullets.splice(i, 1);
              collectedCrate = true;
            }
            break;
          }
        }
        if (collectedCrate) continue;
      }

      // Đạn địch di chuyển và va chạm tàu người chơi
      for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        if (eb.y > h + 16 || eb.x < -16 || eb.x > w + 16) {
          enemyBullets.splice(i, 1);
          continue;
        }
        const dx = eb.x - player.x;
        const dy = eb.y - player.y;
        if (dx * dx + dy * dy <= (player.w * 0.42 + eb.r) * (player.w * 0.42 + eb.r)) {
          enemyBullets.splice(i, 1);
          applyPlayerDamage(eb.x, eb.y, "BỊ BẮN TRÚNG!");
          if (gameFinished) break;
        }
      }

      // Cập nhật Boss cuối cùng
      if (!gameFinished && boss) {
        boss.x += boss.vx * dt;
        if (boss.x - boss.r < 24) {
          boss.x = 24 + boss.r;
          boss.vx = Math.abs(boss.vx);
        } else if (boss.x + boss.r > w - 24) {
          boss.x = w - 24 - boss.r;
          boss.vx = -Math.abs(boss.vx);
        }

        boss.shotTimer -= dt;
        if (boss.shotTimer <= 0) {
          boss.shotTimer = 1.15;
          boss.patternStep = (boss.patternStep + 1) % 2;
          const baseAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
          const spd = 250 * Math.min(1.65, cfg.enemySpeed * 0.85);
          if (boss.patternStep === 0) {
            spawnEnemyBullet(boss.x, boss.y + boss.r * 0.7, baseAngle - 0.24, spd);
            spawnEnemyBullet(boss.x, boss.y + boss.r * 0.7, baseAngle, spd);
            spawnEnemyBullet(boss.x, boss.y + boss.r * 0.7, baseAngle + 0.24, spd);
          } else {
            spawnEnemyBullet(boss.x - 16, boss.y + boss.r * 0.7, baseAngle - 0.12, spd * 1.08);
            spawnEnemyBullet(boss.x + 16, boss.y + boss.r * 0.7, baseAngle + 0.12, spd * 1.08);
          }
        }

        // Đạn người chơi trúng Boss
        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (b.piercing && b.hitIds && b.hitIds.has("boss")) continue;
          const dx = b.x - boss.x;
          const dy = b.y - boss.y;
          if (dx * dx + dy * dy <= (boss.r + b.r + 3) * (boss.r + b.r + 3)) {
            if (b.piercing) {
              b.hitIds.add("boss");
              boss.hp -= 2;
            } else {
              bullets.splice(j, 1);
              boss.hp -= 1;
            }
            hitsLanded++;
            spawnCollisionEffect(b.x, b.y, "#f43f5e", false);
            if (boss.hp <= 0) {
              const bx = boss.x;
              const by = boss.y;
              boss = null;
              finalBossDefeated = true;
              kills = Math.max(kills + 2, targetKills);
              currentStreak += 3;
              if (currentStreak > maxCombo) maxCombo = currentStreak;
              spawnCollisionEffect(bx, by, "#fde047", true);
              spawnAnimatedExplosion(bx, by, 96);
              spawnFloatingLabel("HẠ BOSS CUỐI!", bx, by - 14, "#fde047");
              triggerScreenShake(0.35, 11);
              playSfx("explode");
              updateStats();
              reportProgress();
              reportCheckpoint();
              if (kills >= targetKills) {
                finishGame(true);
              }
              break;
            } else {
              playSfx("hit");
            }
          }
        }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        if (gameFinished) break;
        const en = enemies[i];
        en.x += en.vx * dt;
        en.y += en.vy * dt;
        if (en.x - en.r < 10) {
          en.x = 10 + en.r;
          en.vx = Math.abs(en.vx);
        } else if (en.x + en.r > w - 10) {
          en.x = w - 10 - en.r;
          en.vx = -Math.abs(en.vx);
        }

        // Đối thủ bắn đạn
        if (en.canShoot && cfg.enemyShotChance > 0) {
          en.shotCooldown -= dt;
          if (en.shotCooldown <= 0) {
            en.shotCooldown = 1.2 + Math.random() * 1.05;
            if (Math.random() < cfg.enemyShotChance) {
              const angle = Math.atan2(player.y - en.y, player.x - en.x);
              const spd = 235 * Math.min(1.65, cfg.enemySpeed * 0.85);
              spawnEnemyBullet(en.x, en.y + en.r * 0.6, angle, spd);
            }
          }
        }

        let hitBullet = false;
        const enemyKey = `en_${i}_${en.x.toFixed(0)}_${en.y.toFixed(0)}`;
        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (b.piercing && b.hitIds && b.hitIds.has(enemyKey)) continue;
          const dx = b.x - en.x;
          const dy = b.y - en.y;
          if (dx * dx + dy * dy <= (en.r + b.r + 2) * (en.r + b.r + 2)) {
            if (b.piercing) {
              b.hitIds.add(enemyKey);
              en.hp -= 2;
            } else {
              bullets.splice(j, 1);
              en.hp -= 1;
            }
            hitsLanded++;
            hitBullet = true;
            if (en.hp <= 0) {
              spawnCollisionEffect(en.x, en.y, en.kind === "meteor" ? "#fb923c" : "#fde047", true);
              spawnAnimatedExplosion(en.x, en.y, en.r * 2.4);
              spawnFloatingLabel("+1", en.x, en.y - 10, "#4ade80");
              triggerScreenShake(0.11, 4);
              enemies.splice(i, 1);
              kills++;
              currentStreak++;
              if (currentStreak > maxCombo) maxCombo = currentStreak;
              playSfx("explode");
              updateStats();
              reportProgress();
              reportCheckpoint();
              if (kills >= targetKills && !boss) {
                finishGame(true);
                break;
              }
            } else {
              spawnCollisionEffect(b.x, b.y, "#38bdf8", false);
              playSfx("hit");
            }
            break;
          }
        }
        if (gameFinished) break;
        if (hitBullet) continue;

        const pdx = en.x - player.x;
        const pdy = en.y - player.y;
        if (pdx * pdx + pdy * pdy <= (en.r + player.w * 0.42) * (en.r + player.w * 0.42)) {
          enemies.splice(i, 1);
          applyPlayerDamage(en.x, en.y, "VA CHẠM TÀU!");
          if (gameFinished) break;
          continue;
        }

        if (en.y + en.r >= h - 4) {
          enemies.splice(i, 1);
          applyPlayerDamage(en.x, h - 14, "VƯỢT PHÒNG TUYẾN!");
          if (gameFinished) break;
        }
      }
    }

    drawScene();
    animFrameId = requestAnimationFrame(gameLoop);
  }

  function resetGameData() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    shields = INITIAL_SHIELDS;
    ammo = INITIAL_AMMO;
    maxAmmo = MAX_AMMO;
    weaponMode = "normal";
    weaponTimerSec = 0;
    lastAmmoDropTime = 0;
    kills = 0;
    shotsFired = 0;
    hitsLanded = 0;
    currentStreak = 0;
    maxCombo = 0;
    helpUses = 0;
    xpSpent = 0;
    gameStarted = false;
    gameFinished = false;
    gameOverSent = false;
    elapsedSeconds = 0;
    remainingSeconds = MAX_GAME_SECONDS;
    lastSpawnTime = 0;
    lastShotTime = 0;
    screenShakeTime = 0;
    screenShakeMagnitude = 0;
    finalBossSpawned = false;
    finalBossDefeated = false;
    bullets = [];
    enemyBullets = [];
    enemies = [];
    ammoPacks = [];
    explosions = [];
    boss = null;
    particles = [];
    shockwaves = [];
    floatingTexts = [];
    player.x = canvas ? canvas.width / 2 : 360;
    if (resultModal) resultModal.classList.add("hidden");
    renderCountdownDisplay();
    updateStats();
  }

  function initializeGame(state = {}) {
    resetGameData();

    contractContext = {
      projectId: state.projectId ?? contractContext.projectId ?? "standalone",
      currencyLabel: state.currencyLabel ?? "XP",
      theme: state.theme ?? "cyber_arena",
      language: state.language ?? "vi",
      mode: state.mode ?? "normal",
      studentId: state.studentId ?? "",
      sessionId: state.sessionId ?? "",
      subtopicId: state.subtopicId ?? "",
      winCount: Number(state.winCount ?? 0) || 0,
      totalAttempts: Number(state.totalAttempts ?? 0) || 0,
      potentialRewardXp: Number(state.potentialRewardXp ?? 0) || 0,
      gameConfig: state.gameConfig && typeof state.gameConfig === "object" ? state.gameConfig : {}
    };

    if (typeof state.soundEnabled === "boolean") applySoundSetting(state.soundEnabled);
    if (state.theme) applyThemeSetting(state.theme);
    if (state.skin && SKIN_PRESETS[state.skin]) applySkinSetting(state.skin, false);
    else if (state.gameConfig && state.gameConfig.skin && SKIN_PRESETS[state.gameConfig.skin]) applySkinSetting(state.gameConfig.skin, false);
    syncHudOffset();

    currentLevel = resolveExternalLevel(state);
    currentLevelConfig = currentLevel >= 1 ? LEVELS[currentLevel - 1] : LEVELS[0];
    targetKills = currentLevelConfig.targetKills;
    updateLevelDisplay();

    initialXp = getXpFromState(state);
    currentXp = initialXp;
    updateStats();
    setMessage("Sẵn sàng! Tiêu diệt đủ mục tiêu và hạ Boss cuối trước khi hết 2 phút.");
  }

  function startGame() {
    if (gameFinished) return;
    if (gameStarted) return;
    if (preGameOverlay) preGameOverlay.classList.add("hidden");
    gameStarted = true;
    lastSpawnTime = performance.now();
    startTimer();
    updateStats();
    playSfx("powerup");
  }

  function applyPreGameSelectionAndStart() {
    if (!bridgeInitialized) {
      const state = {
        ...getBridgeState(),
        ...contractContext
      };
      initializeGame(state);
      bridgeInitialized = true;
    }
    startGame();
  }

  function isSessionMatched(payloadSessionId) {
    if (!contractContext.sessionId || !payloadSessionId) return true;
    return contractContext.sessionId === payloadSessionId;
  }

  function handleInit(state) {
    const merged = {
      ...getBridgeState(),
      ...(state && typeof state === "object" ? state : {})
    };
    bridgeInitialized = true;
    initializeGame(merged);
    if (!gameStarted && !gameFinished && getXpFromState(merged) >= HELP_COST) {
      startGame();
    }
  }

  function handleStart(payload = {}) {
    if (!isSessionMatched(payload.sessionId)) return;
    const latest = {
      ...getBridgeState(),
      ...(payload && typeof payload === "object" ? payload : {})
    };
    if (!bridgeInitialized) {
      initializeGame(latest);
      bridgeInitialized = true;
    }
    startGame();
    updateStats();
  }

  function handleRestart(state) {
    const latest = state || getBridgeState();
    initializeGame(latest);
    startGame();
  }

  function handlePowerup(itemOrData) {
    const isObj = itemOrData && typeof itemOrData === "object";
    const sessionId = isObj ? itemOrData.sessionId : "";
    if (!isSessionMatched(sessionId)) return;
    const item = String((isObj ? itemOrData.item : itemOrData) || "").toLowerCase();
    if (item === "shield" || item === "repair_shield" || item === "add_shield") {
      repairShield({ freeFromExternal: true });
    } else if (item === "emp" || item === "emp_blast" || item === "blast") {
      triggerEmpBlast({ freeFromExternal: true });
    } else if (item === "ammo" || item === "ammo_pack" || item === "refill_ammo") {
      refillAmmo({ freeFromExternal: true });
    } else if (item === "spread" || item === "piercing" || item === "special_ammo") {
      grantSpecialAmmoCrate({ freeFromExternal: true });
    }
  }

  function handleSettingsChange(settings) {
    if (!settings) return;
    if (typeof settings.soundEnabled === "boolean") applySoundSetting(settings.soundEnabled);
    if (settings.theme) applyThemeSetting(settings.theme);
    if (settings.skin) applySkinSetting(settings.skin, true);
    syncHudOffset();
  }

  window.addEventListener("message", (event) => {
    const data = event?.data;
    if (!data || typeof data !== "object" || typeof data.type !== "string") return;
    switch (data.type) {
      case "GAME_INIT":
        handleInit(data);
        break;
      case "GAME_START":
        handleStart(data);
        break;
      case "GAME_POWERUP":
        handlePowerup(data);
        break;
      case "GAME_SYNC_SETTINGS":
        handleSettingsChange(data);
        break;
      case "GAME_RESTART":
        handleRestart(data);
        break;
      default:
        break;
    }
  });

  window.addEventListener("keydown", (e) => {
    inputEventsCount++;
    if (["ArrowLeft", "KeyA"].includes(e.code)) keys.left = true;
    if (["ArrowRight", "KeyD"].includes(e.code)) keys.right = true;
    if (e.code === "Space") {
      e.preventDefault();
      keys.fire = true;
    }
    if (!e.repeat && gameStarted && !gameFinished) {
      if (e.code === "KeyQ") {
        e.preventDefault();
        repairShield({ freeFromExternal: false });
      } else if (e.code === "KeyB") {
        e.preventDefault();
        triggerEmpBlast({ freeFromExternal: false });
      } else if (e.code === "KeyE") {
        e.preventDefault();
        refillAmmo({ freeFromExternal: false });
      } else if (e.code === "KeyR") {
        e.preventDefault();
        grantSpecialAmmoCrate({ freeFromExternal: false });
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (["ArrowLeft", "KeyA"].includes(e.code)) keys.left = false;
    if (["ArrowRight", "KeyD"].includes(e.code)) keys.right = false;
    if (e.code === "Space") keys.fire = false;
  });

  window.addEventListener("blur", () => {
    if (gameStarted && !gameFinished) focusLostCount++;
  });

  if (soundButton) {
    soundButton.addEventListener("click", () => {
      inputEventsCount++;
      applySoundSetting(!soundEnabled);
    });
  }

  if (skinSelect) {
    skinSelect.addEventListener("change", (e) => {
      inputEventsCount++;
      applySkinSetting(e.target.value, true);
    });
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      inputEventsCount++;
      const next = currentThemeMode === "dark" ? "light" : "dark";
      applyThemeSetting(next);
    });
  }

  if (repairShieldButton) {
    repairShieldButton.addEventListener("click", () => {
      inputEventsCount++;
      repairShield({ freeFromExternal: false });
    });
  }

  if (empBlastButton) {
    empBlastButton.addEventListener("click", () => {
      inputEventsCount++;
      triggerEmpBlast({ freeFromExternal: false });
    });
  }

  if (refillAmmoButton) {
    refillAmmoButton.addEventListener("click", () => {
      inputEventsCount++;
      refillAmmo({ freeFromExternal: false });
    });
  }

  if (specialCrateButton) {
    specialCrateButton.addEventListener("click", () => {
      inputEventsCount++;
      grantSpecialAmmoCrate({ freeFromExternal: false });
    });
  }

  if (moveLeftBtn) {
    moveLeftBtn.addEventListener("pointerdown", () => { inputEventsCount++; keys.left = true; });
    moveLeftBtn.addEventListener("pointerup", () => { keys.left = false; });
    moveLeftBtn.addEventListener("pointerleave", () => { keys.left = false; });
  }
  if (moveRightBtn) {
    moveRightBtn.addEventListener("pointerdown", () => { inputEventsCount++; keys.right = true; });
    moveRightBtn.addEventListener("pointerup", () => { keys.right = false; });
    moveRightBtn.addEventListener("pointerleave", () => { keys.right = false; });
  }
  if (fireBtn) {
    fireBtn.addEventListener("pointerdown", () => { inputEventsCount++; keys.fire = true; fireLaser(); });
    fireBtn.addEventListener("pointerup", () => { keys.fire = false; });
    fireBtn.addEventListener("pointerleave", () => { keys.fire = false; });
  }

  function connectBridge() {
    if (window.PyQuestBridge && typeof window.PyQuestBridge.setup === "function") {
      if (window.PyQuestBridge.state) {
        window.PyQuestBridge.state.gameConfig = {
          ...(window.PyQuestBridge.state.gameConfig || {}),
          hideHud: true
        };
      }
      window.PyQuestBridge.setup({
        onInit: handleInit,
        onStart: handleStart,
        onPowerup: handlePowerup,
        onRestart: handleRestart,
        onSettingsChange: handleSettingsChange
      });
      return true;
    }
    return false;
  }

  if (startBattleBtn) {
    startBattleBtn.addEventListener("click", () => {
      inputEventsCount++;
      applyPreGameSelectionAndStart();
    });
  }

  function startStandalone() {
    initializeGame({
      ...getBridgeState(),
      projectId: contractContext.projectId || "standalone"
    });
    if (preGameOverlay) preGameOverlay.classList.remove("hidden");
  }

  function bootGame() {
    preloadOnlineSprites();
    initStars();
    applySoundSetting(soundEnabled);
    applySkinSetting(currentSkinId, false);
    updateThemeButton();
    sendGameReady();

    const connected = connectBridge();
    if (!connected) {
      startStandalone();
      animFrameId = requestAnimationFrame(gameLoop);
      return;
    }

    const state = getBridgeState();
    if (!bridgeInitialized) {
      initializeGame(state);
      bridgeInitialized = true;
    }
    syncHudOffset();

    if (state.projectId === "standalone" || window.parent === window) {
      if (preGameOverlay) preGameOverlay.classList.remove("hidden");
    } else if (getXpFromState(state) >= HELP_COST) {
      startGame();
      updateStats();
    }

    animFrameId = requestAnimationFrame(gameLoop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootGame);
  } else {
    bootGame();
  }
})();
