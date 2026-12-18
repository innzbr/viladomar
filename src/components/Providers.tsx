"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Currency, Inventory } from "@/lib/types";

type Ctx = { currency: Currency; setCurrency: (c: Currency) => void; cambio: Inventory["cambio"] };
const CurrencyCtx = createContext<Ctx | null>(null);

export function Providers({ children, cambio }: { children: React.ReactNode; cambio: Inventory["cambio"] }) {
  const [currency, setC] = useState<Currency>("EUR");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vm-currency") as Currency | null;
      // Read after hydration so server and client HTML match.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setC(saved);
      else if (navigator.language.startsWith("pt-BR")) setC("BRL");
      else if (/^en-US|^es-AR|^es-US/.test(navigator.language)) setC("USD");
    } catch {}
  }, []);
  const setCurrency = (c: Currency) => {
    setC(c);
    try { localStorage.setItem("vm-currency", c); } catch {}
  };
  return <CurrencyCtx.Provider value={{ currency, setCurrency, cambio }}>{children}</CurrencyCtx.Provider>;
}

export function useCurrency() {
  const c = useContext(CurrencyCtx);
  if (!c) throw new Error("useCurrency outside Providers");
  return c;
}
