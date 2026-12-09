"""Constants for the Netatmo Weather Station integration."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "netatmo_weather"
# The integration built into Home Assistant, whose entities can be taken over.
CORE_DOMAIN: Final = "netatmo"
MANUFACTURER: Final = "Netatmo"

API_BASE: Final = "https://api.netatmo.com"
OAUTH2_AUTHORIZE: Final = f"{API_BASE}/oauth2/authorize"
OAUTH2_TOKEN: Final = f"{API_BASE}/oauth2/token"
API_SCOPES: Final = ["read_station"]
API_TIMEOUT: Final = 20

URL_WEATHER: Final = "https://my.netatmo.com/app/weather"
URL_PUBLIC_WEATHER: Final = "https://weathermap.netatmo.com/"

CONF_WEBHOOK_ID: Final = "webhook_id"
CONF_CLOUDHOOK_URL: Final = "cloudhook_url"
CONF_TAKE_OVER: Final = "take_over"
CONF_TAKE_OVER_MODULES: Final = "take_over_modules"
CONF_TAKE_OVER_AREAS: Final = "take_over_areas"
CONF_DEVICE_NAMES: Final = "device_names"
CONF_NAME: Final = "name"
CONF_EXISTING: Final = "existing"
EXISTING_TAKE_OVER: Final = "take_over"
EXISTING_NEW: Final = "new"
CONF_WEATHER_AREAS: Final = "weather_areas"
CONF_AREA_NAME: Final = "area_name"
CONF_LAT_NE: Final = "lat_ne"
CONF_LON_NE: Final = "lon_ne"
CONF_LAT_SW: Final = "lat_sw"
CONF_LON_SW: Final = "lon_sw"
CONF_MODE: Final = "mode"
CONF_SHOW_ON_MAP: Final = "show_on_map"
CONF_UUID: Final = "uuid"
CONF_EXCLUDED: Final = "excluded"
CONF_AREA: Final = "area"
CONF_LOCATION: Final = "location"
CONF_INTERVAL: Final = "interval"
CONF_INTERVAL_STATION: Final = "interval_station"
CONF_INTERVAL_MODULES: Final = "interval_modules"
CONF_WEBHOOK: Final = "webhook"
CONF_HOME_IDS: Final = "home_ids"
CONF_WEBHOOK_REGISTERED: Final = "webhook_registered"

MODES: Final = ["avg", "max", "min"]
DEFAULT_AREA_RADIUS: Final = 3000

# The requests of one user are limited per hour. The integration plans with
# this limit, but it does not stop at it: what Netatmo answers decides.
API_LIMIT_PER_HOUR: Final = 100
# - the plan leaves this many free,
API_RESERVE: Final = 5
# - the history only loads while fewer than this many went out,
HISTORY_CEILING: Final = 85
# - the public weather areas together may use what the station's two cycles
#   leave of the plan, but never fewer than this many,
AREA_BUDGET_FLOOR: Final = 10
# - and this many fewer while the history is loaded for the first time, which
#   happens once after setup and needs room of its own.
AREA_BUDGET_LOADING_ROOM: Final = 40
# Netatmo's error code for "the user's requests are used up".
ERROR_USAGE_REACHED: Final = 26

# Minutes between two requests for every public weather area. The default is
# the shortest one; with several areas it rises to what the plan allows.
DEFAULT_INTERVAL: Final = 2
MIN_INTERVAL: Final = 2
MAX_INTERVAL: Final = 60

# Minutes between two requests for the station's own live values. They come
# from the station itself (/homestatus) and are seconds old; 0 switches these
# requests off.
DEFAULT_INTERVAL_STATION: Final = 2
MAX_INTERVAL_STATION: Final = 60
# Minutes between two requests for the modules and everything else
# (/getstationsdata). The station hands the modules' measurements on every ten
# minutes, so a shorter cycle brings nothing new.
DEFAULT_INTERVAL_MODULES: Final = 10
MIN_INTERVAL_MODULES: Final = 10
MAX_INTERVAL_MODULES: Final = 60

# The station says when it last sent its measurements to Netatmo. It is asked
# this long after the next ones are due, so that they arrive fresh.
STATION_MARGIN: Final = timedelta(seconds=30)
# When the measurements are not there yet, it is asked again after these
# pauses, the last one for as long as nothing new comes.
STATION_LATE_STEPS: Final = (
    timedelta(minutes=1),
    timedelta(minutes=2),
    timedelta(minutes=5),
    timedelta(minutes=10),
)
# After a failed request the next ones come sooner, then fall back to normal.
RETRY_INTERVALS: Final = (
    timedelta(minutes=2),
    timedelta(minutes=5),
    timedelta(minutes=10),
)
# "Usage limit reached" (HTTP 429) is counted per hour: asking again after two
# minutes only uses up more of it.
RATE_LIMIT_PAUSE: Final = timedelta(minutes=30)
# Netatmo only calls back on these ports.
WEBHOOK_PORTS: Final = (80, 88, 443, 9443)
# A registration that failed for a passing reason is tried again after this
# long, then twice as long each time, up to the longest pause.
WEBHOOK_RETRY_FIRST: Final = timedelta(minutes=10)
WEBHOOK_RETRY_LONGEST: Final = timedelta(hours=1)
# Values older than this are no longer shown: the entities turn unavailable.
STALE_AFTER: Final = timedelta(minutes=90)

MODEL_NAMES: Final = {
    "NAMain": "Smart Home Weather station",
    "NAModule1": "Smart Outdoor Module",
    "NAModule2": "Smart Anemometer",
    "NAModule3": "Smart Rain Gauge",
    "NAModule4": "Smart Indoor Module",
}

# What a module is called when it has no name in the Netatmo app.
DEFAULT_NAMES: Final = {
    "NAMain": "Weather station",
    "NAModule1": "Outdoor module",
    "NAModule2": "Wind gauge",
    "NAModule3": "Rain gauge",
    "NAModule4": "Indoor module",
}

EVENT_LOG_SIZE: Final = 10

# Sent when an entry has finished loading, for the dashboard cards that are
# already open: their subscription moves over to the new coordinator.
SIGNAL_ENTRY_LOADED: Final = f"{DOMAIN}_entry_loaded"

# History: Netatmo keeps every hour since the station was set up. One request
# returns at most this many hours.
HISTORY_CHUNK_HOURS: Final = 1024
# The pace of the history is set by HISTORY_CEILING; this only keeps the
# requests from coming in one burst.
HISTORY_REQUEST_SPACING: Final = timedelta(seconds=30)
# How long the history waits before it looks at the request count again.
HISTORY_BUDGET_WAIT: Final = timedelta(seconds=60)
HISTORY_RETRY_AFTER: Final = timedelta(minutes=10)
# The newest hours are left to Home Assistant's own statistics.
HISTORY_SKIP_RECENT: Final = timedelta(hours=3)
