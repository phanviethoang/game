/* =====================================================
   G004 - PYTHON TYPING 3D
   Version: 1.0.0
   5 Levels x 5 Distinct Play Modes + Three.js & Model-Viewer 3D
   Protocol: PyQuest Universal Game Contract v2.0
   ===================================================== */

(() => {
  "use strict";

  const BRIDGE_VERSION = "2.0";
  const MAX_GAME_SECONDS = 120;
  const INITIAL_SHIELDS = 3;
  const HELP_COST = 10;

  const PYTHON_KEYWORDS_COMMANDS = [
    "def", "return", "for", "while", "if", "elif", "else",
    "import", "from", "class", "break", "continue", "in", "as",
    "print('Hi')", "len(items)", "range(5)", "input()", "list.append(x)"
  ];

  const PYTHON_OPERATORS = [
    "a + b", "a - b", "a * b", "a / b", "a // b", "a % b", "a ** 2",
    "x == 10", "x != 0", "x <= 5", "x >= 3", "total += 1", "count *= 2"
  ];

  const PYTHON_LOGIC_OPS = [
    "True and False", "True or False", "not True", "not False",
    "x > 0 and y > 0", "a == 1 or b == 1", "not (x < 0)",
    "flag and not lock", "(a > 0) or (b > 0)"
  ];

  const PYTHON_COMBO_CHAINS = [
    "if x > 0 and y > 0:",
    "for i in range(5):",
    "total += a * 2",
    "return not empty",
    "while count < 10:",
    "if not (a == b):"
  ];

  const PYTHON_BOSS_PROMPTS = [
    "def check_logic(x, y):",
    "return (x > 0) and not (y == 0)",
    "for k in range(1, 10, 2):",
    "score += (base ** 2) % 7",
    "if valid or (count >= 5):"
  ];

  const LEVELS = [
    {
      level: 1,
      title: "Từ khóa & Lệnh cơ bản",
      mode: "classic_type",
      modeBadge: "Cấp 1 • Gõ Từ Khóa & Lệnh",
      hint: "Gõ chính xác từ khóa hoặc lệnh Python hiển thị trên màn hình",
      targetCount: 12,
      fallSpeed: 0,
      spawnIntervalMs: 1400,
      bossHp: 0
    },
    {
      level: 2,
      title: "Phép toán Python",
      mode: "math_rush",
      modeBadge: "Cấp 2 • Bắn Hạ Phép Toán Rơi",
      hint: "Gõ nhanh phép toán Python đang bay xuống trước khi chạm đáy!",
      targetCount: 15,
      fallSpeed: 28,
      spawnIntervalMs: 1700,
      bossHp: 0
    },
    {
      level: 3,
      title: "Phép toán logic",
      mode: "logic_core",
      modeBadge: "Cấp 3 • Giải Mã Lõi Logic (and / or / not)",
      hint: "Gõ chuẩn biểu thức logic để kích hoạt lõi năng lượng 3D",
      targetCount: 18,
      fallSpeed: 34,
      spawnIntervalMs: 1600,
      bossHp: 0
    },
    {
      level: 4,
      title: "Chuỗi lệnh liên hoàn",
      mode: "combo_stream",
      modeBadge: "Cấp 4 • Chuỗi Lệnh Liên Hoàn Tốc Độ",
      hint: "Gõ liền mạch các dòng lệnh & phép toán kết hợp",
      targetCount: 20,
      fallSpeed: 40,
      spawnIntervalMs: 1450,
      bossHp: 0
    },
    {
      level: 5,
      title: "Lõi Tối Thượng 3D",
      mode: "boss_overload",
      modeBadge: "Cấp 5 • Phá Lõi Boss 3D Tối Thượng",
      hint: "Mỗi lệnh logic & phép toán gõ đúng sẽ gây sát thương lên Lõi Boss 3D!",
      targetCount: 24,
      fallSpeed: 46,
      spawnIntervalMs: 1300,
      bossHp: 10
    }
  ];

  const QUICK_SYMBOLS = ["and", "or", "not", "==", "!=", "//", "**", "+=", ":", "()"];

  const $ = (id) => document.getElementById(id);

  const threeCanvas = $("threeCanvas");
  const startOverlay = $("startOverlay");
  const startGameBtn = $("startGameBtn");
  const modeBadgeElement = $("modeBadge");
  const bossHpBadgeElement = $("bossHpBadge");
  const fallingTrackElement = $("fallingTrack");
  const targetPromptElement = $("targetPrompt");
  const targetSubHintElement = $("targetSubHint");
  const typingInputElement = $("typingInput");
  const quickChipsElement = $("quickChips");

  const levelDisplayElement = $("levelDisplay");
  const shieldValueElement = $("shieldValue");
  const completedValueElement = $("completedValue");
  const timerElement = $("timer");
  const progressTextElement = $("progressText");
  const progressBarElement = $("progressBar");
  const xpValueElement = $("xpValue");
  const messageElement = $("message");

  const autoSolveButton = $("autoSolveBtn");
  const shieldBoostButton = $("shieldBoostBtn");
  const soundButton = $("soundBtn");
  const themeButton = $("themeBtn");

  const resultModal = $("resultModal");
  const resultIcon = $("resultIcon");
  const resultTitle = $("resultTitle");
  const resultMessage = $("resultMessage");
  const finalCompletedElement = $("finalCompleted");
  const finalAccuracyElement = $("finalAccuracy");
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
  let completedCount = 0;
  let targetCount = LEVELS[0].targetCount;
  let bossHp = 0;
  let bossMaxHp = 0;

  let totalTypedChars = 0;
  let correctTypedChars = 0;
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
  let bridgeInitialized = false;

  let remainingSeconds = MAX_GAME_SECONDS;
  let startedAt = 0;
  let elapsedSeconds = 0;
  let timerInterval = null;
  let animFrameId = null;
  let lastFrameTime = 0;
  let lastSpawnTime = 0;
  let animClock = 0;

  let currentPrompt = PYTHON_KEYWORDS_COMMANDS[0];
  let fallingItems = [];

  let inputEventsCount = 0;
  let focusLostCount = 0;

  // Đồ họa 3D bằng Three.js
  let scene = null;
  let camera = null;
  let renderer = null;
  let coreMesh = null;
  let ringMesh = null;
  let bossMesh = null;
  let burstParticles = [];
  let shakeIntensity = 0;

  function initThree3D() {
    if (!threeCanvas || !window.THREE) return;
    try {
      const w = Math.max(300, threeCanvas.clientWidth || 720);
      const h = Math.max(220, threeCanvas.clientHeight || 420);

      scene = new window.THREE.Scene();
      camera = new window.THREE.PerspectiveCamera(52, w / h, 0.1, 100);
      camera.position.z = 7.5;

      renderer = new window.THREE.WebGLRenderer({
        canvas: threeCanvas,
        alpha: true,
        antialias: true
      });
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

      const ambient = new window.THREE.AmbientLight(0x93c5fd, 1.1);
      scene.add(ambient);

      const dirLight = new window.THREE.DirectionalLight(0x38bdf8, 2.2);
      dirLight.position.set(4, 5, 6);
      scene.add(dirLight);

      const pinkLight = new window.THREE.PointLight(0xf472b6, 2.0, 18);
      pinkLight.position.set(-4, -2, 4);
      scene.add(pinkLight);

      const coreGeo = new window.THREE.IcosahedronGeometry(1.45, 1);
      const coreMat = new window.THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.7,
        wireframe: false
      });
      coreMesh = new window.THREE.Mesh(coreGeo, coreMat);
      scene.add(coreMesh);

      const ringGeo = new window.THREE.TorusGeometry(2.25, 0.08, 16, 64);
      const ringMat = new window.THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xeab308,
        emissiveIntensity: 0.25,
        roughness: 0.3,
        metalness: 0.8
      });
      ringMesh = new window.THREE.Mesh(ringGeo, ringMat);
      scene.add(ringMesh);

      const bossGeo = new window.THREE.OctahedronGeometry(1.9, 0);
      const bossMat = new window.THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.75
      });
      bossMesh = new window.THREE.Mesh(bossGeo, bossMat);
      bossMesh.visible = false;
      scene.add(bossMesh);
    } catch (e) {
      console.warn("Three.js 3D init fallback:", e);
    }
  }

  function resizeThree3D() {
    if (!renderer || !camera || !threeCanvas) return;
    const w = Math.max(240, threeCanvas.clientWidth || 640);
    const h = Math.max(180, threeCanvas.clientHeight || 380);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function spawn3DBurst(colorHex = 0x4ade80, count = 18) {
    if (!scene || !window.THREE) return;
    for (let i = 0; i < count; i++) {
      const geo = new window.THREE.BoxGeometry(0.16, 0.16, 0.16);
      const mat = new window.THREE.MeshBasicMaterial({ color: colorHex });
      const mesh = new window.THREE.Mesh(geo, mat);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 2.2 + Math.random() * 4.5;
      mesh.userData = {
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        vz: (Math.random() - 0.5) * 3.5,
        life: 0.55
      };
      scene.add(mesh);
      burstParticles.push(mesh);
    }
  }

  function updateThree3D(dt) {
    if (!renderer || !scene || !camera) return;
    animClock += dt;

    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    if (coreMesh) {
      coreMesh.rotation.y += dt * (0.65 + currentLevel * 0.18);
      coreMesh.rotation.x += dt * 0.35;
      const pulse = 1 + Math.sin(animClock * 4.5) * 0.06;
      coreMesh.scale.set(pulse, pulse, pulse);
      if (cfg.mode === "logic_core") {
        coreMesh.material.color.setHex(0xa855f7);
        coreMesh.material.emissive.setHex(0x7e22ce);
      } else if (cfg.mode === "math_rush") {
        coreMesh.material.color.setHex(0x38bdf8);
        coreMesh.material.emissive.setHex(0x0284c7);
      } else {
        coreMesh.material.color.setHex(0x22c55e);
        coreMesh.material.emissive.setHex(0x15803d);
      }
    }

    if (ringMesh) {
      ringMesh.rotation.z -= dt * (0.5 + currentLevel * 0.15);
      ringMesh.rotation.x = Math.sin(animClock * 1.4) * 0.55;
    }

    if (bossMesh) {
      bossMesh.visible = cfg.mode === "boss_overload" && bossHp > 0;
      if (bossMesh.visible) {
        bossMesh.rotation.y -= dt * 1.6;
        bossMesh.rotation.z += dt * 0.9;
        bossMesh.position.x = Math.sin(animClock * 2.1) * 1.6;
        bossMesh.position.y = 0.6 + Math.cos(animClock * 3.2) * 0.35;
      }
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.position.x += p.userData.vx * dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += p.userData.vz * dt;
      p.rotation.x += dt * 6;
      p.rotation.y += dt * 6;
      p.userData.life -= dt;
      if (p.userData.life <= 0) {
        scene.remove(p);
        p.geometry.dispose();
        p.material.dispose();
        burstParticles.splice(i, 1);
      }
    }

    if (shakeIntensity > 0) {
      camera.position.x = (Math.random() - 0.5) * shakeIntensity;
      camera.position.y = (Math.random() - 0.5) * shakeIntensity;
      shakeIntensity = Math.max(0, shakeIntensity - dt * 2.5);
    } else {
      camera.position.x = 0;
      camera.position.y = 0;
    }

    renderer.render(scene, camera);
  }

  // Âm thanh Web Audio API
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

      if (type === "key") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(640, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === "correct") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else if (type === "wrong") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.linearRampToValueAtTime(95, now + 0.18);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.start(now);
        osc.stop(now + 0.2);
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
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.35);
        gain.gain.setValueAtTime(0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.37);
      }
    } catch (e) {}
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
    } catch (e) {}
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

  function setMessage(text, type = "") {
    if (!messageElement) return;
    messageElement.textContent = text;
    messageElement.className = "message";
    if (type) messageElement.classList.add(type);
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

  function getPoolForLevel(cfg) {
    if (!cfg) return PYTHON_KEYWORDS_COMMANDS;
    if (cfg.mode === "classic_type") return PYTHON_KEYWORDS_COMMANDS;
    if (cfg.mode === "math_rush") return PYTHON_OPERATORS;
    if (cfg.mode === "logic_core") return PYTHON_LOGIC_OPS;
    if (cfg.mode === "combo_stream") return PYTHON_COMBO_CHAINS;
    if (cfg.mode === "boss_overload") return PYTHON_BOSS_PROMPTS;
    return PYTHON_KEYWORDS_COMMANDS;
  }

  function pickNextPrompt() {
    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    const pool = getPoolForLevel(cfg);
    const idx = Math.floor(Math.random() * pool.length);
    currentPrompt = pool[idx];
    if (typingInputElement) {
      typingInputElement.value = "";
      typingInputElement.classList.remove("input-error");
    }
    renderPromptHighlight();
  }

  function renderPromptHighlight() {
    if (!targetPromptElement) return;
    const typed = typingInputElement ? typingInputElement.value : "";
    let html = "";
    for (let i = 0; i < currentPrompt.length; i++) {
      const ch = currentPrompt[i]
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
      if (i < typed.length && typed[i] === currentPrompt[i]) {
        html += `<span class="char-done">${ch}</span>`;
      } else if (i === typed.length) {
        html += `<span class="char-current">${ch}</span>`;
      } else {
        html += `<span class="char-pending">${ch}</span>`;
      }
    }
    targetPromptElement.innerHTML = html;
  }

  function spawnFallingToken() {
    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    if (!fallingTrackElement || cfg.fallSpeed <= 0) return;
    const pool = getPoolForLevel(cfg);
    const text = pool[Math.floor(Math.random() * pool.length)];
    const xPercent = 18 + Math.random() * 64;
    const el = document.createElement("div");
    el.className = "falling-token";
    el.textContent = text;
    el.style.left = `${xPercent}%`;
    el.style.top = "0px";
    fallingTrackElement.appendChild(el);
    fallingItems.push({
      text,
      y: 0,
      vy: cfg.fallSpeed,
      el
    });
  }

  function clearFallingTokens() {
    fallingItems.forEach((it) => {
      if (it.el && it.el.remove) it.el.remove();
    });
    fallingItems = [];
  }

  function renderQuickChips() {
    if (!quickChipsElement) return;
    quickChipsElement.innerHTML = "";
    QUICK_SYMBOLS.forEach((sym) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.textContent = sym;
      btn.addEventListener("click", () => {
        if (!gameStarted || gameFinished || !typingInputElement) return;
        inputEventsCount++;
        typingInputElement.value += sym;
        typingInputElement.focus();
        evaluateTypingProgress();
      });
      quickChipsElement.appendChild(btn);
    });
  }

  function getCurrentScore() {
    if (targetCount <= 0) return 0;
    return Math.min(100, Math.round((completedCount / targetCount) * 100));
  }

  function getAccuracyPercent() {
    if (totalTypedChars <= 0) return completedCount > 0 ? 100 : 0;
    return Math.max(0, Math.min(100, Math.round((correctTypedChars / totalTypedChars) * 100)));
  }

  function buildSavedStateSnapshot() {
    return {
      level: currentLevel,
      completedCount,
      targetCount,
      shields,
      bossHp,
      maxCombo,
      helpUses,
      xpSpent,
      elapsedSeconds: getElapsedSeconds()
    };
  }

  function updateHelpButtons() {
    const active = gameStarted && !gameFinished;
    if (autoSolveButton) autoSolveButton.disabled = !active || currentXp < HELP_COST;
    if (shieldBoostButton) shieldBoostButton.disabled = !active || currentXp < HELP_COST;
  }

  function updateStats() {
    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    if (modeBadgeElement) modeBadgeElement.textContent = cfg.modeBadge;
    if (targetSubHintElement) targetSubHintElement.textContent = cfg.hint;

    if (bossHpBadgeElement) {
      const showBoss = cfg.mode === "boss_overload" && bossMaxHp > 0;
      bossHpBadgeElement.classList.toggle("hidden", !showBoss);
      if (showBoss) {
        bossHpBadgeElement.textContent = `LÕI BOSS: ${Math.max(0, bossHp)}/${bossMaxHp}`;
      }
    }

    if (shieldValueElement) shieldValueElement.textContent = String(shields);
    if (completedValueElement) completedValueElement.textContent = `${completedCount}/${targetCount}`;
    if (xpValueElement) xpValueElement.textContent = String(currentXp);

    const pct = targetCount > 0 ? Math.min(100, Math.round((completedCount / targetCount) * 100)) : 0;
    if (progressTextElement) progressTextElement.textContent = `${pct}%`;
    if (progressBarElement) progressBarElement.style.width = `${pct}%`;

    updateHelpButtons();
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
        if (completedCount >= targetCount) {
          finishGame(true);
        } else {
          setMessage("Đã hết 2 phút! Bạn chưa hoàn thành mục tiêu luyện gõ.", "error");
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
    const pct = targetCount > 0 ? Math.min(100, Math.round((completedCount / targetCount) * 100)) : 0;
    const score = getCurrentScore();
    postToParent({
      type: "GAME_PROGRESS",
      projectId: contractContext.projectId,
      studentId: contractContext.studentId,
      sessionId: contractContext.sessionId,
      progress: pct,
      score: score
    });
    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.reportProgress === "function") {
        window.PyQuestBridge.reportProgress(pct);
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
    clearFallingTokens();
    updateStats();

    const score = getCurrentScore();
    if (resultModal) resultModal.classList.remove("hidden");

    if (won) {
      if (resultIcon) resultIcon.textContent = "🏆";
      if (resultTitle) resultTitle.textContent = "Xuất sắc!";
      if (resultMessage) resultMessage.textContent = `Bạn đã hoàn thành ${completedCount}/${targetCount} mục tiêu luyện gõ Python!`;
      playSfx("win");
      if (window.PyQuestFX && typeof window.PyQuestFX.launchConfetti === "function") {
        window.PyQuestFX.launchConfetti();
      }
    } else {
      if (resultIcon) resultIcon.textContent = "💪";
      if (resultTitle) resultTitle.textContent = "Kết thúc lượt chơi";
      if (resultMessage) {
        resultMessage.textContent = remainingSeconds <= 0
          ? "Đã hết thời gian tối đa 2 phút!"
          : "Lá chắn đã cạn! Hãy thử lại ở lượt tiếp theo nhé.";
      }
      playSfx("gameover");
    }

    if (finalCompletedElement) finalCompletedElement.textContent = `${completedCount}/${targetCount}`;
    if (finalAccuracyElement) finalAccuracyElement.textContent = `${getAccuracyPercent()}%`;
    if (finalTimeElement) finalTimeElement.textContent = formatTime(elapsedSeconds);
    if (finalXpSpentElement) finalXpSpentElement.textContent = String(xpSpent);
    if (finalXpTextElement) {
      finalXpTextElement.textContent = `XP đầu vào: ${initialXp} | XP còn lại: ${currentXp}`;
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
          movesUsed: completedCount,
          maxCombo,
          completedCount,
          targetCount,
          xpSpent
        },
        nextSavedState: {
          level: currentLevel,
          completedCount,
          lastWon: Boolean(won),
          bestScore: score
        },
        antiCheat: {
          inputEvents: inputEventsCount,
          focusLostCount
        }
      });
    }

    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.finishGame === "function") {
        window.PyQuestBridge.finishGame(won, score, {
          stats: {
            accuracy: getAccuracyPercent(),
            movesUsed: completedCount,
            maxCombo,
            completedCount,
            xpSpent
          },
          nextSavedState: {
            level: currentLevel,
            completedCount,
            lastWon: Boolean(won),
            bestScore: score
          }
        });
      }
    } catch (e) {}
  }

  function handleTargetCompleted(labelText) {
    completedCount++;
    currentStreak++;
    if (currentStreak > maxCombo) maxCombo = currentStreak;
    correctTypedChars += currentPrompt.length;

    const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
    if (cfg.mode === "boss_overload" && bossHp > 0) {
      bossHp = Math.max(0, bossHp - 2);
      spawn3DBurst(0xf43f5e, 22);
      shakeIntensity = 0.28;
    } else {
      spawn3DBurst(0x4ade80, 16);
    }

    // Xóa token rơi khớp nếu có
    for (let i = fallingItems.length - 1; i >= 0; i--) {
      if (fallingItems[i].text === currentPrompt || fallingItems[i].text === labelText) {
        if (fallingItems[i].el && fallingItems[i].el.remove) fallingItems[i].el.remove();
        fallingItems.splice(i, 1);
      }
    }

    playSfx("correct");
    setMessage(`Chính xác: "${currentPrompt}"!`, "success");
    updateStats();
    reportProgress();
    reportCheckpoint();

    if (completedCount >= targetCount) {
      finishGame(true);
      return;
    }

    pickNextPrompt();
  }

  function evaluateTypingProgress() {
    if (!gameStarted || gameFinished || !typingInputElement) return;
    const typed = typingInputElement.value;
    totalTypedChars++;

    if (typed.length === 0) {
      typingInputElement.classList.remove("input-error");
      renderPromptHighlight();
      return;
    }

    // Kiểm tra khớp với mục tiêu chính hoặc bất kỳ token đang rơi nào
    const matchesMainPrefix = currentPrompt.startsWith(typed);
    const matchingFalling = fallingItems.find((it) => it.text === typed);

    if (matchingFalling) {
      currentPrompt = matchingFalling.text;
      handleTargetCompleted(matchingFalling.text);
      return;
    }

    if (typed === currentPrompt) {
      handleTargetCompleted(currentPrompt);
      return;
    }

    if (matchesMainPrefix) {
      typingInputElement.classList.remove("input-error");
      playSfx("key");
    } else {
      typingInputElement.classList.add("input-error");
      currentStreak = 0;
      playSfx("wrong");
    }

    renderPromptHighlight();
  }

  function autoSolveCurrentWord({ freeFromExternal = false } = {}) {
    if (gameFinished) return false;
    if (!gameStarted) startGame();
    if (!freeFromExternal && currentXp < HELP_COST) {
      setMessage("Bạn không đủ 10 XP để dùng trợ giúp.", "warning");
      return false;
    }
    if (!freeFromExternal) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
      sendXpUpdate();
    }
    helpUses++;
    handleTargetCompleted(currentPrompt);
    return true;
  }

  function boostShield({ freeFromExternal = false } = {}) {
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
    helpUses++;
    shields += 1;
    spawn3DBurst(0x38bdf8, 16);
    updateStats();
    setMessage("Đã cộng +1 lá chắn!", "success");
    return true;
  }

  function gameLoop(now) {
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (gameStarted && !gameFinished) {
      const cfg = LEVELS[Math.max(0, currentLevel - 1)] || LEVELS[0];
      if (cfg.fallSpeed > 0 && fallingTrackElement) {
        if (!lastSpawnTime || now - lastSpawnTime >= cfg.spawnIntervalMs) {
          lastSpawnTime = now;
          spawnFallingToken();
        }
        const maxH = Math.max(60, (fallingTrackElement.clientHeight || 160) - 34);
        for (let i = fallingItems.length - 1; i >= 0; i--) {
          const item = fallingItems[i];
          item.y += item.vy * dt;
          if (item.el) {
            item.el.style.top = `${item.y}px`;
          }
          if (item.y >= maxH) {
            if (item.el && item.el.remove) item.el.remove();
            fallingItems.splice(i, 1);
            shields -= 1;
            currentStreak = 0;
            shakeIntensity = 0.35;
            spawn3DBurst(0xef4444, 14);
            playSfx("wrong");
            setMessage(`Lệnh "${item.text}" đã chạm đáy! -1 Lá chắn.`, "error");
            updateStats();
            if (shields <= 0) {
              finishGame(false);
              break;
            }
          }
        }
      }
    }

    updateThree3D(dt);
    animFrameId = requestAnimationFrame(gameLoop);
  }

  function resetGameData() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    clearFallingTokens();
    shields = INITIAL_SHIELDS;
    completedCount = 0;
    totalTypedChars = 0;
    correctTypedChars = 0;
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
    shakeIntensity = 0;
    if (resultModal) resultModal.classList.add("hidden");
    renderCountdownDisplay();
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
    syncHudOffset();

    currentLevel = resolveExternalLevel(state);
    currentLevelConfig = currentLevel >= 1 ? LEVELS[currentLevel - 1] : LEVELS[0];
    targetCount = currentLevelConfig.targetCount;
    bossMaxHp = currentLevelConfig.bossHp || 0;
    bossHp = bossMaxHp;
    updateLevelDisplay();

    initialXp = getXpFromState(state);
    currentXp = initialXp;

    pickNextPrompt();
    updateStats();
    setMessage("Sẵn sàng luyện gõ lệnh và logic Python 3D!");
  }

  function startGame() {
    if (gameFinished || gameStarted) return;
    if (startOverlay) startOverlay.classList.add("hidden");
    gameStarted = true;
    lastSpawnTime = performance.now();
    startTimer();
    updateStats();
    if (typingInputElement) {
      typingInputElement.focus();
    }
    playSfx("correct");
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
      boostShield({ freeFromExternal: true });
    } else if (item === "hint" || item === "solve" || item === "auto_solve") {
      autoSolveCurrentWord({ freeFromExternal: true });
    }
  }

  function handleSettingsChange(settings) {
    if (!settings) return;
    if (typeof settings.soundEnabled === "boolean") applySoundSetting(settings.soundEnabled);
    if (settings.theme) applyThemeSetting(settings.theme);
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

  window.addEventListener("resize", resizeThree3D);
  window.addEventListener("blur", () => {
    if (gameStarted && !gameFinished) focusLostCount++;
  });

  if (typingInputElement) {
    typingInputElement.addEventListener("input", () => {
      inputEventsCount++;
      evaluateTypingProgress();
    });
  }

  if (startGameBtn) {
    startGameBtn.addEventListener("click", () => {
      inputEventsCount++;
      if (!bridgeInitialized) {
        initializeGame({
          ...getBridgeState(),
          ...contractContext,
          projectId: contractContext.projectId || "standalone"
        });
        bridgeInitialized = true;
      }
      startGame();
    });
  }

  if (soundButton) {
    soundButton.addEventListener("click", () => {
      inputEventsCount++;
      applySoundSetting(!soundEnabled);
    });
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      inputEventsCount++;
      applyThemeSetting(currentThemeMode === "dark" ? "light" : "dark");
    });
  }

  if (autoSolveButton) {
    autoSolveButton.addEventListener("click", () => {
      inputEventsCount++;
      autoSolveCurrentWord({ freeFromExternal: false });
    });
  }

  if (shieldBoostButton) {
    shieldBoostButton.addEventListener("click", () => {
      inputEventsCount++;
      boostShield({ freeFromExternal: false });
    });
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

  function bootGame() {
    initThree3D();
    renderQuickChips();
    applySoundSetting(soundEnabled);
    updateThemeButton();
    sendGameReady();

    const connected = connectBridge();
    if (!connected) {
      initializeGame({
        ...getBridgeState(),
        projectId: contractContext.projectId || "standalone"
      });
      if (startOverlay) startOverlay.classList.remove("hidden");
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
      if (startOverlay) startOverlay.classList.remove("hidden");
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
