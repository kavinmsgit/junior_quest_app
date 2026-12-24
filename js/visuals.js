(function () {
  window.MathApp = window.MathApp || {};

  function dotGroups(a, b) {
    const gap = 22;
    const perRow = Math.min(5, Math.max(a, 1));
    const r = 10;
    const makeGroup = (count, color, offsetX, label) => {
      let s = `<g transform="translate(${offsetX}, 26)">`;
      for (let i = 0; i < count; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        s += `<circle cx="${col * gap + r}" cy="${row * gap + r}" r="${r}" fill="${color}" />`;
      }
      const rows = Math.ceil(Math.max(count, 1) / 5);
      s += `<text x="${(Math.min(count, 5) * gap) / 2}" y="${rows * gap + 20}" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${label}</text>`;
      s += `</g>`;
      return s;
    };
    const wA = Math.min(Math.max(a, 1), 5) * gap;
    const wB = Math.min(Math.max(b, 1), 5) * gap;
    const totalW = wA + 52 + wB + 24;
    const maxRows = Math.max(Math.ceil(a / 5), Math.ceil(b / 5), 1);
    const totalH = maxRows * gap + 64;
    return `
      <svg viewBox="0 0 ${totalW} ${totalH}" width="${Math.min(totalW, 420)}" height="${totalH}" aria-label="${a} plus ${b} dots">
        ${makeGroup(a, "#3b82f6", 12, a)}
        <text x="${12 + wA + 26}" y="${26 + (maxRows * gap) / 2 + 5}" text-anchor="middle" font-size="26" font-weight="800" fill="#6366f1">+</text>
        ${makeGroup(b, "#10b981", 12 + wA + 52, b)}
      </svg>`;
  }

  function crossOutDots(total, take) {
    const cols = Math.min(10, Math.max(total, 1));
    const gap = 26;
    const r = 10;
    const rows = Math.ceil(total / 10);
    const w = cols * gap + 24;
    const h = rows * gap + 48;
    let dots = "";
    for (let i = 0; i < total; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      const cx = 12 + col * gap + r;
      const cy = 14 + row * gap + r;
      const crossed = i >= total - take;
      dots += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${crossed ? "#fda4af" : "#f43f5e"}" opacity="${crossed ? 0.55 : 1}" />`;
      if (crossed) {
        dots += `<line x1="${cx - 8}" y1="${cy - 8}" x2="${cx + 8}" y2="${cy + 8}" stroke="#9f1239" stroke-width="2.6" stroke-linecap="round"/>`;
      }
    }
    return `
      <svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 420)}" height="${h}" aria-label="${total} dots with ${take} crossed out">
        ${dots}
        <text x="${w / 2}" y="${h - 10}" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor" opacity="0.8">Start: ${total} • Cross out: ${take}</text>
      </svg>`;
  }

  function arrayGrid(rows, cols, color) {
    const gap = 24;
    const r = 8.5;
    const w = cols * gap + 36;
    const h = rows * gap + 48;
    let dots = "";
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        dots += `<circle cx="${20 + col * gap + r}" cy="${16 + row * gap + r}" r="${r}" fill="${color || "#f59e0b"}" />`;
      }
    }
    return `
      <svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 380)}" height="${h}" aria-label="${rows} rows of ${cols} dots">
        ${dots}
        <text x="${w / 2}" y="${h - 10}" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor" opacity="0.8">${rows} row${rows === 1 ? "" : "s"} × ${cols} in each row</text>
      </svg>`;
  }

  function shareGroups(total, groups) {
    const perGroup = Math.floor(total / groups);
    const boxW = Math.max(54, Math.min(3, perGroup) * 20 + 20);
    const gapX = 14;
    const cols = Math.min(groups, 4);
    const rowsOfBoxes = Math.ceil(groups / 4);
    const boxH = Math.ceil(Math.max(perGroup, 1) / 3) * 20 + 22;
    const w = cols * boxW + (cols - 1) * gapX + 24;
    const h = rowsOfBoxes * (boxH + 14) + 36;
    let out = "";
    for (let g = 0; g < groups; g++) {
      const bc = g % 4;
      const br = Math.floor(g / 4);
      const bx = 12 + bc * (boxW + gapX);
      const by = 12 + br * (boxH + 14);
      out += `<rect x="${bx}" y="${by}" width="${boxW}" height="${boxH}" rx="12" fill="rgba(16,185,129,0.12)" stroke="#10b981" stroke-width="2" />`;
      for (let i = 0; i < perGroup; i++) {
        const dc = i % 3;
        const dr = Math.floor(i / 3);
        const cx = bx + 16 + dc * 18;
        const cy = by + 16 + dr * 18;
        out += `<circle cx="${cx}" cy="${cy}" r="6.5" fill="#059669" />`;
      }
    }
    return `
      <svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 420)}" height="${h}" aria-label="${total} shared into ${groups} equal groups">
        ${out}
        <text x="${w / 2}" y="${h - 10}" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor" opacity="0.8">${total} shared into ${groups} equal groups</text>
      </svg>`;
  }

  function numberLine(start, jump, op) {
    const end = op === "+" ? start + jump : start - jump;
    const minV = Math.max(0, Math.min(start, end) - 2);
    const maxV = Math.max(start, end) + 2;
    const span = Math.max(maxV - minV, 5);
    const w = 360;
    const pad = 28;
    const step = (w - pad * 2) / span;
    const xOf = (v) => pad + (v - minV) * step;

    let ticks = "";
    for (let v = minV; v <= maxV; v++) {
      const x = xOf(v);
      const isKey = v === start || v === end;
      ticks += `<line x1="${x}" y1="62" x2="${x}" y2="74" stroke="currentColor" stroke-width="${isKey ? 2.5 : 1.5}" opacity="${isKey ? 1 : 0.55}"/>`;
      ticks += `<text x="${x}" y="92" text-anchor="middle" font-size="${isKey ? 13 : 11}" font-weight="${isKey ? 800 : 600}" fill="currentColor" opacity="${isKey ? 1 : 0.65}">${v}</text>`;
    }

    const x1 = xOf(start);
    const x2 = xOf(end);
    const midX = (x1 + x2) / 2;
    const color = op === "+" ? "#2563eb" : "#e11d48";
    return `
      <svg viewBox="0 0 ${w} 106" width="360" height="106" aria-label="Number line from ${start} ${op} ${jump}">
        <line x1="${pad - 8}" y1="68" x2="${w - pad + 8}" y2="68" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        ${ticks}
        <path d="M ${x1} 62 Q ${midX} 12 ${x2} 62" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>
        <circle cx="${x1}" cy="68" r="5.5" fill="${color}" />
        <circle cx="${x2}" cy="68" r="5.5" fill="none" stroke="${color}" stroke-width="3" />
        <text x="${midX}" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="${color}">${op}${jump}</text>
      </svg>`;
  }

  function fractionPie(num, den, color, size, caption) {
    const s = size || 132;
    const cx = s / 2;
    const cy = s / 2;
    const r = s / 2 - 10;
    const fill = color || "#7c3aed";
    let slices = "";

    if (num >= den) {
      slices = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="2"/>`;
    } else if (den === 1) {
      slices = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${num ? fill : "rgba(148,163,184,0.22)"}" stroke="#ffffff" stroke-width="2"/>`;
    } else {
      for (let i = 0; i < den; i++) {
        const a0 = (i / den) * Math.PI * 2 - Math.PI / 2;
        const a1 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
        const x0 = cx + r * Math.cos(a0);
        const y0 = cy + r * Math.sin(a0);
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const large = 1 / den > 0.5 ? 1 : 0;
        const isShaded = i < num;
        slices += `<path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${isShaded ? fill : "rgba(148,163,184,0.22)"}" stroke="#ffffff" stroke-width="2"/>`;
      }
    }

    const totalH = caption ? s + 22 : s;
    const capSvg = caption
      ? `<text x="${cx}" y="${s + 14}" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${caption}</text>`
      : "";
    return `
      <svg viewBox="0 0 ${s} ${totalH}" width="${s}" height="${totalH}" aria-label="${num} out of ${den} shaded">
        ${slices}
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(100,116,139,0.35)" stroke-width="2"/>
        ${capSvg}
      </svg>`;
  }

  function fractionBar(num, den, color, label) {
    const w = 240;
    const h = 42;
    const totalH = label ? h + 28 : h + 10;
    const fill = color || "#7c3aed";
    const segW = (w - 16) / den;
    let rects = "";
    for (let i = 0; i < den; i++) {
      rects += `<rect x="${8 + i * segW}" y="5" width="${segW}" height="${h - 4}" fill="${i < num ? fill : "rgba(148,163,184,0.2)"}" stroke="#ffffff" stroke-width="2"/>`;
    }
    const labelSvg = label
      ? `<text x="${w / 2}" y="${h + 21}" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">${label}</text>`
      : "";
    return `
      <svg viewBox="0 0 ${w} ${totalH}" width="${w}" height="${totalH}" aria-label="Fraction bar ${num} of ${den}">
        <rect x="8" y="5" width="${w - 16}" height="${h - 4}" rx="8" fill="none" stroke="rgba(100,116,139,0.35)" stroke-width="2"/>
        ${rects}
        ${labelSvg}
      </svg>`;
  }

  function marbleBag(items) {
    // items: [{ name, hex, count }]
    const flat = [];
    items.forEach((it) => {
      for (let i = 0; i < it.count; i++) flat.push(it);
    });
    const cols = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(flat.length * 1.4))));
    const gap = 28;
    const rows = Math.max(1, Math.ceil(flat.length / cols));
    const bagW = Math.max(144, cols * gap + 28);
    const bagH = Math.max(96, rows * gap + 28);
    const w = bagW + 24;
    const h = bagH + 62;

    let marbles = "";
    flat.forEach((m, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = 12 + (bagW - cols * gap) / 2 + col * gap + gap / 2;
      const cy = 20 + bagH - 14 - row * gap;
      marbles += `<circle cx="${cx}" cy="${cy}" r="10.5" fill="${m.hex}" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"/>`;
      marbles += `<circle cx="${cx - 3}" cy="${cy - 3}" r="3" fill="rgba(255,255,255,0.55)"/>`;
    });

    const legend = items.map((it) => `${it.count} ${it.name}`).join(" • ");
    return `
      <svg viewBox="0 0 ${w} ${h}" width="${Math.min(w + 20, 260)}" height="${h}" aria-label="Marble bag: ${legend}">
        <rect x="${w / 2 - 28}" y="6" width="56" height="16" rx="6" fill="rgba(148,163,184,0.35)" stroke="rgba(100,116,139,0.5)" stroke-width="2"/>
        <rect x="12" y="18" width="${bagW}" height="${bagH}" rx="22" fill="rgba(148,163,184,0.12)" stroke="rgba(100,116,139,0.45)" stroke-width="2.5"/>
        ${marbles}
        <text x="${w / 2}" y="${h - 14}" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${legend}</text>
      </svg>`;
  }

  function spinnerWheel(slices, rotorId) {
    // slices: [{ label, hex }]
    const cx = 100;
    const cy = 104;
    const r = 82;
    const n = slices.length;
    let paths = "";
    slices.forEach((s, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const large = 1 / n > 0.5 ? 1 : 0;
      const mid = (a0 + a1) / 2;
      const tx = cx + r * 0.58 * Math.cos(mid);
      const ty = cy + r * 0.58 * Math.sin(mid) + 5;
      paths += `<path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${s.hex}" stroke="#ffffff" stroke-width="2"/>`;
      if (s.label) {
        paths += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">${s.label}</text>`;
      }
    });
    const idAttr = rotorId ? `id="${rotorId}"` : "";
    return `
      <svg viewBox="0 0 200 206" width="180" height="186" aria-label="Spinner wheel with ${n} equal sections">
        <g class="spinner-rotor" ${idAttr} style="transform-origin: ${cx}px ${cy}px;">
          ${paths}
          <circle cx="${cx}" cy="${cy}" r="11" fill="#ffffff" stroke="#334155" stroke-width="3"/>
        </g>
        <polygon points="100,26 91,6 109,6" fill="#0f172a" stroke="#ffffff" stroke-width="2"/>
      </svg>`;
  }

  function ratioTiles(a, b, colorA, colorB, labelA, labelB) {
    const gap = 26;
    const maxN = Math.max(a, b, 1);
    const w = Math.max(240, maxN * gap + 96);
    const drawRow = (count, color, y, label) => {
      let s = `<text x="12" y="${y + 15}" font-size="13" font-weight="800" fill="currentColor">${label}</text>`;
      for (let i = 0; i < count; i++) {
        s += `<rect x="${76 + i * gap}" y="${y}" width="20" height="20" rx="6" fill="${color}"/>`;
      }
      s += `<text x="${76 + count * gap + 8}" y="${y + 15}" font-size="13" font-weight="800" fill="${color}">${count}</text>`;
      return s;
    };
    return `
      <svg viewBox="0 0 ${w} 88" width="${Math.min(w, 420)}" height="88" aria-label="Ratio ${a} ${labelA} to ${b} ${labelB}">
        ${drawRow(a, colorA, 16, labelA)}
        ${drawRow(b, colorB, 52, labelB)}
      </svg>`;
  }

  function ratioBars(a, b, colorA, colorB, labelA, labelB) {
    const max = Math.max(a, b, 1);
    const maxBarW = 210;
    const wA = Math.max(16, (a / max) * maxBarW);
    const wB = Math.max(16, (b / max) * maxBarW);
    return `
      <svg viewBox="0 0 330 88" width="330" height="88" aria-label="${labelA} ${a} to ${labelB} ${b}">
        <text x="10" y="31" font-size="13" font-weight="800" fill="currentColor">${labelA}</text>
        <rect x="78" y="14" width="${wA}" height="24" rx="8" fill="${colorA}"/>
        <text x="${78 + wA + 8}" y="31" font-size="13" font-weight="800" fill="${colorA}">${a}</text>
        <text x="10" y="67" font-size="13" font-weight="800" fill="currentColor">${labelB}</text>
        <rect x="78" y="50" width="${wB}" height="24" rx="8" fill="${colorB}"/>
        <text x="${78 + wB + 8}" y="67" font-size="13" font-weight="800" fill="${colorB}">${b}</text>
      </svg>`;
  }

  // ---- PURE PICTORIAL / SENTENCELESS HELPERS ----

  function picBox(x, y, w, h, text, fill, stroke, textColor, fontSize) {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
      <text x="${x + w / 2}" y="${y + h / 2 + (fontSize || 16) * 0.35}" text-anchor="middle" font-size="${fontSize || 16}" font-weight="800" fill="${textColor || "currentColor"}">${text}</text>
    `;
  }

  // Part-Part-Whole bar model (Add missing addend & Subtraction)
  function picBarModel(whole, partA, partB, accent) {
    const col = accent || "#e11d48";
    const totalW = 340;
    const pad = 20;
    const barW = totalW - pad * 2;
    const isNumA = typeof partA === "number";
    const isNumB = typeof partB === "number";
    const wNum = typeof whole === "number" ? whole : 10;
    let fracA = 0.5;
    if (isNumA && isNumB && partA + partB > 0) fracA = partA / (partA + partB);
    else if (isNumA && typeof whole === "number" && whole > 0) fracA = Math.min(0.8, Math.max(0.2, partA / whole));
    else if (isNumB && typeof whole === "number" && whole > 0) fracA = Math.min(0.8, Math.max(0.2, 1 - partB / whole));
    const wA = Math.round(barW * fracA);
    const wB = barW - wA;
    const fillA = partA === "?" ? "rgba(99,102,241,0.14)" : col;
    const fillB = partB === "?" ? "rgba(99,102,241,0.14)" : "#3b82f6";
    return `
      <svg viewBox="0 0 ${totalW} 118" width="340" height="118" aria-label="Part part whole model">
        ${picBox(pad, 14, barW, 40, whole, "rgba(100,116,139,0.16)", "currentColor", "currentColor", 18)}
        ${picBox(pad, 62, wA - 3, 40, partA, fillA, partA === "?" ? "#6366f1" : col, partA === "?" ? "#6366f1" : "#ffffff", 18)}
        ${picBox(pad + wA + 3, 62, wB - 3, 40, partB, fillB, partB === "?" ? "#6366f1" : "#3b82f6", partB === "?" ? "#6366f1" : "#ffffff", 18)}
      </svg>`;
  }

  // Place-value column split for multi-digit addition
  function picPlaceAdd(cols) {
    // cols: [{ label, a, b, color }]
    const colW = 78;
    const gap = 12;
    const totalW = cols.length * colW + (cols.length - 1) * gap + 48;
    let body = "";
    cols.forEach((c, idx) => {
      const x = 16 + idx * (colW + gap);
      body += picBox(x, 12, colW, 24, c.label, c.color, c.color, "#ffffff", 12);
      body += picBox(x, 42, colW, 34, c.a, "rgba(148,163,184,0.14)", c.color, "currentColor", 16);
      body += picBox(x, 82, colW, 34, c.b, "rgba(148,163,184,0.14)", c.color, "currentColor", 16);
      body += `<text x="${x + colW / 2}" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="${c.color}">↓</text>`;
      body += picBox(x, 144, colW, 30, "?", "rgba(99,102,241,0.12)", c.color, c.color, 15);
      if (idx < cols.length - 1) {
        body += `<text x="${x + colW + gap / 2}" y="165" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">+</text>`;
      }
    });
    return `
      <svg viewBox="0 0 ${totalW} 186" width="${Math.min(totalW, 420)}" height="186" aria-label="Place value addition">
        <text x="6" y="106" font-size="18" font-weight="800" fill="#2563eb">+</text>
        ${body}
      </svg>`;
  }

  // Area model rectangle for multiplication
  function picAreaModel(a1, a2, b1, b2) {
    const hasB2 = b2 > 0;
    const x0 = 56;
    const y0 = 42;
    const w1 = 112;
    const w2 = 88;
    const h1 = 62;
    const h2 = 52;
    const totalW = x0 + w1 + w2 + 24;
    const totalH = y0 + h1 + (hasB2 ? h2 : 0) + 26;
    let svg = `
      <text x="${x0 + w1 / 2}" y="${y0 - 12}" text-anchor="middle" font-size="16" font-weight="800" fill="#d97706">${a1}</text>
      <text x="${x0 + w1 + w2 / 2}" y="${y0 - 12}" text-anchor="middle" font-size="16" font-weight="800" fill="#0ea5e9">${a2}</text>
      <text x="${x0 - 14}" y="${y0 + h1 / 2 + 6}" text-anchor="end" font-size="16" font-weight="800" fill="#4f46e5">${b1}</text>
      ${picBox(x0, y0, w1 - 3, h1 - 3, `${a1}×${b1}`, "rgba(245,158,11,0.18)", "#f59e0b", "currentColor", 16)}
      ${picBox(x0 + w1 + 3, y0, w2 - 3, h1 - 3, `${a2}×${b1}`, "rgba(14,165,233,0.16)", "#0ea5e9", "currentColor", 16)}
    `;
    if (hasB2) {
      svg += `
        <text x="${x0 - 14}" y="${y0 + h1 + h2 / 2 + 6}" text-anchor="end" font-size="16" font-weight="800" fill="#10b981">${b2}</text>
        ${picBox(x0, y0 + h1 + 3, w1 - 3, h2 - 3, `${a1}×${b2}`, "rgba(16,185,129,0.16)", "#10b981", "currentColor", 16)}
        ${picBox(x0 + w1 + 3, y0 + h1 + 3, w2 - 3, h2 - 3, `${a2}×${b2}`, "rgba(139,92,246,0.16)", "#8b5cf6", "currentColor", 16)}
      `;
    }
    return `<svg viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" aria-label="Area model multiplication">${svg}</svg>`;
  }

  // Pictorial flow chain: [{ text, color }] joined by arrows
  function picFlow(steps) {
    const bw = 92;
    const arrowW = 30;
    const totalW = steps.length * bw + (steps.length - 1) * arrowW + 20;
    let body = "";
    steps.forEach((s, i) => {
      const x = 10 + i * (bw + arrowW);
      const isQ = s.text === "?";
      body += picBox(
        x,
        24,
        bw,
        46,
        s.text,
        isQ ? "rgba(99,102,241,0.14)" : s.fill || "rgba(148,163,184,0.14)",
        s.color || "#6366f1",
        isQ ? s.color || "#6366f1" : "currentColor",
        s.size || 15
      );
      if (i < steps.length - 1) {
        const ax = x + bw + 4;
        body += `<text x="${ax + (arrowW - 8) / 2}" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="${steps[i + 1].color || "#6366f1"}">${s.arrow || "→"}</text>`;
      }
    });
    return `<svg viewBox="0 0 ${totalW} 92" width="${Math.min(totalW, 460)}" height="92" aria-label="Step flow">${body}</svg>`;
  }

  // Division equal-group tape diagram
  function picDivTape(total, groups, remainder) {
    const showBoxes = Math.min(groups, 6);
    const barW = 316;
    const pad = 16;
    const boxW = (barW - (showBoxes - 1) * 4) / showBoxes;
    let boxes = "";
    for (let i = 0; i < showBoxes; i++) {
      const label = i === showBoxes - 1 && groups > 6 ? `…(${groups})` : "?";
      boxes += picBox(pad + i * (boxW + 4), 56, boxW, 38, label, "rgba(16,185,129,0.14)", "#059669", "#059669", 15);
    }
    const remSvg =
      remainder > 0
        ? `<text x="${pad + barW + 14}" y="81" font-size="15" font-weight="800" fill="#d97706">+ R</text>`
        : "";
    const totalW = remainder > 0 ? pad + barW + 56 : pad + barW + pad;
    return `
      <svg viewBox="0 0 ${totalW} 112" width="${Math.min(totalW, 400)}" height="112" aria-label="Division bar model">
        ${picBox(pad, 10, barW, 36, total, "rgba(16,185,129,0.22)", "#059669", "currentColor", 18)}
        ${boxes}
        ${remSvg}
      </svg>`;
  }

  // Fraction equivalent bars with multiplier arrow
  function picFracEquiv(bn, bd, mult) {
    const barW = 220;
    const x0 = 20;
    const draw = (num, den, y, col) => {
      const sw = barW / den;
      let s = "";
      for (let i = 0; i < den; i++) {
        const isOn = num !== null && i < num;
        s += `<rect x="${x0 + i * sw}" y="${y}" width="${sw}" height="32" fill="${isOn ? col : "rgba(148,163,184,0.18)"}" stroke="#ffffff" stroke-width="2"/>`;
      }
      return s;
    };
    return `
      <svg viewBox="0 0 330 120" width="330" height="120" aria-label="Equivalent fractions diagram">
        ${draw(bn, bd, 16, "#7c3aed")}
        <text x="${x0 + barW + 14}" y="38" font-size="18" font-weight="800" fill="#7c3aed">${bn}/${bd}</text>
        <text x="${x0 + barW / 2}" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#06b6d4">↓ ×${mult}</text>
        ${draw(null, bd * mult, 78, "#06b6d4")}
        <text x="${x0 + barW + 14}" y="100" font-size="18" font-weight="800" fill="#06b6d4">?/${bd * mult}</text>
      </svg>`;
  }

  // Fraction of a whole number (equal boxes with num highlighted)
  function picFracOfWhole(num, den, whole) {
    const boxW = Math.min(46, Math.floor(300 / den) - 4);
    const gap = 4;
    const totalBar = den * boxW + (den - 1) * gap;
    const startX = (340 - totalBar) / 2;
    let boxes = "";
    for (let i = 0; i < den; i++) {
      const x = startX + i * (boxW + gap);
      const on = i < num;
      boxes += picBox(x, 54, boxW, 38, "?", on ? "#7c3aed" : "rgba(148,163,184,0.16)", "#7c3aed", on ? "#ffffff" : "#7c3aed", 15);
    }
    const selW = num * boxW + (num - 1) * gap;
    return `
      <svg viewBox="0 0 340 126" width="340" height="126" aria-label="Fraction of a whole">
        ${picBox(startX, 10, totalBar, 34, whole, "rgba(148,163,184,0.16)", "currentColor", "currentColor", 16)}
        ${boxes}
        <path d="M ${startX + 4} 98 L ${startX + 4} 106 L ${startX + selW - 4} 106 L ${startX + selW - 4} 98" fill="none" stroke="#7c3aed" stroke-width="2.5"/>
        <text x="${startX + selW / 2}" y="122" text-anchor="middle" font-size="14" font-weight="800" fill="#7c3aed">${num}/${den} = ?</text>
      </svg>`;
  }

  // Probability die faces with matching faces highlighted
  function picDieFaces(matchArr) {
    const pipMap = {
      1: [[18, 18]],
      2: [[10, 10], [26, 26]],
      3: [[10, 10], [18, 18], [26, 26]],
      4: [[10, 10], [26, 10], [10, 26], [26, 26]],
      5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
      6: [[10, 9], [26, 9], [10, 18], [26, 18], [10, 27], [26, 27]],
    };
    let faces = "";
    for (let v = 1; v <= 6; v++) {
      const x = 12 + (v - 1) * 48;
      const on = matchArr.includes(v);
      faces += `<g transform="translate(${x}, 18)">`;
      faces += `<rect x="0" y="0" width="36" height="36" rx="8" fill="${on ? "#0d9488" : "rgba(148,163,184,0.18)"}" stroke="${on ? "#0f766e" : "rgba(100,116,139,0.45)"}" stroke-width="2"/>`;
      pipMap[v].forEach(([px, py]) => {
        faces += `<circle cx="${px}" cy="${py}" r="3.2" fill="${on ? "#ffffff" : "currentColor"}" opacity="${on ? 1 : 0.45}"/>`;
      });
      faces += `</g>`;
    }
    return `
      <svg viewBox="0 0 304 102" width="304" height="102" aria-label="Six die faces">
        ${faces}
        <text x="152" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#0d9488">${matchArr.length} / 6 = ?</text>
      </svg>`;
  }

  // Two-coin outcome grid (HH, HT, TH, TT)
  function picCoinGrid(highlightIndices) {
    const pairs = [["H", "H"], ["H", "T"], ["T", "H"], ["T", "T"]];
    let g = "";
    pairs.forEach((p, idx) => {
      const x = 14 + idx * 80;
      const on = highlightIndices.includes(idx);
      g += `<rect x="${x}" y="12" width="68" height="44" rx="12" fill="${on ? "rgba(13,148,136,0.2)" : "rgba(148,163,184,0.12)"}" stroke="${on ? "#0d9488" : "rgba(100,116,139,0.35)"}" stroke-width="2.2"/>`;
      g += `<circle cx="${x + 21}" cy="34" r="12" fill="${p[0] === "H" ? "#f59e0b" : "#64748b"}"/>`;
      g += `<text x="${x + 21}" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${p[0]}</text>`;
      g += `<circle cx="${x + 47}" cy="34" r="12" fill="${p[1] === "H" ? "#f59e0b" : "#64748b"}"/>`;
      g += `<text x="${x + 47}" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${p[1]}</text>`;
    });
    return `
      <svg viewBox="0 0 338 92" width="338" height="92" aria-label="Coin outcomes">
        ${g}
        <text x="169" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#0d9488">${highlightIndices.length} / 4 = ?</text>
      </svg>`;
  }

  // Pictorial ratio scaler / simplify card
  function picRatioArrow(a, b, opText, ra, rb) {
    return `
      <svg viewBox="0 0 340 100" width="340" height="100" aria-label="Ratio scaling">
        ${picBox(16, 22, 54, 46, a, "rgba(219,39,119,0.16)", "#db2777", "#db2777", 19)}
        <text x="80" y="51" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">:</text>
        ${picBox(90, 22, 54, 46, b, "rgba(14,165,233,0.16)", "#0ea5e9", "#0ea5e9", 19)}
        <text x="170" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="#4f46e5">${opText}</text>
        <text x="170" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#4f46e5">⟶</text>
        ${picBox(196, 22, 54, 46, ra, ra === "?" ? "rgba(99,102,241,0.12)" : "rgba(219,39,119,0.16)", "#db2777", "#db2777", 19)}
        <text x="260" y="51" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">:</text>
        ${picBox(270, 22, 54, 46, rb, rb === "?" ? "rgba(99,102,241,0.12)" : "rgba(14,165,233,0.16)", "#0ea5e9", "#0ea5e9", 19)}
      </svg>`;
  }

  // Pictorial ratio sharing tape diagram
  function picRatioShare(s1, s2, total) {
    const parts = s1 + s2;
    const boxW = Math.min(44, Math.floor(296 / parts) - 4);
    const gap = 4;
    const barW = parts * boxW + (parts - 1) * gap;
    const x0 = (336 - barW) / 2;
    let boxes = "";
    for (let i = 0; i < parts; i++) {
      const isFirst = i < s1;
      boxes += picBox(x0 + i * (boxW + gap), 52, boxW, 38, "?", isFirst ? "#db2777" : "#0ea5e9", isFirst ? "#db2777" : "#0ea5e9", "#ffffff", 15);
    }
    const w1 = s1 * boxW + (s1 - 1) * gap;
    return `
      <svg viewBox="0 0 336 124" width="336" height="124" aria-label="Ratio sharing diagram">
        ${picBox(x0, 10, barW, 34, total, "rgba(148,163,184,0.18)", "currentColor", "currentColor", 16)}
        ${boxes}
        <path d="M ${x0 + 3} 96 L ${x0 + 3} 104 L ${x0 + w1 - 3} 104 L ${x0 + w1 - 3} 96" fill="none" stroke="#db2777" stroke-width="2.5"/>
        <text x="${x0 + w1 / 2}" y="120" text-anchor="middle" font-size="14" font-weight="800" fill="#db2777">?</text>
      </svg>`;
  }

  // Pictorial likelihood meter (no sentences)
  function picLikelihoodMeter(filledCount, labelIcon) {
    const dots = [0, 1, 2, 3, 4].map((i) => {
      const on = i < filledCount;
      return `<circle cx="${26 + i * 26}" cy="24" r="9" fill="${on ? "#0d9488" : "rgba(148,163,184,0.22)"}" stroke="#0d9488" stroke-width="2"/>`;
    }).join("");
    return `
      <svg viewBox="0 0 180 62" width="180" height="62" aria-label="Likelihood meter">
        ${dots}
        <text x="90" y="54" text-anchor="middle" font-size="15" font-weight="800" fill="#0d9488">${labelIcon}</text>
      </svg>`;
  }

  // ---- REAL ILLUSTRATED SVG PICTURES ----

  function svgApple(cx, cy, color, highlight) {
    return `
      <g transform="translate(${cx}, ${cy})">
        <path d="M 0 -9 C 1 -15 4 -17 7 -15" fill="none" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="5" cy="-12" rx="4.5" ry="2.4" fill="#22c55e" transform="rotate(-25 5 -12)"/>
        <path d="M 0 -7 C -5 -12 -12 -8 -11 0 C -11 8 -5 12 0 10 C 5 12 11 8 11 0 C 12 -8 5 -12 0 -7 Z" fill="${color}"/>
        <ellipse cx="-4.5" cy="-2" rx="2.3" ry="4" fill="${highlight || "rgba(255,255,255,0.45)"}" transform="rotate(-15 -4.5 -2)"/>
      </g>`;
  }

  function svgCookie(cx, cy, r) {
    const rad = r || 10;
    return `
      <g transform="translate(${cx}, ${cy})">
        <circle cx="0" cy="0" r="${rad}" fill="#d97706" stroke="#92400e" stroke-width="1.4"/>
        <circle cx="0" cy="0" r="${rad * 0.85}" fill="#f59e0b" opacity="0.55"/>
        <circle cx="${-rad * 0.35}" cy="${-rad * 0.25}" r="${rad * 0.16}" fill="#451a03"/>
        <circle cx="${rad * 0.32}" cy="${-rad * 0.18}" r="${rad * 0.14}" fill="#451a03"/>
        <circle cx="${-rad * 0.08}" cy="${rad * 0.32}" r="${rad * 0.16}" fill="#451a03"/>
        <circle cx="${rad * 0.3}" cy="${rad * 0.32}" r="${rad * 0.13}" fill="#451a03"/>
      </g>`;
  }

  // Illustrated apples on two wooden trays + mystery basket
  function picApples(a, b) {
    const gap = 28;
    const colsA = Math.min(5, Math.max(1, a));
    const rowsA = Math.ceil(a / 5);
    const colsB = Math.min(5, Math.max(1, b));
    const rowsB = Math.ceil(b / 5);
    const rows = Math.max(rowsA, rowsB, 1);
    const wA = colsA * gap + 18;
    const wB = colsB * gap + 18;
    const h = rows * 30 + 34;
    const drawTray = (count, x0, color) => {
      const w = Math.min(5, Math.max(1, count)) * gap + 18;
      let s = `<rect x="${x0}" y="10" width="${w}" height="${h - 16}" rx="16" fill="rgba(245,158,11,0.12)" stroke="#d97706" stroke-width="2" stroke-dasharray="none"/>`;
      for (let i = 0; i < count; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        s += svgApple(x0 + 23 + col * gap, 32 + row * 30, color);
      }
      return s;
    };
    const totalW = 12 + wA + 38 + wB + 90;
    const bx = 12 + wA + 38 + wB + 32;
    return `
      <svg viewBox="0 0 ${totalW} ${h + 8}" width="${Math.min(totalW, 470)}" height="${h + 8}" aria-label="${a} red apples plus ${b} green apples">
        ${drawTray(a, 12, "#ef4444")}
        <text x="${12 + wA + 19}" y="${h / 2 + 8}" text-anchor="middle" font-size="28" font-weight="800" fill="#4f46e5">+</text>
        ${drawTray(b, 12 + wA + 38, "#16a34a")}
        <text x="${12 + wA + 38 + wB + 16}" y="${h / 2 + 8}" text-anchor="middle" font-size="26" font-weight="800" fill="#4f46e5">=</text>
        <rect x="${bx}" y="${h / 2 - 26}" width="50" height="50" rx="14" fill="rgba(99,102,241,0.14)" stroke="#4f46e5" stroke-width="2.5" stroke-dasharray="5 4"/>
        <text x="${bx + 25}" y="${h / 2 + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="#4f46e5">?</text>
      </svg>`;
  }

  // Illustrated balloons with taken-away balloons popped/dashed
  function picBalloonsSub(total, take) {
    const perRow = Math.min(8, Math.max(total, 1));
    const rows = Math.ceil(total / 8);
    const gapX = 42;
    const gapY = 66;
    const w = perRow * gapX + 30;
    const h = rows * gapY + 26;
    const palette = ["#f43f5e", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899"];
    let s = "";
    for (let i = 0; i < total; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const cx = 34 + col * gapX;
      const cy = 28 + row * gapY;
      const gone = i >= total - take;
      const colHex = palette[i % palette.length];
      if (gone) {
        s += `<ellipse cx="${cx}" cy="${cy}" rx="13" ry="16" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3" opacity="0.65"/>`;
        s += `<line x1="${cx - 10}" y1="${cy - 12}" x2="${cx + 10}" y2="${cy + 12}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>`;
        s += `<line x1="${cx + 10}" y1="${cy - 12}" x2="${cx - 10}" y2="${cy + 12}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>`;
      } else {
        s += `<path d="M ${cx} ${cy + 16} Q ${cx - 4} ${cy + 27} ${cx + 2} ${cy + 36}" fill="none" stroke="#64748b" stroke-width="1.6"/>`;
        s += `<ellipse cx="${cx}" cy="${cy}" rx="13" ry="16" fill="${colHex}" />`;
        s += `<ellipse cx="${cx - 4}" cy="${cy - 5}" rx="3.2" ry="5.5" fill="rgba(255,255,255,0.45)" transform="rotate(-18 ${cx - 4} ${cy - 5})"/>`;
        s += `<polygon points="${cx - 3},${cy + 16} ${cx + 3},${cy + 16} ${cx},${cy + 20}" fill="${colHex}"/>`;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 420)}" height="${h}" aria-label="${total} balloons with ${take} popped">${s}</svg>`;
  }

  // Real Base-10 Dienes blocks for a single number (capped compactly for clean rendering)
  function svgBase10Group(num, x0, y0, tint) {
    const th = Math.floor(num / 1000);
    const h = Math.floor((num % 1000) / 100);
    const t = Math.floor((num % 100) / 10);
    const o = num % 10;
    let x = x0;
    let s = "";
    const drawCountBadge = (cx, cy, label, color) =>
      `<rect x="${cx - 13}" y="${cy - 9}" width="26" height="17" rx="6" fill="${color}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${label}</text>`;

    // Thousands cubes (compact 3D cubes)
    if (th > 0) {
      const show = Math.min(th, 4);
      for (let i = 0; i < show; i++) {
        const bx = x + i * 24;
        const by = y0 + 8;
        s += `<rect x="${bx}" y="${by + 6}" width="20" height="20" rx="2" fill="#9333ea" stroke="#fff" stroke-width="1"/>`;
        s += `<polygon points="${bx},${by + 6} ${bx + 7},${by} ${bx + 27},${by} ${bx + 20},${by + 6}" fill="#c084fc" stroke="#fff" stroke-width="0.9"/>`;
        s += `<polygon points="${bx + 20},${by + 6} ${bx + 27},${by} ${bx + 27},${by + 20} ${bx + 20},${by + 26}" fill="#7e22ce" stroke="#fff" stroke-width="0.9"/>`;
      }
      if (th > 4) s += drawCountBadge(x + 48, y0 + 42, `×${th}`, "#9333ea");
      else s += drawCountBadge(x + show * 12, y0 + 46, `${th}k`, "#9333ea");
      x += Math.max(show * 24 + 14, 42);
    }

    // Hundreds flats (10×10 style gridded squares)
    if (h > 0) {
      const show = Math.min(h, 4);
      for (let i = 0; i < show; i++) {
        const bx = x + i * 11;
        const by = y0 + 6 + (show - 1 - i) * 3;
        s += `<rect x="${bx}" y="${by}" width="26" height="26" rx="2" fill="${tint || "#3b82f6"}" stroke="#fff" stroke-width="1.2"/>`;
        s += `<line x1="${bx + 9}" y1="${by}" x2="${bx + 9}" y2="${by + 26}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/>`;
        s += `<line x1="${bx + 18}" y1="${by}" x2="${bx + 18}" y2="${by + 26}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/>`;
        s += `<line x1="${bx}" y1="${by + 9}" x2="${bx + 26}" y2="${by + 9}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/>`;
        s += `<line x1="${bx}" y1="${by + 18}" x2="${bx + 26}" y2="${by + 18}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/>`;
      }
      const wUsed = show * 11 + 22;
      s += drawCountBadge(x + wUsed / 2, y0 + 46, `${h}00`, "#2563eb");
      x += Math.max(wUsed + 10, 44);
    }

    // Tens rods (vertical tall bars with notches)
    if (t > 0) {
      const show = Math.min(t, 5);
      for (let i = 0; i < show; i++) {
        const bx = x + i * 9;
        s += `<rect x="${bx}" y="${y0 + 3}" width="6.5" height="32" rx="2" fill="#0ea5e9" stroke="#fff" stroke-width="0.9"/>`;
        for (let k = 1; k <= 4; k++) {
          s += `<line x1="${bx}" y1="${y0 + 3 + k * 6.4}" x2="${bx + 6.5}" y2="${y0 + 3 + k * 6.4}" stroke="rgba(255,255,255,0.55)" stroke-width="0.8"/>`;
        }
      }
      const wUsed = show * 9 + 4;
      s += drawCountBadge(x + wUsed / 2, y0 + 46, `${t}0`, "#0284c7");
      x += Math.max(wUsed + 12, 36);
    }

    // Ones cubes (small glowing unit squares)
    if (o > 0) {
      const cols = Math.min(o, 3);
      for (let i = 0; i < o; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        s += `<rect x="${x + col * 10}" y="${y0 + 25 - row * 10}" width="8.5" height="8.5" rx="2" fill="#10b981" stroke="#fff" stroke-width="0.9"/>`;
      }
      const wUsed = cols * 10;
      s += drawCountBadge(x + wUsed / 2, y0 + 46, `${o}`, "#059669");
      x += Math.max(wUsed + 8, 30);
    }

    return { svg: s, width: Math.max(x - x0, 32) };
  }

  function picBase10Add(a, b) {
    const gA = svgBase10Group(a, 18, 18, "#3b82f6");
    const gB = svgBase10Group(b, 18, 92, "#6366f1");
    const w = Math.max(gA.width, gB.width) + 126;
    return `
      <svg viewBox="0 0 ${w} 158" width="${Math.min(w, 460)}" height="158" aria-label="Base 10 blocks ${a} plus ${b}">
        <rect x="8" y="8" width="${Math.max(gA.width, gB.width) + 22}" height="62" rx="14" fill="rgba(59,130,246,0.08)" stroke="rgba(59,130,246,0.28)" stroke-width="1.6"/>
        ${gA.svg}
        <text x="${Math.max(gA.width, gB.width) + 46}" y="46" font-size="16" font-weight="800" fill="#2563eb">${a}</text>
        <text x="${Math.max(gA.width, gB.width) + 46}" y="82" font-size="22" font-weight="800" fill="#4f46e5">+</text>
        <rect x="8" y="82" width="${Math.max(gA.width, gB.width) + 22}" height="62" rx="14" fill="rgba(99,102,241,0.08)" stroke="rgba(99,102,241,0.28)" stroke-width="1.6"/>
        ${gB.svg}
        <text x="${Math.max(gA.width, gB.width) + 46}" y="122" font-size="16" font-weight="800" fill="#4f46e5">${b}</text>
        <line x1="8" y1="150" x2="${w - 8}" y2="150" stroke="currentColor" stroke-width="2.5" opacity="0.3"/>
      </svg>`;
  }

  function picBase10Sub(a, b) {
    const gA = svgBase10Group(a, 18, 16, "#3b82f6");
    const gB = svgBase10Group(b, 18, 90, "#f43f5e");
    const boxW = Math.max(gA.width, gB.width) + 22;
    const w = boxW + 96;
    return `
      <svg viewBox="0 0 ${w} 156" width="${Math.min(w, 460)}" height="156" aria-label="Base 10 blocks ${a} minus ${b}">
        <rect x="8" y="8" width="${boxW}" height="60" rx="14" fill="rgba(59,130,246,0.09)" stroke="rgba(59,130,246,0.3)" stroke-width="1.6"/>
        ${gA.svg}
        <text x="${boxW + 22}" y="46" font-size="16" font-weight="800" fill="#2563eb">${a}</text>
        <text x="${boxW + 22}" y="82" font-size="24" font-weight="800" fill="#e11d48">−</text>
        <rect x="8" y="82" width="${boxW}" height="60" rx="14" fill="rgba(244,63,94,0.09)" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="5 3"/>
        <g opacity="0.72">${gB.svg}</g>
        <text x="${boxW + 22}" y="122" font-size="16" font-weight="800" fill="#e11d48">${b}</text>
      </svg>`;
  }

  // Illustrated gift-box missing-addend visual
  function picMissingGiftBox(whole, partA) {
    return `
      <svg viewBox="0 0 360 118" width="360" height="118" aria-label="${partA} plus mystery gift equals ${whole}">
        <rect x="14" y="28" width="88" height="62" rx="16" fill="rgba(59,130,246,0.16)" stroke="#2563eb" stroke-width="2.5"/>
        <text x="58" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#2563eb">${partA}</text>
        <text x="122" y="67" text-anchor="middle" font-size="28" font-weight="800" fill="#4f46e5">+</text>
        <g transform="translate(142, 18)">
          <rect x="0" y="18" width="76" height="62" rx="10" fill="#f43f5e" stroke="#be123c" stroke-width="2"/>
          <rect x="-5" y="10" width="86" height="16" rx="5" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
          <rect x="31" y="10" width="14" height="70" fill="#fde047"/>
          <path d="M 38 10 C 20 -4 14 10 38 10 C 62 -4 56 10 38 10 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/>
          <circle cx="38" cy="52" r="16" fill="#ffffff"/>
          <text x="38" y="59" text-anchor="middle" font-size="22" font-weight="800" fill="#be123c">?</text>
        </g>
        <text x="238" y="67" text-anchor="middle" font-size="28" font-weight="800" fill="#4f46e5">=</text>
        <rect x="256" y="24" width="90" height="70" rx="16" fill="rgba(16,185,129,0.16)" stroke="#059669" stroke-width="2.5"/>
        <text x="301" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#059669">${whole}</text>
      </svg>`;
  }

  // Illustrated decimal 10-square bars (1 whole bar = 1.0, 1 square = 0.1)
  function picDecimalRow(val10, y, color, label) {
    const wholes = Math.floor(val10 / 10);
    const tenths = val10 % 10;
    const shownWholes = Math.min(wholes, 4);
    let x = 14;
    let s = "";
    for (let w = 0; w < shownWholes; w++) {
      s += `<rect x="${x}" y="${y}" width="60" height="22" rx="4" fill="${color}" stroke="#fff" stroke-width="1.2"/>`;
      for (let i = 1; i < 10; i++) {
        s += `<line x1="${x + i * 6}" y1="${y}" x2="${x + i * 6}" y2="${y + 22}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/>`;
      }
      x += 65;
    }
    if (wholes > 4) {
      s += `<text x="${x}" y="${y + 16}" font-size="12" font-weight="800" fill="${color}">×${wholes}</text>`;
      x += 34;
    }
    if (tenths > 0) {
      for (let i = 0; i < tenths; i++) {
        s += `<rect x="${x + i * 7}" y="${y + 2}" width="6" height="18" rx="1.5" fill="${color}" opacity="0.72" stroke="#fff" stroke-width="0.8"/>`;
      }
      x += tenths * 7 + 8;
    }
    s += `<text x="${x + 4}" y="${y + 16}" font-size="14" font-weight="800" fill="currentColor">${label}</text>`;
    return { svg: s, width: x + 64 };
  }

  function picDecimalBars(a10, b10, op) {
    const rA = picDecimalRow(a10, 14, "#4f46e5", (a10 / 10).toFixed(1));
    const rB = picDecimalRow(b10, 62, op === "−" ? "#e11d48" : "#0ea5e9", (b10 / 10).toFixed(1));
    const w = Math.max(rA.width, rB.width, 280);
    return `
      <svg viewBox="0 0 ${w} 102" width="${Math.min(w, 460)}" height="102" aria-label="Decimal bars">
        ${rA.svg}
        <text x="20" y="54" font-size="20" font-weight="800" fill="${op === "−" ? "#e11d48" : "#4f46e5"}">${op}</text>
        ${rB.svg}
        <line x1="12" y1="92" x2="${w - 12}" y2="92" stroke="currentColor" stroke-width="2" opacity="0.3"/>
      </svg>`;
  }

  function picDecimalRepeat(d10, count) {
    const show = Math.min(count, 4);
    let rowsSvg = "";
    let maxW = 240;
    for (let i = 0; i < show; i++) {
      const r = picDecimalRow(d10, 12 + i * 32, i % 2 === 0 ? "#d97706" : "#f59e0b", (d10 / 10).toFixed(1));
      rowsSvg += r.svg;
      maxW = Math.max(maxW, r.width);
    }
    const extraH = count > show ? 22 : 8;
    const h = show * 32 + 16 + extraH;
    if (count > show) {
      rowsSvg += `<text x="${maxW / 2}" y="${h - 8}" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">⋮ (×${count})</text>`;
    }
    return `
      <svg viewBox="0 0 ${maxW + 44} ${h}" width="${Math.min(maxW + 44, 460)}" height="${h}" aria-label="${count} groups of ${(d10 / 10).toFixed(1)}">
        ${rowsSvg}
        <text x="${maxW + 22}" y="${h / 2 + 8}" text-anchor="middle" font-size="24" font-weight="800" fill="#d97706">?</text>
      </svg>`;
  }

  // Illustrated wooden cookie trays for multiplication
  function picCookieTrays(rows, cols) {
    const showR = Math.min(rows, 5);
    const showC = Math.min(cols, 8);
    const trayW = showC * 24 + 24;
    const trayH = 34;
    const w = trayW + 78;
    const h = showR * (trayH + 8) + 20;
    let s = "";
    for (let r = 0; r < showR; r++) {
      const y = 12 + r * (trayH + 8);
      s += `<rect x="14" y="${y}" width="${trayW}" height="${trayH}" rx="12" fill="rgba(217,119,6,0.14)" stroke="#b45309" stroke-width="1.8"/>`;
      for (let c = 0; c < showC; c++) {
        s += svgCookie(28 + c * 24 + 8, y + trayH / 2, 9);
      }
      if (cols > showC) {
        s += `<text x="${trayW + 22}" y="${y + 22}" font-size="12" font-weight="800" fill="#92400e">+${cols - showC}</text>`;
      }
    }
    if (rows > showR) {
      s += `<text x="${trayW / 2 + 14}" y="${h - 4}" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">⋮ (×${rows})</text>`;
    }
    s += `<text x="${trayW + 52}" y="${h / 2 + 6}" text-anchor="middle" font-size="20" font-weight="800" fill="#d97706">?</text>`;
    return `<svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 430)}" height="${h}" aria-label="${rows} trays of ${cols} cookies">${s}</svg>`;
  }

  // Illustrated plates holding cookies for division (with leftover cookies for remainders)
  function picSharePlates(total, groups, remainder) {
    const perGroup = Math.floor(total / groups);
    const showPlates = Math.min(groups, 5);
    const cols = Math.min(showPlates, 5);
    const plateR = 28;
    const gap = 68;
    const w = cols * gap + (remainder > 0 ? 74 : 30);
    let s = "";
    for (let i = 0; i < showPlates; i++) {
      const cx = 40 + i * gap;
      const cy = 68;
      s += `<circle cx="${cx}" cy="${cy}" r="${plateR}" fill="#f8fafc" stroke="#059669" stroke-width="2.5"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${plateR - 6}" fill="none" stroke="rgba(5,150,105,0.28)" stroke-width="1.5"/>`;
      if (i === 0) {
        // Highlight ONE plate with ?
        s += `<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="24" font-weight="800" fill="#059669">?</text>`;
        s += `<text x="${cx}" y="${cy - plateR - 8}" text-anchor="middle" font-size="16" font-weight="800" fill="#059669">↓</text>`;
      } else if (perGroup <= 6 && total <= 24) {
        for (let c = 0; c < Math.min(perGroup, 4); c++) {
          const ox = (c % 2 === 0 ? -7 : 7);
          const oy = (c < 2 ? -6 : 6);
          s += svgCookie(cx + ox, cy + oy, 6);
        }
      } else {
        s += `<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="18" font-weight="800" fill="#059669" opacity="0.6">?</text>`;
      }
    }
    // Top cookie pile banner
    s += `<rect x="20" y="6" width="${Math.max(120, cols * gap - 30)}" height="28" rx="14" fill="rgba(217,119,6,0.16)" stroke="#d97706" stroke-width="1.8"/>`;
    s += svgCookie(40, 20, 8);
    s += `<text x="${(cols * gap + 10) / 2}" y="26" text-anchor="middle" font-size="15" font-weight="800" fill="#92400e">${total}  ÷  ${groups}</text>`;
    if (remainder > 0) {
      const rx = cols * gap + 24;
      s += `<text x="${rx}" y="74" font-size="16" font-weight="800" fill="#d97706">+</text>`;
      for (let k = 0; k < Math.min(remainder, 3); k++) {
        s += svgCookie(rx + 26, 56 + k * 14, 7);
      }
    }
    return `<svg viewBox="0 0 ${w} 112" width="${Math.min(w, 460)}" height="112" aria-label="${total} cookies shared on ${groups} plates">${s}</svg>`;
  }

  // Real illustrated PIZZA with golden crust, cheese, pepperoni!
  function picPizza(num, den, size, showSubdiv) {
    const s = size || 140;
    const cx = s / 2;
    const cy = s / 2;
    const r = s / 2 - 10;
    const cheeseR = r - 7;
    let out = "";
    // Base empty plate
    out += `<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="rgba(148,163,184,0.16)" stroke="rgba(148,163,184,0.5)" stroke-width="2" stroke-dasharray="5 4"/>`;
    for (let i = 0; i < den; i++) {
      const a0 = (i / den) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
      const mid = (a0 + a1) / 2;
      const large = 1 / den > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const cx0 = cx + cheeseR * Math.cos(a0), cy0 = cy + cheeseR * Math.sin(a0);
      const cx1 = cx + cheeseR * Math.cos(a1), cy1 = cy + cheeseR * Math.sin(a1);
      if (i < num) {
        // Golden crust slice + melted cheese
        out += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="#d97706" stroke="#fff" stroke-width="2"/>`;
        out += `<path d="M ${cx} ${cy} L ${cx0.toFixed(1)} ${cy0.toFixed(1)} A ${cheeseR} ${cheeseR} 0 ${large} 1 ${cx1.toFixed(1)} ${cy1.toFixed(1)} Z" fill="#fde047" stroke="#f59e0b" stroke-width="1"/>`;
        // Pepperoni!
        const px = cx + cheeseR * 0.56 * Math.cos(mid);
        const py = cy + cheeseR * 0.56 * Math.sin(mid);
        out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${Math.max(4, r * 0.11)}" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>`;
      } else {
        out += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="rgba(226,232,240,0.28)" stroke="#94a3b8" stroke-width="1.5"/>`;
      }
    }
    if (showSubdiv && showSubdiv > 1) {
      const totalSlices = den * showSubdiv;
      for (let j = 0; j < totalSlices; j++) {
        const a = (j / totalSlices) * Math.PI * 2 - Math.PI / 2;
        out += `<line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy + r * Math.sin(a)).toFixed(1)}" stroke="#4f46e5" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      }
    }
    return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" aria-label="Pizza showing ${num} of ${den} slices">${out}</svg>`;
  }

  // Glossy segmented chocolate bar for fractions
  function picChocolateBar(num, den, color, label) {
    const w = 248;
    const h = 42;
    const segW = (w - 16) / den;
    let s = "";
    for (let i = 0; i < den; i++) {
      const x = 8 + i * segW;
      const on = i < num;
      s += `<rect x="${x}" y="6" width="${segW}" height="${h - 6}" rx="4" fill="${on ? (color || "#7c3aed") : "rgba(148,163,184,0.2)"}" stroke="#fff" stroke-width="2"/>`;
      if (on) {
        s += `<rect x="${x + 3}" y="9" width="${Math.max(2, segW - 6)}" height="7" rx="2" fill="rgba(255,255,255,0.28)"/>`;
      }
    }
    const totH = label ? h + 24 : h + 10;
    const lSvg = label ? `<text x="${w / 2}" y="${h + 18}" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${label}</text>` : "";
    return `<svg viewBox="0 0 ${w} ${totH}" width="${w}" height="${totH}" aria-label="Bar ${num} of ${den}">${s}${lSvg}</svg>`;
  }

  // Classic overlapping grid for multiplying two fractions (n1/d1 × n2/d2)
  function picFracMulGrid(n1, d1, n2, d2) {
    const size = 148;
    const x0 = 40;
    const y0 = 32;
    const cw = size / d2;
    const ch = size / d1;
    let s = "";
    for (let r = 0; r < d1; r++) {
      for (let c = 0; c < d2; c++) {
        const inA = r < n1;
        const inB = c < n2;
        let fill = "rgba(148,163,184,0.12)";
        if (inA && inB) fill = "#4f46e5"; // overlap!
        else if (inA) fill = "rgba(124,58,237,0.32)";
        else if (inB) fill = "rgba(6,182,212,0.32)";
        s += `<rect x="${x0 + c * cw}" y="${y0 + r * ch}" width="${cw}" height="${ch}" fill="${fill}" stroke="#fff" stroke-width="2"/>`;
      }
    }
    return `
      <svg viewBox="0 0 228 212" width="218" height="202" aria-label="Overlapping fraction multiplication grid">
        <text x="${x0 + size / 2}" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="#0891b2">${n2}/${d2}</text>
        <text x="20" y="${y0 + size / 2 + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#7c3aed">${n1}/${d1}</text>
        <rect x="${x0}" y="${y0}" width="${size}" height="${size}" rx="8" fill="none" stroke="currentColor" stroke-width="2.5"/>
        ${s}
        <text x="${x0 + size / 2}" y="200" text-anchor="middle" font-size="15" font-weight="800" fill="#4f46e5">${n1 * n2} / ${d1 * d2} = ?</text>
      </svg>`;
  }

  // Side-by-side vertical towers of shiny marbles (G2 Probability)
  function picMarbleTowers(redCount, blueCount) {
    const max = Math.max(redCount, blueCount, 1);
    const h = max * 24 + 44;
    const drawTower = (count, cx, hex) => {
      let s = `<rect x="${cx - 18}" y="12" width="36" height="${h - 24}" rx="12" fill="rgba(148,163,184,0.12)" stroke="rgba(100,116,139,0.3)" stroke-width="1.5"/>`;
      for (let i = 0; i < count; i++) {
        const cy = h - 26 - i * 24;
        s += `<circle cx="${cx}" cy="${cy}" r="10" fill="${hex}" stroke="#fff" stroke-width="1.2"/>`;
        s += `<circle cx="${cx - 3}" cy="${cy - 3}" r="3" fill="rgba(255,255,255,0.55)"/>`;
      }
      return s;
    };
    return `
      <svg viewBox="0 0 180 ${h}" width="180" height="${h}" aria-label="${redCount} red vs ${blueCount} blue marbles">
        ${drawTower(redCount, 56, "#ef4444")}
        ${drawTower(blueCount, 124, "#3b82f6")}
      </svg>`;
  }

  // Actual visual fraction made of marble icons (favorable row / ALL row)
  function picMarbleFraction(favHex, favCount, items) {
    const all = [];
    items.forEach((it) => {
      for (let i = 0; i < it.count; i++) all.push(it.hex);
    });
    const gap = 22;
    const w = Math.max(160, all.length * gap + 36);
    const drawRow = (hexList, y) => {
      const startX = (w - hexList.length * gap) / 2 + 11;
      return hexList.map((hx, idx) =>
        `<circle cx="${startX + idx * gap}" cy="${y}" r="8.5" fill="${hx}" stroke="#fff" stroke-width="1.2"/>`
        + `<circle cx="${startX + idx * gap - 2.5}" cy="${y - 2.5}" r="2.4" fill="rgba(255,255,255,0.55)"/>`
      ).join("");
    };
    const favList = Array.isArray(favHex)
      ? favHex
      : Array(favCount).fill(favHex);
    return `
      <svg viewBox="0 0 ${w} 86" width="${Math.min(w + 20, 360)}" height="86" aria-label="Marble fraction">
        ${drawRow(favList, 24)}
        <line x1="20" y1="44" x2="${w - 20}" y2="44" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        ${drawRow(all, 64)}
      </svg>`;
  }

  // Rain clouds vs glowing suns bar (G5 complement probability)
  function picRainSunBar(rain, total) {
    const gap = 30;
    const w = total * gap + 24;
    let s = "";
    for (let i = 0; i < total; i++) {
      const cx = 27 + i * gap;
      if (i < rain) {
        s += `<rect x="${cx - 12}" y="14" width="24" height="36" rx="8" fill="rgba(59,130,246,0.18)" stroke="#3b82f6" stroke-width="1.6"/>`;
        s += `<circle cx="${cx - 3}" cy="28" r="5" fill="#60a5fa"/><circle cx="${cx + 3}" cy="28" r="4.5" fill="#60a5fa"/><circle cx="${cx}" cy="24" r="5.5" fill="#93c5fd"/>`;
        s += `<circle cx="${cx - 3}" cy="40" r="2" fill="#2563eb"/><circle cx="${cx + 3}" cy="42" r="2" fill="#2563eb"/>`;
      } else {
        s += `<rect x="${cx - 12}" y="14" width="24" height="36" rx="8" fill="rgba(250,204,21,0.22)" stroke="#eab308" stroke-width="1.6"/>`;
        s += `<circle cx="${cx}" cy="32" r="7" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>`;
      }
    }
    return `
      <svg viewBox="0 0 ${w} 76" width="${Math.min(w, 420)}" height="76" aria-label="${rain} rain days and ${total - rain} sunny days">
        ${s}
        <text x="${w / 2}" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="#ca8a04">☀️ ${total - rain} / ${total}</text>
      </svg>`;
  }

  // Illustrated smoothie cups scaled by mult (G3 Ratio)
  function picSmoothieScale(a, b, mult) {
    const drawCup = (cx, bananas, berries, showQ) => {
      let s = `<polygon points="${cx - 26},28 ${cx + 26},28 ${cx + 20},82 ${cx - 20},82" fill="rgba(244,114,182,0.18)" stroke="#db2777" stroke-width="2.2"/>`;
      s += `<line x1="${cx + 8}" y1="28" x2="${cx + 16}" y2="10" stroke="#0ea5e9" stroke-width="3.5" stroke-linecap="round"/>`;
      for (let i = 0; i < Math.min(bananas, 4); i++) {
        s += `<circle cx="${cx - 11 + i * 7}" cy="48" r="5.5" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>`;
      }
      if (showQ) {
        s += `<text x="${cx}" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#db2777">?</text>`;
      } else {
        for (let j = 0; j < Math.min(berries, 5); j++) {
          s += `<circle cx="${cx - 12 + j * 6.5}" cy="66" r="5" fill="#ec4899" stroke="#be185d" stroke-width="1"/>`;
        }
      }
      return s;
    };
    const showM = Math.min(mult, 4);
    let cups = "";
    for (let m = 0; m < showM; m++) {
      cups += drawCup(160 + m * 60, a, b, true);
    }
    const w = 160 + showM * 60 + 20;
    return `
      <svg viewBox="0 0 ${w} 102" width="${Math.min(w, 460)}" height="102" aria-label="Smoothie ratio scaling">
        ${drawCup(52, a, b, false)}
        <text x="52" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${a} : ${b}</text>
        <text x="108" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#4f46e5">⟶</text>
        ${cups}
        <text x="${130 + showM * 30}" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#db2777">${a * mult} : ?</text>
      </svg>`;
  }

  // Illustrated notebooks paired with gold $ coins (G5 Unit Rate)
  function picNotebookCoins(qty1, cost1, unitCost, qty2) {
    const drawBook = (x, y) => `
      <rect x="${x}" y="${y}" width="20" height="26" rx="3" fill="#ec4899" stroke="#9d174d" stroke-width="1.5"/>
      <rect x="${x + 2}" y="${y + 2}" width="3" height="22" fill="rgba(255,255,255,0.45)"/>
      <line x1="${x + 7}" y1="${y + 8}" x2="${x + 17}" y2="${y + 8}" stroke="#fff" stroke-width="1.5"/>
      <line x1="${x + 7}" y1="${y + 13}" x2="${x + 17}" y2="${y + 13}" stroke="#fff" stroke-width="1.5"/>`;
    const drawCoin = (cx, cy, txt) => `
      <circle cx="${cx}" cy="${cy}" r="14" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="11" font-weight="800" fill="#713f12">${txt}</text>`;
    const show1 = Math.min(qty1, 5);
    const show2 = Math.min(qty2, 5);
    let s = "";
    for (let i = 0; i < show1; i++) s += drawBook(16 + i * 24, 14);
    s += `<text x="${20 + show1 * 24}" y="34" font-size="18" font-weight="800" fill="currentColor">=</text>`;
    s += drawCoin(56 + show1 * 24, 28, `$${cost1}`);

    s += `<text x="150" y="62" text-anchor="middle" font-size="18" font-weight="800" fill="#4f46e5">↓</text>`;
    s += drawBook(86, 68);
    s += `<text x="122" y="88" font-size="18" font-weight="800" fill="currentColor">=</text>`;
    s += drawCoin(156, 82, `$${unitCost}`);

    for (let j = 0; j < show2; j++) s += drawBook(16 + j * 24, 118);
    if (qty2 > show2) s += `<text x="${14 + show2 * 24}" y="138" font-size="12" font-weight="800" fill="#9d174d">×${qty2}</text>`;
    s += `<text x="${24 + show2 * 24 + (qty2 > show2 ? 26 : 0)}" y="138" font-size="18" font-weight="800" fill="currentColor">=</text>`;
    s += drawCoin(62 + show2 * 24 + (qty2 > show2 ? 26 : 0), 132, "?");

    return `<svg viewBox="0 0 300 158" width="300" height="158" aria-label="Notebook unit rate picture">${s}</svg>`;
  }

  window.MathApp.visuals = {
    dotGroups,
    crossOutDots,
    arrayGrid,
    shareGroups,
    numberLine,
    fractionPie,
    fractionBar,
    marbleBag,
    spinnerWheel,
    ratioTiles,
    ratioBars,
    picBarModel,
    picPlaceAdd,
    picAreaModel,
    picFlow,
    picDivTape,
    picFracEquiv,
    picFracOfWhole,
    picDieFaces,
    picCoinGrid,
    picRatioArrow,
    picRatioShare,
    picLikelihoodMeter,
    picApples,
    picBalloonsSub,
    picBase10Add,
    picBase10Sub,
    picMissingGiftBox,
    picDecimalBars,
    picDecimalRepeat,
    picCookieTrays,
    picSharePlates,
    picPizza,
    picChocolateBar,
    picFracMulGrid,
    picMarbleTowers,
    picMarbleFraction,
    picRainSunBar,
    picSmoothieScale,
    picNotebookCoins,
  };
})();
