// ===== TELEGRAM INIT =====
const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor('#111118'); tg.setBackgroundColor('#111118'); }

// ===== STATE =====
let selectedLang = 'uz';
let selectedLen = 4;
let targetWord = '';
let currentRow = 0;
let currentInput = '';
let gameOver = false;
let attempts = 0;
let keyStates = {};

const LANG_KEYS = {
  uz: [
    ["Q","W","E","R","T","Y","U","I","O","P"],
    ["A","S","D","F","G","H","J","K","L"],
    ["⌫","Z","X","C","V","B","N","M","↵"]
  ],
  ru: [
    ["Й","Ц","У","К","Е","Н","Г","Ш","Щ","З"],
    ["Х","Ъ","Ф","Ы","В","А","П","Р","О"],
    ["⌫","Л","Д","Ж","Э","Я","Ч","С","М","И","Т","Ь","Б","Ю","↵"]
  ],
  en: [
    ["Q","W","E","R","T","Y","U","I","O","P"],
    ["A","S","D","F","G","H","J","K","L"],
    ["⌫","Z","X","C","V","B","N","M","↵"]
  ]
};

let stats = JSON.parse(localStorage.getItem('wordle_stats') || '{"played":0,"wins":0,"streak":0}');

// ===== MENU CONTROLS =====
function selectLang(lang) {
  selectedLang = lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
}

function selectLen(len) {
  selectedLen = len;
  document.querySelectorAll('.len-btn').forEach(b => b.classList.toggle('active', b.dataset.len == len));
}

function updateStatsUI() {
  document.getElementById('stat-played').textContent = stats.played;
  document.getElementById('stat-wins').textContent = stats.wins;
  document.getElementById('stat-streak').textContent = stats.streak;
}

// ===== START GAME =====
function startGame() {
  const wordList = WORDS[selectedLang]?.[selectedLen];
  if (!wordList || wordList.length === 0) {
    showToast('Bu til uchun so\'z topilmadi!');
    return;
  }

  targetWord = wordList[Math.floor(Math.random() * wordList.length)].toUpperCase();
  currentRow = 0;
  currentInput = '';
  gameOver = false;
  attempts = 0;
  keyStates = {};

  document.getElementById('info-lang').textContent = selectedLang.toUpperCase();
  document.getElementById('info-len').textContent = selectedLen + ' harf';
  document.getElementById('attempt-counter').textContent = '0 urinish';

  buildGrid();
  buildKeyboard();
  document.getElementById('overlay').classList.add('hidden');
  showScreen('screen-game');
}

function restartGame() {
  startGame();
}

function goMenu() {
  document.getElementById('overlay').classList.add('hidden');
  updateStatsUI();
  showScreen('screen-menu');
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ===== BUILD GRID =====
function buildGrid() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  // Calc cell size based on word length
  const sizes = {4:58,5:52,6:46,7:40};
  const sz = sizes[selectedLen] || 46;
  const fs = {4:'1.5rem',5:'1.35rem',6:'1.15rem',7:'1rem'};
  document.documentElement.style.setProperty('--cell-sz', sz + 'px');
  document.documentElement.style.setProperty('--cell-fs', fs[selectedLen] || '1rem');

  // Unlimited rows — show 8 at a time
  for (let r = 0; r < 8; r++) {
    const row = document.createElement('div');
    row.className = 'grid-row';
    row.id = `row-${r}`;
    for (let c = 0; c < selectedLen; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.id = `cell-${r}-${c}`;
      row.appendChild(cell);
    }
    grid.appendChild(row);
  }
}

// ===== BUILD KEYBOARD =====
function buildKeyboard() {
  const kb = document.getElementById('keyboard');
  kb.innerHTML = '';
  const rows = LANG_KEYS[selectedLang];

  rows.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    row.forEach(key => {
      const btn = document.createElement('button');
      btn.className = 'kb-key' + (key === '⌫' || key === '↵' ? ' wide' : '');
      btn.textContent = key;
      btn.dataset.key = key;
      btn.onclick = () => handleKey(key);
      rowEl.appendChild(btn);
    });
    kb.appendChild(rowEl);
  });
}

// ===== INPUT HANDLING =====
document.addEventListener('keydown', e => {
  if (document.getElementById('screen-game').classList.contains('active')) {
    const k = e.key.toUpperCase();
    if (k === 'BACKSPACE' || k === 'DELETE') handleKey('⌫');
    else if (k === 'ENTER') handleKey('↵');
    else if (k.length === 1 && k.match(/[A-ZА-ЯЁA-Z']/)) handleKey(k);
  }
});

function handleKey(key) {
  if (gameOver) return;

  if (key === '⌫') {
    if (currentInput.length > 0) {
      currentInput = currentInput.slice(0, -1);
      updateCurrentRow();
    }
    return;
  }

  if (key === '↵') {
    submitGuess();
    return;
  }

  if (currentInput.length < selectedLen) {
    currentInput += key.toUpperCase();
    updateCurrentRow();
    // pop animation
    const cell = document.getElementById(`cell-${currentRow}-${currentInput.length - 1}`);
    if (cell) { cell.classList.remove('pop'); void cell.offsetWidth; cell.classList.add('pop'); }
    if (tg) tg.HapticFeedback?.selectionChanged();
  }
}

function updateCurrentRow() {
  for (let c = 0; c < selectedLen; c++) {
    const cell = document.getElementById(`cell-${currentRow}-${c}`);
    if (cell) {
      cell.textContent = currentInput[c] || '';
      cell.className = 'cell' + (currentInput[c] ? ' filled' : '');
    }
  }
}

// ===== SUBMIT GUESS =====
function submitGuess() {
  if (currentInput.length !== selectedLen) {
    shakeRow(currentRow);
    showToast(`${selectedLen} harf kiriting!`);
    return;
  }

  attempts++;
  document.getElementById('attempt-counter').textContent = attempts + ' urinish';

  const result = evaluateGuess(currentInput, targetWord);
  revealRow(currentRow, currentInput, result);
  updateKeyboard(currentInput, result);

  const won = result.every(r => r === 'correct');

  setTimeout(() => {
    if (won) {
      stats.played++;
      stats.wins++;
      stats.streak++;
      saveStats();
      showResult(true, attempts);
    } else {
      currentRow++;
      currentInput = '';
      // Expand grid if needed
      if (currentRow >= document.querySelectorAll('.grid-row').length) {
        addGridRow(currentRow);
      }
    }
  }, selectedLen * 120 + 200);
}

function addGridRow(rowIndex) {
  const grid = document.getElementById('grid');
  const row = document.createElement('div');
  row.className = 'grid-row';
  row.id = `row-${rowIndex}`;
  for (let c = 0; c < selectedLen; c++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.id = `cell-${rowIndex}-${c}`;
    row.appendChild(cell);
  }
  grid.appendChild(row);
  // Scroll to bottom
  setTimeout(() => row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
}

// ===== EVALUATE =====
function evaluateGuess(guess, target) {
  const result = Array(selectedLen).fill('absent');
  const targetArr = target.split('');
  const guessArr = guess.split('');
  const used = Array(selectedLen).fill(false);

  // First pass: correct
  for (let i = 0; i < selectedLen; i++) {
    if (guessArr[i] === targetArr[i]) {
      result[i] = 'correct';
      used[i] = true;
    }
  }

  // Second pass: present
  for (let i = 0; i < selectedLen; i++) {
    if (result[i] === 'correct') continue;
    for (let j = 0; j < selectedLen; j++) {
      if (!used[j] && guessArr[i] === targetArr[j]) {
        result[i] = 'present';
        used[j] = true;
        break;
      }
    }
  }

  return result;
}

// ===== REVEAL ROW =====
function revealRow(row, guess, result) {
  for (let c = 0; c < selectedLen; c++) {
    const cell = document.getElementById(`cell-${row}-${c}`);
    if (!cell) continue;
    setTimeout(() => {
      cell.className = 'cell ' + result[c];
      cell.textContent = guess[c];
      if (tg) tg.HapticFeedback?.impactOccurred('light');
    }, c * 120);
  }
}

// ===== UPDATE KEYBOARD =====
function updateKeyboard(guess, result) {
  const priority = { correct: 3, present: 2, absent: 1 };
  for (let i = 0; i < selectedLen; i++) {
    const letter = guess[i];
    const cur = keyStates[letter];
    if (!cur || priority[result[i]] > priority[cur]) {
      keyStates[letter] = result[i];
    }
  }

  document.querySelectorAll('.kb-key').forEach(btn => {
    const k = btn.dataset.key;
    if (keyStates[k]) {
      btn.className = 'kb-key' + (k === '⌫' || k === '↵' ? ' wide' : '') + ' ' + keyStates[k];
    }
  });
}

// ===== RESULT =====
function showResult(won, tries) {
  const overlay = document.getElementById('overlay');
  document.getElementById('ov-emoji').textContent = won ? (tries <= 3 ? '🔥' : '🎉') : '😔';
  document.getElementById('ov-title').textContent = won ? (tries === 1 ? 'Ajoyib!' : tries <= 3 ? 'Zo\'r!' : 'Yaxshi!') : 'Keyingi safar!';
  document.getElementById('ov-word').innerHTML = `So'z: <strong>${targetWord}</strong>`;
  document.getElementById('ov-tries').textContent = won ? `${tries} urinishda topdingiz` : `Javob: ${targetWord}`;
  overlay.classList.remove('hidden');
  gameOver = true;
  if (tg) tg.HapticFeedback?.notificationOccurred(won ? 'success' : 'error');
}

// ===== HINT =====
function showHint() {
  if (gameOver) return;
  // Reveal a random unguessed letter
  const revealed = new Set(
    Object.keys(keyStates).filter(k => keyStates[k] === 'correct' || keyStates[k] === 'present')
  );
  const unrevealed = targetWord.split('').filter(l => !revealed.has(l));
  if (unrevealed.length === 0) {
    showToast('Barcha harflar ma\'lum!');
    return;
  }
  const hint = unrevealed[Math.floor(Math.random() * unrevealed.length)];
  showHintToast(`💡 So'zda "${hint}" harfi bor`);
}

// ===== HELPERS =====
function shakeRow(row) {
  const rowEl = document.getElementById(`row-${row}`);
  if (!rowEl) return;
  rowEl.querySelectorAll('.cell').forEach(c => {
    c.classList.remove('shake');
    void c.offsetWidth;
    c.classList.add('shake');
  });
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 1800);
}

let hintTimer;
function showHintToast(msg) {
  const t = document.getElementById('hint-toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => t.classList.add('hidden'), 2500);
}

function saveStats() {
  localStorage.setItem('wordle_stats', JSON.stringify(stats));
  updateStatsUI();
}

// ===== INIT =====
updateStatsUI();
