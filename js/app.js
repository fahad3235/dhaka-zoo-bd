(function () {
'use strict';
// Dhaka Zoo BD — app logic. Offline, localStorage only, no network.
// Classic script (file:// cannot load ES modules); data comes from window.
const { ZOO, CATEGORIES, ANIMALS, ROUTES, TIPS, CHECKLIST, QUIZ, I18N,
  hoursFor, isOpenDay, openStatus, ticketTotal, bnDigits } = window.DhakaZooData;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const STORE_KEY = 'dhaka-zoo-bd-v1';
const DEFAULT_STATE = {
  lang: 'en', tab: 'animals', query: '', cat: 'all', favsOnly: false,
  favs: [], checked: [], quizBest: 0, holiday: false,
  calc: { adults: 2, children: 0, students: 0, museum: false },
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...parsed,
      calc: { ...DEFAULT_STATE.calc, ...(parsed.calc || {}) } };
  } catch { return structuredClone(DEFAULT_STATE); }
}

function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

const t = (key) => I18N[state.lang][key] || I18N.en[key] || key;
const fmt = (n) => state.lang === 'bn' ? bnDigits(n) : String(n);
const money = (n) => '৳' + fmt(n.toLocaleString('en-US'));
const pick = (obj, enKey, bnKey) => state.lang === 'bn' ? obj[bnKey] : obj[enKey];

// ---------- i18n / static labels ----------
function applyI18n() {
  document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $('#langBtn').textContent = t('langBtn');
  $('#holidayLabel').textContent = t('holidayLabel');
  $('#holidayNote').textContent = t('holidayNote');
  $('#addrLabel').textContent = t('addressLabel');
  $('#zooAddr').textContent = state.lang === 'bn' ? ZOO.addressBn : ZOO.addressEn;
  $('#statAnimals').textContent = fmt(ZOO.animalsApprox) + ' ' + t('statsAnimals');
  $('#statSpecies').textContent = fmt(ZOO.speciesApprox) + ' ' + t('statsSpecies');
  $('#statAcres').textContent = fmt(ZOO.areaAcres) + ' ' + t('statsAcres');
  $('#statOpened').textContent = t('statsOpened');
}

// ---------- tabs ----------
function setTab(tab) {
  state.tab = tab; save();
  $$('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + tab));
  if (tab === 'plan') renderPlan();
  if (tab === 'mine') renderMine();
}

// ---------- animals ----------
function visibleAnimals() {
  const q = state.query.trim().toLowerCase();
  return ANIMALS.filter((a) => {
    if (state.cat !== 'all' && a.cat !== state.cat) return false;
    if (state.favsOnly && !state.favs.includes(a.id)) return false;
    if (!q) return true;
    return a.en.toLowerCase().includes(q) || a.bn.includes(state.query.trim())
      || a.id.includes(q);
  });
}

function renderAnimals() {
  const list = visibleAnimals();
  $('#animalCount').textContent = fmt(list.length) + ' ' + t('animalsFound');
  const grid = $('#animalGrid');
  if (!list.length) {
    grid.innerHTML = '<p class="empty">' + t('noResults') + '</p>';
    return;
  }
  grid.innerHTML = list.map((a) => {
    const fav = state.favs.includes(a.id);
    const cat = CATEGORIES.find((c) => c.id === a.cat);
    return '<article class="card" data-id="' + a.id + '">'
      + '<div class="card-top"><h3>' + pick(a, 'en', 'bn') + '</h3>'
      + '<button class="fav-btn" data-fav="' + a.id + '" aria-label="' + (fav ? t('unfav') : t('fav')) + '">'
      + (fav ? '★' : '☆') + '</button></div>'
      + '<p class="latin">' + a.en + (state.lang === 'bn' ? ' · ' + a.bn : '') + '</p>'
      + '<p class="fact">' + pick(a, 'factEn', 'factBn') + '</p>'
      + '<span class="chip">' + pick(cat, 'en', 'bn') + '</span></article>';
  }).join('');
  $$('#animalGrid [data-fav]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.fav;
    state.favs = state.favs.includes(id)
      ? state.favs.filter((x) => x !== id)
      : [...state.favs, id];
    save(); renderAnimals();
  }));
}

function renderCatChips() {
  $('#catChips').innerHTML = CATEGORIES.map((c) =>
    '<button class="chip-btn' + (state.cat === c.id ? ' active' : '') + '" data-cat="' + c.id + '">'
    + pick(c, 'en', 'bn') + '</button>').join('');
  $$('#catChips [data-cat]').forEach((b) => b.addEventListener('click', () => {
    state.cat = b.dataset.cat; save(); renderCatChips(); renderAnimals();
  }));
  const fb = $('#favsOnlyBtn');
  fb.textContent = '★ ' + t('favsOnly');
  fb.classList.toggle('active', state.favsOnly);
}

// ---------- plan ----------
function renderPlan() {
  const now = new Date();
  const st = openStatus(now, state.holiday);
  const h = hoursFor(now);
  const badge = $('#openBadge');
  if (st.status === 'open-now') {
    badge.textContent = '● ' + t('openNow');
    badge.className = 'badge open';
  } else if (st.status === 'opens-later') {
    badge.textContent = t('opensLater') + ' ' + fmt(h.open) + ':00';
    badge.className = 'badge soon';
  } else if (st.status === 'closed-day') {
    badge.textContent = t('closedDay');
    badge.className = 'badge closed';
  } else {
    badge.textContent = t('closedNow');
    badge.className = 'badge closed';
  }
  $('#hoursToday').textContent = t('hoursToday') + ': ' + fmt(h.open) + ':00 – ' + fmt(h.close) + ':00';
  $('#summerHours').textContent = t('summerHours');
  $('#winterHours').textContent = t('winterHours');
  $('#closedSun').textContent = t('closedSun');
  $('#holidayChk').checked = state.holiday;

  $('#routesList').innerHTML = ROUTES.map((r) =>
    '<article class="card"><h3>' + pick(r, 'en', 'bn') + '</h3>'
    + '<p>' + pick(r, 'enDetail', 'bnDetail') + '</p>'
    + '<p class="meta">⏱ ' + pick(r, 'timeEn', 'timeBn') + ' · ' + pick(r, 'costEn', 'costBn') + '</p></article>').join('');

  $('#tipsList').innerHTML = TIPS.map((x) => '<li>' + pick(x, 'en', 'bn') + '</li>').join('');

  renderCalc();
}

function renderCalc() {
  const c = state.calc;
  $('#calcAdults').value = c.adults;
  $('#calcChildren').value = c.children;
  $('#calcStudents').value = c.students;
  $('#calcMuseum').checked = c.museum;
  const res = ticketTotal(c);
  $('#calcEntry').textContent = t('entry') + ': ' + money(res.entry);
  $('#calcMuseumFee').textContent = t('museumFee') + ': ' + money(res.museum);
  $('#calcTotal').textContent = t('total') + ': ' + money(res.total);
  $('#priceNote').textContent = t('priceNote');
}

function bindCalc() {
  const read = () => {
    state.calc.adults = Math.max(0, Math.floor(Number($('#calcAdults').value) || 0));
    state.calc.children = Math.max(0, Math.floor(Number($('#calcChildren').value) || 0));
    state.calc.students = Math.max(0, Math.floor(Number($('#calcStudents').value) || 0));
    state.calc.museum = $('#calcMuseum').checked;
    save(); renderCalc();
  };
  ['calcAdults', 'calcChildren', 'calcStudents'].forEach((id) =>
    $('#' + id).addEventListener('input', read));
  $('#calcMuseum').addEventListener('change', read);
}

// ---------- quiz ----------
let quiz = null; // {i, score, answered}

function startQuiz() {
  quiz = { i: 0, score: 0, answered: false };
  renderQuiz();
}

function renderQuiz() {
  const box = $('#quizBox');
  if (!quiz) {
    box.innerHTML = '<button id="quizStartBtn" class="primary">' + t('quizStart') + '</button>'
      + (state.quizBest > 0 ? '<p class="meta">' + t('best') + ': ' + fmt(state.quizBest) + '/' + fmt(QUIZ.length) + '</p>' : '');
    $('#quizStartBtn').addEventListener('click', startQuiz);
    return;
  }
  if (quiz.i >= QUIZ.length) {
    const best = Math.max(state.quizBest, quiz.score);
    state.quizBest = best; save();
    box.innerHTML = '<p class="result">' + t('score') + ': ' + fmt(quiz.score) + '/' + fmt(QUIZ.length) + '</p>'
      + '<p class="meta">' + t('best') + ': ' + fmt(best) + '/' + fmt(QUIZ.length) + '</p>'
      + '<button id="quizAgainBtn" class="primary">' + t('again') + '</button>';
    $('#quizAgainBtn').addEventListener('click', startQuiz);
    return;
  }
  const q = QUIZ[quiz.i];
  const opts = state.lang === 'bn' ? q.optionsBn : q.optionsEn;
  box.innerHTML = '<p class="meta">' + t('questionOf') + ' ' + fmt(quiz.i + 1) + ' ' + t('of') + ' ' + fmt(QUIZ.length) + '</p>'
    + '<h3>' + (state.lang === 'bn' ? q.qBn : q.qEn) + '</h3>'
    + '<div class="options">' + opts.map((o, idx) =>
      '<button class="opt" data-opt="' + idx + '">' + o + '</button>').join('') + '</div>'
    + '<div id="quizFeedback"></div>';
  $$('#quizBox .opt').forEach((b) => b.addEventListener('click', () => answerQuiz(Number(b.dataset.opt))));
}

function answerQuiz(idx) {
  if (!quiz || quiz.answered) return;
  quiz.answered = true;
  const q = QUIZ[quiz.i];
  const ok = idx === q.answer;
  if (ok) quiz.score++;
  $$('#quizBox .opt').forEach((b) => {
    const i = Number(b.dataset.opt);
    if (i === q.answer) b.classList.add('right');
    else if (i === idx) b.classList.add('wrong');
    b.disabled = true;
  });
  $('#quizFeedback').innerHTML = '<p class="' + (ok ? 'good' : 'bad') + '">'
    + (ok ? t('correct') : t('wrong')) + '</p><p class="fact">'
    + (state.lang === 'bn' ? q.factBn : q.factEn) + '</p>'
    + '<button id="quizNextBtn" class="primary">' + (quiz.i + 1 >= QUIZ.length ? t('finish') : t('next')) + '</button>';
  $('#quizNextBtn').addEventListener('click', () => {
    quiz.i++; quiz.answered = false; renderQuiz();
  });
}

// ---------- my visit ----------
function renderMine() {
  const done = state.checked.length;
  $('#checkCount').textContent = fmt(done) + '/' + fmt(CHECKLIST.length);
  $('#checkList').innerHTML = CHECKLIST.map((c) =>
    '<li><label><input type="checkbox" data-check="' + c.id + '"'
    + (state.checked.includes(c.id) ? ' checked' : '') + '> '
    + pick(c, 'en', 'bn') + '</label></li>').join('');
  $$('#checkList [data-check]').forEach((cb) => cb.addEventListener('change', () => {
    const id = cb.dataset.check;
    state.checked = cb.checked
      ? [...new Set([...state.checked, id])]
      : state.checked.filter((x) => x !== id);
    save(); renderMine();
  }));
  $('#favCount').textContent = fmt(state.favs.length);
  $('#favList').innerHTML = state.favs.length
    ? state.favs.map((id) => {
        const a = ANIMALS.find((x) => x.id === id);
        return a ? '<li>' + pick(a, 'en', 'bn') + '</li>' : '';
      }).join('')
    : '<li class="meta">—</li>';
  $('#bestScore').textContent = fmt(state.quizBest) + '/' + fmt(QUIZ.length);
}

// ---------- data tools ----------
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dhaka-zoo-bd-data.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.favs) || !Array.isArray(parsed.checked)) {
        throw new Error('invalid shape');
      }
      state = { ...structuredClone(DEFAULT_STATE), ...parsed,
        calc: { ...DEFAULT_STATE.calc, ...(parsed.calc || {}) } };
      save(); renderAll();
      $('#dataMsg').textContent = t('importOk');
    } catch {
      $('#dataMsg').textContent = t('importBad');
    }
  };
  reader.readAsText(file);
}

function eraseAll() {
  const ans = prompt(t('eraseConfirm'));
  if (ans === 'DELETE') {
    localStorage.removeItem(STORE_KEY);
    state = structuredClone(DEFAULT_STATE);
    quiz = null;
    renderAll();
  }
}

// ---------- boot ----------
function renderAll() {
  applyI18n();
  renderCatChips();
  renderAnimals();
  renderPlan();
  renderQuiz();
  renderMine();
  setTab(state.tab);
}

document.addEventListener('DOMContentLoaded', () => {
  $$('.tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('#langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    save(); renderAll();
  });
  $('#searchInput').addEventListener('input', (e) => {
    state.query = e.target.value; save(); renderAnimals();
  });
  $('#favsOnlyBtn').addEventListener('click', () => {
    state.favsOnly = !state.favsOnly; save(); renderCatChips(); renderAnimals();
  });
  $('#holidayChk').addEventListener('change', (e) => {
    state.holiday = e.target.checked; save(); renderPlan();
  });
  bindCalc();
  $('#resetChecklistBtn').addEventListener('click', () => {
    state.checked = []; save(); renderMine();
  });
  $('#exportBtn').addEventListener('click', exportData);
  $('#importFile').addEventListener('change', (e) => {
    if (e.target.files[0]) importData(e.target.files[0]);
    e.target.value = '';
  });
  $('#eraseBtn').addEventListener('click', eraseAll);
  renderAll();
});

})();
