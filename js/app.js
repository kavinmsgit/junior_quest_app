(function () {
  const { TOPICS, getTopic, utils: U, questions: Q, lessons: L, characters: C, festivals: F } = window.MathApp;
  const STORAGE_KEY = "math-quest-duo-v1";
  const DAILY_GOAL_XP = 30;
  const MAX_HEARTS = 5;
  const HEART_REFILL_MS = 60 * 60 * 1000; // 1 hour per heart

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function defaultState() {
    return {
      name: "",
      buddyId: "leo",
      grade: 1,
      roundLen: 30,
      theme: "sunny",
      festival: "auto",
      sound: true,
      timerEnabled: false,
      timerSeconds: 90,
      fontSize: "md",
      tourDone: false,
      totalXP: 0,
      dailyXP: 0,
      lastDay: todayKey(),
      hearts: MAX_HEARTS,
      nextHeartAt: null,
      totalStars: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      savedLesson: null, // persisted paused/in-progress lesson
      topicStats: {}, // { [topicId]: { answered, correct, stars, lessonsDone } }
    };
  }

  function persistActiveLesson() {
    if (!quiz || !quiz.queue || quiz.queue.length === 0) {
      state.savedLesson = null;
      saveState();
      return;
    }
    const elapsedMs = Math.max(0, Date.now() - quiz.startTime);
    state.savedLesson = {
      topicId: quiz.topicId,
      grade: quiz.grade,
      queue: quiz.queue,
      history: quiz.history || [],
      totalTarget: quiz.totalTarget,
      doneCount: quiz.doneCount,
      roundStreak: quiz.roundStreak,
      firstTryCorrect: quiz.firstTryCorrect,
      firstTryTotal: quiz.firstTryTotal,
      lastDifficulty: quiz.lastDifficulty,
      tierStats: quiz.tierStats,
      isRefill: Boolean(quiz.isRefill),
      simplified: Boolean(quiz.simplified),
      elapsedMs,
      timeLeft: state.timerEnabled ? Math.max(5, qTimeLeft || state.timerSeconds || 90) : null,
      savedAt: Date.now(),
    };
    saveState();
  }

  function clearSavedLesson() {
    state.savedLesson = null;
    saveState();
  }

  function updateResumeBanner() {
    const banner = document.getElementById("resumeBanner");
    if (!banner) return;
    const saved = state.savedLesson;
    if (!saved || !Array.isArray(saved.queue) || saved.queue.length === 0) {
      banner.classList.add("hidden");
      return;
    }
    const t = getTopic(saved.topicId);
    const qNum = Math.min(saved.totalTarget, (saved.doneCount || 0) + 1);
    document.getElementById("resumeTitle").textContent = saved.isRefill
      ? `Heart Warm-up • Q ${qNum}/${saved.totalTarget}`
      : `${t.name} • Grade ${saved.grade} (Q ${qNum}/${saved.totalTarget})`;
    banner.classList.remove("hidden");
  }

  function resumeSavedLesson() {
    const saved = state.savedLesson;
    if (!saved || !Array.isArray(saved.queue) || saved.queue.length === 0) return;
    activeTopicId = saved.topicId;
    returnToQuiz = false;
    const lessonGrade = [1, 2, 3, 4, 5].includes(Number(saved.grade)) ? Number(saved.grade) : state.grade;
    quiz = {
      topicId: saved.topicId,
      grade: lessonGrade,
      queue: saved.queue,
      history: Array.isArray(saved.history) ? saved.history : [],
      reviewIdx: null,
      totalTarget: saved.totalTarget,
      doneCount: saved.doneCount || 0,
      answered: false,
      simplified: Boolean(saved.simplified),
      isRefill: Boolean(saved.isRefill),
      startTime: Date.now() - (saved.elapsedMs || 0),
      roundStreak: saved.roundStreak || 0,
      firstTryCorrect: saved.firstTryCorrect || 0,
      firstTryTotal: saved.firstTryTotal || 0,
      lastDifficulty: saved.lastDifficulty || (saved.queue[0] && saved.queue[0].difficulty) || "easy",
      tierStats: saved.tierStats || {
        easy: { right: 0, total: 0 },
        medium: { right: 0, total: 0 },
        hard: { right: 0, total: 0 },
      },
      pendingAnswer: null,
      lastCheckCorrect: false,
    };
    renderQuestion(Boolean(saved.simplified), saved.timeLeft);
    showView("quiz");
  }

  function formatCountdown(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function tickHeartRefill() {
    let changed = false;
    while (state.hearts < MAX_HEARTS && state.nextHeartAt && Date.now() >= state.nextHeartAt) {
      state.hearts++;
      changed = true;
      if (state.hearts >= MAX_HEARTS) {
        state.nextHeartAt = null;
      } else {
        state.nextHeartAt += HEART_REFILL_MS;
      }
    }
    if (state.hearts < MAX_HEARTS && !state.nextHeartAt) {
      state.nextHeartAt = Date.now() + HEART_REFILL_MS;
      changed = true;
    }
    if (state.hearts >= MAX_HEARTS && state.nextHeartAt !== null) {
      state.nextHeartAt = null;
      changed = true;
    }
    if (changed) {
      saveState();
      updateChrome();
    }
    const sideTimer = document.getElementById("sideHeartTimer");
    const modalTimer = document.getElementById("heartRefillCountdown");
    if (state.hearts < MAX_HEARTS && state.nextHeartAt) {
      const text = formatCountdown(state.nextHeartAt - Date.now());
      if (sideTimer) {
        sideTimer.textContent = `• ${text}`;
        sideTimer.classList.remove("hidden");
      }
      if (modalTimer) {
        modalTimer.textContent = `⏳ Next heart in ${text}`;
        modalTimer.classList.remove("hidden");
      }
    } else {
      if (sideTimer) sideTimer.classList.add("hidden");
      if (modalTimer) modalTimer.classList.add("hidden");
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const s = { ...defaultState(), ...JSON.parse(raw) };
      if (s.buddyId === "pip") s.buddyId = "leo";
      if (![1, 2, 3, 4, 5].includes(Number(s.grade))) s.grade = 1;
      else s.grade = Number(s.grade);
      if (!s.roundLen || s.roundLen < 30) s.roundLen = 30;
      if (!["sm", "md", "lg", "xl"].includes(s.fontSize)) s.fontSize = "md";
      if (![30, 60, 90, 120].includes(Number(s.timerSeconds))) s.timerSeconds = 90;
      else s.timerSeconds = Number(s.timerSeconds);
      s.timerEnabled = Boolean(s.timerEnabled);
      if (s.lastDay !== todayKey()) {
        s.dailyXP = 0;
        s.lastDay = todayKey();
        s.hearts = MAX_HEARTS;
      }
      s.topicStats = s.topicStats || {};
      return s;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  let state = loadState();
  let activeTopicId = "addition";
  let activeStudyTab = "lesson";
  let returnToQuiz = false;
  let popoverTopicId = null;

  // Lesson session state
  let quiz = null;
  // { topicId, grade, queue, totalTarget, doneCount, answered, simplified,
  //   isRefill, startTime, firstTryCorrect, firstTryTotal, pendingAnswer, lastCheckCorrect }

  const views = {
    home: document.getElementById("view-home"),
    study: document.getElementById("view-study"),
    quiz: document.getElementById("view-quiz"),
    summary: document.getElementById("view-summary"),
    progress: document.getElementById("view-progress"),
  };

  let activeViewName = "home";

  function syncTopbarHighlight() {
    const settingsOpen = !document.getElementById("settingsModal").classList.contains("hidden");
    const heartsOpen = !document.getElementById("heartsModal").classList.contains("hidden");
    const homeActive = activeViewName === "home" && !settingsOpen && !heartsOpen;
    const progActive = activeViewName === "progress" && !settingsOpen && !heartsOpen;

    document.getElementById("goHomeBtn").classList.toggle("topbar-active", homeActive);
    document.getElementById("goHomeBtn").setAttribute("aria-current", homeActive ? "page" : "false");
    document.getElementById("progressBtn").classList.toggle("topbar-active", progActive);
    document.getElementById("progressBtn").setAttribute("aria-current", progActive ? "page" : "false");
    document.getElementById("settingsBtn").classList.toggle("topbar-active", settingsOpen);
    document.getElementById("heartsHeaderBtn").classList.toggle("topbar-active", heartsOpen);
  }

  function showView(name) {
    activeViewName = name;
    Object.entries(views).forEach(([k, el]) => {
      el.classList.toggle("active", k === name);
    });
    document.body.classList.toggle("in-lesson", name === "quiz");
    syncTopbarHighlight();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getLevelTitle(xp) {
    const level = Math.floor(xp / 40) + 1;
    const titles = ["Math Explorer", "Star Solver", "Path Climber", "Math Wizard", "Number Hero", "Grand Champion"];
    return `${titles[Math.min(level - 1, titles.length - 1)]} • Lvl ${level}`;
  }

  function applyFestival(pref) {
    if (!F) return;
    const active = F.resolveFestival(pref || state.festival || "auto");
    document.documentElement.setAttribute("data-festival", active);
    const layer = document.getElementById("festivalLayer");
    if (layer) layer.innerHTML = F.buildLayerHtml(active);
    const pill = document.getElementById("festivalPill");
    if (pill) {
      const info = F.getFestival(active);
      if (info) {
        pill.textContent = `${info.emoji} ${info.badge}`;
        pill.classList.remove("hidden");
      } else {
        pill.classList.add("hidden");
      }
    }
  }

  function applyFontSize(size) {
    const valid = ["sm", "md", "lg", "xl"].includes(size) ? size : "md";
    document.documentElement.setAttribute("data-font-size", valid);
    document.querySelectorAll(".font-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.size === valid);
    });
  }

  // Configurable per-question countdown timer
  let qTimerId = null;
  let qTimeLeft = 90;
  let qTimerPaused = false;

  function renderTimerPill() {
    const el = document.getElementById("quizTimer");
    if (!el) return;
    if (!state.timerEnabled) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");
    const secs = Math.max(0, qTimeLeft);
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    el.textContent = `⏱ ${m}:${String(s).padStart(2, "0")}`;
    el.classList.remove("warn", "danger");
    if (secs <= 10) el.classList.add("danger");
    else if (secs <= 20) el.classList.add("warn");
  }

  function stopQuestionTimer() {
    if (qTimerId) {
      clearInterval(qTimerId);
      qTimerId = null;
    }
    qTimerPaused = false;
  }

  function pauseQuestionTimer() {
    qTimerPaused = true;
  }

  function resumeQuestionTimer() {
    qTimerPaused = false;
  }

  function startQuestionTimer(customSecs) {
    stopQuestionTimer();
    if (!state.timerEnabled) {
      renderTimerPill();
      return;
    }
    qTimeLeft = typeof customSecs === "number" && customSecs > 0
      ? Math.round(customSecs)
      : (Number(state.timerSeconds) || 90);
    renderTimerPill();
    qTimerId = setInterval(() => {
      if (!quiz || quiz.answered || quiz.reviewIdx !== null || qTimerPaused || !views.quiz.classList.contains("active")) return;
      qTimeLeft--;
      renderTimerPill();
      if (qTimeLeft <= 0) {
        stopQuestionTimer();
        checkCurrentAnswer({ timedOut: true });
      }
    }, 1000);
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelectorAll(".theme-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.theme === theme);
    });
  }

  function setLessonBuddy(mood, customLine) {
    const id = state.buddyId || "leo";
    const svgWrap = document.getElementById("lessonBuddySvg");
    const lineEl = document.getElementById("lessonBuddyLine");
    if (svgWrap) svgWrap.innerHTML = C.renderSvg(id, mood, 74);
    if (lineEl) lineEl.textContent = customLine || C.pickLine(id, mood);
  }

  function giggleEl(el) {
    if (!el) return;
    const svg = el.querySelector(".char-svg");
    if (!svg) return;
    svg.classList.remove("char-giggle");
    void svg.offsetWidth;
    svg.classList.add("char-giggle");
  }

  function renderBuddyWidgets() {
    const id = state.buddyId || "leo";
    const buddy = C.getBuddy(id);
    const homeSvg = document.getElementById("homeBuddySvg");
    if (homeSvg) homeSvg.innerHTML = C.renderSvg(id, "idle", 64);
    const homeLine = document.getElementById("homeBuddyLine");
    if (homeLine) homeLine.textContent = C.pickLine(id, "greet");

    const nameEl = document.getElementById("activeBuddyName");
    if (nameEl) nameEl.textContent = `${buddy.name} • ${buddy.role}`;

    const heartsSvg = document.getElementById("heartsBuddySvg");
    if (heartsSvg) heartsSvg.innerHTML = C.renderSvg(id, "oops", 92);

    const picker = document.getElementById("buddyPicker");
    if (picker) {
      picker.innerHTML = C.CAST.map((b) => `
        <button class="buddy-chip ${b.id === id ? "active" : ""}" data-buddy="${b.id}" type="button" title="${b.name} — ${b.role}" aria-label="Choose ${b.name}">
          ${C.renderSvg(b.id, b.id === id ? "happy" : "idle", 38)}
        </button>`).join("");
      picker.querySelectorAll(".buddy-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          state.buddyId = chip.dataset.buddy;
          saveState();
          U.Sound.pop();
          renderPath();
        });
      });
    }
  }

  function updateChrome() {
    const customName = (state.name || "").trim();
    document.getElementById("headerName").textContent = customName ? `${customName}'s Math` : "Math Quest";
    document.getElementById("heroTitle").textContent = customName ? `Hi ${customName}! Let's learn math.` : "Let's master math!";
    document.getElementById("headerGradeLabel").textContent = `Grade ${state.grade}`;
    document.getElementById("unitKicker").textContent = `UNIT ${state.grade} • GRADE ${state.grade} PATH`;
    const studyGB = document.getElementById("studyGradeBadge");
    if (studyGB) studyGB.textContent = `Grade ${state.grade}`;
    const progGB = document.getElementById("progressGradeBadge");
    if (progGB) progGB.textContent = `Grade ${state.grade}`;
    const lessonGB = document.getElementById("lessonGradeBadge");
    if (lessonGB) lessonGB.textContent = `Grade ${(quiz && quiz.grade) || state.grade}`;
    document.getElementById("progressTitle").textContent = customName ? `${customName}'s Stats` : "My Stats";
    document.querySelector(".brand-badge").textContent = customName ? customName.charAt(0).toUpperCase() : "M";
    document.title = customName ? `${customName}'s Math — Grades 1 to 5` : "Math Quest — Grades 1 to 5";

    document.getElementById("statXP").textContent = state.totalXP;
    document.getElementById("statStreak").textContent = state.currentStreak;
    document.getElementById("statHearts").textContent = `${state.hearts}/${MAX_HEARTS}`;
    document.getElementById("sideHearts").textContent = state.hearts;
    document.getElementById("lessonHeartCount").textContent = `${state.hearts}/${MAX_HEARTS}`;

    // Daily goal
    const pct = Math.min(100, Math.round((state.dailyXP / DAILY_GOAL_XP) * 100));
    document.getElementById("goalBadge").textContent = `${state.dailyXP} / ${DAILY_GOAL_XP} XP`;
    document.getElementById("goalBarFill").style.width = `${pct}%`;
    document.getElementById("goalMsg").textContent =
      state.dailyXP >= DAILY_GOAL_XP
        ? "Daily goal smashed! Keep going! 🎉"
        : `${DAILY_GOAL_XP - state.dailyXP} XP left to hit today's goal!`;

    document.getElementById("levelTitle").textContent = getLevelTitle(state.totalXP);
    document.getElementById("starsSummary").textContent = `${state.totalStars} star${state.totalStars === 1 ? "" : "s"} collected`;
    document.getElementById("lenDisplay").textContent = `${state.roundLen} Qs`;

    U.Sound.enabled = state.sound;
    document.getElementById("soundOnIcon").classList.toggle("hidden", !state.sound);
    document.getElementById("soundOffIcon").classList.toggle("hidden", state.sound);
    document.getElementById("soundBtn").setAttribute("aria-pressed", String(state.sound));

    document.querySelectorAll(".grade-pill").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.grade) === state.grade);
    });
    document.querySelectorAll(".len-pill").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.len) === state.roundLen);
    });
    updateResumeBanner();
    renderBuddyWidgets();
  }

  // ---- WINDING DUOLINGO LEARNING PATH ----
  function renderPath() {
    updateChrome();
    const container = document.getElementById("skillPath");
    const offsets = [0, 48, 76, 48, 0, -48, -76, 0];
    const isMobile = window.innerWidth <= 560;
    const scale = isMobile ? 0.52 : 1;

    // Next recommended active node is first topic with < 3 lessons completed
    let activeFound = false;
    const html = TOPICS.map((t, idx) => {
      const stat = state.topicStats[t.id] || { lessonsDone: 0, stars: 0, answered: 0, correct: 0 };
      const done = Math.min(3, stat.lessonsDone || 0);
      const isCrown = done >= 3;
      const isNext = !activeFound && !isCrown;
      if (isNext) activeFound = true;

      const xShift = Math.round(offsets[idx % offsets.length] * scale);
      const radius = 46;
      const circ = 2 * Math.PI * radius;
      const dashOffset = circ * (1 - done / 3);

      const nodeBg = isCrown ? "#ffc800" : t.color;
      const nodeDark = isCrown ? "#e0a800" : t.dark;

      // Friendly cheering side buddies along the winding path (like Duolingo)
      const sideCast = C.CAST.filter((b) => b.id !== (state.buddyId || "leo"));
      let sideBuddyHtml = "";
      if (idx === 2 && sideCast[0]) {
        sideBuddyHtml = `<button class="path-side-buddy right" type="button" aria-label="${sideCast[0].name} cheering">${C.renderSvg(sideCast[0].id, "happy", 78)}</button>`;
      } else if (idx === 5 && sideCast[1]) {
        sideBuddyHtml = `<button class="path-side-buddy left" type="button" aria-label="${sideCast[1].name} cheering">${C.renderSvg(sideCast[1].id, "idle", 78)}</button>`;
      }

      return `
        ${idx > 0 ? `<div class="path-connector"></div>` : ""}
        <div class="path-row" style="transform: translateX(${xShift}px);">
          <div class="path-node-wrap">
            ${sideBuddyHtml}
            ${isNext ? `<div class="path-start-bubble">START</div>` : ""}
            <svg class="path-ring" viewBox="0 0 104 104" aria-hidden="true">
              <circle cx="52" cy="52" r="${radius}" fill="none" stroke="var(--border)" stroke-width="8" />
              ${done > 0
                ? `<circle cx="52" cy="52" r="${radius}" fill="none" stroke="${isCrown ? "#ffc800" : t.color}" stroke-width="8" stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" transform="rotate(-90 52 52)" />`
                : ""}
            </svg>
            <button class="path-node" data-topic="${t.id}" type="button"
              style="--node-color:${nodeBg};--node-dark:${nodeDark};"
              aria-label="${t.name} (${done} of 3)">
              ${t.icon}
            </button>
          </div>
          <div class="path-label">
            <span>${t.name}</span>
            ${isCrown ? `<span class="path-crown" title="Mastered!">👑</span>` : `<span style="color:var(--muted);font-size:0.8rem;">${done}/3</span>`}
          </div>
        </div>`;
    }).join("");

    container.innerHTML = html;
    container.querySelectorAll(".path-node").forEach((btn) => {
      btn.addEventListener("click", () => {
        U.Sound.pop();
        openNodePopover(btn.dataset.topic);
      });
    });
    container.querySelectorAll(".path-side-buddy").forEach((btn) => {
      btn.addEventListener("click", () => {
        U.Sound.pop();
        giggleEl(btn);
      });
    });
  }

  function openNodePopover(topicId) {
    popoverTopicId = topicId;
    const t = getTopic(topicId);
    const stat = state.topicStats[topicId] || { lessonsDone: 0 };
    const lvl = Math.min(3, stat.lessonsDone || 0);

    const iconEl = document.getElementById("popIcon");
    iconEl.textContent = t.icon;
    iconEl.style.background = t.color;
    iconEl.style.borderBottom = `3px solid ${t.dark}`;

    document.getElementById("popTitle").textContent = t.name;
    document.getElementById("popLevel").textContent = `Level ${lvl} of 3 • Grade ${state.grade}`;
    document.getElementById("popDesc").textContent = t.descByGrade[state.grade];
    document.getElementById("popStartBtn").textContent = lvl >= 3 ? `PRACTICE +${Math.max(30, state.roundLen)} XP` : `START +${Math.max(30, state.roundLen)} XP`;

    document.getElementById("nodePopoverBackdrop").classList.remove("hidden");
  }

  function closeNodePopover() {
    document.getElementById("nodePopoverBackdrop").classList.add("hidden");
  }

  // ---- STUDY / GUIDEBOOK ----
  function openStudy(topicId, fromQuiz) {
    activeTopicId = topicId;
    returnToQuiz = Boolean(fromQuiz);
    activeStudyTab = "lesson";
    const t = getTopic(topicId);
    const lesson = L.getLesson(topicId, state.grade);

    document.getElementById("studyGradeBadge").textContent = `Grade ${state.grade}`;
    const iconEl = document.getElementById("studyIcon");
    iconEl.textContent = t.icon;
    iconEl.style.background = t.color;
    iconEl.style.borderBottomColor = t.dark;

    document.getElementById("studyTitle").textContent = t.name;
    document.getElementById("studySubtitle").textContent = lesson.subtitle;
    document.getElementById("studyBackBtn").textContent = returnToQuiz ? "← Back to Lesson" : "← Back";
    document.getElementById("startQuizFromStudyBtn").textContent = returnToQuiz ? "RETURN TO LESSON →" : `START ${t.name.toUpperCase()} →`;

    renderStudyTab();
    showView("study");
  }

  function renderStudyTab() {
    const lesson = L.getLesson(activeTopicId, state.grade);
    document.querySelectorAll(".study-tab").forEach((tab) => {
      const on = tab.dataset.tab === activeStudyTab;
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", String(on));
    });
    const body = document.getElementById("studyBody");
    if (activeStudyTab === "lesson") {
      body.innerHTML = `
        <ul class="lesson-points">
          ${lesson.points.map((p) => `<li><span class="lesson-bullet">✦</span><span>${U.escapeHtml(p)}</span></li>`).join("")}
        </ul>
        ${lesson.visual ? `<div class="visual-box">${lesson.visual}</div>` : ""}`;
    } else if (activeStudyTab === "example") {
      body.innerHTML = `
        <div class="worked-steps">
          ${lesson.steps.map((s, i) => `<div class="step-item"><span class="step-num">${i + 1}</span><span>${U.escapeHtml(s)}</span></div>`).join("")}
        </div>
        ${lesson.exampleVisual ? `<div class="visual-box">${lesson.exampleVisual}</div>` : ""}`;
    } else {
      body.innerHTML = `<div class="visual-box" id="livePlayground"></div>`;
      L.mountPlayground(body.querySelector("#livePlayground"), lesson.playgroundType, state.grade);
    }
  }

  // ---- DUOLINGO INTERACTIVE LESSON ENGINE ----
  function startLesson(topicId, isRefill) {
    if (!isRefill && state.hearts <= 0) {
      document.getElementById("heartsModal").classList.remove("hidden");
      return;
    }
    activeTopicId = topicId;
    returnToQuiz = false;
    const len = isRefill ? 3 : Math.max(30, state.roundLen || 30);
    const generated = Q.generateRound(isRefill ? "mixed" : topicId, state.grade, len, { isRefill }).map((q) => ({
      ...q,
      isRetry: false,
    }));

    quiz = {
      topicId: isRefill ? "mixed" : topicId,
      grade: state.grade,
      queue: generated,
      history: [],
      reviewIdx: null,
      totalTarget: generated.length,
      doneCount: 0,
      answered: false,
      simplified: false,
      isRefill: Boolean(isRefill),
      startTime: Date.now(),
      roundStreak: 0,
      firstTryCorrect: 0,
      firstTryTotal: 0,
      lastDifficulty: generated[0]?.difficulty || "easy",
      tierStats: {
        easy: { right: 0, total: 0 },
        medium: { right: 0, total: 0 },
        hard: { right: 0, total: 0 },
      },
      pendingAnswer: null,
      lastCheckCorrect: false,
    };
    renderQuestion();
    persistActiveLesson();
    showView("quiz");
  }

  function setCheckEnabled(enabled) {
    document.getElementById("checkBtn").disabled = !enabled;
  }

  function currentQ() {
    return quiz.queue[0];
  }

  function applyQuestionWording() {
    if (!quiz) return;
    const q = currentQ();
    const isSimple = Boolean(quiz.simplified);

    const promptEl = document.getElementById("questionPrompt");
    const promptText = isSimple ? q.simplePrompt : q.prompt;
    if (promptText) {
      promptEl.textContent = promptText;
      promptEl.classList.remove("hidden");
    } else {
      promptEl.textContent = "";
      promptEl.classList.add("hidden");
    }

    const subText = isSimple ? q.simpleSubPrompt : q.subPrompt;
    const sub = document.getElementById("questionSubprompt");
    if (subText) {
      sub.textContent = subText;
      sub.classList.remove("hidden");
    } else {
      sub.classList.add("hidden");
    }

    const visSvg = isSimple ? q.simpleVisualSvg : q.visualSvg;
    const vis = document.getElementById("questionVisual");
    if (visSvg) {
      vis.innerHTML = visSvg;
      vis.classList.remove("hidden");
    } else {
      vis.innerHTML = "";
      vis.classList.add("hidden");
    }

    document.getElementById("qSimpleBadge").classList.toggle("hidden", !isSimple);
    const btn = document.getElementById("simplifyBtn");
    btn.setAttribute("aria-pressed", String(isSimple));
    btn.innerHTML = isSimple
      ? `↩ Original <kbd class="kbd-hint">P</kbd>`
      : `🖼️ Pictorial <kbd class="kbd-hint">P</kbd>`;
  }

  function renderInteractiveArea(q) {
    const area = document.getElementById("interactiveArea");
    quiz.pendingAnswer = null;
    setCheckEnabled(false);

    // Helper: reversible toggle between Build/Shade/Type and 4 selectable choices!
    const origType = q.originalInteractiveType || q.interactiveType;
    const origLabel = q.originalInteractiveLabel || q.interactiveLabel;

    const addSwitchToChoices = () => {
      if (q.interactiveType === "choice" || q.interactiveType === "tiles") return;
      const wrap = document.createElement("div");
      wrap.className = "mode-switch-row";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mode-switch-btn";
      btn.textContent = "🎯 Show 4 choices instead";
      btn.addEventListener("click", () => {
        if (quiz.answered) return;
        U.Sound.pop();
        const choiceQ = {
          ...q,
          originalInteractiveType: origType,
          originalInteractiveLabel: origLabel,
          interactiveType: "choice",
          interactiveLabel: "Choose one",
        };
        quiz.queue[0] = choiceQ;
        document.getElementById("qModePill").textContent = "Choose one";
        renderInteractiveArea(choiceQ);
      });
      wrap.appendChild(btn);
      area.appendChild(wrap);
    };

    const addSwitchBack = () => {
      if (!q.originalInteractiveType || q.originalInteractiveType === "choice") return;
      const modeName = q.originalInteractiveType === "shade"
        ? "Shade Bar"
        : q.originalInteractiveType === "build"
        ? "Build Objects"
        : q.originalInteractiveType === "type"
        ? "Type Answer"
        : "Original Mode";
      const wrap = document.createElement("div");
      wrap.className = "mode-switch-row";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mode-switch-btn";
      btn.textContent = `↩ Back to ${modeName}`;
      btn.addEventListener("click", () => {
        if (quiz.answered) return;
        U.Sound.pop();
        const backQ = {
          ...q,
          interactiveType: q.originalInteractiveType,
          interactiveLabel: q.originalInteractiveLabel,
        };
        quiz.queue[0] = backQ;
        document.getElementById("qModePill").textContent = backQ.interactiveLabel || modeName;
        renderInteractiveArea(backQ);
      });
      wrap.appendChild(btn);
      area.appendChild(wrap);
    };

    // TYPE 2: TAP-TO-SHADE FRACTION BUILDER
    if (q.interactiveType === "shade" && q.shadeTarget) {
      const den = q.shadeTarget.den;
      const shaded = Array(den).fill(false);
      area.innerHTML = `
        <div class="shade-stage">
          <div class="shade-bar" role="group" aria-label="Tap pieces to shade">
            ${shaded.map((_, i) => `<button class="shade-piece" data-piece="${i}" type="button" aria-label="Piece ${i + 1}"></button>`).join("")}
          </div>
          <div class="shade-readout" id="shadeReadout">0 / ${den}</div>
        </div>`;
      const updateShade = () => {
        const cnt = shaded.filter(Boolean).length;
        area.querySelector("#shadeReadout").textContent = `${cnt} / ${den}`;
        quiz.pendingAnswer = `${cnt}/${den}`;
        setCheckEnabled(cnt > 0);
      };
      area.querySelectorAll(".shade-piece").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (quiz.answered) return;
          const idx = Number(btn.dataset.piece);
          shaded[idx] = !shaded[idx];
          btn.classList.toggle("on", shaded[idx]);
          U.Sound.pop();
          updateShade();
        });
      });
      addSwitchToChoices();
      return;
    }

    // TYPE 3: TAP-TO-BUILD OBJECT COUNTER
    if (q.interactiveType === "build") {
      let count = 0;
      const emoji = q.buildEmoji || "⭐";
      const maxVal = q.buildMax || 20;
      area.innerHTML = `
        <div class="build-stage">
          <div class="build-tray" id="buildTray">
            <span class="build-empty">Tap + to add ${emoji}</span>
          </div>
          <div class="build-controls">
            <button class="duo-btn duo-btn-outline" id="buildMinus" type="button">−</button>
            <div class="build-count" id="buildCount">0</div>
            <button class="duo-btn duo-btn-blue" id="buildPlus" type="button">+ ${emoji}</button>
          </div>
        </div>`;
      const drawTray = () => {
        const tray = area.querySelector("#buildTray");
        if (count === 0) {
          tray.innerHTML = `<span class="build-empty">Tap + to add ${emoji}</span>`;
        } else {
          tray.innerHTML = Array.from({ length: count }, (_, i) => `<span class="build-item" data-i="${i}" title="Tap to remove">${emoji}</span>`).join("");
          tray.querySelectorAll(".build-item").forEach((el) => {
            el.addEventListener("click", () => {
              if (quiz.answered) return;
              count = Math.max(0, count - 1);
              U.Sound.pop();
              drawTray();
            });
          });
        }
        area.querySelector("#buildCount").textContent = count;
        quiz.pendingAnswer = String(count);
        setCheckEnabled(count > 0);
      };
      area.querySelector("#buildPlus").addEventListener("click", () => {
        if (quiz.answered || count >= maxVal) return;
        count++;
        U.Sound.pop();
        drawTray();
      });
      area.querySelector("#buildMinus").addEventListener("click", () => {
        if (quiz.answered || count <= 0) return;
        count--;
        U.Sound.pop();
        drawTray();
      });
      addSwitchToChoices();
      return;
    }

    // TYPE 4: TYPE ANSWER + TOUCH NUMBER PAD
    if (q.interactiveType === "type") {
      const hasDot = q.answerText.includes(".");
      area.innerHTML = `
        <div class="type-stage">
          <input class="type-input" id="typeInput" type="text" inputmode="decimal" placeholder="?" autocomplete="off" />
          <div class="numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => `<button class="pad-btn" data-key="${d}" type="button">${d}</button>`).join("")}
            <button class="pad-btn pad-special" data-key="${hasDot ? "." : "C"}" type="button">${hasDot ? "." : "CLR"}</button>
            <button class="pad-btn" data-key="0" type="button">0</button>
            <button class="pad-btn pad-special" data-key="BS" type="button">⌫</button>
          </div>
        </div>`;
      const input = area.querySelector("#typeInput");
      const sync = () => {
        const val = input.value.trim();
        quiz.pendingAnswer = val;
        setCheckEnabled(val.length > 0);
      };
      input.addEventListener("input", sync);
      area.querySelectorAll(".pad-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (quiz.answered) return;
          const k = btn.dataset.key;
          if (k === "BS") input.value = input.value.slice(0, -1);
          else if (k === "C") input.value = "";
          else if (k === "." && input.value.includes(".")) return;
          else if (input.value.length < 10) input.value += k;
          U.Sound.pop();
          sync();
        });
      });
      setTimeout(() => input.focus(), 60);
      addSwitchToChoices();
      return;
    }

    // TYPE 5: DUOLINGO TAP-A-TILE BANK
    if (q.interactiveType === "tiles") {
      let chosenIdx = null;
      let left = "";
      let right = "";
      if (q.prompt.includes("___")) {
        [left, right] = q.prompt.split("___");
      } else if (q.prompt.includes("?")) {
        const parts = q.prompt.split("?");
        left = parts[0];
        right = parts.slice(1).join("?");
      }
      area.innerHTML = `
        <div class="tile-stage">
          <div class="tile-slot-row">
            ${left ? `<span class="tile-static">${U.escapeHtml(left.trim())}</span>` : ""}
            <button class="tile-slot" id="tileSlot" type="button">?</button>
            ${right ? `<span class="tile-static">${U.escapeHtml(right.trim())}</span>` : ""}
          </div>
          <div class="tile-bank">
            ${q.options.map((opt, i) => `<button class="tile-btn" data-idx="${i}" type="button">${U.escapeHtml(opt)}</button>`).join("")}
          </div>
        </div>`;
      const slot = area.querySelector("#tileSlot");
      const buttons = area.querySelectorAll(".tile-btn");
      const sync = () => {
        buttons.forEach((b, i) => b.classList.toggle("used", i === chosenIdx));
        if (chosenIdx === null) {
          slot.textContent = "?";
          slot.classList.remove("filled");
          quiz.pendingAnswer = null;
          setCheckEnabled(false);
        } else {
          slot.textContent = q.options[chosenIdx];
          slot.classList.add("filled");
          quiz.pendingAnswer = q.options[chosenIdx];
          setCheckEnabled(true);
        }
      };
      buttons.forEach((b) => {
        b.addEventListener("click", () => {
          if (quiz.answered) return;
          chosenIdx = Number(b.dataset.idx);
          U.Sound.pop();
          sync();
        });
      });
      slot.addEventListener("click", () => {
        if (quiz.answered || chosenIdx === null) return;
        chosenIdx = null;
        U.Sound.pop();
        sync();
      });
      return;
    }

    // TYPE 1: TACTILE 3D MULTIPLE CHOICE
    area.innerHTML = `
      <div class="choice-grid">
        ${q.options.map((opt, i) => `
          <button class="choice-card" data-idx="${i}" type="button">
            <span class="option-key">${i + 1}</span>
            <span class="option-label">${U.escapeHtml(opt)}</span>
          </button>`).join("")}
      </div>`;
    const cards = area.querySelectorAll(".choice-card");
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        if (quiz.answered) return;
        const idx = Number(card.dataset.idx);
        cards.forEach((c, j) => c.classList.toggle("selected", j === idx));
        quiz.pendingAnswer = q.options[idx];
        U.Sound.pop();
        setCheckEnabled(true);
      });
    });
    addSwitchBack();
  }

  function renderHistoryReview() {
    if (!quiz || quiz.reviewIdx === null) return;
    const entry = quiz.history[quiz.reviewIdx];
    if (!entry) {
      exitHistoryReview();
      return;
    }
    pauseQuestionTimer();
    const rq = entry.q;
    const topic = getTopic(rq.topic);

    document.getElementById("reviewModeBanner").classList.remove("hidden");
    document.getElementById("reviewModeLabel").textContent =
      `👀 Answered Question ${quiz.reviewIdx + 1} of ${quiz.history.length}`;

    document.getElementById("levelUpToast").classList.add("hidden");
    const badge = document.getElementById("qTopicBadge");
    badge.textContent = topic.name;
    badge.style.background = topic.soft;
    badge.style.color = topic.dark;
    const diff = rq.difficulty || "easy";
    const diffBadge = document.getElementById("qDiffBadge");
    diffBadge.className = `q-diff-badge diff-${diff}`;
    diffBadge.textContent = diff === "easy" ? "🟢 Easy" : diff === "medium" ? "🟡 Medium" : "🔴 Hard";
    document.getElementById("qModePill").textContent = "Read-only review";
    document.getElementById("qSimpleBadge").classList.add("hidden");
    document.getElementById("qRetryBadge").classList.add("hidden");
    document.getElementById("qStreakBadge").classList.add("hidden");

    const promptEl = document.getElementById("questionPrompt");
    promptEl.textContent = rq.prompt;
    promptEl.classList.remove("hidden");
    const sub = document.getElementById("questionSubprompt");
    if (rq.subPrompt) { sub.textContent = rq.subPrompt; sub.classList.remove("hidden"); }
    else sub.classList.add("hidden");

    const vis = document.getElementById("questionVisual");
    if (rq.visualSvg) { vis.innerHTML = rq.visualSvg; vis.classList.remove("hidden"); }
    else { vis.innerHTML = ""; vis.classList.add("hidden"); }

    document.getElementById("interactiveArea").classList.add("hidden");
    document.getElementById("hintBox").classList.add("hidden");

    const revCard = document.getElementById("historyReviewCard");
    revCard.className = `history-review-card ${entry.isCorrect ? "was-correct" : "was-wrong"}`;
    const statusText = entry.timedOut ? "⏱ Time's up" : entry.isCorrect ? "✓ Correct!" : "✕ Missed";
    const yourText = entry.timedOut ? "No answer" : entry.userVal;
    const sig = `${rq.topic}|${rq.prompt}|${rq.answerText}`;
    const alreadyFixed = !entry.isCorrect && quiz.history.some(
      (h, idx) => idx > quiz.reviewIdx && h.isCorrect && `${h.q.topic}|${h.q.prompt}|${h.q.answerText}` === sig
    );
    const retryHtml = !entry.isCorrect
      ? (alreadyFixed
          ? `<div class="hrev-fixed-pill">✓ Fixed on retry!</div>`
          : `<div class="hrev-actions"><button class="duo-btn duo-btn-green sm-btn" id="historyRetryBtn" type="button">🔄 Try Again</button></div>`)
      : "";
    revCard.innerHTML = `
      <div class="hrev-status">${statusText}</div>
      <div class="hrev-meta">Your answer: <strong>${U.escapeHtml(yourText)}</strong> • Correct: <strong>${U.escapeHtml(rq.answerText)}</strong></div>
      <div class="hrev-explain">${U.escapeHtml(rq.explanation)}</div>
      ${retryHtml}
    `;
    const retryBtn = revCard.querySelector("#historyRetryBtn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        U.Sound.pop();
        retryHistoryQuestion(entry.q);
      });
    }
    revCard.classList.remove("hidden");

    setLessonBuddy(entry.isCorrect ? "happy" : "think", entry.isCorrect ? "Great job on this one!" : "Here's how to solve it!");

    document.getElementById("drawerIdle").classList.add("hidden");
    document.getElementById("drawerReview").classList.remove("hidden");
    document.getElementById("reviewPrevBtn").disabled = quiz.reviewIdx <= 0;
    document.getElementById("reviewNextBtn").disabled = quiz.reviewIdx >= quiz.history.length - 1;
  }

  function retryHistoryQuestion(rq) {
    if (!quiz || !rq) return;
    const sig = `${rq.topic}|${rq.prompt}|${rq.answerText}`;
    // Remove any pending retry copy from later in the queue so it won't appear twice
    const existingIdx = quiz.queue.findIndex(
      (item) => item.isRetry && `${item.topic}|${item.prompt}|${item.answerText}` === sig
    );
    let retryQ;
    if (existingIdx === 0) {
      // Already the active front question
      exitHistoryReview();
      return;
    } else if (existingIdx > 0) {
      retryQ = quiz.queue.splice(existingIdx, 1)[0];
    } else {
      retryQ = { ...rq, isRetry: true, extraPractice: true };
    }
    quiz.queue.unshift(retryQ);
    quiz.reviewIdx = null;
    renderQuestion();
    persistActiveLesson();
  }

  function exitHistoryReview() {
    if (!quiz) return;
    quiz.reviewIdx = null;
    const q = currentQ();
    const topic = getTopic(q.topic);
    const diff = q.difficulty || "easy";

    document.getElementById("reviewModeBanner").classList.add("hidden");
    document.getElementById("historyReviewCard").classList.add("hidden");
    document.getElementById("interactiveArea").classList.remove("hidden");
    document.getElementById("drawerReview").classList.add("hidden");
    document.getElementById("drawerIdle").classList.remove("hidden");

    const badge = document.getElementById("qTopicBadge");
    badge.textContent = quiz.isRefill ? `❤️ Warm-up • ${topic.name}` : topic.name;
    badge.style.background = topic.soft;
    badge.style.color = topic.dark;
    const diffBadge = document.getElementById("qDiffBadge");
    diffBadge.className = `q-diff-badge diff-${diff}`;
    diffBadge.textContent = diff === "easy" ? "🟢 Easy" : diff === "medium" ? "🟡 Medium" : "🔴 Hard";
    document.getElementById("qModePill").textContent = q.interactiveLabel || "Choose one";
    document.getElementById("qRetryBadge").classList.toggle("hidden", !q.isRetry);
    const sBadge = document.getElementById("qStreakBadge");
    if (quiz.roundStreak >= 2) { sBadge.classList.remove("hidden"); sBadge.textContent = `🔥 ${quiz.roundStreak} streak!`; }
    else sBadge.classList.add("hidden");
    document.getElementById("hintBox").textContent = q.hint;

    applyQuestionWording();
    setLessonBuddy("idle");
    resumeQuestionTimer();
  }

  function renderQuestion(preserveSimple, customSecs) {
    const q = currentQ();
    const topic = getTopic(q.topic);

    quiz.answered = false;
    quiz.reviewIdx = null;
    if (!preserveSimple) quiz.simplified = false;

    document.getElementById("reviewModeBanner").classList.add("hidden");
    document.getElementById("historyReviewCard").classList.add("hidden");
    document.getElementById("interactiveArea").classList.remove("hidden");
    document.getElementById("drawerReview").classList.add("hidden");

    const prevBtn = document.getElementById("prevQuestionBtn");
    if (prevBtn) prevBtn.disabled = !(quiz.history && quiz.history.length > 0);

    const lessonGB = document.getElementById("lessonGradeBadge");
    if (lessonGB) lessonGB.textContent = `Grade ${quiz.grade}`;

    const pct = Math.min(100, Math.round((quiz.doneCount / quiz.totalTarget) * 100));
    const fillEl = document.getElementById("quizProgressFill");
    fillEl.style.width = `${pct}%`;
    const diff = q.difficulty || "easy";
    fillEl.classList.remove("tier-medium", "tier-hard");
    if (diff === "medium") fillEl.classList.add("tier-medium");
    if (diff === "hard") fillEl.classList.add("tier-hard");

    // Position tier divider ticks proportionally at Q10 and Q20
    const d1 = document.getElementById("tierDiv1");
    const d2 = document.getElementById("tierDiv2");
    if (quiz.isRefill) {
      d1.classList.add("hidden");
      d2.classList.add("hidden");
    } else {
      d1.classList.remove("hidden");
      d2.classList.remove("hidden");
      d1.style.left = `${(10 / quiz.totalTarget) * 100}%`;
      d2.style.left = `${(20 / quiz.totalTarget) * 100}%`;
    }

    const qNum = Math.min(quiz.totalTarget, quiz.doneCount + 1);
    document.getElementById("quizCounter").textContent = `${qNum}/${quiz.totalTarget}`;

    const diffBadge = document.getElementById("qDiffBadge");
    diffBadge.className = `q-diff-badge diff-${diff}`;
    diffBadge.textContent = diff === "easy" ? "🟢 Easy" : diff === "medium" ? "🟡 Medium" : "🔴 Hard";

    // Level-Up Celebration when crossing Easy -> Medium or Medium -> Hard!
    const toast = document.getElementById("levelUpToast");
    let leveledUp = false;
    if (!quiz.isRefill && !q.isRetry && diff !== quiz.lastDifficulty) {
      const rank = { easy: 1, medium: 2, hard: 3 };
      if ((rank[diff] || 1) > (rank[quiz.lastDifficulty] || 1)) {
        leveledUp = true;
        quiz.lastDifficulty = diff;
        toast.classList.remove("hidden", "is-hard");
        if (diff === "hard") toast.classList.add("is-hard");
        document.getElementById("levelUpEmoji").textContent = diff === "hard" ? "🔥" : "🚀";
        document.getElementById("levelUpText").textContent =
          diff === "hard" ? "LEVEL UP! HARD Stage Unlocked!" : "LEVEL UP! MEDIUM Stage Unlocked!";
        U.Sound.fanfare();
        U.Confetti.launch(52);
      }
    } else {
      toast.classList.add("hidden");
    }

    document.getElementById("lessonHeartCount").textContent = `${state.hearts}/${MAX_HEARTS}`;

    const badge = document.getElementById("qTopicBadge");
    badge.textContent = quiz.isRefill ? `❤️ Warm-up • ${topic.name}` : topic.name;
    badge.style.background = topic.soft;
    badge.style.color = topic.dark;

    document.getElementById("qModePill").textContent = q.interactiveLabel || "Choose one";
    document.getElementById("qRetryBadge").classList.toggle("hidden", !q.isRetry);

    const sBadge = document.getElementById("qStreakBadge");
    if (quiz.roundStreak >= 2) {
      sBadge.classList.remove("hidden");
      sBadge.textContent = `🔥 ${quiz.roundStreak} streak!`;
    } else {
      sBadge.classList.add("hidden");
    }

    // Reset bottom drawer
    const drawer = document.getElementById("lessonDrawer");
    drawer.classList.remove("is-correct", "is-wrong");
    document.getElementById("drawerIdle").classList.remove("hidden");
    document.getElementById("drawerFeedback").classList.add("hidden");

    // Reset hint
    const hintBox = document.getElementById("hintBox");
    hintBox.textContent = q.hint;
    hintBox.classList.add("hidden");

    applyQuestionWording();
    renderInteractiveArea(q);
    const intro = leveledUp
      ? (diff === "hard" ? "WHOA! Hard stage — you got this!" : "LEVEL UP! Medium stage unlocked!")
      : q.interactiveType === "shade"
      ? "Tap the pieces to shade!"
      : q.interactiveType === "build"
      ? `Tap + to build ${q.buildEmoji || "items"}!`
      : q.interactiveType === "tiles"
      ? "Snap a tile into the blank!"
      : q.interactiveType === "type"
      ? "Tap the keypad to type!"
      : C.pickLine(state.buddyId || "leo", q.isRetry ? "think" : "idle");
    setLessonBuddy(leveledUp ? "party" : q.isRetry ? "think" : "idle", intro);
    document.getElementById("answerPopup").classList.add("hidden");
    startQuestionTimer(customSecs);
  }

  function normalizeAns(str) {
    return String(str || "").trim().replace(/\s+/g, "").toLowerCase();
  }

  function checkCurrentAnswer(opts) {
    const timedOut = Boolean(opts && opts.timedOut);
    if (!quiz || quiz.answered || quiz.reviewIdx !== null) return;
    if (!timedOut && quiz.pendingAnswer === null) return;
    quiz.answered = true;
    stopQuestionTimer();

    const q = currentQ();
    const userVal = timedOut ? "" : String(quiz.pendingAnswer).trim();
    let isCorrect =
      !timedOut &&
      (normalizeAns(userVal) === normalizeAns(q.answerText) ||
        U.canonicalOptionKey(userVal) === U.canonicalOptionKey(q.answerText));

    // Numeric equivalence (e.g. 2.0 === 2)
    if (!timedOut && !isCorrect && /^\d+(\.\d+)?$/.test(userVal) && /^\d+(\.\d+)?$/.test(q.answerText)) {
      isCorrect = Math.abs(Number(userVal) - Number(q.answerText)) < 1e-6;
    }

    quiz.lastCheckCorrect = isCorrect;
    quiz.history = quiz.history || [];
    quiz.history.push({ q, userVal, isCorrect, timedOut });

    // Highlight choice cards if applicable
    document.querySelectorAll(".choice-card").forEach((c) => {
      c.disabled = true;
      const opt = q.options[Number(c.dataset.idx)];
      if (opt === q.answerText) c.classList.add("correct");
      else if (c.classList.contains("selected") && !isCorrect) c.classList.add("wrong");
    });
    document.querySelectorAll(".shade-piece, .tile-btn, .pad-btn, #buildPlus, #buildMinus, .mode-switch-btn").forEach((b) => (b.disabled = true));
    const ti = document.getElementById("typeInput");
    if (ti) ti.disabled = true;

    // Persistent stats
    if (!q.isRetry) {
      quiz.firstTryTotal++;
      if (isCorrect) quiz.firstTryCorrect++;
      const dKey = q.difficulty || "easy";
      if (quiz.tierStats && quiz.tierStats[dKey]) {
        quiz.tierStats[dKey].total++;
        if (isCorrect) quiz.tierStats[dKey].right++;
      }
    }
    state.totalAnswered++;
    const ts = state.topicStats[q.topic] || { answered: 0, correct: 0, stars: 0, lessonsDone: 0 };
    ts.answered++;

    const cheers = ["Nicely done!", "Awesome!", "Brilliant!", "Spot on!", "You crushed it!"];
    const popupCard = document.getElementById("answerPopupCard");
    popupCard.classList.remove("is-correct", "is-wrong");

    if (isCorrect) {
      ts.correct++;
      state.totalCorrect++;
      state.currentStreak++;
      state.bestStreak = Math.max(state.bestStreak, state.currentStreak);
      quiz.roundStreak++;
      if (!q.extraPractice) quiz.doneCount++;
      U.Sound.correct();
      U.Confetti.launch(quiz.roundStreak >= 3 ? 42 : 22);
      const mood = quiz.roundStreak >= 3 ? "party" : "happy";
      setLessonBuddy(mood);

      popupCard.classList.add("is-correct");
      document.getElementById("popupBuddySvg").innerHTML = C.renderSvg(state.buddyId || "leo", mood, 86);
      document.getElementById("popupIcon").textContent = "✓";
      document.getElementById("popupTitle").textContent = U.pick(cheers);
      document.getElementById("popupAnswerText").textContent = `Answer: ${q.answerText}`;
      document.getElementById("popupExplainText").textContent = q.explanation;
      const pNext = document.getElementById("popupNextBtn");
      pNext.className = "duo-btn duo-btn-green full-btn popup-next-btn";
      pNext.textContent = "CONTINUE";
    } else {
      state.currentStreak = 0;
      quiz.roundStreak = 0;
      if (!quiz.isRefill && state.hearts > 0) {
        state.hearts--;
        if (!state.nextHeartAt) state.nextHeartAt = Date.now() + HEART_REFILL_MS;
        const hEl = document.getElementById("lessonHearts");
        hEl.classList.remove("shake");
        void hEl.offsetWidth;
        hEl.classList.add("shake");
      }
      // Re-queue missed/timed-out question to the end (cannot skip past!)
      quiz.queue.push({ ...q, isRetry: true });
      U.Sound.heartLost();
      setLessonBuddy("oops");

      popupCard.classList.add("is-wrong");
      document.getElementById("popupBuddySvg").innerHTML = C.renderSvg(state.buddyId || "leo", "oops", 86);
      document.getElementById("popupIcon").textContent = timedOut ? "⏱" : "✕";
      document.getElementById("popupTitle").textContent = timedOut ? "TIME'S UP!" : "NOT QUITE!";
      document.getElementById("popupAnswerText").textContent = `Answer: ${q.answerText}`;
      document.getElementById("popupExplainText").textContent = `${q.explanation} (We'll try this again!)`;
      const pNext = document.getElementById("popupNextBtn");
      pNext.className = "duo-btn duo-btn-red full-btn popup-next-btn";
      pNext.textContent = "GOT IT";
    }

    state.topicStats[q.topic] = ts;
    saveState();
    updateChrome();
    tickHeartRefill();

    const pct = Math.min(100, Math.round((quiz.doneCount / quiz.totalTarget) * 100));
    document.getElementById("quizProgressFill").style.width = `${pct}%`;
    document.getElementById("answerPopup").classList.remove("hidden");
  }

  function advanceLesson() {
    if (!quiz) return;
    document.getElementById("answerPopup").classList.add("hidden");
    quiz.queue.shift();
    if (!quiz.isRefill && state.hearts <= 0) {
      stopQuestionTimer();
      tickHeartRefill();
      document.getElementById("heartsModal").classList.remove("hidden");
      return;
    }
    if (quiz.queue.length === 0) {
      stopQuestionTimer();
      clearSavedLesson();
      finishLesson();
    } else {
      renderQuestion();
      persistActiveLesson();
    }
  }

  function finishLesson() {
    const secs = Math.max(1, Math.round((Date.now() - quiz.startTime) / 1000));
    const mins = Math.floor(secs / 60);
    const remS = String(secs % 60).padStart(2, "0");
    const acc = quiz.firstTryTotal > 0 ? Math.round((quiz.firstTryCorrect / quiz.firstTryTotal) * 100) : 100;

    if (quiz.isRefill) {
      state.hearts = MAX_HEARTS;
      state.totalXP += 5;
      state.dailyXP += 5;
      saveState();
      U.Sound.fanfare();
      U.Confetti.launch(50);
      document.getElementById("summaryBuddySvg").innerHTML = C.renderSvg(state.buddyId || "leo", "party", 112);
      document.getElementById("summaryStars").textContent = "❤️❤️❤️❤️❤️";
      document.getElementById("summaryTitle").textContent = "Hearts Refilled!";
      document.getElementById("summarySub").textContent = `Nice warm-up! You're back to 5 hearts.`;
      document.getElementById("sumXP").textContent = "+5 XP";
      document.getElementById("sumAccuracy").textContent = `${acc}%`;
      document.getElementById("sumTime").textContent = `${mins}:${remS}`;
      document.getElementById("tierSummaryRow").classList.add("hidden");
      showView("summary");
      return;
    }

    const bonusXP = acc === 100 ? 15 : acc >= 80 ? 8 : 0;
    const earnedXP = Math.max(25, quiz.totalTarget) + bonusXP;
    const starsEarned = acc === 100 ? 3 : acc >= 75 ? 2 : 1;

    state.totalXP += earnedXP;
    state.dailyXP += earnedXP;
    state.totalStars += starsEarned;

    const ts = state.topicStats[quiz.topicId] || { answered: 0, correct: 0, stars: 0, lessonsDone: 0 };
    ts.stars = (ts.stars || 0) + starsEarned;
    ts.lessonsDone = (ts.lessonsDone || 0) + 1;
    state.topicStats[quiz.topicId] = ts;
    saveState();

    U.Sound.fanfare();
    U.Confetti.launch(75);

    const customName = (state.name || "").trim();
    document.getElementById("summaryBuddySvg").innerHTML = C.renderSvg(state.buddyId || "leo", "party", 112);
    document.getElementById("summaryStars").textContent = "🎉";
    document.getElementById("summaryTitle").textContent = acc === 100
      ? (customName ? `Perfect Lesson, ${customName}!` : "Perfect Lesson!")
      : "Lesson Complete!";
    document.getElementById("summarySub").textContent = `${getTopic(quiz.topicId).name} • Grade ${quiz.grade} • +${starsEarned} ⭐`;
    document.getElementById("sumXP").textContent = `+${earnedXP} XP`;
    document.getElementById("sumAccuracy").textContent = `${acc}%`;
    document.getElementById("sumTime").textContent = `${mins}:${remS}`;

    const tRow = document.getElementById("tierSummaryRow");
    tRow.classList.remove("hidden");
    const tsEasy = quiz.tierStats.easy;
    const tsMed = quiz.tierStats.medium;
    const tsHard = quiz.tierStats.hard;
    document.getElementById("sumEasy").textContent = `🟢 Easy: ${tsEasy.right}/${tsEasy.total}`;
    document.getElementById("sumMed").textContent = `🟡 Medium: ${tsMed.right}/${tsMed.total}`;
    document.getElementById("sumHard").textContent = `🔴 Hard: ${tsHard.right}/${tsHard.total}`;
    showView("summary");
  }

  // ---- PROGRESS VIEW ----
  function renderProgress() {
    document.getElementById("kpiTotalXP").textContent = state.totalXP;
    document.getElementById("kpiTotalAnswered").textContent = state.totalAnswered;
    const overallAcc = state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
    document.getElementById("kpiAccuracy").textContent = `${overallAcc}%`;
    document.getElementById("kpiBestStreak").textContent = state.bestStreak;

    document.getElementById("progressGrid").innerHTML = TOPICS.map((t) => {
      const s = state.topicStats[t.id] || { answered: 0, correct: 0, stars: 0, lessonsDone: 0 };
      const acc = s.answered > 0 ? Math.round((s.correct / s.answered) * 100) : 0;
      const lvl = Math.min(3, s.lessonsDone || 0);
      return `
        <div class="prog-card">
          <div class="prog-card-head">
            <div class="prog-icon" style="background:${t.color};border-bottom:3px solid ${t.dark};">${t.icon}</div>
            <div>
              <strong>${t.name}</strong>
              <div style="font-size:0.8rem;color:var(--muted);font-weight:800;">${lvl >= 3 ? "👑 Mastered" : `Level ${lvl}/3`} • ⭐ ${s.stars || 0}</div>
            </div>
          </div>
          <div class="prog-bar"><div class="prog-bar-fill" style="width:${acc}%;background:${t.color};"></div></div>
          <div class="prog-meta"><span>${s.answered} solved</span><span>${s.answered > 0 ? `${acc}% acc.` : "New"}</span></div>
        </div>`;
    }).join("");
  }

  // ---- EVENTS ----
  document.getElementById("goHomeBtn").addEventListener("click", () => { renderPath(); showView("home"); });
  document.querySelectorAll(".grade-pill").forEach((b) => {
    b.addEventListener("click", () => {
      U.Sound.pop();
      const chosen = Number(b.dataset.grade);
      state.grade = [1, 2, 3, 4, 5].includes(chosen) ? chosen : 1;
      saveState();
      renderPath();
    });
  });
  document.querySelectorAll(".len-pill").forEach((b) => {
    b.addEventListener("click", () => {
      U.Sound.pop();
      state.roundLen = Number(b.dataset.len);
      saveState();
      updateChrome();
    });
  });

  document.getElementById("quickPracticeBtn").addEventListener("click", () => { U.Sound.click(); startLesson("mixed", false); });
  document.getElementById("refillFromSideBtn").addEventListener("click", () => {
    if (state.hearts >= MAX_HEARTS) {
      startLesson("mixed", true);
    } else {
      document.getElementById("heartsModal").classList.remove("hidden");
    }
  });
  document.getElementById("heartsHeaderBtn").addEventListener("click", () => {
    tickHeartRefill();
    document.getElementById("heartsModalTitle").textContent =
      state.hearts >= MAX_HEARTS ? "Hearts are Full! ❤️" : `${state.hearts}/5 Hearts Left`;
    document.getElementById("heartsModal").classList.remove("hidden");
    syncTopbarHighlight();
  });
  document.getElementById("lessonHearts").addEventListener("click", () => {
    pauseQuestionTimer();
    tickHeartRefill();
    document.getElementById("heartsModalTitle").textContent =
      state.hearts >= MAX_HEARTS ? "Hearts are Full! ❤️" : `${state.hearts}/5 Hearts Left`;
    document.getElementById("heartsModal").classList.remove("hidden");
    syncTopbarHighlight();
  });

  // Node Popover
  document.getElementById("nodePopoverBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "nodePopoverBackdrop") closeNodePopover();
  });
  document.getElementById("popGuideBtn").addEventListener("click", () => {
    closeNodePopover();
    if (popoverTopicId) openStudy(popoverTopicId, false);
  });
  document.getElementById("popStartBtn").addEventListener("click", () => {
    closeNodePopover();
    if (popoverTopicId) startLesson(popoverTopicId, false);
  });

  // Hearts Modal (1-hour refill OR earn via 3-question practice)
  document.getElementById("practiceRefillBtn").addEventListener("click", () => {
    document.getElementById("heartsModal").classList.add("hidden");
    syncTopbarHighlight();
    startLesson("mixed", true);
  });
  document.getElementById("closeHeartsBtn").addEventListener("click", () => {
    document.getElementById("heartsModal").classList.add("hidden");
    syncTopbarHighlight();
    if (views.quiz.classList.contains("active") && quiz && state.hearts > 0) {
      resumeQuestionTimer();
    } else {
      stopQuestionTimer();
      renderPath();
      showView("home");
    }
  });

  // Study
  document.getElementById("studyBackBtn").addEventListener("click", () => {
    if (returnToQuiz && quiz) { returnToQuiz = false; resumeQuestionTimer(); showView("quiz"); }
    else { renderPath(); showView("home"); }
  });
  document.querySelectorAll(".study-tab").forEach((tab) => {
    tab.addEventListener("click", () => { U.Sound.pop(); activeStudyTab = tab.dataset.tab; renderStudyTab(); });
  });
  document.getElementById("startQuizFromStudyBtn").addEventListener("click", () => {
    if (returnToQuiz && quiz) { returnToQuiz = false; resumeQuestionTimer(); showView("quiz"); }
    else startLesson(activeTopicId, false);
  });

  // Stop Lesson confirmation modal (allows stopping cleanly; no skipping ahead)
  document.getElementById("quizQuitBtn").addEventListener("click", () => {
    pauseQuestionTimer();
    document.getElementById("stopLessonModal").classList.remove("hidden");
  });
  document.getElementById("resumeLessonBtn").addEventListener("click", () => {
    document.getElementById("stopLessonModal").classList.add("hidden");
    resumeQuestionTimer();
  });
  document.getElementById("confirmStopBtn").addEventListener("click", () => {
    document.getElementById("stopLessonModal").classList.add("hidden");
    document.getElementById("answerPopup").classList.add("hidden");
    persistActiveLesson();
    stopQuestionTimer();
    quiz = null;
    renderPath();
    showView("home");
  });

  // Previous Answered Question Review controls
  document.getElementById("prevQuestionBtn").addEventListener("click", () => {
    if (!quiz || !quiz.history || quiz.history.length === 0) return;
    U.Sound.pop();
    quiz.reviewIdx = quiz.history.length - 1;
    renderHistoryReview();
  });
  document.getElementById("reviewPrevBtn").addEventListener("click", () => {
    if (!quiz || quiz.reviewIdx === null || quiz.reviewIdx <= 0) return;
    U.Sound.pop();
    quiz.reviewIdx--;
    renderHistoryReview();
  });
  document.getElementById("reviewNextBtn").addEventListener("click", () => {
    if (!quiz || quiz.reviewIdx === null || quiz.reviewIdx >= quiz.history.length - 1) return;
    U.Sound.pop();
    quiz.reviewIdx++;
    renderHistoryReview();
  });
  document.getElementById("reviewReturnBtn").addEventListener("click", () => {
    U.Sound.pop();
    exitHistoryReview();
  });
  document.getElementById("returnToCurrentBtn").addEventListener("click", () => {
    U.Sound.pop();
    exitHistoryReview();
  });
  document.getElementById("resumeSavedBtn").addEventListener("click", () => {
    U.Sound.pop();
    resumeSavedLesson();
  });
  document.getElementById("discardSavedBtn").addEventListener("click", () => {
    if (!confirm("Discard your saved in-progress lesson?")) return;
    U.Sound.click();
    clearSavedLesson();
    updateResumeBanner();
  });
  window.addEventListener("beforeunload", () => {
    if (quiz && views.quiz.classList.contains("active") && !quiz.answered) {
      persistActiveLesson();
    }
  });

  document.getElementById("quizStudyBtn").addEventListener("click", () => {
    if (!quiz) return;
    pauseQuestionTimer();
    openStudy(currentQ().topic, true);
  });
  document.getElementById("simplifyBtn").addEventListener("click", () => {
    if (!quiz || quiz.reviewIdx !== null) return;
    U.Sound.pop();
    quiz.simplified = !quiz.simplified;
    applyQuestionWording();
    if (!quiz.answered) setLessonBuddy(quiz.simplified ? "think" : "idle");
  });
  document.getElementById("hintBtn").addEventListener("click", () => {
    if (!quiz || quiz.reviewIdx !== null) return;
    U.Sound.pop();
    const hidden = document.getElementById("hintBox").classList.toggle("hidden");
    if (!quiz.answered) setLessonBuddy(hidden ? "idle" : "think");
  });
  document.getElementById("homeBuddyBtn").addEventListener("click", () => {
    U.Sound.pop();
    giggleEl(document.getElementById("homeBuddySvg"));
    document.getElementById("homeBuddyLine").textContent = C.pickLine(state.buddyId || "leo", "happy");
  });
  document.getElementById("lessonBuddyBtn").addEventListener("click", () => {
    U.Sound.pop();
    if (quiz && !quiz.answered) setLessonBuddy("happy", C.pickLine(state.buddyId || "leo", "happy"));
    giggleEl(document.getElementById("lessonBuddySvg"));
  });
  document.getElementById("checkBtn").addEventListener("click", () => checkCurrentAnswer({ timedOut: false }));
  document.getElementById("nextBtn").addEventListener("click", () => { U.Sound.pop(); advanceLesson(); });
  document.getElementById("popupNextBtn").addEventListener("click", () => { U.Sound.pop(); advanceLesson(); });

  // Summary
  document.getElementById("sumHomeBtn").addEventListener("click", () => { renderPath(); showView("home"); });
  document.getElementById("sumRetryBtn").addEventListener("click", () => { startLesson(activeTopicId, false); });

  // Progress
  document.getElementById("progressBtn").addEventListener("click", () => { renderProgress(); showView("progress"); });
  document.getElementById("progressBackBtn").addEventListener("click", () => { renderPath(); showView("home"); });
  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    if (!confirm("Reset all XP, streaks, crowns, and stats?")) return;
    const { name, grade, roundLen, theme, festival, sound, timerEnabled, timerSeconds, fontSize } = state;
    state = { ...defaultState(), name, grade, roundLen, theme, festival, sound, timerEnabled, timerSeconds, fontSize };
    saveState();
    renderProgress();
    renderPath();
  });

  // Sound & Settings
  document.getElementById("soundBtn").addEventListener("click", () => {
    state.sound = !state.sound;
    saveState();
    updateChrome();
    if (state.sound) U.Sound.pop();
  });

  const modal = document.getElementById("settingsModal");
  const nameInput = document.getElementById("studentNameInput");
  const festSelect = document.getElementById("festivalSelect");
  const timerToggleBtn = document.getElementById("timerToggleBtn");
  const timerDurSelect = document.getElementById("timerDurationSelect");
  let pendingTheme = state.theme;
  let pendingFestival = state.festival || "auto";
  let pendingTimerEnabled = Boolean(state.timerEnabled);
  let pendingTimerSeconds = Number(state.timerSeconds) || 90;
  let pendingFontSize = state.fontSize || "md";

  const syncTimerToggleUi = () => {
    if (timerToggleBtn) {
      timerToggleBtn.setAttribute("aria-pressed", String(pendingTimerEnabled));
      timerToggleBtn.textContent = pendingTimerEnabled ? "ON" : "OFF";
    }
    if (timerDurSelect) {
      timerDurSelect.value = String(pendingTimerSeconds);
      timerDurSelect.disabled = !pendingTimerEnabled;
    }
  };

  const openSettingsModal = () => {
    pendingTheme = state.theme;
    pendingFestival = state.festival || "auto";
    pendingTimerEnabled = Boolean(state.timerEnabled);
    pendingTimerSeconds = Number(state.timerSeconds) || 90;
    pendingFontSize = state.fontSize || "md";
    nameInput.value = state.name;
    if (festSelect) festSelect.value = pendingFestival;
    syncTimerToggleUi();
    applyFontSize(pendingFontSize);
    document.querySelectorAll(".theme-chip").forEach((c) => c.classList.toggle("active", c.dataset.theme === pendingTheme));
    modal.classList.remove("hidden");
    syncTopbarHighlight();
    nameInput.focus();
  };
  document.getElementById("settingsBtn").addEventListener("click", openSettingsModal);
  const festPillBtn = document.getElementById("festivalPill");
  if (festPillBtn) festPillBtn.addEventListener("click", () => {
    openSettingsModal();
    if (festSelect) festSelect.focus();
  });
  const closeSettings = () => {
    modal.classList.add("hidden");
    applyTheme(state.theme);
    applyFestival(state.festival);
    applyFontSize(state.fontSize);
    syncTopbarHighlight();
  };
  document.getElementById("closeSettingsBtn").addEventListener("click", closeSettings);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeSettings(); });
  document.querySelectorAll(".theme-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      pendingTheme = chip.dataset.theme;
      document.documentElement.setAttribute("data-theme", pendingTheme);
      document.querySelectorAll(".theme-chip").forEach((c) => c.classList.toggle("active", c.dataset.theme === pendingTheme));
    });
  });
  if (festSelect) {
    festSelect.addEventListener("change", () => {
      pendingFestival = festSelect.value;
      applyFestival(pendingFestival);
    });
  }
  if (timerToggleBtn) {
    timerToggleBtn.addEventListener("click", () => {
      pendingTimerEnabled = !pendingTimerEnabled;
      U.Sound.pop();
      syncTimerToggleUi();
    });
  }
  if (timerDurSelect) {
    timerDurSelect.addEventListener("change", () => {
      pendingTimerSeconds = Number(timerDurSelect.value) || 90;
    });
  }
  document.querySelectorAll(".font-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      pendingFontSize = chip.dataset.size || "md";
      U.Sound.pop();
      applyFontSize(pendingFontSize);
    });
  });
  document.getElementById("saveSettingsBtn").addEventListener("click", () => {
    state.name = nameInput.value.trim();
    state.theme = pendingTheme;
    state.festival = pendingFestival;
    state.timerEnabled = pendingTimerEnabled;
    state.timerSeconds = pendingTimerSeconds;
    state.fontSize = pendingFontSize;
    saveState();
    applyTheme(state.theme);
    applyFestival(state.festival);
    applyFontSize(state.fontSize);
    if (quiz && views.quiz.classList.contains("active") && !quiz.answered) {
      startQuestionTimer();
    } else {
      renderTimerPill();
    }
    renderPath();
    modal.classList.add("hidden");
    syncTopbarHighlight();
  });

  const replayTourBtn = document.getElementById("replayTourBtn");
  if (replayTourBtn) {
    replayTourBtn.addEventListener("click", () => {
      closeSettings();
      if (!views.home.classList.contains("active")) showView("home");
      window.scrollTo({ top: 0, behavior: "auto" });
      if (window.MathApp.tour) {
        setTimeout(() => {
          window.MathApp.tour.start({
            getBuddyId: () => state.buddyId || "leo",
            onDone: () => {
              state.tourDone = true;
              saveState();
            },
          });
        }, 120);
      }
    });
  }

  // Keyboard shortcuts: G = Guide, P = Pictorial, H = Hint, 1-4 = choices, Enter = Check/Continue, ArrowLeft = Prev
  window.addEventListener("keydown", (e) => {
    if (window.MathApp.tour && window.MathApp.tour.isActive()) return;
    if (e.key === "Escape") {
      closeNodePopover();
      closeSettings();
      const stopM = document.getElementById("stopLessonModal");
      if (stopM && !stopM.classList.contains("hidden")) {
        stopM.classList.add("hidden");
        resumeQuestionTimer();
      }
      document.getElementById("heartsModal").classList.add("hidden");
      syncTopbarHighlight();
      if (quiz && quiz.reviewIdx !== null) exitHistoryReview();
      return;
    }
    if (!views.quiz.classList.contains("active") || !quiz) return;
    if (!modal.classList.contains("hidden")) return;
    const inInput = document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "SELECT");

    if (e.key === "Enter") {
      if (quiz.reviewIdx !== null) {
        e.preventDefault();
        exitHistoryReview();
      } else if (quiz.answered) {
        e.preventDefault();
        advanceLesson();
      } else if (!document.getElementById("checkBtn").disabled) {
        e.preventDefault();
        checkCurrentAnswer({ timedOut: false });
      }
      return;
    }
    if (inInput) return;

    const k = e.key.toLowerCase();
    if (k === "g") {
      document.getElementById("quizStudyBtn").click();
    } else if (k === "p" && quiz.reviewIdx === null) {
      document.getElementById("simplifyBtn").click();
    } else if (k === "h" && !quiz.answered && quiz.reviewIdx === null) {
      document.getElementById("hintBtn").click();
    } else if (e.key === "ArrowLeft" && quiz.history && quiz.history.length > 0) {
      if (quiz.reviewIdx === null) document.getElementById("prevQuestionBtn").click();
      else document.getElementById("reviewPrevBtn").click();
    } else if (e.key === "ArrowRight" && quiz.reviewIdx !== null) {
      if (quiz.reviewIdx < quiz.history.length - 1) document.getElementById("reviewNextBtn").click();
      else exitHistoryReview();
    } else if (!quiz.answered && quiz.reviewIdx === null && ["1", "2", "3", "4"].includes(e.key) && currentQ().interactiveType === "choice") {
      const card = document.querySelectorAll(".choice-card")[Number(e.key) - 1];
      if (card) card.click();
    }
  });

  window.addEventListener("resize", () => {
    if (views.home.classList.contains("active")) renderPath();
  });

  // Ensure grade in localStorage always starts synced with the active UI grade (1–5)
  state.grade = [1, 2, 3, 4, 5].includes(Number(state.grade)) ? Number(state.grade) : 1;
  applyTheme(state.theme);
  applyFestival(state.festival);
  applyFontSize(state.fontSize);
  saveState();
  tickHeartRefill();
  setInterval(tickHeartRefill, 1000);
  renderPath();
  syncTopbarHighlight();

  // Launch interactive feature tour automatically for first-time users
  if (!state.tourDone && window.MathApp.tour && views.home.classList.contains("active")) {
    setTimeout(() => {
      if (state.tourDone || !views.home.classList.contains("active")) return;
      window.MathApp.tour.start({
        getBuddyId: () => state.buddyId || "leo",
        onDone: () => {
          state.tourDone = true;
          saveState();
        },
      });
    }, 500);
  }
})();
