(function () {
  window.MathApp = window.MathApp || {};

  const TOPICS = [
    {
      id: "addition",
      name: "Addition",
      icon: "+",
      color: "#58cc02",
      dark: "#46a302",
      soft: "rgba(88, 204, 2, 0.14)",
      recGrades: [1, 2, 3, 4, 5],
      descByGrade: {
        1: "Add numbers up to 20 with dots & number lines.",
        2: "Add 2-digit numbers within 100.",
        3: "Add 3-digit numbers with carrying.",
        4: "Add 4-digit numbers and missing addends.",
        5: "Add large numbers and decimals.",
      },
    },
    {
      id: "subtraction",
      name: "Subtraction",
      icon: "−",
      color: "#ff4b4b",
      dark: "#ea2b2b",
      soft: "rgba(255, 75, 75, 0.14)",
      recGrades: [1, 2, 3, 4, 5],
      descByGrade: {
        1: "Take away numbers within 20 visually.",
        2: "Subtract 2-digit numbers within 100.",
        3: "Subtract 3-digit numbers with borrowing.",
        4: "Subtract 4-digit numbers & find differences.",
        5: "Subtract large numbers and decimals.",
      },
    },
    {
      id: "multiplication",
      name: "Multiplication",
      icon: "×",
      color: "#ff9600",
      dark: "#d97e00",
      soft: "rgba(255, 150, 0, 0.14)",
      recGrades: [2, 3, 4, 5],
      descByGrade: {
        1: "Count equal groups using fun dot arrays.",
        2: "Times tables for 2, 3, 4, 5, and 10.",
        3: "Master times tables up to 12 × 12.",
        4: "Multiply 2-digit by 1-digit and 2-digit.",
        5: "Multi-digit & decimal multiplication.",
      },
    },
    {
      id: "division",
      name: "Division",
      icon: "÷",
      color: "#1cb0f6",
      dark: "#1899d6",
      soft: "rgba(28, 176, 246, 0.14)",
      recGrades: [2, 3, 4, 5],
      descByGrade: {
        1: "Share small sets fairly into equal groups.",
        2: "Divide evenly by 2, 3, 4, 5, and 10.",
        3: "Division facts linked to times tables.",
        4: "Divide larger numbers & simple remainders.",
        5: "Multi-digit & decimal division.",
      },
    },
    {
      id: "fractions",
      name: "Fractions",
      icon: "½",
      color: "#ce82ff",
      dark: "#a568cc",
      soft: "rgba(206, 130, 255, 0.16)",
      recGrades: [1, 2, 3, 4, 5],
      descByGrade: {
        1: "Spot halves, thirds, and quarters in shapes.",
        2: "Read shaded pies & fraction bars.",
        3: "Compare fractions & add like parts.",
        4: "Equivalent fractions & fraction of a number.",
        5: "Add/subtract unlike fractions & multiply.",
      },
    },
    {
      id: "probability",
      name: "Probability",
      icon: "🎲",
      color: "#00b894",
      dark: "#008f72",
      soft: "rgba(0, 184, 148, 0.14)",
      recGrades: [1, 2, 3, 4, 5],
      descByGrade: {
        1: "Certain, possible, or impossible?",
        2: "More likely, less likely, or equal chance.",
        3: "Find marble & spinner chances as fractions.",
        4: "Calculate simplified probability with dice & coins.",
        5: "Compare odds & simple combined events.",
      },
    },
    {
      id: "ratio",
      name: "Ratio & Proportion",
      icon: "⚖",
      color: "#ff5ca8",
      dark: "#db2777",
      soft: "rgba(255, 92, 168, 0.14)",
      recGrades: [3, 4, 5],
      descByGrade: {
        1: "Spot simple patterns & compare picture groups.",
        2: "Write easy ratios using colored tiles.",
        3: "Write ratios and scale recipes gently.",
        4: "Simplify ratios & solve missing proportions.",
        5: "Unit rates, proportions & scaling problems.",
      },
    },
    {
      id: "mixed",
      name: "Mixed Mastery",
      icon: "⚡",
      color: "#ffc800",
      dark: "#e0a800",
      soft: "rgba(255, 200, 0, 0.18)",
      recGrades: [1, 2, 3, 4, 5],
      descByGrade: {
        1: "A fun blend of all Grade 1 topics!",
        2: "A fun blend of all Grade 2 topics!",
        3: "A fun blend of all Grade 3 topics!",
        4: "A fun blend of all Grade 4 topics!",
        5: "The ultimate Grade 5 math mix!",
      },
    },
  ];

  function getTopic(id) {
    return TOPICS.find((t) => t.id === id) || TOPICS[0];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function simplify(n, d) {
    const g = gcd(n, d);
    return [n / g, d / g];
  }

  function fracText(n, d) {
    const [sn, sd] = simplify(n, d);
    if (sd === 1) return String(sn);
    return `${sn}/${sd}`;
  }

  function fracHtml(n, d) {
    return `<span class="frac-inline"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  }

  function roundTo(val, places) {
    const p = Math.pow(10, places);
    return Math.round(val * p) / p;
  }

  function fmtDec(val) {
    return Number.isInteger(val) ? String(val) : String(roundTo(val, 2));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function canonicalOptionKey(val) {
    const str = String(val).trim();
    const fm = /^(\d+)\s*\/\s*(\d+)$/.exec(str);
    if (fm) {
      const den = Number(fm[2]);
      if (den > 0) return `F:${fracText(Number(fm[1]), den)}`;
    }
    const rm = /^(\d+)\s*:\s*(\d+)$/.exec(str);
    if (rm) {
      const [a, b] = simplify(Number(rm[1]), Number(rm[2]));
      return `R:${a}:${b}`;
    }
    const tm = /^(\d+)\s+to\s+(\d+)$/i.exec(str);
    if (tm) {
      const [a, b] = simplify(Number(tm[1]), Number(tm[2]));
      return `T:${a}:${b}`;
    }
    const dm = /^\$?(\d+(?:\.\d+)?)$/.exec(str);
    if (dm) {
      return `N:${Number(dm[1])}`;
    }
    return `S:${str.toLowerCase().replace(/\s+/g, "")}`;
  }

  function uniqueNumericOptions(correct, count, generatorFn) {
    const correctStr = String(correct);
    const list = [correctStr];
    const seenKeys = new Set([canonicalOptionKey(correctStr)]);

    const tryAdd = (cand) => {
      if (cand === null || cand === undefined || cand === "") return false;
      const s = String(cand);
      const key = canonicalOptionKey(s);
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      list.push(s);
      return true;
    };

    let guard = 0;
    while (list.length < count && guard < 240) {
      guard++;
      tryAdd(generatorFn());
    }

    // Smart mathematically valid fallbacks (never appends "(1)")
    let k = 1;
    while (list.length < count && k < 50) {
      const fm = /^(\d+)\/(\d+)$/.exec(correctStr);
      const rm = /^(\d+)\s*:\s*(\d+)$/.exec(correctStr);
      const tm = /^(\d+)\s+to\s+(\d+)$/i.exec(correctStr);
      const remM = /^(\d+)\s*R\s*(\d+)$/i.exec(correctStr);
      const moneyM = /^\$(\d+(?:\.\d+)?)$/.exec(correctStr);
      if (fm) {
        const d = Math.max(2, Number(fm[2]) + (k % 3 === 0 ? 1 : 0));
        const n = Math.max(1, ((Number(fm[1]) + k) % (d + 1)) || 1);
        tryAdd(`${n}/${d}`);
      } else if (rm) {
        tryAdd(`${Number(rm[1]) + k} : ${Math.max(1, Number(rm[2]) + (k % 2))}`);
      } else if (tm) {
        tryAdd(`${Number(tm[1]) + k} to ${Math.max(1, Number(tm[2]) + (k % 2))}`);
      } else if (remM) {
        tryAdd(`${Number(remM[1]) + k} R ${Number(remM[2])}`);
      } else if (moneyM) {
        tryAdd(`$${Number(moneyM[1]) + k}`);
      } else {
        const num = Number(correctStr);
        if (!Number.isNaN(num)) {
          const decPlaces = (correctStr.split(".")[1] || "").length;
          const step = decPlaces > 0 ? Math.pow(10, -decPlaces) * k : k;
          tryAdd(decPlaces > 0 ? (num + step).toFixed(decPlaces) : String(num + step));
        } else {
          break;
        }
      }
      k++;
    }
    return shuffle(list);
  }

  // Gentle synthesized sounds using Web Audio API (no external files)
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, startDelay, gainPeak) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (startDelay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const Sound = {
    enabled: true,
    correct() {
      if (!this.enabled) return;
      playTone(523.25, 0.16, "triangle", 0, 0.12);
      playTone(659.25, 0.18, "triangle", 0.08, 0.12);
      playTone(783.99, 0.28, "sine", 0.16, 0.11);
    },
    wrong() {
      if (!this.enabled) return;
      playTone(280, 0.18, "sine", 0, 0.1);
      playTone(230, 0.24, "sine", 0.12, 0.09);
    },
    fanfare() {
      if (!this.enabled) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(f, 0.28, "triangle", idx * 0.1, 0.12);
      });
    },
    click() {
      if (!this.enabled) return;
      playTone(620, 0.06, "sine", 0, 0.06);
    },
    pop() {
      if (!this.enabled) return;
      playTone(760, 0.055, "triangle", 0, 0.07);
    },
    heartLost() {
      if (!this.enabled) return;
      playTone(220, 0.14, "sawtooth", 0, 0.06);
      playTone(170, 0.2, "sine", 0.1, 0.08);
    },
  };

  // Confetti burst engine
  const Confetti = (function () {
    let pieces = [];
    let raf = null;
    const palette = ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#f43f5e", "#a855f7"];

    function resize(canvas) {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function tick() {
      const canvas = document.getElementById("confetti");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      pieces = pieces.filter((p) => p.alpha > 0.02 && p.y < window.innerHeight + 40);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.alpha -= p.decay;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (pieces.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    function launch(count) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const canvas = document.getElementById("confetti");
      if (!canvas) return;
      resize(canvas);
      const n = count || 36;
      const originX = window.innerWidth * 0.5;
      const originY = window.innerHeight * 0.35;

      for (let i = 0; i < n; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = 4 + Math.random() * 8;
        pieces.push({
          x: originX + (Math.random() - 0.5) * 120,
          y: originY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          color: pick(palette),
          alpha: 1,
          decay: 0.008 + Math.random() * 0.008,
        });
      }
      if (!raf) tick();
    }

    window.addEventListener("resize", () => {
      const canvas = document.getElementById("confetti");
      if (canvas) resize(canvas);
    });

    return { launch };
  })();

  window.MathApp.TOPICS = TOPICS;
  window.MathApp.getTopic = getTopic;
  window.MathApp.utils = {
    randInt,
    pick,
    shuffle,
    gcd,
    lcm,
    simplify,
    fracText,
    fracHtml,
    roundTo,
    fmtDec,
    escapeHtml,
    canonicalOptionKey,
    uniqueNumericOptions,
    Sound,
    Confetti,
  };
})();
