// story.js — every word the game says: Mina's lines, Pesto the cat's remarks, the logbook's
// entries and the goal hints. The puzzle logic lives in puzzles.js; this file is only the script,
// so the story can be re-read and re-worded without touching the machinery.

export const KEEPER = 'Mina';
export const CAT = 'Pesto';

export const OPENING = [
  { who: KEEPER, text: 'The lamp went out an hour ago, and the mail boat is already past the headland.' },
  { who: KEEPER, text: 'If Gull Rock stays dark, she will find the rocks the hard way. Right. Coat, key, oil, flame.' },
  { who: CAT, text: 'Mrrp. You forgot "feed the cat". I wrote it in the logbook. Page one.' },
];

export const GOALS = {
  start: 'Relight the great lamp before the mail boat reaches the rocks.',
  key: 'The brass key is in your coat pocket. The oil cabinet is locked with it.',
  oil: 'Unlock the oil cabinet and take the oil can.',
  fill: 'Fill the lamp from the oil can.',
  light: 'The lamp is full. Now it needs a flame — the matches are on the table.',
  lit: 'Gull Rock shines again. The mail boat is safe.',
};

export const COAT_FIRST = [
  { who: KEEPER, text: 'My storm coat. Still damp from the morning watch...' },
  { who: KEEPER, text: 'Wait — something heavy in the pocket. The brass key! I swore I would stop leaving it here.' },
  { who: CAT, text: 'You say that every week. I have started a tally on the wall.' },
];
export const COAT_AGAIN = [
  { who: KEEPER, text: 'Just a damp coat now, smelling of rain and paraffin. The key is already in my pocket.' },
];

export const CABINET_LOCKED = [
  { who: KEEPER, text: 'The oil cabinet. Locked, of course. Grandmother screwed the hasp on herself and trusted no one.' },
  { who: KEEPER, text: 'It wants the brass key — the one I keep losing in my own coat.' },
];
export const CABINET_UNLOCK = [
  { who: KEEPER, text: 'The key turns like it was oiled yesterday. Inside: one full oil can, smelling sharply of paraffin.' },
  { who: CAT, text: 'Careful. Last time you wore more of it than the lamp drank.' },
];
export const CABINET_OPEN = [
  { who: KEEPER, text: 'Empty shelves, a funnel, and a mouse nest in an old mitten. Nothing else I need.' },
];

export const MATCHES_FIRST = [
  { who: KEEPER, text: 'The matchbox from the supply boat. "Strike anywhere", it says. Everywhere except a wet lamp, in my experience.' },
];
export const MATCHES_AGAIN = [
  { who: KEEPER, text: 'Plenty of matches left. One good flame is all Gull Rock asks for.' },
];

export const LOGBOOK_EARLY = [
  { who: KEEPER, text: 'The light log. Last entry, in my own hand: "Lamp trimmed. Oil low. Key in coat, as always."' },
  { who: KEEPER, text: 'And underneath, in paw-print: someone has walked across the wet ink again.' },
];
export const LOGBOOK_LATE = [
  { who: KEEPER, text: 'Tonight I will write: "Lamp relit in good time. Boat safe. Cat insufferable, as always."' },
];

export const WINDOW_LINES = [
  { who: KEEPER, text: 'There — the mail boat, feeling her way along the coast. No light from us yet. Hurry, Mina.' },
];
export const WINDOW_LIT = [
  { who: KEEPER, text: 'She has seen the beam. She is turning for the harbour mouth, safe and sound.' },
];

export const LAMP_DRY = [
  { who: KEEPER, text: 'The great lamp, cold and dry. Four panes of French glass and not a drop of oil in the tank.' },
  { who: KEEPER, text: 'Fill her first, then a flame. Light her dry and she will crack a pane — grandmother again, in my head.' },
];
export const LAMP_FILL = [
  { who: KEEPER, text: 'Slowly... slowly... there. The tank is full and the wick drinks deep. Now, a flame.' },
];
export const LAMP_FILLED = [
  { who: KEEPER, text: 'Full of oil and ready. All she wants now is one struck match.' },
];
export const LAMP_LIGHT = [
  { who: KEEPER, text: 'One match. One small sun, caught in glass.' },
  { who: CAT, text: '...Fine. That was worth waking up for.' },
];

export const CAT_LINES = {
  start: [
    { who: CAT, text: 'The big light is out, the boat is coming, and dinner is late. In that order of importance: dinner, boat, light.' },
    { who: KEEPER, text: 'Your priorities are noted, Captain Pesto.' },
  ],
  key: [
    { who: CAT, text: 'You found the key in the coat. Again. The tally on the wall grows, keeper.' },
  ],
  oil: [
    { who: CAT, text: 'The cabinet is open and you have the oil. The lamp is the big glass thing. You are welcome.' },
  ],
  fill: [
    { who: CAT, text: 'The lamp is full and you smell of paraffin. Somewhere, a fish is laughing.' },
  ],
  light: [
    { who: CAT, text: 'Matches. Table. Strike one. Even I could do this part, and I have no thumbs.' },
  ],
  lit: [
    { who: CAT, text: 'Warm again. I shall sleep in the light, and the boat can fend for itself. It has you, after all.' },
  ],
};

export const WRONG_USE = {
  keyOnLamp: [{ who: KEEPER, text: 'The key does not light lamps. It barely opens the cabinet, most weeks.' }],
  keyOnCat: [{ who: CAT, text: 'I am not locked. I am simply not moving.' }],
  oilOnCat: [{ who: CAT, text: 'Pour that on me and the boat is the least of your worries.' }],
  oilOnLampDry: null, // the right use, handled in puzzles.js
  matchesOnDryLamp: [{ who: KEEPER, text: 'No. A dry wick just smoulders and cracks the pane. Oil first, flame second — that is the order.' }],
  generic: [{ who: KEEPER, text: 'That does not go there. Think like a keeper, Mina.' }],
};

export const ENDING = [
  { who: KEEPER, text: 'There she burns. Gull Rock is awake again.' },
  { who: KEEPER, text: 'The mail boat answers with two blasts of her horn. Safe past the rocks, because one lamp, one keeper...' },
  { who: CAT, text: '...and one extremely helpful cat. Put that in the logbook.' },
  { who: KEEPER, text: 'It is already written, Captain. It is already written.' },
];
