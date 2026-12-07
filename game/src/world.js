// Sari and the Night Ferry — world: the game's rules and state, with no
// drawing and no browser in it. A hotspot answers at once, the ferryman
// remembers what you did, and the puzzle is solved from the story: the key
// opens the chest, the match lights the lantern, and only a lit lantern
// earns a bell-ring that the ferry can answer.
import { DIALOGUE, ITEMS } from './config.js';

export function createWorld() {
  const state = {
    lanternLit: false,
    chestOpen: false,
    hasToken: false,
    bellRung: false,
    won: false,
    ferry: 0, // 0 = away, 1 = docked; animates toward 1 after the bell
    warnedOnce: false,
    selected: 'matchbox',
    inventory: [ITEMS.matchbox.id, ITEMS.key.id],
    dialogue: DIALOGUE.intro,
    hover: null,
    time: 0,
    moves: 0,
  };

  function reset() {
    state.lanternLit = false;
    state.chestOpen = false;
    state.hasToken = false;
    state.bellRung = false;
    state.won = false;
    state.ferry = 0;
    state.warnedOnce = false;
    state.selected = 'matchbox';
    state.inventory = [ITEMS.matchbox.id, ITEMS.key.id];
    state.dialogue = DIALOGUE.intro;
    state.hover = null;
    state.moves = 0;
  }

  function say(line) {
    state.dialogue = line;
  }

  // The one action a click or a key performs. Returns an event name the
  // caller uses for sound: 'open' | 'light' | 'bell' | 'denied' | 'look'.
  function activate(id) {
    state.moves += 1;
    if (id === 'chest') {
      if (state.chestOpen) { say(DIALOGUE.chestOpenAgain); return 'look'; }
      if (state.inventory.includes(ITEMS.key.id)) {
        state.chestOpen = true;
        state.hasToken = true;
        state.inventory = [ITEMS.matchbox.id, ITEMS.key.id, ITEMS.token.id];
        state.selected = ITEMS.token.id;
        say(DIALOGUE.chestOpen);
        return 'open';
      }
      say(DIALOGUE.chestLocked);
      return 'denied';
    }
    if (id === 'lantern') {
      if (state.lanternLit) { say(DIALOGUE.lanternAlready); return 'look'; }
      if (state.inventory.includes(ITEMS.matchbox.id)) {
        state.lanternLit = true;
        say(DIALOGUE.lanternLit);
        return 'light';
      }
      say(DIALOGUE.examineLantern);
      return 'denied';
    }
    if (id === 'bell') {
      if (state.bellRung) { say(DIALOGUE.bellRung); return 'look'; }
      if (!state.lanternLit) {
        state.warnedOnce = true;
        say(DIALOGUE.bellTooSoon);
        return 'denied';
      }
      state.bellRung = true;
      say(DIALOGUE.bellRung);
      return 'bell';
    }
    return 'look';
  }

  // The ferry glides in once the bell has rung; the win lands when it docks.
  function step(dt) {
    state.time += dt;
    if (state.bellRung && state.ferry < 1) {
      state.ferry = Math.min(1, state.ferry + dt / 3.2);
      if (state.ferry >= 1 && !state.won) {
        state.won = true;
        say(DIALOGUE.win);
      }
    }
  }

  function select(itemId) {
    if (state.inventory.includes(itemId)) state.selected = itemId;
  }

  return { state, reset, activate, step, select, say };
}
