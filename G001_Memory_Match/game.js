/* =====================================================
   G001 - MEMORY MATCH
   Version: 7.2.0
   Protocol: PyQuest Universal Game Contract v2.0 + Shared HUD
   ===================================================== */

(() => {
  "use strict";

  const BRIDGE_VERSION = "2.0";
  const TOTAL_PAIRS = 18;
  const TOTAL_CARDS = 36;
  const INITIAL_OPENS = 60;
  const MAX_GAME_SECONDS = 120; // Giới hạn tối đa 2 phút (120 giây)
  const HELP_COST = 10;
  const EXTRA_OPENS = 10;

  const IMAGE_MODELS = {
    animals: {
      label: "Model Thú cưng & Động vật",
      cdnBase: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
      ext: ".png",
      symbols: [
        "🐶", "🐱", "🐰", "🦊", "🐼", "🦁",
        "🐸", "🐵", "🐯", "🐷", "🐨", "🐮",
        "🐻", "🐔", "🐧", "🐦", "🦉", "🦋"
      ]
    },
    ocean: {
      label: "Model Sinh vật biển",
      cdnBase: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
      ext: ".png",
      symbols: [
        "🐢", "🐙", "🦀", "🐬", "🐳", "🦈",
        "🐠", "🐡", "🦐", "🦞", "🦑", "🐚",
        "🦭", "🐧", "🦦", "🐊", "🌊", "⚓"
      ]
    },
    fruits: {
      label: "Model Trái cây & Nông sản",
      cdnBase: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
      ext: ".png",
      symbols: [
        "🍎", "🍊", "🍉", "🍇", "🍓", "🍍",
        "🍌", "🥕", "🌽", "🍄", "🍒", "🍑",
        "🥭", "🥝", "🥥", "🍋", "🥑", "🥦"
      ]
    },
    openmoji_mix: {
      label: "Model OpenMoji Tổng hợp",
      cdnBase: "https://cdn.jsdelivr.net/npm/openmoji@15.0.0/color/svg/",
      ext: ".svg",
      symbols: [
        "🚀", "⭐", "🌈", "💎", "🔥", "🎯",
        "🧩", "🎨", "🎵", "🏆", "🦊", "🐼",
        "🐬", "🍓", "🌻", "⚡", "🌍", "🎈"
      ]
    }
  };

  const LEVELS = [
    { level: 1, types: 3, title: "Khởi động" },
    { level: 2, types: 4, title: "Dễ" },
    { level: 3, types: 5, title: "Trung bình" },
    { level: 4, types: 6, title: "Khó" },
    { level: 5, types: 9, title: "Thử thách" },
    { level: 6, types: 18, title: "Siêu cấp" }
  ];

  const SYMBOLS = [
    "🐶", "🐱", "🐰", "🦊", "🐼", "🦁",
    "🐸", "🐵", "🐯", "🐷", "🐨", "🐮",
    "🐻", "🐔", "🐧", "🐦", "🦉", "🦋",
    "🐢", "🐙", "🦀", "🐬", "🐳", "🦈",
    "🍎", "🍊", "🍉", "🍇", "🍓", "🍍",
    "🍌", "🥕", "🌽", "🍄", "⚽", "🚗"
  ];

  const $ = (id) => document.getElementById(id);

  const boardElement = $("gameBoard");
  const remainingOpensElement = $("remainingOpens");
  const matchedCountElement = $("matchedCount");
  const timerElement = $("timer");
  const progressTextElement = $("progressText");
  const progressBarElement = $("progressBar");
  const xpValueElement = $("xpValue");
  const messageElement = $("message");

  const revealPairButton = $("revealPairBtn");
  const addOpensButton = $("addOpensBtn");
  const soundButton = $("soundBtn");
  const modelSelectElement = $("modelSelect");
  const themeButton = $("themeBtn");
  const levelDisplayElement = $("levelDisplay");

  const resultModal = $("resultModal");
  const resultIcon = $("resultIcon");
  const resultTitle = $("resultTitle");
  const resultMessage = $("resultMessage");
  const finalPairsElement = $("finalPairs");
  const finalOpensElement = $("finalOpens");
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

  let currentLevel = 1;
  let currentLevelConfig = LEVELS[0];

  let cards = [];
  let firstCard = null;
  let secondCard = null;

  let matchedPairs = 0;
  let remainingOpens = INITIAL_OPENS;
  let totalManualOpens = 0;
  let totalMoves = 0;
  let wrongPairs = 0;
  let assistedPairs = 0;
  let extraOpenPurchases = 0;
  let helpRevealUses = 0;
  let currentStreak = 0;
  let maxCombo = 0;

  let initialXp = 0;
  let currentXp = 0;
  let xpSpent = 0;

  let gameStarted = false;
  let gameFinished = false;
  let gameOverSent = false;
  let lockBoard = false;
  let soundEnabled = true;

  let currentModelKey = "animals";
  let currentThemeMode = "dark";
  let remainingSeconds = MAX_GAME_SECONDS;
  let startedAt = 0;
  let elapsedSeconds = 0;
  let timerInterval = null;
  let turnTimeout = null;

  let inputEventsCount = 0;
  let focusLostCount = 0;

  let bridgeInitialized = false;

  function syncHudOffset() {
    const hud = document.getElementById("pq-shared-hud");
    if (hud) {
      hud.remove();
    }
    document.body.classList.remove("has-shared-hud");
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

  function postToParent(payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, "*");
      }
    } catch (error) {
      console.warn("Không gửi được message lên parent:", error);
    }
  }

  function sendGameReady() {
    postToParent({
      type: "GAME_READY",
      bridgeVersion: BRIDGE_VERSION
    });
  }

  function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
  }

  function getElapsedSeconds() {
    if (!startedAt) return Math.min(MAX_GAME_SECONDS, elapsedSeconds);
    return Math.min(MAX_GAME_SECONDS, Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
  }

  function applySoundSetting(enabled) {
    soundEnabled = Boolean(enabled);

    if (window.PyQuestBridge && window.PyQuestBridge.state) {
      window.PyQuestBridge.state.soundEnabled = soundEnabled;
      if (typeof window.PyQuestBridge._renderTopStatusBar === "function") {
        window.PyQuestBridge._renderTopStatusBar();
      }
    }

    try {
      if (window.SoundManager) {
        if (soundEnabled && typeof window.SoundManager.enable === "function") {
          window.SoundManager.enable();
        } else if (!soundEnabled && typeof window.SoundManager.disable === "function") {
          window.SoundManager.disable();
        }
      }
    } catch (error) {
      console.warn("Không thể thay đổi âm thanh:", error);
    }

    syncHudOffset();
    updateSoundButton();
  }

  function updateThemeButton() {
    if (!themeButton) return;
    const isLight = currentThemeMode === "light";
    themeButton.textContent = isLight ? "🌙" : "☀️";
    themeButton.setAttribute("aria-label", isLight ? "Chuyển sang chế độ Tối" : "Chuyển sang chế độ Sáng");
    themeButton.setAttribute("title", isLight ? "Chuyển sang chế độ Tối" : "Chuyển sang chế độ Sáng");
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

  function playSound(name) {
    if (!soundEnabled) return;
    try {
      if (window.SoundManager && typeof window.SoundManager.play === "function") {
        window.SoundManager.play(name);
      } else if (typeof window.playSound === "function") {
        window.playSound(name);
      }
    } catch (error) {
      console.warn("Không thể phát âm thanh:", error);
    }
  }

  function setMessage(text, type = "") {
    messageElement.textContent = text;
    messageElement.className = "message";
    if (type) messageElement.classList.add(type);
  }

  function getBridgeState() {
    try {
      if (window.PyQuestBridge && window.PyQuestBridge.state) {
        return window.PyQuestBridge.state;
      }
    } catch (error) {
      console.warn("Không đọc được trạng thái Bridge:", error);
    }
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
      if (qLevel !== null && String(qLevel).trim() !== "") {
        return qLevel;
      }
    } catch (e) {}
    try {
      if (window.name && window.name.trim().startsWith("{")) {
        const parsedName = JSON.parse(window.name);
        if (parsedName && parsedName.level !== undefined && parsedName.level !== null && String(parsedName.level).trim() !== "") {
          return parsedName.level;
        }
      }
    } catch (e) {}
    return null;
  }

  function resolveExternalLevel(state = {}) {
    const raw = getExternalRawLevel(state);
    if (raw === null || raw === undefined || String(raw).trim() === "") {
      return 0;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return 0;
    const intLv = Math.floor(parsed);
    if (intLv < 1) return 0;
    return Math.min(6, intLv);
  }

  function updateLevelDisplay() {
    if (!levelDisplayElement) return;
    if (currentLevel <= 0) {
      levelDisplayElement.textContent = "Cấp 0";
    } else {
      const cfg = LEVELS[currentLevel - 1];
      levelDisplayElement.textContent = cfg ? `Cấp ${currentLevel} (${cfg.title})` : `Cấp ${currentLevel}`;
    }
  }

  function getLevelFromState(state) {
    return resolveExternalLevel(state);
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
        if (Number.isFinite(num)) {
          return Math.max(0, Math.floor(num));
        }
      }
    }
    return 0;
  }

  function getCurrentScore() {
    return Math.round((matchedPairs / TOTAL_PAIRS) * 100);
  }

  function getAccuracyPercent() {
    if (totalMoves <= 0) return matchedPairs > 0 ? 100 : 0;
    const cleanMoves = Math.max(0, totalMoves - wrongPairs);
    return Math.min(100, Math.round((cleanMoves / totalMoves) * 100));
  }

  function buildSavedStateSnapshot() {
    return {
      level: currentLevel,
      matchedPairs,
      remainingOpens,
      totalManualOpens,
      totalMoves,
      wrongPairs,
      assistedPairs,
      extraOpenPurchases,
      helpRevealUses,
      maxCombo,
      xpSpent,
      elapsedSeconds: getElapsedSeconds(),
      matchedCardIds: cards.filter((c) => c.matched).map((c) => c.id),
      deckSymbols: cards.map((c) => c.symbol)
    };
  }

  function getPairDistribution(typeCount) {
    const base = Math.floor(TOTAL_PAIRS / typeCount);
    const remainder = TOTAL_PAIRS % typeCount;
    return Array.from({ length: typeCount }, (_, index) => base + (index < remainder ? 1 : 0));
  }

  function getActiveModelSymbols() {
    const modelObj = IMAGE_MODELS[currentModelKey] || IMAGE_MODELS.animals;
    return Array.isArray(modelObj.symbols) && modelObj.symbols.length > 0 ? modelObj.symbols : SYMBOLS;
  }

  function createDeck() {
    const typeCount = currentLevelConfig ? currentLevelConfig.types : 2;
    const pool = getActiveModelSymbols();
    const selectedSymbols = shuffle(pool).slice(0, typeCount);
    const distribution = getPairDistribution(typeCount);
    const deck = [];

    selectedSymbols.forEach((symbol, index) => {
      const numberOfCards = distribution[index] * 2;
      for (let i = 0; i < numberOfCards; i++) {
        deck.push(symbol);
      }
    });

    if (deck.length !== TOTAL_CARDS) {
      throw new Error("Lỗi tạo bộ thẻ: số lượng thẻ không bằng 36.");
    }

    return shuffle(deck).map((symbol, index) => ({
      id: index,
      symbol,
      matched: false,
      element: null
    }));
  }

  function restoreDeckFromSavedState(savedState) {
    if (!savedState || !Array.isArray(savedState.deckSymbols) || savedState.deckSymbols.length !== TOTAL_CARDS) {
      return false;
    }

    const matchedSet = new Set(Array.isArray(savedState.matchedCardIds) ? savedState.matchedCardIds : []);
    cards = savedState.deckSymbols.map((symbol, index) => ({
      id: index,
      symbol,
      matched: matchedSet.has(index),
      element: null
    }));

    renderBoard();

    cards.forEach((card) => {
      if (card.matched && card.element) {
        flipCard(card);
        card.element.classList.add("matched");
        card.element.disabled = true;
      }
    });

    matchedPairs = Number.isFinite(Number(savedState.matchedPairs))
      ? Number(savedState.matchedPairs)
      : cards.filter((c) => c.matched).length / 2;

    if (Number.isFinite(Number(savedState.remainingOpens))) remainingOpens = Number(savedState.remainingOpens);
    if (Number.isFinite(Number(savedState.totalManualOpens))) totalManualOpens = Number(savedState.totalManualOpens);
    if (Number.isFinite(Number(savedState.totalMoves))) totalMoves = Number(savedState.totalMoves);
    if (Number.isFinite(Number(savedState.wrongPairs))) wrongPairs = Number(savedState.wrongPairs);
    if (Number.isFinite(Number(savedState.assistedPairs))) assistedPairs = Number(savedState.assistedPairs);
    if (Number.isFinite(Number(savedState.extraOpenPurchases))) extraOpenPurchases = Number(savedState.extraOpenPurchases);
    if (Number.isFinite(Number(savedState.helpRevealUses))) helpRevealUses = Number(savedState.helpRevealUses);
    if (Number.isFinite(Number(savedState.maxCombo))) maxCombo = Number(savedState.maxCombo);
    if (Number.isFinite(Number(savedState.xpSpent))) xpSpent = Number(savedState.xpSpent);
    if (Number.isFinite(Number(savedState.elapsedSeconds))) {
      elapsedSeconds = Math.max(0, Number(savedState.elapsedSeconds));
      timerElement.textContent = formatTime(elapsedSeconds);
    }

    return true;
  }

  function renderCardSymbol(container, symbol) {
    if (!container) return;
    container.innerHTML = "";
    const modelObj = IMAGE_MODELS[currentModelKey] || IMAGE_MODELS.animals;

    const wrapper = document.createElement("span");
    wrapper.className = "pq-symbol-wrap";
    wrapper.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;";

    const fallback = document.createElement("span");
    fallback.className = "pq-emoji-fallback";
    fallback.textContent = symbol;
    wrapper.appendChild(fallback);

    const codepoints = [];
    for (let i = 0; i < symbol.length; i++) {
      const cp = symbol.codePointAt(i);
      if (!cp) break;
      if (cp !== 0xfe0f) codepoints.push(cp.toString(16));
      if (cp > 0xffff) i++;
    }
    const code = codepoints.join("-");

    if (code) {
      const primaryUrl = `${modelObj.cdnBase}${code}${modelObj.ext}`;
      const fallbackUrl = `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/${code}.png`;

      const img = new Image();
      img.alt = symbol;
      img.className = "pq-twemoji card-emoji-svg";
      img.decoding = "async";
      img.onload = () => {
        if (img.naturalWidth > 0 && wrapper.isConnected) {
          wrapper.innerHTML = "";
          wrapper.appendChild(img);
        }
      };
      img.onerror = () => {
        if (img.dataset.retried !== "1" && primaryUrl !== fallbackUrl) {
          img.dataset.retried = "1";
          img.src = fallbackUrl;
        }
      };
      img.src = primaryUrl;
    }

    container.appendChild(wrapper);
  }

  function triggerFxBadge(text, targetEl, warn = false) {
    if (!window.PyQuestFX || typeof window.PyQuestFX.spawnFloatingText !== "function") return;
    const rect = targetEl && typeof targetEl.getBoundingClientRect === "function"
      ? targetEl.getBoundingClientRect()
      : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    window.PyQuestFX.spawnFloatingText(text, x, y, warn ? "warn" : "info");
  }

  function renderBoard() {
    boardElement.innerHTML = "";

    cards.forEach((card) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-card";
      button.dataset.cardId = String(card.id);
      button.setAttribute("aria-label", "Thẻ úp");

      const back = document.createElement("span");
      back.className = "card-back";
      back.textContent = "?";

      const front = document.createElement("span");
      front.className = "card-front";
      renderCardSymbol(front, card.symbol);

      button.append(back, front);
      button.addEventListener("click", () => {
        inputEventsCount++;
        handleCardClick(card);
      });

      card.element = button;
      boardElement.appendChild(button);
    });
  }

  let lastAlertedOpens = null;

  function syncLowOpensWarning() {
    const statBox = remainingOpensElement && remainingOpensElement.closest ? remainingOpensElement.closest(".stat-item") : null;
    const boardColumn = boardElement && boardElement.closest ? boardElement.closest(".board-column") : null;
    const tensionBanner = $("tensionBanner");
    const tensionOpensCount = $("tensionOpensCount");
    const isLow = !gameFinished && matchedPairs < TOTAL_PAIRS && remainingOpens > 0 && remainingOpens <= 5;

    if (statBox && statBox.classList) {
      statBox.classList.toggle("opens-danger", isLow);
      statBox.classList.toggle("opens-critical", isLow && remainingOpens <= 2);
    }
    if (boardColumn && boardColumn.classList) {
      boardColumn.classList.toggle("board-tension", isLow);
      boardColumn.classList.toggle("board-critical", isLow && remainingOpens <= 2);
    }
    if (tensionBanner) {
      tensionBanner.classList.toggle("hidden", !isLow);
      tensionBanner.classList.toggle("critical", isLow && remainingOpens <= 2);
    }
    if (tensionOpensCount) {
      tensionOpensCount.textContent = String(remainingOpens);
    }

    if (isLow) {
      playSound("warning");
      if (lastAlertedOpens !== remainingOpens) {
        lastAlertedOpens = remainingOpens;
        triggerFxBadge(
          remainingOpens === 1 ? "⚠️ LƯỢT CUỐI CÙNG!" : `🔥 CÒN ${remainingOpens} LƯỢT!`,
          statBox || boardElement,
          true
        );
      }
    } else {
      lastAlertedOpens = null;
    }
  }

  function updateStats() {
    remainingOpensElement.textContent = remainingOpens;
    matchedCountElement.textContent = `${matchedPairs}/${TOTAL_PAIRS}`;

    const percent = Math.round((matchedPairs / TOTAL_PAIRS) * 100);
    progressTextElement.textContent = `${percent}%`;
    progressBarElement.style.width = `${percent}%`;

    xpValueElement.textContent = currentXp;
    updateHelpButtons();
  }

  function updateHelpButtons() {
    const canUseHelp = gameStarted && !gameFinished && !lockBoard && currentXp >= HELP_COST;
    revealPairButton.disabled = !canUseHelp || matchedPairs >= TOTAL_PAIRS;
    addOpensButton.disabled = !canUseHelp || matchedPairs >= TOTAL_PAIRS;
  }

  function renderCountdownDisplay() {
    remainingSeconds = Math.max(0, MAX_GAME_SECONDS - elapsedSeconds);
    timerElement.textContent = formatTime(remainingSeconds);
    const statBox = timerElement.closest ? timerElement.closest(".stat-item") : null;
    if (statBox && statBox.classList) {
      statBox.classList.toggle("time-danger", remainingSeconds <= 15 && remainingSeconds > 0);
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
        if (matchedPairs >= TOTAL_PAIRS) {
          finishGame(true);
        } else {
          setMessage("Đã hết 2 phút! Bạn đã thua lượt chơi này.", "error");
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

  function startGame() {
    if (gameFinished) return;
    if (!Array.isArray(cards) || cards.length !== TOTAL_CARDS || boardElement.children.length === 0) {
      initializeGame(getBridgeState());
    }
    if (gameStarted) return;
    gameStarted = true;
    startTimer();
    updateStats();
    setMessage("Hãy lật hai thẻ để tìm cặp hình giống nhau!");
    playSound("start");
  }

  function flipCard(card) {
    card.element.classList.add("flipped");
    card.element.setAttribute("aria-label", `Thẻ ${card.symbol}`);
  }

  function hideCard(card) {
    card.element.classList.remove("flipped");
    card.element.setAttribute("aria-label", "Thẻ úp");
  }

  function handleCardClick(card) {
    if (gameFinished || lockBoard) return;
    if (!gameStarted) startGame();
    if (card.matched || firstCard === card) return;

    if (!firstCard && remainingOpens <= 0) {
      handleNoMoreOpens();
      return;
    }

    flipCard(card);
    playSound("flip");

    remainingOpens--;
    totalManualOpens++;
    updateStats();
    syncLowOpensWarning();

    if (!firstCard) {
      firstCard = card;
      if (remainingOpens <= 0) {
        setMessage("Bạn đã hết lượt mở. Có thể dùng trợ giúp nếu còn XP.", "warning");
      } else if (remainingOpens <= 5) {
        setMessage(`Cảnh báo: Chỉ còn ${remainingOpens} lượt mở cuối! Hãy cẩn thận khi chọn thẻ tiếp theo.`, "warning");
      }
      return;
    }

    secondCard = card;
    totalMoves++;
    lockBoard = true;
    updateHelpButtons();

    if (firstCard.symbol === secondCard.symbol) {
      handleCorrectPair();
    } else {
      handleWrongPair();
    }
  }

  function handleCorrectPair() {
    firstCard.matched = true;
    secondCard.matched = true;

    firstCard.element.classList.add("matched");
    secondCard.element.classList.add("matched");
    firstCard.element.disabled = true;
    secondCard.element.disabled = true;

    matchedPairs++;
    currentStreak++;
    if (currentStreak > maxCombo) maxCombo = currentStreak;

    playSound("correct");
      if (window.PyQuestFX) { window.PyQuestFX.popElement(firstCard?.element); window.PyQuestFX.popElement(secondCard?.element); triggerFxBadge("✨ +1 Cặp!", secondCard?.element, false); }
    setMessage("Chính xác! Bạn đã tìm được một cặp hình.", "success");

    firstCard = null;
    secondCard = null;
    lockBoard = false;

    updateStats();
    reportProgress();
    reportCheckpoint();

    if (matchedPairs >= TOTAL_PAIRS) {
      setTimeout(() => finishGame(true), 500);
      return;
    }

    if (remainingOpens <= 0) handleNoMoreOpens();
  }

  function handleWrongPair() {
    wrongPairs++;
    currentStreak = 0;

    playSound("wrong");
      if (window.PyQuestFX) { window.PyQuestFX.shakeElement(firstCard?.element); window.PyQuestFX.shakeElement(secondCard?.element); triggerFxBadge("💫 Chưa khớp", secondCard?.element, true); }
    setMessage("Chưa đúng! Hãy ghi nhớ vị trí các hình nhé.", "warning");

    turnTimeout = setTimeout(() => {
      hideCard(firstCard);
      hideCard(secondCard);

      firstCard = null;
      secondCard = null;
      lockBoard = false;
      turnTimeout = null;

      updateHelpButtons();

      if (remainingOpens <= 0) {
        handleNoMoreOpens();
      } else {
        setMessage("Tiếp tục tìm các cặp hình giống nhau!");
      }
    }, 850);
  }

  function revealOnePair({ freeFromExternal = false } = {}) {
    if (gameFinished || lockBoard) return false;
    if (!gameStarted) startGame();

    if (!freeFromExternal && currentXp < HELP_COST) {
      setMessage("Bạn không đủ 10 XP để sử dụng trợ giúp.", "warning");
      return false;
    }

    const availableCards = cards.filter((card) => !card.matched);
    if (availableCards.length < 2) return false;

    const pairMap = new Map();
    let targetPair = null;

    for (const card of availableCards) {
      if (pairMap.has(card.symbol)) {
        targetPair = [pairMap.get(card.symbol), card];
        break;
      }
      pairMap.set(card.symbol, card);
    }

    if (!targetPair) return false;

    if (!freeFromExternal) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
      sendXpUpdate();
    }
    helpRevealUses++;

    lockBoard = true;
    updateStats();

    const [cardA, cardB] = targetPair;
    flipCard(cardA);
    flipCard(cardB);
    cardA.element.classList.add("matched");
    cardB.element.classList.add("matched");

    playSound("correct");
    if (window.PyQuestFX) {
      window.PyQuestFX.popElement(cardA.element);
      window.PyQuestFX.popElement(cardB.element);
      triggerFxBadge("💡 Mở 1 cặp!", cardB.element, false);
    }
    setMessage(
      freeFromExternal
        ? "Trang bị hỗ trợ đã mở một cặp hình!"
        : "Trợ giúp đã mở một cặp hình. Bạn đã sử dụng 10 XP.",
      "success"
    );

    setTimeout(() => {
      if (gameFinished) return;

      cardA.matched = true;
      cardB.matched = true;
      cardA.element.disabled = true;
      cardB.element.disabled = true;

      matchedPairs++;
      assistedPairs++;
      currentStreak++;
      if (currentStreak > maxCombo) maxCombo = currentStreak;

      lockBoard = false;
      updateStats();
      reportProgress();
      reportCheckpoint();

      if (matchedPairs >= TOTAL_PAIRS) {
        finishGame(true);
        return;
      }

      if (remainingOpens <= 0) {
        handleNoMoreOpens();
      } else {
        setMessage("Tiếp tục tìm các cặp hình còn lại!");
      }
    }, 750);

    return true;
  }

  function addMoreOpens({ freeFromExternal = false, amount = EXTRA_OPENS } = {}) {
    if (gameFinished || lockBoard) return false;
    if (!gameStarted) startGame();

    if (!freeFromExternal && currentXp < HELP_COST) {
      setMessage("Bạn không đủ 10 XP để mua thêm lượt mở.", "warning");
      return false;
    }

    if (!freeFromExternal) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
      sendXpUpdate();
    }

    const added = Math.max(1, Number(amount) || EXTRA_OPENS);
    remainingOpens += added;
    extraOpenPurchases++;

    updateStats();
    setMessage(
      freeFromExternal
        ? `Trang bị hỗ trợ đã thêm ${added} lượt mở!`
        : `Đã thêm ${added} lượt mở. Bạn đã sử dụng 10 XP.`,
      "success"
    );
    playSound("collect");
    return true;
  }

  function handleNoMoreOpens() {
    if (gameFinished || lockBoard || firstCard || remainingOpens > 0) return;

    updateHelpButtons();

    if (currentXp >= HELP_COST) {
      setMessage("Đã hết lượt mở! Bạn có thể dùng trợ giúp để tiếp tục.", "warning");
      return;
    }

    setMessage("Bạn đã hết lượt mở và không đủ XP để tiếp tục.", "error");

    setTimeout(() => {
      if (!gameFinished && remainingOpens <= 0 && !firstCard && !lockBoard && currentXp < HELP_COST) {
        finishGame(false);
      }
    }, 900);
  }

  function reportProgress() {
    const percent = Math.round((matchedPairs / TOTAL_PAIRS) * 100);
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
    } catch (error) {
      console.warn("Không gửi được tiến độ qua PyQuestBridge:", error);
    }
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
    } catch (error) {
      console.warn("Không lưu được checkpoint qua PyQuestBridge:", error);
    }
  }

  function finishGame(won) {
    if (gameFinished) return;

    gameFinished = true;
    gameStarted = false;
    lockBoard = true;

    if (turnTimeout) {
      clearTimeout(turnTimeout);
      turnTimeout = null;
    }

    stopTimer();
    const statBox = remainingOpensElement && remainingOpensElement.closest ? remainingOpensElement.closest(".stat-item") : null;
    if (statBox && statBox.classList) statBox.classList.remove("opens-danger", "opens-critical");
    const boardColumn = boardElement && boardElement.closest ? boardElement.closest(".board-column") : null;
    if (boardColumn && boardColumn.classList) boardColumn.classList.remove("board-tension", "board-critical");
    const tensionBanner = $("tensionBanner");
    if (tensionBanner) tensionBanner.classList.add("hidden");
    lastAlertedOpens = null;
    const score = getCurrentScore();

    const legacyResult = {
      level: currentLevel,
      levelTitle: currentLevelConfig.title,
      types: currentLevelConfig.types,
      totalCards: TOTAL_CARDS,
      totalPairs: TOTAL_PAIRS,
      matchedPairs,
      initialOpens: INITIAL_OPENS,
      remainingOpens,
      totalManualOpens,
      totalMoves,
      wrongPairs,
      assistedPairs,
      helpRevealUses,
      extraOpenPurchases,
      extraOpensAdded: extraOpenPurchases * EXTRA_OPENS,
      initialXp,
      finalXp: currentXp,
      xpSpent,
      durationSec: elapsedSeconds,
      scorePercent: score
    };

    showResult(won, legacyResult);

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
        score,
        durationSec: elapsedSeconds,
        stats: {
          accuracy: getAccuracyPercent(),
          movesUsed: totalMoves,
          maxCombo,
          matchedPairs,
          totalPairs: TOTAL_PAIRS,
          remainingOpens,
          wrongPairs,
          assistedPairs,
          xpSpent
        },
        nextSavedState: {
          level: currentLevel > 0 ? currentLevel : getExternalRawLevel(getBridgeState()),
          matchedPairs,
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
            movesUsed: totalMoves,
            maxCombo,
            matchedPairs,
            xpSpent
          },
          nextSavedState: {
            level: currentLevel,
            matchedPairs,
            lastWon: Boolean(won),
            bestScore: score
          }
        });
      }
    } catch (error) {
      console.error("Lỗi gửi kết quả qua PyQuestBridge:", error);
    }
  }

  function showResult(won, result) {
    resultModal.classList.remove("hidden");

    if (won) {
      resultIcon.textContent = "🏆";
      resultTitle.textContent = "Xuất sắc!";
      resultMessage.textContent = "Bạn đã tìm đủ 18 cặp hình và hoàn thành trò chơi!";
      playSound("win");
      if (window.PyQuestFX && typeof window.PyQuestFX.launchConfetti === "function") window.PyQuestFX.launchConfetti();
    } else {
      resultIcon.textContent = "💪";
      resultTitle.textContent = "Kết thúc lượt chơi";
      resultMessage.textContent = remainingSeconds <= 0 ? "Đã hết thời gian tối đa 2 phút mà chưa tìm đủ 18 cặp hình. Bạn đã thua!" : "Bạn chưa tìm đủ các cặp hình. Hãy cố gắng hơn ở lần tiếp theo!";
      playSound("gameover");
    }

    finalPairsElement.textContent = `${result.matchedPairs}/${TOTAL_PAIRS}`;
    finalOpensElement.textContent = result.totalManualOpens;
    finalTimeElement.textContent = formatTime(result.durationSec);
    finalXpSpentElement.textContent = result.xpSpent;
    finalXpTextElement.textContent = `XP ban đầu: ${result.initialXp} | XP còn lại: ${result.finalXp}`;
  }

  function resetGameData() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (turnTimeout) {
      clearTimeout(turnTimeout);
      turnTimeout = null;
    }

    cards = [];
    firstCard = null;
    secondCard = null;

    matchedPairs = 0;
    remainingOpens = INITIAL_OPENS;
    totalManualOpens = 0;
    totalMoves = 0;
    wrongPairs = 0;
    assistedPairs = 0;
    extraOpenPurchases = 0;
    helpRevealUses = 0;
    currentStreak = 0;
    maxCombo = 0;
    xpSpent = 0;

    gameStarted = false;
    gameFinished = false;
    gameOverSent = false;
    lockBoard = false;

    inputEventsCount = 0;
    focusLostCount = 0;

    startedAt = 0;
    elapsedSeconds = 0;
    remainingSeconds = MAX_GAME_SECONDS;

    timerElement.textContent = formatTime(MAX_GAME_SECONDS);
    const statBox = remainingOpensElement && remainingOpensElement.closest ? remainingOpensElement.closest(".stat-item") : null;
    if (statBox && statBox.classList) statBox.classList.remove("opens-danger", "opens-critical");
    const boardColumn = boardElement && boardElement.closest ? boardElement.closest(".board-column") : null;
    if (boardColumn && boardColumn.classList) boardColumn.classList.remove("board-tension", "board-critical");
    const tensionBanner = $("tensionBanner");
    if (tensionBanner) tensionBanner.classList.add("hidden");
    lastAlertedOpens = null;
    resultModal.classList.add("hidden");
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

    if (typeof state.soundEnabled === "boolean") {
      applySoundSetting(state.soundEnabled);
    }
    if (state.theme) {
      applyThemeSetting(state.theme);
    }

    syncHudOffset();

    const cfgModel = state?.gameConfig?.model || state?.model;
    if (cfgModel && IMAGE_MODELS[cfgModel]) {
      currentModelKey = cfgModel;
      if (modelSelectElement) modelSelectElement.value = currentModelKey;
    } else if (modelSelectElement && IMAGE_MODELS[modelSelectElement.value]) {
      currentModelKey = modelSelectElement.value;
    }
    currentLevel = getLevelFromState(state);
    currentLevelConfig = currentLevel >= 1 ? LEVELS[currentLevel - 1] : LEVELS[0];
    updateLevelDisplay();

    initialXp = getXpFromState(state);
    currentXp = initialXp;

    const restored = restoreDeckFromSavedState(state.savedState);
    if (!restored) {
      cards = createDeck();
      renderBoard();
    }

    updateStats();
    setMessage("Sẵn sàng! Hãy lật hai thẻ để tìm cặp hình giống nhau.");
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

    const latestState = {
      ...getBridgeState(),
      ...(payload && typeof payload === "object" ? payload : {})
    };
    if (!bridgeInitialized || !Array.isArray(cards) || cards.length !== TOTAL_CARDS) {
      initializeGame(latestState);
      bridgeInitialized = true;
    } else {
      const nextXp = getXpFromState(latestState);
      if (nextXp > 0 && currentXp === 0) {
        initialXp = nextXp;
        currentXp = nextXp;
      }
    }

    startGame();
    updateStats();
  }

  function handleRestart(state) {
    const latestState = state || getBridgeState();
    initializeGame(latestState);
    startGame();
  }

  function handlePowerup(itemOrData, maybeCost) {
    const isObj = itemOrData && typeof itemOrData === "object";
    const sessionId = isObj ? itemOrData.sessionId : "";
    if (!isSessionMatched(sessionId)) return;

    const item = String((isObj ? itemOrData.item : itemOrData) || "").toLowerCase();
    const cost = isObj ? Number(itemOrData.cost || 0) : Number(maybeCost || 0);

    if (item === "reveal_pair" || item === "hint" || item === "pair") {
      revealOnePair({ freeFromExternal: true });
    } else if (item === "add_opens" || item === "opens" || item === "extra_opens" || item === "time") {
      addMoreOpens({ freeFromExternal: true, amount: EXTRA_OPENS });
    }

    console.log("G001 received external power-up:", { item, cost });
  }

  function handleSettingsChange(settings) {
    if (!settings) return;
    if (typeof settings.soundEnabled === "boolean") {
      applySoundSetting(settings.soundEnabled);
    }
    if (settings.theme) {
      applyThemeSetting(settings.theme);
    }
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

  window.addEventListener("blur", () => {
    if (gameStarted && !gameFinished) focusLostCount++;
  });

  function updateSoundButton() {
    soundButton.textContent = soundEnabled ? "🔊" : "🔇";
    soundButton.setAttribute("aria-label", soundEnabled ? "Tắt âm thanh" : "Bật âm thanh");
  }

  soundButton.addEventListener("click", () => {
    inputEventsCount++;
    applySoundSetting(!soundEnabled);
  });

  revealPairButton.addEventListener("click", () => {
    inputEventsCount++;
    revealOnePair({ freeFromExternal: false });
  });

  addOpensButton.addEventListener("click", () => {
    inputEventsCount++;
    addMoreOpens({ freeFromExternal: false, amount: EXTRA_OPENS });
  });

  if (modelSelectElement) {
    modelSelectElement.addEventListener("change", (e) => {
      const nextModel = String(e.target.value || "animals");
      if (!IMAGE_MODELS[nextModel]) return;
      currentModelKey = nextModel;
      inputEventsCount++;
      initializeGame({
        ...getBridgeState(),
        projectId: contractContext.projectId,
        level: currentLevel,
        currentXp: currentXp,
        gameConfig: { ...(contractContext.gameConfig || {}), model: currentModelKey }
      });
      startGame();
      setMessage(`Đã chuyển sang ${IMAGE_MODELS[currentModelKey].label}. Thời gian tối đa: 2 phút!`);
    });
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      inputEventsCount++;
      const nextTheme = currentThemeMode === "dark" ? "light" : "dark";
      applyThemeSetting(nextTheme);
      setMessage(nextTheme === "light" ? "Đã chuyển sang chế độ Sáng." : "Đã chuyển sang chế độ Tối.");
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

  function startStandalone() {
    initializeGame({
      projectId: "standalone",
      currentXp: 100
    });
    startGame();
  }

  function bootGame() {
    updateSoundButton();
    updateThemeButton();
    sendGameReady();

    const connected = connectBridge();
    if (!connected) {
      startStandalone();
      return;
    }

    const state = getBridgeState();
    if (!bridgeInitialized || !Array.isArray(cards) || cards.length !== TOTAL_CARDS) {
      initializeGame(state);
      bridgeInitialized = true;
    }

    syncHudOffset();

    if (state.projectId === "standalone" || window.parent === window || getXpFromState(state) >= HELP_COST) {
      startGame();
      updateStats();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootGame);
  } else {
    bootGame();
  }
})();
