// Unit tests for Dhaka Zoo BD. Run: node tests/test.mjs
// Exits 0 only if all pass.
// data.js is a classic browser script (file:// cannot load ES modules),
// so load it in a vm context with a fake window.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(
  readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'data.js'), 'utf8'),
  ctx);
const { ZOO, CATEGORIES, ANIMALS, ROUTES, TIPS, CHECKLIST, QUIZ, I18N,
  hoursFor, isOpenDay, openStatus, ticketTotal, bnDigits } = ctx.window.DhakaZooData;

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

// ZOO facts
check('ZOO: opened 1974-06-23', ZOO.opened === '1974-06-23');
check('ZOO: 186 acres / 75 ha', ZOO.areaAcres === 186 && ZOO.areaHectares === 75);
check('ZOO: ~2150 animals, 191 species', ZOO.animalsApprox === 2150 && ZOO.speciesApprox === 191);
check('ZOO: entry 50, museum 10, student half, under-2 free',
  ZOO.entryAdult === 50 && ZOO.entryMuseum === 10 && ZOO.studentDiscount === 0.5 && ZOO.underTwoFree === true);

// hoursFor
check('hours: July (summer) 9-18', (() => { const h = hoursFor(new Date(2026, 6, 15)); return h.open === 9 && h.close === 18 && h.season === 'summer'; })());
check('hours: January (winter) 8-17', (() => { const h = hoursFor(new Date(2026, 0, 15)); return h.open === 8 && h.close === 17 && h.season === 'winter'; })());
check('hours: April boundary is summer', hoursFor(new Date(2026, 3, 1)).season === 'summer');
check('hours: October boundary is summer', hoursFor(new Date(2026, 9, 31)).season === 'summer');
check('hours: November boundary is winter', hoursFor(new Date(2026, 10, 1)).season === 'winter');
check('hours: March boundary is winter', hoursFor(new Date(2026, 2, 31)).season === 'winter');

// isOpenDay / openStatus
check('open day: Monday open', isOpenDay(new Date(2026, 11, 7))); // 7 Dec 2026 is Monday
check('open day: Sunday closed', !isOpenDay(new Date(2026, 11, 6))); // 6 Dec 2026 is Sunday
check('open day: Sunday + public holiday open', isOpenDay(new Date(2026, 11, 6), true));
check('status: Sunday -> closed-day', openStatus(new Date(2026, 11, 6, 12)).status === 'closed-day');
check('status: Monday 12:00 summer -> open-now', openStatus(new Date(2026, 6, 13, 12)).status === 'open-now');
check('status: Monday 07:00 summer -> opens-later', openStatus(new Date(2026, 6, 13, 7)).status === 'opens-later');
check('status: Monday 19:00 summer -> closed-hours', openStatus(new Date(2026, 6, 13, 19)).status === 'closed-hours');
check('status: Monday 12:00 winter -> open-now', openStatus(new Date(2026, 0, 12, 12)).status === 'open-now');
check('status: Monday 18:00 winter -> closed-hours', openStatus(new Date(2026, 0, 12, 18)).status === 'closed-hours');

// ticketTotal
check('tickets: 2 adults = 100', ticketTotal({ adults: 2 }).total === 100);
check('tickets: 2 adults + museum = 120', ticketTotal({ adults: 2, museum: true }).total === 120);
check('tickets: 1 student = 25 (half)', ticketTotal({ students: 1 }).total === 25);
check('tickets: 3 children under 2 = 0', ticketTotal({ children: 3 }).total === 0);
check('tickets: 2 adults + 2 students + 1 child + museum = 200',
  ticketTotal({ adults: 2, students: 2, children: 1, museum: true }).total === 200);
check('tickets: negatives clamped to 0', ticketTotal({ adults: -2, students: -1 }).total === 0);
check('tickets: non-numeric ignored', ticketTotal({ adults: 'x' }).total === 0);
check('tickets: museum fee counts children too',
  ticketTotal({ adults: 1, children: 2, museum: true }).museum === 30);

// animals
check('ANIMALS: 24 entries', ANIMALS.length === 24);
check('ANIMALS: unique ids', new Set(ANIMALS.map((a) => a.id)).size === 24);
check('ANIMALS: all bilingual + fact', ANIMALS.every((a) => a.en && a.bn && a.factEn && a.factBn));
check('ANIMALS: categories only mammal/bird/reptile',
  ANIMALS.every((a) => ['mammal', 'bird', 'reptile'].includes(a.cat)));
check('ANIMALS: includes tiger, elephant, giraffe, crocodile',
  ['tiger', 'elephant', 'giraffe', 'croc'].every((id) => ANIMALS.some((a) => a.id === id)));
check('ANIMALS: 17 mammals, 5 birds, 2 reptiles',
  ANIMALS.filter((a) => a.cat === 'mammal').length === 17
  && ANIMALS.filter((a) => a.cat === 'bird').length === 5
  && ANIMALS.filter((a) => a.cat === 'reptile').length === 2);
check('CATEGORIES: all/mammal/bird/reptile bilingual',
  CATEGORIES.length === 4 && CATEGORIES.every((c) => c.en && c.bn));

// routes / tips / checklist
check('ROUTES: 3 routes, metro mentions Mirpur 10',
  ROUTES.length === 3 && ROUTES[0].enDetail.includes('Mirpur 10'));
check('ROUTES: all bilingual with time + cost',
  ROUTES.every((r) => r.en && r.bn && r.enDetail && r.bnDetail && r.timeEn && r.costEn));
check('TIPS: 8 tips, includes Sunday + 186 acres',
  TIPS.length === 8 && TIPS.some((x) => x.en.includes('Sunday')) && TIPS.some((x) => x.en.includes('186 acres')));
check('CHECKLIST: 12 unique ids, bilingual',
  CHECKLIST.length === 12 && new Set(CHECKLIST.map((c) => c.id)).size === 12
  && CHECKLIST.every((c) => c.en && c.bn));

// quiz
check('QUIZ: 8 questions x 4 options, valid answers, facts present',
  QUIZ.length === 8 && QUIZ.every((q) =>
    q.optionsEn.length === 4 && q.optionsBn.length === 4
    && q.answer >= 0 && q.answer < 4 && q.factEn && q.factBn && q.qEn && q.qBn));
check('QUIZ: answers match verified facts (1974, 186 acres, tiger, Sunday, 50, winter 8-5, 2150/191, botanical garden)',
  QUIZ[0].optionsEn[QUIZ[0].answer] === '23 June 1974'
  && QUIZ[1].optionsEn[QUIZ[1].answer].includes('186 acres')
  && QUIZ[2].optionsEn[QUIZ[2].answer] === 'Royal Bengal Tiger'
  && QUIZ[3].optionsEn[QUIZ[3].answer] === 'Sunday'
  && QUIZ[4].optionsEn[QUIZ[4].answer] === '৳50'
  && QUIZ[5].optionsEn[QUIZ[5].answer] === '8:00 AM – 5:00 PM'
  && QUIZ[6].optionsEn[QUIZ[6].answer].includes('2,150')
  && QUIZ[7].optionsEn[QUIZ[7].answer] === 'National Botanical Garden');

// i18n + digits
const enKeys = Object.keys(I18N.en), bnKeys = Object.keys(I18N.bn);
check('i18n: en/bn identical key sets',
  enKeys.length === bnKeys.length && enKeys.every((k) => bnKeys.includes(k)));
check('i18n: all values non-empty',
  enKeys.every((k) => I18N.en[k] && I18N.bn[k]));
check('bnDigits: 2150 -> ২১৫০', bnDigits(2150) === '২১৫০');
check('bnDigits: 50 -> ৫০, keeps ৳', bnDigits('৳50') === '৳৫০');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
