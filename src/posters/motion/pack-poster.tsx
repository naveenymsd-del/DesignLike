import type { PackId } from "@/content/motion/types";
import { Specimen } from "@/features/motion-lab/specimens";
import type { PosterProps } from "../types";

/** Poster for a motion pack: its specimen at rest, cropped to cover the frame from the centre. */
export function MotionPackPoster({ pack, className }: PosterProps & { pack: PackId }) {
  return (
    <div className={className} style={{ overflow: "hidden", containerType: "inline-size" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)" }}>
        <Specimen pack={pack} maskItems={pack === "inkset"} />
      </div>
    </div>
  );
}
