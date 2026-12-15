// Harbor props. In iso style each prop gets extruded sides and a soft top
// light; in flat style the same shapes become bold poster cut-outs.

import { shade } from "./characters.js";

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width || 2;
    ctx.stroke();
  }
}

function box(ctx, x, y, w, h, depth, color, flat) {
  const d = flat ? 0 : depth;
  if (!flat) {
    poly(ctx, [[x + w, y - h], [x + w + d, y - h - d * 0.55], [x + w + d, y - d * 0.55], [x + w, y]], shade(color, -52));
    poly(ctx, [[x, y - h], [x + d, y - h - d * 0.55], [x + w + d, y - h - d * 0.55], [x + w, y - h]], shade(color, 44));
  }
  poly(ctx, [[x, y - h], [x + w, y - h], [x + w, y], [x, y]], color,
    flat ? "#17263f" : "rgba(23,38,63,.4)", flat ? 3 : 1.6);
}

function drawStall(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 44 * s, 8 * s, "rgba(60,45,20,.25)");
  box(ctx, x - 36 * s, y, 72 * s, 30 * s, 10 * s, "#a9744f", flat);
  for (let i = 0; i < o.count + 2; i++) {
    ellipse(ctx, x + (i - (o.count + 1) / 2) * 13 * s, y - 34 * s, 7 * s, 7 * s, i % 2 ? o.accent : o.color);
  }
  ctx.strokeStyle = "#7f4f24";
  ctx.lineWidth = 4.5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, y - 28 * s); ctx.lineTo(x - 34 * s, y - 72 * s);
  ctx.moveTo(x + 34 * s, y - 28 * s); ctx.lineTo(x + 34 * s, y - 72 * s);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const sx = x - 44 * s + i * 15 * s;
    poly(ctx, [[sx, y - 70 * s], [sx + 15 * s, y - 70 * s], [sx + 11 * s, y - 52 * s], [sx + 4 * s, y - 52 * s]],
      i % 2 ? "#ffffff" : o.color, flat ? "#17263f" : null, 2);
  }
  poly(ctx, [[x - 44 * s, y - 70 * s], [x, y - 90 * s], [x + 44 * s, y - 70 * s]],
    flat ? o.color : shade(o.color, 26), flat ? "#17263f" : "rgba(23,38,63,.35)", flat ? 3 : 1.6);
}

function drawBoat(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 4 * s, 46 * s, 8 * s, "rgba(20,70,110,.3)");
  ctx.strokeStyle = "#7f4f24"; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 22 * s); ctx.lineTo(x, y - 96 * s); ctx.stroke();
  poly(ctx, [[x + 3 * s, y - 94 * s], [x + 3 * s, y - 40 * s], [x + 36 * s, y - 40 * s]],
    flat ? "#ffffff" : "#fdf6e3", flat ? "#17263f" : "rgba(23,38,63,.35)", flat ? 3 : 1.6);
  poly(ctx, [[x - 3 * s, y - 88 * s], [x - 3 * s, y - 44 * s], [x - 28 * s, y - 44 * s]],
    o.accent, flat ? "#17263f" : "rgba(23,38,63,.35)", flat ? 3 : 1.6);
  poly(ctx, [[x, y - 96 * s], [x + 18 * s, y - 90 * s], [x, y - 84 * s]], o.color);
  poly(ctx, [[x - 44 * s, y - 24 * s], [x + 44 * s, y - 24 * s], [x + 30 * s, y], [x - 30 * s, y]],
    o.color, flat ? "#17263f" : "rgba(23,38,63,.4)", flat ? 3.2 : 1.8);
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.fillRect(x - 38 * s, y - 17 * s, 76 * s, 5 * s);
}

function drawHouse(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 42 * s, 8 * s, "rgba(60,45,20,.25)");
  box(ctx, x - 32 * s, y, 64 * s, 52 * s, 12 * s, flat ? "#fff3d6" : "#ffe8bd", flat);
  poly(ctx, [[x - 40 * s, y - 52 * s], [x, y - 84 * s], [x + 40 * s, y - 52 * s]],
    o.color, flat ? "#17263f" : "rgba(23,38,63,.4)", flat ? 3.2 : 1.8);
  if (!flat) poly(ctx, [[x, y - 84 * s], [x + 40 * s, y - 52 * s], [x + 28 * s, y - 52 * s]], shade(o.color, -34));
  box(ctx, x - 9 * s, y, 18 * s, 32 * s, 0, "#7f4f24", flat);
  ellipse(ctx, x + 4 * s, y - 16 * s, 2.4 * s, 2.4 * s, "#ffd60a");
  for (const dx of [-22, 22]) {
    box(ctx, x + dx * s - 8 * s, y - 22 * s, 16 * s, 16 * s, 0, "#aee7ff", flat);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 38 * s); ctx.lineTo(x + dx * s, y - 22 * s);
    ctx.stroke();
  }
}

function drawTree(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 34 * s, 7 * s, "rgba(50,80,30,.3)");
  poly(ctx, [[x - 6 * s, y], [x + 6 * s, y], [x + 3 * s, y - 42 * s], [x - 3 * s, y - 42 * s]], "#7f4f24");
  const blobs = [[0, -74, 30], [-24, -56, 21], [24, -56, 21], [0, -48, 24]];
  for (const [dx, dy, r] of blobs) {
    if (flat) {
      ellipse(ctx, x + dx * s, y + dy * s, r * s, r * 0.88 * s, "#2a9d5c");
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.88 * s, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "#17263f"; ctx.lineWidth = 3 * s; ctx.stroke();
    } else {
      const grad = ctx.createRadialGradient(x + (dx - 8) * s, y + (dy - 10) * s, 4 * s, x + dx * s, y + dy * s, r * s);
      grad.addColorStop(0, "#7be495");
      grad.addColorStop(1, "#1e7d46");
      ellipse(ctx, x + dx * s, y + dy * s, r * s, r * 0.88 * s, grad);
    }
  }
  for (let i = 0; i < o.count + 3; i++) {
    const a = i * 2.4;
    ellipse(ctx, x + Math.cos(a) * 22 * s, y - 62 * s + Math.sin(a) * 18 * s, 4.6 * s, 4.6 * s, o.color);
  }
}

function drawLamp(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 18 * s, 5 * s, "rgba(60,45,20,.28)");
  if (!flat) ellipse(ctx, x, y - 74 * s, 30 * s, 30 * s, "rgba(255,214,90,.30)");
  ctx.strokeStyle = "#33415c"; ctx.lineWidth = 5 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62 * s); ctx.stroke();
  box(ctx, x - 13 * s, y - 58 * s, 26 * s, 30 * s, 5 * s, "#ffd60a", flat);
  poly(ctx, [[x - 17 * s, y - 88 * s], [x, y - 102 * s], [x + 17 * s, y - 88 * s]],
    o.color, flat ? "#17263f" : null, 2.6);
  ellipse(ctx, x, y - 73 * s, 6 * s, 8 * s, "#fff7cc");
}

function drawBarrels(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 40 * s, 7 * s, "rgba(60,45,20,.25)");
  for (let i = 0; i < o.count; i++) {
    const bx = x + (i - (o.count - 1) / 2) * 27 * s;
    const by = y - (i % 2) * 4 * s;
    if (flat) {
      ctx.fillStyle = o.color;
    } else {
      const grad = ctx.createLinearGradient(bx - 13 * s, by, bx + 13 * s, by);
      grad.addColorStop(0, shade(o.color, -36));
      grad.addColorStop(0.5, shade(o.color, 34));
      grad.addColorStop(1, shade(o.color, -36));
      ctx.fillStyle = grad;
    }
    ctx.beginPath();
    ctx.ellipse(bx, by - 20 * s, 14 * s, 21 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = flat ? "#17263f" : "rgba(23,38,63,.45)";
    ctx.lineWidth = flat ? 3 * s : 1.8 * s;
    ctx.stroke();
    ellipse(ctx, bx, by - 40 * s, 12 * s, 4.5 * s, flat ? "#ffffff" : shade(o.color, 52));
    ctx.strokeStyle = "rgba(60,40,20,.6)"; ctx.lineWidth = 2.6 * s;
    for (const dy of [-30, -12]) {
      ctx.beginPath();
      ctx.ellipse(bx, by + dy * s, 13.6 * s, 4 * s, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  }
}

function drawCrates(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 40 * s, 7 * s, "rgba(60,45,20,.25)");
  box(ctx, x - 34 * s, y, 32 * s, 30 * s, 8 * s, "#c98d54", flat);
  box(ctx, x + 2 * s, y, 32 * s, 30 * s, 8 * s, "#b97a3f", flat);
  box(ctx, x - 16 * s, y - 30 * s, 32 * s, 28 * s, 8 * s, o.color, flat);
  ctx.strokeStyle = "rgba(70,45,20,.55)"; ctx.lineWidth = 2.4 * s;
  for (const [cx, cy] of [[x - 18 * s, y - 15 * s], [x + 18 * s, y - 15 * s], [x, y - 44 * s]]) {
    ctx.beginPath();
    ctx.moveTo(cx - 12 * s, cy - 11 * s); ctx.lineTo(cx + 12 * s, cy + 11 * s);
    ctx.moveTo(cx + 12 * s, cy - 11 * s); ctx.lineTo(cx - 12 * s, cy + 11 * s);
    ctx.stroke();
  }
  for (let i = 0; i < o.count + 1; i++) {
    ellipse(ctx, x + (i - o.count / 2) * 9 * s, y - 62 * s, 5 * s, 5 * s, o.accent);
  }
}

function drawUmbrella(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 40 * s, 7 * s, "rgba(60,45,20,.25)");
  ctx.strokeStyle = "#7f4f24"; ctx.lineWidth = 4.5 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6 * s, y - 66 * s); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i * Math.PI) / 6;
    const a1 = Math.PI + ((i + 1) * Math.PI) / 6;
    poly(ctx, [
      [x + 6 * s, y - 66 * s],
      [x + 6 * s + Math.cos(a0) * 46 * s, y - 66 * s + Math.sin(a0) * 30 * s],
      [x + 6 * s + Math.cos(a1) * 46 * s, y - 66 * s + Math.sin(a1) * 30 * s],
    ], i % 2 ? "#ffffff" : o.color, flat ? "#17263f" : "rgba(23,38,63,.3)", flat ? 2.6 : 1.4);
  }
  ellipse(ctx, x + 6 * s, y - 98 * s, 5 * s, 5 * s, o.accent);
  box(ctx, x - 24 * s, y, 48 * s, 12 * s, 6 * s, o.accent, flat);
}

function drawCart(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 44 * s, 7 * s, "rgba(60,45,20,.25)");
  box(ctx, x - 38 * s, y - 18 * s, 76 * s, 26 * s, 9 * s, o.color, flat);
  for (let i = 0; i < 6; i++) {
    ellipse(ctx, x - 28 * s + i * 11 * s, y - 50 * s - (i % 2) * 6 * s, 7.5 * s, 7.5 * s,
      i % 2 ? o.accent : "#ffd60a");
  }
  for (const dx of [-24, 24]) {
    ellipse(ctx, x + dx * s, y - 10 * s, 12 * s, 12 * s, "#33415c");
    ellipse(ctx, x + dx * s, y - 10 * s, 5 * s, 5 * s, "#e9ecef");
  }
  ctx.strokeStyle = "#7f4f24"; ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x + 38 * s, y - 30 * s); ctx.lineTo(x + 52 * s, y - 44 * s);
  ctx.stroke();
}

function drawFountain(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 44 * s, 9 * s, "rgba(60,45,20,.25)");
  if (flat) {
    ellipse(ctx, x, y - 14 * s, 42 * s, 16 * s, "#4cc9f0");
    ctx.beginPath();
    ctx.ellipse(x, y - 14 * s, 42 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#17263f"; ctx.lineWidth = 3.4 * s; ctx.stroke();
  } else {
    ellipse(ctx, x, y - 8 * s, 42 * s, 15 * s, "#8d99ae");
    ellipse(ctx, x, y - 14 * s, 40 * s, 14 * s, "#4cc9f0");
    ellipse(ctx, x - 12 * s, y - 17 * s, 16 * s, 5 * s, "rgba(255,255,255,.55)");
  }
  box(ctx, x - 6 * s, y - 14 * s, 12 * s, 34 * s, 4 * s, "#adb5bd", flat);
  ellipse(ctx, x, y - 52 * s, 20 * s, 7 * s, "#4cc9f0");
  ctx.strokeStyle = "rgba(120,220,255,.95)"; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 66 * s);
    ctx.quadraticCurveTo(x + dx * s, y - 58 * s, x + dx * 1.5 * s, y - 30 * s);
    ctx.stroke();
  }
  ellipse(ctx, x, y - 70 * s, 6 * s, 8 * s, o.color);
}

function drawSign(ctx, o, x, y, flat) {
  const s = o.scale;
  ellipse(ctx, x, y + 3 * s, 20 * s, 5 * s, "rgba(60,45,20,.28)");
  ctx.strokeStyle = "#7f4f24"; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 78 * s); ctx.stroke();
  poly(ctx, [[x - 30 * s, y - 78 * s], [x + 24 * s, y - 78 * s], [x + 38 * s, y - 66 * s],
    [x + 24 * s, y - 54 * s], [x - 30 * s, y - 54 * s]],
    o.color, flat ? "#17263f" : "rgba(23,38,63,.4)", flat ? 3 : 1.8);
  poly(ctx, [[x + 30 * s, y - 50 * s], [x - 20 * s, y - 50 * s], [x - 34 * s, y - 39 * s],
    [x - 20 * s, y - 28 * s], [x + 30 * s, y - 28 * s]],
    o.accent, flat ? "#17263f" : "rgba(23,38,63,.4)", flat ? 3 : 1.8);
  ellipse(ctx, x - 14 * s, y - 66 * s, 6 * s, 6 * s, "#ffffff");
  ellipse(ctx, x + 12 * s, y - 39 * s, 6 * s, 6 * s, "#ffffff");
}

const PAINTERS = {
  stall: drawStall, boat: drawBoat, house: drawHouse, tree: drawTree,
  lamp: drawLamp, barrels: drawBarrels, crate: drawCrates,
  umbrella: drawUmbrella, cart: drawCart, fountain: drawFountain, sign: drawSign,
};

// Trim band at the foot of every prop: dots, stripes, or triangles in the
// accent colour. It is the fair pattern/accent difference carrier — same
// object, same place, only the trim changes.
function drawTrim(ctx, o, x, y) {
  const s = o.scale;
  const w = 30 * s;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - w, y - 11 * s, w * 2, 10 * s);
  ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,.88)";
  ctx.fillRect(x - w, y - 11 * s, w * 2, 10 * s);
  ctx.fillStyle = o.accent;
  for (let i = 0; i < 6; i++) {
    const tx = x - w + 5 * s + i * 10 * s;
    if (o.pattern === 0) {
      ellipse(ctx, tx, y - 6 * s, 3.2 * s, 3.2 * s, o.accent);
    } else if (o.pattern === 1) {
      ctx.fillRect(tx - 2 * s, y - 11 * s, 4 * s, 10 * s);
    } else {
      poly(ctx, [[tx - 4 * s, y - 2 * s], [tx + 4 * s, y - 2 * s], [tx, y - 10 * s]], o.accent);
    }
  }
  ctx.restore();
}

export function drawProp(ctx, obj, x, y, flat) {
  const painter = PAINTERS[obj.kind] || drawCrates;
  const mirrored = obj.flip < 0 && ["sign", "boat", "cart", "umbrella"].includes(obj.kind);
  if (mirrored) {
    ctx.save();
    ctx.translate(x * 2, 0);
    ctx.scale(-1, 1);
    painter(ctx, obj, x, y, flat);
    ctx.restore();
  } else {
    painter(ctx, obj, x, y, flat);
  }
  drawTrim(ctx, obj, x, y);
}
