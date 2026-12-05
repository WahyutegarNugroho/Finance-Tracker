"use client";

import React, { useEffect, useState } from "react";

interface CashflowTabProps {
  isInView: boolean;
  language: string;
  formatMoney: (usd: number) => string;
  t: (key: string) => string;
}

export default function CashflowTab({ isInView, language, formatMoney, t }: CashflowTabProps) {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  useEffect(() => {
    if (hoveredMonth === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHoveredMonth(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hoveredMonth]);

  const chartMonths = [
    { label: language === "id" ? "Mar" : "Mar", x: 0, inY: 65, outY: 80, inUsd: 3800, outUsd: 2400 },
    { label: language === "id" ? "Apr" : "Apr", x: 100, inY: 55, outY: 73, inUsd: 4150, outUsd: 2550 },
    { label: language === "id" ? "Mei" : "May", x: 200, inY: 60, outY: 75, inUsd: 4050, outUsd: 2500 },
    { label: language === "id" ? "Jun" : "Jun", x: 300, inY: 57, outY: 72, inUsd: 4400, outUsd: 2600 },
    { label: language === "id" ? "Jul" : "Jul", x: 400, inY: 30, outY: 60, inUsd: 4950, outUsd: 2420 },
    { label: language === "id" ? "Agu" : "Aug", x: 500, inY: 20, outY: 55, inUsd: 5200, outUsd: 2350 },
  ];

  const recentTransactions = [
    {
      name: language === "id" ? "Gaji Pokok / Inflow" : "Monthly Client Retainer",
      cat: language === "id" ? "Pemasukan" : "Income",
      amount: 3600,
      isIncome: true,
      icon: "payments",
      date: language === "id" ? "Hari Ini, 09:15" : "Today, 09:15",
    },
    {
      name: language === "id" ? "Belanja Dapur Supermarket" : "Fresh Market Groceries",
      cat: language === "id" ? "Belanja" : "Groceries",
      amount: 82.5,
      isIncome: false,
      icon: "shopping_basket",
      date: language === "id" ? "Kemarin" : "Yesterday",
    },
    {
      name: language === "id" ? "Kopi & Meeting Santai" : "Artisan Coffee & Lunch",
      cat: language === "id" ? "Kuliner" : "Dining",
      amount: 14.8,
      isIncome: false,
      icon: "local_cafe",
      date: language === "id" ? "2 hari lalu" : "2 days ago",
    },
  ];

  return (
    <div className="space-y-6 animate-tab-enter">
      {/* 4 Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0F1C13] border-2 border-white/10 flex flex-col justify-between transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/25 motion-reduce:transform-none">
          <span className="text-xs font-mono uppercase tracking-wider text-[#F5EFE6]/75">{t("landing.showcase_balance")}</span>
          <span className="text-lg sm:text-2xl font-display font-black text-[#F5EFE6] mt-2 font-numeric-data">
            {formatMoney(4680)}
          </span>
          <span className="text-xs text-[#39E75F] font-mono font-bold mt-2 inline-flex items-center gap-0.5">
            <span aria-hidden="true" className="material-symbols-outlined text-[15px]">arrow_upward</span>
            {t("landing.showcase_vs_last")}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1C13] border-2 border-[#39E75F]/30 flex flex-col justify-between transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#39E75F]/60 motion-reduce:transform-none">
          <span className="text-xs font-mono uppercase tracking-wider text-[#39E75F] font-bold">{t("landing.showcase_income")}</span>
          <span className="text-lg sm:text-2xl font-display font-black text-[#39E75F] mt-2 font-numeric-data">
            +{formatMoney(3600)}
          </span>
          <span className="text-xs text-[#F5EFE6]/70 font-mono mt-2">2 {language === "id" ? "transaksi" : "deposits"}</span>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1C13] border-2 border-[#FB923C]/30 flex flex-col justify-between transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#FB923C]/60 motion-reduce:transform-none">
          <span className="text-xs font-mono uppercase tracking-wider text-[#FB923C] font-bold">{t("landing.showcase_expense")}</span>
          <span className="text-lg sm:text-2xl font-display font-black text-[#FB923C] mt-2 font-numeric-data">
            -{formatMoney(1740)}
          </span>
          <span className="text-xs text-[#F5EFE6]/70 font-mono mt-2">18 {language === "id" ? "transaksi" : "expenses"}</span>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1C13] border-2 border-[#7DD3FC]/30 flex flex-col justify-between transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#7DD3FC]/60 motion-reduce:transform-none">
          <span className="text-xs font-mono uppercase tracking-wider text-[#7DD3FC] font-bold">{t("landing.showcase_savings")}</span>
          <span className="text-lg sm:text-2xl font-display font-black text-[#7DD3FC] mt-2 font-numeric-data">
            51.6%
          </span>
          <span className="text-xs text-[#39E75F] font-mono font-bold mt-2">
            {language === "id" ? "Sehat & Aman" : "Healthy margin"}
          </span>
        </div>
      </div>

      {/* Inflow vs Outflow Visual Trend Curve */}
      <div className="p-5 rounded-xl border-2 border-white/10 bg-[#0D1910]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs font-display font-black text-white tracking-widest uppercase">
            {language === "id" ? "TREN ARUS KAS 6 BULAN TERAKHIR" : "6-MONTH CASH FLOW TREND"}
          </span>
          <div className="flex items-center gap-4 text-xs font-display font-bold uppercase">
            <span className="inline-flex items-center gap-1.5 text-[#39E75F]">
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#39E75F]" />
              {t("landing.showcase_income")}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#FB923C]">
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#FB923C]" />
              {t("landing.showcase_expense")}
            </span>
          </div>
        </div>

        {/* Area SVG Chart */}
        <div className="relative h-36 w-full" onMouseLeave={() => setHoveredMonth(null)}>
          {hoveredMonth !== null && (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 rounded-lg border border-white/20 bg-[#08110A]/95 px-2.5 py-1.5 text-xs font-mono shadow-lg transition-all duration-150"
              style={{
                left: `${Math.min(Math.max((chartMonths[hoveredMonth].x / 500) * 100, 16), 84)}%`,
              }}
            >
              <div className="font-bold text-white">{chartMonths[hoveredMonth].label}</div>
              <div className="text-[#39E75F]">+{formatMoney(chartMonths[hoveredMonth].inUsd)}</div>
              <div className="text-[#FB923C]">-{formatMoney(chartMonths[hoveredMonth].outUsd)}</div>
            </div>
          )}

          <svg viewBox="0 0 500 100" preserveAspectRatio="none" className="w-full h-24 overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="heroInflowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#39E75F" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#39E75F" stopOpacity="0" />
              </linearGradient>
            </defs>

            <line x1="0" y1="25" x2="500" y2="25" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
            <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
            <line x1="0" y1="75" x2="500" y2="75" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />

            <g className={isInView ? "animate-svg-reveal-x" : "opacity-0"}>
              <path d="M 0,65 Q 100,50 200,60 T 400,30 T 500,20 L 500,100 L 0,100 Z" fill="url(#heroInflowGrad)" />
              <path d="M 0,65 Q 100,50 200,60 T 400,30 T 500,20" fill="none" stroke="#39E75F" strokeWidth="3" strokeLinecap="round" />
              <path d="M 0,80 Q 100,70 200,75 T 400,60 T 500,55" fill="none" stroke="#FB923C" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
            </g>

            {hoveredMonth !== null && (
              <g>
                <line x1={chartMonths[hoveredMonth].x} y1="0" x2={chartMonths[hoveredMonth].x} y2="100" stroke="rgba(255,255,255,0.22)" strokeDasharray="2 2" />
                <circle cx={chartMonths[hoveredMonth].x} cy={chartMonths[hoveredMonth].inY} r="4.5" fill="#39E75F" stroke="#08110A" strokeWidth="2" />
                <circle cx={chartMonths[hoveredMonth].x} cy={chartMonths[hoveredMonth].outY} r="4" fill="#FB923C" stroke="#08110A" strokeWidth="2" />
              </g>
            )}
          </svg>

          {/* Months labels */}
          <div className="flex justify-between gap-0.5 text-xs text-[#F5EFE6]/70 font-mono mt-1 pt-1 border-t border-white/10">
            {chartMonths.map((m, idx) => {
              const isActive = hoveredMonth === idx;
              const isCurrent = idx === chartMonths.length - 1;
              return (
                <button
                  key={m.label}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(idx)}
                  onFocus={() => setHoveredMonth(idx)}
                  onBlur={() => setHoveredMonth(null)}
                  onClick={() => setHoveredMonth((prev) => (prev === idx ? null : idx))}
                  aria-label={`${m.label}: +${formatMoney(m.inUsd)} / -${formatMoney(m.outUsd)}`}
                  className={`min-h-[44px] px-1.5 sm:px-2.5 flex items-center cursor-pointer rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39E75F] ${
                    isActive
                      ? "text-white font-bold bg-white/10"
                      : isCurrent
                        ? "font-bold text-[#39E75F]"
                        : "hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Authentic Transactions Stream */}
      <div className="divide-y divide-white/10 border-t-2 border-white/10 pt-3">
        {recentTransactions.map((tx, idx) => (
          <div key={idx} className="py-3 flex items-center justify-between hover:bg-white/5 px-3 rounded-lg transition-colors">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                  tx.isIncome
                    ? "bg-[#39E75F]/15 text-[#39E75F] border-[#39E75F]/40"
                    : "bg-white/5 text-[#F5EFE6] border-white/10"
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[19px]">{tx.icon}</span>
              </div>
              <div className="truncate">
                <p className="text-sm font-display font-bold text-white truncate">{tx.name}</p>
                <p className="text-xs text-[#F5EFE6]/70 font-mono">{tx.cat} • {tx.date}</p>
              </div>
            </div>
            <span className={`text-sm font-display font-black shrink-0 font-numeric-data ${tx.isIncome ? "text-[#39E75F]" : "text-[#FB923C]"}`}>
              {tx.isIncome ? "+" : "-"}{formatMoney(tx.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
