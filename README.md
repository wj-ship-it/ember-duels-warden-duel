# ember-duels-warden-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wj-ship-it/ember-duels-warden-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wj-ship-it/ember-duels-warden-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Ember Duels** — a card duel against the Warden. Read its telegraphed intent,
spend 3 energy a turn, and combine four suits: Ember strikes, Tide guards,
Thorn poisons, Star draws and mends. The second card of a suit each turn gains
Resonance +3; Ember played on a poisoned Warden Ignites half its poison as
bonus damage. The Warden adapts — wall up and it turns to venom, poison it
hard and it mends and cleanses. Win 2 duels to take the match; each rematch
the Warden returns with more health.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000
```

Mouse clicks cards; number keys 1–8 play by position; Space ends the turn;
R restarts. Source is split by job: `game/src/cards.js` (card definitions),
`state.js` (match rules), `ai.js` (the Warden), `render.js` (the table),
`main.js` (input, sound, screenshot staging).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
