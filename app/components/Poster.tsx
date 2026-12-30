import Image from "next/image";

/** Still picture of a 3D scene: shown before the live one starts, or instead of it. */
export default function Poster({ scene, sizes, first = false }: { scene: string; sizes: string; first?: boolean }) {
  return <Image className="poster" src={`/still/${scene}.webp`} alt="" fill sizes={sizes} loading={first ? "eager" : "lazy"} />;
}
