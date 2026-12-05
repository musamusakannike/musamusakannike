import React from "react";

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
  return (
    <div
      data-magnetic=""
      data-magnetic-strength={String(strength)}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
