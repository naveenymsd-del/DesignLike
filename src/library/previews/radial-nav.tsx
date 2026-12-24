"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import type { PreviewProps } from "../preview-registry";
import { RN_CSS, rnGlow, rnSecond } from "../entries/radial-nav";
import { color, num, useReducedMotion } from "./_runtime";

const ITEMS: { label: string; icon: string }[] = [
  { label: "Home", icon: "M4 11 12 4l8 7M6 9.5V20h12V9.5" },
  { label: "Search", icon: "M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM15.5 15.5 20 20" },
  { label: "Library", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { label: "Likes", icon: "M12 20c-7-5-9-9-7-12.5C7 4.5 10.5 5 12 8c1.5-3 5-3.5 7-.5 2 3.5 0 7.5-7 12.5Z" },
  { label: "Messages", icon: "M4 5h16v11H9l-5 4z" },
  { label: "Settings", icon: "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" },
  { label: "Profile", icon: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" },
  { label: "Share", icon: "M4 13v7h16v-7M12 3v12M7 8l5-5 5 5" },
];

const SPRING = "linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1)";
const DURATION = 780;

/** Angle in degrees for item i; 0deg points right, -90deg points up. */
function angleFor(i: number, count: number, span: number): number {
  if (span >= 360) return -90 + (360 / count) * i;
  if (count === 1) return -90;
  return -90 - span / 2 + (span / (count - 1)) * i;
}

export default function Preview({ values, mode }: PreviewProps) {
  const count = Math.max(1, Math.min(ITEMS.length, Math.round(num(values, "count", 5))));
  const radiusRaw = num(values, "radius", 128);
  const span = num(values, "span", 180);
  const accent = color(values, "accent", "#e0553b");
  const stagger = num(values, "stagger", 45);
  const reduced = useReducedMotion();
  const radius = mode === "card" ? radiusRaw * 0.9 : radiusRaw;

  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusFirst = useRef(false);
  const listId = useId();

  // Move focus into the menu after it has become visible (keyboard opens only).
  useEffect(() => {
    if (open && focusFirst.current) {
      focusFirst.current = false;
      itemRefs.current[0]?.focus();
    }
  }, [open]);

  // Card thumbnails demo the fan on a slow loop without ever taking focus.
  useEffect(() => {
    if (mode !== "card" || reduced) return;
    let id = 0;
    const flip = (next: boolean) => {
      setOpen(next);
      id = window.setTimeout(() => flip(!next), next ? 2800 : 1100);
    };
    id = window.setTimeout(() => flip(false), 2800);
    return () => window.clearTimeout(id);
  }, [mode, reduced]);

  // Close on outside press.
  useEffect(() => {
    if (!open || mode === "card") return;
    const onDown = (e: PointerEvent) => {
      if (navRef.current && e.target instanceof Node && !navRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, mode]);

  const onToggle = (e: MouseEvent<HTMLButtonElement>) => {
    // detail === 0 means keyboard activation (Enter / Space).
    if (!open) focusFirst.current = e.detail === 0;
    setOpen(!open);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const items = itemRefs.current.slice(0, count);
    const idx = items.findIndex((el) => el === document.activeElement);
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      toggleRef.current?.focus();
      return;
    }
    if (idx === -1) {
      if (!open && (e.key === "ArrowUp" || e.key === "ArrowDown") && document.activeElement === toggleRef.current) {
        e.preventDefault();
        focusFirst.current = true;
        setOpen(true);
      }
      return;
    }
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next >= 0) {
      e.preventDefault();
      items[next]?.focus();
    }
  };

  const shift = span < 300 ? radius * 0.4 : 0;
  const dur = reduced ? 0 : DURATION;

  return (
    <div className="rn-stage absolute inset-0 font-sans" style={{ "--rn-glow": rnGlow(accent) } as CSSProperties}>
      <style href="dl-radial-nav" precedence="medium">
        {RN_CSS}
      </style>
      <nav
        ref={navRef}
        aria-label="Quick navigation"
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (mode === "stage" && open && !(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setOpen(false);
        }}
        className={`rn${open ? " is-open" : ""}`}
        style={
          {
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(0, ${shift * (mode === "card" ? 0.6 : 1)}px)`,
            scale: mode === "card" ? "0.6" : undefined,
            "--rn-accent": accent,
            "--rn-accent-2": rnSecond(accent),
            "--rn-r": `${radius}px`,
          } as CSSProperties
        }
      >
        <span className="rn-ring" aria-hidden="true" />
        <ul id={listId}>
          {ITEMS.slice(0, count).map((item, i) => {
            const a = (angleFor(i, count, span) * Math.PI) / 180;
            const x = Math.cos(a) * radius;
            const y = Math.sin(a) * radius;
            const delay = reduced ? 0 : open ? i * stagger : (count - 1 - i) * stagger * 0.6;
            return (
              <li key={item.label}>
                <button
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  className="rn-item"
                  aria-label={item.label}
                  aria-current={selected === i ? "page" : undefined}
                  tabIndex={open ? 0 : -1}
                  onClick={() => {
                    setSelected(i);
                    setOpen(false);
                    toggleRef.current?.focus();
                  }}
                  style={
                    {
                      "--i": i,
                      transform: open ? `translate(${x}px, ${y}px) scale(1)` : "translate(0px, 0px) scale(0.3)",
                      opacity: open ? 1 : 0,
                      visibility: open ? "visible" : "hidden",
                      transition: `transform ${dur}ms ${SPRING} ${delay}ms, opacity ${reduced ? 0 : 220}ms ease ${delay}ms, visibility 0s linear ${open ? 0 : delay + dur}ms`,
                    } as CSSProperties
                  }
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={item.icon} />
                  </svg>
                  <span className="rn-tip">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button
          ref={toggleRef}
          type="button"
          className="rn-toggle"
          aria-expanded={open}
          aria-controls={listId}
          aria-label="Quick navigation"
          onClick={onToggle}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            style={{ transform: `rotate(${open ? 135 : 0}deg)`, transition: `transform ${dur}ms ${SPRING}` }}
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </nav>
      {mode === "stage" ? (
        <p aria-live="polite" className="absolute bottom-3 left-4 m-0 text-xs text-[#5d6a5f]">
          {selected === null ? "Open the dial and pick a destination" : `${ITEMS[selected]?.label ?? ""} selected`}
        </p>
      ) : null}
    </div>
  );
}
