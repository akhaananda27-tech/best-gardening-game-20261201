# 🌻 Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/akhaananda27-tech/best-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/akhaananda27-tech/best-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser from static files — no network, keyboard + mouse. Built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) (join via [my referral](https://make.fun/r/jfeejy4f)).

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No build step, no network requests.

- **Plant** — pick a seed (keys `1–4` or click a seed in the inventory), then click an empty soil plot.
- **Water** — grab the watering can (`W`), click a planted plot. Watered soil grows a full stage a day; dry soil grows half as fast. The can holds 12 water — click the **pond** to refill it free.
- **Harvest** — when a crop shows READY, pick it with the harvest hand (`H`). It lands in the basket and sells at once for coins.
- **End the day** — `Space` or the End Day button. Crops grow overnight and the calendar turns.

## The gardening loop

- **4 crops, 4 schedules:** Carrot (2 days), Tomato (3), Sunflower (3), Pumpkin (4) — each with its own seed price and sale price.
- **Growth stages you can see:** seed → sprout → growing → mature, drawn on every bed.
- **Seasons pass:** Spring → Summer → Autumn → Winter, 5 days each. A crop in its loved season grows faster and yields **double**; in its hated season it crawls. Winter slows everything down — plan ahead.
- **The calendar is always on screen:** the current season, the day of the season, days left, and which crops are in season now.
- **The inventory is always on screen:** seeds per crop, the harvest basket, coins, and the season harvest goal (10 crops).
- **Money matters:** harvests pay coins, coins buy seeds at the market stall. Spend on the crop the season rewards.

## Files

- `game/` — the playable game: `index.html`, `styles.css`, `src/` (config, state, garden actions, renderer, input, screenshots presets, audio)
- `screenshots/` — 4 real renders of the game's own code (spring planting, summer growth, autumn harvest, winter overview)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

Run the hand-in program from any directory:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
