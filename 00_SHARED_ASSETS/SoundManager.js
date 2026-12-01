/* ==========================================
   SOUND MANAGER - VERSION 1.1
   Thư viện âm thanh online miễn phí dùng chung cho game HTML5
   ========================================== */

const SOUND_LIBRARY = {
    click: "https://sfxmint.com/dl/ready-click-04.mp3",
    flip: "https://sfxmint.com/dl/paper-fabric-card-flip-06.mp3",
    correct: "https://sfxmint.com/dl/ui-chime-93.mp3",
    shoot: "https://sfxmint.com/dl/magic-scifi-laser-62.mp3",
    hit: "https://sfxmint.com/dl/bullet-impact-08.mp3",
    explosion: "https://sfxmint.com/dl/retro-game-explosion-55.mp3",
    bossExplosion: "https://sfxmint.com/dl/impact-explosion-36.mp3",
    wrong: "https://sfxmint.com/dl/feedback-buzzer-19.mp3",
    win: "https://sfxmint.com/dl/game-show-win-08.mp3",
    start: "https://sfxmint.com/dl/ui-app-open-38.mp3",
    complete: "https://sfxmint.com/dl/feedback-level-up-71.mp3",
    collect: "https://sfxmint.com/dl/ui-chime-114.mp3",
    notification: "https://sfxmint.com/dl/ui-chime-82.mp3",
    gameover: "https://sfxmint.com/dl/retro-game-game-over-66.mp3"
};

const SoundManager = (() => {
    let enabled = true;
    let volume = 0.72;
    const audioCache = {};

    function getAudio(name) {
        const url = SOUND_LIBRARY[name];
        if (!url || typeof url !== "string") return null;

        if (!audioCache[name]) {
            const audio = new Audio(url);
            audio.preload = "auto";
            audioCache[name] = audio;
        }
        return audioCache[name];
    }

    function play(name, options = {}) {
        if (!enabled) return;
        const audio = getAudio(name);
        if (!audio) return;

        const playback = audio.cloneNode();
        playback.volume = Math.max(0, Math.min(1, options.volume ?? volume));
        playback.play().catch(error => {
            console.warn("Không phát được âm thanh:", name, error);
        });
    }

    function enable() { enabled = true; }
    function disable() { enabled = false; }
    function toggle() { enabled = !enabled; return enabled; }
    function isEnabled() { return enabled; }
    function setVolume(value) { volume = Math.max(0, Math.min(1, Number(value))); }
    function getVolume() { return volume; }

    function clearCache() {
        Object.values(audioCache).forEach(audio => {
            audio.pause();
            audio.removeAttribute("src");
            audio.load();
        });
        Object.keys(audioCache).forEach(key => delete audioCache[key]);
    }

    return {
        play,
        enable,
        disable,
        toggle,
        isEnabled,
        setVolume,
        getVolume,
        clearCache
    };
})();

function playSound(name, options) {
    SoundManager.play(name, options);
}
