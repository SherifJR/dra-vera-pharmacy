"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import {
  translate,
  type Locale,
  type TranslateVars,
} from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  t: (text: string, vars?: TranslateVars) => string;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  t: (text) => text,
});

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const t = useCallback(
    (text: string, vars?: TranslateVars) => translate(locale, text, vars),
    [locale],
  );

  return (
    <LocaleContext.Provider value={{ locale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
