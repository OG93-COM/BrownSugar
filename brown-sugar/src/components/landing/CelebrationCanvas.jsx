"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// Brand colours: gold, cream, copper, peach (+ a touch of wine red)
const COLORS = ["#F6DBA4", "#DEB072", "#B98157", "#F6DEC4", "#FFF3D6", "#E2B474", "#8B2D35"];

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// One confetti piece. angle in degrees: -90 = up, 0 = right, 90 = down.
function createPiece(x, y, angle, spread, speed) {
  const a = ((angle + rand(-spread / 2, spread / 2)) * Math.PI) / 180;
  const v = speed * rand(0.5, 1.15);
  const r = Math.random();
  return {
    x,
    y,
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v,
    size: rand(7, 13),
    color: pick(COLORS),
    shape: r < 0.6 ? "ribbon" : r < 0.82 ? "circle" : "star",
    rot: rand(0, Math.PI * 2),
    vRot: rand(-0.2, 0.2),
    tilt: rand(0, Math.PI * 2), // 3D flip effect
    vTilt: rand(0.08, 0.2),
    wobble: rand(0, Math.PI * 2),
    vWobble: rand(0.03, 0.08),
    life: 0,
    maxLife: rand(170, 280), // in frames (~60 fps)
  };
}

// Small glowing sparkle that floats up slowly (endless ambiance)
function createSparkle(w, h, fromBottom) {
  return {
    x: rand(0, w),
    y: fromBottom ? h + rand(0, 40) : rand(0, h),
    vy: -rand(0.25, 0.7),
    drift: rand(0, Math.PI * 2),
    r: rand(1, 2.6),
    phase: rand(0, Math.PI * 2),
    speed: rand(0.02, 0.05),
  };
}

function drawStar(ctx, size) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
}

/**
 * Full-screen canvas over the page (clicks go through it).
 * originRef: element the first burst comes out of (the check icon).
 */
export default function CelebrationCanvas({ originRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const pieces = [];
    const sparkles = Array.from({ length: 26 }, () => createSparkle(width, height, false));
    const timers = [];
    let raining = false;
    let rafId = 0;
    let last = performance.now();

    const burst = (x, y, count, angle, spread, speed) => {
      for (let i = 0; i < count; i++) pieces.push(createPiece(x, y, angle, spread, speed));
    };

    const origin = () => {
      const rect = originRef?.current?.getBoundingClientRect();
      return rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: width / 2, y: height * 0.3 };
    };

    // ---- Timeline (synchronised with the CSS animations) ----
    const schedule = (ms, fn) => timers.push(setTimeout(fn, ms));

    schedule(850, () => {
      const { x, y } = origin();
      burst(x, y, 110, -90, 360, 13); // explosion out of the check
      navigator.vibrate?.([40, 60, 40]); // small vibration (Android)
    });
    schedule(1100, () => {
      burst(0, height * 0.85, 120, -62, 40, 21); // left cannon
      burst(width, height * 0.85, 120, -118, 40, 21); // right cannon
      raining = true;
    });
    schedule(3200, () => {
      burst(0, height * 0.7, 70, -55, 35, 18);
      burst(width, height * 0.7, 70, -125, 35, 18);
    });
    schedule(6500, () => {
      raining = false;
    });

    function frame(now) {
      const f = Math.min((now - last) / 16.67, 3); // same speed on 60/120 Hz screens
      last = now;
      ctx.clearRect(0, 0, width, height);

      // Gentle rain of confetti from the top
      if (raining) {
        for (let i = 0; i < 2; i++) {
          pieces.push(createPiece(rand(0, width), -20, 90, 30, rand(1.5, 3.5)));
        }
      }

      // Confetti
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vx *= Math.pow(0.985, f);
        p.vy = p.vy * Math.pow(0.985, f) + 0.2 * f; // air resistance + gravity
        p.wobble += p.vWobble * f;
        p.x += (p.vx + Math.sin(p.wobble) * 0.8) * f;
        p.y += p.vy * f;
        p.rot += p.vRot * f;
        p.tilt += p.vTilt * f;
        p.life += f;

        if (p.life > p.maxLife || p.y > height + 40) {
          pieces.splice(i, 1);
          continue;
        }

        const fadeOut = Math.min(1, (p.maxLife - p.life) / 40);
        ctx.save();
        ctx.globalAlpha = fadeOut;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === "ribbon") {
          ctx.scale(1, Math.cos(p.tilt)); // flips like real paper
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === "circle") {
          ctx.scale(Math.cos(p.tilt), 1);
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.shadowColor = "#FFF3D6";
          ctx.shadowBlur = 8;
          drawStar(ctx, p.size * 1.3);
        }
        ctx.restore();
      }

      // Endless gold sparkles floating up
      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.y += s.vy * f;
        s.drift += 0.01 * f;
        s.phase += s.speed * f;
        if (s.y < -10) sparkles[i] = createSparkle(width, height, true);

        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(s.phase));
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = "#F6DBA4";
        ctx.shadowColor = "#F6DBA4";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x + Math.sin(s.drift) * 12, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", resize);
    };
  }, [originRef]);

  // Rendered directly in <body>: a parent with a CSS animation would otherwise
  // trap the "position: fixed" canvas inside the centre column.
  if (typeof document === "undefined") return null;
  return createPortal(<canvas ref={canvasRef} className="celebration" aria-hidden="true" />, document.body);
}