import Image from "next/image";
import type { WorldId } from "../lib/worlds";

/** Still picture of a world: shown before the live one starts, or instead of it. */
export default function Poster({ world, sizes }: { world: WorldId; sizes: string }) {
  return <Image src={`/worlds/${world}.jpg`} alt="" fill sizes={sizes} />;
}
