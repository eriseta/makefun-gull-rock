// state.js — the whole mutable state of one playthrough, and nothing else. Every other module
// reads or changes the game through this shape, which keeps the save-free, one-room adventure
// easy to stage for screenshots (shots.js) and easy to restart.

export function createState() {
  return {
    // Puzzle flags, in the order the chain sets them.
    flags: {
      hasKey: false,        // brass key taken from the coat pocket
      cabinetOpen: false,   // oil cabinet unlocked with the key
      hasOil: false,        // oil can taken from the cabinet
      hasMatches: false,    // matchbox taken from the table
      lampFilled: false,    // oil can used on the great lamp
      lampLit: false,       // matches used on the filled lamp: the ending
      catTalks: 0,          // how often Pesto has been clicked (he remembers)
      readLog: false,
    },
    inventory: [],          // item ids, in the order Mina picked them up
    selected: null,         // inventory item id currently in hand, or null
    // Mina walks along the floor line; `pending` runs when she arrives.
    mina: { x: 350, y: 640, targetX: 350, walking: false, pending: null, face: 1, stepPhase: 0 },
    hover: null,            // hotspot id under the mouse, or null
    mouse: { x: 0, y: 0, inside: false },
    ended: false,           // the end card is showing
    time: 0,                // seconds since the game started (drives rain, beam, bobbing)
    beamAngle: -0.6,        // the lit lamp's sweeping beam
  };
}

/** The current goal line, from the furthest flag the player has reached. */
export function goalKey(state) {
  const f = state.flags;
  if (f.lampLit) return 'lit';
  if (f.lampFilled) return 'light';
  if (f.hasOil) return 'fill';
  if (f.cabinetOpen) return 'oil';
  if (f.hasKey) return 'oil';
  return 'key';
}
