import { MARK_HEIGHT, MARK_WIDTH, markPieces, toSvgPath } from "./engine/markShapes";

interface MarkSvgProps {
  className?: string;
  /** Fills individual pieces and outlines the rest; omit to fill all four. */
  locked?: readonly boolean[];
}

const PAD = 0.04;

/** The IconiqEng mark, in the colour of the text around it. */
export default function MarkSvg({ className, locked }: MarkSvgProps) {
  const viewBox = `${-MARK_WIDTH / 2 - PAD} ${-1.75 - PAD} ${MARK_WIDTH + PAD * 2} ${MARK_HEIGHT + PAD * 2}`;
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true" focusable="false" overflow="visible">
      {markPieces.map((piece, i) => {
        const on = !locked || locked[i];
        return (
          <path
            key={piece.id}
            d={toSvgPath(piece.path)}
            fill={on ? "currentColor" : "none"}
            stroke={on ? "none" : "currentColor"}
            strokeWidth={0.07}
          />
        );
      })}
    </svg>
  );
}
