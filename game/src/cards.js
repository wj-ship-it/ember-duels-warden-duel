// Card definitions for Ember Duels: four suits, each with one clear job.
// Ember strikes, Tide guards, Thorn poisons over time, Star draws and mends.
export const SUITS = {
  ember: { name: "Ember", glyph: "◆", color: "#ff7a3c", verb: "Strike" },
  tide: { name: "Tide", glyph: "●", color: "#38b6d3", verb: "Guard" },
  thorn: { name: "Thorn", glyph: "▲", color: "#7ac74f", verb: "Poison" },
  star: { name: "Star", glyph: "★", color: "#f2c94c", verb: "Draw + Mend" },
};

// kind: damage | block | poison | draw (draw also heals by `heal`)
export const CARD_TYPES = [
  { id: "spark", suit: "ember", name: "Spark Jab", cost: 0, kind: "damage", value: 3, copies: 3, text: "Deal 3 damage." },
  { id: "flame", suit: "ember", name: "Flame Arc", cost: 1, kind: "damage", value: 7, copies: 4, text: "Deal 7 damage." },
  { id: "inferno", suit: "ember", name: "Inferno", cost: 2, kind: "damage", value: 13, copies: 2, text: "Deal 13 damage." },
  { id: "ripple", suit: "tide", name: "Ripple", cost: 0, kind: "block", value: 4, copies: 3, text: "Gain 4 block." },
  { id: "bulwark", suit: "tide", name: "Bulwark", cost: 1, kind: "block", value: 9, copies: 4, text: "Gain 9 block." },
  { id: "tsunami", suit: "tide", name: "Tsunami Wall", cost: 2, kind: "block", value: 16, copies: 1, text: "Gain 16 block." },
  { id: "barb", suit: "thorn", name: "Barb", cost: 0, kind: "poison", value: 2, copies: 3, text: "Apply 2 poison." },
  { id: "venom", suit: "thorn", name: "Venom Bloom", cost: 1, kind: "poison", value: 4, copies: 3, text: "Apply 4 poison." },
  { id: "nightshade", suit: "thorn", name: "Nightshade", cost: 2, kind: "poison", value: 7, copies: 1, text: "Apply 7 poison." },
  { id: "glimmer", suit: "star", name: "Glimmer", cost: 0, kind: "draw", value: 1, heal: 1, copies: 3, text: "Draw 1, mend 1." },
  { id: "constellation", suit: "star", name: "Constellation", cost: 1, kind: "draw", value: 2, heal: 3, copies: 3, text: "Draw 2, mend 3." },
  { id: "supernova", suit: "star", name: "Supernova", cost: 2, kind: "draw", value: 3, heal: 5, copies: 1, text: "Draw 3, mend 5." },
];

let uid = 0;
export function buildDeck(rng) {
  const deck = [];
  for (const type of CARD_TYPES) {
    for (let i = 0; i < type.copies; i++) deck.push({ ...type, uid: ++uid });
  }
  return shuffle(deck, rng);
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deterministic RNG so a seed always deals the same match (screenshots, tests).
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
