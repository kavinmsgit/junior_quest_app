(function () {
  window.MathApp = window.MathApp || {};
  const U = window.MathApp.utils;
  const V = window.MathApp.visuals;

  function makeQ(data) {
    const options = data.options;
    const answerIndex = options.indexOf(String(data.answerText));
    return {
      topic: data.topic,
      grade: data.grade,
      prompt: data.prompt,
      subPrompt: data.subPrompt || "",
      visualSvg: data.visualSvg || "",
      simplePrompt: data.simplePrompt !== undefined ? data.simplePrompt : data.prompt,
      simpleSubPrompt: data.simpleSubPrompt !== undefined ? data.simpleSubPrompt : (data.subPrompt || ""),
      simpleVisualSvg: data.simpleVisualSvg !== undefined ? data.simpleVisualSvg : (data.visualSvg || ""),
      options,
      answerIndex,
      answerText: String(data.answerText),
      hint: data.hint,
      explanation: data.explanation,
    };
  }

  function nearbyIntOptions(ans, spread, allowNegative) {
    return U.uniqueNumericOptions(ans, 4, () => {
      const delta = U.pick([-1, 1]) * U.randInt(1, Math.max(2, spread));
      const v = ans + delta;
      if (!allowNegative && v < 0) return null;
      return v;
    });
  }

  // ---- ADDITION ----
  function genAddition(grade) {
    if (grade === 1) {
      const a = U.randInt(1, 10);
      const b = U.randInt(1, 10);
      const ans = a + b;
      const useLine = Math.random() < 0.4;
      return makeQ({
        topic: "addition",
        grade,
        prompt: `${a} + ${b} = ?`,
        subPrompt: "Count both groups together.",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: useLine ? V.numberLine(a, b, "+") : V.dotGroups(a, b),
        simpleVisualSvg: V.picApples(a, b),
        options: nearbyIntOptions(ans, 4, false),
        answerText: ans,
        hint: `Start at ${a} and count forward ${b} steps: ${Array.from({ length: b }, (_, i) => a + i + 1).slice(0, 4).join(", ")}${b > 4 ? "..." : ""}.`,
        explanation: `${a} + ${b} = ${ans}. Starting from ${a} and adding ${b} lands on ${ans}.`,
      });
    }
    if (grade === 2) {
      const a = U.randInt(12, 65);
      const b = U.randInt(8, 34);
      const ans = a + b;
      const bTens = Math.floor(b / 10) * 10;
      const bOnes = b % 10;
      return makeQ({
        topic: "addition",
        grade,
        prompt: `${a} + ${b} = ?`,
        subPrompt: "Try adding tens first, then ones!",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: b <= 12 ? V.numberLine(a, b, "+") : "",
        simpleVisualSvg: V.picBase10Add(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const offset = U.pick([-10, -2, -1, 1, 2, 10, 3, -3]);
          return ans + offset >= 0 ? ans + offset : null;
        }),
        answerText: ans,
        hint: `Break ${b} into ${bTens} + ${bOnes}. First add ${a} + ${bTens} = ${a + bTens}.`,
        explanation: `${a} + ${bTens} = ${a + bTens}, then + ${bOnes} = ${ans}.`,
      });
    }
    if (grade === 3) {
      const a = U.randInt(120, 680);
      const b = U.randInt(85, 315);
      const ans = a + b;
      const aH = Math.floor(a / 100) * 100, aT = Math.floor((a % 100) / 10) * 10, aO = a % 10;
      const bH = Math.floor(b / 100) * 100, bT = Math.floor((b % 100) / 10) * 10, bO = b % 10;
      return makeQ({
        topic: "addition",
        grade,
        prompt: `${a} + ${b} = ?`,
        subPrompt: "Line up hundreds, tens, and ones.",
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picBase10Add(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const offset = U.pick([-100, -10, -2, -1, 1, 2, 10, 100]);
          return ans + offset > 0 ? ans + offset : null;
        }),
        answerText: ans,
        hint: `Ones: ${aO + bO}. Tens: ${aT + bT}. Hundreds: ${aH + bH}.`,
        explanation: `Adding place by place: ${a} + ${b} = ${ans}.`,
      });
    }
    if (grade === 4) {
      if (Math.random() < 0.3) {
        const a = U.randInt(250, 950);
        const ans = U.randInt(150, 850);
        const sum = a + ans;
        return makeQ({
          topic: "addition",
          grade,
          prompt: `${a} + ? = ${sum}`,
          subPrompt: "Find the missing number!",
          simplePrompt: "",
          simpleSubPrompt: "",
          simpleVisualSvg: V.picMissingGiftBox(sum, a),
          options: U.uniqueNumericOptions(ans, 4, () => {
            const v = ans + U.pick([-100, -10, 10, 100, -5, 5]);
            return v > 0 ? v : null;
          }),
          answerText: ans,
          hint: `Subtract ${a} from ${sum} to find the missing addend.`,
          explanation: `${sum} − ${a} = ${ans}, so ${a} + ${ans} = ${sum}.`,
        });
      }
      const a = U.randInt(1250, 6490);
      const b = U.randInt(1120, 3490);
      const ans = a + b;
      return makeQ({
        topic: "addition",
        grade,
        prompt: `${a.toLocaleString()} + ${b.toLocaleString()} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picBase10Add(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => ans + U.pick([-1000, -100, -10, 10, 100, 1000])),
        answerText: ans,
        hint: `Estimate first: ${Math.round(a / 100) * 100} + ${Math.round(b / 100) * 100} ≈ ${Math.round((a + b) / 100) * 100}.`,
        explanation: `${a} + ${b} = ${ans}.`,
      });
    }
    // Grade 5: decimal addition (exact tenths/hundredths)
    if (Math.random() < 0.65) {
      const a10 = U.randInt(15, 249);
      const b10 = U.randInt(12, 189);
      const aStr = (a10 / 10).toFixed(1);
      const bStr = (b10 / 10).toFixed(1);
      const ansStr = ( (a10 + b10) / 10 ).toFixed(1);
      return makeQ({
        topic: "addition",
        grade,
        prompt: `${aStr} + ${bStr} = ?`,
        subPrompt: "Line up the decimal points!",
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picDecimalBars(a10, b10, "+"),
        options: U.uniqueNumericOptions(ansStr, 4, () => {
          const v = a10 + b10 + U.pick([-10, -2, -1, 1, 2, 10]);
          return v > 0 ? (v / 10).toFixed(1) : null;
        }),
        answerText: ansStr,
        hint: `Think of tenths: ${a10} tenths + ${b10} tenths = ${a10 + b10} tenths.`,
        explanation: `${aStr} + ${bStr} = ${ansStr} (keep the decimal points lined up).`,
      });
    }
    const a = U.randInt(12450, 48900);
    const b = U.randInt(5420, 29800);
    const ans = a + b;
    return makeQ({
      topic: "addition",
      grade,
      prompt: `${a} + ${b} = ?`,
      simplePrompt: "",
      simpleSubPrompt: "",
      simpleVisualSvg: V.picBase10Add(Math.floor(a / 10) * 10, Math.floor(b / 10) * 10),
      options: U.uniqueNumericOptions(ans, 4, () => ans + U.pick([-1000, -100, -10, 10, 100, 1000])),
      answerText: ans,
      hint: `Add the thousands first (${Math.floor(a / 1000) * 1000} + ${Math.floor(b / 1000) * 1000}), then the rest.`,
      explanation: `${a} + ${b} = ${ans}.`,
    });
  }

  // ---- SUBTRACTION ----
  function genSubtraction(grade) {
    if (grade === 1) {
      const a = U.randInt(4, 15);
      const b = U.randInt(1, Math.min(a, 9));
      const ans = a - b;
      const useLine = Math.random() < 0.4;
      return makeQ({
        topic: "subtraction",
        grade,
        prompt: `${a} − ${b} = ?`,
        subPrompt: "Cross out or count backward!",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: useLine ? V.numberLine(a, b, "−") : V.crossOutDots(a, b),
        simpleVisualSvg: V.picBalloonsSub(a, b),
        options: nearbyIntOptions(ans, 4, false),
        answerText: ans,
        hint: `Start at ${a} and count back ${b} steps.`,
        explanation: `When you take ${b} away from ${a}, you have ${ans} left.`,
      });
    }
    if (grade === 2) {
      const a = U.randInt(25, 95);
      const b = U.randInt(8, a - 5);
      const ans = a - b;
      return makeQ({
        topic: "subtraction",
        grade,
        prompt: `${a} − ${b} = ?`,
        subPrompt: "Subtract tens first, then ones.",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: b <= 12 ? V.numberLine(a, b, "−") : "",
        simpleVisualSvg: V.picBase10Sub(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const v = ans + U.pick([-10, -2, -1, 1, 2, 10]);
          return v >= 0 ? v : null;
        }),
        answerText: ans,
        hint: `Check your answer by adding: ? + ${b} = ${a}.`,
        explanation: `${a} − ${b} = ${ans} (check: ${ans} + ${b} = ${a}).`,
      });
    }
    if (grade === 3) {
      const a = U.randInt(310, 920);
      const b = U.randInt(105, a - 40);
      const ans = a - b;
      return makeQ({
        topic: "subtraction",
        grade,
        prompt: `${a} − ${b} = ?`,
        subPrompt: "Borrow carefully if the top digit is smaller.",
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picBase10Sub(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const v = ans + U.pick([-100, -10, -2, -1, 1, 2, 10, 100]);
          return v >= 0 ? v : null;
        }),
        answerText: ans,
        hint: `Check the inverse: ${b} + ? = ${a}.`,
        explanation: `${a} − ${b} = ${ans} because ${ans} + ${b} = ${a}.`,
      });
    }
    if (grade === 4) {
      const a = U.randInt(2500, 8900);
      const b = U.randInt(1100, a - 300);
      const ans = a - b;
      return makeQ({
        topic: "subtraction",
        grade,
        prompt: `${a} − ${b} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picBase10Sub(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const v = ans + U.pick([-1000, -100, -10, 10, 100, 1000]);
          return v >= 0 ? v : null;
        }),
        answerText: ans,
        hint: `Estimate first: ${Math.round(a / 100) * 100} − ${Math.round(b / 100) * 100}.`,
        explanation: `${a} − ${b} = ${ans}.`,
      });
    }
    // Grade 5 decimals
    const a10 = U.randInt(45, 250);
    const b10 = U.randInt(12, a10 - 5);
    const ansStr = ((a10 - b10) / 10).toFixed(1);
    const aStr = (a10 / 10).toFixed(1);
    const bStr = (b10 / 10).toFixed(1);
    return makeQ({
      topic: "subtraction",
      grade,
      prompt: `${aStr} − ${bStr} = ?`,
      subPrompt: "Line up the decimal points!",
      simplePrompt: "",
      simpleSubPrompt: "",
      simpleVisualSvg: V.picDecimalBars(a10, b10, "−"),
      options: U.uniqueNumericOptions(ansStr, 4, () => {
        const v = a10 - b10 + U.pick([-10, -2, -1, 1, 2, 10]);
        return v >= 0 ? (v / 10).toFixed(1) : null;
      }),
      answerText: ansStr,
      hint: `Subtract tenths: ${a10} tenths − ${b10} tenths = ${a10 - b10} tenths.`,
      explanation: `${aStr} − ${bStr} = ${ansStr}.`,
    });
  }

  // ---- MULTIPLICATION ----
  function genMultiplication(grade) {
    if (grade === 1) {
      const rows = U.pick([1, 2, 3, 5]);
      const cols = U.randInt(2, 5);
      const ans = rows * cols;
      return makeQ({
        topic: "multiplication",
        grade,
        prompt: `${rows} × ${cols} = ?`,
        subPrompt: `${rows} equal group${rows === 1 ? "" : "s"} of ${cols} dots`,
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.arrayGrid(rows, cols, "#f59e0b"),
        simpleVisualSvg: V.picCookieTrays(rows, cols),
        options: nearbyIntOptions(ans, 4, false),
        answerText: ans,
        hint: `Add ${cols} together ${rows} time${rows === 1 ? "" : "s"}!`,
        explanation: `${rows} groups of ${cols} makes ${Array(rows).fill(cols).join(" + ")} = ${ans}.`,
      });
    }
    if (grade === 2) {
      const a = U.pick([2, 3, 4, 5, 10]);
      const b = U.randInt(1, 10);
      const ans = a * b;
      return makeQ({
        topic: "multiplication",
        grade,
        prompt: `${a} × ${b} = ?`,
        subPrompt: a <= 5 && b <= 6 ? "Count the rows and columns." : "Use skip counting!",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: a <= 5 && b <= 6 ? V.arrayGrid(a, b, "#f59e0b") : "",
        simpleVisualSvg: V.picCookieTrays(a, b),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const v = ans + U.pick([-a, a, -2, 2, -1, 1]);
          return v > 0 ? v : null;
        }),
        answerText: ans,
        hint: `Skip count by ${a}'s, ${b} times: ${Array.from({ length: Math.min(b, 5) }, (_, i) => a * (i + 1)).join(", ")}${b > 5 ? "..." : ""}.`,
        explanation: `${a} × ${b} = ${ans}.`,
      });
    }
    if (grade === 3) {
      const a = U.randInt(2, 12);
      const b = U.randInt(2, 12);
      const ans = a * b;
      const b1 = Math.floor(b / 2);
      const b2 = b - b1;
      return makeQ({
        topic: "multiplication",
        grade,
        prompt: `${a} × ${b} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: a <= 5 && b <= 8
          ? V.picCookieTrays(a, b)
          : V.picAreaModel(Math.floor(b / 2), b - Math.floor(b / 2), a, 0),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const v = ans + U.pick([-a, a, -b, b, -2, 2]);
          return v > 0 ? v : null;
        }),
        answerText: ans,
        hint: `Break it up: (${a} × ${b1}) + (${a} × ${b2}).`,
        explanation: `${a} × ${b} = ${ans}.`,
      });
    }
    if (grade === 4) {
      const a = U.randInt(12, 48);
      const b = U.randInt(3, 9);
      const ans = a * b;
      const aT = Math.floor(a / 10) * 10;
      const aO = a % 10;
      return makeQ({
        topic: "multiplication",
        grade,
        prompt: `${a} × ${b} = ?`,
        subPrompt: "Use the area model: break into tens and ones!",
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picAreaModel(aT, aO, b, 0),
        options: U.uniqueNumericOptions(ans, 4, () => {
          const v = ans + U.pick([-10, -b, b, 10, -20, 20]);
          return v > 0 ? v : null;
        }),
        answerText: ans,
        hint: `(${aT} × ${b}) + (${aO} × ${b}) = ${aT * b} + ${aO * b}.`,
        explanation: `${aT} × ${b} = ${aT * b} and ${aO} × ${b} = ${aO * b}. Total = ${ans}.`,
      });
    }
    // Grade 5: 2-digit x 2-digit OR decimal x whole
    if (Math.random() < 0.45) {
      const d10 = U.randInt(12, 65);
      const w = U.randInt(2, 9);
      const ansStr = ((d10 * w) / 10).toFixed(1);
      const dStr = (d10 / 10).toFixed(1);
      return makeQ({
        topic: "multiplication",
        grade,
        prompt: `${dStr} × ${w} = ?`,
        subPrompt: "Multiply as whole numbers, then place the decimal!",
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picDecimalRepeat(d10, w),
        options: U.uniqueNumericOptions(ansStr, 4, () => {
          const v = d10 * w + U.pick([-10, -w, w, 10, -2, 2]);
          return v > 0 ? (v / 10).toFixed(1) : null;
        }),
        answerText: ansStr,
        hint: `First calculate ${d10} × ${w} = ${d10 * w}, then divide by 10.`,
        explanation: `${d10} × ${w} = ${d10 * w}. Placing 1 decimal digit gives ${ansStr}.`,
      });
    }
    const a = U.randInt(12, 45);
    const b = U.randInt(11, 29);
    const ans = a * b;
    const bT = Math.floor(b / 10) * 10;
    const bO = b % 10;
    return makeQ({
      topic: "multiplication",
      grade,
      prompt: `${a} × ${b} = ?`,
      simplePrompt: "",
      simpleSubPrompt: "",
      simpleVisualSvg: V.picAreaModel(Math.floor(a / 10) * 10, a % 10, bT, bO),
      options: U.uniqueNumericOptions(ans, 4, () => ans + U.pick([-a, a, -b, b, -10, 10])),
      answerText: ans,
      hint: `Multiply ${a} × ${bT} and add ${a} × ${bO}.`,
      explanation: `${a} × ${bT} = ${a * bT}, plus ${a} × ${bO} = ${a * bO}, totaling ${ans}.`,
    });
  }

  // ---- DIVISION ----
  function genDivision(grade) {
    if (grade === 1) {
      const groups = U.pick([2, 3]);
      const perGroup = U.randInt(1, 5);
      const total = groups * perGroup;
      return makeQ({
        topic: "division",
        grade,
        prompt: `${total} ÷ ${groups} = ?`,
        subPrompt: `Share ${total} dots fairly into ${groups} equal groups.`,
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.shareGroups(total, groups),
        simpleVisualSvg: V.picSharePlates(total, groups, 0),
        options: nearbyIntOptions(perGroup, 3, false),
        answerText: perGroup,
        hint: `Look at how many dots are inside ONE green box.`,
        explanation: `${total} shared equally into ${groups} groups gives ${perGroup} in each group.`,
      });
    }
    if (grade === 2) {
      const d = U.pick([2, 3, 4, 5, 10]);
      const q = U.randInt(2, d === 10 ? 9 : 7);
      const total = d * q;
      return makeQ({
        topic: "division",
        grade,
        prompt: `${total} ÷ ${d} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: d <= 4 && q <= 6 ? V.shareGroups(total, d) : "",
        simpleVisualSvg: V.picSharePlates(total, d, 0),
        options: nearbyIntOptions(q, 3, false),
        answerText: q,
        hint: `Think backwards: ${d} × ? = ${total}.`,
        explanation: `${total} ÷ ${d} = ${q} because ${d} × ${q} = ${total}.`,
      });
    }
    if (grade === 3) {
      const d = U.randInt(2, 12);
      const q = U.randInt(2, 12);
      const total = d * q;
      return makeQ({
        topic: "division",
        grade,
        prompt: `${total} ÷ ${d} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picSharePlates(total, d, 0),
        options: nearbyIntOptions(q, 4, false),
        answerText: q,
        hint: `Ask yourself: what number times ${d} equals ${total}?`,
        explanation: `${total} ÷ ${d} = ${q} because ${d} × ${q} = ${total}.`,
      });
    }
    if (grade === 4) {
      if (Math.random() < 0.35) {
        const d = U.randInt(3, 8);
        const q = U.randInt(3, 12);
        const r = U.randInt(1, d - 1);
        const total = d * q + r;
        const ans = `${q} R ${r}`;
        return makeQ({
          topic: "division",
          grade,
          prompt: `${total} ÷ ${d} = ?`,
          subPrompt: "Include the remainder (R)!",
          simplePrompt: "",
          simpleSubPrompt: "",
          simpleVisualSvg: V.picSharePlates(total, d, r),
          options: U.uniqueNumericOptions(ans, 4, () => {
            const rq = q + U.pick([-1, 0, 1]);
            const rr = U.randInt(0, d - 1);
            if (rq < 1) return null;
            return rr === 0 ? `${rq}` : `${rq} R ${rr}`;
          }),
          answerText: ans,
          hint: `${d} × ${q} = ${d * q}. How much is left over to reach ${total}?`,
          explanation: `${d} fits into ${total} a total of ${q} times (${d * q}), leaving a remainder of ${r}. Answer: ${ans}.`,
        });
      }
      const d = U.randInt(3, 9);
      const q = U.randInt(12, 42);
      const total = d * q;
      return makeQ({
        topic: "division",
        grade,
        prompt: `${total} ÷ ${d} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picSharePlates(total, d, 0),
        options: U.uniqueNumericOptions(q, 4, () => {
          const v = q + U.pick([-10, -2, -1, 1, 2, 10]);
          return v > 0 ? v : null;
        }),
        answerText: q,
        hint: `Split ${total} into friendly multiples of ${d}: try ${d * 10} first.`,
        explanation: `${d} × ${q} = ${total}, so ${total} ÷ ${d} = ${q}.`,
      });
    }
    // Grade 5: larger exact division or decimal ÷ whole
    if (Math.random() < 0.45) {
      const d = U.randInt(2, 8);
      const q10 = U.randInt(12, 85);
      const dividendStr = ((d * q10) / 10).toFixed(1);
      const ansStr = (q10 / 10).toFixed(1);
      return makeQ({
        topic: "division",
        grade,
        prompt: `${dividendStr} ÷ ${d} = ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picSharePlates(dividendStr, d, 0),
        options: U.uniqueNumericOptions(ansStr, 4, () => {
          const v = q10 + U.pick([-10, -2, -1, 1, 2, 10]);
          return v > 0 ? (v / 10).toFixed(1) : null;
        }),
        answerText: ansStr,
        hint: `Divide ${d * q10} by ${d}, then shift the decimal 1 place left.`,
        explanation: `${dividendStr} ÷ ${d} = ${ansStr} because ${ansStr} × ${d} = ${dividendStr}.`,
      });
    }
    const d = U.randInt(11, 24);
    const q = U.randInt(12, 36);
    const total = d * q;
    return makeQ({
      topic: "division",
      grade,
      prompt: `${total} ÷ ${d} = ?`,
      simplePrompt: "",
      simpleSubPrompt: "",
      simpleVisualSvg: V.picSharePlates(total, d, 0),
      options: U.uniqueNumericOptions(q, 4, () => {
        const v = q + U.pick([-5, -2, -1, 1, 2, 5]);
        return v > 0 ? v : null;
      }),
      answerText: q,
      hint: `Estimate: ${d} × 10 = ${d * 10}, ${d} × 20 = ${d * 20}.`,
      explanation: `${d} × ${q} = ${total}, so ${total} ÷ ${d} = ${q}.`,
    });
  }

  // ---- FRACTIONS ----
  function genFractions(grade) {
    if (grade === 1) {
      const den = U.pick([2, 3, 4]);
      const num = U.randInt(1, den - 1);
      const useBar = Math.random() < 0.45;
      const ans = `${num}/${den}`;
      return makeQ({
        topic: "fractions",
        grade,
        prompt: "What fraction is shaded?",
        subPrompt: "Top number = shaded parts • Bottom number = total equal parts",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: useBar ? V.fractionBar(num, den, "#7c3aed") : V.fractionPie(num, den, "#7c3aed", 148),
        simpleVisualSvg: `${V.picPizza(num, den, 148)}${V.picChocolateBar(num, den, "#d97706", `? / ${den}`)}`,
        options: U.uniqueNumericOptions(ans, 4, () => {
          const d = U.pick([2, 3, 4, 5]);
          const n = U.randInt(1, d - 1);
          return `${n}/${d}`;
        }),
        answerText: ans,
        hint: `Count the purple pieces (${num}) out of all equal pieces (${den}).`,
        explanation: `${num} out of ${den} equal parts are shaded, so the fraction is ${ans}.`,
      });
    }
    if (grade === 2) {
      if (Math.random() < 0.35) {
        const den = U.pick([3, 4, 5, 6, 8]);
        const a = U.randInt(1, den - 2);
        const b = U.randInt(1, den - a);
        const ans = `${a + b}/${den}`;
        return makeQ({
          topic: "fractions",
          grade,
          prompt: `${a}/${den} + ${b}/${den} = ?`,
          subPrompt: "Same denominator: add the top numbers!",
          simplePrompt: "",
          simpleSubPrompt: "",
          visualSvg: `${V.fractionBar(a, den, "#7c3aed", `${a}/${den}`)}${V.fractionBar(b, den, "#06b6d4", `${b}/${den}`)}`,
          simpleVisualSvg: `${V.picPizza(a, den, 114)}<span class="pic-op">+</span>${V.picPizza(b, den, 114)}<span class="pic-op">= ?</span>`,
          options: U.uniqueNumericOptions(ans, 4, () => {
            const n = U.randInt(1, den + 1);
            const d = U.pick([den, den * 2]);
            return `${n}/${d}`;
          }),
          answerText: ans,
          hint: `Keep the bottom number ${den}, and add ${a} + ${b}.`,
          explanation: `${a}/${den} + ${b}/${den} = (${a}+${b})/${den} = ${ans}.`,
        });
      }
      const den = U.pick([3, 4, 5, 6, 8]);
      const num = U.randInt(1, den - 1);
      const ans = `${num}/${den}`;
      return makeQ({
        topic: "fractions",
        grade,
        prompt: "Which fraction matches the shaded shape?",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: Math.random() < 0.5 ? V.fractionPie(num, den, "#7c3aed", 150) : V.fractionBar(num, den, "#7c3aed"),
        simpleVisualSvg: `${V.picPizza(num, den, 148)}${V.picChocolateBar(num, den, "#d97706", `? / ${den}`)}`,
        options: U.uniqueNumericOptions(ans, 4, () => {
          const d = U.pick([3, 4, 5, 6, 8]);
          const n = U.randInt(1, d - 1);
          return `${n}/${d}`;
        }),
        answerText: ans,
        hint: `Count total slices (${den}) for the bottom number.`,
        explanation: `${num} shaded slices out of ${den} total equals ${ans}.`,
      });
    }
    if (grade === 3) {
      if (Math.random() < 0.55) {
        // Compare two fractions visually
        const d1 = U.pick([2, 3, 4, 5, 6, 8]);
        const d2 = U.pick([2, 3, 4, 5, 6, 8]);
        const n1 = U.randInt(1, d1 - 1);
        const n2 = U.randInt(1, d2 - 1);
        const v1 = n1 / d1;
        const v2 = n2 / d2;
        const ans = Math.abs(v1 - v2) < 1e-9 ? "=" : v1 > v2 ? ">" : "<";
        return makeQ({
          topic: "fractions",
          grade,
          prompt: `Compare: ${n1}/${d1}  ___  ${n2}/${d2}`,
          subPrompt: "Choose the correct symbol!",
          simplePrompt: "",
          simpleSubPrompt: "",
          visualSvg: `${V.fractionPie(n1, d1, "#7c3aed", 124, `${n1}/${d1}`)}${V.fractionPie(n2, d2, "#06b6d4", 124, `${n2}/${d2}`)}`,
          simpleVisualSvg: `<div class="pic-stack">${V.picPizza(n1, d1, 108)}<div class="pic-row-eq">${V.picChocolateBar(n1, d1, "#7c3aed", `${n1}/${d1}`)}<span class="pic-op">?</span>${V.picChocolateBar(n2, d2, "#06b6d4", `${n2}/${d2}`)}</div></div>`,
          options: ["<", "=", ">", "Cannot tell"],
          answerText: ans,
          hint: "Compare the shaded area of both circles!",
          explanation: `${n1}/${d1} ≈ ${(v1 * 100).toFixed(0)}% and ${n2}/${d2} ≈ ${(v2 * 100).toFixed(0)}%, so ${n1}/${d1} ${ans} ${n2}/${d2}.`,
        });
      }
      // Add/sub like denominator
      const den = U.pick([4, 5, 6, 8, 10]);
      const isAdd = Math.random() < 0.5;
      const a = isAdd ? U.randInt(1, den - 2) : U.randInt(2, den - 1);
      const b = isAdd ? U.randInt(1, den - a) : U.randInt(1, a - 1);
      const resN = isAdd ? a + b : a - b;
      const ans = `${resN}/${den}`;
      return makeQ({
        topic: "fractions",
        grade,
        prompt: `${a}/${den} ${isAdd ? "+" : "−"} ${b}/${den} = ?`,
        subPrompt: `Keep denominator as ${den}.`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: `${V.picPizza(a, den, 114)}<span class="pic-op">${isAdd ? "+" : "−"}</span>${V.picPizza(b, den, 114)}<span class="pic-op">= ?</span>`,
        options: U.uniqueNumericOptions(ans, 4, () => `${U.randInt(1, den)}/${U.pick([den, den + 2])}`),
        answerText: ans,
        hint: `Compute ${a} ${isAdd ? "+" : "−"} ${b} for the numerator.`,
        explanation: `${a}/${den} ${isAdd ? "+" : "−"} ${b}/${den} = ${resN}/${den}.`,
      });
    }
    if (grade === 4) {
      const roll = Math.random();
      if (roll < 0.5) {
        // Equivalent fraction
        const [bn, bd] = U.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]);
        const mult = U.randInt(2, 5);
        const ans = bn * mult;
        const targetDen = bd * mult;
        return makeQ({
          topic: "fractions",
          grade,
          prompt: `Equivalent fraction: ${bn}/${bd} = ?/${targetDen}`,
          simplePrompt: "",
          simpleSubPrompt: "",
          visualSvg: `${V.fractionBar(bn, bd, "#7c3aed", `${bn}/${bd}`)}${V.fractionBar(0, targetDen, "#06b6d4", `?/${targetDen}`)}`,
          simpleVisualSvg: `${V.picPizza(bn, bd, 128)}<span class="pic-op">=</span>${V.picPizza(bn, bd, 128, mult)}`,
          options: nearbyIntOptions(ans, 3, false).map(String),
          answerText: ans,
          hint: `${bd} × ${mult} = ${targetDen}, so multiply the top by ${mult} too!`,
          explanation: `Multiply top and bottom by ${mult}: (${bn}×${mult})/(${bd}×${mult}) = ${ans}/${targetDen}.`,
        });
      }
      // Fraction of a whole number
      const den = U.pick([2, 3, 4, 5, 6, 8]);
      const num = U.randInt(1, den - 1);
      const mult = U.randInt(2, 9);
      const whole = den * mult;
      const ans = num * mult;
      return makeQ({
        topic: "fractions",
        grade,
        prompt: `What is ${num}/${den} of ${whole}?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picFracOfWhole(num, den, whole),
        options: nearbyIntOptions(ans, 5, false),
        answerText: ans,
        hint: `First find 1/${den} of ${whole} (${whole} ÷ ${den} = ${mult}), then multiply by ${num}.`,
        explanation: `${whole} ÷ ${den} = ${mult}, and ${mult} × ${num} = ${ans}.`,
      });
    }
    // Grade 5: unlike denominators add/sub OR multiply fractions
    if (Math.random() < 0.6) {
      const pairs = [
        [1, 2, 1, 3], [1, 2, 1, 4], [2, 3, 1, 4], [1, 3, 1, 6],
        [3, 4, 1, 8], [1, 2, 1, 5], [3, 5, 1, 2], [5, 6, 1, 3],
      ];
      const [n1, d1, n2, d2] = U.pick(pairs);
      const isAdd = Math.random() < 0.6 || n1 / d1 <= n2 / d2;
      const cd = U.lcm(d1, d2);
      const a1 = n1 * (cd / d1);
      const a2 = n2 * (cd / d2);
      const resN = isAdd ? a1 + a2 : a1 - a2;
      const ans = U.fracText(resN, cd);
      return makeQ({
        topic: "fractions",
        grade,
        prompt: `${n1}/${d1} ${isAdd ? "+" : "−"} ${n2}/${d2} = ?`,
        subPrompt: "Give your answer in simplest form.",
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: `<div class="pic-stack">${V.picChocolateBar(a1, cd, "#7c3aed", `${a1}/${cd}`)}<span class="pic-op">${isAdd ? "+" : "−"}</span>${V.picChocolateBar(a2, cd, "#06b6d4", `${a2}/${cd}`)}</div>`,
        options: U.uniqueNumericOptions(ans, 4, () => {
          const [sn, sd] = U.simplify(Math.max(1, resN + U.pick([-2, -1, 1, 2])), cd);
          return sd === 1 ? String(sn) : `${sn}/${sd}`;
        }),
        answerText: ans,
        hint: `Common denominator is ${cd}: rewrite as ${a1}/${cd} ${isAdd ? "+" : "−"} ${a2}/${cd}.`,
        explanation: `${a1}/${cd} ${isAdd ? "+" : "−"} ${a2}/${cd} = ${resN}/${cd}${ans !== `${resN}/${cd}` ? ` = ${ans}` : ""}.`,
      });
    }
    // Multiply two simple fractions
    const n1 = U.randInt(1, 3);
    const d1 = U.randInt(n1 + 1, 5);
    const n2 = U.randInt(1, 3);
    const d2 = U.randInt(n2 + 1, 6);
    const ans = U.fracText(n1 * n2, d1 * d2);
    return makeQ({
      topic: "fractions",
      grade,
      prompt: `${n1}/${d1} × ${n2}/${d2} = ?`,
      subPrompt: "Multiply tops, multiply bottoms, then simplify.",
      simplePrompt: "",
      simpleSubPrompt: "",
      simpleVisualSvg: V.picFracMulGrid(n1, d1, n2, d2),
      options: U.uniqueNumericOptions(ans, 4, () => {
        const rn = Math.max(1, n1 * n2 + U.pick([-1, 1, 2]));
        const rd = d1 * d2 + U.pick([0, -2, 2]);
        return rd > 0 ? U.fracText(rn, rd) : null;
      }),
      answerText: ans,
      hint: `Top: ${n1} × ${n2} = ${n1 * n2}. Bottom: ${d1} × ${d2} = ${d1 * d2}.`,
      explanation: `(${n1}×${n2})/(${d1}×${d2}) = ${n1 * n2}/${d1 * d2}${ans !== `${n1 * n2}/${d1 * d2}` ? ` = ${ans}` : ""}.`,
    });
  }

  // ---- PROBABILITY ----
  function genProbability(grade) {
    const colors = [
      { name: "Red", hex: "#ef4444" },
      { name: "Blue", hex: "#3b82f6" },
      { name: "Green", hex: "#10b981" },
      { name: "Gold", hex: "#f59e0b" },
    ];

    if (grade === 1) {
      const scenario = U.pick(["certain", "impossible", "possible"]);
      const target = colors[0];
      const other = colors[1];
      let items;
      let ans;
      let exp;
      if (scenario === "certain") {
        items = [{ ...target, count: 5 }];
        ans = "Certain";
        exp = "Every marble in the bag is Red, so picking Red is Certain!";
      } else if (scenario === "impossible") {
        items = [{ ...other, count: 5 }];
        ans = "Impossible";
        exp = "There are NO Red marbles in the bag, so picking Red is Impossible!";
      } else {
        items = [{ ...target, count: 2 }, { ...other, count: 3 }];
        ans = "Possible";
        exp = "There are both Red and Blue marbles, so picking Red is Possible.";
      }
      return makeQ({
        topic: "probability",
        grade,
        prompt: `How likely is picking a ${target.name} marble?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.marbleBag(items),
        simpleVisualSvg: `${V.marbleBag(items)}${V.picLikelihoodMeter(scenario === "certain" ? 5 : scenario === "possible" ? 2 : 0, scenario === "certain" ? "●●●●●" : scenario === "possible" ? "●●○○○" : "○○○○○")}`,
        options: ["Certain", "Possible", "Impossible", "Equally likely"],
        answerText: ans,
        hint: "Look inside the bag! Are ALL marbles Red, SOME Red, or NONE Red?",
        explanation: exp,
      });
    }

    if (grade === 2) {
      const cA = colors[0];
      const cB = colors[1];
      const mode = U.pick(["more", "less", "equal", "impossible"]);
      let items;
      let ans;
      let exp;
      if (mode === "more") {
        items = [{ ...cA, count: 5 }, { ...cB, count: 2 }];
        ans = "More likely";
        exp = "There are 5 Red marbles and only 2 Blue marbles, so Red is more likely!";
      } else if (mode === "less") {
        items = [{ ...cA, count: 1 }, { ...cB, count: 5 }];
        ans = "Less likely";
        exp = "There is only 1 Red marble vs 5 Blue marbles, so Red is less likely!";
      } else if (mode === "equal") {
        items = [{ ...cA, count: 3 }, { ...cB, count: 3 }];
        ans = "Equally likely";
        exp = "There are 3 Red and 3 Blue marbles, so both have the same chance!";
      } else {
        items = [{ ...cB, count: 6 }];
        ans = "Impossible";
        exp = "There are 0 Red marbles in the bag, so picking Red is impossible!";
      }
      const rCnt = items.find((i) => i.name === "Red")?.count || 0;
      const bCnt = items.find((i) => i.name === "Blue")?.count || 0;
      return makeQ({
        topic: "probability",
        grade,
        prompt: `What is the chance of picking a ${cA.name} marble?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.marbleBag(items),
        simpleVisualSvg: `${V.marbleBag(items)}${V.picMarbleTowers(rCnt, bCnt)}`,
        options: ["More likely", "Less likely", "Equally likely", "Impossible"],
        answerText: ans,
        hint: `Compare the count of ${cA.name} marbles to ${cB.name} marbles.`,
        explanation: exp,
      });
    }

    if (grade === 3) {
      if (Math.random() < 0.5) {
        // Spinner wheel
        const n = U.pick([4, 6, 8]);
        const targetCount = U.randInt(1, n - 1);
        const slices = [];
        for (let i = 0; i < n; i++) {
          slices.push(i < targetCount ? { label: "★", hex: "#0d9488" } : { label: "", hex: "#94a3b8" });
        }
        const ans = U.fracText(targetCount, n);
        const wheelSvg = V.spinnerWheel(U.shuffle(slices));
        return makeQ({
          topic: "probability",
          grade,
          prompt: "What is the probability of landing on ★?",
          subPrompt: "Write in simplest form.",
          simplePrompt: "",
          simpleSubPrompt: "",
          visualSvg: wheelSvg,
          simpleVisualSvg: `${wheelSvg}${V.picMarbleFraction("#0d9488", targetCount, [{ name: "★", hex: "#0d9488", count: targetCount }, { name: "", hex: "#94a3b8", count: n - targetCount }])}`,
          options: U.uniqueNumericOptions(ans, 4, () => {
            const k = U.randInt(1, n);
            return U.fracText(k, n + U.pick([0, 2]));
          }),
          answerText: ans,
          hint: `Count the ★ slices (${targetCount}) over total equal slices (${n}).`,
          explanation: `There are ${targetCount} ★ slices out of ${n} total slices: ${targetCount}/${n}${ans !== `${targetCount}/${n}` ? ` = ${ans}` : ""}.`,
        });
      }
      // Marble bag fraction
      const r = U.randInt(1, 4);
      const b = U.randInt(1, 4);
      const g = U.randInt(1, 3);
      const total = r + b + g;
      const ans = U.fracText(r, total);
      const bagItems = [
        { ...colors[0], count: r },
        { ...colors[1], count: b },
        { ...colors[2], count: g },
      ];
      const bagSvg = V.marbleBag(bagItems);
      return makeQ({
        topic: "probability",
        grade,
        prompt: "Probability of picking a Red marble?",
        subPrompt: "Simplify if possible.",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: bagSvg,
        simpleVisualSvg: `${bagSvg}${V.picMarbleFraction("#ef4444", r, bagItems)}`,
        options: U.uniqueNumericOptions(ans, 4, () => U.fracText(U.randInt(1, total - 1), total)),
        answerText: ans,
        hint: `Red marbles = ${r}. Total marbles = ${r} + ${b} + ${g} = ${total}.`,
        explanation: `P(Red) = ${r}/${total}${ans !== `${r}/${total}` ? ` = ${ans}` : ""}.`,
      });
    }

    if (grade === 4) {
      if (Math.random() < 0.5) {
        const scenarios = [
          { q: "Rolling an even number on a standard 6-sided die?", faces: [2, 4, 6], fav: 3, tot: 6, hint: "Even numbers are 2, 4, and 6." },
          { q: "Rolling a number greater than 4 on a 6-sided die?", faces: [5, 6], fav: 2, tot: 6, hint: "Numbers greater than 4 are 5 and 6." },
          { q: "Rolling a 5 on a standard 6-sided die?", faces: [5], fav: 1, tot: 6, hint: "Only one side shows 5." },
          { q: "Rolling a number less than 5 on a 6-sided die?", faces: [1, 2, 3, 4], fav: 4, tot: 6, hint: "Numbers less than 5 are 1, 2, 3, and 4." },
        ];
        const s = U.pick(scenarios);
        const ans = U.fracText(s.fav, s.tot);
        return makeQ({
          topic: "probability",
          grade,
          prompt: s.q,
          subPrompt: "Give your answer in simplest form.",
          simplePrompt: "",
          simpleSubPrompt: "",
          simpleVisualSvg: V.picDieFaces(s.faces),
          options: U.uniqueNumericOptions(ans, 4, () => U.fracText(U.randInt(1, 5), 6)),
          answerText: ans,
          hint: s.hint,
          explanation: `There are ${s.fav} favorable outcomes out of ${s.tot}: ${s.fav}/${s.tot} = ${ans}.`,
        });
      }
      const r = U.randInt(2, 5);
      const b = U.randInt(2, 5);
      const g = U.randInt(1, 4);
      const total = r + b + g;
      const ans = U.fracText(b + g, total);
      const bagItems = [
        { ...colors[0], count: r },
        { ...colors[1], count: b },
        { ...colors[2], count: g },
      ];
      const bagSvg = V.marbleBag(bagItems);
      const notRedHex = [...Array(b).fill("#3b82f6"), ...Array(g).fill("#10b981")];
      return makeQ({
        topic: "probability",
        grade,
        prompt: "Probability of picking a marble that is NOT Red?",
        subPrompt: "Give your answer in simplest form.",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: bagSvg,
        simpleVisualSvg: `${bagSvg}${V.picMarbleFraction(notRedHex, b + g, bagItems)}`,
        options: U.uniqueNumericOptions(ans, 4, () => U.fracText(U.randInt(1, total - 1), total)),
        answerText: ans,
        hint: `Count Blue + Green (${b} + ${g} = ${b + g}) out of ${total} total.`,
        explanation: `Not Red = ${b + g}/${total}${ans !== `${b + g}/${total}` ? ` = ${ans}` : ""}.`,
      });
    }

    // Grade 5: combined independent events & complement
    const scenarios = [
      {
        q: "You flip 2 fair coins. What is P(both Heads)?",
        svg: V.picCoinGrid([0]),
        ans: "1/4",
        opts: ["1/4", "1/2", "1/3", "3/4"],
        hint: "List all outcomes: HH, HT, TH, TT.",
        exp: "Only 1 out of 4 equally likely outcomes is HH: P = 1/2 × 1/2 = 1/4.",
      },
      {
        q: "You flip 2 fair coins. What is P(exactly 1 Head)?",
        svg: V.picCoinGrid([1, 2]),
        ans: "1/2",
        opts: ["1/2", "1/4", "3/4", "2/3"],
        hint: "Check HH, HT, TH, TT — how many have exactly one H?",
        exp: "HT and TH both work: 2 out of 4 = 1/2.",
      },
      {
        q: "You flip a coin and roll a die. What is P(Heads AND a 6)?",
        svg: `<div class="pic-row-eq">${V.picCoinGrid([0])}<span class="pic-op">×</span>${V.picDieFaces([6])}</div>`,
        ans: "1/12",
        opts: ["1/12", "1/6", "1/8", "1/3"],
        hint: "Multiply the two probabilities: 1/2 × 1/6.",
        exp: "Independent events multiply: 1/2 × 1/6 = 1/12.",
      },
      {
        q: "The chance of rain tomorrow is 3/10. What is the chance it does NOT rain?",
        svg: V.picRainSunBar(3, 10),
        ans: "7/10",
        opts: ["7/10", "3/10", "6/10", "1/10"],
        hint: "Total probability always adds up to 1 (10/10).",
        exp: "1 − 3/10 = 10/10 − 3/10 = 7/10.",
      },
      {
        q: "You spin a 4-color equal spinner and flip a coin. P(Red AND Tails)?",
        svg: V.picFracMulGrid(1, 4, 1, 2),
        ans: "1/8",
        opts: ["1/8", "1/4", "1/6", "3/8"],
        hint: "P(Red) = 1/4 and P(Tails) = 1/2. Multiply them!",
        exp: "1/4 × 1/2 = 1/8.",
      },
    ];
    const s = U.pick(scenarios);
    return makeQ({
      topic: "probability",
      grade,
      prompt: s.q,
      subPrompt: "Write in simplest form.",
      simplePrompt: "",
      simpleSubPrompt: "",
      simpleVisualSvg: s.svg,
      options: U.shuffle(s.opts),
      answerText: s.ans,
      hint: s.hint,
      explanation: s.exp,
    });
  }

  // ---- RATIO & PROPORTION ----
  function genRatio(grade) {
    if (grade === 1) {
      const a = U.randInt(1, 5);
      const b = U.randInt(1, 5);
      const ans = `${a} to ${b}`;
      return makeQ({
        topic: "ratio",
        grade,
        prompt: "Compare Red tiles to Blue tiles!",
        subPrompt: "Read Red first, then Blue.",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.ratioTiles(a, b, "#ef4444", "#3b82f6", "Red", "Blue"),
        simpleVisualSvg: `${V.ratioTiles(a, b, "#ef4444", "#3b82f6", "🟥", "🟦")}`,
        options: U.uniqueNumericOptions(ans, 4, () => `${U.randInt(1, 6)} to ${U.randInt(1, 6)}`),
        answerText: ans,
        hint: `Count the red squares (${a}) first, then the blue squares (${b}).`,
        explanation: `There are ${a} Red tiles and ${b} Blue tiles, so the ratio is ${ans}.`,
      });
    }
    if (grade === 2) {
      const a = U.randInt(2, 6);
      const b = U.randInt(2, 6);
      const ans = `${a} : ${b}`;
      return makeQ({
        topic: "ratio",
        grade,
        prompt: "What is the ratio of Pink to Teal?",
        subPrompt: "Write as Pink : Teal",
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.ratioTiles(a, b, "#ec4899", "#14b8a6", "Pink", "Teal"),
        simpleVisualSvg: `${V.ratioTiles(a, b, "#ec4899", "#14b8a6", "🩷", "🩵")}`,
        options: U.uniqueNumericOptions(ans, 4, () => `${U.randInt(1, 7)} : ${U.randInt(1, 7)}`),
        answerText: ans,
        hint: "Order matters! Put Pink before the colon (:) and Teal after.",
        explanation: `Pink = ${a}, Teal = ${b}, so Pink : Teal is ${ans}.`,
      });
    }
    if (grade === 3) {
      const a = U.randInt(1, 3);
      const b = U.randInt(2, 4);
      const mult = U.randInt(2, 4);
      const ans = b * mult;
      return makeQ({
        topic: "ratio",
        grade,
        prompt: `A smoothie uses ${a} banana${a === 1 ? "" : "s"} for every ${b} berries. For ${a * mult} bananas, how many berries?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        visualSvg: V.ratioBars(a, b, "#f59e0b", "#ec4899", "Bananas", "Berries"),
        simpleVisualSvg: V.picSmoothieScale(a, b, mult),
        options: nearbyIntOptions(ans, 4, false),
        answerText: ans,
        hint: `Bananas were multiplied by ${mult} (${a} × ${mult} = ${a * mult}). Multiply berries by ${mult} too!`,
        explanation: `Multiply both parts by ${mult}: ${b} × ${mult} = ${ans} berries.`,
      });
    }
    if (grade === 4) {
      if (Math.random() < 0.5) {
        // Simplify ratio
        const ba = U.randInt(1, 5);
        const bb = U.randInt(1, 5);
        const [sa, sb] = U.simplify(ba, bb);
        const k = U.randInt(2, 5);
        const a = sa * k;
        const b = sb * k;
        const ans = `${sa} : ${sb}`;
        return makeQ({
          topic: "ratio",
          grade,
          prompt: `Simplify the ratio ${a} : ${b}`,
          simplePrompt: "",
          simpleSubPrompt: "",
          visualSvg: V.ratioBars(a, b, "#db2777", "#6366f1", "First", "Second"),
          simpleVisualSvg: V.picRatioArrow(a, b, `÷${k}`, "?", "?"),
          options: U.uniqueNumericOptions(ans, 4, () => {
            const xa = Math.max(1, sa + U.pick([-1, 0, 1, 2]));
            const xb = Math.max(1, sb + U.pick([-1, 0, 1, 2]));
            return `${xa} : ${xb}`;
          }),
          answerText: ans,
          hint: `Divide both ${a} and ${b} by their greatest common factor (${k}).`,
          explanation: `${a} ÷ ${k} = ${sa} and ${b} ÷ ${k} = ${sb}, so simplest form is ${ans}.`,
        });
      }
      // Missing value in equivalent ratio
      const sa = U.randInt(1, 5);
      const sb = U.randInt(2, 6);
      const k = U.randInt(2, 5);
      const ans = sb * k;
      return makeQ({
        topic: "ratio",
        grade,
        prompt: `Solve the proportion: ${sa} : ${sb} = ${sa * k} : ?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picRatioArrow(sa, sb, `×${k}`, sa * k, "?"),
        options: nearbyIntOptions(ans, 5, false),
        answerText: ans,
        hint: `${sa} × ${k} = ${sa * k}. Do the same to ${sb}!`,
        explanation: `Multiply both sides by ${k}: ${sa * k} : ${ans}.`,
      });
    }
    // Grade 5: unit rate OR sharing in a ratio
    if (Math.random() < 0.5) {
      const unitCost = U.randInt(2, 9);
      const qty1 = U.randInt(2, 5);
      const qty2 = U.randInt(qty1 + 2, 10);
      const cost1 = unitCost * qty1;
      const ans = unitCost * qty2;
      return makeQ({
        topic: "ratio",
        grade,
        prompt: `${qty1} notebooks cost $${cost1}. At the same rate, how much do ${qty2} notebooks cost?`,
        simplePrompt: "",
        simpleSubPrompt: "",
        simpleVisualSvg: V.picNotebookCoins(qty1, cost1, unitCost, qty2),
        options: nearbyIntOptions(ans, 8, false).map((v) => `$${v}`),
        answerText: `$${ans}`,
        hint: `Find the price of 1 notebook first: $${cost1} ÷ ${qty1} = $${unitCost}.`,
        explanation: `Unit rate = $${unitCost} per notebook. For ${qty2} notebooks: ${qty2} × $${unitCost} = $${ans}.`,
      });
    }
    const r1 = U.randInt(1, 4);
    const r2 = U.randInt(2, 5);
    const [s1, s2] = U.simplify(r1, r2);
    const parts = s1 + s2;
    const each = U.randInt(3, 8);
    const total = parts * each;
    const ans = s1 * each;
    return makeQ({
      topic: "ratio",
      grade,
      prompt: `Share ${total} stickers in the ratio ${s1} : ${s2}. How many are in the FIRST share?`,
      simplePrompt: "",
      simpleSubPrompt: "",
      visualSvg: V.ratioBars(s1, s2, "#db2777", "#0ea5e9", "Share 1", "Share 2"),
      simpleVisualSvg: V.picRatioShare(s1, s2, total),
      options: nearbyIntOptions(ans, 6, false),
      answerText: ans,
      hint: `Total equal parts = ${s1} + ${s2} = ${parts}. One part = ${total} ÷ ${parts} = ${each}.`,
      explanation: `Each part is ${each} stickers. The first share (${s1} parts) is ${s1} × ${each} = ${ans}.`,
    });
  }

  const GENERATORS = {
    addition: genAddition,
    subtraction: genSubtraction,
    multiplication: genMultiplication,
    division: genDivision,
    fractions: genFractions,
    probability: genProbability,
    ratio: genRatio,
  };

  function getDifficultyForIndex(idx) {
    if (idx < 10) return "easy";
    if (idx < 20) return "medium";
    return "hard";
  }

  // Genuine Grade 1 Easy warm-up questions (smaller numbers 1..5)
  function genG1Easy(topicId) {
    if (topicId === "addition") {
      const a = U.randInt(1, 5);
      const b = U.randInt(1, 5);
      const ans = a + b;
      return makeQ({
        topic: "addition", grade: 1,
        prompt: `${a} + ${b} = ?`,
        subPrompt: "Count both groups together.",
        simplePrompt: "", simpleSubPrompt: "",
        visualSvg: V.dotGroups(a, b),
        simpleVisualSvg: V.picApples(a, b),
        options: nearbyIntOptions(ans, 3, false),
        answerText: ans,
        hint: `Start at ${a} and count up ${b}.`,
        explanation: `${a} + ${b} = ${ans}.`,
      });
    }
    if (topicId === "subtraction") {
      const a = U.randInt(3, 8);
      const b = U.randInt(1, a - 1);
      const ans = a - b;
      return makeQ({
        topic: "subtraction", grade: 1,
        prompt: `${a} − ${b} = ?`,
        subPrompt: "Cross out or count backward!",
        simplePrompt: "", simpleSubPrompt: "",
        visualSvg: V.crossOutDots(a, b),
        simpleVisualSvg: V.picBalloonsSub(a, b),
        options: nearbyIntOptions(ans, 3, false),
        answerText: ans,
        hint: `Start at ${a} and count back ${b}.`,
        explanation: `${a} − ${b} = ${ans}.`,
      });
    }
    if (topicId === "multiplication") {
      const rows = U.pick([1, 2]);
      const cols = U.randInt(1, 4);
      const ans = rows * cols;
      return makeQ({
        topic: "multiplication", grade: 1,
        prompt: `${rows} × ${cols} = ?`,
        subPrompt: `${rows} equal group${rows === 1 ? "" : "s"} of ${cols}`,
        simplePrompt: "", simpleSubPrompt: "",
        visualSvg: V.arrayGrid(rows, cols, "#f59e0b"),
        simpleVisualSvg: V.picCookieTrays(rows, cols),
        options: nearbyIntOptions(ans, 3, false),
        answerText: ans,
        hint: `Count all the dots in ${rows} row${rows === 1 ? "" : "s"}.`,
        explanation: `${rows} × ${cols} = ${ans}.`,
      });
    }
    if (topicId === "division") {
      const per = U.randInt(1, 3);
      const total = per * 2;
      return makeQ({
        topic: "division", grade: 1,
        prompt: `${total} ÷ 2 = ?`,
        subPrompt: `Share ${total} equally into 2 groups.`,
        simplePrompt: "", simpleSubPrompt: "",
        visualSvg: V.shareGroups(total, 2),
        simpleVisualSvg: V.picSharePlates(total, 2, 0),
        options: nearbyIntOptions(per, 3, false),
        answerText: per,
        hint: "Count how many are inside 1 box!",
        explanation: `${total} ÷ 2 = ${per}.`,
      });
    }
    return GENERATORS[topicId](1);
  }

  // Genuine Grade 5 Hard stretch questions
  function genG5Hard(topicId) {
    if (topicId === "addition") {
      const a100 = U.randInt(125, 985);
      const b100 = U.randInt(115, 895);
      const aStr = (a100 / 100).toFixed(2);
      const bStr = (b100 / 100).toFixed(2);
      const ansStr = ((a100 + b100) / 100).toFixed(2);
      return makeQ({
        topic: "addition", grade: 5,
        prompt: `${aStr} + ${bStr} = ?`,
        subPrompt: "Line up both decimal places!",
        simplePrompt: "", simpleSubPrompt: "",
        simpleVisualSvg: V.picDecimalBars(Math.round(a100 / 10), Math.round(b100 / 10), "+"),
        options: U.uniqueNumericOptions(ansStr, 4, () => ((a100 + b100 + U.pick([-100, -10, -1, 1, 10, 100])) / 100).toFixed(2)),
        answerText: ansStr,
        hint: `Add hundredths first (${a100 % 10} + ${b100 % 10}), then tenths, then ones.`,
        explanation: `${aStr} + ${bStr} = ${ansStr}.`,
      });
    }
    if (topicId === "subtraction") {
      const a100 = U.randInt(520, 1490);
      const b100 = U.randInt(135, a100 - 45);
      const aStr = (a100 / 100).toFixed(2);
      const bStr = (b100 / 100).toFixed(2);
      const ansStr = ((a100 - b100) / 100).toFixed(2);
      return makeQ({
        topic: "subtraction", grade: 5,
        prompt: `${aStr} − ${bStr} = ?`,
        subPrompt: "Line up the hundredths place!",
        simplePrompt: "", simpleSubPrompt: "",
        simpleVisualSvg: V.picDecimalBars(Math.round(a100 / 10), Math.round(b100 / 10), "−"),
        options: U.uniqueNumericOptions(ansStr, 4, () => {
          const v = a100 - b100 + U.pick([-100, -10, -1, 1, 10, 100]);
          return v > 0 ? (v / 100).toFixed(2) : null;
        }),
        answerText: ansStr,
        hint: `Think of ${a100} hundredths − ${b100} hundredths.`,
        explanation: `${aStr} − ${bStr} = ${ansStr}.`,
      });
    }
    if (topicId === "multiplication") {
      const a = U.randInt(24, 89);
      const b = U.randInt(14, 49);
      const ans = a * b;
      return makeQ({
        topic: "multiplication", grade: 5,
        prompt: `${a} × ${b} = ?`,
        subPrompt: "Challenge: two big 2-digit numbers!",
        simplePrompt: "", simpleSubPrompt: "",
        simpleVisualSvg: V.picAreaModel(Math.floor(a / 10) * 10, a % 10, Math.floor(b / 10) * 10, b % 10),
        options: U.uniqueNumericOptions(ans, 4, () => ans + U.pick([-a, a, -b, b, -10, 10, 100, -100])),
        answerText: ans,
        hint: `Break into 4 products: tens×tens, tens×ones, ones×tens, ones×ones.`,
        explanation: `${a} × ${b} = ${ans}.`,
      });
    }
    if (topicId === "division") {
      const d = U.randInt(12, 32);
      const q = U.randInt(18, 48);
      const total = d * q;
      return makeQ({
        topic: "division", grade: 5,
        prompt: `${total} ÷ ${d} = ?`,
        subPrompt: "Challenge: multi-digit division!",
        simplePrompt: "", simpleSubPrompt: "",
        simpleVisualSvg: V.picSharePlates(total, d, 0),
        options: U.uniqueNumericOptions(q, 4, () => {
          const v = q + U.pick([-6, -3, -2, -1, 1, 2, 3, 6]);
          return v > 0 ? v : null;
        }),
        answerText: q,
        hint: `Estimate first: ${d} × 20 = ${d * 20}, ${d} × 30 = ${d * 30}.`,
        explanation: `${d} × ${q} = ${total}, so ${total} ÷ ${d} = ${q}.`,
      });
    }
    if (topicId === "fractions") {
      const pairs = [
        [2, 3, 3, 5], [3, 4, 2, 5], [5, 6, 3, 4], [4, 5, 1, 3], [5, 8, 2, 3], [7, 10, 1, 4],
      ];
      const [n1, d1, n2, d2] = U.pick(pairs);
      const isAdd = Math.random() < 0.55 || n1 / d1 <= n2 / d2;
      const cd = U.lcm(d1, d2);
      const a1 = n1 * (cd / d1);
      const a2 = n2 * (cd / d2);
      const resN = isAdd ? a1 + a2 : a1 - a2;
      const ans = U.fracText(resN, cd);
      return makeQ({
        topic: "fractions", grade: 5,
        prompt: `${n1}/${d1} ${isAdd ? "+" : "−"} ${n2}/${d2} = ?`,
        subPrompt: "Hard: unlike denominators — simplify!",
        simplePrompt: "", simpleSubPrompt: "",
        simpleVisualSvg: `<div class="pic-stack">${V.picChocolateBar(Math.min(a1, cd), cd, "#7c3aed", `${a1}/${cd}`)}<span class="pic-op">${isAdd ? "+" : "−"}</span>${V.picChocolateBar(Math.min(a2, cd), cd, "#06b6d4", `${a2}/${cd}`)}</div>`,
        options: U.uniqueNumericOptions(ans, 4, () => U.fracText(Math.max(1, resN + U.pick([-3, -2, -1, 1, 2, 3])), cd)),
        answerText: ans,
        hint: `Use common denominator ${cd}: ${a1}/${cd} ${isAdd ? "+" : "−"} ${a2}/${cd}.`,
        explanation: `${a1}/${cd} ${isAdd ? "+" : "−"} ${a2}/${cd} = ${resN}/${cd}${ans !== `${resN}/${cd}` ? ` = ${ans}` : ""}.`,
      });
    }
    return GENERATORS[topicId](5);
  }

  function generateScaledQuestion(topicId, grade, difficulty) {
    let q;
    if (difficulty === "easy") {
      q = grade === 1 ? genG1Easy(topicId) : GENERATORS[topicId](grade - 1);
    } else if (difficulty === "hard") {
      q = grade === 5 ? genG5Hard(topicId) : GENERATORS[topicId](grade + 1);
    } else {
      q = GENERATORS[topicId](grade);
    }
    return { ...q, difficulty, grade };
  }

  function generateQuestion(topicId, grade, difficulty) {
    const diff = difficulty || "medium";
    const keys = Object.keys(GENERATORS);
    const chosen = topicId === "mixed" ? U.pick(keys) : topicId;
    return generateScaledQuestion(GENERATORS[chosen] ? chosen : "addition", grade, diff);
  }

  // Assign varied Duolingo-style interactive modes without breaking answer integrity
  function decorateInteractive(q, slotIdx) {
    // 1. Fractions G1-G2 identify shaded -> Tap-to-Shade builder!
    const fracMatch = /^(\d+)\/(\d+)$/.exec(q.answerText);
    if (
      q.topic === "fractions" &&
      fracMatch &&
      Number(fracMatch[2]) >= 2 &&
      Number(fracMatch[2]) <= 10 &&
      Number(fracMatch[1]) >= 1 &&
      Number(fracMatch[1]) < Number(fracMatch[2]) &&
      slotIdx % 2 === 1
    ) {
      const n = Number(fracMatch[1]);
      const d = Number(fracMatch[2]);
      return {
        ...q,
        interactiveType: "shade",
        interactiveLabel: "Tap to shade",
        shadeTarget: { num: n, den: d },
        // If question was "What fraction is shaded?", re-target cleanly so shading isn't trivially copied
        prompt: /shaded|matches/i.test(q.prompt) ? `Shade ${n}/${d} of the bar!` : q.prompt,
        visualSvg: /shaded|matches/i.test(q.prompt) ? "" : q.visualSvg,
        simpleVisualSvg: /shaded|matches/i.test(q.prompt) ? "" : q.simpleVisualSvg,
        simplePrompt: /shaded|matches/i.test(q.prompt) ? `${n}/${d}` : q.simplePrompt,
      };
    }

    // 2. Small whole-number answers -> Tap-to-Build objects (apples/cookies/stars)!
    const intMatch = /^\d+$/.test(q.answerText) ? Number(q.answerText) : null;
    if (
      intMatch !== null &&
      intMatch >= 1 &&
      intMatch <= 18 &&
      ["addition", "subtraction", "multiplication", "division"].includes(q.topic) &&
      slotIdx % 3 === 1
    ) {
      const emojiMap = { addition: "🍎", subtraction: "🎈", multiplication: "🍪", division: "⭐" };
      return {
        ...q,
        interactiveType: "build",
        interactiveLabel: "Tap to build",
        buildEmoji: emojiMap[q.topic] || "⭐",
        buildMax: Math.max(20, intMatch + 4),
      };
    }

    // 3. Clean numeric/decimal answers (no remainders/$) -> Touch Numpad Type mode!
    if (
      /^\d+(\.\d+)?$/.test(q.answerText) &&
      (q.grade >= 2 || q.difficulty === "hard") &&
      slotIdx % 4 === 2
    ) {
      return {
        ...q,
        interactiveType: "type",
        interactiveLabel: "Type your answer",
      };
    }

    // 4. Blank-fill equations / proportions / comparisons -> Tap-the-Tile bank!
    if (
      (q.prompt.includes("= ?") || q.prompt.includes("___") || q.prompt.includes("? =") || q.prompt.includes("? /") || q.prompt.includes(": ?")) &&
      slotIdx % 3 === 2
    ) {
      return {
        ...q,
        interactiveType: "tiles",
        interactiveLabel: "Tap a tile",
      };
    }

    return {
      ...q,
      interactiveType: "choice",
      interactiveLabel: "Choose one",
    };
  }

  function generateRound(topicId, grade, length, options) {
    const isRefill = Boolean(options && options.isRefill);
    const safeLen = isRefill ? Math.max(3, Number(length) || 3) : Math.max(30, Number(length) || 30);
    const keys = Object.keys(GENERATORS);
    const seenPrompts = new Set();
    const out = [];

    const buildBlock = (startIdx, count, diff) => {
      const block = [];
      let attempts = 0;
      while (block.length < count && attempts < count * 18) {
        attempts++;
        const tId = topicId === "mixed" ? keys[(startIdx + block.length) % keys.length] : topicId;
        const q = generateScaledQuestion(tId, grade, diff);
        const sig = `${diff}|${q.topic}|${q.prompt}|${q.answerText}`;
        if (!seenPrompts.has(sig) || attempts > count * 10) {
          seenPrompts.add(sig);
          block.push(decorateInteractive(q, startIdx + block.length));
        }
      }
      return topicId === "mixed" ? U.shuffle(block) : block;
    };

    if (isRefill) {
      return buildBlock(0, safeLen, "easy");
    }

    // Strictly ordered: 10 Easy -> 10 Medium -> remaining (10+) Hard!
    out.push(...buildBlock(0, 10, "easy"));
    out.push(...buildBlock(10, 10, "medium"));
    out.push(...buildBlock(20, safeLen - 20, "hard"));
    return out;
  }

  window.MathApp.questions = {
    generateQuestion,
    generateRound,
  };
})();
