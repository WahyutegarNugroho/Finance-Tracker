"use client";

import React, { useState } from "react";

interface BentoLedgerFilterCardProps {
  language: string;
}

export default function BentoLedgerFilterCard({ language }: BentoLedgerFilterCardProps) {
  const [demoSearch, setDemoSearch] = useState("");

  const sampleEntries = [
    {
      title: "Spotify Family Premium",
      cat: language === "id" ? "Hiburan" : "Entertainment",
      amount: language === "id" ? "-Rp 86.000" : "-$5.99",
    },
    {
      title: language === "id" ? "Belanja Mingguan Fresh Mart" : "Fresh Mart Groceries",
      cat: language === "id" ? "Belanja" : "Groceries",
      amount: language === "id" ? "-Rp 640.000" : "-$42.50",
    },
    {
      title: language === "id" ? "Pembayaran Invoice Proyek" : "Project Invoice Payout",
      cat: language === "id" ? "Pemasukan" : "Income",
      amount: language === "id" ? "+Rp 8.500.000" : "+$1,250.00",
    },
    {
      title: language === "id" ? "Tagihan Listrik PLN & Fiber" : "Utilities & Fiber Internet",
      cat: language === "id" ? "Tagihan" : "Utilities",
      amount: language === "id" ? "-Rp 920.000" : "-$64.00",
    },
  ];

  const query = demoSearch.trim().toLowerCase();
  const filteredEntries = sampleEntries.filter(
    (item) =>
      item.title.toLowerCase().includes(query) ||
      item.cat.toLowerCase().includes(query)
  );

  return (
    <div className="relative z-10 w-full max-w-lg rounded-xl border-2 border-[#08110A] bg-white p-5 sm:p-6 shadow-[6px_6px_0px_#08110A] space-y-3.5 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#08110A]/10">
        <span className="font-display font-extrabold text-xs uppercase tracking-wider text-[#08110A]">
          {language === "id" ? "SIMULASI FILTER BUKU BESAR" : "LIVE LEDGER SEARCH FILTER"}
        </span>
        <span className="font-mono text-xs font-bold text-[#08110A]/75 shrink-0">
          {language === "id" ? "4 DATA CONTOH" : "4 SAMPLE ENTRIES"}
        </span>
      </div>

      <div className="relative">
        <span aria-hidden="true" className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#08110A]/75 text-[18px]">
          search
        </span>
        <input
          type="text"
          aria-label={language === "id" ? "Filter pencarian transaksi contoh" : "Sample ledger search filter"}
          value={demoSearch}
          onChange={(e) => setDemoSearch(e.target.value)}
          placeholder={
            language === "id"
              ? "Ketik 'Spotify', 'Belanja', atau 'PLN'..."
              : "Type 'Spotify', 'Groceries', or 'Fiber'..."
          }
          className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-[#F5EFE6] text-base sm:text-xs font-bold font-mono rounded-lg border-2 border-[#08110A] text-[#08110A] placeholder:text-[#08110A]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08110A] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        />
      </div>

      <div className="space-y-2">
        {filteredEntries.length === 0 ? (
          <div
            role="status"
            className="p-4 rounded-lg border-2 border-dashed border-[#08110A]/30 bg-[#F5EFE6] text-center space-y-2.5"
          >
            <p className="text-xs font-mono font-medium text-[#08110A]/80">
              {language === "id"
                ? `Tidak ada transaksi yang cocok dengan "${demoSearch}".`
                : `No sample entries match "${demoSearch}".`}
            </p>
            <button
              type="button"
              onClick={() => setDemoSearch("")}
              className="min-h-[44px] px-4 py-2 rounded-full border-2 border-[#08110A] bg-white text-[#08110A] font-display text-xs font-extrabold uppercase tracking-wider hover:bg-[#08110A] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08110A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE6]"
            >
              {language === "id" ? "Hapus filter" : "Reset search"}
            </button>
          </div>
        ) : (
          filteredEntries.map((row) => (
            <div
              key={row.title}
              className="flex items-center justify-between p-2.5 rounded-lg bg-[#F5EFE6] border-2 border-[#08110A] text-xs transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display font-bold text-[#08110A] truncate">{row.title}</span>
                <span className="font-mono text-xs text-[#08110A]/75 bg-white px-2 py-0.5 rounded border border-[#08110A]/25 shrink-0">
                  {row.cat}
                </span>
              </div>
              <span
                className={`font-mono font-bold shrink-0 ml-2 font-numeric-data ${
                  row.amount.startsWith("+") ? "text-[#006C4C]" : "text-[#08110A]"
                }`}
              >
                {row.amount}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
