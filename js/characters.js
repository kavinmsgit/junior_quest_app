(function () {
  window.MathApp = window.MathApp || {};

  const CAST = [
    {
      id: "leo",
      name: "Leo",
      role: "Cool Hero",
      color: "#58cc02",
      dark: "#46a302",
      lines: {
        greet: ["Hey champ, let's play!", "Ready to crush some math?", "Pick a level and let's go!"],
        idle: ["You got this!", "Take your time!", "I'm cheering for you!"],
        think: ["Ooh, great clue!", "Let's look closely!", "Check out the picture!"],
        happy: ["BOOM! Nailed it!", "Brilliant work!", "High five!"],
        oops: ["Almost! Let's peek!", "Good try — next one!", "We'll ace it next time!"],
        party: ["UNSTOPPABLE!", "SUPER STREAK!", "WHOA, SO SMART!"],
      },
    },
    {
      id: "blaze",
      name: "Blaze",
      role: "Fox Cub",
      color: "#ff9600",
      dark: "#d97e00",
      lines: {
        greet: ["Let's race the path!", "Fox speed today!", "Ready for a challenge?"],
        idle: ["Sharp eyes!", "Sniff out the answer!", "Go, go, go!"],
        think: ["Clever idea!", "Checking the details!", "See the pattern?"],
        happy: ["BOOM! Fast & smart!", "Yippee! Spot on!", "Blazing awesome!"],
        oops: ["Close one!", "No sweat, try again!", "Oops! We learn fast!"],
        party: ["ON FIRE!", "BLAZING STREAK!", "PURE GENIUS!"],
      },
    },
    {
      id: "splash",
      name: "Splash",
      role: "Bot Buddy",
      color: "#1cb0f6",
      dark: "#1899d6",
      lines: {
        greet: ["Beep boop! Ready!", "Math engines ON!", "Let's compute fun!"],
        idle: ["Scanning puzzle!", "Tap when ready!", "You're doing great!"],
        think: ["Hint loaded!", "Picture mode ON!", "Zooming in!"],
        happy: ["BEEP! 100% RIGHT!", "System says: AWESOME!", "Sparkling brain!"],
        oops: ["Recalculating!", "Almost synced!", "We'll retry it!"],
        party: ["TURBO STREAK!", "MEGA BRAIN MODE!", "SPARKS FLYING!"],
      },
    },
    {
      id: "mimi",
      name: "Mimi",
      role: "Cat Friend",
      color: "#ce82ff",
      dark: "#a568cc",
      lines: {
        greet: ["Purr-fect day for math!", "Meow! Pick a lesson!", "Let's share some fun!"],
        idle: ["Smooth and steady!", "Trust your brain!", "You've got magic!"],
        think: ["Peek at the pieces!", "Look how neat!", "Nice clue!"],
        happy: ["PURR-FECT!", "Meow-velous!", "Yay! So clever!"],
        oops: ["Aww, so close!", "Keep pawing at it!", "Next try will shine!"],
        party: ["SUPER PURR STREAK!", "STAR CAT POWER!", "SO AMAZING!"],
      },
    },
    {
      id: "sunny",
      name: "Sunny",
      role: "Star Bear",
      color: "#ffc800",
      dark: "#e0a800",
      lines: {
        greet: ["Shine bright today!", "Big bear high-five!", "Let's grab stars!"],
        idle: ["You shine so bright!", "Nice & easy!", "I believe in you!"],
        think: ["Ooh, handy clue!", "Great thinking!", "Look at that visual!"],
        happy: ["SHINING STAR!", "Bear hug! Right!", "Way to glow!"],
        oops: ["Still shining!", "Oopsie — we learn!", "Big hug, next one!"],
        party: ["GOLDEN STREAK!", "STAR CHAMPION!", "WOOHOO!!"],
      },
    },
  ];

  function getBuddy(id) {
    return CAST.find((b) => b.id === id) || CAST[0];
  }

  function leoEyesSvg(mood) {
    const lineCol = "#2c190e";
    if (mood === "happy" || mood === "party") {
      return `
        <path d="M 33.2 46.5 Q 39 40.2 44.8 46.5" fill="none" stroke="${lineCol}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M 55.2 46.5 Q 61 40.2 66.8 46.5" fill="none" stroke="${lineCol}" stroke-width="2.8" stroke-linecap="round"/>
      `;
    }
    if (mood === "oops") {
      return `
        <path d="M 34.5 42.2 L 42 45.5 L 34.5 48.8" fill="none" stroke="${lineCol}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 65.5 42.2 L 58 45.5 L 65.5 48.8" fill="none" stroke="${lineCol}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }
    const dx = mood === "think" ? 1.4 : 0;
    const dy = mood === "think" ? -1.1 : 0;
    return `
      <!-- Soft natural white sclera -->
      <ellipse cx="39" cy="45.5" rx="6.0" ry="5.5" fill="#fefefe" stroke="#c78a5d" stroke-width="0.9"/>
      <ellipse cx="61" cy="45.5" rx="6.0" ry="5.5" fill="#fefefe" stroke="#c78a5d" stroke-width="0.9"/>
      <!-- Warm dark-brown irises -->
      <circle cx="${39 + dx}" cy="${45.9 + dy}" r="3.6" fill="#4a2c1a"/>
      <circle cx="${61 + dx}" cy="${45.9 + dy}" r="3.6" fill="#4a2c1a"/>
      <!-- Crisp dark pupils -->
      <circle cx="${39 + dx}" cy="${45.9 + dy}" r="1.95" fill="#18100a"/>
      <circle cx="${61 + dx}" cy="${45.9 + dy}" r="1.95" fill="#18100a"/>
      <!-- Subtle glossy catchlights -->
      <circle cx="${37.7 + dx}" cy="${44.5 + dy}" r="1.15" fill="#ffffff"/>
      <circle cx="${59.7 + dx}" cy="${44.5 + dy}" r="1.15" fill="#ffffff"/>
      <circle cx="${40.4 + dx}" cy="${47.3 + dy}" r="0.55" fill="#ffffff" opacity="0.8"/>
      <circle cx="${62.4 + dx}" cy="${47.3 + dy}" r="0.55" fill="#ffffff" opacity="0.8"/>
      <!-- Friendly upper lash lines -->
      <path d="M 33.1 43.2 Q 39 38.8 44.9 43.2" fill="none" stroke="${lineCol}" stroke-width="2.0" stroke-linecap="round"/>
      <path d="M 55.1 43.2 Q 61 38.8 66.9 43.2" fill="none" stroke="${lineCol}" stroke-width="2.0" stroke-linecap="round"/>
    `;
  }

  function eyesSvg(mood, cxL, cxR, cy, color, blinkColor) {
    const col = color || "#1f2937";
    if (mood === "happy" || mood === "party") {
      return `
        <path d="M ${cxL - 7} ${cy + 2} Q ${cxL} ${cy - 7} ${cxL + 7} ${cy + 2}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M ${cxR - 7} ${cy + 2} Q ${cxR} ${cy - 7} ${cxR + 7} ${cy + 2}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>
      `;
    }
    if (mood === "oops") {
      return `
        <line x1="${cxL - 6}" y1="${cy - 5}" x2="${cxL + 6}" y2="${cy + 5}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${cxL + 6}" y1="${cy - 5}" x2="${cxL - 6}" y2="${cy + 5}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${cxR - 6}" y1="${cy - 5}" x2="${cxR + 6}" y2="${cy + 5}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${cxR + 6}" y1="${cy - 5}" x2="${cxR - 6}" y2="${cy + 5}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>
      `;
    }
    if (mood === "think") {
      return `
        <circle cx="${cxL}" cy="${cy - 1}" r="5.5" fill="${col}"/>
        <circle cx="${cxL - 1.5}" cy="${cy - 3}" r="2" fill="${blinkColor || "#ffffff"}"/>
        <circle cx="${cxR}" cy="${cy - 1}" r="5.5" fill="${col}"/>
        <circle cx="${cxR - 1.5}" cy="${cy - 3}" r="2" fill="${blinkColor || "#ffffff"}"/>
        <path d="M ${cxL - 7} ${cy - 10} Q ${cxL} ${cy - 13} ${cxL + 7} ${cy - 10}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M ${cxR - 7} ${cy - 13} Q ${cxR} ${cy - 16} ${cxR + 7} ${cy - 11}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>
      `;
    }
    return `
      <circle cx="${cxL}" cy="${cy}" r="5.8" fill="${col}"/>
      <circle cx="${cxL - 2}" cy="${cy - 2.2}" r="2.2" fill="${blinkColor || "#ffffff"}"/>
      <circle cx="${cxR}" cy="${cy}" r="5.8" fill="${col}"/>
      <circle cx="${cxR - 2}" cy="${cy - 2.2}" r="2.2" fill="${blinkColor || "#ffffff"}"/>
    `;
  }

  function mouthSvg(mood, cx, cy, col) {
    const c = col || "#1f2937";
    if (mood === "happy" || mood === "party") {
      return `<path d="M ${cx - 8} ${cy} Q ${cx} ${cy + 11} ${cx + 8} ${cy} Z" fill="#ef4444" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
    if (mood === "oops") {
      return `<path d="M ${cx - 7} ${cy + 5} Q ${cx} ${cy - 2} ${cx + 7} ${cy + 5}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    if (mood === "think") {
      return `<circle cx="${cx + 2}" cy="${cy + 3}" r="3.4" fill="none" stroke="${c}" stroke-width="2.4"/>`;
    }
    return `<path d="M ${cx - 6} ${cy + 1} Q ${cx} ${cy + 7} ${cx + 6} ${cy + 1}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`;
  }

  function partySparkles(mood) {
    if (mood !== "party") return "";
    return `
      <text x="10" y="22" font-size="14">✨</text>
      <text x="80" y="20" font-size="14">⭐</text>
      <text x="78" y="88" font-size="12">🎉</text>
    `;
  }

  function renderSvg(id, mood, size) {
    const m = mood || "idle";
    const s = size || 88;
    let body = "";

    if (id === "leo") {
      // Handsome cartoon boy with stylish swept hair & sporty hoodie
      body = `
        <!-- Shoulders & hoodie -->
        <path d="M 18 96 Q 20 71 50 71 Q 80 71 82 96 Z" fill="#58cc02" stroke="#46a302" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M 38 71 L 50 86 L 62 71" fill="#ffffff" stroke="#46a302" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="45" y1="79" x2="44" y2="91" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="55" y1="79" x2="56" y2="91" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Neck -->
        <rect x="43" y="64" width="14" height="12" rx="5" fill="#f1b88a"/>
        <!-- Ears -->
        <circle cx="24" cy="48" r="6.5" fill="#f1b88a" stroke="#d89a6a" stroke-width="1.8"/>
        <circle cx="76" cy="48" r="6.5" fill="#f1b88a" stroke="#d89a6a" stroke-width="1.8"/>
        <!-- Face -->
        <ellipse cx="50" cy="46" rx="26" ry="26" fill="#f8cba0" stroke="#d89a6a" stroke-width="2.4"/>
        <!-- Stylish swept dark-brown hair -->
        <path d="M 22 44 C 19 20 35 10 56 12 C 74 14 82 28 78 44 C 74 34 65 28 53 29 C 42 30 33 27 25 36 Z" fill="#3b2314" stroke="#24140a" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 36 16 Q 52 9 67 20" fill="none" stroke="#6b442a" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 24 38 Q 22 44 25 48" fill="#3b2314"/>
        <path d="M 76 38 Q 78 44 75 48" fill="#3b2314"/>
        <!-- Confident eyebrows -->
        ${m === "think"
          ? `<path d="M 33 35.5 Q 39 32.8 44.5 35.2" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>
             <path d="M 55.5 34 Q 61 29.5 67 33.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>`
          : m === "oops"
          ? `<path d="M 33 35.5 Q 38.5 36.5 44 33.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>
             <path d="M 56 33.5 Q 61.5 36.5 67 35.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>`
          : m === "happy" || m === "party"
          ? `<path d="M 33 33.5 Q 39 30.2 45 33.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>
             <path d="M 55 33.5 Q 61 30.2 67 33.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>`
          : `<path d="M 33 34.5 Q 39 31.8 45 34.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>
             <path d="M 55 34.5 Q 61 31.8 67 34.5" fill="none" stroke="#3b2314" stroke-width="2.4" stroke-linecap="round"/>`}
        <!-- Natural expressive eyes (clean sclera + warm iris + catchlight) -->
        ${leoEyesSvg(m)}
        <!-- Subtle nose & rosy cheeks -->
        <path d="M 49 49.5 Q 51.8 52.8 48.2 53.6" fill="none" stroke="#c9885b" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="32" cy="53.5" rx="4.2" ry="2.3" fill="#fb7185" opacity="0.34"/>
        <ellipse cx="68" cy="53.5" rx="4.2" ry="2.3" fill="#fb7185" opacity="0.34"/>
        <!-- Smile / expression -->
        ${m === "idle"
          ? `<path d="M 41.5 57.5 Q 50 64.5 58.5 56.8" fill="#ffffff" stroke="#8b4513" stroke-width="1.9" stroke-linejoin="round"/>`
          : mouthSvg(m, 50, 56.5, "#8b4513")}
        ${partySparkles(m)}
      `;
    } else if (id === "blaze") {
      // Clever orange fox cub
      body = `
        <path d="M 22 40 L 18 12 L 42 29 Z" fill="#ff9600" stroke="#d97e00" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 25 36 L 23 19 L 36 29 Z" fill="#fff7ed"/>
        <path d="M 78 40 L 82 12 L 58 29 Z" fill="#ff9600" stroke="#d97e00" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 75 36 L 77 19 L 64 29 Z" fill="#fff7ed"/>
        <ellipse cx="50" cy="60" rx="34" ry="30" fill="#ff9600" stroke="#d97e00" stroke-width="3"/>
        <path d="M 18 62 Q 36 90 50 90 Q 64 90 82 62 Q 66 56 50 66 Q 34 56 18 62 Z" fill="#fff7ed"/>
        ${eyesSvg(m, 36, 64, 49, "#1f2937")}
        <polygon points="45,60 55,60 50,67" fill="#1f2937"/>
        ${mouthSvg(m, 50, 68, "#1f2937")}
        <ellipse cx="26" cy="58" rx="4.5" ry="2.8" fill="#fb7185" opacity="0.45"/>
        <ellipse cx="74" cy="58" rx="4.5" ry="2.8" fill="#fb7185" opacity="0.45"/>
        ${partySparkles(m)}
      `;
    } else if (id === "splash") {
      // Friendly sky-blue robot buddy
      body = `
        <line x1="50" y1="22" x2="50" y2="9" stroke="#1899d6" stroke-width="4" stroke-linecap="round"/>
        <circle cx="50" cy="9" r="6" fill="${m === "happy" || m === "party" ? "#58cc02" : m === "oops" ? "#ff4b4b" : "#ffc800"}"/>
        <rect x="13" y="45" width="9" height="22" rx="4" fill="#1899d6"/>
        <rect x="78" y="45" width="9" height="22" rx="4" fill="#1899d6"/>
        <rect x="19" y="23" width="62" height="62" rx="18" fill="#1cb0f6" stroke="#1899d6" stroke-width="3"/>
        <rect x="27" y="34" width="46" height="33" rx="10" fill="#0f172a"/>
        ${eyesSvg(m, 39, 61, 50, "#38bdf8", "#e0f2fe")}
        ${mouthSvg(m, 50, 71, "#0f172a")}
        <circle cx="33" cy="76" r="3" fill="#ffc800"/>
        <circle cx="67" cy="76" r="3" fill="#58cc02"/>
        ${partySparkles(m)}
      `;
    } else if (id === "mimi") {
      // Cute purple cat friend
      body = `
        <path d="M 22 42 L 24 14 L 44 30 Z" fill="#ce82ff" stroke="#a568cc" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 27 37 L 28 21 L 39 30 Z" fill="#f3e8ff"/>
        <path d="M 78 42 L 76 14 L 56 30 Z" fill="#ce82ff" stroke="#a568cc" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 73 37 L 72 21 L 61 30 Z" fill="#f3e8ff"/>
        <ellipse cx="50" cy="60" rx="34" ry="31" fill="#ce82ff" stroke="#a568cc" stroke-width="3"/>
        <ellipse cx="50" cy="68" rx="20" ry="14" fill="#f3e8ff"/>
        ${eyesSvg(m, 36, 64, 49, "#2e1065")}
        <polygon points="46,59 54,59 50,64" fill="#ec4899"/>
        ${mouthSvg(m, 50, 65, "#2e1065")}
        <line x1="16" y1="58" x2="29" y2="61" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
        <line x1="16" y1="65" x2="29" y2="64" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
        <line x1="84" y1="58" x2="71" y2="61" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
        <line x1="84" y1="65" x2="71" y2="64" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
        ${partySparkles(m)}
      `;
    } else {
      // Golden Star Bear (Sunny)
      body = `
        <circle cx="25" cy="30" r="12" fill="#ffc800" stroke="#e0a800" stroke-width="2.8"/>
        <circle cx="25" cy="30" r="6" fill="#fef08a"/>
        <circle cx="75" cy="30" r="12" fill="#ffc800" stroke="#e0a800" stroke-width="2.8"/>
        <circle cx="75" cy="30" r="6" fill="#fef08a"/>
        <ellipse cx="50" cy="60" rx="34" ry="32" fill="#ffc800" stroke="#e0a800" stroke-width="3"/>
        <ellipse cx="50" cy="67" rx="18" ry="14" fill="#fef9c3"/>
        ${eyesSvg(m, 36, 64, 49, "#422006")}
        <ellipse cx="50" cy="61" rx="5.5" ry="4" fill="#422006"/>
        ${mouthSvg(m, 50, 66, "#422006")}
        <ellipse cx="26" cy="59" rx="4.5" ry="2.8" fill="#fb7185" opacity="0.48"/>
        <ellipse cx="74" cy="59" rx="4.5" ry="2.8" fill="#fb7185" opacity="0.48"/>
        <text x="50" y="88" text-anchor="middle" font-size="13">⭐</text>
        ${partySparkles(m)}
      `;
    }

    return `<svg class="char-svg mood-${m}" viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${body}</svg>`;
  }

  function pickLine(id, mood) {
    const b = getBuddy(id);
    const arr = b.lines[mood] || b.lines.idle;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  window.MathApp.characters = {
    CAST,
    getBuddy,
    renderSvg,
    pickLine,
  };
})();
