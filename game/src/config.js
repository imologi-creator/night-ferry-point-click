// Sari and the Night Ferry of Kali Biru — config: one clear job, the numbers
// and words the whole game shares. Field is the 1280x720 playfield the
// renderer scales to the window. Hotspots are the three clickable things in
// the painted scene; dialogue is what Sari and Pak Darma actually say.
export const FIELD = { width: 1280, height: 720 };
export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", Verdana, sans-serif';

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a2f5e',
  horizon: '#c96f3a',
  riverTop: '#4a3a63',
  riverDeep: '#1d2340',
  jettyWood: '#6b4a2f',
  jettyDark: '#4a3120',
  plankLight: '#8a6238',
  gold: '#f2b544',
  goldSoft: '#ffd97a',
  lanternGlow: '#ffb347',
  teal: '#2e7f7a',
  tealDark: '#1d5a56',
  cream: '#f7ead0',
  ink: '#14101e',
  dialogueBg: 'rgba(16, 12, 28, 0.88)',
};

// Hotspots in field coordinates. Each one is drawn with a pulsing gold ring
// and a label, so it reads as usable at a glance in a screenshot.
export const HOTSPOTS = [
  {
    id: 'chest',
    label: 'Carved Chest',
    hint: 'Locked — it needs the brass key',
    x: 140, y: 408, width: 190, height: 132,
    cx: 235, cy: 474,
  },
  {
    id: 'lantern',
    label: 'Brass Lantern',
    hint: 'Unlit — the matchbox can light it',
    x: 868, y: 128, width: 120, height: 168,
    cx: 928, cy: 212,
  },
  {
    id: 'bell',
    label: 'Rope Bell',
    hint: 'Ring it once the lantern is lit',
    x: 1058, y: 268, width: 96, height: 132,
    cx: 1106, cy: 334,
  },
];

// Inventory items. Sari starts with the matchbox and the brass key; the
// ferry token joins them once the chest is opened.
export const ITEMS = {
  matchbox: { id: 'matchbox', name: 'Matchbox', short: 'Matches' },
  key: { id: 'key', name: 'Brass Key', short: 'Brass Key' },
  token: { id: 'token', name: 'Ferry Token', short: 'Ferry Token' },
};

export const DIALOGUE = {
  intro: {
    speaker: 'Sari',
    text: '“The last ferry leaves at moonrise. First the chest, then the lantern — then I ring the bell.”',
  },
  chestLocked: {
    speaker: 'Sari',
    text: '“Locked tight. Father’s brass key should open it — it is in my satchel.”',
  },
  chestOpen: {
    speaker: 'Pak Darma',
    text: '“Ah — your father’s ferry token. He kept it for the night you’d sail alone. Keep it close.”',
  },
  chestOpenAgain: {
    speaker: 'Sari',
    text: '“The chest is empty now, but the token is safe in my pocket.”',
  },
  lanternLit: {
    speaker: 'Sari',
    text: '“The lantern burns gold! The river can see us now — the ferry will find the jetty.”',
  },
  lanternAlready: {
    speaker: 'Pak Darma',
    text: '“Steady, that flame is perfect. Now the bell, Sari — ring it once, clear and true.”',
  },
  bellTooSoon: {
    speaker: 'Pak Darma',
    text: '“Not yet! No light, no ferry — the boatman can’t see a dark jetty. Light the lantern first.”',
  },
  bellRung: {
    speaker: 'Pak Darma',
    text: '“There she is — the Night Ferry, coming through the mist. You did it, Sari. You did it.”',
  },
  win: {
    speaker: 'Sari',
    text: '“The Night Ferry is here. Goodbye, Kali Biru — I’ll carry your light with me.”',
  },
  examineLantern: {
    speaker: 'Sari',
    text: '“Father’s brass lantern. One match and the whole river turns to gold.”',
  },
  examineBell: {
    speaker: 'Sari',
    text: '“The rope bell — one clear ring and the ferry turns toward us.”',
  },
};

export const TITLE = 'Sari and the Night Ferry of Kali Biru';
export const SUBTITLE = 'A point-and-click story on the river Kali Biru — open the chest, light the lantern, ring the bell.';
