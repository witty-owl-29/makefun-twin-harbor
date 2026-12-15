// Frame painter v2: slim header, two big dense pictures, small numbered
// markers, one row of controls. Both panels share camera, light, and every
// position; only the twelve fair differences may change between them.

import { variantOf, buildScene, SCENE_NAMES } from "./scenes.js";
import { drawCharacter } from "./characters.js";
import { drawProp } from "./objects.js";

export const PANELS = [
  { x: 18, y: 92, w: 614, h: 566 },
  { x: 648, y: 92, w: 614, h: 566 },
];

export function getButtons(state) {
  const defs = [
    ["classic", "CLASSIC"], ["timed", "TIMED 3:00"], ["nohint", "NO-HINT"],
    ["marathon", "MARATHON"], ["hint", `HINT x${state.hints}`],
    ["zoom", state.zoom ? "ZOOM ON" : "ZOOM"],
    ["style", state.style === "iso" ? "STYLE: 3D" : "STYLE: FLAT"],
    ["gallery", "36 SCENES"], ["next", "NEXT >"],
  ];
  let x = 18;
  return defs.map(([id, label]) => {
    const w = id === "marathon" || id === "gallery" ? 142 : id === "style" ? 138 : 124;
    const button = { id, label, x, y: 668, w, h: 46, active: state.mode === id };
    x += w + 10;
    return button;
  });
}

function rounded(ctx, x, y, w, h, r, fill, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.stroke(); }
}

function text(ctx, value, x, y, size, color, align, weight) {
  ctx.font = `${weight || 800} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

const BUNTING = ["#e63946", "#ffb703", "#2a9d8f", "#4361ee", "#ef476f", "#f4841f"];

// Layered backdrop: sky life, varied skyline with lit windows, lighthouse,
// water with reflections, cobbled plaza, bunting, foreground dock edge.
// Biome changes palette and dressing; layout is identical in both panels.
function drawBackdrop(ctx, scene, panel, flat) {
  const { x, y, w, h } = panel;
  const biome = scene.biome;
  const sky = ctx.createLinearGradient(x, y, x, y + 210);
  sky.addColorStop(0, biome.skyTop);
  sky.addColorStop(1, biome.skyMid);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const night = biome.id === "night";
  // Sun or moon with a soft halo.
  ctx.beginPath();
  ctx.arc(x + 536, y + 52, 44, 0, Math.PI * 2);
  ctx.fillStyle = night ? "rgba(244,241,216,.18)" : "rgba(255,209,102,.35)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 536, y + 52, night ? 24 : 30, 0, Math.PI * 2);
  ctx.fillStyle = biome.sun;
  ctx.fill();
  if (night) {
    ctx.beginPath();
    ctx.arc(x + 526, y + 44, 20, 0, Math.PI * 2);
    ctx.fillStyle = biome.skyTop;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 42; i++) {
      ctx.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
      ctx.fillRect(x + ((i * 149) % 590) + 8, y + ((i * 53) % 120) + 8, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  // Clouds and birds.
  ctx.fillStyle = night ? "rgba(180,200,235,.28)" : "rgba(255,255,255,.92)";
  for (const [cx, cy, s] of [[92, 46, 1], [262, 32, 0.72], [420, 60, 0.88]]) {
    for (const [dx, dy, r] of [[0, 0, 24], [24, 4, 18], [-24, 5, 17]]) {
      ctx.beginPath();
      ctx.ellipse(x + cx + dx * s, y + cy + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = night ? "rgba(220,232,255,.7)" : "rgba(23,54,94,.65)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (const [bx, by, s] of [[150, 84, 1], [196, 70, 0.8], [356, 92, 0.9], [472, 76, 0.7]]) {
    ctx.beginPath();
    ctx.arc(x + bx - 8 * s, y + by, 8 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + bx + 8 * s, y + by, 8 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // Varied skyline: chimneys, awnings, lit windows, snow caps when snowy.
  const skyline = [52, 86, 64, 98, 70, 90, 58, 80, 66, 94, 60, 76];
  skyline.forEach((height, i) => {
    const bx = x + 6 + i * 51;
    ctx.fillStyle = biome.house;
    ctx.fillRect(bx, y + 168 - height, 44, height);
    ctx.beginPath();
    ctx.moveTo(bx - 3, y + 168 - height);
    ctx.lineTo(bx + 22, y + 144 - height);
    ctx.lineTo(bx + 47, y + 168 - height);
    ctx.closePath();
    ctx.fillStyle = flat ? biome.house : "rgba(23,38,63,.35)";
    ctx.fill();
    if (biome.id === "snow") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(bx + 8, y + 156 - height);
      ctx.lineTo(bx + 22, y + 144 - height);
      ctx.lineTo(bx + 36, y + 156 - height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,244,190,.92)";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        if ((i + r + c) % 3 !== 0) ctx.fillRect(bx + 8 + c * 18, y + 178 - height + r * 20, 9, 12);
      }
    }
    ctx.fillStyle = BUNTING[i % BUNTING.length];
    ctx.fillRect(bx + 4, y + 152, 36, 7);
  });
  // Lighthouse on the right, beam at night and dusk.
  const lx = x + 566;
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath();
  ctx.moveTo(lx - 15, y + 170);
  ctx.lineTo(lx - 10, y + 78);
  ctx.lineTo(lx + 10, y + 78);
  ctx.lineTo(lx + 15, y + 170);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.fillRect(lx - 13, y + 104, 26, 14);
  ctx.fillRect(lx - 14, y + 136, 28, 14);
  ctx.fillStyle = "#ffd60a";
  ctx.fillRect(lx - 8, y + 62, 16, 16);
  ctx.fillStyle = "#33415c";
  ctx.beginPath();
  ctx.moveTo(lx - 13, y + 62);
  ctx.lineTo(lx, y + 46);
  ctx.lineTo(lx + 13, y + 62);
  ctx.closePath();
  ctx.fill();
  if (night || biome.id === "dusk") {
    ctx.beginPath();
    ctx.moveTo(lx - 8, y + 70);
    ctx.lineTo(x + 330, y + 118);
    ctx.lineTo(x + 330, y + 152);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,240,170,.20)";
    ctx.fill();
  }
  // Water with sparkle and house reflections.
  const water = ctx.createLinearGradient(x, y + 158, x, y + 204);
  water.addColorStop(0, biome.water);
  water.addColorStop(1, "rgba(13,60,110,.9)");
  ctx.fillStyle = water;
  ctx.fillRect(x, y + 158, w, 46);
  ctx.strokeStyle = "rgba(255,255,255,.6)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 11; i++) {
    ctx.beginPath();
    ctx.arc(x + 36 + i * 56, y + 176 + (i % 2) * 13, 14, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,244,190,.35)";
  for (let i = 0; i < 12; i++) ctx.fillRect(x + 14 + i * 51, y + 188, 20, 3);
  // Plaza: warm ground, diamond paving, scattered rugs and puddle shine.
  ctx.fillStyle = biome.ground;
  ctx.fillRect(x, y + 204, w, h - 204);
  ctx.strokeStyle = flat ? "rgba(23,38,63,.14)" : "rgba(146,104,52,.32)";
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 9; row++) {
    for (let col = -1; col < 8; col++) {
      const cx = x + 44 + col * 88 + (row % 2) * 44;
      const cy = y + 228 + row * 42;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 21);
      ctx.lineTo(cx + 44, cy);
      ctx.lineTo(cx, cy + 21);
      ctx.lineTo(cx - 44, cy);
      ctx.closePath();
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = "rgba(255,255,255,.12)";
        ctx.fill();
      }
      ctx.stroke();
    }
  }
  for (const [rx, ry, rw, c] of [[70, 470, 120, "#c75146"], [330, 520, 150, "#2a7f8f"], [480, 452, 110, "#7b5ea7"]]) {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.ellipse(x + rx, y + ry, rw / 2, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (biome.id === "reef") {
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(x + ((i * 173) % 580) + 14, y + 220 + ((i * 97) % 300), 3 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
  if (biome.id === "snow") {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      ctx.arc(x + ((i * 131) % 600) + 6, y + ((i * 71) % 520) + 10, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Bunting strings across the plaza top, lanterns glowing at night.
  for (const [y0, sag] of [[196, 26], [222, 20]]) {
    ctx.strokeStyle = "rgba(23,38,63,.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + y0);
    ctx.quadraticCurveTo(x + w / 2, y + y0 + sag * 2, x + w - 4, y + y0);
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const bx = x + 4 + t * (w - 8);
      const by = y + y0 + sag * 2 * 2 * t * (1 - t);
      ctx.fillStyle = BUNTING[i % BUNTING.length];
      ctx.beginPath();
      ctx.moveTo(bx - 9, by);
      ctx.lineTo(bx + 9, by);
      ctx.lineTo(bx, by + 17);
      ctx.closePath();
      ctx.fill();
      if (night) {
        ctx.beginPath();
        ctx.arc(bx, by + 8, 13, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,214,90,.22)";
        ctx.fill();
      }
    }
  }
  // Foreground dock edge so the picture has a near layer too.
  ctx.fillStyle = "rgba(96,64,36,.92)";
  ctx.fillRect(x, y + h - 20, w, 20);
  ctx.fillStyle = "rgba(255,255,255,.16)";
  for (let i = 0; i < 10; i++) ctx.fillRect(x + 8 + i * 62, y + h - 20, 3, 20);
}

// Small numbered ring: proves a find without hiding the picture.
function drawMarker(ctx, cx, cy, radius, color, number, pulse) {
  const r = Math.max(24, radius) + (pulse || 0);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + r * 0.78, cy - r * 0.78, 12, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  text(ctx, String(number), cx + r * 0.78, cy - r * 0.78 + 1, 14, "#ffffff", "center", 900);
}

function drawPanel(ctx, state, side) {
  const panel = PANELS[side];
  const scene = state.scene;
  const flat = state.style === "flat";
  ctx.save();
  rounded(ctx, panel.x, panel.y, panel.w, panel.h, 18, null, null);
  ctx.clip();
  drawBackdrop(ctx, scene, panel, flat);
  const diffById = new Map(scene.differences.map((d) => [d.id, d]));
  for (const obj of scene.objects) {
    const shown = side === 1 ? variantOf(obj, diffById.get(obj.id)) : obj;
    const px = panel.x + shown.x;
    const py = panel.y + shown.y;
    if (shown.kind === "character") {
      drawCharacter(ctx, { ...shown, scale: shown.scale * 1.18 }, px, py, flat);
    } else {
      drawProp(ctx, shown, px, py, flat);
    }
  }
  scene.differences.forEach((diff, i) => {
    if (state.found.has(diff.id)) {
      drawMarker(ctx, panel.x + diff.x, panel.y + diff.y, diff.radius, "#22c55e", i + 1, 0);
    } else if (state.revealed && state.revealed.has(diff.id)) {
      drawMarker(ctx, panel.x + diff.x, panel.y + diff.y, diff.radius, "#e63946", i + 1, 0);
    }
  });
  if (state.hintId !== null && state.hintUntil > state.now) {
    const idx = scene.differences.findIndex((d) => d.id === state.hintId);
    if (idx >= 0) {
      const diff = scene.differences[idx];
      const pulse = Math.sin(state.now / 130) * 5;
      drawMarker(ctx, panel.x + diff.x, panel.y + diff.y, diff.radius, "#f59e0b", idx + 1, pulse);
    }
  }
  if (state.miss && state.miss.side === side && state.miss.until > state.now) {
    const { x, y } = state.miss;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
    ctx.strokeStyle = "#e63946"; ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
  ctx.restore();
  rounded(ctx, panel.x, panel.y, panel.w, panel.h, 18, null, "#0d2138", 5);
  rounded(ctx, panel.x + 12, panel.y + 10, 112, 30, 15, "rgba(13,33,56,.82)");
  text(ctx, side === 0 ? "ORIGINAL" : "CHANGED", panel.x + 68, panel.y + 26, 15, "#ffffff", "center");
}

function formatTime(seconds) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.floor(Math.max(0, seconds) % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function drawHeader(ctx, state) {
  const left = state.scene.differences.length - state.found.size;
  text(ctx, "TIDE-FLIP HARBOR", 20, 30, 36, "#ffffff", "left", 900);
  text(ctx, `${state.scene.name} • ${state.scene.difficulty} • 36 scenes • 432 diffs`,
    22, 66, 18, "#bfe3ff", "left", 700);
  rounded(ctx, 528, 10, 224, 72, 36, left === 0 ? "#22c55e" : "#ffb703", "#ffffff", 4);
  text(ctx, left === 0 ? "ALL FOUND!" : `${left} LEFT`, 640, 38, 38, "#17263f", "center", 900);
  text(ctx, `${state.found.size} of 12 found`, 640, 68, 16, "#5c4300", "center", 800);
  const timeValue = state.mode === "timed" ? formatTime(state.timeLeft) : formatTime(state.elapsed);
  text(ctx, `SCORE ${state.score}`, 1260, 28, 26, "#ffffff", "right", 900);
  text(ctx, `TIME ${timeValue}   STREAK x${state.streak}`, 1260, 64, 19,
    state.mode === "timed" && state.timeLeft < 30 ? "#ff8fa3" : "#bfe3ff", "right", 800);
}

function drawControls(ctx, state) {
  for (const button of getButtons(state)) {
    const fill = button.active ? "#ffb703" : "#1f4a73";
    rounded(ctx, button.x, button.y, button.w, button.h, 14, fill,
      button.active ? "#ffffff" : "#3d7ab5", button.active ? 3.4 : 2);
    text(ctx, button.label, button.x + button.w / 2, button.y + 24, 17,
      button.active ? "#17263f" : "#ffffff", "center", 900);
  }
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(38 + i * 28, 756, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? "#22c55e" : "#31597f";
    ctx.fill();
    ctx.strokeStyle = "#bfe3ff"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  text(ctx, "Click a difference in either picture   •   H hint   •   Z zoom   •   N next scene   •   G gallery",
    400, 756, 18, "#d8efff", "left", 700);
}

// Gallery with real miniature pictures of every scene, stars for finished.
function drawGallery(ctx, state) {
  ctx.fillStyle = "rgba(10,26,46,.96)";
  ctx.fillRect(0, 0, 1280, 800);
  text(ctx, "36 HARBOR SCENES — 432 DIFFERENCES", 640, 40, 34, "#ffffff", "center", 900);
  text(ctx, "Six biomes, easy to expert. Pick a scene; every picture hides 12 fair differences.",
    640, 76, 18, "#bfe3ff", "center", 700);
  SCENE_NAMES.forEach((name, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 26 + col * 208;
    const y = 100 + row * 104;
    const done = state.completed.has(i);
    rounded(ctx, x, y, 196, 94, 14, "#123252",
      i === state.sceneIndex ? "#ffb703" : "#3d7ab5", i === state.sceneIndex ? 4 : 2);
    const mini = buildScene(i);
    ctx.save();
    rounded(ctx, x + 6, y + 6, 184, 54, 9, null, null);
    ctx.clip();
    const sky = ctx.createLinearGradient(x, y, x, y + 60);
    sky.addColorStop(0, mini.biome.skyTop);
    sky.addColorStop(1, mini.biome.skyMid);
    ctx.fillStyle = sky;
    ctx.fillRect(x + 6, y + 6, 184, 54);
    ctx.fillStyle = mini.biome.house;
    for (let b = 0; b < 8; b++) ctx.fillRect(x + 10 + b * 23, y + 22 - (b % 3) * 5, 18, 18 + (b % 3) * 5);
    ctx.beginPath();
    ctx.arc(x + 168, y + 18, 9, 0, Math.PI * 2);
    ctx.fillStyle = mini.biome.sun;
    ctx.fill();
    ctx.fillStyle = mini.biome.water;
    ctx.fillRect(x + 6, y + 36, 184, 7);
    ctx.fillStyle = mini.biome.ground;
    ctx.fillRect(x + 6, y + 43, 184, 17);
    for (const obj of mini.objects) {
      ctx.beginPath();
      ctx.arc(x + 12 + obj.x * 0.29, y + 16 + obj.y * 0.07, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = obj.color;
      ctx.fill();
    }
    ctx.restore();
    const short = name.length > 21 ? `${name.slice(0, 20)}…` : name;
    text(ctx, `${i + 1}. ${short}`, x + 10, y + 72, 13, "#ffffff", "left", 900);
    rounded(ctx, x + 132, y + 10, 56, 20, 10, "rgba(13,33,56,.85)");
    text(ctx, done ? "★★★" : mini.difficulty, x + 160, y + 21, 11.5,
      done ? "#86efac" : "#ffd166", "center", 900);
  });
  text(ctx, "Press G or click a scene to play", 640, 756, 18, "#d8efff", "center", 700);
}

function drawOverlay(ctx, state) {
  if (state.phase !== "won" && state.phase !== "lost") return;
  ctx.fillStyle = "rgba(10,26,46,.45)";
  ctx.fillRect(0, 0, 1280, 800);
  for (const piece of state.confetti) {
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rot);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
  rounded(ctx, 415, 600, 450, 92, 24, "#ffffff", "#ffb703", 5);
  const won = state.phase === "won";
  text(ctx, won ? "SCENE COMPLETE!  ★★★" : "TIME'S UP!", 640, 632, 30, "#17263f", "center", 900);
  text(ctx, `Score ${state.score}   •   Best streak x${state.bestStreak}   •   ${won ? "NEXT SCENE (N)" : "TRY AGAIN (R)"}`,
    640, 666, 18, "#40566e", "center", 800);
}

export function drawFrame(ctx, state) {
  ctx.fillStyle = "#17365e";
  ctx.fillRect(0, 0, 1280, 800);
  if (state.view === "gallery") {
    drawGallery(ctx, state);
    return;
  }
  drawHeader(ctx, state);
  drawPanel(ctx, state, 0);
  drawPanel(ctx, state, 1);
  drawControls(ctx, state);
  drawOverlay(ctx, state);
}

export function galleryCellAt(x, y) {
  for (let i = 0; i < 36; i++) {
    const cx = 26 + (i % 6) * 208;
    const cy = 100 + Math.floor(i / 6) * 104;
    if (x >= cx && x <= cx + 196 && y >= cy && y <= cy + 94) return i;
  }
  return -1;
}
