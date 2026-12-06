"use client";

import React from "react";
import { useMotion } from "./MotionProvider";

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: React.ReactNode;
};

/** In-page anchor that uses the Lenis-aware smooth scroll when available. */
export default function ScrollLink({ href, children, onClick, ...rest }: Props) {
  const { scrollTo } = useMotion();
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (!href.startsWith("#")) return;
        e.preventDefault();
        scrollTo(href === "#top" ? 0 : href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
