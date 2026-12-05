"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { User, onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/firebase";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import logger from "@/lib/logger";

function setAuthCookie(token: string | null) {
  if (typeof document === 'undefined') return
  const secureAttr =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : ''
  if (token) {
    document.cookie = `auth_token=${token}; path=/; SameSite=Lax; max-age=3600${secureAttr}`
  } else {
    document.cookie = `auth_token=; path=/; SameSite=Lax; max-age=0${secureAttr}`
  }
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  IDR: "Rp",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  currency: string;       // e.g. "IDR"
  currencySymbol: string; // e.g. "Rp"
  formatCurrency: (amount: number) => string;
  setCurrency: (code: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  currency: "IDR",
  currencySymbol: "Rp",
  formatCurrency: (amount: number) => `Rp${amount}`,
  setCurrency: () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrencyState] = useState("IDR");
  const router = useRouter();
  const queryClient = useQueryClient();
  const prevUidRef = useRef<string | null>(null);

  const clearUserSessionCache = useCallback(() => {
    queryClient.clear();
    if (typeof window !== "undefined") {
      localStorage.removeItem("currency");
    }
    setCurrencyState("IDR");
  }, [queryClient]);

  const currencySymbol = CURRENCY_SYMBOLS[currency] || currency;

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(amount);
  }, [currency]);

  const setCurrency = useCallback(async (code: string) => {
    setCurrencyState(code);
    if (typeof window !== "undefined") {
      localStorage.setItem("currency", code);
    }
    try {
      await api.put("/users/profile", { currency: code });
    } catch (err) {
      logger.warn({ err, currency: code }, "Failed to sync currency preference");
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const nextUid = firebaseUser?.uid ?? null;
      if (prevUidRef.current !== null && prevUidRef.current !== nextUid) {
        clearUserSessionCache();
      }
      prevUidRef.current = nextUid;

      setUser(firebaseUser);
      setLoading(false);

      if (firebaseUser) {
        firebaseUser.getIdToken().then((token) => setAuthCookie(token))
        // Load cached currency immediately to prevent layout shifts
        if (typeof window !== "undefined") {
          const cached = localStorage.getItem("currency");
          if (cached) {
            setCurrencyState(cached);
          }
        }

        // Fetch fresh profile in the background
        api.get("/users/profile")
          .then((json) => {
            const userCurrency = json?.data?.currency || "IDR";
            setCurrencyState(userCurrency);
            if (typeof window !== "undefined") {
              localStorage.setItem("currency", userCurrency);
            }
          })
          .catch((err) => {
            logger.warn({ err }, "Failed to fetch profile currency: using cached/default");
          });
      } else {
        setAuthCookie(null);
        clearUserSessionCache();
      }
    });

    // Refresh auth cookie every 30 minutes to stay in sync with Firebase token lifecycle
    const cookieInterval = setInterval(() => {
      if (auth.currentUser) {
        auth.currentUser.getIdToken(true).then(setAuthCookie).catch(() => {})
      }
    }, 30 * 60 * 1000)

    return () => { unsubscribe(); clearInterval(cookieInterval) }
  }, [clearUserSessionCache]);

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      logger.warn({ err }, "Logout error: redirecting to login");
    } finally {
      prevUidRef.current = null;
      setAuthCookie(null);
      clearUserSessionCache();
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, currency, currencySymbol, formatCurrency, setCurrency, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
