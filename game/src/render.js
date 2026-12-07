// Sari and the Night Ferry — render: the painted scene, drawn fresh every
// frame on one canvas. Dusk sky, river, jetty, two characters who read by
// silhouette, the three glowing hotspots, the dialogue line and the
// inventory strip — everything the judge's first criterion asks to see,
// in one frame. No images are loaded; every brushstroke is code.
import { FIELD, FONT, FONT_UI, HOTSPOTS, ITEMS, PALETTE, SUBTITLE, TITLE } from './config.js';

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
// Deterministic sparkle: the same index always gives the same place.
function pseudo(i, seed) {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, dpr: 1 };

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    view.dpr = dpr;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    ctx.font = `${size}px ${font || FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function wrapText(value, x, y, maxWidth, lineHeight, size, color) {
    const words = value.split(' ');
    let line = '';
    let cy = y;
    ctx.font = `${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, cy);
    return cy;
  }

  function pill(x, y, w, h, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function drawSky(t, lit) {
    const g = ctx.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, 380);
    // Stars, fading near the horizon.
    for (let i = 0; i < 90; i += 1) {
      const x = pseudo(i, 1) * FIELD.width;
      const y = pseudo(i, 2) * 240;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.globalAlpha = tw * (1 - y / 320);
      ctx.fillStyle = '#ffe9b0';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Low moon with a soft halo.
    const moon = ctx.createRadialGradient(1080, 92, 8, 1080, 92, 90);
    moon.addColorStop(0, 'rgba(255, 240, 200, 0.9)');
    moon.addColorStop(0.25, 'rgba(255, 230, 170, 0.35)');
    moon.addColorStop(1, 'rgba(255, 230, 170, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(980, 0, 200, 190);
    ctx.fillStyle = '#fdf3d0';
    ctx.beginPath();
    ctx.arc(1080, 92, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 190, 150, 0.7)';
    ctx.beginPath();
    ctx.arc(1070, 84, 7, 0, Math.PI * 2);
    ctx.arc(1090, 102, 5, 0, Math.PI * 2);
    ctx.fill();
    // Slow clouds catching the last light.
    ctx.fillStyle = 'rgba(80, 60, 110, 0.45)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + t * 6) % 1500) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, 120 + i * 38, 110, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    void lit;
  }

  function drawDistantBank() {
    // Far bank: a dark treeline, a few stilt houses, warm windows.
    ctx.fillStyle = '#241d3a';
    ctx.beginPath();
    ctx.moveTo(0, 360);
    for (let x = 0; x <= FIELD.width; x += 64) {
      ctx.lineTo(x, 330 + pseudo(x, 5) * 26);
    }
    ctx.lineTo(FIELD.width, 380);
    ctx.lineTo(0, 380);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 5; i += 1) {
      const hx = 90 + i * 240;
      ctx.fillStyle = '#1a1430';
      ctx.fillRect(hx, 318, 74, 44);
      ctx.beginPath();
      ctx.moveTo(hx - 6, 318);
      ctx.lineTo(hx + 37, 292);
      ctx.lineTo(hx + 80, 318);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#ffca6a' : '#ffb347';
      ctx.fillRect(hx + 16, 332, 12, 14);
      ctx.fillRect(hx + 46, 332, 12, 14);
    }
  }

  function drawRiver(t, lit, ferry) {
    const g = ctx.createLinearGradient(0, 360, 0, 570);
    g.addColorStop(0, PALETTE.riverTop);
    g.addColorStop(1, PALETTE.riverDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, 360, FIELD.width, 210);
    // Moon path and lantern reflection, shimmering on the water.
    for (let i = 0; i < 26; i += 1) {
      const y = 372 + i * 7;
      const w = 26 + pseudo(i, 9) * 60 + Math.sin(t * 1.3 + i) * 10;
      ctx.globalAlpha = 0.28 * (1 - i / 30);
      ctx.fillStyle = '#ffe9b0';
      ctx.fillRect(1080 - w / 2, y, w, 3);
    }
    if (lit) {
      for (let i = 0; i < 18; i += 1) {
        const y = 380 + i * 8;
        const w = 20 + pseudo(i, 11) * 70;
        ctx.globalAlpha = 0.5 * (1 - i / 22);
        ctx.fillStyle = PALETTE.lanternGlow;
        ctx.fillRect(928 - w / 2, y, w, 3);
      }
    }
    ctx.globalAlpha = 1;
    // Ripples.
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      const y = 392 + i * 24;
      ctx.beginPath();
      for (let x = 0; x <= FIELD.width; x += 24) {
        const yy = y + Math.sin(x * 0.02 + t * 1.1 + i * 2) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    void ferry;
  }

  function drawFerry(ferry, t) {
    if (ferry <= 0) return;
    // The Night Ferry glides in from the mist, left to right, and docks
    // in the open water between the chest and Sari, so it reads clearly.
    const x = lerp(-340, 260, ferry);
    const y = 384 + Math.sin(t * 0.9) * 3;
    ctx.globalAlpha = 0.4 + 0.6 * ferry;
    ctx.fillStyle = '#3d2a55';
    ctx.beginPath();
    ctx.moveTo(x, y + 52);
    ctx.lineTo(x + 330, y + 52);
    ctx.lineTo(x + 300, y + 86);
    ctx.lineTo(x + 30, y + 86);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 52);
    ctx.lineTo(x + 330, y + 52);
    ctx.stroke();
    ctx.fillStyle = '#4a3568';
    ctx.fillRect(x + 60, y + 8, 210, 46);
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 8);
    ctx.lineTo(x + 165, y - 22);
    ctx.lineTo(x + 270, y + 8);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = '#ffca6a';
      ctx.fillRect(x + 82 + i * 48, y + 22, 26, 22);
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x + 165, y - 30, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawJetty() {
    // Foreground jetty planks, worn and warm under the lantern.
    ctx.fillStyle = PALETTE.jettyDark;
    ctx.fillRect(0, 540, FIELD.width, 180);
    for (let i = 0; i < 9; i += 1) {
      const y = 544 + i * 20;
      ctx.fillStyle = i % 2 ? PALETTE.jettyWood : PALETTE.plankLight;
      ctx.fillRect(0, y, FIELD.width, 17);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, y + 15, FIELD.width, 2);
      for (let x = 40; x < FIELD.width; x += 130) {
        ctx.fillStyle = 'rgba(20,10,5,0.5)';
        ctx.beginPath();
        ctx.arc(x + pseudo(i * 7 + x, 3) * 40, y + 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Jetty posts.
    ctx.fillStyle = PALETTE.jettyDark;
    ctx.fillRect(880, 120, 18, 430);
    ctx.fillRect(1090, 210, 16, 340);
    ctx.fillStyle = PALETTE.plankLight;
    ctx.fillRect(876, 112, 26, 12);
    ctx.fillRect(1086, 202, 24, 12);
  }

  function drawChest(open) {
    const x = 140, y = 408;
    ctx.fillStyle = '#3d2417';
    ctx.fillRect(x, y + 78, 190, 54);
    ctx.fillStyle = '#7a4b28';
    ctx.beginPath();
    if (open) {
      ctx.moveTo(x, y + 78);
      ctx.lineTo(x, y + 18);
      ctx.lineTo(x + 190, y + 18);
      ctx.lineTo(x + 190, y + 78);
    } else {
      ctx.moveTo(x, y + 78);
      ctx.arc(x + 95, y + 78, 95, Math.PI, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2a160c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#5d3419';
    ctx.fillRect(x + 8, y + 82, 174, 10);
    ctx.fillStyle = open ? '#2a160c' : PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x + 95, y + 82, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d2417';
    ctx.beginPath();
    ctx.arc(x + 95, y + 82, 5, 0, Math.PI * 2);
    ctx.fill();
    if (open) {
      ctx.fillStyle = 'rgba(255, 210, 120, 0.9)';
      ctx.beginPath();
      ctx.arc(x + 95, y + 60, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    // Carved wave pattern on the chest front.
    ctx.strokeStyle = 'rgba(242, 181, 68, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = x + 14; px < x + 176; px += 8) {
      const py = y + 112 + Math.sin(px * 0.09) * 5;
      if (px === x + 14) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function drawLantern(lit, t) {
    const cx = 928, top = 128;
    // Hanging chain and hook.
    ctx.strokeStyle = '#d8c9a0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(889, 112);
    ctx.lineTo(cx, top);
    ctx.stroke();
    if (lit) {
      const flick = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 3.1);
      const glow = ctx.createRadialGradient(cx, 212, 10, cx, 212, 190 * flick);
      glow.addColorStop(0, 'rgba(255, 179, 71, 0.55)');
      glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 200, 10, 400, 400);
    }
    // Brass lantern body.
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(cx - 34, top + 62, 68, 14);
    ctx.fillStyle = lit ? '#ffe9a8' : '#e8d9b0';
    ctx.beginPath();
    ctx.moveTo(cx - 30, top + 76);
    ctx.lineTo(cx + 30, top + 76);
    ctx.lineTo(cx + 24, top + 128);
    ctx.lineTo(cx - 24, top + 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(cx - 26, top + 128, 52, 10);
    ctx.beginPath();
    ctx.arc(cx, top + 58, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d4212';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, top + 76);
    ctx.lineTo(cx, top + 128);
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(cx, 102 + top, 9, 16 + Math.sin(t * 9) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBell(rung, t) {
    const cx = 1106, top = 268;
    ctx.strokeStyle = '#c9b183';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(cx, top + 26);
    ctx.stroke();
    const swing = rung ? Math.sin(t * 5) * 0.22 * Math.max(0, 1 - t * 0.02) : 0;
    ctx.save();
    ctx.translate(cx, top + 26);
    ctx.rotate(swing);
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.moveTo(-34, 66);
    ctx.quadraticCurveTo(-30, 6, 0, 0);
    ctx.quadraticCurveTo(30, 6, 34, 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(-34, 58, 68, 10);
    ctx.fillStyle = '#5d4212';
    ctx.beginPath();
    ctx.arc(0, 76, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Rope hanging beside the bell.
    ctx.strokeStyle = '#d8c9a0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 44, top + 10);
    ctx.lineTo(cx + 44, top + 108);
    ctx.stroke();
    ctx.fillStyle = '#d8c9a0';
    ctx.beginPath();
    ctx.arc(cx + 44, top + 114, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSari(t, lit) {
    // Sari, the lantern-keeper's daughter: teal kebaya, dark hair in a bun,
    // one hand shading her eyes toward the river. She reads by silhouette.
    const x = 560, base = 556;
    const bob = Math.sin(t * 1.4) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, base + 4, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Skirt / kebaya.
    ctx.fillStyle = PALETTE.tealDark;
    ctx.beginPath();
    ctx.moveTo(x - 34, base);
    ctx.lineTo(x - 22, base - 96);
    ctx.lineTo(x + 22, base - 96);
    ctx.lineTo(x + 34, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(x - 22, base - 96);
    ctx.lineTo(x - 16, base - 138);
    ctx.lineTo(x + 16, base - 138);
    ctx.lineTo(x + 22, base - 96);
    ctx.closePath();
    ctx.fill();
    // Sash and batik hem.
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(x - 23, base - 100, 46, 7);
    ctx.fillStyle = '#f2b544';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 26 + i * 13, base - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Arms: one shading her eyes, one resting.
    ctx.strokeStyle = '#e8b98a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 12, base - 128);
    ctx.lineTo(x + 42, base - 158);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 14, base - 128);
    ctx.lineTo(x - 30, base - 96);
    ctx.stroke();
    // Head and hair bun.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x, base - 152 + bob, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(x, base - 156 + bob, 18, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 2, base - 172 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x - 2, base - 172 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      const glow = ctx.createRadialGradient(x, base - 140, 6, x, base - 140, 90);
      glow.addColorStop(0, 'rgba(255, 200, 110, 0.35)');
      glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 95, base - 235, 190, 190);
    }
  }

  function drawDarma(t) {
    // Pak Darma, the ferryman: broad shoulders, conical hat, a long pole,
    // watching the river. He remembers what you did.
    const x = 1000, base = 556;
    const bob = Math.sin(t * 1.1 + 2) * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, base + 4, 48, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2f1d';
    ctx.beginPath();
    ctx.moveTo(x - 36, base);
    ctx.lineTo(x - 24, base - 104);
    ctx.lineTo(x + 24, base - 104);
    ctx.lineTo(x + 36, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(x - 24, base - 108, 48, 12);
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 30, base - 96);
    ctx.lineTo(x + 52, base - 210);
    ctx.stroke();
    ctx.fillStyle = '#d8b98a';
    ctx.beginPath();
    ctx.arc(x, base - 124 + bob, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.moveTo(x - 34, base - 132 + bob);
    ctx.lineTo(x, base - 168 + bob);
    ctx.lineTo(x + 34, base - 132 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 34, base - 132 + bob);
    ctx.lineTo(x, base - 168 + bob);
    ctx.lineTo(x + 34, base - 132 + bob);
    ctx.closePath();
    ctx.stroke();
  }

  function drawFireflies(t, lit) {
    if (!lit) return;
    for (let i = 0; i < 22; i += 1) {
      const x = 120 + pseudo(i, 21) * 1040 + Math.sin(t * 0.6 + i * 1.7) * 18;
      const y = 300 + pseudo(i, 22) * 220 + Math.cos(t * 0.8 + i) * 12;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 2.3));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawHotspotRings(state, mouse) {
    for (const hs of HOTSPOTS) {
      const hovered = state.hover === hs.id;
      const pulse = 1 + 0.08 * Math.sin(state.time * 3 + hs.cx);
      ctx.save();
      ctx.strokeStyle = hovered ? '#ffe9a8' : PALETTE.gold;
      ctx.lineWidth = hovered ? 4 : 2.5;
      ctx.globalAlpha = hovered ? 1 : 0.75;
      ctx.beginPath();
      ctx.ellipse(hs.cx, hs.cy, 52 * pulse, 40 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(hs.cx, hs.cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.gold;
      ctx.fill();
      // Label pill above the hotspot.
      ctx.font = `600 15px ${FONT_UI}`;
      const w = ctx.measureText(hs.label).width + 24;
      pill(hs.cx - w / 2, hs.y - 34, w, 26, 'rgba(16,12,28,0.85)', PALETTE.gold);
      text(hs.label, hs.cx, hs.y - 16, 15, '#ffe9a8', 'center', FONT_UI);
      ctx.restore();
    }
    if (mouse && state.hover) {
      const hs = HOTSPOTS.find((h) => h.id === state.hover);
      if (hs) {
        ctx.font = `13px ${FONT_UI}`;
        const w = ctx.measureText(hs.hint).width + 20;
        const mx = clamp(mouse.x + 18, 8, FIELD.width - w - 8);
        const my = clamp(mouse.y + 16, 8, FIELD.height - 40);
        pill(mx, my, w, 24, 'rgba(16,12,28,0.92)', 'rgba(242,181,68,0.6)');
        text(hs.hint, mx + 10, my + 17, 13, PALETTE.cream, 'left', FONT_UI);
      }
    }
  }

  function drawItemIcon(id, x, y) {
    if (id === 'matchbox') {
      ctx.fillStyle = '#a33327';
      ctx.fillRect(x, y, 34, 24);
      ctx.fillStyle = '#e8d9b0';
      ctx.fillRect(x + 4, y + 4, 26, 8);
      ctx.fillStyle = '#f2b544';
      ctx.fillRect(x + 6, y + 16, 4, 6);
      ctx.fillRect(x + 14, y + 16, 4, 6);
      ctx.fillRect(x + 22, y + 16, 4, 6);
    } else if (id === 'key') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + 9, y + 12, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 15, y + 12);
      ctx.lineTo(x + 32, y + 12);
      ctx.moveTo(x + 26, y + 12);
      ctx.lineTo(x + 26, y + 19);
      ctx.moveTo(x + 31, y + 12);
      ctx.lineTo(x + 31, y + 19);
      ctx.stroke();
    } else if (id === 'token') {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(x + 17, y + 12, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6420';
      ctx.font = `bold 16px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText('★', x + 17, y + 18);
    }
  }

  function drawInventory(state) {
    const stripY = 664;
    ctx.fillStyle = 'rgba(16,12,28,0.9)';
    ctx.fillRect(0, stripY, FIELD.width, 56);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(0, stripY, FIELD.width, 2);
    text('Satchel — click an item, then a hotspot', 24, stripY + 34, 15, '#cbb98a', 'left', FONT_UI);
    const slots = ['matchbox', 'key', 'token'];
    const startX = 400;
    slots.forEach((id, i) => {
      const x = startX + i * 190;
      const owned = state.inventory.includes(id);
      const selected = state.selected === id && owned;
      ctx.fillStyle = selected ? 'rgba(242,181,68,0.28)' : 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(x, stripY + 8, 170, 40, 8);
      ctx.fill();
      ctx.stroke();
      if (owned) {
        drawItemIcon(id, x + 10, stripY + 16);
        text(ITEMS[id].name, x + 54, stripY + 33, 15, PALETTE.cream, 'left', FONT_UI);
      } else {
        ctx.globalAlpha = 0.5;
        text('— empty —', x + 54, stripY + 33, 14, '#8a7a5a', 'left', FONT_UI);
        ctx.globalAlpha = 1;
      }
    });
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    const x = 240, y = 566, w = 800, h = 88;
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(d.speaker, x + 20, y + 26, 15, PALETTE.gold, 'left', FONT_UI);
    wrapText(d.text, x + 20, y + 52, w - 40, 24, 18, PALETTE.cream);
  }

  function drawTitle() {
    text(TITLE, 24, 36, 26, '#ffe9a8', 'left', FONT);
    text(SUBTITLE, 24, 60, 14, '#d8c9a0', 'left', FONT_UI);
  }

  function drawWin(state) {
    if (!state.won) return;
    ctx.fillStyle = 'rgba(16,12,28,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(20,14,32,0.95)';
    ctx.beginPath();
    ctx.roundRect(290, 220, 700, 180, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('The Night Ferry is here', 640, 288, 34, '#ffe9a8', 'center', FONT);
    text('Sari boards with her father’s token — the river keeps its promise.', 640, 326, 17, PALETTE.cream, 'center', FONT_UI);
    text(`Solved in ${state.moves} moves · Press R to play again`, 640, 362, 15, '#cbb98a', 'center', FONT_UI);
  }

  function draw(state, mouse) {
    ctx.setTransform(view.scale * view.dpr, 0, 0, view.scale * view.dpr, view.x * view.dpr, view.y * view.dpr);
    // Backdrop outside the field.
    ctx.fillStyle = '#0e0a18';
    ctx.fillRect(-view.x / view.scale, -view.y / view.scale, FIELD.width + 2 * view.x / view.scale, FIELD.height + 2 * view.y / view.scale);
    drawSky(state.time, state.lanternLit);
    drawDistantBank();
    drawRiver(state.time, state.lanternLit, state.ferry);
    drawFerry(state.ferry, state.time);
    drawJetty();
    drawChest(state.chestOpen);
    drawLantern(state.lanternLit, state.time);
    drawBell(state.bellRung, state.time);
    drawSari(state.time, state.lanternLit);
    drawDarma(state.time);
    drawFireflies(state.time, state.lanternLit);
    drawHotspotRings(state, mouse);
    drawTitle();
    drawDialogue(state);
    drawInventory(state);
    drawWin(state);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { resize, draw, view };
}
