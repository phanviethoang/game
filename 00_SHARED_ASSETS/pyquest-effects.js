/* ============================================================================
   UNIVERSAL GAME FX MODULE v1.2 (00_SHARED_ASSETS/pyquest-effects.js)
   Hiệu ứng hình ảnh (Twemoji PNG 72x72 online + fallback emoji, confetti, badge bay lên)
   ============================================================================ */
(function (global) {
  "use strict";

  const TWEMOJI_BASE = "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/";

  function emojiToCodepoints(emoji) {
    const codepoints = [];
    let i = 0;
    while (i < emoji.length) {
      const cp = emoji.codePointAt(i);
      if (!cp) break;
      if (cp !== 0xfe0f) {
        codepoints.push(cp.toString(16));
      }
      i += cp > 0xffff ? 2 : 1;
    }
    return codepoints.join("-");
  }

  function renderTwemojiImg(emoji, className = "pq-twemoji") {
    const wrapper = document.createElement("span");
    wrapper.className = "pq-symbol-wrap";
    wrapper.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;";

    const fallbackSpan = document.createElement("span");
    fallbackSpan.className = "pq-emoji-fallback";
    fallbackSpan.textContent = emoji;
    wrapper.appendChild(fallbackSpan);

    const code = emojiToCodepoints(emoji);
    if (!code) return wrapper;

    const img = new Image();
    img.alt = emoji;
    img.className = className;
    img.decoding = "async";
    img.onload = function () {
      if (img.naturalWidth > 0 && wrapper.isConnected) {
        wrapper.innerHTML = "";
        wrapper.appendChild(img);
      }
    };
    img.onerror = function () {
      // Giữ nguyên fallbackSpan nếu CDN bị chặn hoặc offline
    };
    img.src = `${TWEMOJI_BASE}${code}.png`;

    return wrapper;
  }

  function spawnFloatingText(text, x, y, variant = "info") {
    if (!document.body) return;
    const badge = document.createElement("div");
    badge.className = "pq-float-badge" + (variant === "warn" ? " pq-float-badge--warn" : "");
    badge.textContent = text;
    badge.style.left = `${Math.max(56, Math.min(window.innerWidth - 56, x || window.innerWidth / 2))}px`;
    badge.style.top = `${Math.max(48, Math.min(window.innerHeight - 48, y || window.innerHeight / 2))}px`;
    document.body.appendChild(badge);
    setTimeout(() => {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, 900);
  }

  function shakeElement(el) {
    if (!el) return;
    el.classList.remove("pq-fx-shake");
    void el.offsetWidth;
    el.classList.add("pq-fx-shake");
    setTimeout(() => el.classList.remove("pq-fx-shake"), 360);
  }

  function popElement(el) {
    if (!el) return;
    el.classList.remove("pq-fx-pop");
    void el.offsetWidth;
    el.classList.add("pq-fx-pop");
    setTimeout(() => el.classList.remove("pq-fx-pop"), 450);
  }

  function launchConfetti() {
    if (typeof global.confetti === "function") {
      try {
        global.confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.65 },
          zIndex: 10010
        });
        return;
      } catch (e) {}
    }

    const canvas = document.createElement("canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:10010;";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    const colors = ["#38bdf8", "#4ade80", "#facc15", "#fb923c", "#c084fc"];
    const particles = Array.from({ length: 55 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 9,
      vy: -4 - Math.random() * 7,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25
    }));

    let frame = 0;
    function step() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      if (frame < 75) {
        requestAnimationFrame(step);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(step);
  }

  global.PyQuestFX = {
    renderTwemojiImg,
    spawnFloatingText,
    shakeElement,
    popElement,
    launchConfetti
  };
})(window);
