/* ========================================================================== */
/* Google in the AI Era — Interactive Motion, WebGL2 & Physics Engine         */
/* ========================================================================== */
(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Optional Web Audio Harmonic Cue Synthesizer (Muted by default)
  // --------------------------------------------------------------------------
  const Sound = {
    enabled: false,
    ctx: null,
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    },
    chime(freq = 528, dur = 0.28, gainPeak = 0.055, type = "sine") {
      if (!this.enabled) return;
      this.ensure();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    chord(freqs = [440, 554.37, 659.25]) {
      freqs.forEach((f, i) => setTimeout(() => this.chime(f, 0.42, 0.035), i * 48));
    },
  };

  const btnSound = document.getElementById("btn-sound");
  if (btnSound) {
    btnSound.addEventListener("click", () => {
      Sound.enabled = !Sound.enabled;
      btnSound.setAttribute("aria-pressed", String(Sound.enabled));
      if (Sound.enabled) Sound.chord([523.25, 659.25, 783.99]);
    });
  }

  // --------------------------------------------------------------------------
  // 2. Section navigation
  // --------------------------------------------------------------------------
  const chapters = Array.from(document.querySelectorAll(".chapter-pills a"));
  const sections = chapters.map(link => document.querySelector(link.hash));
  const menu = document.getElementById("chapter-menu");
  const header = document.getElementById("top-nav");
  function openMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    header.classList.toggle("menu-open", open);
  }
  menu.addEventListener("click", () => {
    const opening = !header.classList.contains("menu-open");
    openMenu(opening);
    if (opening) chapters[0].focus({preventScroll: true});
  });
  document.addEventListener("click", event => {
    if (header.classList.contains("menu-open") && !menu.contains(event.target)) openMenu(false);
  });
  header.addEventListener("focusout", event => {
    if (!header.contains(event.relatedTarget)) openMenu(false);
  });
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      openMenu(false);
      menu.focus();
    }
  });
  function updateNavOnScroll() {
    const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= Math.max(header.offsetHeight + 1, innerHeight * 0.32));
    chapters.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateNavOnScroll, { passive: true });
  window.addEventListener("resize", updateNavOnScroll);
  updateNavOnScroll();

  // --------------------------------------------------------------------------
  // Run continuous effects only on visible surfaces. Reduced motion paints a still
  // on entry and on interaction, including after a live preference change.
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function onStage(el, paint) {
    let active = false, raf = 0;
    function tick(ts) {
      raf = 0;
      if (!active || document.hidden) return;
      const keepDrawing = paint(ts);
      if (!motion.matches && keepDrawing !== false) raf = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(raf);
      if (active && !document.hidden) raf = requestAnimationFrame(tick);
    }
    new IntersectionObserver(([entry]) => { active = entry.isIntersecting; refresh(); }).observe(el);
    document.addEventListener("visibilitychange", refresh);
    motion.addEventListener("change", refresh);
    window.addEventListener("resize", refresh);
    document.addEventListener("click", () => { if (motion.matches) refresh(); });
    return refresh;
  }

  const lights = LightDemos.mount(motion,Trip.state);

  // One clock drives the opening, its controls, and the reveal of the real form.
  const preview = document.getElementById("dot-preview");
  const root = document.documentElement;
  const dotClose = document.getElementById("dot-close");
  const dotPlay = document.getElementById("dot-play");
  const dotSeek = document.getElementById("dot-seek");
  const dotFrame = document.getElementById("dot-frame");
  const dotSpeed = document.getElementById("dot-speed");
  const dotShape = document.getElementById("dot-shape");
  const light = document.getElementById("dot-light");
  const edge = document.getElementById("dot-edge");
  const glow = document.getElementById("dot-glow");
  const dotMode = document.getElementById("dot-mode");
  const {impact, anchor, fps, last} = Preloader;
  let first = 0;
  dotSeek.min = first;
  dotSeek.max = last;
  let drawPreview, position = first, running = false, previousTick = null, dotRaf = 0;

  function paintDots() {
    const film = preview.classList.contains("film");
    const projection = film && position < Opening.interactive
      ? Opening.projection(position, preview.getBoundingClientRect(), promptForm.getBoundingClientRect())
      : null;
    if (film && (position >= Opening.start || position === first)) {
      for (const [key, value] of Object.entries(Opening.reveal(position))) {
        root.style.setProperty(`--intro-${key}`, value);
      }
    }
    // Let the user type as soon as the overlay disappears. Title and nav
    // finish fading in on the same clock, without painting hidden canvases.
    if (film && !projection) {
      if (preview.open) preview.close();
      return;
    }
    const shape = dotShape.getAttribute("aria-pressed") === "true" ? "diamond" : "circle";
    const instant = Math.min(position, last);
    drawPreview(instant, {
      mode: dotMode.value, shape, projection,
      lit: light.getAttribute("aria-pressed") === "true",
      showEdges: edge.getAttribute("aria-pressed") === "true",
      showGlow: glow.getAttribute("aria-pressed") === "true",
    });
    const frame = Math.round(instant);
    dotSeek.value = frame;
    dotFrame.textContent = `F${frame}`;
  }
  function tickDots(now) {
    if (!running || document.hidden) return;
    if (preview.open && preview.classList.contains("film") && window.scrollY) window.scrollTo(0,0);
    const elapsed = now - (previousTick ?? now);
    previousTick = now;
    const next = position + elapsed * fps * Number(dotSpeed.value) / 1000;
    const film = preview.classList.contains("film");
    if (film && next >= Opening.end) {
      closeOpening();
      return;
    }
    position = film ? next : first + (next - first) % (last - first + 1);
    paintDots();
    dotRaf = requestAnimationFrame(tickDots);
  }
  function syncDots() {
    cancelAnimationFrame(dotRaf);
    previousTick = null;
    if (running && !document.hidden) dotRaf = requestAnimationFrame(tickDots);
  }
  function setDotPlayback(play) {
    running = play;
    dotPlay.dataset.playing = String(play);
    dotPlay.setAttribute("aria-label", play ? "Pause" : "Play");
    syncDots();
  }
  function seekDots(frame) {
    setDotPlayback(false);
    position = Math.max(first, Math.min(last, Math.round(frame)));
    paintDots();
  }
  const endTour = document.getElementById("dot-end-tour");
  let afterOpening = null;
  function closeOpening() {
    const next = afterOpening;
    afterOpening = null;
    endTour.hidden = true;
    setDotPlayback(false);
    root.classList.remove("opening");
    if (!heroSection.classList.contains("energized")) updatePrompt("idle");
    for (const key of Object.keys(Opening.reveal(0))) root.style.removeProperty(`--intro-${key}`);
    preview.close();
    if (next && reelActive) next();
  }
  // The public film plays once. The existing direct preview link keeps its
  // transport controls for deterministic rendering checks outside the tour.
  function showDots(withControls = false, next = null) {
    if (preview.open) return;
    if (running) closeOpening();
    const surface = document.getElementById("dot-surface");
    drawPreview ??= Preloader.createRenderer(surface);
    preview.classList.toggle("film", !withControls);
    dotClose.setAttribute("aria-label", withControls ? "Close film" : "Skip opening");
    if (!withControls) {
      afterOpening = next;
      endTour.hidden = !next;
      root.classList.add("opening");
      window.scrollTo({top: 0, behavior: "instant"});
      if (!heroSection.classList.contains("energized")) holdHeroRim();
      dotMode.value = "full";
      first = 0;
      dotSeek.min = 0;
      dotSpeed.value = "1";
      for (const toggle of [dotShape, light, edge, glow]) toggle.setAttribute("aria-pressed", "true");
    }
    position = motion.matches ? anchor : first;
    root.classList.remove("intro-pending");
    preview.showModal();
    // Start on the dialog itself. Tab still reaches Pause and Skip in order.
    (withControls ? dotPlay : preview).focus({preventScroll: true});
    paintDots();
    setDotPlayback(!motion.matches);
  }
  endTour.addEventListener("click", () => stopReel());
  document.getElementById("dot-open").addEventListener("click", () => {
    if (reelActive) stopReel();
    showDots();
  });
  dotClose.addEventListener("click", closeOpening);
  preview.addEventListener("cancel", event => {
    event.preventDefault();
    if (reelActive) stopReel(); else closeOpening();
  });
  new ResizeObserver(() => {
    if (preview.open && !running && preview.classList.contains("film")) paintDots();
  }).observe(preview);
  document.getElementById("dot-anchor").addEventListener("click", () => seekDots(anchor));
  dotPlay.addEventListener("click", () => {
    if (running) setDotPlayback(false);
    else {
      if (preview.classList.contains("film") && motion.matches && position === anchor) seekDots(0);
      setDotPlayback(true);
    }
  });
  dotMode.addEventListener("change", () => {
    first = dotMode.value === "impact" ? impact : 0;
    dotSeek.min = first;
    // Keep a paused contact pose for a direct comparison of the two modes.
    if (running || position < first) position = first;
    paintDots();
    syncDots();
  });
  dotSeek.addEventListener("input", () => seekDots(dotSeek.valueAsNumber));
  for (const toggle of [dotShape, light, edge, glow]) {
    toggle.addEventListener("click", () => {
      toggle.setAttribute("aria-pressed", String(toggle.getAttribute("aria-pressed") !== "true"));
      paintDots();
    });
  }
  preview.addEventListener("keydown", event => {
    if (preview.classList.contains("film") || event.target === dotSpeed || event.target === dotMode || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      seekDots(dotSeek.valueAsNumber + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  document.addEventListener("visibilitychange", syncDots);
  motion.addEventListener("change", () => {
    if (!motion.matches || (!preview.open && !running)) return;
    if (reelActive) stopReel();
    else if (preview.classList.contains("film")) closeOpening();
    else seekDots(anchor);
  });
  function openDotLink() {
    if (reelActive) stopReel();
    if (preview.open || running) closeOpening();
    if (location.hash === "#preloader") showDots(true);
    else if (location.hash && matchMedia("(pointer: coarse)").matches) {
      // Mobile fragment navigation can be interrupted by a changing visual viewport.
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView({behavior:"instant",block:"start"});
    }
  }
  window.addEventListener("hashchange", openDotLink);

  // 3. The opening and every interaction share one native text field.
  const heroSection = document.getElementById("act-hero");
  const promptTheater = document.getElementById("prompt-theater");
  const promptForm = document.getElementById("hero-prompt-form");
  const promptInput = document.getElementById("hero-prompt-input");
  const plus = document.getElementById("prompt-plus");
  const mic = document.getElementById("hero-mic-btn");
  const chatButton = document.getElementById("hero-chat-btn");
  const send = document.getElementById("hero-submit-btn");
  const stop = document.getElementById("prompt-stop");
  const status = document.getElementById("prompt-status");
  const respCard = document.getElementById("hero-response-card");
  const respTag = document.getElementById("resp-tag");
  const respBody = document.getElementById("resp-body");
  const respSources = document.getElementById("resp-sources");
  const respClose = document.getElementById("resp-close");
  const dotCanvas = document.getElementById("hero-dotfield");
  const traceCanvas = document.getElementById("prompt-trace");
  const waveCanvas = document.getElementById("prompt-wave");
  const feedback = PromptMotion.create();
  const voiceQuestion = "When is my flight?";
  let pinned = false, composing = false, promptVoiceStart = 0, promptTimer;

  // Change the backing store in the same frame as its repaint. Clearing it
  // in ResizeObserver would erase the trace while the phone width expands.
  function promptContext(canvas) {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    const ctx = canvas.getContext("2d");
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    return ctx;
  }

  function drawPromptWave(now) {
    const ctx = promptContext(waveCanvas);
    const w = waveCanvas.clientWidth, h = waveCanvas.clientHeight;
    const seconds = motion.matches ? 1 : (now - promptVoiceStart) / 1000;
    ctx.fillStyle = "#e0e9ff";
    ctx.beginPath();
    for (let x = w - 2; x > 1; x -= 6) {
      const age = seconds - (1 - x / w) * 0.85;
      const envelope = Energy.unit(age, 0, 0.22) * (1 - Energy.unit(age, 1, 1.45));
      const amplitude = Math.abs(Math.sin(9 * age) * Math.cos(34 * age) + 0.24 * Math.sin(13 * age));
      const taper = Math.exp(-4.2 * (2 * x / w - 1) ** 2);
      const bar = 3 + (h - 3) * taper * envelope * Math.min(1, amplitude);
      ctx.roundRect(x - 1.5, (h - bar) / 2, 3, bar, 1.5);
    }
    ctx.fill();
  }

  // Keep one native input. Its gradient follows the insertion point, including
  // when a long line scrolls, without a second copy of the text on top.
  const ink = document.createElement("canvas").getContext("2d");
  function measureInk() {
    const pos = promptInput.selectionStart;
    const tint = !composing && pos > 0 && pos === promptInput.selectionEnd &&
      document.activeElement === promptInput && promptTheater.dataset.state === "idle" && respCard.inert;
    promptInput.classList.toggle("tinted", tint);
    if (!tint) return;
    const font = getComputedStyle(promptInput);
    ink.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
    ink.letterSpacing = font.letterSpacing;
    const x = ink.measureText(promptInput.value.slice(0, pos)).width - promptInput.scrollLeft;
    promptInput.style.setProperty("--ink-end", `${x}px`);
  }
  promptInput.addEventListener("scroll", measureInk);
  promptInput.addEventListener("selectionchange", measureInk);
  new ResizeObserver(measureInk).observe(promptInput);
  document.fonts.ready.then(measureInk);

  function paintHero(now) {
    const on = heroSection.classList.contains("energized");
    const pose = feedback.sample(now, motion.matches);
    if (on) {
      const ctx = promptContext(dotCanvas);
      const w = dotCanvas.clientWidth, h = dotCanvas.clientHeight;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.87 + pose.lift);
      Energy.field(ctx, w, h, pose.phase, pose.hue, Math.max(12, Math.min(w / 78, h / 31)));
      ctx.restore();
      const color = `rgb(${Energy.mix(235, 196, pose.hue)} ${Energy.mix(102, 117, pose.hue)} ${Energy.mix(125, 232, pose.hue)})`;
      promptInput.style.setProperty("--ink-color", color);
    }
    const trace = promptContext(traceCanvas);
    // A rounded CSS pixel on each layer can put the bright line inside
    // the mask on one side. Align the entire rim in fractional CSS pixels.
    const bounds = traceCanvas.getBoundingClientRect();
    const pill = promptForm.getBoundingClientRect();
    if (bounds.width && bounds.height) {
      trace.setTransform(traceCanvas.width / bounds.width, 0, 0, traceCanvas.height / bounds.height, 0, 0);
      for (const edge of pose.outgoing ? [pose.outgoing, pose] : [pose]) {
        Energy.ribbon(trace, pill.left - bounds.left + pill.width / 2, pill.top - bounds.top + pill.height / 2,
          pill.width + 1, pill.height + 1, edge.head, edge.span, edge.alpha);
      }
    }
    const state = promptTheater.dataset.state;
    const voice = state === "voice" || state === "chat";
    if (voice) drawPromptWave(now);
    return pose.active || voice;
  }
  const refreshHero = onStage(dotCanvas, paintHero);
  const surfaces = new ResizeObserver(refreshHero);
  for (const canvas of [dotCanvas, traceCanvas, waveCanvas]) surfaces.observe(canvas);

  function holdHeroRim() {
    const now = performance.now();
    feedback.cue("hold", now);
    paintHero(now);
  }
  holdHeroRim();
  feedback.cue("idle", performance.now());

  function updatePrompt(cue) {
    const state = promptTheater.dataset.state;
    const length = Array.from(promptInput.value.trim()).length;
    const editing = promptForm.contains(document.activeElement) && document.activeElement !== plus;
    const on = pinned || state !== "idle" || (editing && respCard.inert);
    const wasOn = heroSection.classList.contains("energized");
    heroSection.classList.toggle("energized", on);
    promptTheater.dataset.filled = String(length > 0);
    send.disabled = !length || composing || state !== "idle";
    mic.disabled = state !== "idle" || promptInput.value.trimEnd().length + 1 + voiceQuestion.length > promptInput.maxLength;
    chatButton.disabled = state !== "idle";
    stop.disabled = state === "idle";
    stop.setAttribute("aria-label", state === "generating" ? "Stop generating" : "Stop voice demo");
    measureInk();
    if (on && !wasOn && cue !== "send") cue = "focus";
    if (!on && (wasOn || cue)) cue = "idle";
    if (cue) feedback.cue(cue, performance.now(), length);
    refreshHero();
  }

  const PRESET_REPLIES = {
    alaska: {
      tag: "Imagine Alaska",
      text: "Picture a trail through snow-covered spruce. At the edge of Birch Lake, you switch off your headlamp. A ribbon of green slowly unfolds across the sky.",
      source: "Birch Lake, Alaska",
    },
    flight: {
      tag: "Flight details",
      text: "Your sample booking runs from March 15 to March 22. Flight DA-418 leaves for Fairbanks at 11:30 AM.",
      source: "Sample booking · Denali Airways",
    },
    itinerary: {
      tag: "Three days in Fairbanks",
      text: "Spend the first evening at Chena Hot Springs. The next day, try snowshoeing and stay out for the northern lights. Save the last morning for a dog sled ride.",
      source: "Sample itinerary · Fairbanks, Alaska",
    },
  };
  function tripReply(query) {
    return Trip.answer(query) || (/flight|gmail|航班|机票/i.test(query) ? PRESET_REPLIES.flight
      : /itinerary|plan|行程|规划|计划/i.test(query) ? PRESET_REPLIES.itinerary
      : /alaska|阿拉斯加/i.test(query) ? PRESET_REPLIES.alaska
      : {tag:"Local preview",text:"Try asking about Alaska, your flight, your packing list or your itinerary."});
  }
  const trip = Trip.mount(lights,tripReply);
  // The small composer keeps a real selection, IME and submit path of its own.
  const dockForm = document.getElementById("dock-form");
  const dockInput = dockForm.querySelector("input");
  const dockAnswer = document.querySelector(".dock-answer");
  const dockMic = document.getElementById("dock-mic");
  let dictation;
  function cancelDictation() {
    clearTimeout(dictation);
    dictation = null;
    dockMic.setAttribute("aria-pressed", "false");
    dockMic.setAttribute("aria-label", "Preview voice input");
    dockAnswer.textContent = "";
  }
  dockMic.addEventListener("click", () => {
    if (dictation) return cancelDictation();
    const phrase = "What date is my flight?";
    const draft = dockInput.value.trimEnd();
    const value = draft ? `${draft} ${phrase}` : phrase;
    if (value.length > dockInput.maxLength) {
      dockAnswer.textContent = "Shorten the question to add a voice example.";
      return;
    }
    dockMic.setAttribute("aria-pressed", "true");
    dockMic.setAttribute("aria-label", "Cancel voice preview");
    dockAnswer.textContent = "Simulating voice input…";
    dictation = setTimeout(() => {
      cancelDictation();
      dockInput.value = value;
      dockAnswer.textContent = "Voice example added.";
      if (document.activeElement === dockMic) dockInput.focus({preventScroll:true});
    }, 1380);
  });
  dockForm.addEventListener("keydown", event => {
    if (event.key === "Escape" && dictation) cancelDictation();
  });
  dockInput.addEventListener("compositionstart", cancelDictation);
  document.getElementById("dock-example").addEventListener("click", () => {
    cancelDictation();
    dockInput.value = "What date is my flight?";
    dockInput.focus();
  });
  dockInput.addEventListener("input", cancelDictation);
  dockForm.addEventListener("submit", event => {
    event.preventDefault();
    cancelDictation();
    const query = dockInput.value.trim();
    dockAnswer.textContent = !query ? "Type a question or use + for an example." :
      tripReply(query).text;
  });
  function hideResponse() {
    respCard.inert = true;
    respCard.classList.remove("visible");
  }
  function editPrompt() {
    if (reelActive) stopReel();
    clearTimeout(promptTimer);
    hideResponse();
    promptTheater.dataset.state = "idle";
    status.textContent = "";
    const answering = !heroSection.classList.contains("energized");
    promptInput.focus({preventScroll:true});
    updatePrompt(answering ? undefined : "settle");
  }
  function runHeroPrompt(queryText) {
    const q = queryText.trim();
    if (!q || composing) return;
    clearTimeout(promptTimer);
    hideResponse();
    if (promptInput.value !== queryText) promptInput.value = queryText;
    if (document.activeElement === send) promptInput.focus({preventScroll:true});
    promptTheater.dataset.state = "generating";
    status.textContent = "Thinking…";
    updatePrompt("send");
    Sound.chord([440, 587.33, 880]);
    const data = tripReply(q);
    promptTimer = setTimeout(() => {
      if (document.activeElement === stop) promptInput.focus({preventScroll:true});
      promptTheater.dataset.state = "idle";
      respTag.textContent = data.tag;
      respBody.textContent = data.text;
      respSources.textContent = data.source || "";
      respCard.firstElementChild.scrollTop = 0;
      respCard.inert = false;
      respCard.classList.add("visible");
      status.textContent = data.text;
      updatePrompt("settle");
      Sound.chime(659.25, 0.35, 0.045);
    }, 1150);
  }

  promptForm.addEventListener("submit", event => {
    event.preventDefault();
    if (promptTheater.dataset.state !== "idle" || composing) return;
    if (reelActive) stopReel();
    runHeroPrompt(promptInput.value);
  });
  promptForm.addEventListener("click", event => {
    if (event.target === promptForm && promptTheater.dataset.state === "idle") promptInput.focus();
  });
  promptForm.addEventListener("focusin", () => updatePrompt());
  promptForm.addEventListener("focusout", event => {
    if (!promptForm.contains(event.relatedTarget)) queueMicrotask(() => updatePrompt());
  });
  promptInput.addEventListener("compositionstart", () => { composing = true; updatePrompt(); });
  promptInput.addEventListener("compositionend", () => { composing = false; updatePrompt(); });
  promptInput.addEventListener("input", () => {
    if (reelActive) stopReel();
    const interrupted = promptTheater.dataset.state !== "idle";
    clearTimeout(promptTimer);
    promptTheater.dataset.state = "idle";
    status.textContent = "";
    hideResponse();
    updatePrompt(interrupted ? "settle" : "edit");
  });
  heroSection.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.isComposing || composing || event.keyCode === 229) return;
    if (promptTheater.dataset.state !== "idle" || !respCard.inert) editPrompt();
    else if (promptForm.contains(event.target)) event.target.blur();
  });
  document.querySelectorAll(".p-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      if (reelActive) stopReel();
      runHeroPrompt(chip.dataset.prompt);
      heroSection.scrollIntoView();
    });
  });
  respClose.addEventListener("click", editPrompt);
  stop.addEventListener("click", editPrompt);
  plus.addEventListener("click", () => {
    pinned = !pinned;
    plus.setAttribute("aria-pressed", String(pinned));
    updatePrompt();
  });
  function previewVoice(chat) {
    if (reelActive) stopReel();
    if (promptTheater.dataset.state !== "idle" || composing) return;
    hideResponse();
    promptVoiceStart = performance.now();
    promptTheater.dataset.state = chat ? "chat" : "voice";
    promptForm.querySelector(".prompt-voice span").textContent = chat ? "Chat demo" : "Voice demo";
    status.textContent = chat ? "You · When is my flight?" : "Playing a simulated voice question";
    updatePrompt("edit");
    stop.focus({preventScroll:true});
    if (chat) {
      promptTimer = setTimeout(() => {
        promptVoiceStart = performance.now();
        status.textContent = "Demo · March 15 at 11:30 AM.";
        promptTimer = setTimeout(finishVoice, 2400);
      }, 2000);
    } else {
      promptTimer = setTimeout(finishVoice, 2160);
    }
    function finishVoice() {
      if (!chat) {
        const draft = promptInput.value.trimEnd();
        promptInput.value = draft ? `${draft} ${voiceQuestion}` : voiceQuestion;
      }
      promptTheater.dataset.state = "idle";
      if (document.activeElement === stop) promptInput.focus({preventScroll:true});
      status.textContent = chat ? "Voice chat demo finished" : "Voice example ready to edit";
      updatePrompt("edit");
    }
  }
  mic.addEventListener("click", () => previewVoice(false));
  chatButton.addEventListener("click", () => previewVoice(true));
  updatePrompt("idle");

  // --------------------------------------------------------------------------
  // 4. ACT II — Borealis WebGL2 Shader (v1_sheet.png) with CSS fallback
  // --------------------------------------------------------------------------
  const borealisCanvas = document.getElementById("borealis-canvas");
  const borealisModeLabel = document.getElementById("borealis-mode-label");
  let borealisTargetMode = 0; // 0=horizon, 1=crescent, 2=dome
  let borealisAuto = false;

  const BOREALIS_LABELS = {
    horizon: "A quiet horizon",
    crescent: "Light gathers along a curve",
    dome: "A rising glow",
    auto: "Light in motion",
  };

  function setBorealis(mode) {
    document.querySelectorAll("[data-bmode]").forEach(btn => {
      const on = btn.dataset.bmode === mode;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    borealisAuto = mode === "auto";
    borealisTargetMode = {horizon:0, crescent:1, dome:2, auto:1}[mode];
    document.getElementById("borealis-frame").dataset.mode = mode;
    borealisModeLabel.textContent = BOREALIS_LABELS[mode];
  }
  document.querySelectorAll("[data-bmode]").forEach(btn => {
    btn.addEventListener("click", () => {
      setBorealis(btn.dataset.bmode);
      Sound.chime(480 + borealisTargetMode * 70, 0.25, 0.04);
    });
  });

  if (borealisCanvas) {
    const gl = borealisCanvas.getContext("webgl2") || borealisCanvas.getContext("webgl");
    let bPointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const frameEl = document.getElementById("borealis-frame");
    if (frameEl) {
      frameEl.addEventListener("pointermove", (e) => {
        const r = frameEl.getBoundingClientRect();
        bPointer.tx = (e.clientX - r.left) / r.width;
        bPointer.ty = 1.0 - (e.clientY - r.top) / r.height;
      }, { passive: true });
    }

    function fallback() {
      borealisCanvas.hidden = true;
      frameEl.classList.add("static-light");
    }
    borealisCanvas.addEventListener("webglcontextlost", fallback);
    if (!gl) fallback();
    else try {
      const vsSrc = `
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
          vUv = aPos * 0.5 + 0.5;
          gl_Position = vec4(aPos, 0.0, 1.0);
        }`,
      fsSrc = `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uRes;
        uniform vec2 uMouse;
        uniform float uMode;

        // Smooth signed distance for rounded dome / horizon / crescent
        float sdRoundBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + r;
          return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
        }

        void main() {
          vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
          vec2 p = (vUv - 0.5) * aspect;
          vec2 m = (uMouse - 0.5) * 0.18;
          float t = uTime;

          // Mode 0: Calm gently undulating horizon (v1 frames 1-4)
          float hTilt = sin(t * 0.55) * 0.045 + m.x * 0.14;
          float hWave = sin(p.x * 2.1 + t * 0.85) * 0.018;
          float dHorizon = p.y - (-0.06 + p.x * hTilt + hWave + m.y * 0.15);

          // Mode 1: Tilted glowing planetary crescent orb (v1 frames 5-7)
          vec2 cCenter = vec2(-0.46 + sin(t * 0.45) * 0.08 + m.x * 0.35, -0.46 + cos(t * 0.4) * 0.05 + m.y * 0.25);
          float dCrescent = length(p - cCenter) - 0.84;

          // Mode 2: Rising luminous rounded dome (v1 frames 8-12)
          vec2 dCenter = vec2(m.x * 0.28, -0.62 + sin(t * 0.65) * 0.045 + m.y * 0.18);
          float dDome = sdRoundBox(p - dCenter, vec2(0.86, 0.78), 0.44);

          float m01 = clamp(uMode, 0.0, 1.0);
          float m12 = clamp(uMode - 1.0, 0.0, 1.0);
          float d = mix(mix(dHorizon, dCrescent, smoothstep(0.0, 1.0, m01)), dDome, smoothstep(0.0, 1.0, m12));

          // Borealis study palette
          vec3 deepNavy = vec3(0.094, 0.161, 0.412);     // #182969
          vec3 nightTop = vec3(0.066, 0.122, 0.335);
          vec3 skyCore  = vec3(0.671, 0.769, 0.957);     // #abc4f4
          vec3 midBlue  = vec3(0.494, 0.678, 0.996);     // #7eadfe
          vec3 periwink = vec3(0.620, 0.592, 0.996);     // #9e97fe
          vec3 rimGlow  = vec3(0.855, 0.906, 1.000);

          vec3 bg = mix(deepNavy, nightTop, smoothstep(-0.2, 0.6, p.y));

          // Optical atmosphere halo outside edge
          float outerHalo = exp(-max(d, 0.0) * 9.5) * 0.75 + exp(-max(d, 0.0) * 2.8) * 0.18;
          // Sharp luminous rim right at d = 0
          float edgeRim = exp(-abs(d) * 32.0);
          // Interior smooth fill
          float inside = 1.0 - smoothstep(-0.015, 0.015, d);

          // Subtle internal aurora waves inside the shape
          float sheen = sin(p.x * 2.6 - t * 0.7 + p.y * 1.8) * 0.5 + 0.5;
          float depthGrad = clamp(-d * 1.65, 0.0, 1.0);
          vec3 bodyCol = mix(periwink, midBlue, smoothstep(0.0, 0.55, depthGrad + sheen * 0.18));
          bodyCol = mix(bodyCol, skyCore, smoothstep(0.28, 0.92, depthGrad));
          bodyCol += rimGlow * edgeRim * 0.32;

          vec3 col = bg;
          col += mix(periwink, rimGlow, 0.48) * outerHalo * (1.0 - inside * 0.6);
          col = mix(col, bodyCol, inside);
          col += rimGlow * edgeRim * 0.24;

          // Gentle filmic dither to prevent gradient banding
          float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          col += (noise - 0.5) / 255.0;

          gl_FragColor = vec4(col, 1.0);
        }`;

      function compile(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(prog, "uTime");
      const uRes = gl.getUniformLocation(prog, "uRes");
      const uMouse = gl.getUniformLocation(prog, "uMouse");
      const uMode = gl.getUniformLocation(prog, "uMode");

      let smoothMode = 0;
      function resizeGL() {
        const r = borealisCanvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        borealisCanvas.width = Math.max(2, Math.round(r.width * dpr));
        borealisCanvas.height = Math.max(2, Math.round(r.height * dpr));
        gl.viewport(0, 0, borealisCanvas.width, borealisCanvas.height);
      }
      new ResizeObserver(resizeGL).observe(borealisCanvas);

      function drawGL(ts) {
        const t = ts * 0.001;
        if (motion.matches) smoothMode = borealisTargetMode;
        else if (borealisAuto) {
          const cycle = (Math.sin(t * 0.42 - 1.57) * 0.5 + 0.5) * 2.0;
          smoothMode += (cycle - smoothMode) * 0.04;
        } else {
          smoothMode += (borealisTargetMode - smoothMode) * 0.065;
        }
        bPointer.x += (bPointer.tx - bPointer.x) * 0.06;
        bPointer.y += (bPointer.ty - bPointer.y) * 0.06;

        gl.uniform1f(uTime, t);
        gl.uniform2f(uRes, borealisCanvas.width, borealisCanvas.height);
        gl.uniform2f(uMouse, bPointer.x, bPointer.y);
        gl.uniform1f(uMode, smoothMode);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      onStage(borealisCanvas, drawGL);
    } catch (err) {
      console.warn("Borealis switched to a still gradient", err);
      fallback();
    }
  }

  // --------------------------------------------------------------------------
  // 5. ACT IIb — Conversational Cadence: Voice Wave, Teal Morph, Gmail Live
  // --------------------------------------------------------------------------
  const voiceCanvas = document.getElementById("voice-wave-canvas");
  const vpToggle = document.getElementById("vp-toggle");
  const vpBurst = document.getElementById("vp-burst");
  const voiceStatus = document.getElementById("voice-status");
  const voiceCtx = voiceCanvas.getContext("2d");
  const voiceRim = document.getElementById("voice-rim");
  const voicePill = voiceRim.parentElement;
  let phrase = 0, lastVoiceTick = 0, sending = false, voiceTurn = .17;
  let sendStart = 0;

  function drawVoice(ts) {
    let playing = vpToggle.getAttribute("aria-pressed") === "true";
    if (playing && !motion.matches) {
      const advance = Math.min(64, ts - (lastVoiceTick || ts)) * .036;
      phrase += advance;
      voiceTurn = sending ? sendStart + Math.min(1,(phrase-16)/76) : voiceTurn + advance/111;
    }
    lastVoiceTick = ts;
    if (sending && (phrase >= 92 || motion.matches)) {
      playing = sending = false;
      vpToggle.setAttribute("aria-pressed", "false");
      voiceStatus.textContent = "Example sent";
      phrase = 0;
    }
    const f = !playing ? 1786 : motion.matches ? 1807 : 1786 + phrase % 111;
    voiceCtx.clearRect(0,0,1040,208);
    Interaction.wave(voiceCtx, f, 520,104,1040);
    const ctx = promptContext(voiceRim);
    if (playing) {
      const w = voicePill.clientWidth, h = voicePill.clientHeight;
      ctx.translate(voiceRim.clientWidth/2,voiceRim.clientHeight/2);
      Interaction.voiceRim(ctx,w,h,Math.min(.072*w,h/2),motion.matches ? .36 : voiceTurn);
    }
    return playing;
  }
  const refreshVoice = onStage(voiceCanvas, drawVoice);
  new ResizeObserver(refreshVoice).observe(voicePill);
  function startPhrase(play, submit) {
    sendStart = voiceTurn;
    sending = submit;
    phrase = submit ? 16 : 0;
    lastVoiceTick = 0;
    vpToggle.setAttribute("aria-pressed",String(play));
    voiceStatus.textContent = submit ? "Sending example…" : "";
    refreshVoice();
  }
  vpToggle.addEventListener("click", () => startPhrase(vpToggle.getAttribute("aria-pressed") !== "true",false));
  vpBurst.addEventListener("click", () => startPhrase(true,true));

  // The compact demo advances only on request. All progress values are local examples.
  const tealCanvas = document.getElementById("teal-morph-canvas");
  const tpPctEl = document.getElementById("tp-pct");
  const tpBoostBtn = document.getElementById("tp-boost-btn");
  const steps = [1541,1590,1650];
  let step = 0, since = null;
  const refreshPlan = onStage(tealCanvas, now => {
    const ctx = tealCanvas.getContext("2d");
    ctx.clearRect(0,0,480,480);
    ctx.save(); ctx.translate(240,240);
    if (step === steps.length) {
      ctx.strokeStyle = "#86ffe0"; ctx.lineWidth = 14; ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(-87,0); ctx.lineTo(-18,64); ctx.lineTo(90,-66); ctx.stroke();
      ctx.restore(); return false;
    }
    since ??= now;
    const target = steps[step];
    const frame = motion.matches ? target : Math.min(target,(steps[step-1] ?? 1537)+(now-since)*0.06);
    if (frame >= 1602) ctx.scale(1.4,1.4);
    Surfaces.plan(ctx,frame); ctx.restore();
    return frame < target;
  });
  function setProgress(index) {
    step = index; since = null;
    const done = step === steps.length;
    tpPctEl.textContent = `${done ? 100 : Surfaces.planPose(steps[step]).percent}% complete`;
    tpBoostBtn.textContent = done ? "Plan again" : "Continue planning";
    refreshPlan();
  }
  tpBoostBtn.addEventListener("click", () => {
    setProgress((step+1) % (steps.length+1));
    Sound.chime(610,0.25,0.04);
  });

  // Gemini Live in Gmail phase transitions + Cadence Tab Controller
  const gmailStage = document.getElementById("gmail-live-stage");
  const cadTabs = Array.from(document.querySelectorAll(".cad-tab"));
  const mailPlay = document.getElementById("mail-play");
  const glReplayBtn = document.getElementById("gl-replay-btn");
  const phases = [[2047,"inbox"],[2072,"opening"],[2158,"greeting"],[2232,"transcript"],
    [2332,"review"],[2365,"scan"],[2399,"responding"],[2466,"receding"]];
  let mailFrame = 2047, mailTick = 0, mailPlaying = false, inspectedMail = false;
  function mailPhase(phase) {
    if (gmailStage.dataset.phase === phase) return;
    gmailStage.dataset.phase = phase;
    cadTabs.forEach(tab => {
      const on = tab.dataset.cadence === (phase === "review" ? "scan" : phase);
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-pressed", String(on));
    });
    document.getElementById("gl-status").textContent = phase === "review" ? "Reviewing your request" : "Scanning your inbox";
  }
  function mailPlayback(playing) {
    mailTick = 0;
    mailPlaying = playing;
    mailPlay.dataset.playing = String(playing);
    mailPlay.textContent = playing ? "Pause conversation" : mailFrame > 2047 && mailFrame < 2466 ? "Continue conversation" : "Play conversation";
    if (playing) refreshMail();
  }
  const questionLine = document.getElementById("gl-user-q");
  const answerLine = document.querySelector("#gl-ai-a span:last-child");
  const questionText = questionLine.textContent, answerText = answerLine.textContent;
  function typeLine(el, text, progress) {
    const str = text.slice(0,Math.ceil(text.length*progress));
    if (str !== el.textContent) el.textContent = str;
  }
  const refreshMail = onStage(gmailStage, ts => {
    if (!mailPlaying) return false;
    mailFrame = motion.matches ? 2466 : mailFrame + Math.min(64,ts-(mailTick || ts))*.06;
    mailTick = ts;
    const [,phase] = phases.findLast(([f]) => f <= mailFrame);
    mailPhase(phase);
    if (phase === "transcript") typeLine(questionLine,questionText,Energy.unit(mailFrame,2232,2286));
    if (phase === "responding") typeLine(answerLine,answerText,Energy.unit(mailFrame,2397,2445));
    if (phase === "receding") { typeLine(answerLine,answerText,1); mailPlayback(false); }
    return mailPlaying;
  });
  function inspectMail(phase) {
    inspectedMail = true;
    mailFrame = 2047;
    mailPlayback(false);
    typeLine(questionLine,questionText,1); typeLine(answerLine,answerText,1);
    mailPhase(phase);
  }
  function playMail() {
    inspectedMail = true;
    mailFrame = 2047;
    mailPlayback(true);
  }
  mailPlay.addEventListener("click", () => {
    inspectedMail = true;
    if (mailFrame >= 2466) mailFrame = 2047;
    mailPlayback(!mailPlaying);
  });
  cadTabs.forEach(tab => tab.addEventListener("click", () => inspectMail(tab.dataset.cadence)));
  glReplayBtn.addEventListener("click", playMail);
  document.getElementById("gl-reset-btn").addEventListener("click", () => inspectMail("greeting"));
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!motion.matches && !inspectedMail) playMail();
  }, {threshold:.5}).observe(gmailStage);

  // 6. ACT III — Products Light Bento (v2) & Dark Constellation (v0 f_012-14)
  // --------------------------------------------------------------------------
  const further = document.getElementById("further-toggle");
  further.addEventListener("click", () => {
    const examples = document.getElementById(further.getAttribute("aria-controls"));
    examples.hidden = !examples.hidden;
    further.setAttribute("aria-expanded", String(!examples.hidden));
  });

  // Search
  const tileAiMode = document.getElementById("tile-aimode");
  const aiModePill = document.getElementById("aimode-pill");
  const amcCollapse = document.getElementById("amc-collapse");
  const amcSend = document.getElementById("amc-send");
  const amcInput = document.getElementById("amc-input");
  const amcBar = document.getElementById("aimode-composer");
  const amcStatus = tileAiMode.querySelector(".search-answer");
  const storyTopics = [
    [/flight|ticket|booking|gmail|机票|航班|邮件/i, "mail-story", "Open the booking", PRESET_REPLIES.flight.text],
    [/pack|bag|行李|装备/i, "light-in-motion", "Packing list", "Pack warm layers, gloves and a headlamp for a night outside."],
    [/trip|itinerary|fairbanks|plan|行程|规划/i, "itinerary", "View the itinerary", PRESET_REPLIES.itinerary.text],
    [/aurora|lights?|sky|green|alaska|photo|circle|极光|天空|阿拉斯加|照片/i, "circle-story", "Explore the photo", "The green ribbon is the aurora borealis. Circle a detail to explore the scene."],
    [/voice|audio|sound|speak|语音|声音/i, "voice-story", "Try voice", "Follow a spoken phrase as it turns from dots into bars."],
    [/color|colour|颜色|色彩/i, "act-colors", "Explore color", "Mix two colors and watch the overlap change."],
    [/icon|logo|mark|图标|标志/i, "act-icons", "See the marks", "Explore the shapes behind the product icons."],
  ];
  amcInput.addEventListener("input", () => amcStatus.replaceChildren());
  function setSearchMode(open) {
    tileAiMode.dataset.expanded = String(open);
    aiModePill.setAttribute("aria-expanded", String(open));
    amcBar.hidden = !open;
    amcInput.placeholder = open ? "Ask anything" : "";
    amcInput.setAttribute("aria-label", open ? "Ask AI Mode" : "Search");
    amcStatus.replaceChildren();
    (open ? amcInput : aiModePill).focus({preventScroll:true});
    Sound.chime(open ? 587 : 440, 0.2, 0.035);
  }
  aiModePill.addEventListener("click", () => setSearchMode(true));
  amcCollapse.addEventListener("click", () => setSearchMode(false));
  tileAiMode.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape" && !amcBar.hidden) setSearchMode(false);
    if (event.target === amcInput && event.key === "Enter") {
      if (amcBar.hidden) setSearchMode(true);
      else amcSend.click();
    }
  });
  amcSend.addEventListener("click", () => {
    if (!amcInput.value.trim()) return amcInput.focus();
    const matches = storyTopics.filter(([pattern]) => pattern.test(amcInput.value));
    const answer = document.createElement("div");
    answer.textContent = Trip.answer(amcInput.value)?.text || matches[0]?.[3] || "No matching topic in this story. Try one of these examples.";
    amcStatus.replaceChildren(answer);
    for (const [, id, label] of matches.length ? matches : storyTopics.slice(0, 3)) {
      const link = document.createElement("a");
      link.href = `#${id}`;
      link.textContent = label;
      amcStatus.append(link);
    }
  });
  onStage(aiModePill, ts => {
    // The white gap travels with the reflection. The lens itself never rotates.
    const phase = motion.matches ? 0 : (1 - Math.cos(ts / 1010)) / 2;
    aiModePill.style.setProperty("--glint", `${-114 * phase}deg`);
  });

  // Tile 2: Luminous Arrow Launch
  const arrowPill = document.getElementById("luminous-arrow-pill");
  if (arrowPill) {
    arrowPill.setAttribute("aria-label","View trip summary");
    arrowPill.addEventListener("click", () => {
      trip.plan();
      arrowPill.classList.remove("launching");
      void arrowPill.offsetWidth;
      arrowPill.classList.add("launching");
      Sound.chime(660, 0.22, 0.04);
    });
  }

  // Tile 3: Workspace Trio
  document.querySelectorAll(".ws-app").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      btn.classList.remove("pulsing");
      void btn.offsetWidth;
      btn.classList.add("pulsing");
      Sound.chime(480 + idx * 90, 0.24, 0.04);
      if (btn.dataset.app === "gmail") trip.watch();
      if (btn.dataset.app === "calendar") trip.plan();
      if (btn.dataset.app === "chat") document.querySelector(".gp-ib-txt").focus();
    });
  });

  // Tile 4: Gemini Phone Aura Moods
  const gpAurora = document.getElementById("gp-aurora");
  document.querySelectorAll(".gp-mood").forEach((m) => {
    m.addEventListener("click", () => {
      document.querySelectorAll(".gp-mood").forEach((x) => x.classList.remove("active"));
      m.classList.add("active");
      if (gpAurora) gpAurora.dataset.aura = m.dataset.aura;
      Sound.chime(540, 0.22, 0.035);
    });
  });

  const compactInput = document.querySelector(".gp-ib-txt");
  const compactAnswer = document.querySelector(".gp-greet");
  function setQuestion(text) {
    compactInput.value = text;
    compactInput.focus();
    compactAnswer.classList.remove("answered");
    compactAnswer.textContent = "What can I help with, Ryan?";
  }
  document.querySelector(".gp-menu").addEventListener("click",trip.plan);
  document.querySelector(".gp-edit").addEventListener("click",() => setQuestion(""));
  document.querySelector(".gp-ib-plus").addEventListener("click",() => setQuestion("What should I pack?"));
  document.querySelector(".gp-ib-ic").addEventListener("click",() => setQuestion(voiceQuestion));
  document.querySelectorAll(".gp-kb-row button").forEach(key => key.addEventListener("click",() => {
    if (compactInput.value.length < compactInput.maxLength) setQuestion(compactInput.value+key.textContent.toLowerCase());
  }));
  for (const [selector,output] of [[".gp-input-bar",compactAnswer],[".hugo-bar",document.querySelector(".hugo-title")]]) {
    const form = document.querySelector(selector);
    form.addEventListener("submit",event => {
      event.preventDefault();
      const input = form.querySelector("input");
      if (!input.value.trim()) return input.focus();
      output.classList.add("answered");
      output.textContent = tripReply(input.value).text;
      output.scrollTop = 0;
    });
  }
  const ssStatusText = document.getElementById("ss-status-text");
  const topics = document.querySelectorAll(".ss-tabs button");
  let topic = 0, ssIdx = 0;
  function pickTopic(i) {
    topic = i; ssIdx = 0;
    topics.forEach((button,n) => button.setAttribute("aria-pressed",String(n===i)));
    document.querySelector(".ss-query").textContent = ["When is my flight?","What’s left to pack?","What’s on my itinerary?"][i];
    ssStatusText.textContent = "Personalizing";
  }
  topics.forEach((button,i) => button.addEventListener("click",() => pickTopic(i)));
  document.querySelector(".ss-x").addEventListener("click",() => pickTopic(0));
  document.getElementById("ss-status-pill").addEventListener("click",() => {
    if (++ssIdx === 2) { [trip.watch,trip.packing,trip.plan][topic](); pickTopic(topic); }
    else ssStatusText.textContent = "View result";
    Sound.chime(560, 0.2, 0.035);
  });

  // Tile 6b: Interactive Circle to Search (v0 f_033 + v2 right tile)
  const ctsSheet = document.getElementById("cts-sheet");
  const ctsDraw = document.getElementById("cts-draw-layer");
  const ctsFinder = document.getElementById("cts-finder");
  const ctsAutoBtn = document.getElementById("cts-auto-btn");

  let ctsTrail = [];
  let ctsDrawing = false, lassoFrame = 0, activePointer = null;
  function stopLasso() {
    cancelAnimationFrame(lassoFrame);
    lassoFrame = 0;
    activePointer = null;
    ctsDrawing = false;
    ctsTrail = [];
    renderCtsTrail();
  }
  function renderCtsTrail() {
    if (!ctsDraw) return;
    const dctx = ctsDraw.getContext("2d");
    dctx.clearRect(0, 0, ctsDraw.width, ctsDraw.height);
    Interaction.trail(dctx, ctsTrail, ctsDraw.width);
  }
  function clearSelection() {
    stopLasso();
    ctsFinder.classList.remove("locked");
    delete ctsSheet.dataset.subject;
    for (const pick of photoPicks) pick.setAttribute("aria-pressed","false");
    ctsSheet.setAttribute("aria-hidden","true");
    ctsAutoBtn.textContent = "Play the gesture";
  }
  document.getElementById("cts-reset").addEventListener("click", () => {
    clearSelection(); ctsAutoBtn.focus({preventScroll:true});
  });
  document.getElementById("circle-story").addEventListener("keydown", e => {
    if (e.key === "Escape" && liveExample.hidden) clearSelection();
  });

  const photoPicks = document.querySelectorAll("[data-detail]");
  const photoNotes = {
    aurora: "The green curtains in the sky are the aurora borealis, also known as the northern lights.",
    hiker: "A hiker stands at the water’s edge. Follow the narrow beam from their headlamp up into the sky.",
    trees: "Spruce trees frame the right edge. Their silhouettes give the curtain of light a sense of scale.",
    lake: "A layer of mist floats above the lake, just below the green light on the horizon.",
    sky: "Faint stars show through the dark blue sky. Try circling the green band to their left.",
  };
  for (const pick of photoPicks) pick.addEventListener("click", () => {
    setLive(false); clearSelection();
    const [x,y,rx,ry] = {aurora:[.32,.32,.24,.21],trees:[.86,.44,.115,.23],hiker:[.485,.87,.092,.112]}[pick.dataset.detail];
    ctsTrail = Array.from({length:48},(_,i) => ({
      x:(x+rx*Math.cos(i*Math.PI/24))*ctsDraw.width,y:(y+ry*Math.sin(i*Math.PI/24))*ctsDraw.height,
    }));
    lockCtsBoxFromTrail();
  });
  function lockCtsBoxFromTrail() {
    if (!ctsTrail.length) return;
    const box = Interaction.photoSelection(ctsTrail,ctsDraw.width,ctsDraw.height);
    for (const prop of ["left","top","width","height"]) ctsFinder.style[prop] = `${box[prop]*100}%`;
    ctsSheet.dataset.subject = box.subject;
    ctsSheet.classList.toggle("above",box.top+box.height/2>.56);
    ctsSheet.querySelector("p").textContent = photoNotes[box.subject];
    for (const pick of photoPicks) pick.setAttribute("aria-pressed",String(pick.dataset.detail===box.subject));
    ctsFinder.classList.add("locked");
    ctsSheet.setAttribute("aria-hidden","false");
    ctsAutoBtn.textContent = "Replay the gesture";
    stopLasso();
  }

  // This is a local state preview. No camera or microphone is requested.
  const liveToggle = document.getElementById("live-toggle");
  const liveExample = document.getElementById("live-example");
  const liveCaption = document.getElementById("live-caption");
  function setLive(active) {
    if (active) {
      stopLasso();
      liveCaption.textContent = photoNotes[ctsSheet.dataset.subject] || "What makes the sky turn green?";
    }
    ctsSheet.hidden = active;
    ctsFinder.hidden = active;
    liveExample.hidden = !active;
    liveToggle.setAttribute("aria-pressed",String(active));
    liveToggle.textContent = active ? "Back to photo" : "Preview Live";
    ctsDraw.parentElement.inert = active;
  }
  liveToggle.addEventListener("click", () => setLive(liveExample.hidden));
  liveExample.addEventListener("keydown", e => {
    if (e.key === "Escape") { setLive(false); liveToggle.focus({preventScroll:true}); }
  });
  for (const control of liveExample.querySelectorAll("[data-live]")) {
    control.addEventListener("click", () => {
      const active = control.getAttribute("aria-pressed") !== "true";
      control.setAttribute("aria-pressed",String(active));
      if (control.dataset.live === "text") liveCaption.hidden = !active;
      if (control.dataset.live === "mute") liveExample.classList.toggle("muted",active);
      if (control.dataset.live === "video") liveExample.classList.toggle("no-video",!active);
    });
  }
  function runAutoCircleToSearch() {
    setLive(false);
    clearSelection();
    const started = performance.now();
    function tick(ts) {
      const f = motion.matches ? 1915 : 1878 + (ts-started)*.023;
      ctsTrail = Interaction.lasso(f,ctsDraw.width,ctsDraw.height);
      renderCtsTrail();
      if (f < 1915) lassoFrame = requestAnimationFrame(tick);
      else lockCtsBoxFromTrail();
    }
    lassoFrame = requestAnimationFrame(tick);
  }

  if (ctsDraw) {
    const toCanvasPt = (e) => {
      const r = ctsDraw.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * ctsDraw.width, y: ((e.clientY - r.top) / r.height) * ctsDraw.height };
    };
    ctsDraw.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || ctsDrawing) return;
      clearSelection();
      activePointer = e.pointerId;
      ctsDrawing = true;
      ctsTrail = [toCanvasPt(e)];

      ctsDraw.setPointerCapture(e.pointerId);
    });
    ctsDraw.addEventListener("pointermove", (e) => {
      if (activePointer !== e.pointerId) return;
      ctsTrail.push(toCanvasPt(e));
      renderCtsTrail();
    });
    for (const type of ["pointercancel","lostpointercapture"]) ctsDraw.addEventListener(type, e => {
      if (activePointer === e.pointerId) stopLasso();
    });
    ctsDraw.addEventListener("pointerup", e => {
      if (activePointer !== e.pointerId) return;
      ctsTrail.push(toCanvasPt(e));
      lockCtsBoxFromTrail();
    });
  }
  ctsAutoBtn.addEventListener("click", runAutoCircleToSearch);
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!liveExample.hidden || ctsDrawing || lassoFrame || ctsFinder.classList.contains("locked")) return;
    if (motion.matches) {
      ctsTrail = Interaction.lasso(1909,ctsDraw.width,ctsDraw.height);
      renderCtsTrail();
    } else runAutoCircleToSearch();
  }, {threshold: .55}).observe(ctsDraw);


  // Dark-Mode Floating AI Constellation (v0 f_012 - f_014)
  const m3Slider = document.getElementById("m3-pill-slider");
  const m3Fill = document.getElementById("m3-slider-fill");
  const m3Div = document.getElementById("m3-slider-divider");
  if (m3Slider && m3Fill && m3Div) {
    let sliding = false;
    function setSlider(clientX) {
      const r = m3Slider.getBoundingClientRect();
      setIntensity((clientX - r.left) / r.width * 100);
    }
    function setIntensity(value) {
      const pct = Math.max(18, Math.min(92, value));
      m3Fill.style.width = `${pct}%`;
      m3Div.style.left = `calc(${pct}% + 4px)`;
      document.documentElement.style.setProperty("--energy-intensity", (pct / 100).toFixed(2));
      m3Slider.setAttribute("aria-valuenow", String(Math.round(pct)));
    }
    setIntensity(72);
    document.querySelector('[data-action="energy"]').addEventListener("click",() => setIntensity(+m3Slider.getAttribute("aria-valuenow") > 70 ? 18 : 92));
    m3Slider.addEventListener("keydown", e => {
      const current = Number(m3Slider.getAttribute("aria-valuenow"));
      const values = {Home:18, End:92, ArrowRight:current+2, ArrowUp:current+2, ArrowLeft:current-2, ArrowDown:current-2};
      if (Object.hasOwn(values,e.key)) { e.preventDefault(); setIntensity(values[e.key]); }
    });
    m3Slider.addEventListener("pointercancel", () => { sliding = false; });
    m3Slider.addEventListener("pointerdown", (e) => { sliding = true; setSlider(e.clientX); m3Slider.setPointerCapture(e.pointerId); });
    m3Slider.addEventListener("pointermove", (e) => { if (sliding) setSlider(e.clientX); });
    m3Slider.addEventListener("pointerup", () => { sliding = false; });
  }

  const constRippleCanvas = document.getElementById("const-ripple-canvas");
  const ripples = [];
  if (constRippleCanvas) {
    const rctx = constRippleCanvas.getContext("2d");
    function resizeRipples() {
      const rect = constRippleCanvas.getBoundingClientRect();
      constRippleCanvas.width = rect.width || 800;
      constRippleCanvas.height = rect.height || 430;
    }
    new ResizeObserver(resizeRipples).observe(constRippleCanvas);
    function spawnRipple(source) {
      if (!motion.matches) { ripples.push({ r: 46, alpha: 0.9, source }); refreshRipples(); }
      Sound.chime(520, 0.32, 0.045);
    }
    const stage = document.getElementById("const-stage");
    const orb = document.getElementById("const-orb");
    const feedback = document.getElementById("const-feedback");
    const localImage = document.getElementById("orb-file");
    let imageURL;
    localImage.addEventListener("change", () => {
      const file = localImage.files[0];
      if (!file || !["image/png","image/jpeg","image/webp"].includes(file.type)) return;
      if (imageURL) URL.revokeObjectURL(imageURL);
      imageURL = URL.createObjectURL(file);
      orb.style.background = `center / cover url("${imageURL}")`;
      feedback.textContent = `Local preview · ${file.name}`;
    });
    function toggle(button) {
      const active = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed",String(active));
      return active;
    }
    const actions = {
      create:trip.create, templates:trip.generate, project:trip.plan,
      tune:() => m3Slider.focus(),
      entrance:() => { if (!motion.matches) orb.animate([{opacity:0,scale:'.65'},{opacity:1,scale:'1'}],{duration:700,easing:'ease-out'}); },
      favorite:el => { feedback.textContent = toggle(el) ? "Trip marked as a favorite" : "Removed from favorites"; },
      microphone:() => setQuestion(voiceQuestion),
      loading:el => { el.style.animationPlayState = toggle(el) ? "paused" : "running"; },
      image:() => localImage.click(),
      animate:el => {
        const active = toggle(el);
        stage.classList.toggle("pulsing",active);
        feedback.textContent = active ? "Pulse on" : "Pulse off";
      },
      generate:trip.generate,
    };
    stage.querySelectorAll("button").forEach(el => el.addEventListener("click", () => {
      feedback.textContent = el.getAttribute("aria-label") || el.textContent.trim();
      spawnRipple(el);
      actions[el.dataset.action]?.(el);
    }));

    function drawRipples() {
      const cw = constRippleCanvas.width, ch = constRippleCanvas.height;
      rctx.clearRect(0, 0, cw, ch);
      if (!ripples.length) return false;
      const stage = constRippleCanvas.getBoundingClientRect();
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const box = rp.source.getBoundingClientRect();
        rp.r += 5.5;
        rp.alpha *= 0.965;
        if (rp.alpha < 0.02) { ripples.splice(i, 1); continue; }
        rctx.beginPath();
        rctx.arc(box.x - stage.x + box.width/2, box.y - stage.y + box.height/2, rp.r, 0, Math.PI * 2);
        rctx.strokeStyle = `rgba(121, 200, 255, ${rp.alpha.toFixed(3)})`;
        rctx.lineWidth = 2.5;
        rctx.stroke();
      }
    }
    const refreshRipples = onStage(constRippleCanvas, drawRipples);
  }

  // --------------------------------------------------------------------------
  // 7. ACT IV — Color Lab: Hue-Shifted Pills, Spectral Wheel, Draggable 1+1=3
  // --------------------------------------------------------------------------
  const fourPills = document.getElementById("four-pills");
  const pillsReadout = document.getElementById("pills-token-readout");
  document.querySelectorAll(".pm-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pm-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      fourPills.dataset.cmode = btn.dataset.cmode;
      const tints = {blue:"#99c2ff", red:"#fca6a4", yellow:"#fee792", green:"#8ad9b1"};
      fourPills.querySelectorAll(".v-pill-card").forEach(card => {
        const stops = card.dataset.tokens.match(/#[a-f0-9]{6}/gi);
        const values = btn.dataset.cmode === "linear" ? [stops[0], tints[card.dataset.hue]] : stops;
        card.querySelector(".v-pill-hex").textContent = [values[0], values.at(-1)].join(" → ");
        card.querySelector(".v-pill-dot").style.background = values.at(-1);
      });
      document.querySelectorAll(".pm-btn").forEach(b => b.setAttribute("aria-pressed",String(b === btn)));
      if (pillsReadout) {
        pillsReadout.textContent = btn.dataset.cmode === "linear"
          ? "Tint · a lighter version of the same base"
          : "Hue shift · change hue as the ramp brightens";
      }
      Sound.chime(btn.dataset.cmode === "hueshift" ? 620 : 380, 0.24, 0.04);
    });
  });
  document.querySelectorAll(".v-pill-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (pillsReadout) pillsReadout.textContent = fourPills.dataset.cmode === "linear"
        ? card.querySelector(".v-pill-hex").textContent : card.dataset.tokens;
      Sound.chime(560, 0.2, 0.035);
    });
  });

  // Spectral Chromatic Ring + 12 Orbiting Droplets (v0 f_008)
  const ringCanvas = document.getElementById("spectral-ring-canvas");
  if (ringCanvas) {
    const sctx = ringCanvas.getContext("2d");
    function drawRing(f) {
      sctx.clearRect(0,0,320,320);
      Energy.orbit(sctx,160,160,f,0.335);
    }
    drawRing(430);
    ringCanvas.addEventListener("click", () => {
      playStudy(ringCanvas,390,454,drawRing);
      Sound.chord([523.25, 659.25, 783.99]);
    });
  }

  // Interactive Draggable "1 + 1 = 3" Chromatic Intersection Lab (img3.webp)
  const opoSvgs = Array.from(document.querySelectorAll(".opo-svg"));
  const opoState = opoSvgs.map((svg) => ({
    svg,
    circ: svg.querySelector(".opo-circ"),
    ix: svg.querySelector(".opo-ix"),
    cx: 122,
    cy: 100,
    tx: 122,
    ty: 100,
    dragging: false,
  }));

  function setPairPos(st, x, y) {
    st.cx = Math.max(52, Math.min(168, x));
    st.cy = Math.max(52, Math.min(130, y));
    st.circ.setAttribute("cx", st.cx.toFixed(1));
    st.circ.setAttribute("cy", st.cy.toFixed(1));
    st.ix.setAttribute("cx", st.cx.toFixed(1));
    st.ix.setAttribute("cy", st.cy.toFixed(1));
  }

  opoState.forEach((st) => {
    const toSvgPt = (e) => {
      const point = new DOMPoint(e.clientX,e.clientY);
      return point.matrixTransform(st.svg.getScreenCTM().inverse());
    };
    st.svg.addEventListener("pointerdown", (e) => {
      st.dragging = true;
      const pt = toSvgPt(e);
      st.tx = pt.x; st.ty = pt.y;
      setPairPos(st, pt.x, pt.y);
      st.svg.setPointerCapture(e.pointerId);
      Sound.chime(500, 0.16, 0.03);
    });
    st.svg.addEventListener("pointermove", (e) => {
      if (!st.dragging) return;
      const pt = toSvgPt(e);
      st.tx = pt.x; st.ty = pt.y;
      setPairPos(st, pt.x, pt.y);
    });
    st.svg.addEventListener("lostpointercapture", () => {
      st.dragging = false;
      st.tx = st.cx; st.ty = st.cy;
    });
  });

  function animateOpo() {
    for (const st of opoState) {
      if (!st.dragging && (Math.abs(st.tx - st.cx) > 0.2 || Math.abs(st.ty - st.cy) > 0.2)) {
        const t = motion.matches ? 1 : 0.14;
        setPairPos(st, Energy.mix(st.cx, st.tx, t), Energy.mix(st.cy, st.ty, t));
      }
    }
  }
  onStage(document.getElementById("one-plus-one-lab"), animateOpo);

  const btnOpoCollide = document.getElementById("opo-collide");
  const btnOpoSeparate = document.getElementById("opo-separate");
  if (btnOpoCollide) {
    btnOpoCollide.addEventListener("click", () => {
      opoState.forEach((st) => { st.tx = 92; st.ty = 82; });
      Sound.chord([523.25, 659.25, 783.99]);
    });
  }
  if (btnOpoSeparate) {
    btnOpoSeparate.addEventListener("click", () => {
      opoState.forEach((st) => { st.tx = 168; st.ty = 130; });
      Sound.chime(360, 0.22, 0.035);
    });
  }

  // --------------------------------------------------------------------------
  // 8. One painter for the small icons, inspectable marks and final cuts.
  function drawMark(canvas,name,progress=1) {
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    ctx.clearRect(0,0,size,size);
    Marks.draw(ctx,name,size/2,size/2,size*.86,progress);
  }
  document.querySelectorAll("canvas[data-mark]").forEach(canvas => drawMark(canvas,canvas.dataset.mark));

  // Restartable demonstrations share the same frame clock and resting poses as the study player.
  const playing = new Map();
  function playStudy(canvas, start, end, draw, speed = 1) {
    cancelAnimationFrame(playing.get(canvas));
    const origin = performance.now();
    function tick(ts) {
      const frame = motion.matches ? end : Math.min(end, start + Math.floor(Math.max(0,ts-origin)*0.06*speed));
      draw(frame);
      if (frame < end) playing.set(canvas, requestAnimationFrame(tick));
      else playing.delete(canvas);
    }
    tick(origin);
  }
  const chatStudy = document.getElementById("chat-study");
  const drawChat = frame => Studies.draw(chatStudy.getContext("2d"),frame);
  drawChat(2535);
  function replayChat() { playStudy(chatStudy,2525,2572,drawChat,0.55); }

  const macroChat = document.getElementById("macro-chat");
  macroChat.addEventListener("click", replayChat);
  document.getElementById("smile-play").addEventListener("click",replayChat);
  const centerGrid = document.getElementById("ib-center-grid");
  const icInspector = document.getElementById("ic-inspector-badge");
  const markLarge = document.getElementById("mark-large");
  const btnIconWave = document.getElementById("btn-icon-wave");
  const iconPanel = document.getElementById("icons-bento");
  const markModes = iconPanel.querySelectorAll(".mark-modes button");
  const marks = Object.keys(Marks.notes);
  let markIndex = 1, cycling = false, markAge = 0, markLast = 0;
  function showIcon(next) {
    markIndex = next;
    const name = marks[markIndex];
    icInspector.firstElementChild.textContent = name;
    icInspector.lastElementChild.textContent = Marks.notes[name];
    Array.from(centerGrid.children).forEach((el,i) => el.setAttribute("aria-pressed",String(i === markIndex)));
    markAge = 0; markLast = 0;
    drawMark(markLarge,name);
  }
  function setCycling(on) {
    cycling = on;
    btnIconWave.textContent = on ? "Pause icons" : motion.matches ? "Next icon" : "Play the icons";
  }
  const refreshMark = onStage(markLarge,ts => {
    markAge += Math.min(60,ts-(markLast || ts)); markLast = ts;
    if (motion.matches) { setCycling(false); drawMark(markLarge,marks[markIndex]); return false; }
    if (cycling && markAge >= 1400) showIcon((markIndex+1)%marks.length);
    if (markAge < 660) drawMark(markLarge,marks[markIndex],Energy.unit(markAge,0,585));
    return cycling || markAge<610;
  });
  marks.forEach((name,i) => {
    const button=document.createElement("button");
    button.type="button"; button.setAttribute("aria-label",name); button.title=name;
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=160; canvas.setAttribute("aria-hidden","true");
    button.append(canvas); centerGrid.append(button); drawMark(canvas,name);
    button.addEventListener("click", () => { setCycling(false); showIcon(i); refreshMark(); });
  });
  showIcon(1); setCycling(false);
  function runBioluminescentWave() {
    if (motion.matches) showIcon((markIndex+1)%marks.length);
    else { setCycling(!cycling); if (cycling) showIcon((markIndex+1)%marks.length); }
    refreshMark();
  }
  btnIconWave.addEventListener("click", runBioluminescentWave);
  for (const mode of markModes) {
    mode.addEventListener("click", () => {
      iconPanel.dataset.view = mode.dataset.view;
      for (const option of markModes) option.setAttribute("aria-pressed", String(option === mode));
    });
  }

  // 9. ACT VI — Wordmark Evolution (v4_sheet.png) & Fluid Gradient G Finale
  // --------------------------------------------------------------------------
  const WORDMARK_ERAS = [
    { year: "1998", name: "3D Extruded Perspective · Early Stanford Prototype", cls: "wm-era-0", letters: [["G","#dc1c13"],["o","#8e120c"],["o","#1924f5"],["g","#19d414"],["l","#f5df18"],["e","#dc1c13"]] },
    { year: "1998", name: "Baskerville Bold · Green-First Serif", cls: "wm-era-1", letters: [["G","#29a823"],["o","#d8281c"],["o","#ebc110"],["g","#1b5ed4"],["l","#29a823"],["e","#d8281c"]] },
    { year: "1999", name: "Catull Serif · Beveled Google!", cls: "wm-era-2", letters: [["G","#1d58d8"],["o","#d82418"],["o","#e9b90c"],["g","#1d58d8"],["l","#209e24"],["e","#d82418"],["!","#1d58d8"]] },
    { year: "2010", name: "Flat Catull · Lightened Classic Serif", cls: "wm-era-3", letters: [["G","#1963e8"],["o","#db3226"],["o","#f4b400"],["g","#1963e8"],["l","#0f9d58"],["e","#db3226"]] },
    { year: "2015", name: "Product Sans · Geometric Flat Mark", cls: "wm-era-4", letters: [["G","#4285f4"],["o","#ea4335"],["o","#fbbc05"],["g","#4285f4"],["l","#34a853"],["e","#ea4335"]] },
    { year: "2026", name: "AI era", cls: "wm-era-5", letters: [["G","#2f84fd"],["o","#fb3f3b"],["o","#fcbc00"],["g","#2f84fd"],["l","#01af57"],["e","#fb3f3b"]] },
  ];

  const wmDisplay = document.getElementById("wm-display");
  const wmYear = document.getElementById("wm-year-badge");
  const wmEraName = document.getElementById("wm-era-name");
  const wmWrap = document.getElementById("wm-canvas-wrap");
  const wmXraySvg = document.getElementById("wm-xray-overlay");
  const wmSteps = Array.from(document.querySelectorAll(".wmt-step"));
  let currentEra = 5;

  function syncWordmarkXray() {
    if (!wmXraySvg || !wmWrap || !wmDisplay) return;
    const wr = wmWrap.getBoundingClientRect();
    const spans = Array.from(wmDisplay.querySelectorAll("span"));
    if (!wr.width || !spans.length) return;
    const w = wr.width, h = wr.height;
    wmXraySvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const boxes = spans.map((sp) => {
      const r = sp.getBoundingClientRect();
      return {
        ch: sp.textContent,
        color: sp.style.color || "#3186ff",
        x: r.left - wr.left,
        y: r.top - wr.top,
        w: r.width,
        h: r.height,
      };
    });
    const first = boxes[0];
    const last = boxes[boxes.length - 1];
    const capY = first.y + first.h * 0.21;
    const xHeightY = first.y + first.h * 0.42;
    const baseY = first.y + first.h * 0.77;
    const padX = Math.max(16, first.x - 48);
    const endX = Math.min(w - 36, last.x + last.w + 48);

    let svg = `
      <line x1="${padX}" y1="${capY.toFixed(1)}" x2="${endX}" y2="${capY.toFixed(1)}" stroke="#3186ff" stroke-width="1" stroke-dasharray="4 4" opacity="0.55"/>
      <line x1="${padX}" y1="${xHeightY.toFixed(1)}" x2="${endX}" y2="${xHeightY.toFixed(1)}" stroke="#01af57" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>
      <line x1="${padX}" y1="${baseY.toFixed(1)}" x2="${endX}" y2="${baseY.toFixed(1)}" stroke="#fc423f" stroke-width="1" stroke-dasharray="4 4" opacity="0.55"/>
      <text x="${padX}" y="${(capY - 10).toFixed(1)}" fill="#2b6be0" font-family="JetBrains Mono,monospace" font-size="11">${w < 520 ? "CAP HEIGHT" : "CAP HEIGHT · APPROXIMATE GUIDE"}</text>
      <text x="${padX}" y="${(baseY + 48).toFixed(1)}" fill="#d93025" font-family="JetBrains Mono,monospace" font-size="11">${w < 700 ? "BASELINE" : "BASELINE · APPROXIMATE GUIDE"}</text>
    `;
    boxes.forEach((b, idx) => {
      const cx = b.x + b.w * 0.5;
      if (idx === 0) {
        const cy = (capY + baseY) * 0.5;
        const rad = (baseY - capY) * 0.52;
        svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="#3186ff" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>`;
      } else if (b.ch === "o" || b.ch === "e") {
        const cy = (xHeightY + baseY) * 0.5;
        const rad = (baseY - xHeightY) * 0.52;
        svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${b.color}" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>`;
      } else if (b.ch === "g") {
        const cy = (xHeightY + baseY) * 0.5;
        const rad = (baseY - xHeightY) * 0.50;
        svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="#3186ff" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>`;
      } else if (b.ch === "l") {
        svg += `<line x1="${cx.toFixed(1)}" y1="${(capY - 6).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(baseY + 6).toFixed(1)}" stroke="#01af57" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>`;
      }
    });
    wmXraySvg.innerHTML = svg;
  }
  new ResizeObserver(syncWordmarkXray).observe(wmWrap);

  let wmSwap;
  function renderWordmarkEra(idx, animate = true) {
    clearTimeout(wmSwap);
    const era = WORDMARK_ERAS[idx];
    if (!era || !wmDisplay) return;
    currentEra = idx;
    wmSteps.forEach(s => {
      const selected = Number(s.dataset.era) === idx;
      s.classList.toggle("active", selected);
      s.setAttribute("aria-pressed", String(selected));
    });
    if (wmYear) wmYear.textContent = era.year;
    if (wmEraName) wmEraName.textContent = era.name;
    if (wmWrap) wmWrap.dataset.era = String(idx);

    const apply = () => {
      wmDisplay.className = `wm-display ${era.cls}`;
      wmDisplay.innerHTML = era.letters.map(([ch, col]) => `<span style="color:${col}">${ch}</span>`).join("");
      requestAnimationFrame(syncWordmarkXray);
    };
    if (!animate || motion.matches) { apply(); return; }
    wmDisplay.classList.add("morphing");
    wmSwap = setTimeout(() => {
      apply();
      wmDisplay.classList.remove("morphing");
      setTimeout(syncWordmarkXray, 220);
    }, 170);
  }
  renderWordmarkEra(5, false);

  wmSteps.forEach((step) => {
    step.addEventListener("click", () => {
      clearInterval(wmAutoTimer);
      renderWordmarkEra(Number(step.dataset.era), true);
      Sound.chime(420 + Number(step.dataset.era) * 55, 0.22, 0.035);
    });
  });

  let wmAutoTimer = null;
  const wmPlayBtn = document.getElementById("wm-play-btn");
  function playWordmarkEvolution() {
    clearInterval(wmAutoTimer);
    let i = 0;
    renderWordmarkEra(0, true);
    wmAutoTimer = setInterval(() => {
      i++;
      if (i >= WORDMARK_ERAS.length) { clearInterval(wmAutoTimer); return; }
      renderWordmarkEra(i, true);
      Sound.chime(420 + i * 55, 0.22, 0.035);
    }, 880);
  }
  if (wmPlayBtn) wmPlayBtn.addEventListener("click", playWordmarkEvolution);

  const wmXrayBtn = document.getElementById("wm-xray-btn");
  if (wmXrayBtn && wmWrap) {
    wmXrayBtn.addEventListener("click", () => {
      const next = wmWrap.dataset.xray !== "true";
      wmWrap.dataset.xray = String(next);
      wmXrayBtn.setAttribute("aria-pressed", String(next));
      if (next) clearInterval(wmAutoTimer);
      if (next && currentEra !== 5) renderWordmarkEra(5, true);
      if (next) setTimeout(syncWordmarkXray, 40);
      Sound.chime(next ? 660 : 440, 0.2, 0.035);
    });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => syncWordmarkXray());
  }

  // Grand Finale: Interactive Fluid Gradient G + Sizzle Morph Replay (v0 f_043-f_049)
  const finaleCanvas = document.getElementById("finale-g-canvas");
  const finaleCtx = finaleCanvas.getContext("2d");
  const buffer = document.createElement("canvas");
  buffer.width = 960; buffer.height = 540;
  function drawFinale(f, angle = 0) {
    Studies.draw(buffer.getContext("2d"), f, angle);
    const side = 330;
    finaleCtx.drawImage(buffer, (960-side)/2, (540-side)/2, side, side, 0,0,420,420);
  }
  drawFinale(2840);
  finaleCanvas.addEventListener("pointermove", event => {
    if (playing.has(finaleCanvas) || motion.matches) return;
    const rect = finaleCanvas.getBoundingClientRect();
    drawFinale(2840, ((event.clientX - rect.left) / rect.width - 0.5) * 0.65);
  });
  finaleCanvas.addEventListener("pointerleave", () => {
    if (!playing.has(finaleCanvas)) drawFinale(2840);
  });
  function replayFinaleSequence() {
    playStudy(finaleCanvas,2573,2840,drawFinale);
    Sound.chime(460,0.25,0.04);
  }
  document.getElementById("finale-replay-btn").addEventListener("click",replayFinaleSequence);
  document.getElementById("finale-morph-box").addEventListener("click",replayFinaleSequence);

  for (const control of document.querySelectorAll(".ib-card[id^='macro-'], #spectral-ring-canvas, #finale-morph-box")) {
    control.tabIndex = 0;
    control.setAttribute("role","button");
    if (control.title) control.setAttribute("aria-label",control.title);
    control.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); control.click(); }
    });
  }

  // --------------------------------------------------------------------------
  // 10. Auto Reel Choreographer (Guided Live Tour through All 6 Acts)
  // --------------------------------------------------------------------------
  const btnReel = document.getElementById("btn-reel");
  const playStory = document.getElementById("play-story");
  let reelActive = false, tourPrompt = false;
  function tourUI(playing) {
    reelActive = playing;
    btnReel.setAttribute("aria-pressed",String(playing));
    btnReel.title = playing ? "Stop the tour" : "Play the tour";
    btnReel.setAttribute("aria-label",btnReel.title);
    playStory.textContent = playing ? "Stop the tour" : "Play the full story";
  }
  let reelTimers = [];

  function stopReel() {
    tourUI(false);
    if (afterOpening) {
      afterOpening = null;
      closeOpening();
    }
    reelTimers.forEach(clearTimeout);
    reelTimers = [];
    clearInterval(wmAutoTimer);
    if (tourPrompt && promptInput.value === "Help me imagine Alaska") {
      clearTimeout(promptTimer);
      promptTheater.dataset.state = "idle";
      status.textContent = "";
      promptInput.value = "";
      hideResponse();
      updatePrompt("settle");
    }
    tourPrompt = false;
    stopLasso();
    mailPlayback(false);
    setCycling(false);
    playing.forEach(id => cancelAnimationFrame(id));
    playing.clear();
    drawFinale(2840);
  }

  function visitAct(id) {
    const section = document.getElementById(id);
    const focus = innerWidth <= 800 && ({
      "circle-story": section.querySelector(".cts-phone"),
      "mail-story": section.querySelector(".gl-phone"),
      "icons-bento": section.querySelector(".mark-focus")
    })[id];
    (focus || section).scrollIntoView({block:focus ? "center" : "start"});
  }

  function startReel() {
    if (reelActive) return;
    if (preview.open || running) closeOpening();
    tourUI(true);
    showDots(false, playChapters);
    if (motion.matches) {
      // A short still gives reduced-motion readers the same starting point.
      reelTimers.push(setTimeout(() => { if (afterOpening && !running) closeOpening(); },1200));
    }
  }
  function playChapters() {
    // Walk the same reading order as the page. On narrow screens the
    // examples stack, so advance again before skipping to the next heading.
    let at = 0;
    function hold(ms, visit) {
      reelTimers.push(setTimeout(visit, at));
      at += ms;
    }
    hold(1450, () => heroSection.scrollIntoView());
    hold(3200, () => {
      if (!promptInput.value && promptTheater.dataset.state === "idle") {
        tourPrompt = true;
        runHeroPrompt("Help me imagine Alaska");
      }
    });
    hold(2600, () => visitAct("act-borealis"));
    const available = innerHeight - header.offsetHeight;
    for (const scene of document.querySelectorAll(".light-scene")) {
      const intro = scene.previousElementSibling;
      const last = scene.lastElementChild;
      const needsScroll = last.getBoundingClientRect().bottom - intro.getBoundingClientRect().top > available + 20;
      const includesPlan = last.dataset.light === "plan";
      hold(includesPlan && !needsScroll ? 5600 : 3400, () => intro.scrollIntoView());
      if (needsScroll) {
        hold(includesPlan ? 5300 : 2500, () => last.scrollIntoView({block:"end"}));
      }
    }
    hold(3300, () => visitAct("borealis-frame"));
    hold(2200, () => visitAct("act-products"));
    hold(3100, () => visitAct("search-story"));
    hold(4050, () => {
      visitAct("voice-story");
      if (vpToggle.getAttribute("aria-pressed") === "true") startPhrase(true,false);
    });
    hold(4100, () => { visitAct("circle-story"); runAutoCircleToSearch(); });
    hold(2600, () => setLive(true));
    hold(8500, () => { setLive(false); visitAct("mail-story"); playMail(); });
    hold(2600, () => visitAct("act-colors"));
    hold(2600, () => visitAct("chroma"));
    hold(3000, () => { visitAct("one-plus-one-lab"); opoState.forEach(st => { st.tx = 92; st.ty = 82; }); });
    hold(2700, () => { visitAct("act-icons"); replayChat(); });
    hold(4300, () => { visitAct("icons-bento"); if (!cycling) runBioluminescentWave(); });
    hold(1900, () => { setCycling(false); visitAct("act-wordmark"); });
    hold(5250, () => { visitAct("wm-stage-card"); playWordmarkEvolution(); });
    hold(5400, () => { visitAct("finale-stage"); replayFinaleSequence(); });
    hold(0, stopReel);
  }

  if (btnReel) {
    for (const control of [btnReel,playStory]) control.addEventListener("click", () => {
      if (reelActive) stopReel(); else startReel();
    });
    function takeControl(event) {
      if (!reelActive) return;
      if (event.type !== "wheel" && [btnReel,playStory,dotPlay,dotClose,endTour].some(el => el.contains(event.target)) &&
          (event.type === "pointerdown" || ["Enter"," ","Tab"].includes(event.key))) return;
      if (afterOpening && event.key === "Tab") return;
      stopReel();
    }
    document.addEventListener("pointerdown",takeControl,true);
    document.addEventListener("keydown",takeControl,true);
    document.addEventListener("wheel",takeControl,{passive:true});
    document.addEventListener("visibilitychange", () => { if (document.hidden && reelActive) stopReel(); });
  }

  if (!location.hash && !motion.matches && window.scrollY === 0) startReel();
  else openDotLink();
})();
