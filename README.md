# Gobble Dash — A Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Pcwhatsapp/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Pcwhatsapp/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete turkey escape game that runs offline in a desktop browser from static files. You are the turkey, and the farmer wants Thanksgiving dinner. Run from the farmyard through the barn to the kitchen, jump the fences, hay bales, the oven and the carving knives, duck under the hanging blade, grab corn for points — and reach the woods at 1500 m before the farmer catches you. Three lives, a chase that never lets up, and a speed that keeps climbing. All art is drawn in code and all sound is synthesised; nothing loads over the network.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Space / ↑ / Click — jump · S / ↓ — duck under the hanging knife · P — pause · R — restart · M — sound

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rt8kdhf9&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
