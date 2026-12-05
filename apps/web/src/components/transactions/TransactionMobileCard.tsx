"use client";

import React from "react";
import { Transaction } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";

interface TransactionMobileCardProps {
  tx: Transaction;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  formatDate: (date: string, lang: string) => string;
}

export default function TransactionMobileCard({
  tx,
  selected,
  onToggleSelect,
  onEdit,
  onDelete,
  formatDate,
}: TransactionMobileCardProps) {
  const { language, t, tCategory } = useLanguage();
  const { formatCurrency } = useAuth();
  const isIncome = tx.type === "income";

  return (
    <div
      className={`p-3.5 transition-colors flex flex-col gap-3 ${
        selected ? "bg-[#39E75F]/10 dark:bg-[#39E75F]/15" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <label className="min-w-[44px] min-h-[44px] -ml-2 -mt-2 flex items-center justify-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(tx.id)}
              className="accent-[#39E75F] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#39E75F] focus-visible:outline-none rounded w-5 h-5"
              aria-label={t("transactions_page.select_transaction").replace("{id}", tx.note || tx.categoryName)}
            />
          </label>
          <div
            className={`w-10 h-10 rounded-xl border border-[#08110A] flex items-center justify-center shrink-0 shadow-[1px_1px_0px_#08110A] ${
              isIncome ? "bg-[#39E75F] text-[#08110A]" : "bg-[#FB923C] text-[#08110A]"
            }`}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] font-bold">
              {tx.categoryIcon || "receipt_long"}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-sans text-sm font-bold text-[#08110A] dark:text-white truncate">
              {tx.note || tCategory(tx.categoryName || "Others")}
            </p>
            <p className="font-mono text-xs text-[#08110A]/70 dark:text-[#F5EFE6]/70 truncate">
              {tCategory(tx.categoryName || "Others")} • {formatDate(tx.date, language)}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p
            className={`font-mono text-sm font-black font-numeric-data ${
              isIncome ? "text-[#166534] dark:text-[#39E75F]" : "text-[#991B1B] dark:text-[#FB923C]"
            }`}
          >
            {isIncome ? "+" : "-"}
            {formatCurrency(isNaN(Number(tx.amount)) ? 0 : Number(tx.amount))}
          </p>
          <span
            className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-full border border-[#08110A] font-display font-black text-[10px] uppercase ${
              isIncome ? "bg-[#39E75F] text-[#08110A]" : "bg-[#FB923C] text-[#08110A]"
            }`}
          >
            {isIncome ? t("common.credit") : t("common.debit")}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#08110A]/10 dark:border-white/10">
        <button
          type="button"
          onClick={() => onEdit(tx)}
          className="min-h-[44px] px-3.5 rounded-xl border border-[#08110A]/20 dark:border-white/20 text-xs font-display font-bold uppercase text-[#08110A] dark:text-white hover:bg-[#FAF8F5] dark:hover:bg-white/10 flex items-center gap-1.5 cursor-pointer"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">edit</span>
          <span>{t("common.edit")}</span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(tx.id)}
          className="min-h-[44px] px-3.5 rounded-xl border border-[#991B1B]/30 dark:border-red-400/30 text-xs font-display font-bold uppercase text-[#991B1B] dark:text-red-300 hover:bg-[#FEE2E2] dark:hover:bg-red-950/40 flex items-center gap-1.5 cursor-pointer"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">delete</span>
          <span>{t("common.delete")}</span>
        </button>
      </div>
    </div>
  );
}
