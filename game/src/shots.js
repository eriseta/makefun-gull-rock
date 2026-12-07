// shots.js — the staged scenes behind ?shot=start|play|puzzle|end, listed in shots.json.
// Each one sets a real mid-story state of the actual game (flags, inventory, positions and a
// spoken line), so the screenshots are honest renders of the game's own code at the moments a
// player would see: the opening, a chat with Pesto with two objects in the strip, the lamp about
// to be filled with the oil can in hand, and the lamp lit at the end.

import { OPENING, CAT_LINES } from './story.js';

function speakNow(dialogue, line) {
  dialogue.queue = [];
  dialogue.current = line;
  dialogue.shown = line.text.length;
  dialogue.onDone = null;
}

export function stageShot(name, game) {
  const { state, dialogue } = game;
  const f = state.flags;
  if (name === 'play') {
    f.hasKey = true;
    f.hasMatches = true;
    f.catTalks = 1;
    state.inventory = ['key', 'matches'];
    state.mina.x = 640;
    state.mina.targetX = 640;
    speakNow(dialogue, CAT_LINES.key[0]);
  } else if (name === 'puzzle') {
    f.hasKey = true;
    f.cabinetOpen = true;
    f.hasOil = true;
    f.hasMatches = true;
    state.inventory = ['key', 'oilcan', 'matches'];
    state.selected = 'oilcan';
    state.mina.x = 716;
    state.mina.targetX = 716;
    state.mina.face = -1;
    speakNow(dialogue, { who: 'Mina', text: 'The tank is dry and the boat is close. Pour steady, Mina — the oil can goes on the great lamp.' });
  } else if (name === 'end') {
    f.hasKey = true;
    f.cabinetOpen = true;
    f.hasOil = true;
    f.hasMatches = true;
    f.lampFilled = true;
    f.lampLit = true;
    f.catTalks = 2;
    state.inventory = ['key', 'matches'];
    state.mina.x = 792;
    state.mina.targetX = 792;
    state.mina.face = -1;
    speakNow(dialogue, { who: 'Mina', text: 'There she burns. Gull Rock is awake again — the mail boat is safe past the rocks.' });
  } else {
    // start (and any unknown name): the opening moment, first line already spoken.
    state.mina.x = 350;
    speakNow(dialogue, OPENING[0]);
  }
}
