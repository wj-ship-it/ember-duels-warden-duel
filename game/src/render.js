// Rendering: one function paints the whole table from state. Cards are big,
// colour- and shape-coded by suit, and readable at thumbnail size.
import { SUITS } from "./cards.js";
import { INTENT_ICON } from "./ai.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function hpBar(who, label) {
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  const chips = [
    who.block > 0 ? `<span class="chip block">⛨ ${who.block} block</span>` : "",
    who.poison > 0 ? `<span class="chip poison">☠ ${who.poison} poison</span>` : "",
  ].join("");
  return `<div class="fighter">
    <div class="fighter-head"><span class="fighter-name">${label}</span>
      <span class="hp-num">${who.hp} / ${who.maxHp} HP</span>${chips}</div>
    <div class="hp-track"><div class="hp-fill ${pct <= 30 ? "low" : ""}" style="width:${pct}%"></div></div>
  </div>`;
}

function cardHtml(card, index, playable, resonanceReady) {
  const suit = SUITS[card.suit];
  const big = card.kind === "draw" ? `+${card.value}` : card.value;
  return `<button class="card suit-${card.suit} ${playable ? "" : "unplayable"}"
      data-uid="${card.uid}" style="--suit:${suit.color}" ${playable ? "" : "disabled"}
      aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="card-top"><span class="cost">${card.cost}</span>
      <span class="suit-glyph">${suit.glyph}</span></span>
    <span class="card-value">${big}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-verb">${suit.name} · ${suit.verb}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${resonanceReady ? `<span class="resonance">Resonance +3</span>` : ""}
    <span class="card-key">${index + 1}</span>
  </button>`;
}

function overlay(state) {
  if (state.screen === "title") {
    return `<div class="overlay"><div class="panel title-panel">
      <div class="flame">◆</div><h1>EMBER DUELS</h1>
      <p class="tagline">Read the Warden's intent. Spend 3 energy. Win 2 duels.</p>
      <div class="legend">
        ${Object.values(SUITS).map((s) => `<span style="--suit:${s.color}"><b>${s.glyph}</b> ${s.name} — ${s.verb}</span>`).join("")}
      </div>
      <p class="rules">Second card of a suit each turn gains <b>Resonance +3</b>.
        Ember played on a poisoned Warden <b>Ignites</b> half its poison as bonus damage.
        Poison ignores block — and the Warden adapts: wall up and it turns to venom,
        poison it hard and it mends and cleanses.</p>
      <button class="big-btn" data-action="start">⚔ Start the duel</button>
      <p class="hint">Click cards or press 1–8 · Space ends turn · R restarts</p>
    </div></div>`;
  }
  const endScreens = {
    "duel-won": ["DUEL WON", "The Warden staggers back — but returns stronger.", "Next duel"],
    "duel-lost": ["DUEL LOST", "You are driven from the gate. One more loss ends the match.", "Next duel"],
    victory: ["🏆 VICTORY", `Match won ${state.wins}–${state.losses} in duel ${state.duel + 1}. The gate is yours.`, "Play again"],
    defeat: ["💀 DEFEAT", `Match lost ${state.wins}–${state.losses}. The Warden keeps the gate… this time.`, "Try again"],
  };
  const end = endScreens[state.screen];
  if (!end) return "";
  return `<div class="overlay"><div class="panel end-panel ${state.screen}">
    <h1>${end[0]}</h1><p class="tagline">${end[1]}</p>
    <p class="score-line">You ${state.wins} — ${state.losses} Warden · Round ${state.round}</p>
    <button class="big-btn" data-action="${state.screen.startsWith("duel") ? "next" : "restart"}">${end[2]}</button>
  </div></div>`;
}

export function render(state, root) {
  const intent = state.intent;
  const orbs = [0, 1, 2].map((i) => `<span class="orb ${i < state.energy ? "full" : ""}"></span>`).join("");
  const backs = Array.from({ length: 5 }, () => `<span class="card-back">◆</span>`).join("");
  root.innerHTML = `
  <header>
    <div class="brand">◆ EMBER DUELS</div>
    <div class="match-score">DUEL ${state.duel + 1} · YOU ${state.wins} — ${state.losses} WARDEN · ROUND ${state.round}</div>
    <button class="ghost-btn" data-action="restart">↻ Restart</button>
  </header>
  <section class="warden-row">
    <div class="avatar warden-avatar">♜</div>
    <div class="warden-main">${hpBar(state.warden, "THE WARDEN")}
      <div class="intent intent-${intent.kind}">${INTENT_ICON[intent.kind]} Intent: ${esc(intent.label)}</div>
    </div>
    <div class="opp-hand" aria-label="Warden's hand">${backs}</div>
  </section>
  <section class="table-mid">
    <div class="pile">🂠 Deck<br><b>${state.deck.length}</b></div>
    <div class="log">${state.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join("")}</div>
    <div class="pile">Discard<br><b>${state.discard.length}</b></div>
  </section>
  <section class="player-row">
    <div class="avatar player-avatar">♞</div>
    <div class="player-main">${hpBar(state.player, "YOU")}
      <div class="energy-row"><span>Energy</span>${orbs}
        <button class="end-btn" data-action="end" ${state.screen === "duel" ? "" : "disabled"}>End turn ⏎</button>
      </div>
    </div>
  </section>
  <section class="hand">
    ${state.hand.map((c, i) => cardHtml(c, i, state.screen === "duel" && c.cost <= state.energy,
      (state.playedSuits[c.suit] || 0) >= 1)).join("") || `<div class="empty-hand">No cards — end your turn.</div>`}
  </section>
  ${overlay(state)}`;
}
