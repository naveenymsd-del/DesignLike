/**
 * Hooks that mount an engine (../engines/<key>.ts) into a preview box.
 * Not a component module: previews import these from their "use client" files.
 */
import { useEffect, useRef } from "react";
import type { ControlDef, ControlValues } from "@/types/catalog";
import { readOptions } from "../entries/_make";
import type { ThreeNS } from "../engines/_kit3d";

type DomMount<O> = (root: HTMLElement, o: O) => () => void;
type ThreeMount<O> = (root: HTMLElement, o: O, THREE: ThreeNS) => () => void;

function useOptionsKey(controls: ControlDef[], values: ControlValues, card: boolean): string {
  return JSON.stringify({ ...readOptions(controls, values), card });
}

/** Mounts a DOM/canvas engine; remounts when an option changes. */
export function useDomEngine<O>(mount: DomMount<O>, controls: ControlDef[], values: ControlValues, mode: "card" | "stage") {
  const ref = useRef<HTMLDivElement>(null);
  const key = useOptionsKey(controls, values, mode === "card");
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return mount(root, JSON.parse(key) as O);
  }, [key, mount]);
  return ref;
}

/**
 * Mounts a three.js engine. three is loaded on demand so it never enters other
 * bundles. Option changes are debounced so dragging a slider doesn't churn GL contexts.
 */
export function useThreeEngine<O>(mount: ThreeMount<O>, controls: ControlDef[], values: ControlValues, mode: "card" | "stage") {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const key = useOptionsKey(controls, values, mode === "card");
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const delay = first.current ? 0 : 160;
    first.current = false;
    const timer = window.setTimeout(() => {
      import("three").then((THREE) => {
        if (!cancelled) cleanup = mount(root, JSON.parse(key) as O, THREE);
      });
    }, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [key, mount]);
  return ref;
}
