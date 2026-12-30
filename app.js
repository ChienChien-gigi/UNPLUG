/* 失聯的彼岸 UNPLUG v3 — 情感升級版一鏡到底與 Web Audio API 即時音景引擎 */
(() => {
  const state = {
    started: false,
    simulatedOffline: false,
    enteredAt: null,
    audioCtx: null,
    masterGain: null,
    padGain: null,
    padFilter: null,
    rainAmbientGain: null,
    ambienceNodes: {},
    huntFound: new Set(),
    likeClicks: 0,
    likeIdleTimer: null,
    likeReflected: false,
    labelsReleased: new Set(),
    unsentHasTyped: false,
    unsentResolved: false,
    unsentIdleTimer: null,
    poemIndex: 0,
    poemAutoTimer: null,
    poemStarted: false,
    dawnTriggered: false,
    hasSignature: false,
    sigDataUrl: "",
    lastActivityAt: performance.now(),
    isStill: false,
    lastScrollY: window.scrollY,
    lastScrollTime: performance.now(),
    ripples: [],
  };

  const els = {
    body: document.body,
    gate: document.getElementById("gate"),
    gateStatus: document.getElementById("gateStatus"),
    revisitBanner: document.getElementById("revisitBanner"),
    desktopPreviewBtn: document.getElementById("desktopPreviewBtn"),
    posterStage: document.getElementById("posterStage"),
    signalLostFlash: document.getElementById("signalLostFlash"),
    onlineOverlay: document.getElementById("onlineOverlay"),
    exhibition: document.getElementById("exhibition"),
    hudSignal: document.getElementById("hudSignal"),
    hudTimer: document.getElementById("hudTimer"),
    speedNotice: document.getElementById("speedNotice"),
    fakeModal: document.getElementById("fakeModal"),
    breathZone: document.getElementById("breathZone"),
    breathRing: document.getElementById("breathRing"),
    breathProgress: document.getElementById("breathProgress"),
    breathText: document.getElementById("breathText"),
    huntNotice: document.getElementById("huntNotice"),
    huntCount: document.getElementById("huntCount"),
    likeBtn: document.getElementById("likeBtn"),
    likeCount: document.getElementById("likeCount"),
    likeWhisper: document.getElementById("likeWhisper"),
    likeCaption: document.getElementById("likeCaption"),
    likeReflection: document.getElementById("likeReflection"),
    labelsReleaseMsg: document.getElementById("labelsReleaseMsg"),
    unsentInput: document.getElementById("unsentInput"),
    unsentParticles: document.getElementById("unsentParticles"),
    unsentBreathDot: document.getElementById("unsentBreathDot"),
    unsentResponse: document.getElementById("unsentResponse"),
    toDawnBtn: document.getElementById("toDawnBtn"),
    timeGreeting: document.getElementById("timeGreeting"),
    poemFlow: document.getElementById("poemFlow"),
    poemLines: Array.from(document.querySelectorAll(".poem-line")),
    poemHint: document.getElementById("poemHint"),
    starForm: document.getElementById("starForm"),
    starInput: document.getElementById("starInput"),
    starField: document.getElementById("starField"),
    starMessage: document.getElementById("starMessage"),
    signatureCanvas: document.getElementById("signatureCanvas"),
    ticketSigOverlay: document.getElementById("ticketSigOverlay"),
    ticketMeta: document.getElementById("ticketMeta"),
    leaveBtn: document.getElementById("leaveBtn"),
    farewellScreen: document.getElementById("farewellScreen"),
    farewellSigTrace: document.getElementById("farewellSigTrace"),
    farewellPosterWrap: document.getElementById("farewellPosterWrap"),
    farewellWhisper: document.getElementById("farewellWhisper"),
    rippleCanvas: document.getElementById("rippleCanvas"),
    ambientLight: document.getElementById("ambientLight"),
  };

  /* ---------- Service Worker 離線快取註冊 ---------- */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  /* ---------- 二次來訪彩蛋 ---------- */
  try {
    const saved = localStorage.getItem("unplug_last_confession");
    if (saved) {
      els.revisitBanner.textContent = `歡迎回來。你上次說「${saved}」，希望你也喜歡自己。`;
      els.revisitBanner.hidden = false;
    }
  } catch (_) {}

  /* ---------- 初始化狀態文案 ---------- */
  setTimeout(() => {
    if (!state.started) {
      els.gateStatus.textContent = "訊號已連線。請開啟「飛航模式」，以切斷與完美世界的聯繫。";
    }
    if (!navigator.onLine) enterExhibition();
  }, 1100);

  /* ---------- Web Audio API：坂本龍一式音景引擎 ---------- */
  function initAudio() {
    if (state.audioCtx) {
      if (state.audioCtx.state === "suspended") state.audioCtx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    state.audioCtx = new AudioCtx();
    state.masterGain = state.audioCtx.createGain();
    state.masterGain.gain.value = 0.55;
    state.masterGain.connect(state.audioCtx.destination);

    // 持續低頻包裹式鋼琴弦樂墊音（隨卸下標籤而打開濾波器）
    state.padFilter = state.audioCtx.createBiquadFilter();
    state.padFilter.type = "lowpass";
    state.padFilter.frequency.value = 260;

    state.padGain = state.audioCtx.createGain();
    state.padGain.gain.value = 0.0;

    [130.81, 196.0, 246.94].forEach((freq) => {
      const osc = state.audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(state.padFilter);
      osc.start();
    });

    state.padFilter.connect(state.padGain);
    state.padGain.connect(state.masterGain);
    state.padGain.gain.setTargetAtTime(0.06, state.audioCtx.currentTime, 2.2);
  }

  function playPianoNote(freq = 261.63, duration = 4.6, volume = 0.14, detune = 0) {
    if (!state.audioCtx || !state.masterGain) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const oscHarm = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime(detune, now);
    oscHarm.type = "sine";
    oscHarm.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    oscHarm.connect(gain);
    gain.connect(state.masterGain);
    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + duration + 0.1);
    oscHarm.stop(now + duration + 0.1);
  }

  // 打字溫潤木頭輕響
  function playTypeSound() {
    if (!state.audioCtx || !state.masterGain) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340 + Math.random() * 90, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(state.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Backspace 消散氣音
  function playEraseBreath() {
    if (!state.audioCtx || !state.masterGain) return;
    const ctx = state.audioCtx;
    const len = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 620;
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(state.masterGain);
    src.start();
  }

  function playDawnChord() {
    const notes = [174.61, 220.0, 261.63, 329.63, 392.0];
    notes.forEach((n, i) => {
      setTimeout(() => playPianoNote(n, 8.2, 0.085), i * 320);
    });
    if (state.padFilter && state.padGain) {
      state.padFilter.frequency.setTargetAtTime(1400, state.audioCtx.currentTime, 3.0);
      state.padGain.gain.setTargetAtTime(0.095, state.audioCtx.currentTime, 2.5);
    }
    if (!state.rainAmbientGain) {
      state.rainAmbientGain = createFilteredNoise("rain");
    }
    state.rainAmbientGain.gain.setTargetAtTime(0.055, state.audioCtx.currentTime, 3.0);
  }

  function createFilteredNoise(type) {
    const ctx = state.audioCtx;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    if (type === "rain") {
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
    } else if (type === "train") {
      filter.type = "lowpass";
      filter.frequency.value = 180;
    } else {
      filter.type = "bandpass";
      filter.frequency.value = 480;
      filter.Q.value = 1.4;
    }

    const gain = ctx.createGain();
    gain.gain.value = 0.0;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(state.masterGain);
    noise.start();
    return gain;
  }

  document.querySelectorAll(".ambience-dot").forEach((btn) => {
    btn.addEventListener("click", () => {
      initAudio();
      const key = btn.dataset.sound;
      if (!state.ambienceNodes[key]) state.ambienceNodes[key] = createFilteredNoise(key);
      const isActive = btn.classList.toggle("is-active");
      const target = isActive ? (key === "train" ? 0.14 : 0.09) : 0.0;
      state.ambienceNodes[key].gain.setTargetAtTime(target, state.audioCtx.currentTime, 0.45);
    });
  });

  /* ---------- 手機陀螺儀授權（靜默綁定點擊）與滑鼠/陀螺儀統一視差 ---------- */
  function requestMotionPermission() {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then((res) => {
        if (res === "granted") window.addEventListener("deviceorientation", handleOrientation);
      }).catch(() => {});
    } else if (typeof DeviceOrientationEvent !== "undefined") {
      window.addEventListener("deviceorientation", handleOrientation);
    }
  }

  function applyTilt(rx, ry) {
    if (!state.started) {
      els.posterStage.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    }
    if (!els.farewellScreen.hidden) {
      els.farewellPosterWrap.style.transform = `perspective(960px) rotateX(${rx * 1.1}deg) rotateY(${ry * 1.2}deg)`;
    }
  }

  function handleOrientation(e) {
    if (e.beta == null || e.gamma == null) return;
    const rx = Math.max(-7, Math.min(7, (e.beta - 35) * -0.18));
    const ry = Math.max(-8, Math.min(8, e.gamma * 0.22));
    applyTilt(rx, ry);
    state.lastActivityAt = performance.now();
  }

  // 靜止 5 秒：鋼琴柔化、雨聲微浮
  setInterval(() => {
    if (!state.dawnTriggered || !state.audioCtx || !els.farewellScreen.hidden) return;
    const idleMs = performance.now() - state.lastActivityAt;
    if (idleMs > 5000 && !state.isStill) {
      state.isStill = true;
      if (state.padGain) state.padGain.gain.setTargetAtTime(0.055, state.audioCtx.currentTime, 2.0);
      if (state.rainAmbientGain) state.rainAmbientGain.gain.setTargetAtTime(0.095, state.audioCtx.currentTime, 2.0);
    } else if (idleMs <= 5000 && state.isStill) {
      state.isStill = false;
      if (state.padGain) state.padGain.gain.setTargetAtTime(0.095, state.audioCtx.currentTime, 1.5);
      if (state.rainAmbientGain) state.rainAmbientGain.gain.setTargetAtTime(0.055, state.audioCtx.currentTime, 1.5);
    }
  }, 1000);

  /* ---------- 斷線 / 連網 監聽 ---------- */
  window.addEventListener("offline", () => {
    if (!state.started) enterExhibition();
    else {
      els.onlineOverlay.hidden = true;
      if (state.audioCtx) state.audioCtx.resume();
    }
  });

  window.addEventListener("online", () => {
    if (state.started && !state.simulatedOffline && !state.dawnTriggered) {
      els.onlineOverlay.hidden = false;
      if (state.audioCtx) state.audioCtx.suspend();
    }
  });

  els.desktopPreviewBtn.addEventListener("click", () => {
    state.simulatedOffline = true;
    requestMotionPermission();
    enterExhibition();
  });

  function enterExhibition() {
    if (state.started) return;
    state.started = true;
    state.enteredAt = new Date();
    initAudio();
    requestMotionPermission();

    els.signalLostFlash.hidden = false;
    setTimeout(() => {
      els.signalLostFlash.hidden = true;
      els.gate.classList.add("is-dissolving");
      els.exhibition.hidden = false;
      els.hudSignal.textContent = "SIGNAL: LOST";
      startTimer();
      playPianoNote(220, 5.2, 0.11);
      setTimeout(() => { els.gate.style.display = "none"; }, 1900);
    }, 1150);
  }

  function startTimer() {
    setInterval(() => {
      if (!state.enteredAt) return;
      const diff = Math.floor((Date.now() - state.enteredAt.getTime()) / 1000);
      const mm = String(Math.floor(diff / 60)).padStart(2, "0");
      const ss = String(diff % 60).padStart(2, "0");
      els.hudTimer.textContent = `未抬頭看真實世界：${mm}:${ss}`;
    }, 1000);
  }

  /* ---------- 滑鼠光影、水波與電腦版視差 ---------- */
  const rCanvas = els.rippleCanvas;
  const rCtx = rCanvas.getContext("2d");
  function resizeRipple() {
    rCanvas.width = window.innerWidth;
    rCanvas.height = window.innerHeight;
  }
  resizeRipple();
  window.addEventListener("resize", resizeRipple);

  window.addEventListener("pointermove", (e) => {
    state.lastActivityAt = performance.now();
    const px = (e.clientX / window.innerWidth) * 100;
    const py = (e.clientY / window.innerHeight) * 100;
    els.ambientLight.style.setProperty("--mx", `${px}%`);
    els.ambientLight.style.setProperty("--my", `${py}%`);

    const rx = (e.clientY / window.innerHeight - 0.5) * -6;
    const ry = (e.clientX / window.innerWidth - 0.5) * 7;
    applyTilt(rx, ry);

    if (state.dawnTriggered && Math.random() > 0.72) {
      state.ripples.push({ x: e.clientX, y: e.clientY, r: 4, a: 0.25 });
    }
  });

  function renderRipples() {
    rCtx.clearRect(0, 0, rCanvas.width, rCanvas.height);
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rCtx.beginPath();
      rCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      rCtx.strokeStyle = `rgba(46, 49, 54, ${rp.a})`;
      rCtx.lineWidth = 1;
      rCtx.stroke();
      rp.r += 1.4;
      rp.a *= 0.965;
      if (rp.a < 0.01) state.ripples.splice(i, 1);
    }
    requestAnimationFrame(renderRipples);
  }
  renderRipples();

  /* ---------- 第一樂章：偽授權 ➔ 5秒呼吸 ➔ 暗部尋寶 ---------- */
  document.querySelectorAll(".modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      initAudio();
      requestMotionPermission();
      els.fakeModal.classList.add("is-gone");
      setTimeout(() => {
        els.fakeModal.style.display = "none";
        els.breathZone.hidden = false;
      }, 900);
    });
  });

  let holdTimer = null;
  let holdStart = 0;
  function startHold() {
    initAudio();
    holdStart = performance.now();
    els.breathRing.classList.add("is-holding");
    holdTimer = requestAnimationFrame(updateHold);
  }
  function updateHold(now) {
    const progress = Math.min((now - holdStart) / 5000, 1);
    els.breathProgress.style.transform = `scale(${0.15 + progress * 0.85})`;
    if (progress >= 1) {
      els.breathRing.classList.remove("is-holding");
      els.breathText.textContent = "你聽見自己的速度了。";
      playPianoNote(261.63, 6.0, 0.13);
      els.huntNotice.hidden = false;
      return;
    }
    holdTimer = requestAnimationFrame(updateHold);
  }
  function endHold() {
    if (holdTimer) cancelAnimationFrame(holdTimer);
    els.breathRing.classList.remove("is-holding");
  }
  els.breathRing.addEventListener("pointerdown", startHold);
  window.addEventListener("pointerup", endHold);
  window.addEventListener("pointercancel", endHold);

  document.querySelectorAll(".hotspot").forEach((spot) => {
    spot.addEventListener("click", () => {
      const id = spot.dataset.spot;
      if (state.huntFound.has(id)) return;
      initAudio();
      state.huntFound.add(id);
      spot.classList.add("is-found");
      const count = state.huntFound.size;
      els.huntCount.textContent = `${count} / 3`;
      playPianoNote(261.63 + count * 45, 4.2, 0.11);
      if (count >= 3) {
        setTimeout(() => document.getElementById("act2").scrollIntoView({ behavior: "smooth" }), 900);
      }
    });
  });

  /* ---------- 滾動速度限制與第四樂章滑動備援 ---------- */
  let speedTimeout = null;
  window.addEventListener("scroll", () => {
    state.lastActivityAt = performance.now();
    const now = performance.now();
    const dy = Math.abs(window.scrollY - state.lastScrollY);
    const dt = Math.max(now - state.lastScrollTime, 16);
    if (dy / dt > 2.6 && state.started) {
      els.speedNotice.classList.add("is-visible");
      clearTimeout(speedTimeout);
      speedTimeout = setTimeout(() => els.speedNotice.classList.remove("is-visible"), 1400);
    }
    state.lastScrollY = window.scrollY;
    state.lastScrollTime = now;

    // 滑動到詩句區時啟動溫柔自動接續備援
    if (state.poemStarted && state.poemIndex < els.poemLines.length && dy > 6) {
      schedulePoemAutoBackup();
    }
  }, { passive: true });

  /* ---------- 第二樂章：空洞愛心互動 ---------- */
  const whispers = [
    "",
    "",
    "",
    "「還不錯，但可以更好。」",
    "「別人已經破萬了。」",
    "「這樣就夠了嗎？」",
    "「再努力一點吧。」",
  ];
  els.likeBtn.addEventListener("click", () => {
    initAudio();
    state.likeClicks += 1;
    const n = state.likeClicks;
    if (n <= 3) {
      els.likeCount.textContent = `${n}`;
      els.likeBtn.style.opacity = `${0.9 - n * 0.08}`;
      playPianoNote(261.63 + n * 28, 3.0, 0.1);
    } else {
      const inflated = n * n * 13 + Math.floor(Math.random() * 88);
      els.likeCount.textContent = inflated >= 999 ? "999,999+" : inflated.toLocaleString();
      els.likeBtn.style.opacity = `${Math.max(0.22, 0.7 - n * 0.07)}`;
      els.likeWhisper.textContent = whispers[Math.min(n - 1, whispers.length - 1)];
      playPianoNote(196 - (n % 3) * 8, 2.8, 0.09, -18 - n * 4);
    }

    clearTimeout(state.likeIdleTimer);
    if (n >= 4 && !state.likeReflected) {
      state.likeIdleTimer = setTimeout(() => {
        state.likeReflected = true;
        els.likeCaption.hidden = true;
        els.likeReflection.hidden = false;
        playPianoNote(220, 6.2, 0.08);
      }, 2000);
    }
  });

  /* ---------- 第二樂章：長按 0.8 秒親手卸下 6 個標籤 ---------- */
  document.querySelectorAll(".label-item").forEach((btn) => {
    let timer = null;
    let start = 0;
    const fill = btn.querySelector(".label-fill");

    function begin(e) {
      e.preventDefault();
      if (state.labelsReleased.has(btn.dataset.label)) return;
      initAudio();
      start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / 800, 1);
        fill.style.width = `${p * 100}%`;
        if (p >= 1) {
          release();
          return;
        }
        timer = requestAnimationFrame(step);
      }
      timer = requestAnimationFrame(step);
    }

    function cancel() {
      if (timer) cancelAnimationFrame(timer);
      if (!state.labelsReleased.has(btn.dataset.label)) fill.style.width = "0%";
    }

    function release() {
      const id = btn.dataset.label;
      state.labelsReleased.add(id);
      btn.classList.add("is-released");
      const done = state.labelsReleased.size;
      // 每卸下一個標籤，鋼琴濾波器越清澈
      if (state.padFilter && state.audioCtx) {
        state.padFilter.frequency.setTargetAtTime(260 + done * 140, state.audioCtx.currentTime, 0.8);
      }
      playPianoNote(261.63 + done * 36, 4.4, 0.1);
      if (done === 6) {
        setTimeout(() => { els.labelsReleaseMsg.hidden = false; }, 700);
      }
    }

    btn.addEventListener("pointerdown", begin);
    btn.addEventListener("pointerup", cancel);
    btn.addEventListener("pointerleave", cancel);
    btn.addEventListener("pointercancel", cancel);
  });

  /* ---------- 第三樂章：揮開雜音牆 ---------- */
  document.querySelectorAll(".noise-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      initAudio();
      chip.classList.add("is-swept");
      playPianoNote(164.81 + Math.random() * 60, 2.2, 0.05);
    });
  });

  /* ---------- 第三樂章：「沒發出去的話」3分支回應 ---------- */
  function startUnsentObserver() {
    clearTimeout(state.unsentIdleTimer);
    if (state.unsentResolved) return;
    state.unsentIdleTimer = setTimeout(() => {
      if (state.unsentResolved) return;
      if (!state.unsentHasTyped) {
        // 分支 3：完全沒打字，安靜發呆 6 秒
        resolveUnsent("idle");
      }
    }, 6000);
  }

  function dissolveTextToParticles(text) {
    els.unsentInput.classList.add("is-dissolving");
    const chars = Array.from(text).slice(0, 24);
    chars.forEach((ch, idx) => {
      if (!ch.trim()) return;
      const span = document.createElement("span");
      span.className = "unsent-mote";
      span.textContent = ch;
      span.style.left = `${14 + Math.random() * 72}%`;
      span.style.top = `${30 + Math.random() * 40}%`;
      span.style.animationDelay = `${idx * 75}ms`;
      els.unsentParticles.appendChild(span);
    });
  }

  function resolveUnsent(branch) {
    if (state.unsentResolved) return;
    state.unsentResolved = true;
    clearTimeout(state.unsentIdleTimer);

    if (branch === "kept") {
      dissolveTextToParticles(els.unsentInput.value);
      setTimeout(() => {
        els.unsentResponse.textContent = "謝謝你願意在這裡停下來，把它寫出來。現在它不在你心裡了。";
        els.unsentResponse.hidden = false;
        els.toDawnBtn.hidden = false;
        playPianoNote(293.66, 6.2, 0.1);
      }, 900);
    } else if (branch === "deleted") {
      setTimeout(() => {
        els.unsentResponse.textContent = "我看到你打了又刪掉了。沒關係，有些話本來就很難說出口。這裡不急著聽你解釋。";
        els.unsentResponse.hidden = false;
        els.toDawnBtn.hidden = false;
        playPianoNote(246.94, 6.5, 0.09);
      }, 2000);
    } else {
      els.unsentBreathDot.hidden = false;
      els.unsentResponse.textContent = "什麼都不想說，也可以的。我們就這樣安靜地待一會兒。";
      els.unsentResponse.hidden = false;
      els.toDawnBtn.hidden = false;
      playPianoNote(220.0, 6.8, 0.08);
    }
  }

  els.unsentInput.addEventListener("keydown", (e) => {
    initAudio();
    if (e.key === "Backspace") playEraseBreath();
    else if (e.key.length === 1) playTypeSound();
  });

  els.unsentInput.addEventListener("input", () => {
    if (state.unsentResolved) return;
    clearTimeout(state.unsentIdleTimer);
    const val = els.unsentInput.value;
    if (val.trim().length > 0) {
      state.unsentHasTyped = true;
      state.unsentIdleTimer = setTimeout(() => resolveUnsent("kept"), 3500);
    } else if (state.unsentHasTyped && val.length === 0) {
      // 分支 2：打了又全部刪光
      resolveUnsent("deleted");
    }
  });

  els.toDawnBtn.addEventListener("click", () => {
    initAudio();
    triggerDawn();
  });

  /* ---------- 第四樂章：6秒霧灰黎明與雙軌讀詩 ---------- */
  function triggerDawn() {
    if (state.dawnTriggered) return;
    state.dawnTriggered = true;
    els.body.classList.add("theme-dawn");
    playDawnChord();
    setGreeting();
    document.getElementById("act4").scrollIntoView({ behavior: "smooth" });
    startPoemOpening();
  }

  function setGreeting() {
    const h = new Date().getHours();
    let msg = "已經這麼晚了，早點休息吧。今天的你已經夠好了。";
    if (h >= 5 && h < 11) msg = "早安。今天的風與光影，都不需要修圖。";
    else if (h >= 11 && h < 18) msg = "外面的太陽剛好，偶爾抬頭看看雲吧。";
    else if (h >= 18 && h < 23) msg = "辛苦了，把今天沒做好的事留在這裡就好。";
    els.timeGreeting.textContent = msg;
  }

  function revealNextPoemLine(fromClick = false, e = null) {
    if (state.poemIndex >= els.poemLines.length) {
      els.poemHint.classList.add("is-hidden");
      return;
    }
    const line = els.poemLines[state.poemIndex];
    line.classList.add("is-visible");
    state.poemIndex += 1;
    if (fromClick && e) {
      state.ripples.push({ x: e.clientX, y: e.clientY, r: 6, a: 0.38 });
      playPianoNote(329.63 + state.poemIndex * 24, 4.2, 0.085);
    }
    if (state.poemIndex >= els.poemLines.length) {
      els.poemHint.classList.add("is-hidden");
      clearInterval(state.poemAutoTimer);
    }
  }

  function startPoemOpening() {
    if (state.poemStarted) return;
    state.poemStarted = true;
    revealNextPoemLine(false);
    setTimeout(() => revealNextPoemLine(false), 1800);
    setTimeout(() => revealNextPoemLine(false), 3600);
  }

  function schedulePoemAutoBackup() {
    if (state.poemAutoTimer || state.poemIndex >= els.poemLines.length) return;
    state.poemAutoTimer = setInterval(() => {
      if (state.poemIndex >= els.poemLines.length) {
        clearInterval(state.poemAutoTimer);
        els.poemHint.classList.add("is-hidden");
        return;
      }
      revealNextPoemLine(false);
    }, 1500);
  }

  els.poemFlow.addEventListener("click", (e) => {
    if (!state.poemStarted) return;
    initAudio();
    revealNextPoemLine(true, e);
  });

  /* ---------- Intersection Observer ---------- */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target.id === "unsentChamber") startUnsentObserver();
        else if (entry.target.id === "act4" && !state.dawnTriggered) triggerDawn();
        else if (entry.target.id === "act5") updateTicket();
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(document.getElementById("unsentChamber"));
  observer.observe(document.getElementById("act4"));
  observer.observe(document.getElementById("act5"));

  /* ---------- 星空共創牆 ---------- */
  els.starForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = els.starInput.value.trim();
    if (!val) return;
    try { localStorage.setItem("unplug_last_confession", val); } catch (_) {}
    const dot = document.createElement("span");
    dot.className = "star-point";
    dot.style.left = `${12 + Math.random() * 76}%`;
    dot.style.top = `${15 + Math.random() * 68}%`;
    els.starField.appendChild(dot);
    els.starInput.value = "";
    els.starMessage.hidden = false;
    playPianoNote(392.0, 5.5, 0.09);
  });

  /* ---------- 第五樂章：未完成簽名畫布與票根疊影 ---------- */
  const sCanvas = els.signatureCanvas;
  const sCtx = sCanvas.getContext("2d");
  let drawing = false;

  function getPos(e) {
    const rect = sCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * sCanvas.width,
      y: ((e.clientY - rect.top) / rect.height) * sCanvas.height,
    };
  }

  sCanvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    state.hasSignature = true;
    const p = getPos(e);
    sCtx.beginPath();
    sCtx.moveTo(p.x, p.y);
    sCtx.strokeStyle = "rgba(46, 49, 54, 0.58)";
    sCtx.lineWidth = 1.8;
    sCtx.lineCap = "round";
  });

  sCanvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = getPos(e);
    sCtx.lineTo(p.x, p.y);
    sCtx.stroke();
  });

  window.addEventListener("pointerup", () => {
    if (drawing && state.hasSignature) {
      drawing = false;
      state.sigDataUrl = sCanvas.toDataURL("image/png");
      els.ticketSigOverlay.src = state.sigDataUrl;
      els.ticketSigOverlay.hidden = false;
    }
    drawing = false;
  });

  function updateTicket() {
    const d = state.enteredAt || new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const mins = Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
    els.ticketMeta.textContent = `進入彼岸時間：${hh}:${mm} ｜ 成功逃離演算法：${mins} 分鐘 ｜ 狀態：允許不完美`;
  }

  /* ---------- 離開彼岸：心跳震動 ➔ 簽名光痕 ➔ 海報顯影 ➔ 歸途低語 ---------- */
  els.leaveBtn.addEventListener("click", () => {
    initAudio();
    requestMotionPermission();
    if ("vibrate" in navigator) navigator.vibrate([85, 130, 85]);
    playPianoNote(174.61, 8.5, 0.11);

    els.exhibition.classList.add("is-fading");
    els.body.classList.add("theme-farewell");
    els.farewellScreen.hidden = false;

    requestAnimationFrame(() => els.farewellScreen.classList.add("is-visible"));

    // 若觀眾有畫簽名，先化作光痕融入暗部
    if (state.sigDataUrl) {
      els.farewellSigTrace.src = state.sigDataUrl;
      els.farewellSigTrace.hidden = false;
      setTimeout(() => els.farewellSigTrace.classList.add("is-glowing"), 600);
      setTimeout(() => els.farewellSigTrace.classList.add("is-dissolved"), 2600);
    }

    // 海報如暗房顯影般浮現
    setTimeout(() => {
      els.farewellPosterWrap.classList.add("is-revealed");
    }, state.sigDataUrl ? 1900 : 1200);

    // 5 秒後浮現歸途低語
    setTimeout(() => {
      els.farewellWhisper.classList.add("is-visible");
    }, 5200);
  });
})();
