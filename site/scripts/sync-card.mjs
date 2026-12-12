// Copies the card the integration ships into the site, so the demo always
// runs the real file, and collects the MDI symbols it can draw.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const integration = join(site, "..", "custom_components", "netatmo_weather");
const out = join(site, "public", "card");
mkdirSync(out, { recursive: true });

const source = readFileSync(join(integration, "frontend", "netatmo-weather-card.js"), "utf8");
// Home Assistant serves the logo from a path of its own; here it lies next
// to the card. The demo page sets the address before the card loads.
const logo = "const LOGO_URL = `/${DOMAIN}_static/logo.png`;";
if (source.split(logo).length !== 2) throw new Error("LOGO_URL line not found exactly once");
writeFileSync(
  join(out, "netatmo-weather-card.js"),
  source.replace(logo, () => "const LOGO_URL = window.__NETATMO_DEMO_LOGO__ || `/${DOMAIN}_static/logo.png`;"),
);
copyFileSync(join(integration, "brand", "icon.png"), join(out, "logo.png"));

// Every symbol the card names, plus those the demo page offers to pick.
const extra = [
  "weather-sunny", "weather-cloudy", "weather-rainy", "weather-night", "home-thermometer", "thermometer-lines",
  "sun-thermometer-outline", "radar", "white-balance-sunny", "snowflake", "access-point", "satellite-uplink",
];
const names = new Set([...(source.match(/mdi:[a-z0-9-]+/g) || []).map((n) => n.slice(4)), ...extra]);
const icons = {};
for (const name of [...names].sort()) {
  const file = join(site, "node_modules", "@mdi", "svg", "svg", `${name}.svg`);
  if (!existsSync(file)) continue;
  const path = readFileSync(file, "utf8").match(/ d="([^"]+)"/);
  if (path) icons[name] = path[1];
}
writeFileSync(join(site, "src", "demo", "mdi.json"), JSON.stringify(icons));
// The entities' names as the integration translates them, by the keys the
// demo station uses. Names Home Assistant gives by device class are not in
// the integration's files; the demo keeps English and German for those.
const SENSOR_KEYS = {
  temp_trend: "temp_trend", min_temp: "min_temp", max_temp: "max_temp", date_min_temp: "date_min_temp",
  date_max_temp: "date_max_temp", absolute_pressure: "absolute_pressure", pressure_trend: "pressure_trend",
  noise: "noise", battery_voltage: "battery_voltage", rf_status: "rf_strength", wifi_status: "wifi_strength",
  last_measurement: "last_measurement", last_seen: "last_seen", last_setup: "last_setup", rain: "rain",
  sum_rain_1: "sum_rain_1", sum_rain_24: "sum_rain_24", gustangle_value: "gust_angle", guststrength: "gust_strength",
  max_wind_strength: "max_wind_strength", max_wind_angle: "max_wind_angle", date_max_wind: "date_max_wind",
};
const entityNames = {};
const translations = join(integration, "translations");
for (const file of readdirSync(translations).sort()) {
  if (!file.endsWith(".json")) continue;
  const sensors = (JSON.parse(readFileSync(join(translations, file), "utf8")).entity || {}).sensor || {};
  const map = {};
  for (const [key, source] of Object.entries(SENSOR_KEYS)) {
    if (sensors[source] && sensors[source].name) map[key] = sensors[source].name;
  }
  entityNames[file.slice(0, -5)] = map;
}
writeFileSync(join(site, "src", "demo", "entity-names.json"), JSON.stringify(entityNames));

// The pictures the documentation shows: the repository's own.
const pictures = join(site, "src", "assets", "docs");
mkdirSync(pictures, { recursive: true });
for (const file of readdirSync(join(site, "..", "docs"))) {
  if (/\.(jpe?g|png|webp|svg)$/i.test(file)) copyFileSync(join(site, "..", "docs", file), join(pictures, file));
}

// The whole set, for the editor's symbol picker. The page fetches it only
// when a picker is opened or a symbol outside the small set is asked for.
const all = {};
const folder = join(site, "node_modules", "@mdi", "svg", "svg");
for (const file of readdirSync(folder).sort()) {
  if (!file.endsWith(".svg")) continue;
  const path = readFileSync(join(folder, file), "utf8").match(/ d="([^"]+)"/);
  if (path) all[file.slice(0, -4)] = path[1];
}
writeFileSync(join(out, "mdi-all.json"), JSON.stringify(all));
console.log(`card copied, ${Object.keys(icons).length} symbols bundled, ${Object.keys(all).length} for the picker`);
