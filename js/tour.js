(function () {
  window.MathApp = window.MathApp || {};

  const STEPS = [
    {
      id: "settings",
      target: "#settingsBtn",
      mood: "happy",
      title: "Settings: Name, Theme & Text Size",
      body: "Tap Settings anytime to add your name, switch themes (Sunny, Ocean, Berry, Night), pick a festival background, and adjust text size.",
      preview: `<div class="tour-chips">
        <span class="tour-chip">👤 Add Name</span>
        <span class="tour-chip">🎨 4 Themes</span>
        <span class="tour-chip">A− / A / A+ / A++</span>
      </div>`,
    },
    {
      id: "buddy",
      target: "#buddyPicker",
      mood: "party",
      title: "Choose Your Math Buddy",
      body: "Pick your favorite character — Leo, Blaze, Splash, Mimi, or Sunny — to cheer you on through every lesson!",
      preview: `<div class="tour-chips">
        <span class="tour-chip">🧑 Leo</span>
        <span class="tour-chip">🦊 Blaze</span>
        <span class="tour-chip">🤖 Splash</span>
        <span class="tour-chip">🐱 Mimi</span>
        <span class="tour-chip">🐻 Sunny</span>
      </div>`,
    },
    {
      id: "resume",
      target: () => {
        const b = document.getElementById("resumeBanner");
        if (b && !b.classList.contains("hidden")) return b;
        return document.querySelector(".path-node");
      },
      mood: "idle",
      title: "Resume Anytime You Stop",
      body: "Need a break mid-lesson? Stop anytime — your exact question and progress are saved in your browser so you can resume right where you left off!",
      preview: `<div class="tour-mini-banner">
        <span>⏸️ <strong>SAVED IN PROGRESS</strong></span>
        <span class="tour-mini-btn blue">RESUME →</span>
      </div>`,
    },
    {
      id: "timer",
      target: "#settingsBtn",
      mood: "think",
      title: "Turn Off (or Set) Time Bound",
      body: "Prefer relaxed practice? In Settings, toggle Question Time Bound OFF anytime — or turn it ON for 30 sec to 2 min per question.",
      preview: `<div class="tour-chips">
        <span class="tour-chip is-green">⏱ Time Bound: OFF</span>
        <span class="tour-chip">ON • 30s – 2m</span>
      </div>`,
    },
    {
      id: "prev",
      target: null,
      mood: "think",
      title: "Go Back to Previous Questions",
      body: "Inside any lesson, tap ← Prev to review questions you already answered — and if you got one wrong, tap Try Again to master it!",
      preview: `<div class="tour-chips">
        <span class="tour-mini-btn outline">← Prev</span>
        <span class="tour-mini-btn green">🔄 Try Again</span>
      </div>`,
    },
    {
      id: "pictorial",
      target: null,
      mood: "happy",
      title: "Pictorial View for Easy Understanding",
      body: "Not understanding a question? Tap Pictorial (shortcut P) to see the exact same question using clear pictures instead of sentences!",
      preview: `<div class="tour-chips">
        <span class="tour-mini-btn outline">🖼️ Pictorial <kbd class="tour-kbd">P</kbd></span>
      </div>`,
    },
    {
      id: "hint",
      target: null,
      mood: "idle",
      title: "Use Hints When You Feel Stuck",
      body: "Tap Hint (shortcut H) anytime during a question for a small worked example that explains the trick without giving away the answer.",
      preview: `<div class="tour-chips">
        <span class="tour-mini-btn outline">💡 Hint <kbd class="tour-kbd">H</kbd></span>
      </div>`,
    },
    {
      id: "guide",
      target: null,
      mood: "party",
      title: "Check Guidebook & Guided Tour",
      body: "Tap GUIDE (shortcut G) for Key Ideas, Examples, and Try It Before Practice. Want to see this Guided Tour again? Replay it anytime inside Settings!",
      preview: `<div class="tour-chips">
        <span class="tour-mini-btn blue">📖 GUIDE <kbd class="tour-kbd">G</kbd></span>
        <span class="tour-mini-btn outline">🎯 Tour in Settings</span>
      </div>`,
    },
  ];

  let active = false;
  let idx = 0;
  let onDoneCb = null;
  let getBuddyIdCb = () => "leo";
  let els = null;
  let scrollTimer = null;

  function ensureDom() {
    if (els) return els;
    const root = document.createElement("div");
    root.id = "tourRoot";
    root.className = "tour-root hidden";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "tourTitle");
    root.innerHTML = `
      <div class="tour-backdrop" id="tourBackdrop"></div>
      <div class="tour-spot hidden" id="tourSpot" aria-hidden="true"></div>
      <div class="tour-card" id="tourCard">
        <div class="tour-top">
          <span class="tour-counter" id="tourCounter">1 / ${STEPS.length}</span>
          <button class="tour-skip-x" id="tourSkipX" type="button" aria-label="Close tour">✕</button>
        </div>
        <div class="tour-head">
          <div class="tour-buddy" id="tourBuddy"></div>
          <h3 class="tour-title" id="tourTitle"></h3>
        </div>
        <p class="tour-body" id="tourBody"></p>
        <div class="tour-preview" id="tourPreview"></div>
        <div class="tour-dots" id="tourDots" aria-hidden="true"></div>
        <div class="tour-actions">
          <button class="duo-btn duo-btn-ghost sm-btn" id="tourSkipBtn" type="button">Skip Tour</button>
          <div class="tour-nav">
            <button class="duo-btn duo-btn-outline sm-btn" id="tourBackBtn" type="button">← Back</button>
            <button class="duo-btn duo-btn-green sm-btn" id="tourNextBtn" type="button">Next →</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    els = {
      root,
      backdrop: root.querySelector("#tourBackdrop"),
      spot: root.querySelector("#tourSpot"),
      card: root.querySelector("#tourCard"),
      counter: root.querySelector("#tourCounter"),
      skipX: root.querySelector("#tourSkipX"),
      buddy: root.querySelector("#tourBuddy"),
      title: root.querySelector("#tourTitle"),
      body: root.querySelector("#tourBody"),
      preview: root.querySelector("#tourPreview"),
      dots: root.querySelector("#tourDots"),
      skipBtn: root.querySelector("#tourSkipBtn"),
      backBtn: root.querySelector("#tourBackBtn"),
      nextBtn: root.querySelector("#tourNextBtn"),
    };

    els.skipX.addEventListener("click", close);
    els.skipBtn.addEventListener("click", close);
    els.backBtn.addEventListener("click", () => {
      if (idx > 0) {
        idx--;
        playPop();
        renderStep();
      }
    });
    els.nextBtn.addEventListener("click", () => {
      if (idx < STEPS.length - 1) {
        idx++;
        playPop();
        renderStep();
      } else {
        playPop();
        close();
      }
    });

    window.addEventListener("resize", () => { if (active) positionSpotlight(); });
    window.addEventListener("scroll", () => {
      if (!active) return;
      clearTimeout(scrollTimer);
      positionSpotlight();
      scrollTimer = setTimeout(positionSpotlight, 120);
    }, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return els;
  }

  function playPop() {
    const U = window.MathApp && window.MathApp.utils;
    if (U && U.Sound && typeof U.Sound.pop === "function") U.Sound.pop();
  }

  function resolveTarget(step) {
    if (!step.target) return null;
    const el = typeof step.target === "function" ? step.target() : document.querySelector(step.target);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return el;
  }

  function positionSpotlight() {
    if (!active || !els) return;
    const step = STEPS[idx];
    const target = resolveTarget(step);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isNarrow = vw <= 640;

    if (!target) {
      els.spot.classList.add("hidden");
      els.backdrop.classList.remove("is-cut");
      els.card.classList.add("is-centered");
      els.card.style.top = "";
      els.card.style.left = "";
      els.card.style.right = "";
      els.card.style.marginInline = "";
      els.card.style.bottom = "";
      els.card.style.transform = "";
      return;
    }

    const pad = 7;
    const r = target.getBoundingClientRect();
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const width = Math.min(vw - left - 4, r.width + pad * 2);
    const height = Math.min(vh - top - 4, r.height + pad * 2);

    els.spot.classList.remove("hidden");
    els.backdrop.classList.add("is-cut");
    els.spot.style.top = `${top}px`;
    els.spot.style.left = `${left}px`;
    els.spot.style.width = `${width}px`;
    els.spot.style.height = `${height}px`;

    els.card.classList.remove("is-centered");
    if (isNarrow) {
      // On phones, anchor cleanly opposite the spotlight so neither overlaps
      els.card.style.left = "0";
      els.card.style.right = "0";
      els.card.style.marginInline = "auto";
      els.card.style.transform = "none";
      if (top + height / 2 > vh * 0.52) {
        els.card.style.top = "14px";
        els.card.style.bottom = "auto";
      } else {
        els.card.style.top = "auto";
        els.card.style.bottom = "14px";
      }
      return;
    }

    // Desktop positioning: below target if room, else above target, clamped inside viewport
    const cardW = Math.min(390, vw - 24);
    const cardH = els.card.offsetHeight || 290;
    let cardLeft = left + width / 2 - cardW / 2;
    cardLeft = Math.max(14, Math.min(vw - cardW - 14, cardLeft));

    let cardTop = top + height + 16;
    if (cardTop + cardH > vh - 14) {
      cardTop = Math.max(14, top - cardH - 16);
    }

    els.card.style.right = "auto";
    els.card.style.marginInline = "0";
    els.card.style.top = `${cardTop}px`;
    els.card.style.left = `${cardLeft}px`;
    els.card.style.bottom = "auto";
    els.card.style.transform = "none";
  }

  function renderStep() {
    const step = STEPS[idx];
    const C = window.MathApp && window.MathApp.characters;
    const buddyId = getBuddyIdCb();

    els.counter.textContent = `${idx + 1} / ${STEPS.length}`;
    els.title.textContent = step.title;
    els.body.textContent = step.body;
    els.preview.innerHTML = step.preview || "";
    if (C && typeof C.renderSvg === "function") {
      els.buddy.innerHTML = C.renderSvg(buddyId, step.mood || "idle", 56);
    }
    els.dots.innerHTML = STEPS.map((_, i) => `<span class="tour-dot ${i === idx ? "active" : i < idx ? "done" : ""}"></span>`).join("");

    els.backBtn.disabled = idx === 0;
    els.backBtn.style.visibility = idx === 0 ? "hidden" : "visible";
    els.nextBtn.textContent = idx === STEPS.length - 1 ? "LET'S PLAY! 🚀" : "Next →";

    const target = resolveTarget(step);
    if (target) {
      const r = target.getBoundingClientRect();
      const outOfView = r.top < 8 || r.bottom > window.innerHeight - 8;
      if (outOfView) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(positionSpotlight, 320);
      }
    }
    positionSpotlight();
    // Re-measure once rendered height settles
    requestAnimationFrame(positionSpotlight);
  }

  function onKeyDown(e) {
    if (!active) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowRight" || e.key === "Enter") {
      e.preventDefault();
      els.nextBtn.click();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      els.backBtn.click();
    }
  }

  function start(opts) {
    const o = opts || {};
    onDoneCb = typeof o.onDone === "function" ? o.onDone : null;
    if (typeof o.getBuddyId === "function") getBuddyIdCb = o.getBuddyId;
    ensureDom();
    idx = 0;
    active = true;
    els.root.classList.remove("hidden");
    renderStep();
    els.nextBtn.focus();
  }

  function close() {
    if (!active) return;
    active = false;
    if (els) {
      els.root.classList.add("hidden");
      els.spot.classList.add("hidden");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (onDoneCb) {
      const fn = onDoneCb;
      onDoneCb = null;
      fn();
    }
  }

  window.MathApp.tour = {
    start,
    close,
    isActive: () => active,
    STEPS,
  };
})();
