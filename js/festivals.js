(function () {
  window.MathApp = window.MathApp || {};

  // Approximate lunar festival dates (month is 1-indexed) for 2025-2030
  const LUNAR_WINDOWS = {
    diwali: {
      2025: [10, 20], 2026: [11, 8], 2027: [10, 29],
      2028: [10, 17], 2029: [11, 5], 2030: [10, 26],
    },
    holi: {
      2025: [3, 14], 2026: [3, 4], 2027: [3, 22],
      2028: [3, 11], 2029: [3, 1], 2030: [3, 20],
    },
    eid: {
      2025: [3, 30], 2026: [3, 20], 2027: [3, 10],
      2028: [2, 27], 2029: [2, 15], 2030: [2, 5],
    },
  };

  const FESTIVALS = [
    {
      id: "christmas",
      name: "Christmas",
      emoji: "🎄",
      badge: "Merry Christmas!",
      icons: ["❄️", "🎄", "🎁", "⭐", "🔔", "⛄", "❄️", "✨"],
    },
    {
      id: "diwali",
      name: "Diwali",
      emoji: "🪔",
      badge: "Happy Diwali!",
      icons: ["🪔", "✨", "🎆", "🌼", "🌟", "🎇", "🪔", "✨"],
    },
    {
      id: "newyear",
      name: "New Year",
      emoji: "🎆",
      badge: "Happy New Year!",
      icons: ["🎆", "🎉", "✨", "🎊", "⭐", "🥳", "🎇", "✨"],
    },
    {
      id: "pongal",
      name: "Pongal / Sankranti",
      emoji: "🪁",
      badge: "Happy Harvest!",
      icons: ["🪁", "☀️", "🌾", "🌻", "🍯", "🪁", "✨", "🌾"],
    },
    {
      id: "holi",
      name: "Holi",
      emoji: "🎨",
      badge: "Happy Holi!",
      icons: ["🎨", "💜", "💛", "💚", "🩷", "🌈", "✨", "🩵"],
    },
    {
      id: "eid",
      name: "Eid",
      emoji: "🌙",
      badge: "Eid Mubarak!",
      icons: ["🌙", "✨", "⭐", "🏮", "💫", "✨", "🌟", "🌙"],
    },
    {
      id: "halloween",
      name: "Halloween",
      emoji: "🎃",
      badge: "Happy Halloween!",
      icons: ["🎃", "🦇", "👻", "🌙", "⭐", "🍬", "✨", "🦇"],
    },
    {
      id: "spring",
      name: "Spring",
      emoji: "🌸",
      badge: "Spring Bloom!",
      icons: ["🌸", "🦋", "🌷", "🌈", "🌼", "🌸", "✨", "🦋"],
    },
  ];

  function daysBetween(dateA, dateB) {
    const a = Date.UTC(dateA.getFullYear(), dateA.getMonth(), dateA.getDate());
    const b = Date.UTC(dateB.getFullYear(), dateB.getMonth(), dateB.getDate());
    return Math.round((a - b) / (24 * 60 * 60 * 1000));
  }

  function detectFestival(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();

    // Christmas: Dec 15 – Dec 28
    if (m === 12 && day >= 15 && day <= 28) return "christmas";
    // New Year: Dec 29 – Jan 5
    if ((m === 12 && day >= 29) || (m === 1 && day <= 5)) return "newyear";
    // Pongal / Makar Sankranti: Jan 12 – Jan 18
    if (m === 1 && day >= 12 && day <= 18) return "pongal";
    // Halloween: Oct 24 – Nov 1
    if ((m === 10 && day >= 24) || (m === 11 && day === 1)) return "halloween";

    // Lunar windows (±4 days around peak date)
    for (const key of ["diwali", "holi", "eid"]) {
      const peak = LUNAR_WINDOWS[key][y];
      if (peak) {
        const pDate = new Date(y, peak[0] - 1, peak[1]);
        if (Math.abs(daysBetween(d, pDate)) <= 4) return key;
      }
    }

    // Spring bloom: Mar 25 – Apr 25
    if ((m === 3 && day >= 25) || (m === 4 && day <= 25)) return "spring";

    return "none";
  }

  function getFestival(id) {
    return FESTIVALS.find((f) => f.id === id) || null;
  }

  function resolveFestival(pref, dateObj) {
    if (!pref || pref === "auto") return detectFestival(dateObj);
    if (pref === "none") return "none";
    return getFestival(pref) ? pref : "none";
  }

  function buildLayerHtml(festId) {
    if (!festId || festId === "none") return "";

    if (festId === "christmas") {
      // Twinkling warm fairy lights across top + falling snowflakes + tiny pine trees
      const lights = Array.from({ length: 14 }, (_, i) => {
        const colors = ["#ff4b4b", "#ffd43b", "#58cc02", "#38bdf8", "#ff9600"];
        const left = Math.round((i / 13) * 96) + 2;
        const c = colors[i % colors.length];
        const delay = (i * 0.27).toFixed(2);
        return `<span class="xmas-bulb" style="left:${left}%;background:${c};box-shadow:0 0 14px ${c};animation-delay:-${delay}s;"></span>`;
      }).join("");
      const flakes = Array.from({ length: 24 }, (_, i) => {
        const left = ((i * 37) % 98) + 1;
        const dur = 8 + (i % 7) * 1.6;
        const delay = (i * 0.85).toFixed(2);
        const size = 10 + (i % 4) * 5;
        return `<span class="fest-fall" style="left:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:-${delay}s;">${i % 5 === 0 ? "✦" : "❄"}</span>`;
      }).join("");
      return `<div class="xmas-wire"></div>${lights}${flakes}
        <span class="fest-tree t1">🎄</span><span class="fest-tree t2">🎄</span><span class="fest-tree t3">⛄</span><span class="fest-tree t4">🎄</span>`;
    }

    if (festId === "diwali") {
      // Row of glowing flickering diyas along bottom + rising sky lanterns + golden bursts
      const diyas = Array.from({ length: 9 }, (_, i) => {
        const left = 5 + i * 11.2;
        const delay = (i * 0.22).toFixed(2);
        return `<span class="diwali-diya" style="left:${left}%;animation-delay:-${delay}s;">🪔</span>`;
      }).join("");
      const lanterns = Array.from({ length: 7 }, (_, i) => {
        const left = 8 + i * 13.5;
        const dur = 15 + (i % 4) * 3;
        const delay = (i * 2.1).toFixed(1);
        return `<span class="diwali-lantern" style="left:${left}%;animation-duration:${dur}s;animation-delay:-${delay}s;">🏮</span>`;
      }).join("");
      const bursts = [
        [18, 22, "#ffd43b", 0], [78, 18, "#ff6b6b", 1.8], [50, 14, "#f472b6", 3.2], [85, 42, "#38bdf8", 4.6],
      ].map(([x, y, c, dl]) => `<span class="firework" style="left:${x}%;top:${y}%;--fw-col:${c};animation-delay:-${dl}s;"></span>`).join("");
      return `${bursts}${lanterns}${diyas}`;
    }

    if (festId === "newyear") {
      const bursts = [
        [15, 20, "#ffd43b", 0], [42, 14, "#38bdf8", 1.2], [72, 22, "#ff6b6b", 2.4],
        [86, 36, "#c084fc", 3.6], [28, 38, "#58cc02", 4.8],
      ].map(([x, y, c, dl]) => `<span class="firework" style="left:${x}%;top:${y}%;--fw-col:${c};animation-delay:-${dl}s;"></span>`).join("");
      const conf = Array.from({ length: 20 }, (_, i) => {
        const cols = ["#ffd43b", "#ff4b4b", "#38bdf8", "#c084fc", "#58cc02"];
        const left = ((i * 29) % 98) + 1;
        const dur = 7 + (i % 5) * 1.5;
        const delay = (i * 0.7).toFixed(2);
        return `<span class="fest-confetti" style="left:${left}%;background:${cols[i % cols.length]};animation-duration:${dur}s;animation-delay:-${delay}s;"></span>`;
      }).join("");
      return `${bursts}${conf}`;
    }

    if (festId === "pongal") {
      const kites = Array.from({ length: 6 }, (_, i) => {
        const top = 12 + (i % 3) * 18;
        const dur = 18 + (i % 4) * 5;
        const delay = (i * 3.1).toFixed(1);
        return `<span class="pongal-kite" style="top:${top}%;animation-duration:${dur}s;animation-delay:-${delay}s;">🪁</span>`;
      }).join("");
      return `<div class="pongal-sun"></div>${kites}<span class="fest-tree t1">🌾</span><span class="fest-tree t2">🌻</span><span class="fest-tree t4">🌾</span>`;
    }

    if (festId === "holi") {
      const splashes = [
        [14, 24, "rgba(236,72,153,0.28)", 0],
        [82, 20, "rgba(56,189,248,0.28)", 1.5],
        [24, 68, "rgba(250,204,21,0.3)", 2.8],
        [74, 64, "rgba(168,85,247,0.26)", 4.1],
        [48, 34, "rgba(34,197,94,0.24)", 5.2],
      ].map(([x, y, c, dl]) => `<span class="holi-splash" style="left:${x}%;top:${y}%;background:${c};animation-delay:-${dl}s;"></span>`).join("");
      return splashes;
    }

    if (festId === "eid") {
      const lanterns = [10, 26, 74, 88].map((left, i) =>
        `<span class="eid-lantern" style="left:${left}%;animation-delay:-${i * 0.9}s;">🏮</span>`
      ).join("");
      return `<div class="eid-moon"></div>${lanterns}`;
    }

    if (festId === "halloween") {
      const bats = Array.from({ length: 5 }, (_, i) => {
        const top = 14 + i * 11;
        const dur = 14 + (i % 3) * 4;
        return `<span class="spooky-bat" style="top:${top}%;animation-duration:${dur}s;animation-delay:-${i * 2.8}s;">🦇</span>`;
      }).join("");
      return `<div class="spooky-moon"></div>${bats}<span class="fest-tree t1">🎃</span><span class="fest-tree t3">👻</span><span class="fest-tree t4">🎃</span>`;
    }

    if (festId === "spring") {
      const petals = Array.from({ length: 20 }, (_, i) => {
        const left = ((i * 31) % 98) + 1;
        const dur = 9 + (i % 5) * 1.8;
        const delay = (i * 0.9).toFixed(2);
        return `<span class="fest-fall" style="left:${left}%;font-size:${14 + (i % 3) * 5}px;animation-duration:${dur}s;animation-delay:-${delay}s;">${i % 4 === 0 ? "🦋" : "🌸"}</span>`;
      }).join("");
      return `${petals}<span class="fest-tree t1">🌷</span><span class="fest-tree t4">🌼</span>`;
    }

    return "";
  }

  window.MathApp.festivals = {
    FESTIVALS,
    detectFestival,
    getFestival,
    resolveFestival,
    buildLayerHtml,
  };
})();
