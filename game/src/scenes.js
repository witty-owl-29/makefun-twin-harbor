// Scene catalogue: 24 hand-named harbor places, each built from a fixed seed
// so every player hunts the same fair set of 12 big differences.

export const SCENE_NAMES = [
  "Sunrise Fish Market", "Lantern Pier", "Sailors' Breakfast Row", "Coral Boat Yard",
  "Festival Quay", "The Baker's Dock", "Tidepool Fair", "Old Lighthouse Steps",
  "Spice Harbor", "Kite Festival Port", "Moonlit Marina", "Fruit Barge Lane",
  "Harbor Toy Market", "Seagull Square", "Anchor Repair Yard", "Pearl Divers' Cove",
  "Rainbow Umbrella Row", "Captain's Garden Port", "Night Market Jetty", "Shell Collectors' Pier",
  "Golden Hour Docks", "Storyteller's Quay", "Ice Cream Harbor", "Grand Regatta Day",
];

const SKIES = [
  ["#8fd8f2", "#e8fbff", "#ffe3a3"], ["#7ec8ee", "#dff6ff", "#ffd166"],
  ["#a5e3c5", "#f2fff4", "#ffb703"], ["#ffc8dd", "#fff0f6", "#ffafcc"],
  ["#90caf9", "#e3f2fd", "#fff59d"], ["#b39ddb", "#ede7f6", "#ffd54f"],
];

const GROUNDS = ["#f2d492", "#eecf9a", "#d9e8b0", "#f6cfa5", "#cfe3c0", "#efd9a7"];

export const OBJECT_KINDS = [
  "stall", "character", "boat", "tree", "lamp", "barrels", "house", "umbrella",
  "character", "crate", "cart", "fountain", "sign", "character", "stall", "tree",
];

export const ROLES = ["fisher", "merchant", "sailor", "baker", "child", "guard", "painter", "farmer"];

export const BRIGHT = [
  "#e63946", "#f4841f", "#ffb703", "#2a9d8f", "#2196c9", "#4361ee",
  "#8338ec", "#ef476f", "#06a77d", "#ff5d8f", "#118ab2", "#f15bb5",
];

const SKIN = ["#ffcf9f", "#f1b27a", "#c68642", "#8d5524", "#ffdbac"];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, rand) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Slots keep every silhouette apart: six columns, four depth rows, no overlap.
function buildSlots(rand) {
  const slots = [];
  const rows = [
    { y: 230, scale: 0.68 }, { y: 328, scale: 0.82 },
    { y: 426, scale: 0.96 }, { y: 520, scale: 1.08 },
  ];
  for (const row of rows) {
    for (let col = 0; col < 6; col++) {
      slots.push({
        x: 62 + col * 96 + (rand() * 18 - 9),
        y: row.y + (rand() * 16 - 8),
        scale: row.scale,
      });
    }
  }
  return slots;
}

export function buildScene(index) {
  const rand = mulberry32(20261215 + index * 7919);
  const sky = SKIES[index % SKIES.length];
  // Boats belong on the water row; the plaza rows carry stalls and folk.
  const kinds = [
    ...shuffled(["boat", "house", "character", "lamp", "character", "boat"], rand),
    ...shuffled(["stall", "character", "tree", "umbrella", "cart", "lamp"], rand),
    ...shuffled(["tree", "sign", "house", "character", "crate", "fountain"], rand),
    ...shuffled(["stall", "barrels", "character", "tree", "stall", "character"], rand),
  ];
  const slots = buildSlots(rand);
  const objects = slots.map((slot, i) => ({
    id: i,
    kind: kinds[i],
    x: slot.x,
    y: slot.y,
    scale: slot.scale,
    color: BRIGHT[Math.floor(rand() * BRIGHT.length)],
    accent: BRIGHT[Math.floor(rand() * BRIGHT.length)],
    role: ROLES[Math.floor(rand() * ROLES.length)],
    skin: SKIN[Math.floor(rand() * SKIN.length)],
    flip: rand() > 0.5 ? -1 : 1,
    count: 2 + Math.floor(rand() * 3),
  }));
  // Back rows first so nearer, larger figures overlap only the ground.
  objects.sort((a, b) => a.y - b.y);
  return {
    index,
    name: SCENE_NAMES[index % SCENE_NAMES.length],
    skyTop: sky[0], skyMid: sky[1], sun: sky[2],
    ground: GROUNDS[index % GROUNDS.length],
    objects,
    differences: pickDifferences(objects, rand),
  };
}

// Twelve differences, spread across the whole picture, always a whole object,
// a bold colour, a swapped kind, or a changed count — never a tiny detail.
function pickDifferences(objects, rand) {
  const order = shuffled(objects.map((o) => o.id), rand);
  const chosen = [];
  for (const id of order) {
    const obj = objects.find((o) => o.id === id);
    const tooClose = chosen.some((c) => {
      const other = objects.find((o) => o.id === c.id);
      return Math.abs(other.x - obj.x) < 70 && Math.abs(other.y - obj.y) < 70;
    });
    if (!tooClose) chosen.push(obj);
    if (chosen.length === 12) break;
  }
  const kinds = ["hide", "recolor", "swap", "count"];
  return chosen.map((obj, i) => ({
    id: obj.id,
    x: obj.x,
    y: obj.y - 34 * obj.scale,
    radius: 46 * obj.scale,
    change: kinds[i % kinds.length],
    altColor: BRIGHT[(BRIGHT.indexOf(obj.color) + 5) % BRIGHT.length],
    altKind: obj.kind === "tree" ? "lamp" : obj.kind === "lamp" ? "tree"
      : obj.kind === "barrels" ? "crate" : obj.kind === "crate" ? "barrels"
      : obj.kind === "stall" ? "umbrella" : "stall",
  }));
}

// The right-hand picture: same scene, with one difference applied per object.
export function variantOf(obj, difference) {
  if (!difference) return obj;
  if (difference.change === "hide") return null;
  if (difference.change === "recolor") return { ...obj, color: difference.altColor, accent: difference.altColor };
  if (difference.change === "swap" && obj.kind !== "character") return { ...obj, kind: difference.altKind };
  if (difference.change === "swap") return { ...obj, role: obj.role === "fisher" ? "baker" : "fisher", color: difference.altColor };
  if (difference.change === "count") return { ...obj, count: obj.count + 2, color: difference.altColor };
  return obj;
}

export const TOTAL_SCENES = 24;
export const DIFFS_PER_SCENE = 12;
