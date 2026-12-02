# core-harvest-arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/wangzongfu951-blip/core-harvest-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/wangzongfu951-blip/core-harvest-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Core Harvest: Shard Storm is a one-screen arcade game. You fly a harvest drone with the keyboard, aim with the mouse, blast coral shards that split into smaller pieces, and grab amber cores for score. Cores taken near shards pay a risk bonus and build a chain multiplier, each wave sends more and faster shards, and three lives stand between you and the game-over screen. The game is plain static files under game/ with no network requests, and main.ts hands it in with the vendored make.fun library.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. To produce the hand-in output locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dwta2gf2&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
