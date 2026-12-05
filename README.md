# Dhaka Zoo BD 🦁

Offline bilingual (English / বাংলা) visitor guide to the **Bangladesh National Zoo, Mirpur, Dhaka** — animals, ticket calculator, opening hours, how to get there, a visit checklist and a quiz. No account, no network, no server: everything runs in the browser and all personal data stays in `localStorage`.

> Factory run **#545** — 2026-12-05, 17:00 slot. Status: **PUBLISHED_AND_VERIFIED** (repo + live Pages site, see below).

- **Live site:** https://fahad3235.github.io/dhaka-zoo-bd/
- **Repo:** https://github.com/fahad3235/dhaka-zoo-bd

## The zoo, in brief

- Opened to the public at Mirpur on **23 June 1974** (the collection began in 1950 at the High Court premises).
- About **186 acres (75 hectares)**, including two lakes covering 13 hectares.
- Around **2,150 animals from 191 species**; the Royal Bengal Tiger is the star attraction.
- **Hours:** summer (Apr–Oct) 9:00 AM – 6:00 PM; winter (Nov–Mar) 8:00 AM – 5:00 PM. **Closed every Sunday** (open if Sunday is a public holiday).
- **Tickets:** ৳50 per person over 2 years old; under-2 free; students pay half with an institution ID card; animal museum ৳10. *Prices are typical — confirm at the gate; sources differ.*

## Features

1. **Animal directory** — 24 animals with English + Bangla names and a one-line fact; live search (English, Bangla or id), category filter (Mammals / Birds / Reptiles), favourites (★, persisted).
2. **Open-now status** — computed from the real clock: open now / opens later / closed, with today's hours and the Sunday rule (a "public holiday today" toggle re-opens Sundays).
3. **Ticket calculator** — adults, students (half price), children under 2 (free), optional museum tickets; totals in ৳ with Bengali digits in Bangla mode.
4. **How to get there** — 3 routes (MRT-6 to Mirpur 10 + rickshaw, CNG / ride-hailing, bus) with time and cost ranges, plus 8 visitor tips.
5. **Visit checklist** — 12 items, persisted across reloads, with progress count and reset.
6. **Quiz** — 8 questions about the zoo (opening date, size, tiger, Sunday closure, ticket, winter hours, animal count, Botanical Garden), shuffled-free with per-answer facts and a persisted best score.
7. **EN / বাংলা toggle** — persisted, with Bengali digits throughout.
8. **Data tools** — JSON export / import (strict validation) and typed-`DELETE` erase-all.

## Stack

- Plain HTML + CSS + JavaScript (classic scripts, no build step, no dependencies).
- `localStorage` only; **zero network requests** (verified in smoke tests).
- Tests: Node unit tests (`tests/test.mjs`) + headless-Chrome CDP smoke tests (`tests/smoke.mjs`, Playwright-cached `headless_shell`).

## Run locally

```bash
# any static server, e.g.
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` directly — the app uses classic scripts precisely so it works from `file://` (ES modules are CORS-blocked there).

## Testing

```bash
node tests/test.mjs        # 44 unit tests
node tests/smoke.mjs 1280  # 42 headless-Chrome checks @ 1280x800
node tests/smoke.mjs 390   # 42 headless-Chrome checks @ 390x844
```

See [TEST_RESULTS.md](TEST_RESULTS.md) for the full verified results and the sources behind every zoo fact.

## Limitations

- No live data: hours, prices and animal counts are the verified figures as of 2026-12-05 and can change — the app says so on the ticket calculator and footer.
- Ticket prices in online sources conflict (৳30 vs ৳50 for adult entry); the app uses ৳50, the figure in the most sources including a November 2026 check, and labels it "typical — confirm at the gate".
- Animal facts are general species traits, not claims about individual animals at the zoo.
- The public-holiday toggle is manual — the app has no holiday calendar.
- No map: routes are text directions only.

## License

MIT — free to use and adapt.
