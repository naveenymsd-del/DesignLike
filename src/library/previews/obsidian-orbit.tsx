"use client";

import { Fragment, useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { OBSIDIAN_CSS, obsidianBackdrop } from "../entries/obsidian-orbit";
import { color, fitCanvas, hexToRgb, num, str, startLoop, trackPointer, useReducedMotion, type PointerState } from "./_runtime";

const BAND = [0.5, 0.22, 0.38, 0.12, 0.3, 0.18, 0.1];
const MOTE = 4; // x, y (0 – 1), depth, phase

function tint(rgb: readonly number[], a: number): string {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
}

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const accent = color(values, "accent", "#ff8a3d");
  const speed = num(values, "speed", 0.6);
  const density = num(values, "density", 0.5);
  const tilt = num(values, "tilt", 68);
  const satelliteCount = Math.round(num(values, "satellites", 3));
  const headline = str(values, "headline", "Gravity, refined.");
  const subline = str(values, "subline", "A cinematic hero for products that pull attention.");
  const words = headline.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pointer: PointerState = { x: 0, y: 0, active: false };
    const acc = hexToRgb(accent);
    const ring = acc.map((c) => Math.round(c + (255 - c) * 0.35));
    const count = Math.round(density * (mode === "card" ? 70 : 180));
    const motes = new Float32Array(count * MOTE);
    for (let i = 0; i < count; i++) {
      motes[i * MOTE] = Math.random();
      motes[i * MOTE + 1] = Math.random();
      motes[i * MOTE + 2] = Math.random();
      motes[i * MOTE + 3] = Math.random() * Math.PI * 2;
    }
    let w = 1;
    let h = 1;
    let px = 0;
    let py = 0;
    let spin = 0;

    const step = (t: number, dt: number) => {
      const ease = Math.min(1, dt * 2.5);
      px += ((pointer.active && !reduced ? pointer.x / w - 0.5 : 0) - px) * ease;
      py += ((pointer.active && !reduced ? pointer.y / h - 0.5 : 0) - py) * ease;
      for (let i = 0; i < motes.length; i += MOTE) {
        motes[i + 1] -= dt * 0.012 * (0.4 + motes[i + 2]);
        motes[i] += Math.sin(t * 0.3 + motes[i + 3]) * dt * 0.004;
        if (motes[i + 1] < -0.02) motes[i + 1] += 1.04;
      }
    };

    const half = (rx: number, ry: number, back: boolean) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI);
    };

    const rings = (R: number, squash: number, back: boolean) => {
      ctx.lineWidth = R * 0.034;
      for (let i = 0; i < BAND.length; i++) {
        const rr = R * (1.32 + i * 0.085);
        half(rr, rr * squash, back);
        ctx.strokeStyle = tint(ring, BAND[i] * (back ? 0.7 : 1));
        ctx.stroke();
      }
      ctx.setLineDash([1.5, 7]);
      ctx.lineDashOffset = -spin * R * 0.6;
      ctx.lineWidth = 1.2;
      half(R * 1.95, R * 1.95 * squash, back);
      ctx.strokeStyle = `rgba(255,255,255,${back ? 0.22 : 0.42})`;
      ctx.stroke();
      ctx.setLineDash([]);
    };

    const satellites = (R: number, squash: number, back: boolean) => {
      for (let i = 0; i < satelliteCount; i++) {
        const rx = R * (2.25 + i * 0.42);
        const ry = rx * squash;
        const a = spin * (1.4 / (1 + i * 0.45)) + i * 2.1;
        ctx.save();
        ctx.rotate((i - (satelliteCount - 1) / 2) * 0.16);
        half(rx, ry, back);
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = tint(ring, back ? 0.08 : 0.16);
        ctx.stroke();
        for (let j = 0; j < 16; j++) {
          const a0 = a - 1 + j / 16;
          const a1 = a0 + 1 / 16;
          if (Math.sin((a0 + a1) / 2) < 0 !== back) continue;
          ctx.beginPath();
          ctx.moveTo(rx * Math.cos(a0), ry * Math.sin(a0));
          ctx.lineTo(rx * Math.cos(a1), ry * Math.sin(a1));
          ctx.strokeStyle = tint(ring, (j / 16) * 0.55);
          ctx.lineWidth = 1 + (j / 16) * 1.5;
          ctx.stroke();
        }
        const d = Math.sin(a);
        if (d < 0 === back) {
          const x = rx * Math.cos(a);
          const y = ry * Math.sin(a);
          const s = R * 0.06 * (1 + 0.3 * d) * (i % 2 ? 0.75 : 1);
          const lum = 0.55 + 0.225 * (d + 1);
          const halo = ctx.createRadialGradient(x, y, 0, x, y, s * 5);
          halo.addColorStop(0, tint(acc, 0.5 * lum));
          halo.addColorStop(1, tint(acc, 0));
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(x, y, s * 5, 0, Math.PI * 2);
          ctx.fill();
          const core = ctx.createRadialGradient(x - s * 0.35, y - s * 0.35, 0, x, y, s);
          core.addColorStop(0, `rgba(255,255,255,${lum})`);
          core.addColorStop(1, tint(ring, lum));
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(x, y, s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const sphere = (R: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.clip();
      const body = ctx.createRadialGradient(-R * 0.35, -R * 0.4, 0, 0, 0, R * 1.05);
      body.addColorStop(0, "#3d3530");
      body.addColorStop(0.35, "#171310");
      body.addColorStop(0.75, "#080605");
      body.addColorStop(1, "#020204");
      ctx.fillStyle = body;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.lineWidth = 1;
      for (let m = 0; m < 6; m++) {
        const ph = (spin * 0.35 + (m * Math.PI) / 6) % Math.PI;
        const c = Math.cos(ph);
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.abs(R * c), R, 0, -Math.PI / 2, Math.PI / 2, c < 0);
        ctx.strokeStyle = tint(ring, 0.07 * Math.sin(ph));
        ctx.stroke();
      }
      const shade = ctx.createLinearGradient(-R, -R, R, R);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(0.55, "rgba(0,0,0,0.15)");
      shade.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = shade;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.globalCompositeOperation = "lighter";
      const inner = ctx.createRadialGradient(R * 0.55, R * 0.65, 0, R * 0.55, R * 0.65, R * 0.9);
      inner.addColorStop(0, tint(acc, 0.35));
      inner.addColorStop(1, tint(acc, 0));
      ctx.fillStyle = inner;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();
      const rim = ctx.createLinearGradient(-R, -R, R, R);
      rim.addColorStop(0, "rgba(255,255,255,0.2)");
      rim.addColorStop(0.35, "rgba(255,255,255,0)");
      rim.addColorStop(0.7, tint(acc, 0));
      rim.addColorStop(1, tint(ring, 0.95));
      ctx.lineWidth = Math.max(1.2, R * 0.02);
      ctx.strokeStyle = rim;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, R - 0.5), 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.translate(-R * 0.38, -R * 0.46);
      ctx.rotate(-0.6);
      ctx.scale(1, 0.5);
      const spec = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.26);
      spec.addColorStop(0, "rgba(255,255,255,0.22)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (t: number) => {
      spin = t * speed;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < motes.length; i += MOTE) {
        const z = motes[i + 2];
        const x = motes[i] * w - px * z * 30;
        const y = motes[i + 1] * h - py * z * 20;
        ctx.globalAlpha = (0.15 + 0.55 * z) * (0.6 + 0.4 * Math.sin(t * 1.5 + motes[i + 3]));
        ctx.fillStyle = i % (MOTE * 5) === 0 ? tint(ring, 1) : "#ffe7cf";
        ctx.beginPath();
        ctx.arc(((x % w) + w) % w, y, 0.4 + z * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const R = Math.max(1, Math.min(w * 0.16, h * 0.2));
      const squash = Math.cos((tilt * Math.PI) / 180);
      const roll = -0.21;
      ctx.save();
      ctx.translate(w / 2 - px * 14, h * 0.4 - py * 10);
      const halo = ctx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 3.2);
      halo.addColorStop(0, tint(acc, 0.3));
      halo.addColorStop(1, tint(acc, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, R * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(roll);
      satellites(R, squash, true);
      rings(R, squash, true);
      ctx.rotate(-roll);
      sphere(R);
      ctx.rotate(roll);
      rings(R, squash, false);
      satellites(R, squash, false);
      ctx.restore();
    };

    const loop = startLoop(
      canvas,
      (t, dt) => {
        step(t, dt);
        draw(t);
      },
      { still: reduced, stillTime: 2.5 },
    );
    const unfit = fitCanvas(canvas, mode === "card" ? 1.5 : 2, ({ width, height, dpr }) => {
      w = width;
      h = height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      loop.redraw();
    });
    const untrack = trackPointer(canvas, pointer);
    return () => {
      loop.stop();
      unfit();
      untrack();
    };
  }, [accent, speed, density, tilt, satelliteCount, mode, reduced]);

  return (
    <div className="oo-root font-display" style={{ position: "absolute", inset: 0, backgroundImage: obsidianBackdrop(accent) }}>
      <style href="dl-obsidian-orbit" precedence="medium">
        {OBSIDIAN_CSS}
      </style>
      <canvas ref={ref} className="oo-canvas" aria-hidden="true" />
      <div className="oo-fade" aria-hidden="true" />
      <div className="oo-copy">
        <p key={headline} className="oo-title">
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="oo-word" style={{ animationDelay: `${i * 90}ms` }}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
        <div className="oo-line" aria-hidden="true" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
        {subline ? <p className="oo-sub font-sans">{subline}</p> : null}
      </div>
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#8a7a6c]">Move the pointer to tilt the system</p> : null}
    </div>
  );
}
