// Wires the page to the card: the card's own editor writes its settings, the
// station tab writes what the simulated station reports, the card redraws,
// and the YAML shows what the dashboard would store.
import { defineElements, createBackend, setIconsUrl } from "./hass.js";
import { buildStation, WEATHER_DEFAULTS } from "./station.js";
import ENTITY_NAMES from "./entity-names.json";

const TAG = "netatmo-weather-card";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// The page's words for this language, and the language Home Assistant
// speaks - the page's own to begin with.
const TEXT = JSON.parse($("#i18n").textContent);
let haLanguage = document.documentElement.lang || "en";

// The devices are named in the page's language, the entities in Home
// Assistant's: the integration's own translations, and for the names Home
// Assistant gives by device class the page's - English elsewhere.
function words() {
  const byClass = haLanguage === document.documentElement.lang ? TEXT.entities : {};
  return { devices: TEXT.devices, entities: { ...byClass, ...(ENTITY_NAMES[haLanguage] || ENTITY_NAMES.en) } };
}

const weather = { ...WEATHER_DEFAULTS };
let drift = 0;
let station = buildStation(weather, drift, words());
let config = { type: `custom:${TAG}` }; // as the editor hands it over: changes only
let editor = null;
const cards = [];

const backend = createBackend({ source: () => station, onMoreInfo: showMoreInfo });

function refresh() {
  station = buildStation(weather, drift, words());
  const hass = backend.hass();
  for (const { element } of cards) element.hass = hass;
  backend.push();
}

// ------------------------------------------------------------ the settings

function applyConfig(next, fromEditor) {
  config = { type: `custom:${TAG}`, ...next };
  const playground = cards.find((card) => card.role === "playground");
  if (playground) playground.element.setConfig(config);
  // Home Assistant hands every change back to the editor; so does the page.
  if (editor && !fromEditor) editor.setConfig(config);
  $("#yaml").textContent = toYaml(config);
}

function yamlValue(value, indent) {
  if (Array.isArray(value)) {
    if (!value.length) return " []";
    return value.map((item) => `\n${indent}- ${yamlScalar(item)}`).join("");
  }
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `\n${indent}${key}:${yamlValue(item, `${indent}  `)}`)
      .join("");
  }
  return ` ${yamlScalar(value)}`;
}

function yamlScalar(value) {
  if (typeof value !== "string") return String(value);
  const plain = /^[A-Za-z_/][\w ./:-]*$/.test(value) && !/^(true|false|null|yes|no|on|off)$/i.test(value) && !/: |\s$/.test(value);
  return plain ? value : JSON.stringify(value);
}

function toYaml(value) {
  return Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .map(([key, item]) => `${key}:${yamlValue(item, "  ")}`)
    .join("\n");
}

// ------------------------------------------------------------ the editor

async function mountEditor(Card) {
  const mount = $("[data-editor]");
  if (!mount || !Card.getConfigElement) return;
  // The editor writes its words once, when it is built - in Home Assistant
  // it is built anew every time the dialog opens. A new language builds a
  // new one here, open where the old one was.
  const before = editor;
  editor = await Card.getConfigElement();
  if (before) {
    editor._openSuper = before._openSuper;
    editor._activeTabs = before._activeTabs;
  }
  // In Home Assistant an upload goes to its image store. Here the picture
  // stays in the browser.
  editor._uploadBackground = (setImage) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file) setImage(URL.createObjectURL(file));
    });
    input.click();
  };
  editor.hass = backend.hass();
  editor.setConfig(config);
  editor.addEventListener("config-changed", (event) => {
    event.stopPropagation();
    applyConfig(event.detail.config, true);
    editor.setConfig(config);
  });
  mount.replaceChildren(editor);
}

// ------------------------------------------------------------ the weather

function syncWeather() {
  for (const input of $$("[data-weather]")) {
    const key = input.dataset.weather;
    if (input.type === "radio") input.checked = input.value === String(weather[key]);
    else input.value = weather[key];
  }
  const us = weather.units === "us";
  const show = {
    outdoor: us ? `${((weather.outdoor * 9) / 5 + 32).toFixed(1)} °F` : `${weather.outdoor.toFixed(1)} °C`,
    indoor: us ? `${((weather.indoor * 9) / 5 + 32).toFixed(1)} °F` : `${weather.indoor.toFixed(1)} °C`,
    co2: `${weather.co2} ppm`,
    wind: us ? `${Math.round(weather.wind * 0.621371)} mph` : `${weather.wind} km/h`,
    direction: `${weather.direction}° ${compass(weather.direction)}`,
    rain: us ? `${(weather.rain / 25.4).toFixed(2)} in/h` : `${weather.rain.toFixed(1)} mm/h`,
  };
  for (const [key, text] of Object.entries(show)) {
    const output = $(`[data-weather-output="${key}"]`);
    if (output) output.textContent = text;
  }
  const needle = $("#needle");
  if (needle) needle.style.transform = `rotate(${weather.direction}deg)`;
  $("#scenario-hint").textContent = TEXT.hints[weather.scenario] || "";
}

function compass(angle) {
  return TEXT.compass[Math.round(angle / 22.5) % 16];
}

// ------------------------------------------------------------ more-info

let toastTimer;
function showMoreInfo(state, text) {
  const toast = $("#toast");
  $("#toast-name").textContent = state.attributes.friendly_name || state.entity_id;
  $("#toast-value").textContent = text;
  $("#toast-id").textContent = state.entity_id;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-open"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 5200);
}
function hideToast() {
  const toast = $("#toast");
  toast.classList.remove("is-open");
  setTimeout(() => (toast.hidden = true), 220);
}

// ------------------------------------------------------------ the page

async function start() {
  backend.setLanguage(haLanguage);
  const base = document.documentElement.dataset.base;
  setIconsUrl(`${base}card/mdi-all.json`);
  defineElements();
  window.__NETATMO_DEMO_LOGO__ = `${base}card/logo.png`;
  await import(/* @vite-ignore */ `${base}card/netatmo-weather-card.js`);
  await customElements.whenDefined(TAG);

  for (const mount of $$("[data-card]")) {
    const element = document.createElement(TAG);
    const role = mount.dataset.card;
    const fixed = mount.dataset.config ? JSON.parse(mount.dataset.config) : {};
    element.setConfig({ type: `custom:${TAG}`, ...fixed });
    element.hass = backend.hass();
    mount.replaceChildren(element);
    cards.push({ element, role });
  }
  await mountEditor(customElements.get(TAG));

  // What the station reports.
  document.addEventListener("input", (event) => {
    const input = event.target;
    if (!input.dataset || !input.dataset.weather) return;
    if (input.type === "radio" && !input.checked) return;
    const key = input.dataset.weather;
    weather[key] = input.type === "range" ? Number(input.value) : input.value;
    syncWeather();
    refresh();
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.tab) {
      $$("[data-tab]").forEach((item) => item.setAttribute("aria-selected", String(item === button)));
      $$("[data-panel]").forEach((panel) => (panel.hidden = panel.dataset.panel !== button.dataset.tab));
    } else if (button.id === "reset") {
      applyConfig({});
    } else if (button.id === "copy") {
      const done = () => {
        button.textContent = TEXT.copied;
        setTimeout(() => (button.textContent = TEXT.copy), 1600);
      };
      navigator.clipboard.writeText($("#yaml").textContent).then(done, () => {
        const range = document.createRange();
        range.selectNodeContents($("#yaml"));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
      });
    } else if (button.id === "toast-close") {
      hideToast();
    }
  });

  // The cards read light and dark from the page.
  document.addEventListener("themechange", () => {
    refresh();
    if (editor) editor.hass = backend.hass();
  });

  $("#language").addEventListener("change", (event) => {
    haLanguage = event.target.value;
    backend.setLanguage(haLanguage);
    refresh();
    mountEditor(customElements.get(TAG));
  });

  // The station keeps measuring: small movements every few seconds.
  let tick = 0;
  setInterval(() => {
    tick += 1;
    drift = Math.sin(tick / 2.3) * 1.5;
    refresh();
  }, 6000);

  syncWeather();
  applyConfig({});
  document.documentElement.classList.add("is-ready");
}

start();
