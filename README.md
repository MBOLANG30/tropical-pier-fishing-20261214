# tropical-pier-fishing-20261214

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/MBOLANG30/tropical-pier-fishing-20261214/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/MBOLANG30/tropical-pier-fishing-20261214/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tropical Pier Tycoon** — a bright, sunny fishing game that plays offline in a desktop browser. Cast from a colourful boardwalk pier into turquoise water full of visible fish: hold to charge the cast (further reaches the Coral Reef ×1.5 and the Deep Blue ×2.2), tap the instant the bite "!" pops, then fight the fish home by holding and releasing to keep the tension needle in the green while it surges and leaps out of the water. Every catch is counted — CATCH #N, species, kilograms, coins, rarity — across ten original species from Silver Sardine to the Legendary Golden Koi. Spend the day's coins in the tackle shop (rod, line, lure, bait), review the catch log, and beat the 600-coin goal before the day timer runs out. Keyboard and mouse, synthesized WebAudio sound, zero network requests, everything drawn from code on one 1280×720 canvas.

## Run it

```sh
# play: serve the game folder with any static server, then open it
python3 -m http.server 8080 --directory game
# hand in: copy game/ + screenshots/ to an output dir and write dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: hold SPACE / mouse to charge, release to cast · tap on the bite to strike · hold & release to reel · B shop · L log · H help · P pause · M mute · R restart.

---

<sub>Entered on [make.fun](https://make.fun/?ref=witty-wren-74&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
