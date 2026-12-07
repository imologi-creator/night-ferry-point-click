// Sari and the Night Ferry — input: mouse and keyboard, with a cursor that
// says what answers back. Hovering a hotspot shows its hint and turns the
// cursor into a pointer; clicking answers at once, never after a wait.
import { FIELD, HOTSPOTS } from './config.js';

export function createInput(canvas, view, world, audio, onAction) {
  const mouse = { x: 0, y: 0, inside: false };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    return {
      x: (px - view.x * view.dpr) / (view.scale * view.dpr),
      y: (py - view.y * view.dpr) / (view.scale * view.dpr),
    };
  }

  function hotspotAt(p) {
    for (const hs of HOTSPOTS) {
      if (p.x >= hs.x && p.x <= hs.x + hs.width && p.y >= hs.y && p.y <= hs.y + hs.height) return hs;
    }
    return null;
  }

  function inventoryAt(p) {
    if (p.y < 672 || p.y > 712) return null;
    const slots = ['matchbox', 'key', 'token'];
    for (let i = 0; i < slots.length; i += 1) {
      const x = 400 + i * 190;
      if (p.x >= x && p.x <= x + 170) return slots[i];
    }
    return null;
  }

  function fire(eventName) {
    if (eventName === 'open') audio.open();
    else if (eventName === 'light') audio.light();
    else if (eventName === 'bell') audio.bell();
    else if (eventName === 'denied') audio.denied();
    else audio.click();
    if (onAction) onAction(eventName);
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toField(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    const hs = hotspotAt(p);
    world.state.hover = hs ? hs.id : null;
    canvas.style.cursor = hs ? 'pointer' : inventoryAt(p) ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    world.state.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    const p = toField(event);
    const item = inventoryAt(p);
    if (item) {
      world.select(item);
      audio.click();
      return;
    }
    const hs = hotspotAt(p);
    if (hs) fire(world.activate(hs.id));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      audio.toggleMute();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      world.reset();
      audio.click();
      return;
    }
    const index = ['1', '2', '3'].indexOf(event.key);
    if (index >= 0) {
      audio.unlock();
      fire(world.activate(HOTSPOTS[index].id));
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const ids = HOTSPOTS.map((h) => h.id);
      const next = ids[(ids.indexOf(world.state.hover) + 1) % ids.length];
      world.state.hover = next;
    }
    if (event.key === 'Enter' && world.state.hover) {
      audio.unlock();
      fire(world.activate(world.state.hover));
    }
  });

  return { mouse };
}

export { FIELD };
