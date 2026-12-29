/**
 * Outline of the IconiqEng monogram, traced from the logo artwork.
 *
 * Coordinates are in "mark units": origin at the centre of the slot where the
 * wordmark sits, y up, the whole mark roughly 2.8 wide and 3.5 tall. The same
 * outlines drive the extruded 3D mark, the SVG mark and the "launch" formation.
 */
type Command =
  | [type: "M" | "L", x: number, y: number]
  | [type: "Q", cx: number, cy: number, x: number, y: number];

export interface MarkPiece {
  id: "i-top" | "e-top" | "i-bottom" | "e-bottom";
  half: "top" | "bottom";
  path: Command[];
}

export const MARK_WIDTH = 2.78;
export const MARK_HEIGHT = 3.54;

export const markPieces: MarkPiece[] = [
  {
    id: "i-top",
    half: "top",
    path: [
      ["M", -1.39, 0.41],
      ["L", -1.39, 1.75],
      ["Q", -0.76, 1.68, -0.74, 1.06],
      ["L", -0.74, 0.41],
    ],
  },
  {
    id: "e-top",
    half: "top",
    path: [
      ["M", -0.66, 0.41],
      ["L", -0.66, 1.12],
      ["Q", -0.64, 1.62, -0.14, 1.66],
      ["L", 1.39, 1.58],
      ["L", 1.03, 0.99],
      ["L", -0.05, 0.99],
      ["L", -0.05, 0.57],
      ["L", 0.85, 0.57],
      ["L", 0.75, 0.41],
    ],
  },
  {
    id: "i-bottom",
    half: "bottom",
    path: [
      ["M", -0.74, -0.41],
      ["L", -0.74, -1.79],
      ["Q", -1.37, -1.72, -1.39, -1.1],
      ["L", -1.39, -0.41],
    ],
  },
  {
    id: "e-bottom",
    half: "bottom",
    path: [
      ["M", -0.66, -0.41],
      ["L", 0.85, -0.41],
      ["L", 0.75, -0.57],
      ["L", -0.05, -0.57],
      ["L", -0.05, -1.05],
      ["L", 1.03, -1.05],
      ["L", 1.39, -1.65],
      ["L", -0.14, -1.74],
      ["Q", -0.64, -1.7, -0.66, -1.2],
    ],
  },
];

/** SVG path data with y flipped so it can be dropped straight into a <path>. */
export function toSvgPath(path: Command[]): string {
  return (
    path
      .map((c) =>
        c[0] === "Q"
          ? `Q${c[1]} ${-c[2]} ${c[3]} ${-c[4]}`
          : `${c[0]}${c[1]} ${-c[2]}`,
      )
      .join(" ") + " Z"
  );
}
