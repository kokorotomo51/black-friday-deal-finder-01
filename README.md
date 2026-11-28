# Deal Lantern — Black Friday deal finder

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kokorotomo51/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kokorotomo51/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Entry for the [make.fun bounty: Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).

Deal Lantern is a static deal-finder site: real Black Friday and Cyber Monday
deals, each with its product, store, store link, sale price, usual price,
discount and the time its price was checked — searchable and filterable by
category, store and discount, with an honest signal on every deal for whether
it is really a deal. It runs in a browser from static files with no network
request, on desktop and on a phone.

## How the deals were checked

Every price on the board was read from a deals roundup that names the store
and shows both prices, on 28 November 2026 (Black Friday weekend). Each deal
records when its price was checked and where it was read. No product, store,
price or link on the board comes from anywhere else, and store links go to
the store's own search page for the exact product.

The verdict on each deal is the board's own reading of the evidence: **New
low** where a source said the price had never been lower, **Strong price**
for a deep cut off a stable usual price, **Routine sale** for a real but
small cut.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's vendored library.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `app/` — the site itself: `index.html`, `styles.css`, and the JavaScript
  split by job (`data.js` holds the checked deals, `filters.js` the
  search/filter/sort, `render.js` the board and deal views, `main.js` the
  wiring). No build step, no network loads.
- `screenshots/` — renders of the site's own code in a browser: the board,
  a deal page, a phone-size board, and a filtered board.

## Run it

Serve `app/` with any static server and open `index.html`, or:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22.18 or later. Standard library only.
