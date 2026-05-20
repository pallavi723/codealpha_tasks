/**
 * script.js — Calculator Logic
 *
 * Features:
 *  • Basic arithmetic: + - * /
 *  • Percentage (%), decimal, negate (±)
 *  • Backspace, Clear
 *  • Division-by-zero & invalid-input handling
 *  • Calculation history (click to re-use result)
 *  • Dark / Light theme toggle
 *  • Keyboard support
 *  • Web Audio click sounds
 *  • Animated button press
 */

// ── State ────────────────────────────────────────────────────────────────────
const state = {
  current:     '0',   // number currently on display
  previous:    '',    // number before the operator
  operator:    null,  // pending operator string (+, -, *, /)
  justEvaled:  false, // true right after pressing =
  hasDecimal:  false, // prevents double decimal points
};

// Max display digits before scientific notation kicks in
const MAX_DIGITS = 12;

// History array — each item: { expr, result }
const history = [];

// ── DOM refs ─────────────────────────────────────────────────────────────────
const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const historyList  = document.getElementById('historyList');
const clearHistBtn = document.getElementById('clearHistory');
const themeToggle  = document.getElementById('themeToggle');
const toggleIcon   = document.getElementById('toggleIcon');
const htmlEl       = document.documentElement;

// ── Audio (Web Audio API — no external files needed) ─────────────────────────
let audioCtx = null;

/**
 * Play a short synthetic click tone.
 * @param {'click'|'op'|'eq'|'error'} type
 */
function playSound(type) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    // Choose tone character per button type
    const tones = { click: 880, op: 660, eq: 1100, error: 220 };
    osc.type      = type === 'error' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(tones[type] || 880, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  } catch (_) {
    // Audio not supported — silently ignore
  }
}

// ── Display helpers ───────────────────────────────────────────────────────────

/** Format a raw number string for display (add commas, handle long numbers). */
function formatDisplay(value) {
  if (value === 'Error') return 'Error';

  const num = parseFloat(value);
  if (isNaN(num)) return 'Error';

  // Use scientific notation for very large / very small numbers
  if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-7 && num !== 0)) {
    return num.toPrecision(8).replace(/\.?0+e/, 'e');
  }

  // Keep trailing decimal point while user is typing
  const hasTrailingDot = value.endsWith('.');
  const parts           = value.split('.');
  const intPart         = parseInt(parts[0], 10);

  // Format integer portion with locale commas
  let formatted = isNaN(intPart) ? parts[0] : intPart.toLocaleString('en-US');

  if (parts[1] !== undefined) formatted += '.' + parts[1];
  else if (hasTrailingDot)    formatted += '.';

  return formatted;
}

/** Push a value to the display element, adjust font size for long numbers. */
function updateDisplay(value, flash = false) {
  const formatted = formatDisplay(value);
  displayEl.textContent = formatted;

  // Responsive font sizing
  displayEl.classList.remove('sm', 'xs', 'error', 'flash');
  const len = formatted.length;
  if (len > 14)      displayEl.classList.add('xs');
  else if (len > 10) displayEl.classList.add('sm');

  if (flash) {
    // Force reflow so the animation restarts
    void displayEl.offsetWidth;
    displayEl.classList.add('flash');
  }
}

/** Update the small expression line above the display. */
function updateExpression(text) {
  expressionEl.textContent = text;
}

/** Show an error on the display. */
function showError(msg = 'Error') {
  displayEl.textContent = msg;
  displayEl.classList.remove('sm', 'xs', 'flash');
  displayEl.classList.add('error');
  expressionEl.textContent = '';
  playSound('error');
  resetState();
}

// ── State helpers ─────────────────────────────────────────────────────────────

/** Reset calculator to initial state. */
function resetState() {
  state.current    = '0';
  state.previous   = '';
  state.operator   = null;
  state.justEvaled = false;
  state.hasDecimal = false;
}

/** Highlight the currently active operator button. */
function highlightOperator(op) {
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  if (op) {
    document.querySelectorAll('.btn-op').forEach(b => {
      if (b.dataset.value === op) b.classList.add('active');
    });
  }
}

// ── Core calculator actions ───────────────────────────────────────────────────

/**
 * Append a digit character to the current display value.
 * @param {string} digit  '0'–'9'
 */
function inputDigit(digit) {
  // After evaluating, start fresh
  if (state.justEvaled) {
    state.current    = digit;
    state.justEvaled = false;
    state.hasDecimal = false;
    updateExpression('');
  } else {
    // Replace leading zero unless it's '0.'
    if (state.current === '0' && digit !== '.') {
      state.current = digit;
    } else {
      // Enforce max digits
      const clean = state.current.replace(/[^0-9]/g, '');
      if (clean.length >= MAX_DIGITS) return;
      state.current += digit;
    }
  }
  updateDisplay(state.current);
}

/**
 * Append a decimal point if not already present.
 */
function inputDecimal() {
  if (state.justEvaled) {
    state.current    = '0.';
    state.justEvaled = false;
    state.hasDecimal = true;
    updateDisplay(state.current);
    return;
  }
  if (state.hasDecimal) return;
  state.hasDecimal  = true;
  state.current    += '.';
  updateDisplay(state.current);
}

/**
 * Store the current value + operator and await the next operand.
 * @param {string} op  '+' | '-' | '*' | '/'
 */
function inputOperator(op) {
  // If we already have a pending operation and a new number, chain it
  if (state.operator && !state.justEvaled) {
    const result = calculate(parseFloat(state.previous), parseFloat(state.current), state.operator);
    if (result === null) return; // error shown inside calculate()
    state.previous = String(result);
    updateDisplay(state.previous, true);
  } else {
    state.previous = state.current;
  }

  state.operator   = op;
  state.justEvaled = false;
  state.hasDecimal = false;

  const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[op] || op;
  updateExpression(`${formatDisplay(state.previous)} ${opSymbol}`);
  highlightOperator(op);
  // Flag that next digit should start a new number
  state.justEvaled = true;  // repurpose flag: next input replaces display
}

/**
 * Convert current display value to a percentage.
 */
function inputPercent() {
  const val = parseFloat(state.current);
  if (isNaN(val)) return;
  // If there's a previous operand + operator, treat as percentage of it
  if (state.previous && state.operator) {
    state.current = String((parseFloat(state.previous) * val) / 100);
  } else {
    state.current = String(val / 100);
  }
  state.hasDecimal = state.current.includes('.');
  updateDisplay(state.current);
}

/**
 * Negate the current display value.
 */
function inputNegate() {
  const val = parseFloat(state.current);
  if (isNaN(val) || val === 0) return;
  state.current = String(-val);
  state.hasDecimal = state.current.includes('.');
  updateDisplay(state.current);
}

/**
 * Remove the last entered character (backspace).
 */
function inputBackspace() {
  if (state.justEvaled) {
    clearAll();
    return;
  }
  if (state.current.length <= 1 || state.current === 'Error') {
    state.current    = '0';
    state.hasDecimal = false;
  } else {
    const removed     = state.current.slice(-1);
    state.current     = state.current.slice(0, -1);
    if (removed === '.') state.hasDecimal = false;
  }
  updateDisplay(state.current);
}

/**
 * Perform the calculation when = is pressed.
 */
function evaluate() {
  if (!state.operator || state.previous === '') return;

  const a      = parseFloat(state.previous);
  const b      = parseFloat(state.current);
  const opSym  = { '+': '+', '-': '−', '*': '×', '/': '÷' }[state.operator] || state.operator;
  const expr   = `${formatDisplay(state.previous)} ${opSym} ${formatDisplay(state.current)}`;

  const result = calculate(a, b, state.operator);
  if (result === null) return;

  const resultStr = String(result);

  // Save to history
  addHistory(expr, resultStr);

  updateExpression(`${expr} =`);
  updateDisplay(resultStr, true);

  state.current    = resultStr;
  state.previous   = '';
  state.operator   = null;
  state.justEvaled = true;
  state.hasDecimal = resultStr.includes('.');

  highlightOperator(null);
}

/**
 * Core arithmetic.  Returns null and shows error on failure.
 * @returns {number|null}
 */
function calculate(a, b, op) {
  let result;
  switch (op) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) { showError("Can't ÷ 0"); return null; }
      result = a / b;
      break;
    default:
      showError();
      return null;
  }

  // Guard against Infinity / NaN from edge cases
  if (!isFinite(result) || isNaN(result)) { showError(); return null; }

  // Round to avoid floating-point artifacts (e.g. 0.1+0.2)
  result = parseFloat(result.toPrecision(12));
  return result;
}

/**
 * Reset everything.
 */
function clearAll() {
  resetState();
  updateDisplay('0');
  updateExpression('');
  highlightOperator(null);
}

// ── History ───────────────────────────────────────────────────────────────────

/**
 * Add an entry to the history panel.
 */
function addHistory(expr, result) {
  history.unshift({ expr, result });  // newest first
  if (history.length > 20) history.pop();
  renderHistory();
}

/**
 * Re-render the history list DOM.
 */
function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = '<li class="history-empty">No calculations yet.</li>';
    return;
  }
  historyList.innerHTML = history.map((item, i) => `
    <li class="history-item" data-index="${i}">
      <span class="history-expr">${item.expr}</span>
      <span class="history-result">${formatDisplay(item.result)}</span>
    </li>
  `).join('');
}

// Click a history item to load its result
historyList.addEventListener('click', e => {
  const li = e.target.closest('.history-item');
  if (!li) return;
  const idx = parseInt(li.dataset.index, 10);
  if (isNaN(idx)) return;
  state.current    = history[idx].result;
  state.justEvaled = true;
  state.hasDecimal = state.current.includes('.');
  updateDisplay(state.current);
  updateExpression('(from history)');
});

// Clear history
clearHistBtn.addEventListener('click', () => {
  history.length = 0;
  renderHistory();
});

// ── Theme Toggle ──────────────────────────────────────────────────────────────
themeToggle.addEventListener('click', () => {
  const isDark = htmlEl.dataset.theme === 'dark';
  htmlEl.dataset.theme  = isDark ? 'light' : 'dark';
  toggleIcon.textContent = isDark ? '🌙' : '☀️';
  playSound('click');
});

// ── Button Grid Click Handler ─────────────────────────────────────────────────
document.querySelector('.button-grid').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;
  const value  = btn.dataset.value;

  // Animated "press" class
  btn.classList.add('pressed');
  setTimeout(() => btn.classList.remove('pressed'), 120);

  switch (action) {
    case 'digit':     playSound('click'); inputDigit(value);   break;
    case 'decimal':   playSound('click'); inputDecimal();       break;
    case 'operator':  playSound('op');    inputOperator(value); break;
    case 'equals':    playSound('eq');    evaluate();           break;
    case 'clear':     playSound('click'); clearAll();           break;
    case 'backspace': playSound('click'); inputBackspace();     break;
    case 'percent':   playSound('click'); inputPercent();       break;
    case 'negate':    playSound('click'); inputNegate();        break;
  }
});

// ── Keyboard Support ──────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  const key = e.key;
  // Prevent page scroll on space
  if (key === ' ') e.preventDefault();

  if (key >= '0' && key <= '9')         { playSound('click'); inputDigit(key);   highlightKey(key);        }
  else if (key === '.')                  { playSound('click'); inputDecimal();    highlightKey('.');         }
  else if (key === '+')                  { playSound('op');    inputOperator('+'); highlightKey('+');        }
  else if (key === '-')                  { playSound('op');    inputOperator('-'); highlightKey('-');        }
  else if (key === '*')                  { playSound('op');    inputOperator('*'); highlightKey('*');        }
  else if (key === '/')  { e.preventDefault(); playSound('op'); inputOperator('/'); highlightKey('/'); }
  else if (key === '%')                  { playSound('click'); inputPercent();    highlightKey('%');         }
  else if (key === 'Enter' || key === '=') { playSound('eq');  evaluate();        highlightKey('Enter');    }
  else if (key === 'Backspace')           { playSound('click'); inputBackspace(); highlightKey('Backspace'); }
  else if (key === 'Escape' || key === 'c' || key === 'C') { playSound('click'); clearAll(); highlightKey('Escape'); }
});

/**
 * Briefly flash the corresponding on-screen button when a key is pressed.
 */
function highlightKey(key) {
  const map = {
    '0':'0','1':'1','2':'2','3':'3','4':'4',
    '5':'5','6':'6','7':'7','8':'8','9':'9',
    '+':'operator:+','-':'operator:-','*':'operator:*','/':'operator:/',
    '%':'percent','.':'decimal',
    'Enter':'equals','=':'equals',
    'Backspace':'backspace','Escape':'clear',
  };
  const target = map[key];
  if (!target) return;

  let btn;
  if (target.startsWith('operator:')) {
    const op = target.split(':')[1];
    btn = document.querySelector(`.btn[data-action="operator"][data-value="${op}"]`);
  } else if (target.match(/^[0-9]$/)) {
    btn = document.querySelector(`.btn[data-action="digit"][data-value="${target}"]`);
  } else {
    btn = document.querySelector(`.btn[data-action="${target}"]`);
  }

  if (btn) {
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 130);
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────
updateDisplay('0');
renderHistory();
