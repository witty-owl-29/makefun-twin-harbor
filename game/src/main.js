// Twin Harbor game state: modes, timer, hints, streaks, zoom lens, input.
// Click either picture; a correct find rings the difference on both sides.

import { buildScene, TOTAL_SCENES } from "./scenes.js";
import { drawFrame, getButtons, galleryCellAt, PANELS } from "./render.js";
import { playFound, playMiss, playHint, playWin } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const CONFETTI_COLORS = ["#e63946", "#ffb703", "#2a9d8f", "#4361ee", "#ef476f", "#ffd60a"];

const state = {
  sceneIndex: clampScene(Number(params.get("scene") || 0)),
  scene: null,
  style: params.get("style") === "flat" ? "flat" : "iso",
  mode: ["classic", "timed", "nohint", "marathon"].includes(params.get("mode"))
    ? params.get("mode") : "classic",
  view: params.get("view") === "gallery" ? "gallery" : "game",
  phase: "playing",
  found: new Set(),
  hints: 3,
  hintId: null,
  hintUntil: 0,
  miss: null,
  score: 0,
  streak: 0,
  bestStreak: 0,
  misses: 0,
  elapsed: 0,
  timeLeft: 180,
  zoom: false,
  mouse: null,
  completed: new Set(),
  confetti: [],
  now: 0,
  shot: params.get("shot") === "1",
};

function clampScene(value) {
  if (!Number.isFinite(value)) return 0;
  return ((Math.floor(value) % TOTAL_SCENES) + TOTAL_SCENES) % TOTAL_SCENES;
}

function startScene(index, keepScore) {
  state.sceneIndex = clampScene(index);
  state.scene = buildScene(state.sceneIndex);
  state.found = new Set();
  state.hints = state.mode === "nohint" ? 0 : 3;
  state.hintId = null;
  state.miss = null;
  state.phase = "playing";
  state.view = "game";
  state.elapsed = 0;
  state.timeLeft = 180;
  state.streak = 0;
  state.confetti = [];
  if (!keepScore) {
    state.score = 0;
    state.misses = 0;
    state.bestStreak = 0;
  }
}

function seedScreenshotState() {
  const foundCount = Math.max(0, Math.min(12, Number(params.get("found") || 0)));
  state.scene.differences.slice(0, foundCount).forEach((d) => state.found.add(d.id));
  if (foundCount > 0) {
    state.score = foundCount * 150;
    state.streak = Math.min(foundCount, 5);
    state.bestStreak = state.streak;
    state.elapsed = 74;
    state.timeLeft = 106;
  }
  if (params.get("view") === "win") {
    state.scene.differences.forEach((d) => state.found.add(d.id));
    state.phase = "won";
    state.score = 2100;
    state.bestStreak = 9;
    launchConfetti(true);
  }
  if (params.get("view") === "gallery") {
    [0, 1, 2, 4, 7, 11, 14, 20].forEach((i) => state.completed.add(i));
    state.view = "gallery";
  }
  // Screenshot presets: zoom lens parked on a difference, hint ring lit.
  if (params.get("zoom") === "1") {
    const target = state.scene.differences[foundCount] || state.scene.differences[0];
    state.zoom = true;
    state.mouse = { x: 648 + Math.min(target.x, 430), y: 92 + Math.min(target.y, 430) };
  }
  if (params.get("hint") === "1") {
    const target = state.scene.differences[foundCount + 1] || state.scene.differences[0];
    state.hintId = target.id;
    state.hintUntil = 999999;
    state.hints = 2;
  }
}

function launchConfetti(frozen) {
  state.confetti = Array.from({ length: 90 }, (_, i) => ({
    x: (i * 137) % 1280,
    y: frozen ? (i * 89) % 620 : -20 - (i % 9) * 26,
    vy: 1.6 + (i % 5) * 0.5,
    rot: (i * 0.7) % Math.PI,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  }));
}

function remainingDiffs() {
  return state.scene.differences.filter((d) => !state.found.has(d.id));
}

function finishScene() {
  state.phase = "won";
  state.completed.add(state.sceneIndex);
  state.score += state.mode === "timed" ? Math.round(state.timeLeft) * 5 : 300;
  launchConfetti(state.shot);
  playWin();
}

function registerFind(diff) {
  state.found.add(diff.id);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.score += 100 + state.streak * 25;
  if (state.hintId === diff.id) state.hintId = null;
  playFound(state.streak);
  if (state.found.size === state.scene.differences.length) finishScene();
}

function registerMiss(x, y, side) {
  state.misses += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 40);
  if (state.mode === "timed") state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.miss = { x, y, side, until: state.now + 650 };
  playMiss();
}

function useHint() {
  if (state.phase !== "playing" || state.hints <= 0) return;
  const remaining = remainingDiffs();
  if (!remaining.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 60);
  state.hintId = remaining[0].id;
  state.hintUntil = state.now + 2400;
  playHint();
}

function setMode(mode) {
  state.mode = mode;
  startScene(state.sceneIndex, mode === "marathon");
}

function nextScene() {
  const keep = state.mode === "marathon";
  startScene(state.sceneIndex + 1, keep);
}

function handleButton(id) {
  if (["classic", "timed", "nohint", "marathon"].includes(id)) setMode(id);
  else if (id === "hint") useHint();
  else if (id === "zoom") state.zoom = !state.zoom;
  else if (id === "style") state.style = state.style === "iso" ? "flat" : "iso";
  else if (id === "gallery") state.view = "gallery";
  else if (id === "next") nextScene();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function handleClick(event) {
  const point = canvasPoint(event);
  if (state.view === "gallery") {
    const cell = galleryCellAt(point.x, point.y);
    if (cell >= 0) startScene(cell, state.mode === "marathon");
    return;
  }
  for (const button of getButtons(state)) {
    if (point.x >= button.x && point.x <= button.x + button.w &&
        point.y >= button.y && point.y <= button.y + button.h) {
      handleButton(button.id);
      return;
    }
  }
  if (state.phase === "won") { nextScene(); return; }
  if (state.phase === "lost") { startScene(state.sceneIndex, false); return; }
  const side = PANELS.findIndex((p) =>
    point.x >= p.x && point.x <= p.x + p.w && point.y >= p.y && point.y <= p.y + p.h);
  if (side < 0) return;
  const localX = point.x - PANELS[side].x;
  const localY = point.y - PANELS[side].y;
  const hit = remainingDiffs().find((d) =>
    Math.hypot(d.x - localX, d.y - localY) <= Math.max(d.radius, 34));
  if (hit) registerFind(hit);
  else registerMiss(point.x, point.y, side);
}

canvas.addEventListener("click", handleClick);
canvas.addEventListener("mousemove", (event) => { state.mouse = canvasPoint(event); });
canvas.addEventListener("mouseleave", () => { state.mouse = null; });

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "z") state.zoom = !state.zoom;
  else if (key === "n") nextScene();
  else if (key === "r") startScene(state.sceneIndex, false);
  else if (key === "g") state.view = state.view === "gallery" ? "game" : "gallery";
  else if (key === "s") state.style = state.style === "iso" ? "flat" : "iso";
  else if (key === "1") setMode("classic");
  else if (key === "2") setMode("timed");
  else if (key === "3") setMode("nohint");
  else if (key === "4") setMode("marathon");
});

// Magnifier: a 2x lens over a snapshot of the frame just drawn.
const snapshot = document.createElement("canvas");
snapshot.width = 1280;
snapshot.height = 800;

function drawZoomLens() {
  if (!state.zoom || !state.mouse || state.view !== "game") return;
  const snapCtx = snapshot.getContext("2d");
  snapCtx.drawImage(canvas, 0, 0);
  const { x, y } = state.mouse;
  const radius = 104;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(snapshot, x - radius / 2, y - radius / 2, radius, radius,
    x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffb703";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
  ctx.strokeStyle = "#17263f";
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

let lastTick = performance.now();

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTick) / 1000);
  lastTick = nowMs;
  state.now = state.shot ? 1000 : nowMs;
  if (!state.shot && state.phase === "playing" && state.view === "game") {
    state.elapsed += dt;
    if (state.mode === "timed") {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.phase = "lost";
        state.revealed = new Set(remainingDiffs().map((d) => d.id));
      }
    }
  }
  if (!state.shot) {
    for (const piece of state.confetti) {
      piece.y += piece.vy;
      piece.rot += 0.03;
      if (piece.y > 820) piece.y = -20;
    }
  }
  drawFrame(ctx, state);
  drawZoomLens();
  requestAnimationFrame(frame);
}

startScene(state.sceneIndex, false);
seedScreenshotState();
requestAnimationFrame(frame);

// Exposed for play-testing: the same state the player sees, nothing hidden.
window.__twinHarbor = { state, startScene, useHint, nextScene };
