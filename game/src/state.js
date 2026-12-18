// Match rules: best of three duels against the Warden.
// Each turn you get 3 energy and a fresh hand of 5. Two combo rules reward
// planning a hand instead of playing cards one by one:
//  - Resonance: the second card of a suit in one turn is +3 stronger.
//  - Ignition: an Ember card played while the Warden is poisoned burns off
//    half its poison as bonus damage (poison is consumed).
// Poison ticks at the start of the victim's turn and ignores block.
import { buildDeck, seededRng, shuffle } from "./cards.js";
import { chooseIntent } from "./ai.js";

export const PLAYER_HP = 38;
export const WARDEN_HP = [100, 114, 128]; // per duel: the rematch is harder
export const ENERGY = 3;
export const HAND_SIZE = 5;

export function newMatch(seed = Math.floor(Math.random() * 1e9)) {
  const state = {
    seed, rng: seededRng(seed), screen: "title",
    wins: 0, losses: 0, duel: 0, round: 1, log: [], lastPlay: null,
  };
  startDuel(state);
  return state;
}

export function startDuel(state) {
  state.player = { hp: PLAYER_HP, maxHp: PLAYER_HP, block: 0, poison: 0 };
  state.warden = { hp: WARDEN_HP[state.duel], maxHp: WARDEN_HP[state.duel], block: 0, poison: 0 };
  state.deck = buildDeck(state.rng);
  state.discard = [];
  state.hand = [];
  state.energy = ENERGY;
  state.round = 1;
  state.playedSuits = {};
  state.log = [`Duel ${state.duel + 1}: first to 0 HP falls. Win 2 duels to take the match.`];
  drawCards(state, HAND_SIZE);
  state.intent = chooseIntent(state);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.deck.length) {
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
    }
    if (state.deck.length && state.hand.length < 8) state.hand.push(state.deck.pop());
  }
}

function hurt(target, amount) {
  const absorbed = Math.min(target.block, amount);
  target.block -= absorbed;
  target.hp = Math.max(0, target.hp - (amount - absorbed));
  return amount - absorbed;
}

export function canPlay(state, card) {
  return state.screen === "duel" && card.cost <= state.energy;
}

export function playCard(state, uid) {
  const index = state.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return null;
  const card = state.hand[index];
  if (!canPlay(state, card)) return null;
  state.hand.splice(index, 1);
  state.discard.push(card);
  state.energy -= card.cost;

  const resonance = (state.playedSuits[card.suit] || 0) >= 1;
  state.playedSuits[card.suit] = (state.playedSuits[card.suit] || 0) + 1;
  const bonus = resonance ? 3 : 0;
  const events = [];

  if (card.kind === "damage") {
    let total = card.value + bonus;
    if (state.warden.poison > 0) {
      const ignite = Math.ceil(state.warden.poison / 2);
      state.warden.poison -= ignite;
      total += ignite;
      events.push(`Ignition burns ${ignite} poison for +${ignite} damage!`);
    }
    const dealt = hurt(state.warden, total);
    events.push(`${card.name} hits for ${total}${resonance ? " (Resonance +3)" : ""} — ${dealt} through block.`);
  } else if (card.kind === "block") {
    state.player.block += card.value + bonus;
    events.push(`${card.name}: +${card.value + bonus} block${resonance ? " (Resonance +3)" : ""}.`);
  } else if (card.kind === "poison") {
    state.warden.poison += card.value + (resonance ? 2 : 0);
    events.push(`${card.name}: Warden poisoned +${card.value + (resonance ? 2 : 0)} (now ${state.warden.poison}).`);
  } else if (card.kind === "draw") {
    const heal = card.heal + (resonance ? 2 : 0);
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
    drawCards(state, card.value);
    events.push(`${card.name}: draw ${card.value}, mend ${heal}.`);
  }
  state.log.push(...events);
  state.lastPlay = { card, events };
  checkDuelEnd(state);
  return card;
}

export function endTurn(state) {
  if (state.screen !== "duel") return;
  state.discard.push(...state.hand);
  state.hand = [];

  // Poison ticks on the Warden before it acts; it ignores block.
  if (state.warden.poison > 0) {
    state.warden.hp = Math.max(0, state.warden.hp - state.warden.poison);
    state.log.push(`Poison ticks: Warden takes ${state.warden.poison}.`);
    state.warden.poison = Math.max(0, state.warden.poison - 1);
    if (checkDuelEnd(state)) return;
  }

  const intent = state.intent;
  if (intent.kind === "strike") {
    const dealt = hurt(state.player, intent.value);
    state.log.push(`Warden strikes ${intent.value} — ${dealt} through your block.`);
  } else if (intent.kind === "venom") {
    state.player.poison += intent.value;
    state.log.push(`Warden venom: you are poisoned +${intent.value} (now ${state.player.poison}).`);
  } else if (intent.kind === "mend") {
    state.warden.hp = Math.min(state.warden.maxHp, state.warden.hp + intent.value);
    if (intent.cleanse) state.warden.poison = 0;
    state.log.push(`Warden mends ${intent.value}${intent.cleanse ? " and cleanses poison" : ""}.`);
  } else if (intent.kind === "guard") {
    state.warden.block += intent.value;
    const dealt = hurt(state.player, intent.strike);
    state.log.push(`Warden guards +${intent.value} block and strikes ${intent.strike} (${dealt} through).`);
  }
  if (checkDuelEnd(state)) return;

  // Your poison ticks, your block fades, a new hand is dealt.
  if (state.player.poison > 0) {
    state.player.hp = Math.max(0, state.player.hp - state.player.poison);
    state.log.push(`Your poison ticks for ${state.player.poison}.`);
    state.player.poison = Math.max(0, state.player.poison - 1);
    if (checkDuelEnd(state)) return;
  }
  state.player.block = 0;
  state.warden.block = Math.floor(state.warden.block / 2);
  state.energy = ENERGY;
  state.playedSuits = {};
  state.round += 1;
  drawCards(state, HAND_SIZE);
  state.intent = chooseIntent(state);
}

function checkDuelEnd(state) {
  if (state.warden.hp <= 0) {
    state.wins += 1;
    state.screen = state.wins >= 2 ? "victory" : "duel-won";
    state.log.push(state.wins >= 2 ? "The Warden falls. Match won!" : "Duel won! One more takes the match.");
    return true;
  }
  if (state.player.hp <= 0) {
    state.losses += 1;
    state.screen = state.losses >= 2 ? "defeat" : "duel-lost";
    state.log.push(state.losses >= 2 ? "You fall. The Warden keeps the gate." : "Duel lost. The Warden grows stronger…");
    return true;
  }
  return false;
}

export function nextDuel(state) {
  state.duel = Math.min(2, state.wins + state.losses);
  state.screen = "duel";
  startDuel(state);
}
