// A made-up Netatmo station: an indoor station with four modules. From the
// weather and the fault the page has picked it builds what the integration
// sends the card, and the entity states that go with it.

// What can be wrong with the station; the page's language files hold the words.
export const SCENARIOS = ["ok", "radio", "battery", "module", "station", "cloud"];

export const WEATHER_DEFAULTS = {
  units: "metric",
  scenario: "ok",
  outdoor: 2.3,
  indoor: 21.6,
  co2: 640,
  wind: 14,
  direction: 235,
  rain: 0,
};

const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, "+00:00");
const round = (value, digits) => Number(value.toFixed(digits));
const COMPASS_STEP = 5;

// Metric in, the unit system's own figures and units out.
function convert(units, kind, value) {
  const us = units === "us";
  switch (kind) {
    case "temperature":
      return us ? [round((value * 9) / 5 + 32, 1), "°F"] : [round(value, 1), "°C"];
    case "pressure":
      return us ? [round(value * 0.0295299830714, 2), "inHg"] : [round(value, 1), "hPa"];
    case "rain":
      return us ? [round(value / 25.4, 2), "in"] : [round(value, 1), "mm"];
    case "wind":
      return us ? [round(value * 0.621371, 0), "mph"] : [round(value, 0), "km/h"];
    default:
      return [value, ""];
  }
}

function trendOf(delta) {
  if (delta > 0.25) return "up";
  if (delta < -0.25) return "down";
  return "stable";
}

// What the scenario does to one device.
function faults(scenario, slug) {
  const fault = {};
  if (scenario === "radio") {
    if (slug === "outdoor") fault.signal = -84;
    if (slug === "rain") fault.signal = -93;
  }
  if (scenario === "battery") {
    if (slug === "wind") fault.battery = 17;
    if (slug === "rain") fault.battery = 8;
  }
  if (scenario === "module" && slug === "bedroom") fault.offlineFor = 3 * 3600;
  if (scenario === "station") fault.offlineFor = slug === "station" ? 47 * 60 : 50 * 60;
  return fault;
}

// `words`: the devices' names in the page's language, and the entities'
// names in Home Assistant's.
export function buildStation(weather, drift = 0, words = {}) {
  const deviceName = (slug, fallback) => (words.devices && words.devices[slug]) || fallback;
  const entityName = (key, fallback) => (words.entities && words.entities[key]) || fallback;
  const now = Date.now();
  const { units, scenario } = weather;
  const states = {};
  const cloudDown = scenario === "cloud";
  // The last answer of Netatmo: a moment ago, or 25 minutes when it is down.
  const answered = now - (cloudDown ? 25 * 60000 : 40000);

  function entity(slug, key, state, attributes, domain = "sensor") {
    const id = `${domain}.${slug}_${key}`;
    states[id] = {
      entity_id: id,
      state: String(state),
      attributes,
      last_changed: iso(answered),
      last_updated: iso(answered),
    };
    return id;
  }

  function device({ slug, id, type, name, signal, battery, voltage, firmware, setup, measures }) {
    const fault = faults(scenario, slug);
    const station = type === "NAMain";
    const seenAgo = (fault.offlineFor ?? (station ? 55 : 210 + slug.length * 9)) * 1000 + (cloudDown ? 25 * 60000 : 0);
    const reachable = fault.offlineFor === undefined;
    const lastSeen = iso(now - seenAgo);
    const strength = fault.signal ?? signal;
    const level = fault.battery ?? battery;
    const volts = fault.battery === undefined ? voltage : round(voltage - (battery - fault.battery) * 0.021, 3);
    const sensors = {};
    const measure = (key, value, kind, cls, friendly, extra = {}) => {
      const [figure, unit] = kind ? convert(units, kind, value) : [value, extra.unit || ""];
      const attributes = { device_class: cls, friendly_name: entityName(key, friendly) };
      if (unit) attributes.unit_of_measurement = unit;
      if (extra.state_class !== null) attributes.state_class = extra.state_class || "measurement";
      if (extra.options) attributes.options = extra.options;
      sensors[key] = entity(slug, key, figure, attributes);
    };
    measures(measure);
    if (!station) {
      measure("battery_percent", level, null, "battery", "Battery", { unit: "%" });
      measure("battery_voltage", volts, null, "voltage", "Battery voltage", { unit: "V" });
    }
    measure(station ? "wifi_status" : "rf_status", strength, null, "signal_strength", station ? "Wi-Fi strength" : "RF strength", { unit: "dBm" });
    for (const [key, friendly, value] of [
      ["last_measurement", "Last measurement", lastSeen],
      ["last_seen", "Last seen", lastSeen],
      ["last_setup", "Set up", setup],
    ]) {
      sensors[key] = entity(slug, key, value, { device_class: "timestamp", friendly_name: entityName(key, friendly) });
    }
    sensors.reachable = entity(slug, "reachable", reachable ? "on" : "off", { device_class: "connectivity", friendly_name: entityName("reachable", "Connectivity") }, "binary_sensor");
    return {
      id,
      type,
      name: deviceName(slug, name),
      reachable,
      signal: strength,
      battery: station ? null : level,
      battery_voltage: station ? null : volts,
      last_seen: lastSeen,
      last_measurement: lastSeen,
      last_setup: setup,
      firmware,
      sensors,
    };
  }

  const midnight = new Date(now);
  midnight.setHours(0, 0, 0, 0);
  const at = (hours) => iso(Math.min(now - 600000, midnight.getTime() + hours * 3600000));
  const trends = { options: ["up", "stable", "down"], state_class: null };

  function thermo(measure, value, spread, delta) {
    measure("temperature", value + drift * 0.1, "temperature", "temperature", "Temperature");
    measure("temp_trend", trendOf(delta), null, "enum", "Temperature trend", trends);
    measure("min_temp", value - spread, "temperature", "temperature", "Lowest temperature today", { state_class: null });
    measure("max_temp", value + spread * 0.8, "temperature", "temperature", "Highest temperature today", { state_class: null });
    measure("date_min_temp", at(5.5), null, "timestamp", "Time of lowest temperature", { state_class: null });
    measure("date_max_temp", at(14.25), null, "timestamp", "Time of highest temperature", { state_class: null });
  }

  const gust = weather.wind * 1.7 + 3;
  const rainToday = weather.rain > 0 ? weather.rain * 2.6 + 1.2 : 0;

  const station = device({
    slug: "living_room", id: "70:ee:50:00:00:01", type: "NAMain", name: "Living room",
    signal: -53, firmware: "300", setup: "2021-03-02T17:32:44+00:00",
    measures: (measure) => {
      thermo(measure, weather.indoor, 0.9, 0.1);
      measure("co2", Math.round(weather.co2 + drift * 6), null, "carbon_dioxide", "Carbon dioxide", { unit: "ppm" });
      measure("pressure", 1018.4 - weather.rain * 1.3, "pressure", "atmospheric_pressure", "Atmospheric pressure");
      measure("absolute_pressure", 956.7 - weather.rain * 1.3, "pressure", "atmospheric_pressure", "Absolute pressure");
      measure("pressure_trend", weather.rain > 2 ? "down" : weather.rain > 0 ? "stable" : "up", null, "enum", "Pressure trend", trends);
      measure("noise", 36 + Math.round(Math.abs(drift)), null, "sound_pressure", "Noise", { unit: "dB" });
      measure("humidity", 44, null, "humidity", "Humidity", { unit: "%" });
    },
  });

  const modules = [
    device({
      slug: "outdoor", id: "02:00:00:00:00:01", type: "NAModule1", name: "Outdoor",
      signal: -69, battery: 81, voltage: 5.742, firmware: "53", setup: "2021-03-02T17:32:45+00:00",
      measures: (measure) => {
        thermo(measure, weather.outdoor, 3.1, weather.rain > 0 ? -0.4 : 0.3);
        measure("humidity", Math.min(99, 62 + weather.rain * 6), null, "humidity", "Humidity", { unit: "%" });
      },
    }),
    device({
      slug: "rain", id: "05:00:00:00:00:01", type: "NAModule3", name: "Rain gauge",
      signal: -73, battery: 58, voltage: 5.214, firmware: "14", setup: "2024-08-25T16:58:30+00:00",
      measures: (measure) => {
        measure("rain", weather.rain * 0.1, "rain", "precipitation", "Current precipitation");
        measure("sum_rain_1", weather.rain, "rain", "precipitation", "Precipitation last hour");
        measure("sum_rain_24", rainToday, "rain", "precipitation", "Precipitation today", { state_class: "total_increasing" });
      },
    }),
    device({
      slug: "bedroom", id: "03:00:00:00:00:01", type: "NAModule4", name: "Bedroom",
      signal: -63, battery: 92, voltage: 5.89, firmware: "53", setup: "2021-03-02T09:46:40+00:00",
      measures: (measure) => {
        thermo(measure, weather.indoor - 3.4, 1.1, -0.3);
        measure("co2", Math.round(weather.co2 * 0.82), null, "carbon_dioxide", "Carbon dioxide", { unit: "ppm" });
        measure("humidity", 49, null, "humidity", "Humidity", { unit: "%" });
      },
    }),
    device({
      slug: "wind", id: "06:00:00:00:00:01", type: "NAModule2", name: "Wind gauge",
      signal: -71, battery: 67, voltage: 5.4, firmware: "27", setup: "2021-03-02T09:46:40+00:00",
      measures: (measure) => {
        const angle = Math.round(weather.direction / COMPASS_STEP) * COMPASS_STEP;
        const angles = { unit: "°", state_class: "measurement_angle" };
        measure("windangle_value", angle % 360, null, "wind_direction", "Wind direction", angles);
        measure("windstrength", Math.max(0, weather.wind + drift * 0.4), "wind", "wind_speed", "Wind speed");
        measure("gustangle_value", (angle + 345) % 360, null, "wind_direction", "Gust direction", angles);
        measure("guststrength", gust, "wind", "wind_speed", "Gust strength");
        measure("max_wind_strength", gust * 1.35, "wind", "wind_speed", "Strongest wind today", { state_class: null });
        measure("max_wind_angle", (angle + 15) % 360, null, "wind_direction", "Angle of strongest wind", { unit: "°", state_class: null });
        measure("date_max_wind", at(11), null, "timestamp", "Time of strongest wind", { state_class: null });
      },
    }),
  ];

  return {
    states,
    payload: {
      entry_id: "demo",
      name: station.name,
      ok: !cloudDown,
      updated: iso(answered),
      failures: cloudDown ? 6 : 0,
      error: cloudDown ? "Netatmo does not answer" : null,
      url: "https://my.netatmo.com/",
      station,
      modules,
    },
  };
}
