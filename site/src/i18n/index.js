// The page's languages. A new one: add its file here, and its code to
// `locales` in astro.config.mjs.
import en from "./en.json";
import de from "./de.json";
import fr from "./fr.json";
import it from "./it.json";
import es from "./es.json";
import pt from "./pt.json";
import nl from "./nl.json";
import sv from "./sv.json";
import nb from "./nb.json";
import pl from "./pl.json";
import cs from "./cs.json";
import ru from "./ru.json";
import ja from "./ja.json";
import zhHans from "./zh-Hans.json";
import zhHant from "./zh-Hant.json";
import haWords from "./ha-words.json";

export const DEFAULT_LOCALE = "en";
export const LOCALES = {
  en: { name: "English", strings: en },
  de: { name: "Deutsch", strings: de },
  fr: { name: "Français", strings: fr },
  it: { name: "Italiano", strings: it },
  es: { name: "Español", strings: es },
  pt: { name: "Português", strings: pt },
  nl: { name: "Nederlands", strings: nl },
  sv: { name: "Svenska", strings: sv },
  nb: { name: "Norsk bokmål", strings: nb },
  pl: { name: "Polski", strings: pl },
  cs: { name: "Čeština", strings: cs },
  ru: { name: "Русский", strings: ru },
  ja: { name: "日本語", strings: ja },
  "zh-Hans": { name: "简体中文", strings: zhHans },
  "zh-Hant": { name: "繁體中文", strings: zhHant },
};

// The page's address in a language, below the site's base.
export function localeUrl(base, locale) {
  return locale === DEFAULT_LOCALE ? base : `${base}${locale}/`;
}

// Home Assistant's own menu words, read from its frontend, put into a text.
export function withHaWords(locale, text) {
  const words = haWords[locale] || haWords.en;
  return text.replace(/\{(\w+)\}/g, (match, key) => words[key] || match);
}

// A documentation page's address below its language's root.
export function docPath(slug) {
  return slug === "overview" ? "docs/" : `docs/${slug}/`;
}
