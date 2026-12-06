// =====================================================
// Monte Carlo Pi Explorable
// Order of this file:
//   1. Settings
//   2. Pure math functions (no drawing, easy to test)
//   3. Drawing functions (canvas)
//   4. Page wiring (buttons, slider, state)
// =====================================================


// ---------- 1. Settings ----------

const BOARD_SIZE = 500;            // board canvas is 500 x 500 pixels
const MAX_DRAWN_PER_THROW = 5000;  // draw at most this many dots per throw (all are counted)
const TRIAL_LIMIT = 5000000;       // challenge: dots per trial x trials may not go above this
const MAX_TRIALS = 2000;
const TARGET = 0.01;               // "two decimal places" = within 0.01 of pi
const MAX_CHART_MARKERS = 60;      // after this many throws the chart shows only the line

// Standard deviation of ONE estimate made with n dots is SPREAD / sqrt(n).
// SPREAD = 4 * sqrt(p * (1 - p)) with p = pi / 4  (about 1.642)
const SPREAD = 4 * Math.sqrt((Math.PI / 4) * (1 - Math.PI / 4));

// Dot colors are the same in light and dark mode (dots already on the board can't change color).
const INSIDE_COLOR = "#2b6cb0";
const OUTSIDE_COLOR = "#dd6b20";
const GOOD = "#2f855a";
// All other drawing colors come from style.css (--ink, --muted, --grid, ...), see themeColor().


// ---------- 2. Pure math functions ----------

// A random spot in the unit square: x and y are both between 0 and 1.
function randomPoint() {
  return { x: Math.random(), y: Math.random() };
}

// The circle has center (0.5, 0.5) and radius 0.5.
// A point is inside if its distance to the center is at most 0.5.
// We compare squared distances (0.5 squared = 0.25) to skip the square root.
function isInside(p) {
  const dx = p.x - 0.5;
  const dy = p.y - 0.5;
  return dx * dx + dy * dy <= 0.25;
}

// Circle area / square area = pi / 4, so pi is about 4 * inside / total.
// With zero dots there is no estimate yet, so we return null (not a division by zero).
function estimatePi(inside, total) {
  if (total === 0) {
    return null;
  }
  return (4 * inside) / total;
}

// Repeat the experiment: `trials` times, throw `n` dots and record the estimate.
// Returns null if the job is too big (so the page never freezes).
function runTrials(n, trials) {
  if (n * trials > TRIAL_LIMIT) {
    return null;
  }
  const estimates = [];
  for (let t = 0; t < trials; t++) {
    let inside = 0;
    for (let i = 0; i < n; i++) {
      if (isInside(randomPoint())) {
        inside++;
      }
    }
    estimates.push(estimatePi(inside, n));
  }
  return estimates;
}

// Split the range [min, max) into `bins` equal parts and count how many values fall in each.
// Values outside the range are not counted.
function histogram(values, bins, min, max) {
  const counts = new Array(bins).fill(0);
  const binWidth = (max - min) / bins;
  for (const v of values) {
    if (v < min || v >= max) {
      continue;
    }
    let index = Math.floor((v - min) / binWidth);
    if (index >= bins) {
      index = bins - 1; // guard against tiny rounding errors at the top edge
    }
    counts[index]++;
  }
  return counts;
}

// How many of the values are within `target` of pi.
function countWithin(values, target) {
  let count = 0;
  for (const v of values) {
    if (Math.abs(v - Math.PI) <= target) {
      count++;
    }
  }
  return count;
}

// ---------- Language helpers (the text itself is in lang.js) ----------

let lang = "en"; // the page always opens in English

// Look up a message and fill in its blanks: t("throwN", { n: "1,000" }) -> "Throw 1,000 dots"
function t(key, blanks) {
  let text = MESSAGES[lang][key];
  for (const name in blanks) {
    text = text.replace("{" + name + "}", blanks[name]);
  }
  return text;
}

// 12345 -> "12,345" in English, "12.345" in Turkish
function formatNumber(n) {
  return n.toLocaleString(LOCALES[lang]);
}

// 3.14159 with 2 digits -> "3.14" in English, "3,14" in Turkish
function formatDecimal(x, digits) {
  return x.toLocaleString(LOCALES[lang], {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

// 1000 -> "1k", 1000000 -> "1M", 1000000000 -> "1B" (for chart labels)
function shortNumber(n) {
  if (n >= 1000000000) {
    return n / 1000000000 + t("billion");
  }
  if (n >= 1000000) {
    return n / 1000000 + t("million");
  }
  if (n >= 1000) {
    return n / 1000 + t("thousand");
  }
  return String(n);
}


// ---------- 3. Drawing functions ----------

// Make a canvas sharp on any screen: match its pixel size to its size on the page.
// Returns the 2D context plus the width and height in page pixels.
function prepareCanvas(canvas, aspect) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = Math.round(width * aspect);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx: ctx, w: width, h: height };
}

// Wide screens get a flat chart, phones get a taller one.
function chartAspect(canvas) {
  return canvas.clientWidth < 500 ? 0.75 : 0.5;
}

// Read a color from style.css, e.g. themeColor("--ink").
// Light and dark mode set different values, so charts always match the page.
function themeColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Square outline and the circle that touches all four sides (radius = size / 2).
// It lives on its own canvas on top of the dots, so it can be redrawn in a new color
// (light/dark mode) without erasing the dots underneath.
function drawOutline(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = themeColor("--ink");
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, 2 * Math.PI);
  ctx.stroke();
}

// Empty board: erase all dots. The canvas is see-through, so the page color shows behind it.
function drawBoard(ctx, size) {
  ctx.clearRect(0, 0, size, size);
}

// Draw one color group of dots as a single path (much faster than one path per dot).
function drawDotGroup(ctx, size, dots, color, radius) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const d of dots) {
    const px = d.x * size;
    const py = d.y * size;
    ctx.moveTo(px + radius, py);
    ctx.arc(px, py, radius, 0, 2 * Math.PI);
  }
  ctx.fill();
}

function drawDots(ctx, size, dots, radius) {
  const insideDots = dots.filter(function (d) { return d.inside; });
  const outsideDots = dots.filter(function (d) { return !d.inside; });
  drawDotGroup(ctx, size, insideDots, INSIDE_COLOR, radius);
  drawDotGroup(ctx, size, outsideDots, OUTSIDE_COLOR, radius);
}

// Convergence chart: x = total dots (log scale), y = pi estimate.
function drawChart(canvas, history) {
  const c = prepareCanvas(canvas, chartAspect(canvas));
  const ctx = c.ctx;
  const pad = { left: 48, right: 32, top: 16, bottom: 42 };
  const plotW = c.w - pad.left - pad.right;
  const plotH = c.h - pad.top - pad.bottom;

  const yMin = 2.6;
  const yMax = 3.7;
  const lastN = history.length > 0 ? history[history.length - 1].n : 0;
  const xMinPow = 1; // 10 dots
  const xMaxPow = Math.max(3, Math.ceil(Math.log10(Math.max(lastN, 10))));
  const ink = themeColor("--ink");
  const muted = themeColor("--muted");
  const grid = themeColor("--grid");

  function xOf(n) {
    return pad.left + ((Math.log10(n) - xMinPow) / (xMaxPow - xMinPow)) * plotW;
  }
  function yOf(v) {
    const clamped = Math.min(yMax, Math.max(yMin, v)); // keep wild early points on the chart
    return pad.top + ((yMax - clamped) / (yMax - yMin)) * plotH;
  }

  ctx.clearRect(0, 0, c.w, c.h);
  ctx.font = "12px system-ui, sans-serif";

  // 95% band: pi +/- 1.96 standard deviations, for every n on the x axis
  ctx.fillStyle = themeColor("--band");
  ctx.beginPath();
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const n = Math.pow(10, xMinPow + ((xMaxPow - xMinPow) * i) / steps);
    const y = yOf(Math.PI + (1.96 * SPREAD) / Math.sqrt(n));
    if (i === 0) {
      ctx.moveTo(xOf(n), y);
    } else {
      ctx.lineTo(xOf(n), y);
    }
  }
  for (let i = steps; i >= 0; i--) {
    const n = Math.pow(10, xMinPow + ((xMaxPow - xMinPow) * i) / steps);
    ctx.lineTo(xOf(n), yOf(Math.PI - (1.96 * SPREAD) / Math.sqrt(n)));
  }
  ctx.closePath();
  ctx.fill();

  // Grid lines and labels
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  ctx.fillStyle = muted;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let v = 2.8; v <= 3.61; v += 0.2) {
    const y = yOf(v);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();
    ctx.fillText(formatDecimal(v, 1), pad.left - 8, y);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  // If the labels would be squeezed (many powers of 10 on a small screen), label every other one
  const labelEvery = plotW / (xMaxPow - xMinPow) < 48 ? 2 : 1;
  for (let p = xMinPow; p <= xMaxPow; p++) {
    const x = xOf(Math.pow(10, p));
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.stroke();
    if ((p - xMinPow) % labelEvery === 0) {
      // Short labels (1k, 1M) so they never run off the edge on small screens
      ctx.fillText(shortNumber(Math.pow(10, p)), x, pad.top + plotH + 6);
    }
  }
  ctx.fillText(t("chartAxis"), pad.left + plotW / 2, pad.top + plotH + 24);

  // Real pi: dashed line
  ctx.strokeStyle = ink;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(pad.left, yOf(Math.PI));
  ctx.lineTo(pad.left + plotW, yOf(Math.PI));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "bottom";
  ctx.fillText(t("realPi"), pad.left + 6, yOf(Math.PI) - 3);

  if (history.length === 0) {
    ctx.fillStyle = muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t("chartEmpty"), pad.left + plotW / 2, pad.top + plotH * 0.25);
    return;
  }

  // Estimates: a line through all of them, then a dot for each.
  // After many throws the dots would pile up into a thick smear, so then only the line
  // and the newest dot are drawn.
  ctx.strokeStyle = INSIDE_COLOR;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  history.forEach(function (h, i) {
    if (i === 0) {
      ctx.moveTo(xOf(h.n), yOf(h.est));
    } else {
      ctx.lineTo(xOf(h.n), yOf(h.est));
    }
  });
  ctx.stroke();

  ctx.fillStyle = INSIDE_COLOR;
  const dotsToMark = history.length <= MAX_CHART_MARKERS ? history : [history[history.length - 1]];
  for (const h of dotsToMark) {
    ctx.beginPath();
    ctx.arc(xOf(h.n), yOf(h.est), 3.5, 0, 2 * Math.PI);
    ctx.fill();
  }
}

// Bar chart of many estimates. Bars inside the green zone (within TARGET of pi) are green.
function drawHistogram(canvas, counts, min, max) {
  const c = prepareCanvas(canvas, chartAspect(canvas));
  const ctx = c.ctx;
  const pad = { left: 16, right: 16, top: 16, bottom: 42 };
  const plotW = c.w - pad.left - pad.right;
  const plotH = c.h - pad.top - pad.bottom;

  const ink = themeColor("--ink");
  const muted = themeColor("--muted");

  function xOf(v) {
    return pad.left + ((v - min) / (max - min)) * plotW;
  }

  ctx.clearRect(0, 0, c.w, c.h);
  ctx.font = "12px system-ui, sans-serif";

  // Green zone
  ctx.fillStyle = themeColor("--zone");
  ctx.fillRect(xOf(Math.PI - TARGET), pad.top, xOf(Math.PI + TARGET) - xOf(Math.PI - TARGET), plotH);

  // Bars
  const total = counts.reduce(function (a, b) { return a + b; }, 0);
  const tallest = Math.max(1, Math.max.apply(null, counts));
  const binWidth = (max - min) / counts.length;
  counts.forEach(function (count, i) {
    if (count === 0) {
      return;
    }
    const left = min + i * binWidth;
    const mid = left + binWidth / 2;
    const barH = (count / tallest) * plotH;
    ctx.fillStyle = Math.abs(mid - Math.PI) <= TARGET ? GOOD : INSIDE_COLOR;
    ctx.fillRect(xOf(left) + 0.5, pad.top + plotH - barH, Math.max(1, xOf(left + binWidth) - xOf(left) - 1), barH);
  });

  // Axis and labels
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top + plotH);
  ctx.lineTo(pad.left + plotW, pad.top + plotH);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let v = 2.8; v <= 3.51; v += 0.1) {
    const x = xOf(v);
    ctx.beginPath();
    ctx.moveTo(x, pad.top + plotH);
    ctx.lineTo(x, pad.top + plotH + 4);
    ctx.stroke();
    ctx.fillText(formatDecimal(v, 1), x, pad.top + plotH + 6);
  }
  ctx.fillText(t("histAxis"), pad.left + plotW / 2, pad.top + plotH + 24);

  // Real pi
  ctx.strokeStyle = ink;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(xOf(Math.PI), pad.top);
  ctx.lineTo(xOf(Math.PI), pad.top + plotH);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(t("realPi"), xOf(Math.PI) + 6, pad.top);

  if (total === 0) {
    ctx.fillStyle = muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t("histEmpty"), pad.left + plotW / 2, pad.top + plotH / 2);
  }
}


// ---------- 4. Page wiring ----------

const boardCtx = document.getElementById("board").getContext("2d");
const outlineCtx = document.getElementById("boardOutline").getContext("2d");
const themeButton = document.getElementById("themeToggle");
const chartCanvas = document.getElementById("chart");
const histCanvas = document.getElementById("histogram");

const slider = document.getElementById("dotsSlider");
const sliderValue = document.getElementById("sliderValue");
const throwManyButton = document.getElementById("throwMany");
const runButton = document.getElementById("runTrials");
const warningText = document.getElementById("trialWarning");
const resultText = document.getElementById("trialResult");

// Everything the board needs to remember between clicks
const state = {
  inside: 0,
  total: 0,
  history: [] // one { n, est } entry per throw
};

// Histogram range: pi +/- 0.4, in 80 bars that are each 0.01 wide
const HIST_MIN = Math.PI - 0.4;
const HIST_MAX = Math.PI + 0.4;
const HIST_BINS = 80;
let lastCounts = new Array(HIST_BINS).fill(0);

// Throw `count` dots: count every one, draw only the first MAX_DRAWN_PER_THROW.
function throwPoints(count) {
  const toDraw = [];
  for (let i = 0; i < count; i++) {
    const p = randomPoint();
    const inside = isInside(p);
    if (inside) {
      state.inside++;
    }
    state.total++;
    if (i < MAX_DRAWN_PER_THROW) {
      toDraw.push({ x: p.x, y: p.y, inside: inside });
    }
  }
  const radius = count <= 100 ? 4 : 2;
  drawDots(boardCtx, BOARD_SIZE, toDraw, radius);

  state.history.push({ n: state.total, est: estimatePi(state.inside, state.total) });
  updateStats();
  drawChart(chartCanvas, state.history);
}

function updateStats() {
  const est = estimatePi(state.inside, state.total);
  document.getElementById("insideCount").textContent = formatNumber(state.inside);
  document.getElementById("outsideCount").textContent = formatNumber(state.total - state.inside);
  document.getElementById("totalCount").textContent = formatNumber(state.total);
  document.getElementById("realPi").textContent = formatDecimal(Math.PI, 5);
  if (est === null) {
    document.getElementById("piEstimate").textContent = "-";
    document.getElementById("errorValue").textContent = "-";
  } else {
    document.getElementById("piEstimate").textContent = formatDecimal(est, 5);
    document.getElementById("errorValue").textContent = formatDecimal(Math.abs(est - Math.PI), 5);
  }
}

// Reset: counters, dots on the board and the chart all go back to the start.
function resetBoard() {
  state.inside = 0;
  state.total = 0;
  state.history = [];
  drawBoard(boardCtx, BOARD_SIZE);
  updateStats();
  drawChart(chartCanvas, state.history);
}

// Slider positions 1..5 mean 10, 100, 1,000, 10,000, 100,000 dots.
function sliderDots() {
  return Math.pow(10, Number(slider.value));
}

function updateSliderLabel() {
  sliderValue.textContent = formatNumber(sliderDots());
  throwManyButton.textContent = t("throwN", { n: formatNumber(sliderDots()) });
}

// The small labels under the slider: 10, 100, 1k, 10k, 100k
function updateSliderTicks() {
  const spans = document.querySelectorAll("#sliderTicks span");
  spans.forEach(function (span, i) {
    span.textContent = shortNumber(Math.pow(10, i + 1));
  });
}

// The "Dots per trial" menu: 1,000 in English, 1.000 in Turkish
function updateTrialOptions() {
  for (const option of document.getElementById("trialDots").options) {
    option.textContent = formatNumber(Number(option.value));
  }
}

// The warning and the result are remembered as numbers, not text,
// so they can be written again in the other language.
let lastWarning = null; // { key, blanks } or null
let lastResult = null;  // { percent, within, trials, n, guess, offChart } or null

function showWarning(key, blanks) {
  lastWarning = { key: key, blanks: blanks };
  renderWarning();
}

function renderWarning() {
  if (lastWarning === null) {
    warningText.hidden = true;
    return;
  }
  const formatted = {};
  for (const name in lastWarning.blanks) {
    formatted[name] = formatNumber(lastWarning.blanks[name]);
  }
  warningText.textContent = t(lastWarning.key, formatted);
  warningText.hidden = false;
}

function renderResult() {
  if (lastResult === null) {
    resultText.textContent = "";
    return;
  }
  const r = lastResult;
  let message = t("result", {
    percent: r.percent,
    within: formatNumber(r.within),
    trials: formatNumber(r.trials),
    n: formatNumber(r.n)
  });
  if (r.guess > 0) {
    message += t("yourGuess", { guess: formatNumber(r.guess) });
  }
  if (r.offChart > 0) {
    message += t("offChart", { count: formatNumber(r.offChart) });
  }
  resultText.textContent = message;
}

function runChallenge() {
  const n = Number(document.getElementById("trialDots").value);
  const trials = Number(document.getElementById("trials").value);
  const guess = Number(document.getElementById("guess").value);

  lastWarning = null;
  renderWarning();

  if (!Number.isInteger(trials) || trials < 1 || trials > MAX_TRIALS) {
    showWarning("warnTrials", { max: MAX_TRIALS });
    return;
  }
  if (n * trials > TRIAL_LIMIT) {
    showWarning("warnLimit", {
      total: n * trials,
      limit: TRIAL_LIMIT,
      maxTrials: Math.floor(TRIAL_LIMIT / n),
      n: n
    });
    return;
  }

  // Show "Running..." first, then do the work a moment later so the browser can draw the message.
  runButton.disabled = true;
  resultText.textContent = t("running", { trials: formatNumber(trials) });
  setTimeout(function () {
    const estimates = runTrials(n, trials);
    lastCounts = histogram(estimates, HIST_BINS, HIST_MIN, HIST_MAX);
    drawHistogram(histCanvas, lastCounts, HIST_MIN, HIST_MAX);

    const within = countWithin(estimates, TARGET);
    lastResult = {
      percent: Math.round((100 * within) / trials),
      within: within,
      trials: trials,
      n: n,
      guess: guess,
      offChart: trials - lastCounts.reduce(function (a, b) { return a + b; }, 0)
    };
    renderResult();
    runButton.disabled = false;
  }, 30);
}

// ---------- Language switch ----------

// The English text is read from the page once, so we can switch back to it later.
const englishText = {};
const englishPlaceholder = {};
const englishAria = {};
document.querySelectorAll("[data-i18n]").forEach(function (el) {
  englishText[el.dataset.i18n] = el.innerHTML;
});
document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
  englishPlaceholder[el.dataset.i18nPlaceholder] = el.placeholder;
});
document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
  englishAria[el.dataset.i18nAria] = el.getAttribute("aria-label");
});

function setLanguage(newLang) {
  lang = newLang;
  document.documentElement.lang = newLang;
  document.title = t("pageTitle");

  // Fixed page text: English from the page itself, Turkish from lang.js
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    const key = el.dataset.i18n;
    el.innerHTML = newLang === "tr" ? PAGE_TEXT_TR[key] : englishText[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
    const key = el.dataset.i18nPlaceholder;
    el.placeholder = newLang === "tr" ? PAGE_TEXT_TR[key] : englishPlaceholder[key];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    const key = el.dataset.i18nAria;
    el.setAttribute("aria-label", newLang === "tr" ? PAGE_TEXT_TR[key] : englishAria[key]);
  });

  // Highlight the chosen button
  document.querySelectorAll(".lang-switch button").forEach(function (button) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === newLang));
  });

  // Text that is built from numbers is written again in the new language
  updateThemeButton();
  updateStats();
  updateSliderLabel();
  updateSliderTicks();
  updateTrialOptions();
  renderWarning();
  if (!runButton.disabled) {
    renderResult();
  }
  drawChart(chartCanvas, state.history);
  drawHistogram(histCanvas, lastCounts, HIST_MIN, HIST_MAX);
}

// ---------- Light / dark mode ----------

let theme = "light"; // the page always opens in light mode

// The button shows a moon in light mode (click for dark) and a sun in dark mode (click for light).
function updateThemeButton() {
  const goingTo = theme === "light" ? "dark" : "light";
  themeButton.textContent = goingTo === "dark" ? "☾" : "☀"; // moon or sun symbol
  const label = t(goingTo === "dark" ? "toDark" : "toLight");
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
}

function setTheme(newTheme) {
  theme = newTheme;
  document.documentElement.dataset.theme = newTheme; // style.css switches its colors on this
  updateThemeButton();
  // Canvas drawings don't follow CSS by themselves, so draw them again in the new colors.
  drawOutline(outlineCtx, BOARD_SIZE);
  drawChart(chartCanvas, state.history);
  drawHistogram(histCanvas, lastCounts, HIST_MIN, HIST_MAX);
}

// Connect buttons and the slider to the functions above
themeButton.addEventListener("click", function () {
  setTheme(theme === "light" ? "dark" : "light");
});
document.getElementById("throw10").addEventListener("click", function () {
  throwPoints(10);
});
throwManyButton.addEventListener("click", function () {
  throwPoints(sliderDots());
});
slider.addEventListener("input", updateSliderLabel); // "input" fires on every slider move
document.getElementById("reset").addEventListener("click", resetBoard);
runButton.addEventListener("click", runChallenge);
document.querySelectorAll(".lang-switch button").forEach(function (button) {
  button.addEventListener("click", function () {
    setLanguage(button.dataset.lang);
  });
});

// Charts are redrawn to fit when the window changes size
window.addEventListener("resize", function () {
  drawChart(chartCanvas, state.history);
  drawHistogram(histCanvas, lastCounts, HIST_MIN, HIST_MAX);
});

// Starting picture (English, light mode)
drawOutline(outlineCtx, BOARD_SIZE);
updateThemeButton();
resetBoard();
updateSliderLabel();
updateSliderTicks();
drawHistogram(histCanvas, lastCounts, HIST_MIN, HIST_MAX);
