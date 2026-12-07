// puzzles.js — the room's hotspots and everything that happens when Mina uses them: the whole
// puzzle chain lives here. Find the brass key in the coat, unlock the oil cabinet, take the oil
// can, fill the great lamp, then strike a match — with a wrong-use line for the combinations
// that make sense to try and a general one for the rest. The words are in story.js.

import {
  KEEPER, COAT_FIRST, COAT_AGAIN, CABINET_LOCKED, CABINET_UNLOCK, CABINET_OPEN,
  MATCHES_FIRST, MATCHES_AGAIN, LOGBOOK_EARLY, LOGBOOK_LATE, WINDOW_LINES, WINDOW_LIT,
  LAMP_DRY, LAMP_FILL, LAMP_FILLED, LAMP_LIGHT, CAT_LINES, WRONG_USE, ENDING,
} from './story.js';
import { sfx } from './sound.js';

const TAKE_OIL = [
  { who: KEEPER, text: 'The oil can, full and heavy. One careful pour and the lamp can drink.' },
];
const LAMP_LIT_LINE = [
  { who: KEEPER, text: 'She burns steady and bright, the way she has for sixty years. Goodnight, rocks.' },
];

export const HOTSPOTS = [
  { id: 'window', name: 'the Storm Window', verb: 'Look through', x: 236, y: 84, w: 248, h: 244, standX: 362 },
  { id: 'coat', name: "Mina's Storm Coat", verb: 'Search', x: 82, y: 158, w: 100, h: 280, standX: 200 },
  { id: 'lamp', name: 'the Great Lamp', verb: 'Examine', x: 576, y: 116, w: 218, h: 356, standX: 700 },
  { id: 'cabinet', name: 'the Oil Cabinet', verb: 'Open', x: 1046, y: 276, w: 176, h: 282, standX: 1092 },
  { id: 'matches', name: 'the Matchbox', verb: 'Take', x: 288, y: 408, w: 90, h: 50, standX: 336 },
  { id: 'logbook', name: 'the Light Log', verb: 'Read', x: 424, y: 406, w: 98, h: 54, standX: 452 },
  { id: 'cat', name: 'Pesto the Cat', verb: 'Talk to', x: 830, y: 516, w: 148, h: 84, standX: 856 },
];

/** The hotspot under (x, y), or null. Later entries win where small props sit on big ones. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const s = HOTSPOTS[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

function give(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Which of Pesto's moods fits the moment: he comments on the furthest step Mina has reached. */
function catStage(state) {
  const f = state.flags;
  if (f.lampLit) return 'lit';
  if (f.lampFilled) return 'light';
  if (f.hasOil) return 'fill';
  if (f.cabinetOpen || f.hasKey) return f.cabinetOpen ? 'oil' : 'key';
  return 'start';
}

/** Use the object in Mina's hand on a hotspot. Returns true when the pairing meant anything. */
export function useSelectedOn(game, spot) {
  const { state, dialogue } = game;
  const item = state.selected;
  if (!item) return false;
  const f = state.flags;
  const pair = `${item}:${spot.id}`;

  if (pair === 'key:cabinet') {
    state.selected = null;
    if (f.cabinetOpen) { dialogue.say(CABINET_OPEN); return true; }
    f.cabinetOpen = true;
    sfx.thunk();
    dialogue.say(CABINET_UNLOCK);
    return true;
  }
  if (pair === 'oilcan:lamp') {
    state.selected = null;
    if (f.lampFilled) { dialogue.say(LAMP_FILLED); return true; }
    f.lampFilled = true;
    state.inventory = state.inventory.filter((id) => id !== 'oilcan');
    sfx.pour();
    dialogue.say(LAMP_FILL);
    return true;
  }
  if (pair === 'matches:lamp') {
    state.selected = null;
    if (f.lampLit) { dialogue.say(LAMP_LIT_LINE); return true; }
    if (!f.lampFilled) { dialogue.say(WRONG_USE.matchesOnDryLamp); return true; }
    f.lampLit = true;
    sfx.strike();
    dialogue.say([...LAMP_LIGHT, ...ENDING], () => {
      state.ended = true;
      sfx.chime();
    });
    return true;
  }
  if (pair === 'key:lamp') { dialogue.say(WRONG_USE.keyOnLamp); return true; }
  if (pair === 'key:cat') { dialogue.say(WRONG_USE.keyOnCat); return true; }
  if (pair === 'oilcan:cat') { dialogue.say(WRONG_USE.oilOnCat); return true; }
  dialogue.say(WRONG_USE.generic);
  return true;
}

/** A plain click on a hotspot, with empty hands. */
export function interact(game, spot) {
  const { state, dialogue } = game;
  const f = state.flags;
  switch (spot.id) {
    case 'coat':
      if (f.hasKey) dialogue.say(COAT_AGAIN);
      else {
        f.hasKey = true;
        give(state, 'key');
        sfx.take();
        dialogue.say(COAT_FIRST);
      }
      break;
    case 'cabinet':
      if (!f.cabinetOpen) dialogue.say(CABINET_LOCKED);
      else if (!f.hasOil) {
        f.hasOil = true;
        give(state, 'oilcan');
        sfx.take();
        dialogue.say(TAKE_OIL);
      } else dialogue.say(CABINET_OPEN);
      break;
    case 'matches':
      if (f.hasMatches) dialogue.say(MATCHES_AGAIN);
      else {
        f.hasMatches = true;
        give(state, 'matches');
        sfx.take();
        dialogue.say(MATCHES_FIRST);
      }
      break;
    case 'logbook':
      f.readLog = true;
      dialogue.say(f.lampLit ? LOGBOOK_LATE : LOGBOOK_EARLY);
      break;
    case 'window':
      dialogue.say(f.lampLit ? WINDOW_LIT : WINDOW_LINES);
      break;
    case 'lamp':
      if (f.lampLit) dialogue.say(LAMP_LIT_LINE);
      else if (f.lampFilled) dialogue.say(LAMP_FILLED);
      else dialogue.say(LAMP_DRY);
      break;
    case 'cat':
      f.catTalks += 1;
      sfx.purr();
      dialogue.say(CAT_LINES[catStage(state)]);
      break;
    default:
      break;
  }
}
