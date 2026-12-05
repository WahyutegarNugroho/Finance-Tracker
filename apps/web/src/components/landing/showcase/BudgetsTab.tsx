"use client";

import React from "react";
import StickerBadge from "@/components/ui/StickerBadge";

interface BudgetsTabProps {
  language: string;
  formatMoney: (usd: number) => string;
  t: (key: string) => string;
}

export default function BudgetsTab({ language, formatMoney, t }: BudgetsTabProps) {
  const budgetItems = [
    {
      title: language === "id" ? "Makanan & Kopi" : "Dining & Cafes",
      badgeText: language === "id" ? "78% WASPADA" : "78% WARNING",
      badgeColor: "orange" as const,
      icon: "restaurant",
      iconClass: "bg-[#FB923C]/20 text-[#FB923C]",
      barClass: "bg-[#FB923C]",
      borderClass: "border-white/10",
      remainingClass: "text-[#F5EFE6]/70",
      pct: "78%",
      spentUsd: 312,
      remainingUsd: 88,
      delay: "0ms",
    },
    {
      title: language === "id" ? "Langganan Digital" : "Digital Subs",
      badgeText: language === "id" ? "94% KRITIS" : "94% CRITICAL",
      badgeColor: "yellow" as const,
      icon: "subscriptions",
      iconClass: "bg-[#EF4444]/20 text-[#EF4444]",
      barClass: "bg-[#EF4444]",
      borderClass: "border-[#EF4444]/40",
      remainingClass: "text-[#EF4444] font-bold",
      pct: "94%",
      spentUsd: 141,
      remainingUsd: 9,
      delay: "100ms",
    },
    {
      title: language === "id" ? "Supermarket" : "Groceries",
      badgeText: language === "id" ? "52% AMAN" : "52% SAFE",
      badgeColor: "neon" as const,
      icon: "shopping_bag",
      iconClass: "bg-[#39E75F]/20 text-[#39E75F]",
      barClass: "bg-[#39E75F]",
      borderClass: "border-white/10",
      remainingClass: "text-[#F5EFE6]/70",
      pct: "52%",
      spentUsd: 260,
      remainingUsd: 240,
      delay: "200ms",
    },
    {
      title: language === "id" ? "Transportasi" : "Transport",
      badgeText: language === "id" ? "38% AMAN" : "38% SAFE",
      badgeColor: "sky" as const,
      icon: "directions_car",
      iconClass: "bg-[#7DD3FC]/20 text-[#7DD3FC]",
      barClass: "bg-[#7DD3FC]",
      borderClass: "border-white/10",
      remainingClass: "text-[#F5EFE6]/70",
      pct: "38%",
      spentUsd: 76,
      remainingUsd: 124,
      delay: "300ms",
    },
  ];

  return (
    <div className="space-y-6 animate-tab-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-white/10">
        <div>
          <h4 className="text-base font-display font-black uppercase text-white tracking-wide">
            {language === "id" ? "STATUS PLAFON ANGGARAN BULAN INI" : "MONTHLY CATEGORY GUARDRAILS"}
          </h4>
          <p className="text-xs text-[#F5EFE6]/75">
            {language === "id"
              ? "Peringatan visual otomatis menjaga pengeluaran tetap terkontrol"
              : "Visual thresholds alert you before you break your monthly limits"}
          </p>
        </div>
        <StickerBadge text={language === "id" ? "72% TERPAKAI" : "72% CAPACITY"} color="neon" size="sm" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgetItems.map((item) => (
          <div key={item.title} className={`p-4 rounded-xl border-2 ${item.borderClass} bg-[#0F1C13] space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span aria-hidden="true" className={`p-2 rounded-lg ${item.iconClass} material-symbols-outlined text-[20px]`}>
                  {item.icon}
                </span>
                <span className="text-sm font-display font-bold text-white uppercase truncate">
                  {item.title}
                </span>
              </div>
              <StickerBadge text={item.badgeText} color={item.badgeColor} size="sm" />
            </div>

            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full ${item.barClass} rounded-full animate-bar-fill-x`}
                style={{ width: item.pct, animationDelay: item.delay }}
              />
            </div>

            <div className="flex justify-between text-xs font-mono font-numeric-data">
              <span className="text-white font-bold">
                {formatMoney(item.spentUsd)} {t("landing.showcase_spent")}
              </span>
              <span className={item.remainingClass}>
                {formatMoney(item.remainingUsd)} {t("landing.showcase_remaining")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
