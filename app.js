const cards = [...document.querySelectorAll('[data-step]')];
const noButton = document.querySelector('[data-action="no"]');
const dateInput = document.querySelector('#date');
const timeInput = document.querySelector('#time');
const state = { date: '', time: '', food: '' };
let dodgeCount = 0;
let secretTapCount = 0;
let secretTapTimer;

dateInput.min = new Date().toISOString().slice(0, 10);

function show(step) {
  cards.forEach(card => card.classList.toggle('hidden', card.dataset.step !== step));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (step === 'finish') launchConfetti();
}

function launchConfetti() {
  const container = document.querySelector('#confetti');
  if (!container || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  container.replaceChildren();
  const colors = ['#ff5cae', '#ff91c8', '#ffd84d', '#87d9ff', '#a7ff67', '#b69cff'];
  for (let index = 0; index < 42; index += 1) {
    const piece = document.createElement('i');
    const launcher = 28 + (index % 3) * 22;
    piece.style.setProperty('--origin', `${launcher + Math.random() * 8 - 4}%`);
    piece.style.setProperty('--burst-x', `${Math.random() * 280 - 140}px`);
    piece.style.setProperty('--peak', `${-(230 + Math.random() * 300)}px`);
    piece.style.setProperty('--drift', `${Math.random() * 100 - 50}px`);
    piece.style.setProperty('--delay', `${Math.random() * .55}s`);
    piece.style.setProperty('--duration', `${2.5 + Math.random() * 1.5}s`);
    piece.style.setProperty('--spin', `${360 + Math.random() * 720}deg`);
    piece.style.setProperty('--color', colors[index % colors.length]);
    container.append(piece);
  }
  window.setTimeout(() => container.replaceChildren(), 5000);
}

function dodge() {
  const compact = matchMedia('(max-width: 620px)').matches;
  const spots = compact
    ? [[206,-54,3],[236,-118,-2],[154,-82,2],[220,-20,-4],[154,0,0]]
    : [[254,-54,3],[354,-76,-2],[292,-138,2],[214,-34,-4],[190,0,0]];
  const labels = [
    'no 🐾',
    '不要哇 🙈',
    '点不到吧 😌',
    '再想想嘛 🥺',
    '选项删掉啦 💅',
    '按钮请假啦 🏖️',
    '手滑不算哦 🤭',
    '别追我呀 🏃',
  ];
  const [left, top, angle] = spots[dodgeCount % spots.length];
  noButton.style.cssText = `left:${left}px;top:${top}px;transform:rotate(${angle}deg)`;
  noButton.textContent = labels[dodgeCount % labels.length];
  dodgeCount += 1;
}

document.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'yes') show('surprise');
  if (action === 'continue') show('date');
  if (action === 'no') { event.preventDefault(); dodge(); }
  if (action === 'restart') {
    Object.assign(state,{date:'',time:'',food:''});
    closeSecret();
    show('invite');
  }
  if (action === 'close-secret') closeSecret();
});
noButton.addEventListener('pointerenter', dodge);

document.querySelector('#secretHearts').addEventListener('click', event => {
  secretTapCount += 1;
  clearTimeout(secretTapTimer);
  event.currentTarget.classList.remove('secret-tap');
  void event.currentTarget.offsetWidth;
  event.currentTarget.classList.add('secret-tap');
  if (secretTapCount >= 3) {
    secretTapCount = 0;
    const surprise = document.querySelector('#secretSurprise');
    surprise.classList.add('show');
    surprise.setAttribute('aria-hidden', 'false');
    document.querySelector('[data-step="finish"]').classList.add('secret-open');
    launchConfetti();
    return;
  }
  secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 1300);
});

function closeSecret() {
  clearTimeout(secretTapTimer);
  secretTapCount = 0;
  const surprise = document.querySelector('#secretSurprise');
  surprise.classList.remove('show');
  surprise.setAttribute('aria-hidden', 'true');
  document.querySelector('[data-step="finish"]').classList.remove('secret-open');
}

const timeToggle = document.querySelector('#timeToggle');
const timeGrid = document.querySelector('#timeGrid');

function setTimePicker(open) {
  timeGrid.classList.toggle('hidden', !open);
  timeToggle.classList.toggle('open', open);
  timeToggle.setAttribute('aria-expanded', String(open));
}

function showNudge(fieldSelector, nudgeSelector) {
  const field = document.querySelector(fieldSelector);
  const nudge = document.querySelector(nudgeSelector);
  field.classList.remove('invalid');
  nudge.classList.remove('show');
  void field.offsetWidth;
  field.classList.add('invalid');
  nudge.classList.add('show');
  window.setTimeout(() => {
    field.classList.remove('invalid');
    nudge.classList.remove('show');
  }, 2200);
}

timeToggle.addEventListener('click', () => {
  const willOpen = timeGrid.classList.contains('hidden');
  setTimePicker(willOpen);
  if (willOpen) timeGrid.focus();
});

document.querySelector('#timeGrid').addEventListener('click', event => {
  const option = event.target.closest('[data-time]');
  if (!option) return;
  timeInput.value = option.dataset.time;
  document.querySelector('.time-picker').classList.remove('invalid');
  document.querySelector('#timeNudge').classList.remove('show');
  document.querySelectorAll('[data-time]').forEach(item => {
    const selected = item === option;
    item.classList.toggle('selected', selected);
    item.setAttribute('aria-checked', String(selected));
  });
  document.querySelector('#timeLabel').textContent = timeInput.value;
  setTimePicker(false);
  timeToggle.focus();
});

document.addEventListener('click', event => {
  if (!event.target.closest('.time-picker')) setTimePicker(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    setTimePicker(false);
    timeToggle.focus();
  }
});

document.querySelector('#dateForm').addEventListener('submit', event => {
  event.preventDefault();
  const missingDate = !dateInput.value;
  const missingTime = !timeInput.value;
  if (missingDate) showNudge('.date-field', '#dateNudge');
  if (missingTime) showNudge('.time-picker', '#timeNudge');
  if (missingDate || missingTime) return;
  state.date = dateInput.value;
  state.time = timeInput.value;
  show('food');
});

dateInput.addEventListener('change', () => {
  document.querySelector('.date-field').classList.remove('invalid');
  document.querySelector('#dateNudge').classList.remove('show');
});

document.querySelector('#foods').addEventListener('click', event => {
  const option = event.target.closest('[data-food]');
  if (!option) return;
  document.querySelectorAll('[data-food]').forEach(item => item.classList.toggle('selected', item === option));
  if (option.dataset.food === 'other') {
    document.querySelector('#customForm').classList.remove('hidden');
    document.querySelector('#customFood').focus();
  } else finish(option.dataset.food);
});

document.querySelector('#customForm').addEventListener('submit', event => {
  event.preventDefault();
  const value = document.querySelector('#customFood').value.trim();
  if (!value) {
    showNudge('.custom-food-field', '#foodNudge');
    document.querySelector('#customFood').focus();
    return;
  }
  finish(value);
});

document.querySelector('#customFood').addEventListener('input', event => {
  if (!event.target.value.trim()) return;
  document.querySelector('.custom-food-field').classList.remove('invalid');
  document.querySelector('#foodNudge').classList.remove('show');
});

function finish(food) {
  state.food = food;
  const localDate = new Date(`${state.date}T00:00:00`);
  const dateText = `${localDate.getMonth() + 1}月${localDate.getDate()}日`;
  const summary = document.querySelector('#summary');
  const planLine = document.createElement('span');
  const promiseLine = document.createElement('span');
  planLine.className = 'summary-line';
  promiseLine.className = 'summary-line';
  planLine.textContent = `${dateText} · ${state.time} · ${food}`;
  promiseLine.textContent = '你带好胃口 · 我带好路线';
  summary.replaceChildren(planLine, promiseLine);
  document.querySelector('#menuDate').textContent = dateText;
  document.querySelector('#menuTime').textContent = state.time;
  document.querySelector('#menuFood').textContent = food;
  setTimeout(() => show('finish'), 220);
}
