import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as vaultDialOtp } from "./entries/vault-dial-otp";
import { entry as horizonSwitch } from "./entries/horizon-switch";
import { entry as inkTree } from "./entries/ink-tree";
import { entry as tubeUpload } from "./entries/tube-upload";
import { entry as lostFour04 } from "./entries/lost-404";
import { entry as aquariumFooter } from "./entries/aquarium-footer";
import { entry as cassetteRecorder } from "./entries/cassette-recorder";
import { entry as lanyardBadge } from "./entries/lanyard-badge";
import { entry as lanternBuddyCard } from "./entries/lantern-buddy-card";
import { entry as waxSealSave } from "./entries/wax-seal-save";
import { entry as ditherPortraitHero } from "./entries/dither-portrait-hero";
import { entry as typewriterSignup } from "./entries/typewriter-signup";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [
  vaultDialOtp, horizonSwitch, inkTree, tubeUpload, lostFour04, aquariumFooter, cassetteRecorder, lanyardBadge, lanternBuddyCard, waxSealSave, ditherPortraitHero, typewriterSignup,
];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "vault-dial-otp": () => import("./previews/vault-dial-otp"),
  "horizon-switch": () => import("./previews/horizon-switch"),
  "ink-tree": () => import("./previews/ink-tree"),
  "tube-upload": () => import("./previews/tube-upload"),
  "lost-404": () => import("./previews/lost-404"),
  "aquarium-footer": () => import("./previews/aquarium-footer"),
  "cassette-recorder": () => import("./previews/cassette-recorder"),
  "lanyard-badge": () => import("./previews/lanyard-badge"),
  "lantern-buddy-card": () => import("./previews/lantern-buddy-card"),
  "wax-seal-save": () => import("./previews/wax-seal-save"),
  "dither-portrait-hero": () => import("./previews/dither-portrait-hero"),
  "typewriter-signup": () => import("./previews/typewriter-signup"),
};
