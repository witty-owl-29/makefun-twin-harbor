// Scene catalogue v2: 36 harbor places in six biomes. Every scene is a
// dense layered picture; the twelve differences are fair hunts — an accent
// colour, one more fruit, a flipped sign, a pattern — never a vanished
// object or a different person. Difficulty rises scene by scene.

export const SCENE_NAMES = [
  "Sunrise Fish Market", "Lantern Pier", "Sailors' Breakfast Row", "Coral Boat Yard",
  "Festival Quay", "The Baker's Dock", "Tidepool Fair", "Old Lighthouse Steps",
  "Spice Harbor", "Kite Festival Port", "Moonlit Marina", "Fruit Barge Lane",
  "Harbor Toy Market", "Seagull Square", "Anchor Repair Yard", "Pearl Divers' Cove",
  "Rainbow Umbrella Row", "Captain's Garden Port", "Night Market Jetty", "Shell Collectors' Pier",
  "Golden Hour Docks", "Storyteller's Quay", "Ice Cream Harbor", "Grand Regatta Day",
  "Dusk Lantern Market", "Midnight Noodle Wharf", "Snowfall Fish Pier", "Coral Garden Reef",
  "Stormwatch Lighthouse", "Firefly Night Bazaar", "Frozen Harbor Fair", "Sunken Treasure Cove",
  "Harvest Moon Marina", "Dawn Bell Tower Port", "Winter Lantern Steps", "Emerald Tide Gardens",
];

// Six biomes, cycled so neighbouring scenes never look like recolors.
export const BIOMES = [
  { id: "dawn", label: "Dawn Market", skyTop: "#7ec8ee", skyMid: "#eaf9ff", sun: "#ffd166", ground: "#f0cf96", water: "#2aa7c9", house: "#5f8f7b" },
  { id: "dusk", label: "Dusk Festival", skyTop: "#7b5ea7", skyMid: "#ffb28a", sun: "#ff8c5a", ground: "#e8b98a", water: "#4a6fa5", house: "#5a4a72" },
  { id: "night", label: "Lantern Night", skyTop: "#16264d", skyMid: "#2c4470", sun: "#f4f1d8", ground: "#8a7a63", water: "#1d3a5f", house: "#2e3d5c" },
  { id: "snow", label: "Snow Harbor", skyTop: "#a8c8e8", skyMid: "#f2f8ff", sun: "#fff3c4", ground: "#eef4fa", water: "#7fb2d9", house: "#6b7f96" },
  { id: "reef", label: "Coral Reef", skyTop: "#0e6e8c", skyMid: "#3ec6b8", sun: "#b8fff2", ground: "#e8d9a0", water: "#0e7fa8", house: "#14666e" },
  { id: "garden", label: "Garden Port", skyTop: "#8fd8a8", skyMid: "#f4ffe8", sun: "#ffe27a", ground: "#cfe3a0", water: "#3bb3a2", house: "#4a7a52" },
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

// Five depth rows, six columns: thirty silhouettes fill the panel edge to
// edge, nearer rows larger, slight jitter so it reads as a place, not a grid.
function buildSlots(rand) {
  const slots = [];
  const rows = [
    { y: 224, scale: 0.6 }, { y: 300, scale: 0.72 }, { y: 376, scale: 0.84 },
    { y: 452, scale: 0.97 }, { y: 530, scale: 1.1 },
  ];
  rows.forEach((row, r) => {
    for (let col = 0; col < 6; col++) {
      slots.push({
        x: 56 + col * 99 + (r % 2 ? 16 : -8) + (rand() * 22 - 11),
        y: row.y + (rand() * 18 - 9),
        scale: row.scale * (0.94 + rand() * 0.12),
      });
    }
  });
  return slots;
}

export function difficultyOf(index) {
  if (index < 9) return "EASY";
  if (index < 18) return "MEDIUM";
  if (index < 27) return "HARD";
  return "EXPERT";
}

export function buildScene(index) {
  const rand = mulberry32(20261216 + index * 104729);
  const biome = BIOMES[index % BIOMES.length];
  const kinds = [
    ...shuffled(["boat", "house", "character", "lamp", "character", "boat"], rand),
    ...shuffled(["stall", "character", "tree", "umbrella", "cart", "lamp"], rand),
    ...shuffled(["tree", "sign", "stall", "character", "crate", "fountain"], rand),
    ...shuffled(["character", "stall", "barrels", "tree", "character", "cart"], rand),
    ...shuffled(["stall", "character", "crate", "tree", "character", "barrels"], rand),
  ];
  const slots = buildSlots(rand);
  const objects = slots.map((slot, i) => ({
    id: i,
    kind: kinds[i],
    x: Math.max(44, Math.min(560, slot.x)),
    y: slot.y,
    scale: slot.scale,
    color: BRIGHT[Math.floor(rand() * BRIGHT.length)],
    accent: BRIGHT[Math.floor(rand() * BRIGHT.length)],
    role: ROLES[Math.floor(rand() * ROLES.length)],
    skin: SKIN[Math.floor(rand() * SKIN.length)],
    flip: rand() > 0.5 ? -1 : 1,
    count: 2 + Math.floor(rand() * 3),
    pattern: Math.floor(rand() * 3),
  }));
  objects.sort((a, b) => a.y - b.y);
  return {
    index,
    name: SCENE_NAMES[index % SCENE_NAMES.length],
    biome,
    difficulty: difficultyOf(index),
    skyTop: biome.skyTop, skyMid: biome.skyMid, sun: biome.sun,
    ground: biome.ground,
    objects,
    differences: pickDifferences(objects, rand),
  };
}

// Fair differences only. Each keeps the same object and person in place:
// accent = hat/awning/sail trim changes colour; count = one more or fewer
// fruit/barrel/star; flip = sign, sail or prop faces the other way;
// pattern = dots become stripes on the trim. Spread across the picture.
function pickDifferences(objects, rand) {
  const order = shuffled(objects.map((o) => o.id), rand);
  const chosen = [];
  for (const id of order) {
    const obj = objects.find((o) => o.id === id);
    const tooClose = chosen.some((c) => {
      const other = objects.find((o) => o.id === c.id);
      return Math.abs(other.x - obj.x) < 64 && Math.abs(other.y - obj.y) < 64;
    });
    if (!tooClose) chosen.push(obj);
    if (chosen.length === 12) break;
  }
  // Match the change to the object so it is always visible yet subtle:
  // counts only where things are countable, flips only where facing shows.
  const countable = ["tree", "barrels", "crate", "cart", "stall"];
  const flippable = ["sign", "boat", "cart", "character", "umbrella"];
  const rotation = ["accent", "count", "flip", "pattern"];
  return chosen.map((obj, i) => {
    let change = rotation[i % rotation.length];
    if (change === "count" && !countable.includes(obj.kind)) change = "accent";
    if (change === "flip" && !flippable.includes(obj.kind)) change = "pattern";
    return {
    id: obj.id,
    x: obj.x,
    y: obj.y - 36 * obj.scale,
    radius: 34 * obj.scale,
    change,
    altAccent: BRIGHT[(BRIGHT.indexOf(obj.accent) + 4) % BRIGHT.length],
    };
  });
}

export function variantOf(obj, difference) {
  if (!difference) return obj;
  if (difference.change === "accent") return { ...obj, accent: difference.altAccent };
  if (difference.change === "count") return { ...obj, count: obj.count + 1 };
  if (difference.change === "flip") return { ...obj, flip: -obj.flip };
  if (difference.change === "pattern") return { ...obj, pattern: (obj.pattern + 1) % 3, accent: difference.altAccent };
  return obj;
}

export const TOTAL_SCENES = 36;
export const DIFFS_PER_SCENE = 12;
