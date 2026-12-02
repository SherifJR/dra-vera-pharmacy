import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  translate,
  type Locale,
  type TranslateVars,
} from "./i18n";

export type T = (text: string, vars?: TranslateVars) => string;

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getT(): Promise<T> {
  const locale = await getLocale();
  return (text, vars) => translate(locale, text, vars);
}
