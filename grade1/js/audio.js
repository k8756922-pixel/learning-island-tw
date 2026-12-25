/* 森林小火車 — 語音朗讀與輕快木琴音效（純瀏覽器內建 API） */
(function () {
  'use strict';

  let ctx = null;
  let muted = false;
  let autoSpeak = false;

  function getCtx() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, start, dur, type, vol) {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, c.currentTime + start);
    gain.gain.setValueAtTime(0.0001, c.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(vol || 0.14, c.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + dur + 0.02);
  }

  const AudioFX = {
    isMuted() { return muted; },
    setMuted(v) { muted = !!v; if (muted) this.stopSpeak(); },
    isAutoSpeak() { return autoSpeak; },
    setAutoSpeak(v) { autoSpeak = !!v; },

    // 答對：溫暖上行木琴音
    playCorrect() {
      tone(523.25, 0, 0.16, 'triangle', 0.15);
      tone(659.25, 0.11, 0.18, 'triangle', 0.15);
      tone(783.99, 0.22, 0.28, 'triangle', 0.16);
    },
    // 答錯：溫柔提醒音
    playWrong() {
      tone(330, 0, 0.16, 'sine', 0.11);
      tone(277, 0.14, 0.24, 'sine', 0.11);
    },
    // 小潛水艇出發：海底泡泡聲納音
    playWhistle() {
      tone(440, 0, 0.12, 'sine', 0.1);
      tone(660, 0.08, 0.14, 'sine', 0.12);
      tone(880, 0.16, 0.2, 'sine', 0.1);
    },
    // 通關慶祝
    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, i * 0.11, 0.28, 'triangle', 0.14));
    },
    // 語音朗讀（zh-TW）
    speak(text) {
      if (muted || !('speechSynthesis' in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        const clean = String(text).replace(/[🔊⭐☆🎉🌈🚂📖🔢🏃🎵🌿🩺🎨🏮]/g, '');
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'zh-TW';
        u.rate = 0.92;
        u.pitch = 1.08;
        window.speechSynthesis.speak(u);
      } catch (e) { /* ignore */ }
    },
    stopSpeak() {
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (e) { /* ignore */ }
    }
  };

  window.G1Audio = AudioFX;
})();
