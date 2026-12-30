/** Colours a 3D scene is painted with. */
export interface Palette {
  /** The field it stands on, and the darkest tone near it. */
  ground: string;
  ink: string;
  /** Lightest tone. */
  paper: string;
  /** Three companions. */
  a: string;
  b: string;
  c: string;
}

/** The brand palette, matching the tokens in globals.css. */
export const brand = {
  ivory: "#f7f2e7",
  champagne: "#eadfc9",
  sage: "#b3b996",
  olive: "#535a36",
  coral: "#d9694c",
  brown: "#2c2019",
} as const;

/** What the 3D is painted with outside the motion studio. Coral marks what is active. */
export const brandPalette: Palette = {
  ground: brand.champagne, ink: brand.brown, paper: brand.ivory, a: brand.coral, b: brand.sage, c: brand.olive,
};

export type WorldId = "ribbon" | "honey" | "bloom" | "pavilion" | "murmur" | "alphabet" | "hollow";

/** A motion style visitors can try in the studio and add to their brief. */
export interface World {
  id: WorldId;
  name: string;
  line: string;
  suits: string;
  /** What to try with a cursor or finger. */
  hint: string;
  /** What the first slider changes. */
  amountLabel: string;
  palette: Palette;
}

const { ivory: paper, brown: ink } = brand;

export const worlds: World[] = [
  {
    id: "ribbon",
    name: "Flowing ribbon",
    line: "One endless band that twists through itself.",
    suits: "Fashion, events and brands with a story that unfolds.",
    hint: "Move to turn it, press to spin it.",
    amountLabel: "Twist",
    palette: { ground: "#dccba8", ink, paper: "#f4ead8", a: "#b9562f", b: "#959f77", c: "#4a372b" },
  },
  {
    id: "honey",
    name: "Organic liquid",
    line: "Slow, glossy drops that meet and become one.",
    suits: "Food, skincare and wellness, where texture sells.",
    hint: "Move to pull the liquid, press to splash it.",
    amountLabel: "Thickness",
    palette: { ground: "#efe0c3", ink, paper, a: "#d9694c", b: "#b3b996", c: "#6e4531" },
  },
  {
    id: "bloom",
    name: "Botanical",
    line: "Flowers that breathe above a field of moving cloth.",
    suits: "Salons, hospitality, gardens and gifts.",
    hint: "Move to lean them, press to open the petals.",
    amountLabel: "Openness",
    palette: { ground: "#b3b996", ink, paper, a: "#e8b9a3", b: "#cf9f4a", c: "#535a36" },
  },
  {
    id: "pavilion",
    name: "Geometric structure",
    line: "A building where every storey turns its own way.",
    suits: "Property, architecture and engineering.",
    hint: "Move to walk around it, press to lift the storeys.",
    amountLabel: "Height",
    palette: { ground: "#e5bda3", ink, paper, a: "#b9562f", b: "#838b5d", c: "#573a2c" },
  },
  {
    id: "murmur",
    name: "Soft particles",
    line: "Fourteen thousand specks that flock from shape to shape.",
    suits: "Data, software and anything that connects people.",
    hint: "Move to part the flock, press to change its shape.",
    amountLabel: "Scatter",
    palette: { ground: "#3b2a21", ink: paper, paper, a: "#ecd3a0", b: "#e08a6d", c: "#b3b996" },
  },
  {
    id: "alphabet",
    name: "Moving type",
    line: "Soft letters that bump, bend and spell new words.",
    suits: "Launches, campaigns and brands led by their name.",
    hint: "Move to nudge the letters, press to change the word.",
    amountLabel: "Weight",
    palette: { ground: "#b9562f", ink: paper, paper, a: "#f2e3c6", b: "#ecb79b", c: "#4a4f2f" },
  },
  {
    id: "hollow",
    name: "Spatial landscape",
    line: "A quiet valley of floating things that never ends.",
    suits: "Travel, portfolios and slow, immersive stories.",
    hint: "Move to look around, press to rush forward.",
    amountLabel: "Density",
    palette: { ground: "#535a36", ink: paper, paper, a: "#d2a54c", b: "#e8b9a3", c: "#a9b08d" },
  },
];

const byId = new Map(worlds.map((w) => [w.id, w]));
export const getWorld = (id: WorldId) => byId.get(id)!;
