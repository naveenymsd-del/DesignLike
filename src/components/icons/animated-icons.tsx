/**
 * Animated Quire icons as named components. Generated from ./animated.tsx.
 */
import { AnimatedIcon, getAnimatedDef, type AnimatedDef } from "./animated";
import type { IconProps } from "./icon";

type AnimatedProps = Omit<IconProps, "variant">;

function make(name: string, displayName: string) {
  const def = getAnimatedDef(name) as AnimatedDef;
  function Animated(props: AnimatedProps) {
    return <AnimatedIcon def={def} {...props} />;
  }
  Animated.displayName = displayName;
  return Animated;
}

export const AnimatedBell = make("bell", "AnimatedBell");
export const AnimatedCheck = make("check", "AnimatedCheck");
export const AnimatedCheckCircle = make("check-circle", "AnimatedCheckCircle");
export const AnimatedTrash = make("trash", "AnimatedTrash");
export const AnimatedHeart = make("heart", "AnimatedHeart");
export const AnimatedRefresh = make("refresh", "AnimatedRefresh");
export const AnimatedReset = make("reset", "AnimatedReset");
export const AnimatedDownload = make("download", "AnimatedDownload");
export const AnimatedUpload = make("upload", "AnimatedUpload");
export const AnimatedMenu = make("menu", "AnimatedMenu");
export const AnimatedEye = make("eye", "AnimatedEye");
export const AnimatedCopy = make("copy", "AnimatedCopy");
export const AnimatedSearch = make("search", "AnimatedSearch");
export const AnimatedSettings = make("settings", "AnimatedSettings");
export const AnimatedStar = make("star", "AnimatedStar");
export const AnimatedBookmark = make("bookmark", "AnimatedBookmark");
export const AnimatedSend = make("send", "AnimatedSend");
export const AnimatedLock = make("lock", "AnimatedLock");
export const AnimatedSparkle = make("sparkle", "AnimatedSparkle");
export const AnimatedArrowRight = make("arrow-right", "AnimatedArrowRight");
export const AnimatedExternalLink = make("external-link", "AnimatedExternalLink");
export const AnimatedZap = make("zap", "AnimatedZap");
export const AnimatedSun = make("sun", "AnimatedSun");
export const AnimatedMoon = make("moon", "AnimatedMoon");
export const AnimatedChevronDown = make("chevron-down", "AnimatedChevronDown");
export const AnimatedPlus = make("plus", "AnimatedPlus");
export const AnimatedLoader = make("loader", "AnimatedLoader");
