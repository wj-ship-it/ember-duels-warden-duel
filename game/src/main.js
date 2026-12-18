// Wiring: input (mouse + keyboard), tiny WebAudio bleeps, screenshot staging.
// ?shot=title|duel|victory|defeat renders a fixed mid-match state so the
// entry screenshots are real renders of exactly what a player sees.
import { newMatch, playCard, endTurn, nextDuel } from "./state.js";
import { render } from "./render.js";
import { CARD_TYPES } from "./cards.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
let state = newMatch(Number(params.get("seed")) || undefined);
let audio = null;

function bleep(freq, ms = 90, type = "triangle") {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + ms / 1000);
  } catch { /* sound is decoration; never break the game for it */ }
}
const SUIT_FREQ = { ember: 220, tide: 330, thorn: 262, star: 523 };

function paint() { render(state, root); }

function act(action) {
  if (action === "start") { state.screen = "duel"; bleep(392, 140); }
  else if (action === "next") { nextDuel(state); bleep(392, 140); }
  else if (action === "restart") { state = newMatch(); state.screen = "duel"; bleep(330, 120); }
  else if (action === "end") { endTurn(state); bleep(174, 120, "sine"); }
  paint();
}

root.addEventListener("click", (event) => {
  const cardEl = event.target.closest("[data-uid]");
  const actionEl = event.target.closest("[data-action]");
  if (cardEl && !cardEl.disabled) {
    const card = playCard(state, Number(cardEl.dataset.uid));
    if (card) bleep(SUIT_FREQ[card.suit]);
    if (state.screen === "victory") [523, 659, 784].forEach((f, i) => setTimeout(() => bleep(f, 180), i * 130));
    paint();
  } else if (actionEl) act(actionEl.dataset.action);
});

document.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    if (state.screen === "title") act("start");
    else if (state.screen.startsWith("duel-")) act("next");
    else if (state.screen === "duel") act("end");
    else act("restart");
  } else if (event.key >= "1" && event.key <= "8") {
    const card = state.hand[Number(event.key) - 1];
    if (card && playCard(state, card.uid)) { bleep(SUIT_FREQ[card.suit]); paint(); }
  } else if (event.key.toLowerCase() === "r") act("restart");
});

// Stage a readable mid-match table for screenshots (still the real renderer).
function stageShot(kind) {
  state = newMatch(20261218);
  const pick = (id) => ({ ...CARD_TYPES.find((c) => c.id === id), uid: 9000 + id.length * 7 + id.charCodeAt(0) });
  state.hand = [pick("inferno"), pick("bulwark"), pick("venom"), pick("constellation"), pick("flame")];
  state.player = { hp: 27, maxHp: 38, block: 9, poison: 2 };
  state.warden = { hp: 63, maxHp: 100, block: 0, poison: 5 };
  state.wins = 1; state.losses = 0; state.round = 4; state.energy = 3;
  state.playedSuits = { ember: 1 };
  state.intent = { kind: "strike", value: 16, heavy: true, label: "Heavy strike 16" };
  state.log = [
    "Venom Bloom: Warden poisoned +4 (now 5).",
    "Poison ticks: Warden takes 5.",
    "Warden is winding up a heavy strike — block, mend, or ignite its poison?",
  ];
  if (kind === "title") state.screen = "title";
  else if (kind === "duel") state.screen = "duel";
  else if (kind === "victory") { state.screen = "victory"; state.wins = 2; state.duel = 1; state.warden.hp = 0; }
  else if (kind === "defeat") { state.screen = "defeat"; state.losses = 2; state.duel = 2; state.player.hp = 0; }
}

const shot = params.get("shot");
if (shot) stageShot(shot);
paint();
