"use client";

import React from "react";
import StickerBadge from "@/components/ui/StickerBadge";

interface QuickLogTabProps {
  language: string;
  formatMoney: (usd: number) => string;
  t: (key: string) => string;
  quickLogAdded: boolean;
  selectedQuickIdx: number | null;
  onSimulateLog: (idx: number) => void;
}

export default function QuickLogTab({
  language,
  formatMoney,
  t,
  quickLogAdded,
  selectedQuickIdx,
  onSimulateLog,
}: QuickLogTabProps) {
  const quickItems = [
    { title: language === "id" ? "Kopi & Sarapan" : "Morning Coffee", icon: "coffee", usd: 4.5 },
    { title: language === "id" ? "Belanja Mingguan" : "Supermarket Run", icon: "shopping_cart", usd: 48.0 },
    { title: language === "id" ? "Listrik & Internet" : "Utilities & Wifi", icon: "bolt", usd: 65.0 },
    { title: language === "id" ? "Cloud / Hosting" : "Cloud Subscription", icon: "cloud", usd: 19.99 },
  ];

  return (
    <div className="space-y-6 animate-tab-enter">
      <div className="max-w-md mx-auto text-center space-y-2">
        <StickerBadge text={language === "id" ? "CATAT KILAT • < 3 DETIK" : "SPEED LOGGING • SUB-3S"} color="yellow" size="sm" />
        <h4 className="text-lg font-display font-black uppercase text-white">
          {t("landing.showcase_quick_title")}
        </h4>
        <p className="text-xs text-[#F5EFE6]/75">
          {t("landing.showcase_quick_sub")}
        </p>
      </div>

      {/* Interactive Simulation Form */}
      <div className="max-w-lg mx-auto p-5 sm:p-6 rounded-xl border-2 border-white/15 bg-[#0D1910] space-y-4">
        <div>
          <p className="text-xs font-display font-bold uppercase tracking-wider text-[#F5EFE6]/80 block mb-2.5">
            {language === "id" ? "Klik contoh untuk entri instan:" : "Click a sample to autofill instantly:"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {quickItems.map((item, i) => {
              const isSelected = selectedQuickIdx === i;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onSimulateLog(i)}
                  className={`min-h-[48px] p-3 rounded-lg border-2 text-left transition-[transform,background-color,border-color] cursor-pointer flex items-center justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39E75F] ${
                    isSelected
                      ? "border-[#39E75F] bg-[#39E75F]/15 scale-[0.98]"
                      : "border-white/10 bg-[#08110A] hover:border-[#39E75F] hover:bg-[#39E75F]/5"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span aria-hidden="true" className="material-symbols-outlined text-[#39E75F] text-[20px] group-hover:scale-110 transition-transform motion-reduce:transform-none">
                      {item.icon}
                    </span>
                    <span className="text-xs font-display font-bold text-white truncate">
                      {item.title}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#F5EFE6]/75 shrink-0 pl-1 font-numeric-data">
                    {formatMoney(item.usd)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status feedback */}
        {quickLogAdded ? (
          <div
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-lg bg-[#39E75F]/20 border-2 border-[#39E75F] text-[#39E75F] text-xs font-display font-bold uppercase flex items-center justify-center gap-2 animate-feedback-pop"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">check_circle</span>
            <span>
              {language === "id"
                ? "Simulasi tersimpan. Saldo dan grafik langsung diperbarui."
                : "Sample logged. Ledger and charts updated."}
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-[#08110A] border border-white/10 text-xs text-[#F5EFE6]/75 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-[#39E75F] text-[18px]">offline_pin</span>
              {language === "id"
                ? "Bisa diakses dari browser maupun dipasang sebagai aplikasi PWA"
                : "Accessible in your browser or installed as a PWA app"}
            </span>
            <span className="font-mono text-xs bg-white/10 text-[#39E75F] px-2.5 py-0.5 rounded-full border border-white/20 font-bold">
              {language === "id" ? "SIAP PWA" : "PWA READY"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
