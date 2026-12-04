"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

const LangContext = createContext<Locale>("en");

export function LangProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}

export function useLang(): Locale {
  return useContext(LangContext);
}

export function useDict() {
  return getDict(useContext(LangContext));
}
