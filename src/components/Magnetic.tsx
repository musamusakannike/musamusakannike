"use client";

import React, { useRef } from "react";
import { useMotion } from "./MotionProvider";

type MagneticProps = {
  children: React.ReactNode;
  className?: string;
  strength?: number;
};

export default function Magnetic({
  children,
  className = "",
  strength = 8,
}: MagneticProps) {
  const { capabilities } = useMotion();
  const ref = useRef<HTMLDivElement>(null);

  const enabled =
    capabilities.tier === "full" &&
    capabilities.isFinePointer &&
    !capabilities.prefersReducedMotion;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType === "touch") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width / 2, 1);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / Math.max(rect.height / 2, 1);
    node.style.transition = "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)";
    node.style.transform = `translate3d(${(relX * strength).toFixed(2)}px, ${(
      relY * strength
    ).toFixed(2)}px, 0)`;
  };

  const handleLeave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.transition = "transform 480ms cubic-bezier(0.34, 1.45, 0.64, 1)";
    node.style.transform = "translate3d(0px, 0px, 0)";
  };

  return (
    <div
      ref={ref}
      onPointerMove={enabled ? handleMove : undefined}
      onPointerLeave={enabled ? handleLeave : undefined}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
