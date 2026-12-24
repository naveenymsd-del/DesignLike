"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import type { PreviewProps } from "../preview-registry";
import { ELR_CSS, ELR_DIRECTIONS, elrFit, elrName, gummyKeyframes } from "../entries/elastic-letter-reveal";
import { color, num, str, useReducedMotion } from "./_runtime";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], display: "swap", preload: false });

export default function Preview({ values, mode }: PreviewProps) {
  const text = str(values, "text", "Sour peach") || "Sour peach";
  const accent = color(values, "color", "#f2335a");
  const fontSize = num(values, "fontSize", 150);
  const stagger = num(values, "stagger", 70);
  const duration = num(values, "duration", 1300);
  const bounce = num(values, "bounce", 0.6);
  const dirRaw = str(values, "direction", "up");
  const direction = ELR_DIRECTIONS.includes(dirRaw) ? dirRaw : "up";
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const words = text.split(/\s+/).filter(Boolean);
  const letterCount = words.reduce((s, w) => s + Array.from(w).length, 0);
  const name = elrName(direction, bounce);
  const keyframes = gummyKeyframes(bounce, direction, name);

  // Replays on a loop: land, rest, fade, drop again.
  useEffect(() => {
    if (reduced) return;
    const settle = duration + stagger * letterCount + (mode === "card" ? 2000 : 2400);
    const a = window.setTimeout(() => setLeaving(true), settle);
    const b = window.setTimeout(() => {
      setLeaving(false);
      setRun((r) => r + 1);
    }, settle + 550);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [run, mode, reduced, duration, stagger, letterCount]);

  const vars = {
    position: "absolute",
    inset: 0,
    "--elr-accent": accent,
    "--elr-size": `${fontSize}px`,
    "--elr-fit": `${elrFit(text)}cqw`,
    "--elr-font": `${bricolage.style.fontFamily}, "Arial Rounded MT Bold", system-ui, sans-serif`,
  } as CSSProperties;

  let index = 0;
  return (
    <div className="elr-stage" style={vars}>
      <style href="dl-elastic-letter-reveal" precedence="medium">
        {ELR_CSS}
      </style>
      <style href={`dl-${name}`} precedence="medium">
        {keyframes}
      </style>
      <p className="elr-text">
        <span className="elr-sr">{text}</span>
        <span key={`${run}|${text}|${name}|${duration}|${stagger}`} className="elr-visual" aria-hidden="true" data-leaving={leaving ? "" : undefined}>
          {words.map((word, wi) => (
            <span key={wi}>
              <span className="elr-word">
                {Array.from(word).map((ch, ci) => {
                  const timing = `${duration}ms linear ${index++ * stagger}ms both`;
                  return (
                    <span key={ci} className="elr-slot">
                      <span className="elr-shadow" style={{ animation: reduced ? "none" : `${name}-shadow ${timing}` }} />
                      <span className="elr-letter" data-ch={ch} style={{ animation: reduced ? "none" : `${name}-in ${timing}` }}>
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </span>
              {wi < words.length - 1 ? " " : null}
            </span>
          ))}
        </span>
      </p>
      {mode === "stage" ? (
        <>
          <p className="elr-hint">Press Replay to drop the letters again</p>
          <button
            type="button"
            onClick={() => {
              setLeaving(false);
              setRun((r) => r + 1);
            }}
            className="absolute bottom-3 right-4 z-[5] rounded-full bg-[#2a1014] px-4 py-2 text-sm text-[#ffe9e0] hover:bg-[#40181e]"
          >
            Replay
          </button>
        </>
      ) : null}
    </div>
  );
}
