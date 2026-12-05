import React from "react";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

export default function Reveal({
  children,
  className = "",
  delay = 0,
  y: _y = 20,
}: RevealProps) {
  void _y;
  return (
    <div
      data-reveal=""
      data-reveal-delay={delay > 0 ? String(delay) : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
