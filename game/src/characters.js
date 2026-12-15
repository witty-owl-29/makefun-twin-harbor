// Chunky harbor folk: big rounded bodies, one soft light, a contact shadow,
// and a hat + prop per role so each silhouette reads at thumbnail size.

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 255) + amount);
  const b = clamp((n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const HATS = {
  fisher: "#ffd60a", merchant: "#8338ec", sailor: "#ffffff", baker: "#ffffff",
  child: "#e63946", guard: "#adb5bd", painter: "#3a0ca3", farmer: "#e9c46a",
};

function drawHat(ctx, role, x, y, s, flat) {
  ctx.fillStyle = HATS[role] || "#ffd60a";
  ctx.strokeStyle = "rgba(23,38,63,.55)";
  ctx.lineWidth = flat ? 3 : 1.6;
  if (role === "baker") {
    ellipse(ctx, x, y - 14 * s, 17 * s, 13 * s, "#ffffff");
    ellipse(ctx, x - 11 * s, y - 8 * s, 10 * s, 8 * s, "#ffffff");
    ellipse(ctx, x + 11 * s, y - 8 * s, 10 * s, 8 * s, "#ffffff");
    roundRectPath(ctx, x - 14 * s, y - 8 * s, 28 * s, 9 * s, 4 * s);
    ctx.fillStyle = "#f1faee"; ctx.fill(); ctx.stroke();
  } else if (role === "merchant") {
    ellipse(ctx, x, y - 10 * s, 18 * s, 12 * s, HATS.merchant);
    ellipse(ctx, x + 4 * s, y - 20 * s, 8 * s, 7 * s, "#b388ff");
    ellipse(ctx, x, y - 12 * s, 4 * s, 4 * s, "#ffd60a");
  } else if (role === "guard") {
    ctx.beginPath();
    ctx.arc(x, y - 4 * s, 17 * s, Math.PI, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRectPath(ctx, x - 3 * s, y - 30 * s, 6 * s, 14 * s, 3 * s);
    ctx.fillStyle = "#e63946"; ctx.fill();
  } else if (role === "painter") {
    ellipse(ctx, x - 3 * s, y - 13 * s, 18 * s, 8 * s, HATS.painter);
    ellipse(ctx, x + 8 * s, y - 18 * s, 4 * s, 4 * s, HATS.painter);
  } else {
    // Wide brim for fisher/farmer, cap for sailor/child.
    const brim = role === "fisher" || role === "farmer" ? 24 : 17;
    ellipse(ctx, x, y - 8 * s, brim * s, 6 * s, HATS[role]);
    ctx.beginPath();
    ctx.arc(x, y - 8 * s, 14 * s, Math.PI, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (role === "child") ellipse(ctx, x + 18 * s, y - 7 * s, 9 * s, 4 * s, HATS.child);
  }
}

function drawProp(ctx, role, x, y, s, flip, accent) {
  ctx.lineCap = "round";
  if (role === "fisher") {
    ctx.strokeStyle = "#7f4f24"; ctx.lineWidth = 3.4 * s;
    ctx.beginPath();
    ctx.moveTo(x + flip * 14 * s, y - 34 * s);
    ctx.lineTo(x + flip * 40 * s, y - 78 * s);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(x + flip * 40 * s, y - 78 * s);
    ctx.lineTo(x + flip * 40 * s, y - 52 * s);
    ctx.stroke();
    ellipse(ctx, x + flip * 40 * s, y - 48 * s, 5 * s, 7 * s, "#ff8fa3");
  } else if (role === "baker") {
    ellipse(ctx, x + flip * 22 * s, y - 30 * s, 13 * s, 7 * s, "#e0a458");
    ctx.strokeStyle = "#b97a35"; ctx.lineWidth = 2 * s;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + flip * 22 * s + i * 7 * s, y - 34 * s);
      ctx.lineTo(x + flip * 22 * s + i * 7 * s + 3 * s, y - 28 * s);
      ctx.stroke();
    }
  } else if (role === "child") {
    ellipse(ctx, x + flip * 24 * s, y - 18 * s, 11 * s, 11 * s, accent);
    ellipse(ctx, x + flip * 20 * s, y - 22 * s, 4 * s, 4 * s, "rgba(255,255,255,.75)");
  } else if (role === "painter") {
    ellipse(ctx, x + flip * 24 * s, y - 30 * s, 13 * s, 10 * s, "#deb887");
    for (const [dx, c] of [[-6, "#e63946"], [0, "#ffd60a"], [6, "#2196c9"]]) {
      ellipse(ctx, x + flip * 24 * s + dx * s, y - 32 * s, 3.4 * s, 3.4 * s, c);
    }
  } else if (role === "merchant") {
    roundRectPath(ctx, x + flip * 12 * s, y - 34 * s, 20 * s, 16 * s, 3 * s);
    ctx.fillStyle = accent; ctx.fill();
    ctx.strokeStyle = "rgba(23,38,63,.5)"; ctx.lineWidth = 1.6 * s; ctx.stroke();
  } else if (role === "farmer") {
    ctx.strokeStyle = "#2a9d8f"; ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(x + flip * 18 * s, y - 22 * s);
    ctx.lineTo(x + flip * 26 * s, y - 52 * s);
    ctx.stroke();
    ellipse(ctx, x + flip * 27 * s, y - 56 * s, 8 * s, 10 * s, "#57cc99");
  }
}

// One harbor person, feet at (x, y). flat=true swaps soft shading for a bold
// poster outline; the pose and proportions stay identical between panels.
export function drawCharacter(ctx, obj, x, y, flat) {
  const s = obj.scale;
  const flip = obj.flip;
  ellipse(ctx, x, y + 3 * s, 26 * s, 7 * s, "rgba(60,45,20,.28)");
  // Shoes and short legs, weight shifted to one side.
  ctx.fillStyle = "#33415c";
  roundRectPath(ctx, x - 15 * s, y - 16 * s, 11 * s, 15 * s, 4 * s); ctx.fill();
  roundRectPath(ctx, x + 5 * s, y - 16 * s, 11 * s, 15 * s, 4 * s); ctx.fill();
  ellipse(ctx, x - 11 * s, y - 1 * s, 9 * s, 4.5 * s, "#5c3d2e");
  ellipse(ctx, x + 12 * s, y - 1 * s, 9 * s, 4.5 * s, "#5c3d2e");
  // Big rounded belly body.
  const bodyTop = y - 62 * s;
  if (flat) {
    ctx.fillStyle = obj.color;
  } else {
    const grad = ctx.createLinearGradient(x - 24 * s, bodyTop, x + 24 * s, y);
    grad.addColorStop(0, shade(obj.color, 42));
    grad.addColorStop(0.55, obj.color);
    grad.addColorStop(1, shade(obj.color, -38));
    ctx.fillStyle = grad;
  }
  ctx.beginPath();
  ctx.ellipse(x, y - 36 * s, 25 * s, 29 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = flat ? "#17263f" : "rgba(23,38,63,.45)";
  ctx.lineWidth = flat ? 3.4 * s : 1.8 * s;
  ctx.stroke();
  // Apron / stripe panel keeps roles apart even in silhouette.
  if (obj.role === "baker" || obj.role === "merchant") {
    ctx.beginPath();
    ctx.ellipse(x, y - 30 * s, 15 * s, 19 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = obj.role === "baker" ? "#ffffff" : shade(obj.accent, 30);
    ctx.fill();
  } else if (obj.role === "sailor") {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 20 * s, y - (48 - i * 11) * s, 40 * s, 5 * s);
  } else {
    ellipse(ctx, x - 8 * s, y - 48 * s, 8 * s, 13 * s, "rgba(255,255,255,.28)");
  }
  // Scarf in the accent colour: the fair accent/pattern difference carrier.
  ctx.beginPath();
  ctx.ellipse(x, y - 60 * s, 16 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = obj.accent;
  ctx.fill();
  ctx.strokeStyle = "rgba(23,38,63,.35)";
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();
  if (obj.pattern === 0) {
    for (const dx of [-9, 0, 9]) ellipse(ctx, x + dx * s, y - 60 * s, 2.6 * s, 2.6 * s, "#ffffff");
  } else if (obj.pattern === 1) {
    ctx.fillStyle = "#ffffff";
    for (const dx of [-10, -3, 4]) ctx.fillRect(x + dx * s, y - 66 * s, 3.4 * s, 12 * s);
  } else {
    ellipse(ctx, x + flip * 13 * s, y - 48 * s, 5 * s, 9 * s, obj.accent);
  }
  // Thick arms: one raised toward the prop, one relaxed — never a T-pose.
  ctx.strokeStyle = shade(obj.color, -18);
  ctx.lineWidth = 11 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - flip * 20 * s, y - 50 * s);
  ctx.quadraticCurveTo(x - flip * 32 * s, y - 36 * s, x - flip * 27 * s, y - 22 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + flip * 20 * s, y - 50 * s);
  ctx.quadraticCurveTo(x + flip * 33 * s, y - 44 * s, x + flip * 24 * s, y - 32 * s);
  ctx.stroke();
  ellipse(ctx, x - flip * 27 * s, y - 21 * s, 6 * s, 6 * s, obj.skin);
  ellipse(ctx, x + flip * 23 * s, y - 31 * s, 6 * s, 6 * s, obj.skin);
  // Head, face, hat.
  const headY = y - 76 * s;
  if (flat) {
    ctx.fillStyle = obj.skin;
  } else {
    const grad = ctx.createRadialGradient(x - 6 * s, headY - 7 * s, 3 * s, x, headY, 19 * s);
    grad.addColorStop(0, shade(obj.skin, 26));
    grad.addColorStop(1, shade(obj.skin, -16));
    ctx.fillStyle = grad;
  }
  ctx.beginPath();
  ctx.arc(x, headY, 17 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = flat ? "#17263f" : "rgba(23,38,63,.4)";
  ctx.lineWidth = flat ? 3 * s : 1.6 * s;
  ctx.stroke();
  ellipse(ctx, x - 6 * s, headY - 1 * s, 2.2 * s, 3 * s, "#17263f");
  ellipse(ctx, x + 6 * s, headY - 1 * s, 2.2 * s, 3 * s, "#17263f");
  ellipse(ctx, x - 11 * s, headY + 5 * s, 4 * s, 2.6 * s, "rgba(255,120,140,.55)");
  ellipse(ctx, x + 11 * s, headY + 5 * s, 4 * s, 2.6 * s, "rgba(255,120,140,.55)");
  ctx.strokeStyle = "#7a3b2e";
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.arc(x, headY + 4 * s, 6 * s, 0.25, Math.PI - 0.25);
  ctx.stroke();
  drawHat(ctx, obj.role, x, headY - 8 * s, s, flat);
  drawProp(ctx, obj.role, x, y, s, flip, obj.accent);
}
