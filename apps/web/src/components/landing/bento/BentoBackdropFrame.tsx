"use client";

import React from "react";

interface BentoBackdropFrameProps {
  imageUrl: string;
  overlayClassName?: string;
  children: React.ReactNode;
}

/**
 * Shared scenic backdrop frame with offline gradient fallback and consistent radius hierarchy.
 */
export default function BentoBackdropFrame({
  imageUrl,
  overlayClassName = "bg-gradient-to-t from-[#08110A]/70 via-[#08110A]/30 to-black/30",
  children,
}: BentoBackdropFrameProps) {
  return (
    <div className="relative rounded-2xl border-2 border-[#08110A] bg-gradient-to-br from-[#0F1C13] via-[#132919] to-[#08110A] overflow-hidden shadow-[8px_8px_0px_#08110A] p-4 sm:p-8 min-h-[340px] flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105 motion-reduce:transform-none"
        style={{ backgroundImage: `url("${imageUrl}")` }}
      />
      <div aria-hidden="true" className={`absolute inset-0 ${overlayClassName}`} />
      {children}
    </div>
  );
}
