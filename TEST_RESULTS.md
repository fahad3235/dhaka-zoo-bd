# TEST_RESULTS.md — Dhaka Zoo BD (run #545, 2026-12-05)

## Ground truth (verified 2026-12-05 by web search)

| Fact | Source |
|---|---|
| Opened to the public at Mirpur 23 June 1974; began 1950 at High Court premises | ghurifiri.bd; tourtoday.com.bd; rbspropertybd.com |
| ~186 acres (75 ha); two lakes covering 13 ha | tourtoday.com.bd; ghurifiri.bd; kothayki.com |
| ~2,150 animals, 191 species; Royal Bengal Tiger main attraction | tourtoday.com.bd; ghurifiri.bd; kothayki.com; plizio.com |
| Summer (Apr–Oct) 9:00 AM–6:00 PM; winter (Nov–Mar) 8:00 AM–5:00 PM; closed Sundays (open on public holidays) | tourtoday.com.bd; ghurifiri.bd; dristi360.com (Nov 2026 check) |
| Entry ৳50 (over 2), under-2 free, students half with ID, museum ৳10 | ghurifiri.bd; kothayki.com; rbspropertybd.com; dristi360.com |
| Chiriyakhana Road, Mirpur 1, Dhaka 1216; next to National Botanical Garden; run by Ministry of Fisheries and Livestock | kothayki.com; dristi360.com |
| MRT-6 to Mirpur 10 station, then rickshaw/bus ~3 km west to the zoo gate | dristi360.com |
| Museum holds ~240 stuffed birds and animals | tourtoday.com.bd; ghurifiri.bd |

**Known conflict, handled honestly:** one source (touristplaces.com.bd) lists entry at ৳30 and museum at ৳5; the majority, including the November 2026 check, list ৳50 / ৳10. The app uses ৳50 / ৳10 and labels prices "typical — confirm at the gate". A clearly wrong claim in one source ("renamed 5 Feb 1905") was dropped entirely.

## Unit tests — `node tests/test.mjs`

**44/44 PASS**, 0 failures:
- ZOO facts: opened 1974-06-23, 186 acres / 75 ha, 2150 animals / 191 species, entry 50 / museum 10 / student half / under-2 free
- hoursFor: summer/winter + all four season boundaries (Apr 1, Oct 31, Nov 1, Mar 31)
- isOpenDay / openStatus: Monday open, Sunday closed, Sunday + public holiday open, opens-later / closed-hours / open-now in both seasons
- ticketTotal: 2 adults = 100; + museum = 120; 1 student = 25; 3 children = 0; mixed family + museum = 200; negatives clamped; non-numeric ignored; museum fee counts children too
- ANIMALS: 24 entries, unique ids, all bilingual with facts, 17 mammals / 5 birds / 2 reptiles, includes tiger/elephant/giraffe/crocodile
- ROUTES: 3 routes, metro mentions Mirpur 10, all bilingual with time + cost
- TIPS: 8 tips, includes Sunday + 186 acres; CHECKLIST: 12 unique ids, bilingual
- QUIZ: 8 questions × 4 options, valid answers, facts present; every answer matches a verified fact (1974, 186 acres, tiger, Sunday, ৳50, winter 8–5, 2,150/191, Botanical Garden)
- i18n: en/bn identical key sets, all non-empty; bnDigits (2150→২১৫০, ৳50→৳৫০)

## Headless-Chrome smoke — `node tests/smoke.mjs`

**42/42 PASS @ 1280×800 and 42/42 @ 390×844** (raw CDP, headless_shell-1187, file://), 0 console/page errors, 0 failed requests, 0 network requests:
- Page title / h1 / tagline / stats (2,150 / 191 / 186); tab + export/import/erase buttons labelled
- Animals: 24 cards (tiger, giraffe, crocodile present); search "tiger" → 1 card; Birds filter → 5 cards; favourite ★ toggles and shows as 1 in My Visit
- Plan: open badge shows a real status; December hours are winter 8:00–17:00; summer/winter lines; Sunday-closure note; default calc ৳100; 2 adults + 2 students + museum = ৳190; 3 routes (metro mentions Mirpur 10); 8 tips
- Quiz: 4 options; correct answer → "Correct!" with the 1974 fact; advances to Question 2 of 8
- Checklist: 12 items, tick 2 → 2/12, persists across reload; favourite survives reload
- Erase-all (prompt auto-answered DELETE): saved favs + checklist cleared, count resets to 0/12
- BN toggle: Bengali tagline, Bengali digits in counts, button flips to "English"
- No horizontal overflow at either width; zero console errors / failed / network requests at end

## Repairs

1. **App bug — ES modules blocked over file://:** `index.html` loaded `app.js` as `type="module"` importing `data.js`; Chrome CORS-blocks module imports from `file://`, so the page rendered empty (0 animal cards). Converted to classic scripts (`window.DhakaZooData` namespace) — the same pattern as run #544 — and unit tests now load `data.js` via `node:vm`.
2. **App bug — global `const` collision:** classic scripts share the global lexical scope, so `const ZOO` in `data.js` collided with the destructured `const ZOO` in `app.js` ("Identifier 'ZOO' has already been declared"). Wrapped `app.js` in an IIFE.
3. **Test bug — favicon 404s:** two `net::ERR_FAILED` (one per navigation) from the missing favicon. Added `<link rel="icon" href="data:,">`.
4. **Test bug — `const i` redeclared across `Runtime.evaluate` calls:** top-level `const` persists across CDP evaluations in the same realm. Wrapped the evals in IIFEs.
5. **Test expectation — ticket math:** expected ৳205 for 2 adults + 2 students + museum; correct total is ৳190 (100 + 50 + 40). Fixed the expectation; app was right.
6. **Test expectation — erase-all:** expected `localStorage` key to be `null`, but `renderAll()` → `setTab()` re-saves the default state. Changed the check to assert saved favs + checklist are empty; app behaviour is correct.
