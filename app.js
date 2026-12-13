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
  // 2. Adaptive Top Navigation & Active Chapter Highlighting
  // --------------------------------------------------------------------------
  const topNav = document.getElementById("top-nav");
  const chapPills = Array.from(document.querySelectorAll(".chap-pill"));
  const sections = Array.from(document.querySelectorAll("section.act"));
  const lightSectionIds = new Set(["act-products", "act-icons", "act-wordmark"]);

  function updateNavOnScroll() {
    const mid = window.scrollY + window.innerHeight * 0.32;
    let currentId = "act-hero";
    for (const sec of sections) {
      if (sec.offsetTop <= mid) currentId = sec.id;
    }
    chapPills.forEach((p) => p.classList.toggle("active", p.dataset.section === currentId));
    if (topNav) topNav.classList.toggle("on-light", lightSectionIds.has(currentId));
  }
  window.addEventListener("scroll", updateNavOnScroll, { passive: true });
  updateNavOnScroll();

  // --------------------------------------------------------------------------
  // 3. ACT I — Hero Diamond Dot-Matrix Field (v0 f_017) & Prompt Choreography
  // --------------------------------------------------------------------------
  const heroSection = document.getElementById("act-hero");
  const dotCanvas = document.getElementById("hero-dotfield");
  let heroEnergyPulse = 0;

  if (dotCanvas) {
    const ctx = dotCanvas.getContext("2d");
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouse = { x: 0.5, y: 0.5 };

    function resizeDots() {
      const rect = dotCanvas.getBoundingClientRect();
      w = rect.width || window.innerWidth;
      h = rect.height || window.innerHeight;
      dotCanvas.width = Math.round(w * dpr);
      dotCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeDots();
    window.addEventListener("resize", resizeDots);
    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX / Math.max(window.innerWidth, 1);
      mouse.y = e.clientY / Math.max(window.innerHeight, 1);
    }, { passive: true });

    function renderDots(ts) {
      const t = ts * 0.001;
      heroEnergyPulse *= 0.965;
      ctx.clearRect(0, 0, w, h);
      const step = 28;
      const cols = Math.ceil(w / step) + 1;
      const rows = Math.ceil(h / step) + 1;
      const cx = w * (0.5 + (mouse.x - 0.5) * 0.14);
      const cy = h * (0.44 + (mouse.y - 0.5) * 0.12);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * step;
          const y = r * step;
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.hypot(dx, dy);
          const wave = Math.sin(dist * 0.014 - t * 1.9) * 0.5 + 0.5;
          const radialFade = Math.max(0, 1 - dist / (Math.max(w, h) * 0.62));
          const surge = heroEnergyPulse * Math.exp(-Math.pow((dist - (1 - heroEnergyPulse) * 460) / 90, 2));
          const alpha = (0.08 + wave * 0.26 + surge * 0.72) * radialFade;
          if (alpha < 0.03) continue;
          const sz = 1.6 + wave * 2.2 + surge * 3.4;
          const hueMix = (c / cols) * 0.6 + (r / rows) * 0.4;
          const cr = Math.round(115 + hueMix * 82);
          const cg = Math.round(92 + (1 - hueMix) * 70);
          const cb = 255;
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${Math.min(alpha, 0.95).toFixed(3)})`;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        }
      }
      requestAnimationFrame(renderDots);
    }
    requestAnimationFrame(renderDots);
  }

  // Hero prompt form & presets
  const promptTheater = document.getElementById("prompt-theater");
  const promptForm = document.getElementById("hero-prompt-form");
  const promptInput = document.getElementById("hero-prompt-input");
  const respCard = document.getElementById("hero-response-card");
  const respTag = document.getElementById("resp-tag");
  const respBody = document.getElementById("resp-body");
  const respSources = document.getElementById("resp-sources");
  const respClose = document.getElementById("resp-close");

  const PRESET_REPLIES = {
    alaska: {
      tag: "Gemini · Multimodal Imagination",
      text: "March in Fairbanks brings crisp -12°C twilight skies, snowshoe trails across Chena Ridge, and peak emerald aurora borealis curtains around 1:30–2:30 AM over Birch Lake.",
      sources: ["✦ Northern Lights Map", "✓ Packing List (6 items)", "◎ Birch Lake, AK"],
    },
    flight: {
      tag: "Gmail · Live Synthesis",
      text: "Your trip to Fairbanks (FAI) is set for March 15 to March 22. Denali Airways flight DA-418 departs Sunday at 11:30 AM—added to your Calendar.",
      sources: ["✉ Booking Confirmation · Denali Airways", "◷ Calendar · Mar 15–22", "✦ 3 sources"],
    },
    itinerary: {
      tag: "Expedia · Agentic Planning",
      text: "Day 1: Arrive Fairbanks & geothermal soak at Chena Hot Springs. Day 2: Guided snowshoe trek & aurora viewing camp. Day 3: Dog-sledding across Tanana Valley.",
      sources: ["✦ Expedia Trip Draft", "☀ Aurora Kp-5 Forecast", "○ Shared with Angana"],
    },
  };

  let heroGenTimer = null;
  function runHeroPrompt(queryText) {
    if (!promptTheater || !respCard) return;
    const q = (queryText || "").trim() || "Help me imagine Alaska";
    if (promptInput) promptInput.value = q;
    clearTimeout(heroGenTimer);
    heroEnergyPulse = 1;
    if (heroSection) heroSection.classList.add("energized");
    promptTheater.dataset.state = "generating";
    respCard.classList.remove("visible");
    Sound.chord([440, 587.33, 880]);

    const lower = q.toLowerCase();
    const data = lower.includes("flight") || lower.includes("gmail")
      ? PRESET_REPLIES.flight
      : lower.includes("itinerary") || lower.includes("plan")
      ? PRESET_REPLIES.itinerary
      : lower.includes("alaska")
      ? PRESET_REPLIES.alaska
      : {
          tag: "Gemini · AI Mode",
          text: `Synthesizing across Search, Workspace, and Maps for “${q}” — luminous hue-shifted energy indicates active reasoning and softly recedes as your answer arrives.`,
          sources: ["✦ AI Overview", "G Search Grounding", "⚡ Real-time synthesis"],
        };

    heroGenTimer = setTimeout(() => {
      promptTheater.dataset.state = "idle";
      respTag.textContent = data.tag;
      respBody.textContent = data.text;
      respSources.innerHTML = data.sources.map((s) => `<span class="resp-src-pill">${s}</span>`).join("");
      respCard.classList.add("visible");
      Sound.chime(659.25, 0.35, 0.045);
      setTimeout(() => { if (heroSection) heroSection.classList.remove("energized"); }, 1400);
    }, 1150);
  }

  if (promptForm) {
    promptForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runHeroPrompt(promptInput ? promptInput.value : "");
    });
  }
  document.querySelectorAll(".p-chip").forEach((chip) => {
    chip.addEventListener("click", () => runHeroPrompt(chip.dataset.prompt));
  });
  if (respClose && respCard) {
    respClose.addEventListener("click", () => respCard.classList.remove("visible"));
  }
  const heroMicBtn = document.getElementById("hero-mic-btn");
  if (heroMicBtn) {
    heroMicBtn.addEventListener("click", () => runHeroPrompt("What date is my flight to Fairbanks?"));
  }

  // --------------------------------------------------------------------------
  // 4. ACT II — Borealis WebGL2 Shader (v1_sheet.png) with Canvas2D Fallback
  // --------------------------------------------------------------------------
  const borealisCanvas = document.getElementById("borealis-canvas");
  const borealisModeLabel = document.getElementById("borealis-mode-label");
  let borealisTargetMode = 0; // 0=horizon, 1=crescent, 2=dome
  let borealisAuto = false;

  const BOREALIS_LABELS = {
    horizon: "Horizon Pulse · Calm Presence",
    crescent: "Orbital Crescent · Gathering Attention",
    dome: "Luminous Dome · Active Synthesis",
    auto: "Choreographed Cycle · Continuous Borealis",
  };

  document.querySelectorAll("[data-bmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-bmode]").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const m = btn.dataset.bmode;
      borealisAuto = m === "auto";
      if (m === "horizon") borealisTargetMode = 0;
      else if (m === "crescent") borealisTargetMode = 1;
      else if (m === "dome") borealisTargetMode = 2;
      if (borealisModeLabel) borealisModeLabel.textContent = BOREALIS_LABELS[m] || "";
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

    if (gl) {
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

          // Exact pixel-sampled Borealis colors from v1_sheet.png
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
          float inside = smoothstep(0.015, -0.015, d);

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
        return s;
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(prog);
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
      resizeGL();
      window.addEventListener("resize", resizeGL);

      function drawGL(ts) {
        const t = ts * 0.001;
        if (borealisAuto) {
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
        requestAnimationFrame(drawGL);
      }
      requestAnimationFrame(drawGL);
    }
  }

  // --------------------------------------------------------------------------
  // 5. ACT IIb — Conversational Cadence: Voice Wave, Teal Morph, Gmail Live
  // --------------------------------------------------------------------------
  const voiceCanvas = document.getElementById("voice-wave-canvas");
  let voiceActive = true;
  let voiceBurst = 0;
  if (voiceCanvas) {
    const vctx = voiceCanvas.getContext("2d");
    const bars = 25;
    const heights = new Array(bars).fill(6);

    function drawVoice(ts) {
      const t = ts * 0.0045;
      voiceBurst *= 0.93;
      const cw = voiceCanvas.width, ch = voiceCanvas.height;
      vctx.clearRect(0, 0, cw, ch);
      const gap = cw / bars;
      const grad = vctx.createLinearGradient(0, 0, 0, ch);
      grad.addColorStop(0, "#9798ff");
      grad.addColorStop(0.5, "#3b82ff");
      grad.addColorStop(1, "#1e6ef8");

      for (let i = 0; i < bars; i++) {
        const norm = (i - (bars - 1) / 2) / ((bars - 1) / 2);
        const env = Math.exp(-norm * norm * 4.2);
        const wave = voiceActive
          ? (Math.sin(t * 1.8 + i * 0.65) * 0.5 + 0.5) * (0.55 + Math.cos(t * 2.4 - i * 0.4) * 0.45)
          : 0.06;
        const targetH = 5 + env * (34 * wave + voiceBurst * 26);
        heights[i] += (targetH - heights[i]) * 0.22;
        const bh = Math.max(4.5, heights[i]);
        const bw = env > 0.25 ? 5.6 : 4.2;
        const x = i * gap + (gap - bw) / 2;
        const y = (ch - bh) / 2;
        vctx.fillStyle = env < 0.14 ? "rgba(130, 152, 224, 0.42)" : grad;
        vctx.beginPath();
        vctx.roundRect(x, y, bw, bh, bw / 2);
        vctx.fill();
      }
      requestAnimationFrame(drawVoice);
    }
    requestAnimationFrame(drawVoice);
  }
  const vpToggle = document.getElementById("vp-toggle");
  if (vpToggle) vpToggle.addEventListener("click", () => { voiceActive = !voiceActive; Sound.chime(voiceActive ? 540 : 340, 0.2, 0.04); });
  const vpBurst = document.getElementById("vp-burst");
  if (vpBurst) vpBurst.addEventListener("click", () => { voiceActive = true; voiceBurst = 1.2; Sound.chime(680, 0.24, 0.045); });

  // Teal Expressive Morph Blob (v0 f_028)
  const tealCanvas = document.getElementById("teal-morph-canvas");
  const tpPctEl = document.getElementById("tp-pct");
  let tealProgress = 53;
  let tealBoostVel = 0;
  if (tealCanvas) {
    const tctx = tealCanvas.getContext("2d");
    function drawTealMorph(ts) {
      const t = ts * 0.0014;
      tealBoostVel *= 0.94;
      if (tealBoostVel > 0.05) {
        tealProgress = (tealProgress + tealBoostVel) % 100;
        if (tpPctEl) tpPctEl.textContent = `${Math.round(tealProgress)}% complete`;
      }
      const cw = tealCanvas.width, ch = tealCanvas.height;
      tctx.clearRect(0, 0, cw, ch);
      tctx.save();
      tctx.translate(cw / 2, ch / 2);
      tctx.rotate(t * 0.55);

      // Outer cyan bloom
      const glow = tctx.createRadialGradient(0, 0, 12, 0, 0, 92);
      glow.addColorStop(0, "rgba(42, 245, 236, 0.55)");
      glow.addColorStop(0.65, "rgba(18, 217, 208, 0.18)");
      glow.addColorStop(1, "rgba(18, 217, 208, 0)");
      tctx.fillStyle = glow;
      tctx.fillRect(-110, -110, 220, 220);

      // Morph smoothly between soft rounded square (v0 f_027) and plump 4-lobe clover (v0 f_028)
      const morphAmt = 0.5 + 0.5 * Math.sin(t * 1.05);
      const lobeAmp = 3.8 + morphAmt * 8.2 + tealBoostVel * 1.8;
      const baseR = 58;

      tctx.beginPath();
      const pts = 120;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const r = baseR + Math.cos(4 * a) * lobeAmp + Math.cos(8 * a) * (lobeAmp * 0.14);
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) tctx.moveTo(x, y); else tctx.lineTo(x, y);
      }
      tctx.closePath();

      const fillG = tctx.createRadialGradient(-14, -14, 8, 0, 0, 74);
      fillG.addColorStop(0, "#7afff7");
      fillG.addColorStop(0.45, "#19dfd6");
      fillG.addColorStop(1, "#0aa59f");
      tctx.fillStyle = fillG;
      tctx.shadowColor = "rgba(18, 217, 208, 0.72)";
      tctx.shadowBlur = 24;
      tctx.fill();
      tctx.lineWidth = 2.5;
      tctx.strokeStyle = "rgba(196, 255, 252, 0.62)";
      tctx.stroke();
      tctx.restore();
      requestAnimationFrame(drawTealMorph);
    }
    requestAnimationFrame(drawTealMorph);
  }
  const tpBoostBtn = document.getElementById("tp-boost-btn");
  if (tpBoostBtn) {
    tpBoostBtn.addEventListener("click", () => {
      tealBoostVel = 2.4;
      Sound.chime(610, 0.25, 0.04);
    });
  }

  // Gemini Live in Gmail phase transitions + Cadence Tab Controller
  const gmailStage = document.getElementById("gmail-live-stage");
  const cadTabs = Array.from(document.querySelectorAll(".cad-tab"));
  const cadCards = Array.from(document.querySelectorAll("[data-cad-card]"));

  function setCadenceState(state) {
    cadTabs.forEach((tab) => {
      const on = tab.dataset.cadence === state;
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", String(on));
    });
    cadCards.forEach((card) => {
      const target = state === "receding" ? "responding" : state;
      card.classList.toggle("active-cad", card.dataset.cadCard === target);
    });
    if (state === "listening") { voiceActive = true; voiceBurst = 0.9; borealisTargetMode = 0; borealisAuto = false; }
    if (state === "thinking") { tealBoostVel = 2.0; borealisTargetMode = 1; borealisAuto = false; }
    if (gmailStage) {
      if (state === "responding") { gmailStage.dataset.phase = "responding"; borealisTargetMode = 2; borealisAuto = false; }
      else if (state === "receding") { gmailStage.dataset.phase = "receding"; borealisTargetMode = 0; borealisAuto = false; }
      else gmailStage.dataset.phase = "greeting";
    }
    Sound.chime(state === "receding" ? 392 : 523.25, 0.25, 0.04);
  }
  cadTabs.forEach((tab) => tab.addEventListener("click", () => setCadenceState(tab.dataset.cadence)));

  const glReplayBtn = document.getElementById("gl-replay-btn");
  const glResetBtn = document.getElementById("gl-reset-btn");
  if (glReplayBtn && gmailStage) {
    glReplayBtn.addEventListener("click", () => {
      gmailStage.dataset.phase = "greeting";
      setTimeout(() => { gmailStage.dataset.phase = "responding"; }, 650);
      setTimeout(() => { gmailStage.dataset.phase = "receding"; }, 2200);
      Sound.chord([523.25, 659.25]);
    });
  }
  if (glResetBtn && gmailStage) {
    glResetBtn.addEventListener("click", () => { gmailStage.dataset.phase = "greeting"; });
  }

  // --------------------------------------------------------------------------
  // 6. ACT III — Products Light Bento (v2) & Dark Constellation (v0 f_012-14)
  // --------------------------------------------------------------------------
  // Tile 1: AI Mode Morph
  const tileAiMode = document.getElementById("tile-aimode");
  const aiModePill = document.getElementById("aimode-pill");
  const amcCollapse = document.getElementById("amc-collapse");
  const amcSend = document.getElementById("amc-send");
  const amcInput = document.getElementById("amc-input");
  if (tileAiMode && aiModePill) {
    aiModePill.addEventListener("click", () => {
      tileAiMode.dataset.expanded = "true";
      Sound.chime(587.33, 0.26, 0.045);
      if (amcInput) setTimeout(() => amcInput.focus(), 120);
    });
  }
  function collapseAiMode() {
    if (tileAiMode) tileAiMode.dataset.expanded = "false";
    Sound.chime(440, 0.2, 0.035);
  }
  if (amcCollapse) amcCollapse.addEventListener("click", collapseAiMode);
  if (amcSend) amcSend.addEventListener("click", () => {
    if (amcInput && amcInput.value.trim()) amcInput.value = "";
    collapseAiMode();
  });

  // Tile 2: Luminous Arrow Launch
  const arrowPill = document.getElementById("luminous-arrow-pill");
  if (arrowPill) {
    arrowPill.addEventListener("click", () => {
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

  // Tile 5: Search AI Mode Status Pill Cycler
  const ssStatusText = document.getElementById("ss-status-text");
  const ssStatusPill = document.getElementById("ss-status-pill");
  const SS_STATES = ["Personalizing", "Searching", "Checking weather", "Ready"];
  let ssIdx = 0;
  function advanceSearchStatus() {
    ssIdx = (ssIdx + 1) % SS_STATES.length;
    if (ssStatusText) ssStatusText.textContent = SS_STATES[ssIdx];
  }
  setInterval(advanceSearchStatus, 2600);
  if (ssStatusPill) ssStatusPill.addEventListener("click", () => { advanceSearchStatus(); Sound.chime(560, 0.2, 0.035); });

  // Tile 6b: Interactive Circle to Search (v0 f_033 + v2 right tile)
  const ctsBg = document.getElementById("cts-aurora-bg");
  const ctsDraw = document.getElementById("cts-draw-layer");
  const ctsFinder = document.getElementById("cts-finder");
  const ctsAutoBtn = document.getElementById("cts-auto-btn");

  if (ctsBg) {
    const bctx = ctsBg.getContext("2d");
    function drawAuroraScene(ts) {
      const t = ts * 0.001;
      const w = ctsBg.width, h = ctsBg.height;
      const sky = bctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#04121b");
      sky.addColorStop(0.55, "#072a28");
      sky.addColorStop(1, "#040d10");
      bctx.fillStyle = sky;
      bctx.fillRect(0, 0, w, h);

      // Animated shimmering emerald & cyan aurora ribbons
      for (let i = 0; i < 4; i++) {
        bctx.save();
        const gx = w * (0.25 + i * 0.18) + Math.sin(t * 0.7 + i) * 24;
        const g = bctx.createRadialGradient(gx, h * 0.34, 8, gx, h * 0.42, 130);
        g.addColorStop(0, i % 2 === 0 ? "rgba(42, 245, 152, 0.52)" : "rgba(72, 210, 255, 0.42)");
        g.addColorStop(0.55, "rgba(1, 175, 118, 0.16)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, w, h);
        bctx.restore();
      }

      // Pine silhouettes + lakeshore watcher silhouette
      bctx.fillStyle = "#030a0b";
      for (let tIdx = 0; tIdx < 7; tIdx++) {
        const tx = w * 0.72 + tIdx * 18;
        const th = 95 + (tIdx % 3) * 32;
        bctx.beginPath();
        bctx.moveTo(tx, h - th);
        bctx.lineTo(tx - 16, h);
        bctx.lineTo(tx + 16, h);
        bctx.closePath();
        bctx.fill();
      }
      // Person silhouette standing at lakeshore
      bctx.beginPath();
      bctx.arc(w * 0.46, h * 0.78, 8, 0, Math.PI * 2);
      bctx.fill();
      bctx.fillRect(w * 0.46 - 9, h * 0.80, 18, 56);
      requestAnimationFrame(drawAuroraScene);
    }
    requestAnimationFrame(drawAuroraScene);
  }

  let ctsTrail = [];
  let ctsDrawing = false;
  function renderCtsTrail() {
    if (!ctsDraw) return;
    const dctx = ctsDraw.getContext("2d");
    dctx.clearRect(0, 0, ctsDraw.width, ctsDraw.height);
    if (ctsTrail.length < 2) return;
    const grad = dctx.createLinearGradient(0, 0, ctsDraw.width, ctsDraw.height);
    grad.addColorStop(0, "#79c8ff");
    grad.addColorStop(0.35, "#3186ff");
    grad.addColorStop(0.68, "#a9a8ff");
    grad.addColorStop(1, "#01f09b");
    dctx.strokeStyle = grad;
    dctx.lineWidth = 5;
    dctx.lineCap = "round";
    dctx.lineJoin = "round";
    dctx.shadowColor = "#79c8ff";
    dctx.shadowBlur = 16;
    dctx.beginPath();
    ctsTrail.forEach((p, i) => { if (i === 0) dctx.moveTo(p.x, p.y); else dctx.lineTo(p.x, p.y); });
    dctx.stroke();
  }

  function lockCtsBoxFromTrail() {
    if (!ctsFinder || !ctsDraw || ctsTrail.length < 5) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of ctsTrail) {
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    }
    const leftPct = Math.max(8, Math.min(60, (minX / ctsDraw.width) * 100));
    const topPct = Math.max(12, Math.min(62, (minY / ctsDraw.height) * 100));
    const wPct = Math.max(28, Math.min(82 - leftPct, ((maxX - minX) / ctsDraw.width) * 100));
    const hPct = Math.max(24, Math.min(76 - topPct, ((maxY - minY) / ctsDraw.height) * 100));
    ctsFinder.style.left = `${leftPct}%`;
    ctsFinder.style.top = `${topPct}%`;
    ctsFinder.style.width = `${wPct}%`;
    ctsFinder.style.height = `${hPct}%`;
    ctsFinder.classList.add("locked");
    Sound.chord([587.33, 783.99]);
    setTimeout(() => { ctsTrail = []; renderCtsTrail(); }, 520);
  }

  function runAutoCircleToSearch() {
    if (!ctsDraw || !ctsFinder) return;
    ctsFinder.classList.remove("locked");
    ctsTrail = [];
    const cx = ctsDraw.width * 0.48, cy = ctsDraw.height * 0.42, rx = 74, ry = 66;
    let step = 0;
    const total = 34;
    function tick() {
      const a = (step / total) * Math.PI * 2 - Math.PI / 2;
      ctsTrail.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
      renderCtsTrail();
      step++;
      if (step <= total) requestAnimationFrame(tick);
      else lockCtsBoxFromTrail();
    }
    requestAnimationFrame(tick);
  }

  if (ctsDraw) {
    const toCanvasPt = (e) => {
      const r = ctsDraw.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * ctsDraw.width, y: ((e.clientY - r.top) / r.height) * ctsDraw.height };
    };
    ctsDraw.addEventListener("pointerdown", (e) => {
      ctsDrawing = true;
      ctsTrail = [toCanvasPt(e)];
      if (ctsFinder) ctsFinder.classList.remove("locked");
      ctsDraw.setPointerCapture(e.pointerId);
    });
    ctsDraw.addEventListener("pointermove", (e) => {
      if (!ctsDrawing) return;
      ctsTrail.push(toCanvasPt(e));
      renderCtsTrail();
    });
    ctsDraw.addEventListener("pointerup", () => {
      if (!ctsDrawing) return;
      ctsDrawing = false;
      lockCtsBoxFromTrail();
    });
  }
  if (ctsAutoBtn) ctsAutoBtn.addEventListener("click", runAutoCircleToSearch);
  setTimeout(runAutoCircleToSearch, 900);

  // Dark-Mode Floating AI Constellation (v0 f_012 - f_014)
  const m3Slider = document.getElementById("m3-pill-slider");
  const m3Fill = document.getElementById("m3-slider-fill");
  const m3Div = document.getElementById("m3-slider-divider");
  if (m3Slider && m3Fill && m3Div) {
    let sliding = false;
    function setSlider(clientX) {
      const r = m3Slider.getBoundingClientRect();
      const pct = Math.max(18, Math.min(92, ((clientX - r.left) / r.width) * 100));
      m3Fill.style.width = `${pct}%`;
      m3Div.style.left = `calc(${pct}% + 4px)`;
      document.documentElement.style.setProperty("--energy-intensity", (pct / 100).toFixed(2));
      m3Slider.setAttribute("aria-valuenow", String(Math.round(pct)));
    }
    m3Slider.addEventListener("pointerdown", (e) => { sliding = true; setSlider(e.clientX); m3Slider.setPointerCapture(e.pointerId); });
    m3Slider.addEventListener("pointermove", (e) => { if (sliding) setSlider(e.clientX); });
    m3Slider.addEventListener("pointerup", () => { sliding = false; });
  }

  const constRippleCanvas = document.getElementById("const-ripple-canvas");
  const constOrb = document.getElementById("const-orb");
  const constAnimateBtn = document.getElementById("const-animate-btn");
  const ripples = [];
  if (constRippleCanvas) {
    const rctx = constRippleCanvas.getContext("2d");
    function resizeRipples() {
      const rect = constRippleCanvas.getBoundingClientRect();
      constRippleCanvas.width = rect.width || 800;
      constRippleCanvas.height = rect.height || 430;
    }
    resizeRipples();
    window.addEventListener("resize", resizeRipples);
    function spawnRipple() {
      ripples.push({ r: 46, alpha: 0.9 });
      Sound.chime(520, 0.32, 0.045);
    }
    if (constOrb) constOrb.addEventListener("click", spawnRipple);
    if (constAnimateBtn) constAnimateBtn.addEventListener("click", () => { spawnRipple(); setTimeout(spawnRipple, 220); });

    function drawRipples() {
      const cw = constRippleCanvas.width, ch = constRippleCanvas.height;
      rctx.clearRect(0, 0, cw, ch);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 5.5;
        rp.alpha *= 0.965;
        if (rp.alpha < 0.02) { ripples.splice(i, 1); continue; }
        rctx.beginPath();
        rctx.arc(cw * 0.5, ch * 0.44, rp.r, 0, Math.PI * 2);
        rctx.strokeStyle = `rgba(121, 200, 255, ${rp.alpha.toFixed(3)})`;
        rctx.lineWidth = 2.5;
        rctx.stroke();
      }
      requestAnimationFrame(drawRipples);
    }
    requestAnimationFrame(drawRipples);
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
      if (fourPills) fourPills.dataset.cmode = btn.dataset.cmode;
      if (pillsReadout) {
        pillsReadout.textContent = btn.dataset.cmode === "linear"
          ? "Linear hex interpolation → desaturated, chalky pastel midtones"
          : "Google Hue-Shifted → vibrant neighboring spectrum luminance";
      }
      Sound.chime(btn.dataset.cmode === "hueshift" ? 620 : 380, 0.24, 0.04);
    });
  });
  document.querySelectorAll(".v-pill-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (pillsReadout) pillsReadout.textContent = card.dataset.tokens || "";
      Sound.chime(560, 0.2, 0.035);
    });
  });

  // Spectral Chromatic Ring + 12 Orbiting Droplets (v0 f_008)
  const ringCanvas = document.getElementById("spectral-ring-canvas");
  if (ringCanvas) {
    const sctx = ringCanvas.getContext("2d");
    let ringSpeed = 0.45;
    let ringPulse = 0;
    let angle = 0;
    const droplets = [
      { a: -1.57, r: 108, sz: 11, c: "#18ba5a" },
      { a: -1.02, r: 108, sz: 6.5, c: "#13c694" },
      { a: -0.78, r: 112, sz: 6, c: "#43c9f5" },
      { a: -0.18, r: 112, sz: 11, c: "#2f85ff" },
      { a: 0.08, r: 112, sz: 6.5, c: "#687bff" },
      { a: 0.56, r: 114, sz: 6, c: "#9a95ff" },
      { a: 1.15, r: 112, sz: 6, c: "#f969ab" },
      { a: 1.32, r: 110, sz: 6.5, c: "#ff5c8a" },
      { a: 1.78, r: 109, sz: 10.5, c: "#fc3e3a" },
      { a: 2.75, r: 112, sz: 11, c: "#fec802" },
      { a: 2.48, r: 114, sz: 6, c: "#ffe02b" },
      { a: 2.28, r: 114, sz: 6, c: "#d4ec48" },
    ];
    ringCanvas.addEventListener("pointerenter", () => { ringSpeed = 1.6; });
    ringCanvas.addEventListener("pointerleave", () => { ringSpeed = 0.45; });
    ringCanvas.addEventListener("click", () => { ringPulse = 1; Sound.chord([523.25, 659.25, 783.99]); });

    function drawRing() {
      angle += 0.012 * ringSpeed;
      ringPulse *= 0.92;
      const cw = ringCanvas.width, ch = ringCanvas.height;
      const cx = cw / 2, cy = ch / 2;
      sctx.clearRect(0, 0, cw, ch);

      // Continuous hue-shifted conic ring
      sctx.save();
      sctx.translate(cx, cy);
      sctx.rotate(angle);
      const conic = sctx.createConicGradient(0, 0, 0);
      conic.addColorStop(0.00, "#3186ff");
      conic.addColorStop(0.14, "#978eff");
      conic.addColorStop(0.24, "#ff60a8");
      conic.addColorStop(0.36, "#fc423f");
      conic.addColorStop(0.55, "#fec802");
      conic.addColorStop(0.75, "#01af57");
      conic.addColorStop(0.89, "#34c3e8");
      conic.addColorStop(1.00, "#3186ff");

      sctx.beginPath();
      sctx.arc(0, 0, 74 + ringPulse * 5, 0, Math.PI * 2);
      sctx.lineWidth = 34;
      sctx.strokeStyle = conic;
      sctx.stroke();
      sctx.restore();

      // Orbiting satellite droplets
      for (const d of droplets) {
        const a = d.a + angle * 0.72;
        const rr = d.r + ringPulse * 14;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        sctx.beginPath();
        sctx.arc(x, y, d.sz, 0, Math.PI * 2);
        sctx.fillStyle = d.c;
        sctx.fill();
      }
      requestAnimationFrame(drawRing);
    }
    requestAnimationFrame(drawRing);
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
      const r = st.svg.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * 220, y: ((e.clientY - r.top) / r.height) * 180 };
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
    st.svg.addEventListener("pointerup", () => { st.dragging = false; });
  });

  function animateOpo() {
    for (const st of opoState) {
      if (!st.dragging && (Math.abs(st.tx - st.cx) > 0.2 || Math.abs(st.ty - st.cy) > 0.2)) {
        setPairPos(st, st.cx + (st.tx - st.cx) * 0.14, st.cy + (st.ty - st.cy) * 0.14);
      }
    }
    requestAnimationFrame(animateOpo);
  }
  requestAnimationFrame(animateOpo);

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
      opoState.forEach((st) => { st.tx = 160; st.ty = 114; });
      Sound.chime(360, 0.22, 0.035);
    });
  }

  // --------------------------------------------------------------------------
  // 8. ACT V — Bioluminescent 3x5 Icons Bento (Exact v3/f_004.png Grid!)       
  // --------------------------------------------------------------------------
  const ICONS_15 = [
    {
      name: "Google Cloud",
      desc: "Four-color foundational platform · Fluid hue-shifted loop",
      glow: "rgba(49, 134, 255, 0.85)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-cl-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fc423f"/><stop offset="35%" stop-color="#fec802"/><stop offset="68%" stop-color="#01af57"/><stop offset="100%" stop-color="#3186ff"/></linearGradient></defs><path d="M22 46h23a12 12 0 002.4-23.8A16 16 0 0016.8 25 11 11 0 0022 46z" fill="none" stroke="url(#ic-cl-g)" stroke-width="9" stroke-linejoin="round"/></svg>`,
    },
    {
      name: "Slides",
      desc: "Single hue: Periwinkle · Overlapping sheets ignite violet",
      glow: "rgba(169, 168, 255, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6092ff"/><stop offset="100%" stop-color="#9e87ff"/></linearGradient></defs><rect x="10" y="18" width="22" height="28" rx="9" fill="#c7d8ff" opacity="0.85"/><rect x="17" y="14" width="26" height="36" rx="11" fill="#89a8ff" opacity="0.9"/><rect x="24" y="10" width="28" height="44" rx="13" fill="url(#ic-sl)"/><path d="M35 25l10 7-10 7V25z" fill="#fff"/></svg>`,
    },
    {
      name: "Gemini",
      desc: "Foundational intelligence · Luminous 4-hue radiant star",
      glow: "rgba(121, 200, 255, 0.95)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-gem" x1="12%" y1="12%" x2="88%" y2="88%"><stop offset="0%" stop-color="#fc423f"/><stop offset="30%" stop-color="#fec802"/><stop offset="62%" stop-color="#01af57"/><stop offset="100%" stop-color="#3186ff"/></linearGradient></defs><path d="M32 6c2 15 11 24 26 26-15 2-24 11-26 26-2-15-11-24-26-26 15-2 24-11 26-26z" fill="url(#ic-gem)"/></svg>`,
    },
    {
      name: "Google Keep",
      desc: "Single hue: Gold · Rose-pink filament blooms from within",
      glow: "rgba(255, 182, 232, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><radialGradient id="ic-kp" cx="50%" cy="68%" r="65%"><stop offset="0%" stop-color="#ffd0f4"/><stop offset="42%" stop-color="#ffaaec"/><stop offset="72%" stop-color="#fec802"/><stop offset="100%" stop-color="#f3a600"/></radialGradient></defs><rect x="25" y="43" width="14" height="11" rx="5.5" fill="#ea9300"/><circle cx="32" cy="28" r="17" fill="url(#ic-kp)"/><rect x="27" y="38" width="10" height="7" rx="3.5" fill="#fff"/></svg>`,
    },
    {
      name: "Pixel Utility",
      desc: "Single hue: Electric Blue · Luminous beam emitter",
      glow: "rgba(49, 134, 255, 0.85)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a8c9ff"/><stop offset="50%" stop-color="#3186ff"/><stop offset="100%" stop-color="#2260e8"/></linearGradient></defs><path d="M21 12h22v8l-5 6v24a6 6 0 01-12 0V26l-5-6v-8z" fill="url(#ic-fl)"/><circle cx="32" cy="34" r="3.5" fill="#0b1b4a"/></svg>`,
    },
    {
      name: "Google Drive",
      desc: "Multi-plane intersections spark additive third hues",
      glow: "rgba(1, 175, 87, 0.85)",
      svg: `<svg viewBox="0 0 64 64"><path d="M24 14h16l14 24H38z" fill="#01af57"/><path d="M10 38l14-24 8 14-14 24z" fill="#3186ff"/><path d="M18 52l8-14h28l-8 14z" fill="#fec802"/><circle cx="24" cy="38" r="6" fill="#79c8ff" opacity="0.65"/></svg>`,
    },
    {
      name: "Calendar",
      desc: "Blue sheets cross paths to ignite luminous violet",
      glow: "rgba(169, 168, 255, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-cal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3186ff"/><stop offset="100%" stop-color="#8c9eff"/></linearGradient></defs><rect x="16" y="10" width="32" height="12" rx="6" fill="#9bc3ff"/><rect x="12" y="15" width="40" height="38" rx="11" fill="url(#ic-cal)"/><text x="32" y="42" text-anchor="middle" fill="#fff" font-family="Outfit,sans-serif" font-weight="600" font-size="20">31</text></svg>`,
    },
    {
      name: "Google G (AI Era)",
      desc: "Anchor mark · Seamless hue-shifted 4-color fluid blend",
      glow: "rgba(255, 168, 120, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-g-top" x1="10%" y1="0%" x2="90%" y2="80%"><stop offset="0%" stop-color="#fec802"/><stop offset="45%" stop-color="#fc423f"/><stop offset="100%" stop-color="#ff5e95"/></linearGradient><clipPath id="ic-g-clip"><path d="M54 32.6c0-1.9-.2-3.7-.5-5.4H32v10.2h12.3c-.5 2.9-2.2 5.4-4.7 7-2 1.4-4.7 2.2-7.6 2.2-5.9 0-10.9-4-12.7-9.4-.5-1.4-.7-2.9-.7-4.5s.2-3.1.7-4.5c1.8-5.4 6.8-10.2 12.7-10.2 3.4 0 6.4 1.2 8.8 3.4l6.6-6.6C43.4 10.3 38.2 8 32 8 23.1 8 15.3 13.6 11.5 21.3 9.9 23.7 9 27.3 9 31.1s.9 7.4 2.5 10.6C15.3 49.4 23.1 55 32 55c6.2 0 11.4-2 15.2-5.6 4.5-4.1 6.8-10.2 6.8-16.8z"/></clipPath></defs><g clip-path="url(#ic-g-clip)"><rect x="4" y="4" width="56" height="56" fill="#3186ff"/><ellipse cx="14" cy="34" rx="22" ry="24" fill="#fec802"/><ellipse cx="32" cy="10" rx="28" ry="18" fill="url(#ic-g-top)"/><ellipse cx="26" cy="54" rx="26" ry="18" fill="#01af57"/><ellipse cx="52" cy="36" rx="22" ry="22" fill="#3186ff"/></g></svg>`,
    },
    {
      name: "Pixel Watch",
      desc: "Unified hardware contour · Periwinkle halo bezel",
      glow: "rgba(169, 168, 255, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-wt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3186ff"/><stop offset="100%" stop-color="#a9a8ff"/></linearGradient></defs><rect x="22" y="6" width="20" height="52" rx="10" fill="url(#ic-wt)"/><circle cx="32" cy="32" r="15" fill="#131c42" stroke="#8fb6ff" stroke-width="2.5"/><path d="M32 32l-7-4M32 32l8-5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    },
    {
      name: "Google Fit",
      desc: "Energetic 4-color overlapping ribbon heart",
      glow: "rgba(255, 99, 161, 0.85)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-fit" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3186ff"/><stop offset="45%" stop-color="#01af57"/><stop offset="72%" stop-color="#fec802"/><stop offset="100%" stop-color="#fc423f"/></linearGradient></defs><path d="M32 52S12 39 12 24a11 11 0 0120-6.2A11 11 0 0152 24c0 15-20 28-20 28z" fill="url(#ic-fit)"/></svg>`,
    },
    {
      name: "Workspace Sheets",
      desc: "Translucent angled cards · Additive cyan edge",
      glow: "rgba(121, 200, 255, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><rect x="13" y="16" width="16" height="32" rx="5" transform="skewY(-12)" fill="#4f6eff"/><rect x="24" y="18" width="16" height="32" rx="5" transform="skewY(-12)" fill="#3186ff"/><rect x="35" y="20" width="16" height="32" rx="5" transform="skewY(-12)" fill="#79c8ff"/></svg>`,
    },
    {
      name: "Health Pulse",
      desc: "Red + Blush · Bioluminescent heartbeat trace",
      glow: "rgba(255, 99, 161, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><rect x="10" y="14" width="44" height="36" rx="11" fill="#ffc4d9"/><path d="M12 34h10l5-12 8 20 5-8h12" fill="none" stroke="#fc3636" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    },
    {
      name: "Google Chat",
      desc: "Emerald + Cyan · Iconic smile writes on collision",
      glow: "rgba(121, 200, 255, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#01af57"/><stop offset="100%" stop-color="#5cd9c4"/></linearGradient></defs><path d="M20 15h24c8 0 12 5 12 12s-4 12-12 12H26l-9 7v-7.5C11 36.8 8 32.5 8 27c0-7 4-12 12-12z" fill="url(#ic-ch)"/><path d="M23 27c2.4 3.4 5.2 4.8 9 4.8s6.6-1.4 9-4.8" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>`,
    },
    {
      name: "Pixel Weather",
      desc: "Warm Gold + Rose halo · Soft dimensional cloud",
      glow: "rgba(254, 200, 2, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><radialGradient id="ic-sun" cx="45%" cy="45%" r="55%"><stop offset="0%" stop-color="#fff07a"/><stop offset="70%" stop-color="#fec802"/><stop offset="100%" stop-color="#ff9944"/></radialGradient></defs><circle cx="29" cy="30" r="16" fill="url(#ic-sun)"/><path d="M30 46h18a8 8 0 001.5-15.8A10 10 0 0031 32a7 7 0 00-1 14z" fill="#ffffff" opacity="0.95"/></svg>`,
    },
    {
      name: "Google Maps",
      desc: "Hue-shifted 4-color beacon pin",
      glow: "rgba(1, 175, 87, 0.9)",
      svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ic-mp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fc423f"/><stop offset="35%" stop-color="#fec802"/><stop offset="68%" stop-color="#01af57"/><stop offset="100%" stop-color="#3186ff"/></linearGradient></defs><path d="M32 10c-10 0-18 8-18 18 0 12.5 18 27 18 27s18-14.5 18-27c0-10-8-18-18-18z" fill="url(#ic-mp)"/><circle cx="32" cy="27" r="7" fill="#000"/></svg>`,
    },
  ];

  const centerGrid = document.getElementById("ib-center-grid");
  const icInspector = document.getElementById("ic-inspector-badge");
  const iconButtons = [];

  if (centerGrid) {
    ICONS_15.forEach((ic, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bento-icon-btn";
      btn.style.setProperty("--ic-glow", ic.glow);
      btn.setAttribute("aria-label", ic.name);
      btn.innerHTML = ic.svg;
      const ignite = () => {
        btn.classList.add("ignited");
        if (icInspector) icInspector.textContent = `${ic.name} — ${ic.desc}`;
        setTimeout(() => btn.classList.remove("ignited"), 680);
      };
      btn.addEventListener("pointerenter", () => {
        if (icInspector) icInspector.textContent = `${ic.name} — ${ic.desc}`;
      });
      btn.addEventListener("click", () => {
        ignite();
        Sound.chime(440 + (idx % 5) * 65, 0.24, 0.04);
      });
      centerGrid.appendChild(btn);
      iconButtons.push(btn);
    });
  }

  // Macro cards ignition
  function triggerMacro(id, cls = "igniting") {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 950);
  }
  const macroChat = document.getElementById("macro-chat");
  const macroDocs = document.getElementById("macro-docs");
  const macroKeep = document.getElementById("macro-keep");
  const macroGmail = document.getElementById("macro-gmail");
  if (macroChat) macroChat.addEventListener("click", () => { triggerMacro("macro-chat", "pulse"); Sound.chime(500, 0.28, 0.04); });
  if (macroDocs) macroDocs.addEventListener("click", () => { triggerMacro("macro-docs"); Sound.chime(560, 0.28, 0.04); });
  if (macroKeep) macroKeep.addEventListener("click", () => { triggerMacro("macro-keep"); Sound.chime(640, 0.28, 0.04); });
  if (macroGmail) macroGmail.addEventListener("click", () => { triggerMacro("macro-gmail"); Sound.chime(600, 0.28, 0.04); });

  function runBioluminescentWave() {
    Sound.chord([440, 554.37, 659.25, 880]);
    triggerMacro("macro-chat", "pulse");
    setTimeout(() => triggerMacro("macro-docs"), 180);
    iconButtons.forEach((btn, idx) => {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const delay = (row + col) * 75;
      setTimeout(() => {
        btn.classList.add("ignited");
        setTimeout(() => btn.classList.remove("ignited"), 580);
      }, delay);
    });
    setTimeout(() => triggerMacro("macro-keep"), 340);
    setTimeout(() => triggerMacro("macro-gmail"), 520);
  }
  const btnIconWave = document.getElementById("btn-icon-wave");
  if (btnIconWave) btnIconWave.addEventListener("click", runBioluminescentWave);

  const btnSil = document.getElementById("btn-silhouette");
  const iconsBento = document.getElementById("icons-bento");
  if (btnSil && iconsBento) {
    btnSil.addEventListener("click", () => {
      const on = iconsBento.classList.toggle("silhouette");
      btnSil.setAttribute("aria-pressed", String(on));
      Sound.chime(on ? 380 : 580, 0.2, 0.035);
    });
  }

  // --------------------------------------------------------------------------
  // 9. ACT VI — Wordmark Evolution (v4_sheet.png) & Fluid Gradient G Finale
  // --------------------------------------------------------------------------
  const WORDMARK_ERAS = [
    { year: "1998", name: "3D Extruded Perspective · Early Stanford Prototype", cls: "wm-era-0", letters: [["G","#dc1c13"],["o","#8e120c"],["o","#1924f5"],["g","#19d414"],["l","#f5df18"],["e","#dc1c13"]] },
    { year: "1998", name: "Baskerville Bold · Green-First Serif", cls: "wm-era-1", letters: [["G","#29a823"],["o","#d8281c"],["o","#ebc110"],["g","#1b5ed4"],["l","#29a823"],["e","#d8281c"]] },
    { year: "1999", name: "Catull Serif · Beveled Google!", cls: "wm-era-2", letters: [["G","#1d58d8"],["o","#d82418"],["o","#e9b90c"],["g","#1d58d8"],["l","#209e24"],["e","#d82418"],["!","#1d58d8"]] },
    { year: "2010", name: "Flat Catull · Lightened Classic Serif", cls: "wm-era-3", letters: [["G","#1963e8"],["o","#db3226"],["o","#f4b400"],["g","#1963e8"],["l","#0f9d58"],["e","#db3226"]] },
    { year: "2015", name: "Product Sans · Geometric Flat Mark", cls: "wm-era-4", letters: [["G","#4285f4"],["o","#ea4335"],["o","#fbbc05"],["g","#4285f4"],["l","#34a853"],["e","#ea4335"]] },
    { year: "2026", name: "Google Sans Flex · Brightened AI Era", cls: "wm-era-5", letters: [["G","#2f84fd"],["o","#fb3f3b"],["o","#fcbc00"],["g","#2f84fd"],["l","#01af57"],["e","#fb3f3b"]] },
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
    const padX = Math.max(36, first.x - 48);
    const endX = Math.min(w - 36, last.x + last.w + 48);

    let svg = `
      <line x1="${padX}" y1="${capY.toFixed(1)}" x2="${endX}" y2="${capY.toFixed(1)}" stroke="#3186ff" stroke-width="1" stroke-dasharray="4 4" opacity="0.55"/>
      <line x1="${padX}" y1="${xHeightY.toFixed(1)}" x2="${endX}" y2="${xHeightY.toFixed(1)}" stroke="#01af57" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>
      <line x1="${padX}" y1="${baseY.toFixed(1)}" x2="${endX}" y2="${baseY.toFixed(1)}" stroke="#fc423f" stroke-width="1" stroke-dasharray="4 4" opacity="0.55"/>
      <text x="${padX}" y="${(capY - 10).toFixed(1)}" fill="#2b6be0" font-family="JetBrains Mono,monospace" font-size="11">CAP HEIGHT · HAND-REFINED GOOGLE SANS FLEX TERMINALS</text>
      <text x="${padX}" y="${(baseY + 48).toFixed(1)}" fill="#d93025" font-family="JetBrains Mono,monospace" font-size="11">BASELINE · BRIGHTENED AI ERA PALETTE (#2F84FD · #FB3F3B · #FCBC00 · #01AF57)</text>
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
  window.addEventListener("resize", syncWordmarkXray);

  function renderWordmarkEra(idx, animate = true) {
    const era = WORDMARK_ERAS[idx];
    if (!era || !wmDisplay) return;
    currentEra = idx;
    wmSteps.forEach((s) => s.classList.toggle("active", Number(s.dataset.era) === idx));
    if (wmYear) wmYear.textContent = era.year;
    if (wmEraName) wmEraName.textContent = era.name;
    if (wmWrap) wmWrap.dataset.era = String(idx);

    const apply = () => {
      wmDisplay.className = `wm-display ${era.cls}`;
      wmDisplay.innerHTML = era.letters.map(([ch, col]) => `<span style="color:${col}">${ch}</span>`).join("");
      requestAnimationFrame(syncWordmarkXray);
    };
    if (!animate) { apply(); return; }
    wmDisplay.classList.add("morphing");
    setTimeout(() => {
      apply();
      wmDisplay.classList.remove("morphing");
      setTimeout(syncWordmarkXray, 220);
    }, 170);
  }
  renderWordmarkEra(5, false);

  wmSteps.forEach((step) => {
    step.addEventListener("click", () => {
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
  let finalePhase = 4; // 0=Chat, 1=Gmail, 2=Gemini, 3=Cloud, 4=Fluid G
  let finaleMorphT = 1;
  let finaleMouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  if (finaleCanvas) {
    const fctx = finaleCanvas.getContext("2d");
    finaleCanvas.addEventListener("pointermove", (e) => {
      const r = finaleCanvas.getBoundingClientRect();
      finaleMouse.tx = (e.clientX - r.left) / r.width;
      finaleMouse.ty = (e.clientY - r.top) / r.height;
    }, { passive: true });

    // Exact Google G vector path centered in 420x420
    function traceGoogleG(ctx, cx, cy, R) {
      const thick = R * 0.38;
      const rOut = R;
      const rIn = R - thick;
      const gapAngle = -0.68;
      const barHalf = thick * 0.48;
      ctx.beginPath();
      // Outer arc from ~0 rad clockwise around to gapAngle
      ctx.arc(cx, cy, rOut, -0.02, Math.PI * 2 + gapAngle, false);
      // Inner arc back
      ctx.arc(cx, cy, rIn, Math.PI * 2 + gapAngle, 0.14, true);
      ctx.closePath();
      // Crossbar of G
      ctx.rect(cx - 2, cy - barHalf, rOut + 1, barHalf * 2);
    }

    function drawFluidG(ts) {
      const t = ts * 0.001;
      finaleMouse.x += (finaleMouse.tx - finaleMouse.x) * 0.08;
      finaleMouse.y += (finaleMouse.ty - finaleMouse.y) * 0.08;
      finaleMorphT = Math.min(1, finaleMorphT + 0.045);

      const cw = finaleCanvas.width, ch = finaleCanvas.height;
      const cx = cw / 2, cy = ch / 2;
      fctx.clearRect(0, 0, cw, ch);

      const scale = 0.84 + 0.16 * (1 - Math.pow(1 - finaleMorphT, 3));
      fctx.save();
      fctx.translate(cx, cy);
      fctx.scale(scale, scale);
      fctx.translate(-cx, -cy);

      if (finalePhase === 4) {
        // Authentic Google G silhouette with open upper-right gap (-0.72 rad to 0 rad) & fluid 4-hue light field
        fctx.save();
        const R = 132;
        const thick = 46;
        const rMid = R - thick / 2;
        const gapTop = -0.72; // ~1:30 upper-right red terminal
        const rot = (finaleMouse.x - 0.5) * 0.65 + Math.sin(t * 0.75) * 0.1;

        // Continuous fluid hue-shifted conic gradient matching v0_part1 row 2 & v0_part2 finale
        const cg = fctx.createConicGradient(rot, cx, cy);
        cg.addColorStop(0.00, "#3186ff"); // 3 o'clock electric blue
        cg.addColorStop(0.14, "#2486ff"); // bottom-right blue
        cg.addColorStop(0.27, "#01af57"); // bottom green
        cg.addColorStop(0.42, "#24be4e"); // bottom-left lime-green
        cg.addColorStop(0.51, "#fec802"); // 9 o'clock golden yellow
        cg.addColorStop(0.61, "#ff7c1c"); // upper-left orange-coral blend
        cg.addColorStop(0.72, "#fc423f"); // top vivid red
        cg.addColorStop(0.86, "#ff4d6d"); // top-right red-pink hue shift
        cg.addColorStop(1.00, "#3186ff");

        // Draw outer circular G arc FROM 0.0 (3 o'clock) clockwise TO 2*PI + gapTop (1:30), leaving upper-right open!
        fctx.beginPath();
        fctx.arc(cx, cy, rMid, -0.02, Math.PI * 2 + gapTop, false);
        fctx.lineWidth = thick;
        fctx.lineCap = "butt";
        fctx.strokeStyle = cg;
        fctx.stroke();

        // Horizontal crossbar of G (centered vertically at cy, clipped flush to outer circle R)
        const barH = thick * 0.86;
        const barG = fctx.createLinearGradient(cx - 2, cy, cx + R, cy);
        barG.addColorStop(0, "#3186ff");
        barG.addColorStop(0.65, "#428eff");
        barG.addColorStop(1, "#5c9cff");
        fctx.fillStyle = barG;
        fctx.fillRect(cx - 2, cy - barH * 0.46, R + 2, barH);

        // Trim outer circular bound so crossbar meets outer radius flush
        fctx.globalCompositeOperation = "destination-in";
        fctx.beginPath();
        fctx.arc(cx, cy, R, 0, Math.PI * 2);
        fctx.fill();
        // Add subtle cursor-reactive soft specular bloom over the G
        fctx.globalCompositeOperation = "source-atop";
        const mx = cx + (finaleMouse.x - 0.5) * 140;
        const my = cy + (finaleMouse.y - 0.5) * 140;
        const spec = fctx.createRadialGradient(mx, my, 8, mx, my, 120);
        spec.addColorStop(0, "rgba(255, 255, 255, 0.28)");
        spec.addColorStop(1, "rgba(255, 255, 255, 0)");
        fctx.fillStyle = spec;
        fctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        fctx.restore();
      } else if (finalePhase === 0) {
        // Chat bubble icon
        const g = fctx.createLinearGradient(cx - 90, cy - 90, cx + 90, cy + 90);
        g.addColorStop(0, "#01af57"); g.addColorStop(1, "#79c8ff");
        fctx.fillStyle = g;
        fctx.beginPath();
        fctx.roundRect(cx - 96, cy - 72, 192, 134, 67);
        fctx.fill();
        fctx.beginPath();
        fctx.strokeStyle = "#fff"; fctx.lineWidth = 14; fctx.lineCap = "round";
        fctx.arc(cx, cy - 12, 34, 0.22 * Math.PI, 0.78 * Math.PI);
        fctx.stroke();
      } else if (finalePhase === 1) {
        // Gmail M icon
        fctx.lineWidth = 34; fctx.lineCap = "round"; fctx.lineJoin = "round";
        fctx.strokeStyle = "#3186ff"; fctx.beginPath(); fctx.moveTo(cx - 86, cy + 68); fctx.lineTo(cx - 86, cy - 52); fctx.stroke();
        fctx.strokeStyle = "#01af57"; fctx.beginPath(); fctx.moveTo(cx + 86, cy + 68); fctx.lineTo(cx + 86, cy - 52); fctx.stroke();
        const rg = fctx.createLinearGradient(cx - 86, cy - 52, cx + 86, cy + 20);
        rg.addColorStop(0, "#fc423f"); rg.addColorStop(0.55, "#ff5576"); rg.addColorStop(1, "#fec802");
        fctx.strokeStyle = rg;
        fctx.beginPath(); fctx.moveTo(cx - 86, cy - 52); fctx.lineTo(cx, cy + 16); fctx.lineTo(cx + 86, cy - 52); fctx.stroke();
      } else if (finalePhase === 2) {
        // Gemini 4-point luminous star
        const sg = fctx.createLinearGradient(cx - 110, cy - 110, cx + 110, cy + 110);
        sg.addColorStop(0, "#fc423f"); sg.addColorStop(0.32, "#fec802"); sg.addColorStop(0.65, "#01af57"); sg.addColorStop(1, "#3186ff");
        fctx.fillStyle = sg;
        fctx.beginPath();
        fctx.moveTo(cx, cy - 118);
        fctx.quadraticCurveTo(cx + 12, cy - 12, cx + 118, cy);
        fctx.quadraticCurveTo(cx + 12, cy + 12, cx, cy + 118);
        fctx.quadraticCurveTo(cx - 12, cy + 12, cx - 118, cy);
        fctx.quadraticCurveTo(cx - 12, cy - 12, cx, cy - 118);
        fctx.fill();
      } else if (finalePhase === 3) {
        // Google Cloud loop
        const clg = fctx.createLinearGradient(cx - 100, cy - 60, cx + 100, cy + 80);
        clg.addColorStop(0, "#fc423f"); clg.addColorStop(0.35, "#fec802"); clg.addColorStop(0.68, "#01af57"); clg.addColorStop(1, "#3186ff");
        fctx.strokeStyle = clg; fctx.lineWidth = 34; fctx.lineJoin = "round"; fctx.lineCap = "round";
        fctx.beginPath();
        fctx.arc(cx - 48, cy + 16, 46, Math.PI * 0.5, Math.PI * 1.55);
        fctx.arc(cx + 4, cy - 16, 56, Math.PI * 1.1, Math.PI * 1.95);
        fctx.arc(cx + 58, cy + 18, 44, Math.PI * 1.55, Math.PI * 0.5);
        fctx.closePath();
        fctx.stroke();
      }

      fctx.restore();
      requestAnimationFrame(drawFluidG);
    }
    requestAnimationFrame(drawFluidG);
  }

  let finaleTimers = [];
  function replayFinaleSequence() {
    finaleTimers.forEach(clearTimeout);
    finaleTimers = [];
    [0, 1, 2, 3, 4].forEach((ph, idx) => {
      finaleTimers.push(setTimeout(() => {
        finalePhase = ph;
        finaleMorphT = 0;
        Sound.chime(440 + idx * 75, 0.25, 0.04);
      }, idx * 540));
    });
  }
  const finaleReplayBtn = document.getElementById("finale-replay-btn");
  const finaleBox = document.getElementById("finale-morph-box");
  if (finaleReplayBtn) finaleReplayBtn.addEventListener("click", replayFinaleSequence);
  if (finaleBox) finaleBox.addEventListener("click", replayFinaleSequence);

  // --------------------------------------------------------------------------
  // 10. Auto Reel Choreographer (Guided Live Tour through All 6 Acts)
  // --------------------------------------------------------------------------
  const btnReel = document.getElementById("btn-reel");
  let reelActive = false;
  let reelTimers = [];

  function stopReel() {
    reelActive = false;
    reelTimers.forEach(clearTimeout);
    reelTimers = [];
    if (btnReel) {
      btnReel.setAttribute("aria-pressed", "false");
      btnReel.querySelector("span:last-child").textContent = "Auto Reel";
    }
  }

  function startReel() {
    reelActive = true;
    if (btnReel) {
      btnReel.setAttribute("aria-pressed", "true");
      btnReel.querySelector("span:last-child").textContent = "Stop Reel";
    }
    const steps = [
      { t: 0, fn: () => { document.getElementById("act-hero")?.scrollIntoView({ behavior: "smooth" }); runHeroPrompt("Help me imagine Alaska"); } },
      { t: 3600, fn: () => { document.getElementById("act-borealis")?.scrollIntoView({ behavior: "smooth" }); borealisAuto = true; setCadenceState("responding"); } },
      { t: 7200, fn: () => { document.getElementById("act-products")?.scrollIntoView({ behavior: "smooth" }); runAutoCircleToSearch(); if (tileAiMode) tileAiMode.dataset.expanded = "true"; } },
      { t: 11200, fn: () => { document.getElementById("act-colors")?.scrollIntoView({ behavior: "smooth" }); opoState.forEach((st) => { st.tx = 92; st.ty = 82; }); } },
      { t: 14800, fn: () => { document.getElementById("act-icons")?.scrollIntoView({ behavior: "smooth" }); runBioluminescentWave(); } },
      { t: 18400, fn: () => { document.getElementById("act-wordmark")?.scrollIntoView({ behavior: "smooth" }); playWordmarkEvolution(); setTimeout(replayFinaleSequence, 3200); } },
      { t: 24800, fn: () => stopReel() },
    ];
    steps.forEach((s) => reelTimers.push(setTimeout(s.fn, s.t)));
  }

  if (btnReel) {
    btnReel.addEventListener("click", () => { if (reelActive) stopReel(); else startReel(); });
  }
})();
