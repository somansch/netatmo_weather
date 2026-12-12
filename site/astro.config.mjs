import { defineConfig } from "astro/config";

// GitHub Pages serves a project site below /<repository>/.
export default defineConfig({
  site: "https://somansch.github.io",
  base: "/netatmo_weather",
  trailingSlash: "always",
  // Astro's own toolbar of the development server; never part of the built site.
  devToolbar: { enabled: false },
  // English at the root, every other language below its code.
  i18n: {
    defaultLocale: "en",
    locales: ["en", "de", "fr", "it", "es", "pt", "nl", "sv", "nb", "pl", "cs", "ru", "ja", "zh-Hans", "zh-Hant"],
    routing: { prefixDefaultLocale: false },
  },
});
