"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * The room the app lives in: slow-drifting aurora orbs, an ion grid, and a
 * cursor spotlight with spring physics. Fixed behind the content, inert for
 * coarse pointers / reduced motion.
 */
export function AmbientBackground() {
  const reduce = useReducedMotion();
  const [canTrack, setCanTrack] = useState(false);
  const [moved, setMoved] = useState(false);

  const pointerX = useSpring(0.5, { stiffness: 55, damping: 20, mass: 0.6 });
  const pointerY = useSpring(0.3, { stiffness: 55, damping: 20, mass: 0.6 });

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setCanTrack(true);

    function onMove(event: PointerEvent) {
      pointerX.set(event.clientX / window.innerWidth);
      pointerY.set(event.clientY / window.innerHeight);
      setMoved(true);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerX, pointerY]);

  const glowX = useTransform(pointerX, (value) => `${value * 100}%`);
  const glowY = useTransform(pointerY, (value) => `${value * 100}%`);
  const spotlight = useMotionTemplate`radial-gradient(560px circle at ${glowX} ${glowY}, color-mix(in oklab, var(--accent) 9%, transparent), transparent 72%)`;

  const orbX = useTransform(pointerX, [0, 1], [-18, 18]);
  const orbY = useTransform(pointerY, [0, 1], [-14, 14]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-[3] overflow-hidden"
    >
      <motion.div
        className="absolute -right-40 -top-52 size-[560px] rounded-full blur-[110px]"
        style={{
          x: orbX,
          y: orbY,
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--accent) 24%, transparent), transparent 66%)",
          opacity: "var(--orb-opacity, 0.5)",
        }}
        animate={
          reduce ? undefined : { scale: [1, 1.08, 1], opacity: [0.4, 0.58, 0.4] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute -left-52 top-1/3 size-[460px] rounded-full blur-[120px]"
        style={{
          x: orbY,
          y: orbX,
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--accent-2) 16%, transparent), transparent 68%)",
        }}
        animate={
          reduce ? undefined : { scale: [1, 1.12, 1], opacity: [0.42, 0.7, 0.42] }
        }
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />

      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--grid-dot) 1px, transparent 0)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 70% 50% at 50% 0%, black, transparent 76%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 50% at 50% 0%, black, transparent 76%)",
        }}
      />

      {canTrack ? (
        <motion.div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ background: spotlight, opacity: moved ? 1 : 0 }}
        />
      ) : null}

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
    </div>
  );
}
