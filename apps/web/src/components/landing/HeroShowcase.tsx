"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useInView } from "@/hooks/use-in-view";
import CashflowTab from "@/components/landing/showcase/CashflowTab";
import BudgetsTab from "@/components/landing/showcase/BudgetsTab";
import QuickLogTab from "@/components/landing/showcase/QuickLogTab";

type Currency = "IDR" | "USD" | "EUR";
type ActiveTab = "cashflow" | "budgets" | "quicklog";

export default function HeroShowcase() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<ActiveTab>("cashflow");
  const [currency, setCurrency] = useState<Currency>("IDR");
  const [quickLogAdded, setQuickLogAdded] = useState(false);
  const [selectedQuickIdx, setSelectedQuickIdx] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { ref: showcaseRef, isInView } = useInView<HTMLDivElement>({ threshold: 0.15 });

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const multipliers: Record<Currency, { rate: number; prefix: string; locale: string }> = {
    IDR: { rate: 16000, prefix: "Rp ", locale: "id-ID" },
    USD: { rate: 1, prefix: "$", locale: "en-US" },
    EUR: { rate: 0.92, prefix: "€", locale: "de-DE" },
  };

  const formatMoney = (usdValue: number): string => {
    const { rate, prefix, locale } = multipliers[currency];
    const val = usdValue * rate;
    if (currency === "IDR") {
      return `${prefix}${Math.round(val).toLocaleString(locale)}`;
    }
    return `${prefix}${val.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleSimulateLog = (idx: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setQuickLogAdded(true);
    setSelectedQuickIdx(idx);
    timerRef.current = setTimeout(() => {
      setQuickLogAdded(false);
      setSelectedQuickIdx(null);
    }, 2800);
  };

  const tabs: { id: ActiveTab; label: string; icon: string }[] = [
    { id: "cashflow", label: t("landing.showcase_tab_cashflow"), icon: "trending_up" },
    { id: "budgets", label: t("landing.showcase_tab_budgets"), icon: "donut_large" },
    { id: "quicklog", label: t("landing.showcase_tab_quicklog"), icon: "edit_note" },
  ];

  return (
    <div
      ref={showcaseRef}
      className="w-full max-w-5xl mx-auto rounded-2xl border-2 border-white/15 bg-[#08110A] text-[#F5EFE6] shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden"
    >
      {/* Window Titlebar */}
      <div className="bg-[#0D1910] border-b-2 border-white/10 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center px-3 py-1 rounded-full bg-[#08110A] border border-white/15">
          <span className="text-xs font-mono font-bold tracking-tight text-[#F5EFE6]">
            {t("landing.showcase_window_title")} ({language === "id" ? "Contoh Data" : "Sample Data"})
          </span>
        </div>

        {/* Tab switchers */}
        <div
          role="tablist"
          aria-label={language === "id" ? "Modul pratinjau FinTrack" : "FinTrack preview modules"}
          className="flex flex-wrap items-center bg-[#08110A] p-1 rounded-2xl sm:rounded-full border border-white/15 gap-1"
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`showcase-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`showcase-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] sm:min-h-[38px] px-3.5 sm:px-4 py-1.5 text-xs font-display font-extrabold uppercase tracking-wider rounded-full transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39E75F] ${
                  isSelected
                    ? "bg-[#39E75F] text-[#08110A]"
                    : "text-[#F5EFE6]/75 hover:text-white"
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-1.5 text-xs" role="group" aria-label={t("landing.showcase_currency_label")}>
          <span className="text-[#F5EFE6]/70 mr-1 hidden md:inline font-mono uppercase">
            {t("landing.showcase_currency_label")}:
          </span>
          {(["IDR", "USD", "EUR"] as Currency[]).map((curr) => (
            <button
              key={curr}
              type="button"
              aria-pressed={currency === curr}
              onClick={() => setCurrency(curr)}
              className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-full font-mono text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39E75F] ${
                currency === curr
                  ? "bg-[#39E75F] text-[#08110A]"
                  : "bg-white/5 text-[#F5EFE6]/75 hover:text-white hover:bg-white/10"
              }`}
            >
              {curr}
            </button>
          ))}
        </div>
      </div>

      {/* Main Showcase Viewport */}
      <div
        id={`showcase-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`showcase-tab-${activeTab}`}
        className="p-4 sm:p-8 min-h-[460px] flex flex-col justify-between"
      >
        {activeTab === "cashflow" && (
          <CashflowTab isInView={isInView} language={language} formatMoney={formatMoney} t={t} />
        )}
        {activeTab === "budgets" && (
          <BudgetsTab language={language} formatMoney={formatMoney} t={t} />
        )}
        {activeTab === "quicklog" && (
          <QuickLogTab
            language={language}
            formatMoney={formatMoney}
            t={t}
            quickLogAdded={quickLogAdded}
            selectedQuickIdx={selectedQuickIdx}
            onSimulateLog={handleSimulateLog}
          />
        )}
      </div>
    </div>
  );
}
