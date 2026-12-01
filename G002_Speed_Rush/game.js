/* =====================================================
   G002 - MATH & LOGIC SPEED RUSH
   Version: 1.0.0
   Protocol: PyQuest Universal Game Contract v2.0 + Shared HUD
   ===================================================== */

(() => {
  "use strict";

  const BRIDGE_VERSION = "2.0";
  const HELP_COST = 10;
  const EXTRA_SECONDS = 12;

  const LEVEL_CONFIGS = {
    1: { timeLimitSec: 60, targetCorrect: 8, maxNum: 12, ops: ["+", "-"] },
    2: { timeLimitSec: 60, targetCorrect: 10, maxNum: 20, ops: ["+", "-", "*"] },
    3: { timeLimitSec: 55, targetCorrect: 12, maxNum: 30, ops: ["+", "-", "*"] },
    4: { timeLimitSec: 50, targetCorrect: 14, maxNum: 45, ops: ["+", "-", "*"] },
    5: { timeLimitSec: 45, targetCorrect: 16, maxNum: 60, ops: ["+", "-", "*"] }
  };

  const $ = (id) => document.getElementById(id);

  const timeLeftEl = $("timeLeft");
  const correctGoalEl = $("correctGoal");
  const scoreValueEl = $("scoreValue");
  const progressTextEl = $("progressText");
  const progressBarEl = $("progressBar");
  const xpValueEl = $("xpValue");
  const messageEl = $("message");

  const questionBadgeEl = $("questionBadge");
  const comboBadgeEl = $("comboBadge");
  const promptTextEl = $("promptText");
  const hintTextEl = $("hintText");
  const choicesGridEl = $("choicesGrid");

  const eliminateBtn = $("eliminateBtn");
  const extraTimeBtn = $("extraTimeBtn");
  const soundBtn = $("soundBtn");

  const resultModal = $("resultModal");
  const resultIcon = $("resultIcon");
  const resultTitle = $("resultTitle");
  const resultMessage = $("resultMessage");
  const finalCorrectEl = $("finalCorrect");
  const finalScoreEl = $("finalScore");
  const finalDurationEl = $("finalDuration");
  const finalXpSpentEl = $("finalXpSpent");
  const finalXpTextEl = $("finalXpText");

  let ctx = {
    projectId: "standalone",
    currencyLabel: "XP",
    theme: "cyber_arena",
    studentId: "",
    sessionId: "",
    gameConfig: {}
  };

  let level = 1;
  let cfg = LEVEL_CONFIGS[1];
  let timeLeft = 60;
  let elapsedSec = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let totalAnswered = 0;
  let streak = 0;
  let maxCombo = 0;
  let score = 0;

  let initialXp = 0;
  let currentXp = 0;
  let xpSpent = 0;

  let currentQuestion = null;
  let externalQuestions = [];
  let questionIndex = 0;

  let gameStarted = false;
  let gameFinished = false;
  let gameOverSent = false;
  let locked = false;
  let soundEnabled = true;

  let timerId = null;
  let nextTimeoutId = null;
  let inputEvents = 0;
  let focusLostCount = 0;
  let bridgeInitialized = false;

  function syncHudOffset() {
    const hud = document.getElementById("pq-shared-hud");
    const hideHud = Boolean(ctx.gameConfig && ctx.gameConfig.hideHud);
    document.body.classList.toggle("has-shared-hud", Boolean(hud && !hideHud));
  }

  function postToParent(payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, "*");
      }
    } catch (e) {
      console.warn("postMessage lỗi:", e);
    }
  }

  function sendGameReady() {
    postToParent({ type: "GAME_READY", bridgeVersion: BRIDGE_VERSION });
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function playSound(name) {
    if (!soundEnabled) return;
    try {
      if (window.SoundManager && typeof window.SoundManager.play === "function") {
        window.SoundManager.play(name);
      } else if (typeof window.playSound === "function") {
        window.playSound(name);
      }
    } catch (e) {
      console.warn("Lỗi âm thanh:", e);
    }
  }

  function applySound(enabled) {
    soundEnabled = Boolean(enabled);
    if (window.PyQuestBridge && window.PyQuestBridge.state) {
      window.PyQuestBridge.state.soundEnabled = soundEnabled;
      if (typeof window.PyQuestBridge._renderTopStatusBar === "function") {
        window.PyQuestBridge._renderTopStatusBar();
      }
    }
    try {
      if (window.SoundManager) {
        if (soundEnabled && typeof window.SoundManager.enable === "function") window.SoundManager.enable();
        else if (!soundEnabled && typeof window.SoundManager.disable === "function") window.SoundManager.disable();
      }
    } catch (e) {
      console.warn("Lỗi đổi âm thanh:", e);
    }
    syncHudOffset();
    updateSoundBtn();
  }

  function applyTheme(theme) {
    if (!theme || typeof theme !== "string") return;
    ctx.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-pq-theme", theme);
    document.body.setAttribute("data-theme", theme);
  }

  function updateSoundBtn() {
    soundBtn.textContent = soundEnabled ? "🔊" : "🔇";
    soundBtn.setAttribute("aria-label", soundEnabled ? "Tắt âm thanh" : "Bật âm thanh");
  }

  function setMessage(text, type = "") {
    messageEl.textContent = text;
    messageEl.className = "message";
    if (type) messageEl.classList.add(type);
  }

  function buildMathQuestion() {
    const op = cfg.ops[randInt(0, cfg.ops.length - 1)];
    let a = 0;
    let b = 0;
    let ans = 0;
    let expr = "";
    let hint = "";

    if (op === "+") {
      a = randInt(2, cfg.maxNum);
      b = randInt(2, cfg.maxNum);
      ans = a + b;
      expr = `${a} + ${b} = ?`;
      hint = `Gợi ý: tách ${b} để cộng tròn chục hoặc cộng từng phần.`;
    } else if (op === "-") {
      a = randInt(5, cfg.maxNum);
      b = randInt(1, a);
      ans = a - b;
      expr = `${a} − ${b} = ?`;
      hint = `Gợi ý: kiểm tra ngược lại bằng ${ans} + ${b}.`;
    } else {
      const mulMax = Math.min(12, Math.max(5, Math.floor(cfg.maxNum / 3)));
      a = randInt(2, mulMax);
      b = randInt(2, mulMax);
      ans = a * b;
      expr = `${a} × ${b} = ?`;
      hint = `Gợi ý: ${a} × ${b} là tổng của ${a} số ${b} cộng lại.`;
    }

    const optionSet = new Set([ans]);
    while (optionSet.size < 4) {
      const delta = randInt(-6, 6);
      const candidate = ans + (delta === 0 ? 3 : delta);
      if (candidate >= 0) optionSet.add(candidate);
    }

    return {
      prompt: expr,
      hint,
      options: shuffle([...optionSet]),
      answer: ans
    };
  }

  function getNextQuestion() {
    if (Array.isArray(externalQuestions) && externalQuestions.length > 0) {
      const raw = externalQuestions[questionIndex % externalQuestions.length];
      questionIndex++;
      if (raw && raw.prompt && Array.isArray(raw.options) && raw.answer !== undefined) {
        return {
          prompt: String(raw.prompt),
          hint: String(raw.hint || "Hãy suy luận kỹ từng lựa chọn."),
          options: shuffle(raw.options),
          answer: raw.answer
        };
      }
    }
    return buildMathQuestion();
  }

  function renderQuestion() {
    locked = false;
    currentQuestion = getNextQuestion();

    questionBadgeEl.textContent = `Cấp độ ${level}`;
    comboBadgeEl.textContent = `Chuỗi: ${streak}`;
    promptTextEl.textContent = currentQuestion.prompt;
    hintTextEl.textContent = currentQuestion.hint;
    hintTextEl.classList.add("hidden");

    choicesGridEl.innerHTML = "";
    currentQuestion.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.dataset.index = String(idx);
      btn.textContent = String(opt);
      btn.addEventListener("click", () => {
        inputEvents++;
        handleSelectOption(opt, btn);
      });
      choicesGridEl.appendChild(btn);
    });

    updateHelpButtons();
  }

  function updateUI() {
    timeLeftEl.textContent = `${timeLeft}s`;
    correctGoalEl.textContent = `${correctCount}/${cfg.targetCorrect}`;
    scoreValueEl.textContent = String(score);
    xpValueEl.textContent = String(currentXp);

    const pct = Math.min(100, Math.round((correctCount / Math.max(1, cfg.targetCorrect)) * 100));
    progressTextEl.textContent = `${pct}%`;
    progressBarEl.style.width = `${pct}%`;

    updateHelpButtons();
  }

  function updateHelpButtons() {
    const canAfford = gameStarted && !gameFinished && !locked && currentXp >= HELP_COST;
    const activeWrongOptions = currentQuestion
      ? [...choicesGridEl.querySelectorAll(".choice-btn:not(.eliminated)")].filter(
          (b) => String(b.textContent) !== String(currentQuestion.answer)
        )
      : [];

    eliminateBtn.disabled = !canAfford || activeWrongOptions.length < 2;
    extraTimeBtn.disabled = !canAfford;
  }

  function handleSelectOption(selectedOption, btnEl) {
    if (!gameStarted || gameFinished || locked || !currentQuestion) return;
    locked = true;
    totalAnswered++;

    const isCorrect = String(selectedOption) === String(currentQuestion.answer);
    const allChoiceBtns = [...choicesGridEl.querySelectorAll(".choice-btn")];
    allChoiceBtns.forEach((b) => (b.disabled = true));

    if (isCorrect) {
      btnEl.classList.add("correct");
      correctCount++;
      streak++;
      if (streak > maxCombo) maxCombo = streak;
      score += 10 + Math.min(10, (streak - 1) * 2);
      playSound("correct");
      if (window.PyQuestFX) { window.PyQuestFX.popElement(btnEl); const r = btnEl.getBoundingClientRect(); window.PyQuestFX.spawnFloatingText(`⚡ +${10 + Math.min(10, (streak - 1) * 2)} điểm`, r.left + r.width / 2, r.top, "info"); }
      setMessage("Chính xác! Tiếp tục giữ nhịp độ nhé.", "success");
    } else {
      btnEl.classList.add("wrong");
      wrongCount++;
      streak = 0;
      playSound("wrong");
      if (window.PyQuestFX) { window.PyQuestFX.shakeElement(btnEl); const r = btnEl.getBoundingClientRect(); window.PyQuestFX.spawnFloatingText("✖ Sai rồi", r.left + r.width / 2, r.top, "warn"); }
      hintTextEl.classList.remove("hidden");
      setMessage(`Chưa đúng! Đáp án đúng là ${currentQuestion.answer}.`, "warning");
    }

    updateUI();
    reportProgress();
    reportCheckpoint();

    if (correctCount >= cfg.targetCorrect) {
      nextTimeoutId = setTimeout(() => finishGame(true), 450);
      return;
    }

    nextTimeoutId = setTimeout(() => {
      if (!gameFinished) renderQuestion();
    }, 650);
  }

  function useEliminateHelp({ free = false } = {}) {
    if (!gameStarted || gameFinished || locked || !currentQuestion) return false;
    if (!free && currentXp < HELP_COST) {
      setMessage("Không đủ 10 XP để dùng trợ giúp.", "warning");
      return false;
    }

    const wrongBtns = [...choicesGridEl.querySelectorAll(".choice-btn:not(.eliminated)")].filter(
      (b) => String(b.textContent) !== String(currentQuestion.answer)
    );
    if (wrongBtns.length < 2) return false;

    if (!free) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
    }

    shuffle(wrongBtns)
      .slice(0, 2)
      .forEach((b) => b.classList.add("eliminated"));

    hintTextEl.classList.remove("hidden");
    playSound("collect");
      if (window.PyQuestFX) { window.PyQuestFX.spawnFloatingText("✨ Trợ giúp kích hoạt!", window.innerWidth * 0.78, window.innerHeight * 0.55, "info"); }
    setMessage(free ? "Trang bị đã loại 2 đáp án sai!" : "Đã loại 2 đáp án sai (-10 XP).", "success");
    updateUI();
    return true;
  }

  function useExtraTimeHelp({ free = false, sec = EXTRA_SECONDS } = {}) {
    if (!gameStarted || gameFinished || locked) return false;
    if (!free && currentXp < HELP_COST) {
      setMessage("Không đủ 10 XP để thêm thời gian.", "warning");
      return false;
    }

    if (!free) {
      currentXp -= HELP_COST;
      xpSpent += HELP_COST;
    }

    const addSec = Math.max(1, Number(sec) || EXTRA_SECONDS);
    timeLeft += addSec;
    playSound("collect");
      if (window.PyQuestFX) { window.PyQuestFX.spawnFloatingText("✨ Trợ giúp kích hoạt!", window.innerWidth * 0.78, window.innerHeight * 0.55, "info"); }
    setMessage(free ? `Trang bị đã cộng +${addSec}s!` : `Đã thêm +${addSec}s (-10 XP).`, "success");
    updateUI();
    return true;
  }

  function startTimer() {
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => {
      if (!gameStarted || gameFinished) return;
      elapsedSec++;
      timeLeft = Math.max(0, timeLeft - 1);
      updateUI();

      if (timeLeft <= 0) {
        finishGame(correctCount >= cfg.targetCorrect);
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startGame() {
    if (gameStarted || gameFinished) return;
    gameStarted = true;
    startTimer();
    renderQuestion();
    updateUI();
    playSound("start");
  }

  function getProgressPercent() {
    return Math.min(100, Math.round((correctCount / Math.max(1, cfg.targetCorrect)) * 100));
  }

  function reportProgress() {
    postToParent({
      type: "GAME_PROGRESS",
      projectId: ctx.projectId,
      studentId: ctx.studentId,
      sessionId: ctx.sessionId,
      progress: getProgressPercent(),
      score: score
    });

    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.reportProgress === "function") {
        window.PyQuestBridge.reportProgress(getProgressPercent());
      }
    } catch (e) {}
  }

  function reportCheckpoint() {
    const snap = {
      level,
      correctCount,
      wrongCount,
      totalAnswered,
      streak,
      maxCombo,
      score,
      timeLeft,
      elapsedSec,
      xpSpent
    };
    postToParent({
      type: "GAME_CHECKPOINT",
      projectId: ctx.projectId,
      studentId: ctx.studentId,
      sessionId: ctx.sessionId,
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
    locked = true;

    if (nextTimeoutId) {
      clearTimeout(nextTimeoutId);
      nextTimeoutId = null;
    }
    stopTimer();

    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
    const normalizedScore = Math.min(100, Math.max(0, won ? Math.max(60, Math.min(100, score)) : getProgressPercent()));

    resultModal.classList.remove("hidden");
    if (won) {
      resultIcon.textContent = "🏆";
      resultTitle.textContent = "Hoàn thành xuất sắc!";
      resultMessage.textContent = `Bạn đã đạt mục tiêu ${correctCount}/${cfg.targetCorrect} câu đúng!`;
      playSound("win");
      if (window.PyQuestFX && typeof window.PyQuestFX.launchConfetti === "function") window.PyQuestFX.launchConfetti();
    } else {
      resultIcon.textContent = "⏱️";
      resultTitle.textContent = "Hết giờ!";
      resultMessage.textContent = `Bạn đạt ${correctCount}/${cfg.targetCorrect} câu đúng. Thử lại nhé!`;
      playSound("gameover");
    }

    finalCorrectEl.textContent = `${correctCount}/${cfg.targetCorrect}`;
    finalScoreEl.textContent = String(normalizedScore);
    finalDurationEl.textContent = formatTime(elapsedSec);
    finalXpSpentEl.textContent = String(xpSpent);
    finalXpTextEl.textContent = `XP ban đầu: ${initialXp} | XP còn lại: ${currentXp}`;

    if (!gameOverSent) {
      gameOverSent = true;
      postToParent({
        type: "GAME_OVER",
        projectId: ctx.projectId,
        studentId: ctx.studentId,
        sessionId: ctx.sessionId,
        won: Boolean(won),
        score: normalizedScore,
        durationSec: Math.max(1, elapsedSec),
        stats: {
          accuracy,
          movesUsed: totalAnswered,
          maxCombo,
          correctCount,
          wrongCount,
          targetCorrect: cfg.targetCorrect,
          xpSpent
        },
        nextSavedState: {
          level,
          lastWon: Boolean(won),
          bestScore: normalizedScore
        },
        antiCheat: {
          inputEvents: inputEvents,
          focusLostCount: focusLostCount
        }
      });
    }

    try {
      if (window.PyQuestBridge && typeof window.PyQuestBridge.finishGame === "function") {
        window.PyQuestBridge.finishGame(won, normalizedScore, {
          stats: {
            accuracy,
            movesUsed: totalAnswered,
            maxCombo,
            correctCount,
            wrongCount,
            xpSpent
          },
          nextSavedState: {
            level,
            lastWon: Boolean(won),
            bestScore: normalizedScore
          }
        });
      }
    } catch (e) {
      console.error("Lỗi gửi GAME_OVER:", e);
    }
  }

  function resetState() {
    if (timerId) clearInterval(timerId);
    if (nextTimeoutId) clearTimeout(nextTimeoutId);
    timerId = null;
    nextTimeoutId = null;

    elapsedSec = 0;
    correctCount = 0;
    wrongCount = 0;
    totalAnswered = 0;
    streak = 0;
    maxCombo = 0;
    score = 0;
    xpSpent = 0;
    questionIndex = 0;

    gameStarted = false;
    gameFinished = false;
    gameOverSent = false;
    locked = false;
    inputEvents = 0;
    focusLostCount = 0;

    resultModal.classList.add("hidden");
  }

  function initializeGame(state = {}) {
    resetState();

    ctx = {
      projectId: state.projectId || ctx.projectId || "standalone",
      currencyLabel: state.currencyLabel || "XP",
      theme: state.theme || "cyber_arena",
      studentId: state.studentId || "",
      sessionId: state.sessionId || "",
      gameConfig: state.gameConfig && typeof state.gameConfig === "object" ? state.gameConfig : {}
    };

    if (typeof state.soundEnabled === "boolean") applySound(state.soundEnabled);
    if (state.theme) applyTheme(state.theme);
    syncHudOffset();

    const parsedLvl = Number(state.level ?? state.gameConfig?.level ?? 1);
    level = Number.isFinite(parsedLvl) ? Math.min(5, Math.max(1, Math.floor(parsedLvl))) : 1;
    cfg = {
      ...LEVEL_CONFIGS[level],
      ...(ctx.gameConfig || {})
    };

    timeLeft = Number(cfg.timeLimitSec) || LEVEL_CONFIGS[level].timeLimitSec;
    const xpVal = Number(state.currentXp ?? 0);
    initialXp = Number.isFinite(xpVal) ? Math.max(0, Math.floor(xpVal)) : 0;
    currentXp = initialXp;
    externalQuestions = Array.isArray(state.questions) ? state.questions : [];

    updateUI();
    setMessage("Sẵn sàng! Chọn đáp án đúng nhanh nhất có thể.");
  }

  function handlePowerup(itemOrObj, cost) {
    const rawItem = itemOrObj && typeof itemOrObj === "object" ? itemOrObj.item : itemOrObj;
    const item = String(rawItem || "").toLowerCase();
    if (item === "eliminate" || item === "hint" || item === "shield") {
      useEliminateHelp({ free: true });
    } else if (item === "time" || item === "extra_time") {
      useExtraTimeHelp({ free: true, sec: EXTRA_SECONDS });
    }
    console.log("G002 powerup:", item, cost);
  }

  window.addEventListener("message", (event) => {
    const data = event?.data;
    if (!data || typeof data !== "object" || typeof data.type !== "string") return;

    if (data.type === "GAME_INIT") {
      bridgeInitialized = true;
      initializeGame(data);
    } else if (data.type === "GAME_START") {
      if (!bridgeInitialized) {
        initializeGame(window.PyQuestBridge?.state || {});
        bridgeInitialized = true;
      }
      startGame();
    } else if (data.type === "GAME_POWERUP") {
      handlePowerup(data);
    } else if (data.type === "GAME_SYNC_SETTINGS") {
      if (typeof data.soundEnabled === "boolean") applySound(data.soundEnabled);
      if (data.theme) applyTheme(data.theme);
      syncHudOffset();
    } else if (data.type === "GAME_RESTART") {
      initializeGame(data);
      startGame();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (!gameStarted || gameFinished || locked) return;
    if (["1", "2", "3", "4"].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const btn = choicesGridEl.querySelector(`.choice-btn[data-index="${idx}"]`);
      if (btn && !btn.classList.contains("eliminated")) {
        inputEvents++;
        btn.click();
      }
    }
  });

  window.addEventListener("blur", () => {
    if (gameStarted && !gameFinished) focusLostCount++;
  });

  soundBtn.addEventListener("click", () => {
    inputEvents++;
    applySound(!soundEnabled);
  });

  eliminateBtn.addEventListener("click", () => {
    inputEvents++;
    useEliminateHelp({ free: false });
  });

  extraTimeBtn.addEventListener("click", () => {
    inputEvents++;
    useExtraTimeHelp({ free: false, sec: EXTRA_SECONDS });
  });

  function boot() {
    updateSoundBtn();
    sendGameReady();

    if (window.PyQuestBridge && typeof window.PyQuestBridge.setup === "function") {
      window.PyQuestBridge.setup({
        onInit: (s) => {
          bridgeInitialized = true;
          initializeGame(s);
        },
        onStart: (s) => {
          if (!bridgeInitialized) {
            initializeGame(s);
            bridgeInitialized = true;
          }
          startGame();
        },
        onPowerup: (item, c) => handlePowerup(item, c),
        onRestart: (s) => {
          initializeGame(s);
          startGame();
        },
        onSettingsChange: (s) => {
          if (typeof s.soundEnabled === "boolean") applySound(s.soundEnabled);
          if (s.theme) applyTheme(s.theme);
          syncHudOffset();
        }
      });

      const st = window.PyQuestBridge.state || {};
      if (!bridgeInitialized) {
        initializeGame(st);
        bridgeInitialized = true;
      }
      syncHudOffset();
      if (st.projectId === "standalone") {
        startGame();
      }
    } else {
      initializeGame({ projectId: "standalone", level: 1, currentXp: 100 });
      startGame();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
