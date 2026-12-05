"use client";

import React from "react";
import { useInView } from "@/hooks/use-in-view";

type RevealDirection = "up" | "down" | "left" | "right" | "none";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: RevealDirection;
  threshold?: number;
}

const HIDDEN_TRANSFORM: Record<RevealDirection, string> = {
  up: "translate-y-6",
  down: "-translate-y-6",
  left: "translate-x-6",
  right: "-translate-x-6",
  none: "",
};

export default function Reveal({
  children,
  className = "",
  delayMs = 0,
  direction = "up",
  threshold = 0.12,
}: RevealProps) {
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold });

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:opacity-100 ${
        isInView
          ? "opacity-100 translate-x-0 translate-y-0"
          : `opacity-0 ${HIDDEN_TRANSFORM[direction]}`
      } ${className}`}
    >
      {children}
    </div>
  );
}
