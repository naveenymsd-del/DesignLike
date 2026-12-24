"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { PreviewProps } from "../preview-registry";
import { FCS_CSS, FCS_FLINGS, fcsCards, fcsGlow, fcsPose } from "../entries/floating-card-stack";
import { color, num, str, useReducedMotion } from "./_runtime";

const FLING_MS = 440;

interface StackProps {
  count: number;
  accent: string;
  fling: string;
  spread: number;
  tilt: number;
  float: number;
  auto: boolean;
  compact: boolean;
  reduced: boolean;
}

function Stack({ count, accent, fling, spread, tilt, float, auto, compact, reduced }: StackProps) {
  const cards = fcsCards(accent).slice(0, count);
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [flinging, setFlinging] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const nextRef = useRef<() => void>(() => {});

  const next = () => {
    if (flinging !== null) return;
    if (reduced) {
      setOrder((o) => [...o.slice(1), o[0]]);
      return;
    }
    setFlinging(order[0]);
    timer.current = window.setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
      setFlinging(null);
    }, FLING_MS);
  };
  const prev = () => {
    if (flinging !== null) return;
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  };

  useEffect(() => {
    nextRef.current = next;
  });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Thumbnails cycle on their own so the stack reads as alive in a grid.
  useEffect(() => {
    if (!auto || reduced) return;
    const id = window.setInterval(() => nextRef.current(), 2600);
    return () => window.clearInterval(id);
  }, [auto, reduced]);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
    else return;
    e.preventDefault();
  };

  const flingTransform = FCS_FLINGS[fling] ?? FCS_FLINGS.right;
  const top = order[0];
  const pad = (v: number) => String(v).padStart(2, "0");

  return (
    <div className="fcs-stage absolute inset-0 font-sans" style={{ "--fcs-glow": fcsGlow(accent) } as CSSProperties} onKeyDown={onKey}>
      <style href="dl-floating-card-stack" precedence="medium">
        {FCS_CSS}
      </style>
      <div className="fcs-pile" style={{ height: compact ? "72%" : "min(420px, 66%)" }}>
        {cards.map((card, i) => {
          const pos = order.indexOf(i);
          const isFlung = flinging === i;
          return (
            <button
              key={card.title}
              type="button"
              inert={pos !== 0}
              aria-hidden={pos !== 0 || undefined}
              aria-label={pos === 0 ? `${card.title}. Show next card` : undefined}
              onClick={next}
              className={`fcs-card${pos === 0 ? " is-top" : " is-back"}${isFlung ? " is-flung" : ""}`}
              style={{ zIndex: count - pos, opacity: pos > 3 ? 0 : 1, transform: isFlung ? flingTransform : fcsPose(pos, spread, tilt) }}
            >
              <span
                className="fcs-face"
                style={{ "--c1": card.c1, "--c2": card.c2, "--c3": card.c3, "--art": card.art, "--fcs-amp": float } as CSSProperties}
              >
                <span className="fcs-chip">
                  <i />
                  {pad(i + 1)} / {pad(count)}
                </span>
                <span>
                  <span className="fcs-title font-display">{card.title}</span>
                  <span className="fcs-sub">{card.sub}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {!compact && (
        <div className="fcs-nav">
          <button type="button" className="fcs-btn" onClick={prev}>
            Previous card
          </button>
          <button type="button" className="fcs-btn" onClick={next}>
            Next card
          </button>
        </div>
      )}
      {!compact && (
        <p aria-hidden="true" className="pointer-events-none absolute bottom-3 left-4 z-[6] m-0 text-xs text-[#7a5a4a]">
          Click the top postcard to send it to the back
        </p>
      )}
      <p aria-live="polite" className="sr-only">
        {`Card ${top + 1} of ${count}: ${cards[top]?.title ?? ""}`}
      </p>
    </div>
  );
}

export default function Preview({ values, mode }: PreviewProps) {
  const count = Math.max(3, Math.min(6, Math.round(num(values, "count", 5))));
  const accent = color(values, "accent", "#ff7a2f");
  const fling = str(values, "fling", "right");
  const spread = num(values, "spread", 16);
  const tilt = num(values, "tilt", 5);
  const float = num(values, "float", 8);
  const reduced = useReducedMotion();
  return (
    <Stack
      key={count}
      count={count}
      accent={accent}
      fling={fling}
      spread={spread}
      tilt={tilt}
      float={reduced ? 0 : float}
      auto={mode === "card"}
      compact={mode === "card"}
      reduced={reduced}
    />
  );
}
