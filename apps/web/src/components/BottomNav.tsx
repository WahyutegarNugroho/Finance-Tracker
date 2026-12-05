"use client";

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

interface BottomNavProps {
  activePath: string;
}

export default function BottomNav({ activePath }: BottomNavProps) {
  const { t } = useLanguage();
  const menuItems = [
    { name: t("common.dashboard"), icon: 'home', path: '/dashboard' },
    { name: t("common.transactions"), icon: 'list_alt', path: '/transactions' },
    { name: t("common.budget"), icon: 'account_balance_wallet', path: '/budget' },
    { name: t("common.analytics"), icon: 'query_stats', path: '/analytics' },
    { name: t("common.settings"), icon: 'settings', path: '/settings' },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 w-full md:hidden z-50 min-h-[68px] bg-[#FAF8F5]/95 dark:bg-[#08110A]/95 backdrop-blur-md border-t-2 border-[#08110A]/15 dark:border-white/10 grid grid-cols-5 items-center gap-1 px-1.5 py-1.5 pb-safe select-none"
    >
      {menuItems.map((item) => {
        const isActive = activePath === item.path;
        return (
          <Link
            key={item.name}
            href={item.path}
            aria-current={isActive ? "page" : undefined}
            className={
              isActive
                ? "flex flex-col items-center justify-center min-h-[48px] px-1 py-1 bg-[#39E75F] text-[#08110A] font-black rounded-xl border border-[#08110A] shadow-[2px_2px_0px_#08110A] transition-transform active:scale-95 min-w-0"
                : "flex flex-col items-center justify-center min-h-[48px] px-1 py-1 text-[#08110A]/75 dark:text-[#F5EFE6]/75 hover:text-[#08110A] dark:hover:text-white rounded-xl transition-colors font-bold min-w-0"
            }
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px] leading-none"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="font-display text-[11px] leading-tight tracking-tight mt-0.5 truncate max-w-full">
              {item.name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
