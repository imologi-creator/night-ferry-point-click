// Sari and the Night Ferry — shots: the four screenshot scenes behind
// ?shot=start|lit|ferry|win. Each one reaches its frame by playing the real
// rules forward from a fresh world — open the chest, light the lantern,
// ring the bell — so every screenshot is a real render of the game's own
// code at a fixed time, and the same shot always gives the same frame.
import { DIALOGUE } from './config.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'lit') {
    world.activate('chest');
    world.activate('lantern');
    state.time = 4.2;
    return;
  }
  if (name === 'ferry') {
    world.activate('chest');
    world.activate('lantern');
    world.activate('bell');
    state.ferry = 0.9;
    state.time = 6.8;
    state.dialogue = DIALOGUE.bellRung;
    return;
  }
  if (name === 'win') {
    world.activate('chest');
    world.activate('lantern');
    world.activate('bell');
    state.ferry = 1;
    state.won = true;
    state.time = 9.5;
    state.dialogue = DIALOGUE.win;
    return;
  }
  // start: the opening frame, lantern unlit, chest closed, Sari's first line.
  state.time = 1.6;
  state.dialogue = DIALOGUE.intro;
}
