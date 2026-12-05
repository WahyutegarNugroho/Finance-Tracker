"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useInView } from "@/hooks/use-in-view";
import Reveal from "@/components/ui/Reveal";
import StickerBadge from "@/components/ui/StickerBadge";
import BentoBackdropFrame from "@/components/landing/bento/BentoBackdropFrame";
import BentoLedgerFilterCard from "@/components/landing/bento/BentoLedgerFilterCard";

export default function FeatureBento() {
  const { language } = useLanguage();
  const { ref: row1Ref, isInView: row1InView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const { ref: row2Ref, isInView: row2InView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const { ref: row4Ref, isInView: row4InView } = useInView<HTMLDivElement>({ threshold: 0.2 });

  const row1Bars = [
    { label: language === "id" ? "GAJI" : "SALARY", height: "92%", color: "bg-[#39E75F]", val: language === "id" ? "+15Jt" : "+$3.8k" },
    { label: language === "id" ? "PROYEK" : "CLIENT", height: "64%", color: "bg-[#7DD3FC]", val: language === "id" ? "+8Jt" : "+$2.1k" },
    { label: language === "id" ? "BIAYA" : "SPEND", height: "48%", color: "bg-[#08110A]", val: language === "id" ? "-6Jt" : "-$1.8k" },
    { label: "INVEST", height: "72%", color: "bg-[#FDE047]", val: language === "id" ? "9Jt" : "$2.4k" },
    { label: language === "id" ? "TABUNG" : "SAVED", height: "82%", color: "bg-[#39E75F]", val: language === "id" ? "12Jt" : "$3.1k" },
  ];

  const row2Budgets = [
    {
      cat: language === "id" ? "KULINER & HANGOUT" : "DINING & CAFES",
      spent: language === "id" ? "Rp 1.450.000" : "$145",
      limit: language === "id" ? "Rp 2.000.000" : "$200",
      pct: 72,
      color: "bg-[#FB923C]",
    },
    {
      cat: language === "id" ? "BELANJA BULANAN" : "GROCERIES",
      spent: language === "id" ? "Rp 3.100.000" : "$310",
      limit: language === "id" ? "Rp 4.000.000" : "$400",
      pct: 77,
      color: "bg-[#FDE047]",
    },
    {
      cat: language === "id" ? "LANGGANAN CLOUD" : "CLOUD & SAAS",
      spent: language === "id" ? "Rp 850.000" : "$85",
      limit: language === "id" ? "Rp 900.000" : "$90",
      pct: 94,
      color: "bg-[#EF4444]",
    },
  ];

  return (
    <section id="features" className="scroll-mt-20 w-full bg-[#F5EFE6] text-[#08110A] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b-2 border-[#08110A]">
      <div className="max-w-6xl mx-auto">
        {/* SECTION HEADLINE */}
        <Reveal className="relative pb-12 sm:pb-16 border-b-2 border-[#08110A]/20 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="mb-4">
              <StickerBadge text={language === "id" ? "FITUR UTAMA" : "CORE FEATURES"} color="forest" size="sm" />
            </div>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-[#08110A] leading-none">
              {language === "id" ? "Kejelasan Finansial. Tanpa Kerumitan." : "Financial Clarity. Zero Complexity."}
            </h2>
          </div>

          <p className="text-base sm:text-lg text-[#08110A]/85 font-medium max-w-md leading-relaxed">
            {language === "id"
              ? "Gantikan spreadsheet manual yang melelahkan dengan pencatatan cepat, grafik arus kas, dan kontrol batas anggaran per kategori."
              : "Replace tedious spreadsheets with instant transaction entry, automated cash flow charts, and clear category budgeting."}
          </p>
        </Reveal>

        {/* 4-ROW ALTERNATING FEATURE STACK */}
        <div className="divide-y-2 divide-[#08110A]/15">
          {/* ROW 1: CASHFLOW ALLOCATION */}
          <div ref={row1Ref} className="py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal direction="right" className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#08110A]/75 block">
                {language === "id" ? "01 / ARUS KAS" : "01 / CASHFLOW"}
              </span>
              <h3 className="font-display text-2xl sm:text-4xl font-black uppercase text-[#08110A] leading-tight">
                {language === "id" ? "Alokasi Arus Kas Otomatis." : "Automated Cashflow Allocation."}
              </h3>
              <p className="text-sm sm:text-base text-[#08110A]/85 leading-relaxed font-sans font-medium">
                {language === "id"
                  ? "Lihat ke mana saldo Anda bergerak setiap bulan. Grafik distribusi memetakan pemasukan, belanja kebutuhan, dan sisa tabungan tanpa hitungan manual."
                  : "See where your money moves each month. Visual distribution charts map income, spending, and net savings automatically."}
              </p>
            </Reveal>

            <Reveal direction="left" delayMs={120} className="lg:col-span-7">
              <BentoBackdropFrame imageUrl="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80">
                <div className="relative z-10 w-full max-w-lg rounded-xl border-2 border-[#08110A] bg-white p-5 sm:p-6 shadow-[6px_6px_0px_#08110A] transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#08110A]/10">
                    <span className="font-display font-extrabold text-xs uppercase tracking-wider text-[#08110A]">
                      {language === "id" ? "CONTOH ARUS KAS BULANAN" : "SAMPLE MONTHLY CASHFLOW"}
                    </span>
                    <span className="font-mono text-xs font-black text-[#08110A] bg-[#39E75F] px-2.5 py-0.5 rounded-full border border-[#08110A] font-numeric-data">
                      +34.8% SURPLUS
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2 sm:gap-2.5 pt-4 items-end h-40">
                    {row1Bars.map((col, idx) => (
                      <div key={col.label} className="group cursor-default flex flex-col items-center justify-end h-full gap-1.5">
                        <span className="font-mono text-xs font-bold text-[#08110A] font-numeric-data transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none">
                          {col.val}
                        </span>
                        <div
                          className={`w-full rounded-lg border-2 border-[#08110A] ${col.color} transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transform-none ${
                            row1InView ? "animate-bar-grow" : "scale-y-0"
                          }`}
                          style={{ height: col.height, animationDelay: `${idx * 90}ms` }}
                        />
                        <span className="font-display font-extrabold text-xs uppercase tracking-tight text-[#08110A]/80 text-center transition-colors group-hover:text-[#08110A]">
                          {col.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </BentoBackdropFrame>
            </Reveal>
          </div>

          {/* ROW 2: BUDGET LIMITS */}
          <div ref={row2Ref} className="py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal direction="right" delayMs={120} className="lg:col-span-7 order-2 lg:order-1">
              <BentoBackdropFrame imageUrl="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80">
                <div className="relative z-10 w-full max-w-lg rounded-xl border-2 border-[#08110A] bg-[#08110A] text-[#F5EFE6] p-5 sm:p-6 shadow-[6px_6px_0px_#08110A] space-y-3.5 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
                    <span className="font-display font-black text-xs uppercase tracking-wider text-white">
                      {language === "id" ? "STATUS BATAS ANGGARAN" : "BUDGET LIMIT STATUS"}
                    </span>
                    <StickerBadge text={language === "id" ? "CONTOH DATA" : "SAMPLE DATA"} color="neon" size="sm" />
                  </div>

                  <div className="space-y-3 pt-1">
                    {row2Budgets.map((b, idx) => (
                      <div key={b.cat} className="p-3 rounded-lg bg-[#0F1C13] border border-white/10 space-y-1.5">
                        <div className="flex flex-wrap justify-between gap-1 text-xs font-display font-bold">
                          <span className="text-white">{b.cat}</span>
                          <span className="font-mono text-[#39E75F] text-xs font-numeric-data">{b.spent} / {b.limit}</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${b.color} ${row2InView ? "animate-bar-fill-x" : "scale-x-0"}`}
                            style={{ width: `${b.pct}%`, animationDelay: `${idx * 120}ms` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </BentoBackdropFrame>
            </Reveal>

            <Reveal direction="left" className="lg:col-span-5 order-1 lg:order-2 space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#08110A]/75 block">
                {language === "id" ? "02 / BATAS ANGGARAN" : "02 / BUDGET LIMITS"}
              </span>
              <h3 className="font-display text-2xl sm:text-4xl font-black uppercase text-[#08110A] leading-tight">
                {language === "id" ? "Batas Anggaran per Kategori." : "Category Budget Limits."}
              </h3>
              <p className="text-sm sm:text-base text-[#08110A]/85 leading-relaxed font-sans font-medium">
                {language === "id"
                  ? "Indikator visual memberi peringatan saat pengeluaran kategori mendekati batas bulanan, sehingga Anda tidak belanja berlebihan."
                  : "Color indicators alert you when category spending nears your monthly ceiling, helping you stay within your budget."}
              </p>
            </Reveal>
          </div>

          {/* ROW 3: FAST LOGGING & LIVE SEARCH */}
          <div className="py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal direction="right" className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#08110A]/75 block">
                {language === "id" ? "03 / INPUT CEPAT" : "03 / FAST ENTRY"}
              </span>
              <h3 className="font-display text-2xl sm:text-4xl font-black uppercase text-[#08110A] leading-tight">
                {language === "id" ? "Pencatatan Cepat dan Filter Instan." : "Fast Logging and Instant Search."}
              </h3>
              <p className="text-sm sm:text-base text-[#08110A]/85 leading-relaxed font-sans font-medium">
                {language === "id"
                  ? "Catat pengeluaran baru dalam hitungan detik. Cari riwayat transaksi berdasarkan catatan atau kategori dengan hasil seketika."
                  : "Log new expenses in seconds. Filter through past transactions by note or category with instant results."}
              </p>
            </Reveal>

            <Reveal direction="left" delayMs={120} className="lg:col-span-7">
              <BentoBackdropFrame imageUrl="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80">
                <BentoLedgerFilterCard language={language} />
              </BentoBackdropFrame>
            </Reveal>
          </div>

          {/* ROW 4: ASSET RATIO & SAVINGS BUFFER RADAR */}
          <div ref={row4Ref} className="py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal direction="right" delayMs={120} className="lg:col-span-7 order-2 lg:order-1">
              <BentoBackdropFrame
                imageUrl="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80"
                overlayClassName="bg-gradient-to-t from-[#08110A]/75 via-[#08110A]/35 to-black/30"
              >
                <div className="relative z-10 w-full max-w-lg rounded-xl border-2 border-[#08110A] bg-[#08110A] text-[#F5EFE6] p-5 sm:p-6 shadow-[6px_6px_0px_#08110A] space-y-4 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
                    <span className="font-display font-black text-xs uppercase tracking-wider text-white">
                      {language === "id" ? "TINJAUAN ARUS KAS BULANAN" : "MONTHLY CASHFLOW ANALYSIS"}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#39E75F] bg-[#112918] px-2.5 py-0.5 rounded border border-[#39E75F]">
                      {language === "id" ? "CONTOH 6 BULAN" : "6-MONTH SAMPLE"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-lg bg-[#0F1C13] border border-white/10">
                      <span className="font-mono text-xs text-[#F5EFE6]/75 uppercase block">
                        {language === "id" ? "RATA MASUK" : "AVG INFLOW"}
                      </span>
                      <span className="font-display text-sm font-black text-[#39E75F] block mt-1 font-numeric-data">
                        {language === "id" ? "Rp 18.5Jt" : "$4,500"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0F1C13] border border-white/10">
                      <span className="font-mono text-xs text-[#F5EFE6]/75 uppercase block">
                        {language === "id" ? "RATA KELUAR" : "AVG OUTFLOW"}
                      </span>
                      <span className="font-display text-sm font-black text-[#FB923C] block mt-1 font-numeric-data">
                        {language === "id" ? "Rp 11.2Jt" : "$2,725"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0F1C13] border border-white/10">
                      <span className="font-mono text-xs text-[#F5EFE6]/75 uppercase block">
                        {language === "id" ? "SURPLUS" : "NET SURPLUS"}
                      </span>
                      <span className="font-display text-sm font-black text-[#7DD3FC] block mt-1 font-numeric-data">
                        {language === "id" ? "+Rp 7.3Jt" : "+$1,775"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between gap-2 text-xs font-mono">
                      <span className="text-[#F5EFE6]/75">
                        {language === "id" ? "Rasio Tabungan Contoh 6 Bulan:" : "Sample 6-Month Savings Ratio:"}
                      </span>
                      <span className="font-bold text-[#39E75F] font-numeric-data">39.4%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden border border-white/15">
                      <div
                        className={`h-full rounded-full bg-[#39E75F] ${row4InView ? "animate-bar-fill-x" : "scale-x-0"}`}
                        style={{ width: "39.4%" }}
                      />
                    </div>
                  </div>
                </div>
              </BentoBackdropFrame>
            </Reveal>

            <Reveal direction="left" className="lg:col-span-5 order-1 lg:order-2 space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#08110A]/75 block">
                {language === "id" ? "04 / ANALITIK TREN" : "04 / TREND ANALYTICS"}
              </span>
              <h3 className="font-display text-2xl sm:text-4xl font-black uppercase text-[#08110A] leading-tight">
                {language === "id" ? "Analisis Arus Kas Multi-Bulan." : "Multi-Month Cashflow Analytics."}
              </h3>
              <p className="text-sm sm:text-base text-[#08110A]/85 leading-relaxed font-sans font-medium">
                {language === "id"
                  ? "Bandingkan pemasukan versus pengeluaran dari bulan ke bulan dan pantau proporsi belanja per kategori secara visual tanpa rumus rumit."
                  : "Compare income versus expenses across months and visualize category spending breakdowns without complex formulas."}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
