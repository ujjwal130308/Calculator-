// Simple hidden calculator logic
// Change SECRET_CODE to set your secret code (string of digits)
const SECRET_CODE = "1234";

const displayEl = document.getElementById('display');
const buttons = document.querySelectorAll('.buttons .btn');
const hiddenArea = document.getElementById('hidden-area');
const lockBtn = document.getElementById('lockBtn');

let current = '';
let justEvaluated = false;

function updateDisplay() {
  displayEl.textContent = current === '' ? '0' : current;
}

function sanitizeExpression(expr) {
  // Allow digits, whitespace, basic operators, parentheses and decimal point
  // Remove anything else
  return expr.replace(/[^\d+\-*/().\s]/g, '');
}

function evaluateExpression(expr) {
  try {
    const safe = sanitizeExpression(expr);
    // Very small evaluator using Function; we sanitized input so it's reasonably safe for this demo.
    // If you want, replace this with a math parser lib for production.
    // eslint-disable-next-line no-new-func
    const result = Function('"use strict";return (' + safe + ')')();
    return (typeof result === 'number' && isFinite(result)) ? String(result) : 'Error';
  } catch (e) {
    return 'Error';
  }
}

function handleButton(value, action) {
  if (action === 'clear') {
    current = '';
    justEvaluated = false;
    updateDisplay();
    return;
  }

  if (action === 'del') {
    if (justEvaluated) { current = ''; justEvaluated = false; updateDisplay(); return; }
    current = current.slice(0, -1);
    updateDisplay();
    return;
  }

  if (action === 'op') {
    // operator button passed through as value
    if (current === '' && (value === '+' || value === '-' || value === '*' || value === '/')) {
      // allow leading minus
      if (value === '-') { current = '-'; updateDisplay(); }
      return;
    }
    if (justEvaluated) justEvaluated = false;
    current += value;
    updateDisplay();
    return;
  }

  if (action === 'equals') {
    // If the raw entry (trimmed) matches SECRET_CODE -> reveal hidden area
    const trimmed = current.replace(/\s+/g, '');
    if (trimmed === SECRET_CODE) {
      revealHidden();
      current = '';
      updateDisplay();
      return;
    }

    // Otherwise try evaluate
    if (trimmed === '') return;
    const result = evaluateExpression(current);
    current = result;
    updateDisplay();
    justEvaluated = true;
    return;
  }

  // default: numeric or dot
  if (justEvaluated) { current = ''; justEvaluated = false; }
  // prevent multiple leading zeros like "00"
  if (value === '0' && current === '0') return;
  if (value === '.' && current.slice(-1) === '.') return;
  current += value;
  updateDisplay();
}

// attach button events
buttons.forEach(btn => {
  const action = btn.dataset.action || null;
  btn.addEventListener('click', () => {
    handleButton(btn.textContent.trim(), action);
  });
});

// keyboard support (digits, operators, enter, backspace, escape)
window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+','-','*','/','(',')','.'].includes(e.key)) {
    handleButton(e.key, null);
    e.preventDefault();
    return;
  }
  if (e.key === 'Enter') { handleButton('=', 'equals'); e.preventDefault(); return; }
  if (e.key === '=') { handleButton('=', 'equals'); e.preventDefault(); return; }
  if (e.key === 'Backspace') { handleButton('', 'del'); e.preventDefault(); return; }
  if (e.key === 'Escape') { handleButton('', 'clear'); e.preventDefault(); return; }
});

// reveal/hide functions
function revealHidden() {
  hiddenArea.setAttribute('aria-hidden', 'false');
  hiddenArea.style.display = 'block';
  // Optionally: add a small "open" animation
  hiddenArea.scrollIntoView({behavior:'smooth', block:'center'});
}

function hideHidden() {
  hiddenArea.setAttribute('aria-hidden', 'true');
  hiddenArea.style.display = 'none';
}

// lock button hides
lockBtn.addEventListener('click', hideHidden);

// helper when user "opens" an app tile (demo)
function openApp(e, appName) {
  e.preventDefault();
  // In a real environment you could open a deep link or redirect to an app.
  // Here we just show a quick message.
  alert('Launching: ' + appName);
}

// Start with display initialized
updateDisplay();