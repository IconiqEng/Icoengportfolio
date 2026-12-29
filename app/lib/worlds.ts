/**
 * The seven worlds. Each one is a colour story, a 3D scene and a way of moving.
 * Visitors can step inside any of them, and "wear" one across the whole site:
 * the palette below becomes the page's CSS variables.
 */
export type WorldId = "honey" | "ribbon" | "murmur" | "bloom" | "pavilion" | "alphabet" | "hollow";

export interface Palette {
  /** Main colour field, and the text that sits on it. */
  ground: string;
  ink: string;
  /** Quiet reading surface, and its text. */
  paper: string;
  paperInk: string;
  /** Three companions used by the 3D objects and small details. */
  a: string;
  b: string;
  c: string;
}

export interface Composition {
  /** Offset of the object from the centre, in half-screens. */
  x: number;
  y: number;
  zoom: number;
}

export interface World {
  id: WorldId;
  name: string;
  kind: string;
  line: string;
  /** What to try with a cursor or finger. */
  hint: string;
  /** What the "amount" slider changes in this world. */
  amountLabel: string;
  palette: Palette;
  hero: { wide: Composition; tall: Composition };
}

const warmWhite = "#faf7f0";
const cream = "#f6f3e9";

export const worlds: World[] = [
  {
    id: "honey",
    name: "Honey",
    kind: "Liquid motion",
    line: "Slow, glossy drops that find each other and become one.",
    hint: "Move to pull the liquid. Press to splash it.",
    amountLabel: "Thickness",
    palette: { ground: "#f4d878", ink: "#5a2833", paper: warmWhite, paperInk: "#5a2833", a: "#e98270", b: "#a8c9d8", c: "#713b48" },
    hero: { wide: { x: 0.4, y: 0.05, zoom: 0.9 }, tall: { x: 0.06, y: 0.42, zoom: 0.92 } },
  },
  {
    id: "ribbon",
    name: "Ribbon",
    kind: "Abstract sculpture",
    line: "One endless striped band, twisting through itself.",
    hint: "Move to turn it. Press to spin it.",
    amountLabel: "Twist",
    palette: { ground: "#dcc9a9", ink: "#382c29", paper: "#f3ebdf", paperInk: "#382c29", a: "#c56b42", b: "#9ba58a", c: "#382c29" },
    hero: { wide: { x: 0.42, y: 0.04, zoom: 0.96 }, tall: { x: 0, y: 0.42, zoom: 0.95 } },
  },
  {
    id: "murmur",
    name: "Murmur",
    kind: "Particle environment",
    line: "Fourteen thousand specks that flock from one shape to the next.",
    hint: "Move to part the flock. Press to change its shape.",
    amountLabel: "Scatter",
    palette: { ground: "#713b48", ink: "#faf7f0", paper: warmWhite, paperInk: "#5a2833", a: "#f4d878", b: "#e98270", c: "#a8c9d8" },
    hero: { wide: { x: 0.44, y: 0.04, zoom: 0.9 }, tall: { x: 0, y: 0.42, zoom: 0.95 } },
  },
  {
    id: "bloom",
    name: "Bloom",
    kind: "Organic motion",
    line: "Flowers that breathe above a field of moving cloth.",
    hint: "Move to lean them. Press to open the petals.",
    amountLabel: "Openness",
    palette: { ground: "#a3b18a", ink: "#22362c", paper: cream, paperInk: "#22362c", a: "#d9a5a3", b: "#d4a64a", c: "#344e41" },
    hero: { wide: { x: 0.45, y: -0.03, zoom: 0.84 }, tall: { x: 0, y: 0.36, zoom: 0.95 } },
  },
  {
    id: "pavilion",
    name: "Pavilion",
    kind: "Geometric motion",
    line: "A building that never settles: every storey turns its own way.",
    hint: "Move to walk around it. Press to lift the storeys.",
    amountLabel: "Height",
    palette: { ground: "#e9b69d", ink: "#3f2c25", paper: "#f5f0e8", paperInk: "#3f2c25", a: "#c76b4a", b: "#89936b", c: "#49352d" },
    hero: { wide: { x: 0.47, y: 0.05, zoom: 0.8 }, tall: { x: 0, y: 0.42, zoom: 0.95 } },
  },
  {
    id: "alphabet",
    name: "Alphabet",
    kind: "Interactive typography",
    line: "Soft letters that bump, bend and turn into other words.",
    hint: "Move to nudge the letters. Press to change the word.",
    amountLabel: "Weight",
    palette: { ground: "#a8c9d8", ink: "#5a2833", paper: warmWhite, paperInk: "#5a2833", a: "#e98270", b: "#f4d878", c: "#713b48" },
    hero: { wide: { x: 0.46, y: 0.08, zoom: 0.72 }, tall: { x: 0, y: 0.42, zoom: 0.95 } },
  },
  {
    id: "hollow",
    name: "Hollow",
    kind: "Spatial environment",
    line: "A quiet valley of floating things. Keep going, it has no end.",
    hint: "Move to look around. Press to rush forward.",
    amountLabel: "Density",
    palette: { ground: "#344e41", ink: "#f6f3e9", paper: cream, paperInk: "#22362c", a: "#d4a64a", b: "#d9a5a3", c: "#a3b18a" },
    hero: { wide: { x: 0.22, y: 0, zoom: 1 }, tall: { x: 0, y: 0.1, zoom: 1 } },
  },
];

export const DEFAULT_WORLD: WorldId = "honey";

const byId = new Map(worlds.map((w) => [w.id, w]));
export const getWorld = (id: WorldId) => byId.get(id)!;

/** The palette as CSS variables, for the page or for a single frame. */
export const paletteVars = (p: Palette) => ({
  "--ground": p.ground,
  "--ink": p.ink,
  "--paper": p.paper,
  "--paper-ink": p.paperInk,
  "--a": p.a,
  "--b": p.b,
  "--c": p.c,
});
