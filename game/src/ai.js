// The Warden: a readable opponent. It telegraphs one intent per turn and
// adapts to what you are doing, so every intent has a counter you can plan.
//  - Heavy poison on it  -> it mends and cleanses instead of striking.
//  - A big wall of block -> it switches to venom, which ignores block.
//  - Below half health   -> it enrages: strikes hit harder, mends less.
export function chooseIntent(state) {
  const { warden, player, round, rng } = state;
  const tier = state.duel; // 0,1,2 — later duels hit harder
  const enraged = warden.hp <= warden.maxHp / 2;
  const roll = rng();

  if (warden.poison >= 6 && roll < 0.75) {
    return { kind: "mend", value: 10 + tier * 3, cleanse: true,
      label: `Mend ${10 + tier * 3} + cleanse poison` };
  }
  if (player.block >= 10 && roll < 0.7) {
    return { kind: "venom", value: 3 + tier,
      label: `Venom ${3 + tier} poison (ignores block)` };
  }
  if (warden.hp <= warden.maxHp * 0.35 && roll < 0.3) {
    return { kind: "mend", value: 6 + tier * 2, cleanse: false,
      label: `Mend ${6 + tier * 2}` };
  }
  if (roll < 0.22) {
    return { kind: "guard", value: 10 + tier * 4,
      label: `Guard +${10 + tier * 4} block, then strike ${5 + tier * 2}` , strike: 5 + tier * 2};
  }
  if (roll < 0.42) {
    return { kind: "venom", value: 2 + tier + (round > 4 ? 1 : 0),
      label: `Venom ${2 + tier + (round > 4 ? 1 : 0)} poison (ignores block)` };
  }
  const heavy = roll > 0.85;
  const base = heavy ? 19 : 13;
  const value = base + tier * 3 + (enraged ? 3 : 0) + Math.floor(round / 4);
  return { kind: "strike", value, heavy,
    label: `${heavy ? "Heavy strike" : "Strike"} ${value}` };
}

export const INTENT_ICON = { strike: "⚔", venom: "☠", mend: "✚", guard: "⛨" };
