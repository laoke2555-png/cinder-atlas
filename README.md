# cinder-atlas

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/laoke2555-png/cinder-atlas/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/laoke2555-png/cinder-atlas/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Cinder Atlas** — a roguelike deckbuilder in a burning atlas. Mira, an ember
cartographer, charts a branching road of battles, elites, campfires, shops,
mysteries and treasure across 9 floors to face the Atlas Warden on the last
page. Draft from 24 cards (multi-hit, AoE, Burn, Vulnerable, Weak, Strength,
plating, energy tricks), read every enemy's intent bubble before it strikes,
collect relics and potions, upgrade at campfires, thin your deck at the shop —
and when you die, the atlas reshuffles into a new road and a new deck.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. No build step, no
network requests, no dependencies — plain canvas and synthesised WebAudio.

Controls: click a card (or keys 1–9), then click a target if it asks for one;
Space / END TURN ends the turn; D shows your deck, H help, M mute, Esc cancels.
Add `?seed=anything` for a reproducible run, `?shot=battle|map|reward|boss`
for the deterministic screenshot states.

## Layout

- `game/index.html` — the page and its frame
- `game/src/cards.js` — 24 cards, relics, potions, enemies and their intents
- `game/src/random.js` — seeded RNG (every run is reproducible)
- `game/src/state.js` — run state, branching map generation, combat rules
- `game/src/render.js` — all canvas drawing: HUD, cards, creatures, screens
- `game/src/input.js` — mouse and keyboard, click zones into rules
- `game/src/audio.js` — synthesised sound, no audio files
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — entry point wiring it together
- `main.ts` — hands `game/` + `screenshots/` in with a dossier

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
