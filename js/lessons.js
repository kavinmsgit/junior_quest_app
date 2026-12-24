(function () {
  window.MathApp = window.MathApp || {};
  const V = window.MathApp.visuals;
  const U = window.MathApp.utils;

  function getLesson(topicId, grade) {
    switch (topicId) {
      case "addition":
        return {
          subtitle: "Putting groups together to find the total!",
          points:
            grade <= 2
              ? [
                  "Addition means joining two groups to count how many you have in all.",
                  "Start with the bigger number and count forward — it is faster!",
                  "Order does not matter: 3 + 5 gives the exact same answer as 5 + 3.",
                ]
              : grade <= 4
              ? [
                  "Always line up ones, tens, hundreds, and thousands before adding.",
                  "If a column adds up to 10 or more, regroup (carry) to the next column left.",
                  "Round both numbers first to estimate and check if your answer makes sense!",
                ]
              : [
                  "When adding decimals, line up the decimal points straight up and down.",
                  "Add trailing zeros if needed so both numbers have the same decimal places (e.g., 2.5 → 2.50).",
                  "Check your answer by subtracting one addend from the sum.",
                ],
          visual: grade <= 2 ? V.dotGroups(4, 3) : V.numberLine(28, 7, "+"),
          steps:
            grade <= 2
              ? [
                  "Problem: 4 + 3",
                  "Start with the bigger number: 4.",
                  "Count up 3 more hops: 5, 6, 7.",
                  "Answer: 4 + 3 = 7!",
                ]
              : grade <= 4
              ? [
                  "Problem: 248 + 135",
                  "Ones: 8 + 5 = 13 (write 3, carry 1 ten).",
                  "Tens: 4 + 3 + 1 carried = 8 tens.",
                  "Hundreds: 2 + 1 = 3 hundreds → Answer: 383!",
                ]
              : [
                  "Problem: 12.6 + 4.8",
                  "Tenths: 6 + 8 = 14 tenths (write 4, carry 1 whole).",
                  "Ones: 2 + 4 + 1 carried = 7 ones.",
                  "Tens: 1 → Answer: 17.4!",
                ],
          exampleVisual: grade <= 2 ? V.numberLine(4, 3, "+") : "",
          playgroundType: "addition",
        };

      case "subtraction":
        return {
          subtitle: "Taking away or finding the difference between two numbers!",
          points:
            grade <= 2
              ? [
                  "Subtraction tells us how many are left when we take some away.",
                  "You can also count backwards on a number line or cross out dots.",
                  "Check every subtraction with addition: if 9 − 4 = 5, then 5 + 4 = 9!",
                ]
              : grade <= 4
              ? [
                  "Always start subtracting from the ones column on the right.",
                  "If the top digit is smaller than the bottom digit, borrow 1 from the column to its left.",
                  "Use addition to double-check your difference every time.",
                ]
              : [
                  "Line up decimal points vertically before subtracting.",
                  "Put placeholder zeros after the decimal when needed (e.g., 8 − 2.4 becomes 8.0 − 2.4).",
                  "Estimate first by rounding to catch decimal placement mistakes.",
                ],
          visual: V.crossOutDots(9, 4),
          steps:
            grade <= 2
              ? [
                  "Problem: 9 − 4",
                  "Start with 9 dots.",
                  "Cross out 4 dots.",
                  "Count the dots left: 5 dots! (Check: 5 + 4 = 9)",
                ]
              : [
                  "Problem: 52 − 27",
                  "Ones: 2 is smaller than 7, so borrow 1 ten → 12 − 7 = 5.",
                  "Tens: 5 became 4, so 4 − 2 = 2.",
                  "Answer: 25! (Check: 25 + 27 = 52)",
                ],
          exampleVisual: V.numberLine(9, 4, "−"),
          playgroundType: "subtraction",
        };

      case "multiplication":
        return {
          subtitle: "Fast repeated addition with equal groups!",
          points: [
            "Multiplication counts equal groups quickly: 3 × 4 means 3 groups of 4 (4 + 4 + 4).",
            "Order does not matter (commutative property): 3 × 4 = 4 × 3.",
            "Any number × 0 is 0, and any number × 1 stays the same.",
            grade >= 4
              ? "For big numbers, break them apart (area model): 23 × 4 = (20 × 4) + (3 × 4) = 80 + 12 = 92."
              : "Skip counting (2, 4, 6, 8...) is a superpower for learning times tables!",
          ],
          visual: V.arrayGrid(3, 4, "#f59e0b"),
          steps:
            grade <= 3
              ? [
                  "Problem: 3 × 4",
                  "Draw 3 equal rows with 4 dots in each row.",
                  "Skip count by 4's: 4, 8, 12.",
                  "Answer: 3 × 4 = 12!",
                ]
              : [
                  "Problem: 24 × 6",
                  "Split 24 into tens and ones: 20 + 4.",
                  "Multiply each part: 20 × 6 = 120 and 4 × 6 = 24.",
                  "Add them together: 120 + 24 = 144!",
                ],
          exampleVisual: V.arrayGrid(3, 4, "#f59e0b"),
          playgroundType: "multiplication",
        };

      case "division":
        return {
          subtitle: "Sharing fairly into equal groups!",
          points: [
            "Division splits a total into equal groups: 12 ÷ 3 asks 'how many in each of 3 groups?'",
            "Division is the opposite of multiplication! If 3 × 4 = 12, then 12 ÷ 3 = 4.",
            grade >= 4
              ? "When a number does not split evenly, the left-over amount is called the remainder (R)."
              : "Think of dealing cards one by one so every player gets the same amount.",
          ],
          visual: V.shareGroups(12, 3),
          steps:
            grade <= 3
              ? [
                  "Problem: 12 ÷ 3",
                  "Make 3 equal boxes.",
                  "Share 12 dots evenly — one in each box until all are gone.",
                  "Count 1 box: 4 dots! (Check: 3 × 4 = 12)",
                ]
              : [
                  "Problem: 14 ÷ 4",
                  "Closest multiple of 4 under 14 is 4 × 3 = 12.",
                  "Subtract to find the left-over: 14 − 12 = 2.",
                  "Answer: 3 with Remainder 2 (3 R 2)!",
                ],
          exampleVisual: V.shareGroups(12, 3),
          playgroundType: "division",
        };

      case "fractions":
        return {
          subtitle: "Understanding equal parts of a whole!",
          points: [
            "A fraction has two parts: numerator (top = pieces counted) and denominator (bottom = total equal pieces).",
            "Equivalent fractions show the exact same amount: 1/2 = 2/4 = 3/6.",
            "To add or subtract fractions with the SAME bottom number, keep the bottom and only add/subtract the top.",
            grade >= 5
              ? "For UNLIKE denominators, find a common denominator first using the LCM."
              : "The bigger the denominator, the smaller each individual slice becomes!",
          ],
          visual: `${V.fractionPie(3, 4, "#7c3aed", 120, "3/4")}${V.fractionBar(3, 4, "#7c3aed", "3 out of 4")}`,
          steps:
            grade <= 3
              ? [
                  "Problem: 1/4 + 2/4",
                  "Both fractions have the same bottom number (4).",
                  "Add the top numbers: 1 + 2 = 3.",
                  "Keep the bottom number 4 → Answer: 3/4!",
                ]
              : [
                  "Problem: 1/2 + 1/3",
                  "Find the common denominator for 2 and 3 → 6.",
                  "Rewrite: 1/2 = 3/6 and 1/3 = 2/6.",
                  "Add tops: 3/6 + 2/6 = 5/6!",
                ],
          exampleVisual: `${V.fractionBar(1, 2, "#7c3aed", "1/2 = 3/6")}${V.fractionBar(1, 3, "#06b6d4", "1/3 = 2/6")}`,
          playgroundType: "fractions",
        };

      case "probability":
        return {
          subtitle: "Measuring how likely an event is to happen!",
          points: [
            "Probability runs from Impossible (0) to Certain (1).",
            "Events with equal chances (like Heads or Tails) are called equally likely (1/2).",
            "Formula: Probability = (Favorable outcomes) ÷ (Total possible outcomes).",
            "The probability of something NOT happening is 1 minus the chance it does happen.",
          ],
          visual: V.marbleBag([
            { name: "Red", hex: "#ef4444", count: 3 },
            { name: "Blue", hex: "#3b82f6", count: 2 },
            { name: "Green", hex: "#10b981", count: 1 },
          ]),
          steps: [
            "Question: What is the chance of picking Red?",
            "Count Red marbles (favorable) = 3.",
            "Count ALL marbles (total) = 3 + 2 + 1 = 6.",
            "Write the fraction and simplify: 3/6 = 1/2!",
          ],
          exampleVisual: V.spinnerWheel([
            { label: "R", hex: "#ef4444" },
            { label: "B", hex: "#3b82f6" },
            { label: "R", hex: "#ef4444" },
            { label: "G", hex: "#10b981" },
          ]),
          playgroundType: "probability",
        };

      case "ratio":
        return {
          subtitle: "Comparing two quantities side by side!",
          points: [
            "A ratio compares two numbers — order ALWAYS matters! (2 apples to 3 oranges is 2 : 3, not 3 : 2.)",
            "Simplify ratios just like fractions by dividing both numbers by the same factor (4 : 6 → 2 : 3).",
            "A proportion says two ratios are equal: 1 : 2 = 3 : 6.",
            grade >= 4
              ? "Unit rate finds how much for 1 item (e.g., $12 for 3 books = $4 per book)."
              : "To scale a recipe up, multiply BOTH numbers by the same amount!",
          ],
          visual: V.ratioTiles(2, 3, "#db2777", "#0ea5e9", "Apples", "Oranges"),
          steps: [
            "Problem: 2 : 3 = ? : 9",
            "Look at the second number: 3 × 3 = 9.",
            "Multiply the first number by the exact same factor (3): 2 × 3 = 6.",
            "So 2 : 3 = 6 : 9!",
          ],
          exampleVisual: V.ratioBars(6, 9, "#db2777", "#0ea5e9", "6", "9"),
          playgroundType: "ratio",
        };

      default:
        return {
          subtitle: "A quick cheat sheet across all 7 math skills!",
          points: [
            "Addition (+) & Subtraction (−): Line up place values (and decimal points in Grade 5).",
            "Multiplication (×) & Division (÷): Opposite operations! Use times tables to check division.",
            "Fractions (½): Top = part, bottom = whole. Same bottom to add or subtract.",
            "Probability (🎲): Favorable outcomes ÷ total possible outcomes.",
            "Ratio & Proportion (⚖): Multiply or divide both parts by the same number!",
          ],
          visual: `${V.fractionPie(1, 2, "#7c3aed", 110, "1/2")}${V.ratioTiles(1, 2, "#db2777", "#0ea5e9", "A", "B")}`,
          steps: [
            "Read the question carefully before tapping.",
            "Use the visual picture or press 💡 Show Hint when stuck.",
            "After each answer, read the short explanation to lock it in!",
          ],
          exampleVisual: "",
          playgroundType: "fractions",
        };
    }
  }

  function mountPlayground(container, type, grade) {
    const g = Number(grade) || 1;

    if (type === "addition" || type === "subtraction") {
      const isAdd = type === "addition";
      if (g === 5) {
        // Grade 5: live decimal bar explorer!
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">First: <input id="pgA" type="range" min="${isAdd ? 11 : 25}" max="45" value="${isAdd ? 24 : 36}"><span id="pgAVal">2.4</span></label>
            <label class="pg-control">${isAdd ? "Add" : "Take"}: <input id="pgB" type="range" min="11" max="35" value="15"><span id="pgBVal">1.5</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis"></div>`;
        const aEl = container.querySelector("#pgA");
        const bEl = container.querySelector("#pgB");
        const update = () => {
          const a = Number(aEl.value);
          let b = Number(bEl.value);
          if (!isAdd && b > a) { b = a; bEl.value = String(a); }
          container.querySelector("#pgAVal").textContent = (a / 10).toFixed(1);
          container.querySelector("#pgBVal").textContent = (b / 10).toFixed(1);
          const res = isAdd ? a + b : a - b;
          container.querySelector("#pgOut").textContent = `${(a / 10).toFixed(1)} ${isAdd ? "+" : "−"} ${(b / 10).toFixed(1)} = ${(res / 10).toFixed(1)}`;
          container.querySelector("#pgVis").innerHTML = V.picDecimalBars(a, b, isAdd ? "+" : "−");
        };
        aEl.addEventListener("input", update);
        bEl.addEventListener("input", update);
        update();
        return;
      }

      if (g >= 2) {
        // Grades 2-4: live Base-10 Dienes blocks!
        const minA = g === 2 ? 12 : g === 3 ? 120 : 1100;
        const maxA = g === 2 ? 65 : g === 3 ? 450 : 3400;
        const step = g === 4 ? 50 : g === 3 ? 10 : 1;
        const valA = g === 2 ? 34 : g === 3 ? 240 : 1450;
        const valB = g === 2 ? 18 : g === 3 ? 120 : 850;
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">First: <input id="pgA" type="range" min="${minA}" max="${maxA}" step="${step}" value="${valA}"><span id="pgAVal">${valA}</span></label>
            <label class="pg-control">${isAdd ? "Add" : "Take"}: <input id="pgB" type="range" min="${step === 1 ? 5 : step * 2}" max="${Math.round(maxA * 0.7)}" step="${step}" value="${valB}"><span id="pgBVal">${valB}</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis"></div>`;
        const aEl = container.querySelector("#pgA");
        const bEl = container.querySelector("#pgB");
        const update = () => {
          const a = Number(aEl.value);
          let b = Number(bEl.value);
          if (!isAdd && b > a) { b = a; bEl.value = String(a); }
          container.querySelector("#pgAVal").textContent = a;
          container.querySelector("#pgBVal").textContent = b;
          container.querySelector("#pgOut").textContent = `${a} ${isAdd ? "+" : "−"} ${b} = ${isAdd ? a + b : a - b}`;
          container.querySelector("#pgVis").innerHTML = isAdd ? V.picBase10Add(a, b) : V.picBase10Sub(a, b);
        };
        aEl.addEventListener("input", update);
        bEl.addEventListener("input", update);
        update();
        return;
      }

      // Grade 1: apples & balloons!
      container.innerHTML = `
        <div class="playground-controls">
          <label class="pg-control">First: <input id="pgA" type="range" min="${isAdd ? 1 : 3}" max="10" value="${isAdd ? 4 : 7}"><span id="pgAVal">${isAdd ? 4 : 7}</span></label>
          <label class="pg-control">${isAdd ? "Add" : "Pop"}: <input id="pgB" type="range" min="1" max="8" value="3"><span id="pgBVal">3</span></label>
        </div>
        <div class="pg-readout" id="pgOut"></div>
        <div id="pgVis"></div>`;
      const aEl = container.querySelector("#pgA");
      const bEl = container.querySelector("#pgB");
      const update = () => {
        const a = Number(aEl.value);
        let b = Number(bEl.value);
        if (!isAdd && b > a) { b = a; bEl.value = String(a); }
        container.querySelector("#pgAVal").textContent = a;
        container.querySelector("#pgBVal").textContent = b;
        container.querySelector("#pgOut").textContent = isAdd ? `${a} + ${b} = ${a + b}` : `${a} − ${b} = ${a - b}`;
        container.querySelector("#pgVis").innerHTML = isAdd ? V.picApples(a, b) : V.picBalloonsSub(a, b);
      };
      aEl.addEventListener("input", update);
      bEl.addEventListener("input", update);
      update();
      return;
    }

    if (type === "multiplication") {
      if (g >= 5) {
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">Decimal: <input id="pgA" type="range" min="11" max="35" value="14"><span id="pgAVal">1.4</span></label>
            <label class="pg-control">Groups ×: <input id="pgB" type="range" min="2" max="6" value="3"><span id="pgBVal">3</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis"></div>`;
        const aEl = container.querySelector("#pgA");
        const bEl = container.querySelector("#pgB");
        const update = () => {
          const a = Number(aEl.value);
          const b = Number(bEl.value);
          container.querySelector("#pgAVal").textContent = (a / 10).toFixed(1);
          container.querySelector("#pgBVal").textContent = b;
          container.querySelector("#pgOut").textContent = `${(a / 10).toFixed(1)} × ${b} = ${((a * b) / 10).toFixed(1)}`;
          container.querySelector("#pgVis").innerHTML = V.picDecimalRepeat(a, b);
        };
        aEl.addEventListener("input", update);
        bEl.addEventListener("input", update);
        update();
        return;
      }
      if (g >= 3) {
        const maxA = g === 4 ? 49 : 12;
        const valA = g === 4 ? 24 : 7;
        const valB = g === 4 ? 6 : 8;
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">Number: <input id="pgA" type="range" min="${g === 4 ? 12 : 2}" max="${maxA}" value="${valA}"><span id="pgAVal">${valA}</span></label>
            <label class="pg-control">Times ×: <input id="pgB" type="range" min="2" max="${g === 4 ? 9 : 12}" value="${valB}"><span id="pgBVal">${valB}</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis"></div>`;
        const aEl = container.querySelector("#pgA");
        const bEl = container.querySelector("#pgB");
        const update = () => {
          const a = Number(aEl.value);
          const b = Number(bEl.value);
          container.querySelector("#pgAVal").textContent = a;
          container.querySelector("#pgBVal").textContent = b;
          container.querySelector("#pgOut").textContent = `${a} × ${b} = ${a * b}`;
          const p1 = a >= 10 ? Math.floor(a / 10) * 10 : Math.floor(a / 2);
          const p2 = a - p1;
          container.querySelector("#pgVis").innerHTML = V.picAreaModel(p1, p2, b, 0);
        };
        aEl.addEventListener("input", update);
        bEl.addEventListener("input", update);
        update();
        return;
      }
      // Grades 1-2: cookie trays!
      container.innerHTML = `
        <div class="playground-controls">
          <label class="pg-control">Trays: <input id="pgA" type="range" min="1" max="${g === 1 ? 4 : 5}" value="3"><span id="pgAVal">3</span></label>
          <label class="pg-control">Cookies: <input id="pgB" type="range" min="1" max="${g === 1 ? 5 : 6}" value="4"><span id="pgBVal">4</span></label>
        </div>
        <div class="pg-readout" id="pgOut"></div>
        <div id="pgVis"></div>`;
      const aEl = container.querySelector("#pgA");
      const bEl = container.querySelector("#pgB");
      const update = () => {
        const a = Number(aEl.value);
        const b = Number(bEl.value);
        container.querySelector("#pgAVal").textContent = a;
        container.querySelector("#pgBVal").textContent = b;
        container.querySelector("#pgOut").textContent = `${a} × ${b} = ${a * b}`;
        container.querySelector("#pgVis").innerHTML = V.picCookieTrays(a, b);
      };
      aEl.addEventListener("input", update);
      bEl.addEventListener("input", update);
      update();
      return;
    }

    if (type === "division") {
      const withRem = g >= 4;
      container.innerHTML = `
        <div class="playground-controls">
          <label class="pg-control">Plates: <input id="pgA" type="range" min="2" max="${g === 1 ? 3 : 5}" value="${g === 1 ? 2 : 3}"><span id="pgAVal">${g === 1 ? 2 : 3}</span></label>
          <label class="pg-control">${withRem ? "Total" : "Each"}: <input id="pgB" type="range" min="${withRem ? 8 : 2}" max="${withRem ? 35 : g <= 2 ? 6 : 12}" value="${withRem ? 14 : 4}"><span id="pgBVal">${withRem ? 14 : 4}</span></label>
        </div>
        <div class="pg-readout" id="pgOut"></div>
        <div id="pgVis"></div>`;
      const aEl = container.querySelector("#pgA");
      const bEl = container.querySelector("#pgB");
      const update = () => {
        const plates = Number(aEl.value);
        const b = Number(bEl.value);
        const total = withRem ? b : plates * b;
        const q = Math.floor(total / plates);
        const r = total % plates;
        container.querySelector("#pgAVal").textContent = plates;
        container.querySelector("#pgBVal").textContent = b;
        container.querySelector("#pgOut").textContent = r > 0 ? `${total} ÷ ${plates} = ${q} R ${r}` : `${total} ÷ ${plates} = ${q}`;
        container.querySelector("#pgVis").innerHTML = V.picSharePlates(total, plates, r);
      };
      aEl.addEventListener("input", update);
      bEl.addEventListener("input", update);
      update();
      return;
    }

    if (type === "fractions") {
      if (g === 5) {
        // Grade 5: live overlapping fraction multiplication grid!
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">Frac 1: <input id="pgN1" type="range" min="1" max="3" value="1"><span id="pgF1">1/3</span></label>
            <label class="pg-control">Frac 2: <input id="pgN2" type="range" min="1" max="3" value="2"><span id="pgF2">2/4</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis"></div>`;
        const n1El = container.querySelector("#pgN1");
        const n2El = container.querySelector("#pgN2");
        const update = () => {
          const n1 = Number(n1El.value), d1 = 3;
          const n2 = Number(n2El.value), d2 = 4;
          container.querySelector("#pgF1").textContent = `${n1}/${d1}`;
          container.querySelector("#pgF2").textContent = `${n2}/${d2}`;
          container.querySelector("#pgOut").textContent = `${n1}/${d1} × ${n2}/${d2} = ${U.fracText(n1 * n2, d1 * d2)}`;
          container.querySelector("#pgVis").innerHTML = V.picFracMulGrid(n1, d1, n2, d2);
        };
        n1El.addEventListener("input", update);
        n2El.addEventListener("input", update);
        update();
        return;
      }

      if (g === 4) {
        // Grade 4: live equivalent fraction cutter!
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">Cut ×: <input id="pgK" type="range" min="1" max="4" value="2"><span id="pgKVal">×2</span></label>
            <label class="pg-control">Slices: <input id="pgNum" type="range" min="1" max="3" value="1"><span id="pgNVal">1/4</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis" style="display:flex;gap:1.1rem;align-items:center;justify-content:center;flex-wrap:wrap;"></div>`;
        const kEl = container.querySelector("#pgK");
        const nEl = container.querySelector("#pgNum");
        const update = () => {
          const k = Number(kEl.value);
          const n = Number(nEl.value);
          container.querySelector("#pgKVal").textContent = `×${k}`;
          container.querySelector("#pgNVal").textContent = `${n}/4`;
          container.querySelector("#pgOut").textContent = `${n}/4 = ${n * k}/${4 * k}`;
          container.querySelector("#pgVis").innerHTML = `${V.picPizza(n, 4, 128)}<span class="pic-op">=</span>${V.picPizza(n, 4, 128, k)}`;
        };
        kEl.addEventListener("input", update);
        nEl.addEventListener("input", update);
        update();
        return;
      }

      // Grades 1-3: pizza + chocolate bar!
      const maxDen = g === 1 ? 4 : g === 2 ? 6 : 8;
      container.innerHTML = `
        <div class="playground-controls">
          <label class="pg-control">Top: <input id="pgNum" type="range" min="1" max="${maxDen}" value="1"><span id="pgNumVal">1</span></label>
          <label class="pg-control">Bottom: <input id="pgDen" type="range" min="2" max="${maxDen}" value="${Math.min(4, maxDen)}"><span id="pgDenVal">${Math.min(4, maxDen)}</span></label>
        </div>
        <div class="pg-readout" id="pgOut"></div>
        <div id="pgVis" style="display:flex;gap:1.1rem;align-items:center;justify-content:center;flex-wrap:wrap;"></div>`;
      const numEl = container.querySelector("#pgNum");
      const denEl = container.querySelector("#pgDen");
      const update = () => {
        const den = Number(denEl.value);
        let num = Number(numEl.value);
        if (num > den) { num = den; numEl.value = String(den); }
        numEl.max = String(den);
        container.querySelector("#pgNumVal").textContent = num;
        container.querySelector("#pgDenVal").textContent = den;
        container.querySelector("#pgOut").textContent = `${num}/${den} (${Math.round((num / den) * 100)}%)`;
        container.querySelector("#pgVis").innerHTML = `${V.picPizza(num, den, 130)}${V.picChocolateBar(num, den, "#7c3aed")}`;
      };
      numEl.addEventListener("input", update);
      denEl.addEventListener("input", update);
      update();
      return;
    }

    if (type === "probability") {
      if (g <= 2) {
        // Grades 1-2: interactive marble bag + towers!
        container.innerHTML = `
          <div class="playground-controls">
            <label class="pg-control">🔴 Red: <input id="pgR" type="range" min="0" max="6" value="4"><span id="pgRVal">4</span></label>
            <label class="pg-control">🔵 Blue: <input id="pgB" type="range" min="0" max="6" value="2"><span id="pgBVal">2</span></label>
          </div>
          <div class="pg-readout" id="pgOut"></div>
          <div id="pgVis" style="display:flex;gap:1rem;align-items:center;justify-content:center;flex-wrap:wrap;"></div>`;
        const rEl = container.querySelector("#pgR");
        const bEl = container.querySelector("#pgB");
        const update = () => {
          const r = Number(rEl.value);
          const b = Number(bEl.value);
          container.querySelector("#pgRVal").textContent = r;
          container.querySelector("#pgBVal").textContent = b;
          const tot = r + b;
          let label = "Empty bag!";
          if (tot > 0) {
            if (r === tot) label = "Red is CERTAIN!";
            else if (r === 0) label = "Red is IMPOSSIBLE!";
            else if (r > b) label = "Red is MORE likely!";
            else if (r < b) label = "Red is LESS likely!";
            else label = "EQUALLY likely!";
          }
          container.querySelector("#pgOut").textContent = label;
          const items = [];
          if (r > 0) items.push({ name: "Red", hex: "#ef4444", count: r });
          if (b > 0) items.push({ name: "Blue", hex: "#3b82f6", count: b });
          container.querySelector("#pgVis").innerHTML =
            (tot > 0 ? V.marbleBag(items) : "") + V.picMarbleTowers(r, b);
        };
        rEl.addEventListener("input", update);
        bEl.addEventListener("input", update);
        update();
        return;
      }

      // Grades 3-5: live interactive spinner wheel!
      const slices = g >= 5
        ? [
            { label: "Red", hex: "#ef4444" },
            { label: "Blue", hex: "#3b82f6" },
            { label: "Red", hex: "#ef4444" },
            { label: "Green", hex: "#10b981" },
            { label: "Gold", hex: "#f59e0b" },
            { label: "Blue", hex: "#3b82f6" },
            { label: "Red", hex: "#ef4444" },
            { label: "Gold", hex: "#f59e0b" },
          ]
        : [
            { label: "Red", hex: "#ef4444" },
            { label: "Blue", hex: "#3b82f6" },
            { label: "Red", hex: "#ef4444" },
            { label: "Green", hex: "#10b981" },
            { label: "Gold", hex: "#f59e0b" },
            { label: "Blue", hex: "#3b82f6" },
          ];
      let angle = 0;
      const counts = { Red: 0, Blue: 0, Green: 0, Gold: 0 };
      let spins = 0;
      container.innerHTML = `
        <div id="pgSpinner">${V.spinnerWheel(slices, "liveSpinnerRotor")}</div>
        <div class="playground-controls">
          <button class="duo-btn duo-btn-green sm-btn" id="spinBtn" type="button">Spin Wheel!</button>
          <button class="duo-btn duo-btn-outline sm-btn" id="resetSpinBtn" type="button">Reset</button>
        </div>
        <div class="pg-readout" id="pgSpinResult">Tap Spin to test Grade ${g} probability!</div>
        <div id="pgSpinStats" style="font-weight:800;color:var(--muted);font-size:0.88rem;"></div>`;
      const theory = () => {
        const c = {};
        slices.forEach((s) => (c[s.label] = (c[s.label] || 0) + 1));
        return Object.entries(c).map(([k, v]) => `${k}: ${U.fracText(v, slices.length)}`).join(" • ");
      };
      const updateStats = (lastLabel) => {
        container.querySelector("#pgSpinResult").textContent = lastLabel
          ? `Landed on ${lastLabel}! (${spins} spin${spins === 1 ? "" : "s"})`
          : `Tap Spin to test Grade ${g} probability!`;
        container.querySelector("#pgSpinStats").textContent =
          spins === 0
            ? `Theory — ${theory()}`
            : `Actual (${spins}) — Red: ${counts.Red} • Blue: ${counts.Blue} • Green: ${counts.Green} • Gold: ${counts.Gold}`;
      };
      updateStats("");
      container.querySelector("#spinBtn").addEventListener("click", () => {
        const idx = U.randInt(0, slices.length - 1);
        const sliceDeg = 360 / slices.length;
        const targetMod = (360 - (idx * sliceDeg + sliceDeg / 2) + 360) % 360;
        const delta = (targetMod - (angle % 360) + 360) % 360;
        angle += 720 + delta;
        const rotor = container.querySelector("#liveSpinnerRotor");
        if (rotor) rotor.style.transform = `rotate(${angle}deg)`;
        U.Sound.pop();
        spins++;
        counts[slices[idx].label]++;
        setTimeout(() => updateStats(slices[idx].label), 950);
      });
      container.querySelector("#resetSpinBtn").addEventListener("click", () => {
        spins = 0;
        Object.keys(counts).forEach((k) => (counts[k] = 0));
        updateStats("");
      });
      return;
    }

    // Ratio & Proportion playground — grade-specific!
    if (g === 5) {
      container.innerHTML = `
        <div class="playground-controls">
          <label class="pg-control">Part A: <input id="pgA" type="range" min="1" max="4" value="2"><span id="pgAVal">2</span></label>
          <label class="pg-control">Part B: <input id="pgB" type="range" min="1" max="4" value="3"><span id="pgBVal">3</span></label>
          <label class="pg-control">Each: <input id="pgE" type="range" min="2" max="8" value="4"><span id="pgEVal">4</span></label>
        </div>
        <div class="pg-readout" id="pgOut"></div>
        <div id="pgVis"></div>`;
      const aEl = container.querySelector("#pgA"), bEl = container.querySelector("#pgB"), eEl = container.querySelector("#pgE");
      const update = () => {
        const a = Number(aEl.value), b = Number(bEl.value), e = Number(eEl.value);
        const total = (a + b) * e;
        container.querySelector("#pgAVal").textContent = a;
        container.querySelector("#pgBVal").textContent = b;
        container.querySelector("#pgEVal").textContent = e;
        container.querySelector("#pgOut").textContent = `${total} split ${a}:${b} → ${a * e} & ${b * e}`;
        container.querySelector("#pgVis").innerHTML = V.picRatioShare(a, b, total);
      };
      aEl.addEventListener("input", update);
      bEl.addEventListener("input", update);
      eEl.addEventListener("input", update);
      update();
      return;
    }
    if (g === 3) {
      container.innerHTML = `
        <div class="playground-controls">
          <label class="pg-control">🍌: <input id="pgA" type="range" min="1" max="3" value="1"><span id="pgAVal">1</span></label>
          <label class="pg-control">🍓: <input id="pgB" type="range" min="1" max="4" value="2"><span id="pgBVal">2</span></label>
          <label class="pg-control">Cups: <input id="pgK" type="range" min="1" max="4" value="2"><span id="pgKVal">2</span></label>
        </div>
        <div class="pg-readout" id="pgOut"></div>
        <div id="pgVis"></div>`;
      const aEl = container.querySelector("#pgA"), bEl = container.querySelector("#pgB"), kEl = container.querySelector("#pgK");
      const update = () => {
        const a = Number(aEl.value), b = Number(bEl.value), k = Number(kEl.value);
        container.querySelector("#pgAVal").textContent = a;
        container.querySelector("#pgBVal").textContent = b;
        container.querySelector("#pgKVal").textContent = k;
        container.querySelector("#pgOut").textContent = `${a}:${b} × ${k} = ${a * k}:${b * k}`;
        container.querySelector("#pgVis").innerHTML = V.picSmoothieScale(a, b, k);
      };
      aEl.addEventListener("input", update);
      bEl.addEventListener("input", update);
      kEl.addEventListener("input", update);
      update();
      return;
    }
    container.innerHTML = `
      <div class="playground-controls">
        <label class="pg-control">First: <input id="pgA" type="range" min="1" max="5" value="2"><span id="pgAVal">2</span></label>
        <label class="pg-control">Second: <input id="pgB" type="range" min="1" max="5" value="3"><span id="pgBVal">3</span></label>
        ${g === 4 ? `<label class="pg-control">Scale ×: <input id="pgK" type="range" min="1" max="4" value="2"><span id="pgKVal">2</span></label>` : ""}
      </div>
      <div class="pg-readout" id="pgOut"></div>
      <div id="pgVis"></div>`;
    const aEl = container.querySelector("#pgA"), bEl = container.querySelector("#pgB"), kEl = container.querySelector("#pgK");
    const update = () => {
      const a = Number(aEl.value), b = Number(bEl.value), k = kEl ? Number(kEl.value) : 1;
      container.querySelector("#pgAVal").textContent = a;
      container.querySelector("#pgBVal").textContent = b;
      if (kEl) container.querySelector("#pgKVal").textContent = k;
      container.querySelector("#pgOut").textContent = g === 4 ? `${a} : ${b} = ${a * k} : ${b * k}` : `${a} to ${b} (${a} : ${b})`;
      container.querySelector("#pgVis").innerHTML = g === 4
        ? V.picRatioArrow(a, b, `×${k}`, a * k, b * k)
        : V.ratioTiles(a, b, "#db2777", "#0ea5e9", "A", "B");
    };
    aEl.addEventListener("input", update);
    bEl.addEventListener("input", update);
    if (kEl) kEl.addEventListener("input", update);
    update();
  }

  window.MathApp.lessons = {
    getLesson,
    mountPlayground,
  };
})();
