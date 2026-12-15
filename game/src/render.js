// Frame painter: header counter, the twin pictures, markers, and controls.
// Both panels share one camera, one light, and identical positions; only the
// twelve designed differences (and the chosen art style) may change.

import { variantOf, SCENE_NAMES } from "./scenes.js";
import { drawCharacter } from "./characters.js";
import { drawProp } from "./objects.js";

export const PANELS = [
  { x: 24, y: 104, w: 604, h: 548 },
  { x: 652, y: 104, w: 604, h: 548 },
];

export function getButtons(state) {
  const defs = [
    ["classic", "CLASSIC"], ["timed", "TIMED 3:00"], ["nohint", "NO-HINT"],
    ["marathon", "MARATHON"], ["hint", `HINT x${state.hints}`],
    ["zoom", state.zoom ? "ZOOM ON" : "ZOOM"],
    ["style", state.style === "iso" ? "STYLE: 3D" : "STYLE: FLAT"],
    ["gallery", "24 SCENES"], ["next", "NEXT >"],
  ];
  let x = 24;
  return defs.map(([id, label]) => {
    const w = id === "marathon" || id === "gallery" ? 142 : id === "style" ? 138 : 124;
    const button = { id, label, x, y: 668, w, h: 50, active: state.mode === id };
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

function drawBackdrop(ctx, scene, panel, flat) {
  const { x, y, w, h } = panel;
  const sky = ctx.createLinearGradient(x, y, x, y + 240);
  sky.addColorStop(0, scene.skyTop);
  sky.addColorStop(1, scene.skyMid);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Sun, clouds, and a distant skyline — identical in both pictures.
  ctx.beginPath();
  ctx.arc(x + 520, y + 58, 30, 0, Math.PI * 2);
  ctx.fillStyle = scene.sun;
  ctx.fill();
  ctx.strokeStyle = flat ? "#17263f" : "rgba(255,180,60,.7)";
  ctx.lineWidth = flat ? 3 : 5;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.92)";
  for (const [cx, cy, s] of [[90, 52, 1], [250, 36, 0.75], [410, 66, 0.9]]) {
    for (const [dx, dy, r] of [[0, 0, 24], [24, 4, 18], [-24, 5, 17]]) {
      ctx.beginPath();
      ctx.ellipse(x + cx + dx * s, y + cy + dy * s, r * s, r * 0.55 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = flat ? "#5b8e7d" : "rgba(70,120,110,.55)";
  const skyline = [46, 78, 58, 92, 64, 84, 52, 74, 60, 88, 56, 70];
  skyline.forEach((height, i) => {
    const bx = x + 8 + i * 50;
    ctx.fillRect(bx, y + 168 - height, 42, height);
    ctx.beginPath();
    ctx.moveTo(bx - 3, y + 168 - height);
    ctx.lineTo(bx + 21, y + 146 - height);
    ctx.lineTo(bx + 45, y + 168 - height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,244,190,.85)";
    ctx.fillRect(bx + 9, y + 176 - height, 8, 11);
    ctx.fillRect(bx + 25, y + 176 - height, 8, 11);
    ctx.fillStyle = flat ? "#5b8e7d" : "rgba(70,120,110,.55)";
  });
  // Harbor water strip, then the plaza the cast stands on.
  const water = ctx.createLinearGradient(x, y + 150, x, y + 196);
  water.addColorStop(0, "#35b6d9");
  water.addColorStop(1, "#1d7fb8");
  ctx.fillStyle = water;
  ctx.fillRect(x, y + 150, w, 48);
  ctx.strokeStyle = "rgba(255,255,255,.65)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(x + 42 + i * 66, y + 172 + (i % 2) * 12, 15, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
  ctx.fillStyle = scene.ground;
  ctx.fillRect(x, y + 196, w, h - 196);
  if (flat) {
    ctx.fillStyle = "rgba(23,38,63,.08)";
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 12; col++) {
        if ((row + col) % 2 === 0) ctx.fillRect(x + col * 51, y + 196 + row * 51, 51, 51);
      }
    }
  } else {
    // Isometric diamond paving gives the plaza its 3D floor.
    ctx.strokeStyle = "rgba(146,104,52,.35)";
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 8; col++) {
        const cx = x + 44 + col * 88 + (row % 2) * 44;
        const cy = y + 222 + row * 44;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx + 44, cy);
        ctx.lineTo(cx, cy + 22);
        ctx.lineTo(cx - 44, cy);
        ctx.closePath();
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = "rgba(255,255,255,.13)";
          ctx.fill();
        }
        ctx.stroke();
      }
    }
  }
}

function drawMarker(ctx, cx, cy, radius, color, pulse) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius + (pulse || 0), 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + (pulse || 0), 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + radius * 0.72, cy - radius * 0.72, 13, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + radius * 0.72 - 5, cy - radius * 0.72);
  ctx.lineTo(cx + radius * 0.72 - 1, cy - radius * 0.72 + 5);
  ctx.lineTo(cx + radius * 0.72 + 6, cy - radius * 0.72 - 5);
  ctx.stroke();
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
    if (!shown) continue;
    const px = panel.x + shown.x;
    const py = panel.y + shown.y;
    if (shown.kind === "character") {
      drawCharacter(ctx, { ...shown, scale: shown.scale * 1.14 }, px, py, flat);
    }
    else drawProp(ctx, shown, px, py, flat);
  }
  for (const diff of scene.differences) {
    if (state.found.has(diff.id)) {
      drawMarker(ctx, panel.x + diff.x, panel.y + diff.y, diff.radius, "#22c55e", 0);
    } else if (state.revealed && state.revealed.has(diff.id)) {
      drawMarker(ctx, panel.x + diff.x, panel.y + diff.y, diff.radius, "#e63946", 0);
    }
  }
  if (state.hintId !== null && state.hintUntil > state.now) {
    const diff = scene.differences.find((d) => d.id === state.hintId);
    if (diff) {
      const pulse = Math.sin(state.now / 130) * 6;
      drawMarker(ctx, panel.x + diff.x, panel.y + diff.y, diff.radius, "#f59e0b", pulse);
    }
  }
  if (state.miss && state.miss.side === side && state.miss.until > state.now) {
    const { x, y } = state.miss;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
    ctx.strokeStyle = "#e63946"; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  ctx.restore();
  rounded(ctx, panel.x, panel.y, panel.w, panel.h, 18, null, "#0d2138", 5);
  rounded(ctx, panel.x + 14, panel.y + 12, 118, 34, 17, "rgba(13,33,56,.82)");
  text(ctx, side === 0 ? "ORIGINAL" : "CHANGED", panel.x + 73, panel.y + 30, 16, "#ffffff", "center");
}

function formatTime(seconds) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.floor(Math.max(0, seconds) % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function drawHeader(ctx, state) {
  const left = state.scene.differences.length - state.found.size;
  text(ctx, "TWIN HARBOR", 26, 34, 40, "#ffffff", "left", 900);
  text(ctx, `${state.scene.name}  •  24 scenes  •  288 differences`, 28, 74, 19, "#bfe3ff", "left", 700);
  rounded(ctx, 512, 14, 256, 76, 38, left === 0 ? "#22c55e" : "#ffb703", "#ffffff", 4);
  text(ctx, left === 0 ? "ALL FOUND!" : `${left} LEFT`, 640, 42, 40, "#17263f", "center", 900);
  text(ctx, `${state.found.size} of 12 found`, 640, 74, 17, "#5c4300", "center", 800);
  const timeValue = state.mode === "timed" ? formatTime(state.timeLeft) : formatTime(state.elapsed);
  text(ctx, `SCORE ${state.score}`, 1254, 30, 26, "#ffffff", "right", 900);
  text(ctx, `TIME ${timeValue}   STREAK x${state.streak}`, 1254, 68, 19,
    state.mode === "timed" && state.timeLeft < 30 ? "#ff8fa3" : "#bfe3ff", "right", 800);
}

function drawControls(ctx, state) {
  for (const button of getButtons(state)) {
    const fill = button.active ? "#ffb703" : "#1f4a73";
    rounded(ctx, button.x, button.y, button.w, button.h, 14, fill,
      button.active ? "#ffffff" : "#3d7ab5", button.active ? 3.4 : 2);
    text(ctx, button.label, button.x + button.w / 2, button.y + 26, 17,
      button.active ? "#17263f" : "#ffffff", "center", 900);
  }
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(44 + i * 30, 756, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? "#22c55e" : "#31597f";
    ctx.fill();
    ctx.strokeStyle = "#bfe3ff"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  text(ctx, "Click a difference in either picture   •   H hint   •   Z zoom   •   N next scene   •   G gallery",
    430, 756, 18, "#d8efff", "left", 700);
}

function drawGallery(ctx, state) {
  ctx.fillStyle = "rgba(10,26,46,.94)";
  ctx.fillRect(0, 0, 1280, 800);
  text(ctx, "24 HARBOR SCENES — 288 DIFFERENCES", 640, 48, 36, "#ffffff", "center", 900);
  text(ctx, "Pick a scene. Every scene hides 12 big, fair differences.", 640, 88, 19, "#bfe3ff", "center", 700);
  SCENE_NAMES.forEach((name, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 44 + col * 304;
    const y = 118 + row * 104;
    const done = state.completed.has(i);
    rounded(ctx, x, y, 284, 88, 16, done ? "#14532d" : "#1f4a73",
      i === state.sceneIndex ? "#ffb703" : "#3d7ab5", i === state.sceneIndex ? 4 : 2);
    text(ctx, `${i + 1}. ${name}`, x + 18, y + 30, 19, "#ffffff", "left", 900);
    text(ctx, done ? "COMPLETE  ★★★" : "12 differences", x + 18, y + 62, 16,
      done ? "#86efac" : "#bfe3ff", "left", 700);
  });
  text(ctx, "Press G or click a scene to play", 640, 762, 18, "#d8efff", "center", 700);
}

function drawOverlay(ctx, state) {
  if (state.phase !== "won" && state.phase !== "lost") return;
  ctx.fillStyle = "rgba(10,26,46,.55)";
  ctx.fillRect(0, 0, 1280, 800);
  for (const piece of state.confetti) {
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rot);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
  rounded(ctx, 390, 252, 500, 286, 26, "#ffffff", "#ffb703", 6);
  const won = state.phase === "won";
  text(ctx, won ? "SCENE COMPLETE!" : "TIME'S UP!", 640, 316, 42, "#17263f", "center", 900);
  text(ctx, won ? `All 12 differences found in ${state.scene.name}` : `${state.found.size} of 12 found — the rest are circled for you`,
    640, 364, 19, "#40566e", "center", 700);
  text(ctx, `Score ${state.score}   •   Best streak x${state.bestStreak}   •   Misses ${state.misses}`,
    640, 406, 20, "#17263f", "center", 800);
  rounded(ctx, 470, 446, 340, 58, 29, "#22c55e", "#14532d", 3);
  text(ctx, won ? "NEXT SCENE  (N)" : "TRY AGAIN  (R)", 640, 476, 22, "#ffffff", "center", 900);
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
  for (let i = 0; i < 24; i++) {
    const cx = 44 + (i % 4) * 304;
    const cy = 118 + Math.floor(i / 4) * 104;
    if (x >= cx && x <= cx + 284 && y >= cy && y <= cy + 88) return i;
  }
  return -1;
}
