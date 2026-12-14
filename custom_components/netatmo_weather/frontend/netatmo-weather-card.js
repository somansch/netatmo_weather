/**
 * Netatmo Weather Station dashboard card.
 *
 * The station and its modules as one card: whether Netatmo delivers, how
 * the station is on the Wi-Fi, how each module reaches the station and how
 * its batteries are doing - and what each of them measures right now.
 *
 * The entities carry single figures; the card reads the frame around them
 * from the integration's websocket commands - see websocket.py - and every
 * figure it shows from the entities themselves.
 */
(() => {
  const CARD_TAG = "netatmo-weather-card";
  const EDITOR_TAG = `${CARD_TAG}-editor`;
  const DOMAIN = "netatmo_weather";

  // Netatmo's own colour: the orange of its logo.
  const BRAND = "#ff9012";
  // Netatmo's logo, served by the integration next to the card.
  const LOGO_URL = `/${DOMAIN}_static/logo.png`;
  const ICON_SOURCES = ["logo", "mdi", "image"];
  // The battery's course over this many days unless the card says otherwise.
  // Read again after half an hour.
  const BATTERY_HISTORY_DAYS = 90;
  const HISTORY_REFRESH_MS = 30 * 60 * 1000;
  // Over a longer span, one figure a day instead of one an hour.
  const HOURLY_UP_TO_DAYS = 45;

  // The kinds of device the card draws, by Netatmo's type.
  const KINDS = { NAMain: "station", NAModule1: "outdoor", NAModule4: "indoor", NAModule3: "rain", NAModule2: "wind" };
  const MODULE_KINDS = ["outdoor", "indoor", "rain", "wind"];

  // The thresholds the card grades by unless its settings say otherwise:
  // a signal weaker than the first figure counts as weak, weaker than the
  // second as critical; a battery below the first as low, below the second
  // as critical.
  const LIMITS = {
    wifi: { weak: -71, critical: -86 },
    radio: { weak: -80, critical: -90 },
    battery: { weak: 20, critical: 10 },
  };

  // The thresholds as the card's settings hold them. A critical one never
  // lies above its weak one.
  function limitsOf(config) {
    const num = (value, fallback) =>
      value === "" || value === null || value === undefined || !Number.isFinite(Number(value)) ? fallback : Number(value);
    const pair = (weakKey, criticalKey, base) => {
      const weak = num(config[weakKey], base.weak);
      return { weak, critical: Math.min(weak, num(config[criticalKey], base.critical)) };
    };
    const base = LIMITS;
    return {
      wifi: pair("wifi_weak", "wifi_critical", base["wifi"]),
      radio: pair("radio_weak", "radio_critical", base["radio"]),
      battery: pair("battery_low", "battery_critical", base["battery"]),
    };
  }

  // ---------------------------------------------------------------- strings
  //
  // Kept here rather than pulled from the integration's own translations: a
  // card renders in the reader's language. A language block is taken whole,
  // so every block holds every key.
  const STRINGS = {
    en: {
      title: "Netatmo",
      loading: "Loading…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 day" : `${n} days`),
      ago: (span) => `${span} ago`,
      now: "now",
      edPanelSettings: "Settings",
      edPanelSettingsDesc: "General and content",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "General, colors and fonts, symbols",
      edGroupGeneral: "General",
      edGroupContent: "Content",
      edGroupFonts: "Colors and fonts",
      edGroupSymbols: "Symbols",
      edLayout: "Format",
      layoutRoute: "Route",
      layoutDevice: "Device",
      layoutMinimal: "Minimal",
      edTitle: "Card title",
      edHideTitle: "Hide",
      edHideTitleHelp: "Hide the title, even when one is set above. Everything else on the title line stays.",
      edShowSubline: "Show the subtitle",
      edShowPill: "Show the status",
      edShowPillHelp: "The pill with the overall state: All OK, or what is wrong.",
      edTapAction: "Tap behavior",
      edBlockShow: "Blocks",
      edBlockShowHelp: "What the card is made of, top to bottom.",
      edBlockRoute: "Route",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Radio link",
      edBlockDevices: "Devices",
      edShowCaptions: "Show the extra figures",
      edShowStatus: "Status tiles",
      edShowBattery: "Battery",
      edShowDetails: "Details",
      edElCardBg: "Card background",
      edElCardBgHelp: "A color and an image of your own behind the whole card.",
      edCardBgEnable: "Show the background",
      edCardBgEnableHelp: "Draws the color and the image set below. Off leaves the card the background the theme gives it.",
      edCardBgColor: "Color",
      edCardBgColorHelp: "Background color for the card.",
      edCardBgImage: "Image",
      edCardBgImageHelp: "Upload one, or paste a URL or a local path. JPEG, PNG, GIF and WebP. Keep it small: the card waits for it on every load.",
      edCardBgImagePlaceholder: "e.g. /local/my-image.jpg",
      edCardBgUpload: "Upload image",
      edCardBgClear: "Remove image",
      edCardBgSize: "Image behavior",
      edCardBgSizeHelp: "How the image meets the edges of the card.",
      edCardBgOpacity: "Opacity",
      edCardBgOpacityHelp: "How much of the color and the image comes through, in percent.",
      bgSizeCover: "Fill (cover)",
      bgSizeContain: "Fit (contain)",
      bgSizeAuto: "Actual size",
      bgSizeRepeat: "Repeat (tile)",
      edElStatus: "Status colors",
      edColorOk: "All fine",
      edColorWarn: "Warning",
      edColorBad: "Problem",
      edColorUnknown: "Unknown",
      edElTitle: "Card title",
      edElTitleHelp: "The card's title.",
      edIcon: "Symbol",
      edElSubline: "Subtitle",
      edElPill: "Status pill",
      edElPillHelp: "The pill at the right of the title line: All OK, or the problem.",
      edPillTexts: "Status texts",
      edElTile: "Tile labels",
      edElTileValue: "Tile states",
      edElBatteryLabel: "Battery label",
      edElBatteryVolt: "Battery voltage",
      edElBatteryValue: "Battery figure",
      edElDetails: "Detail values",
      edElDetailsHead: "Detail headings",
      edElBatteryAxisY: "Graph y-axis",
      edElBatteryAxisX: "Graph x-axis",
      edElGraph: "Battery graph",
      edElDetailsLabel: "Detail labels",
      edElCaption: "Extra figures",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Radio link",
      edElBatterySym: "Battery",
      edElLine: "Connection line",
      edLineWidth: "Thickness",
      edLineWidthHelp: "The line's thickness in pixels.",
      edLineOpacity: "Opacity",
      edLineOpacityHelp: "How strongly the line shows, in percent: a lower value lets it recede behind the symbols.",
      edDrawingSize: "Drawing size",
      edDrawingSizeHelp: "The drawing's height, e.g. 140px; its width follows. Empty keeps the size each format draws it in.",
      edStateConnected: "Connected",
      edStateNotConnected: "Not connected",
      edStateNoConnection: "No connection",
      edStateUnknown: "Unknown",
      edLevelGood: "Good",
      edLevelWeak: "Weak",
      edLevelFine: "Fine",
      edLevelLow: "Low",
      edLevelCritical: "Critical",
      edSymbolColor: "Symbol color",
      edSymbolColorHelp: "Overrides this state's default from the status colors under Layout → General.",
      edSymbolSize: "Symbol size",
      edSymbolSizeHelp: "E.g. 24px. Empty keeps the size each format draws it in.",
      edStateTextColorHelp: "Text color in every state. Empty: the theme's while all is fine, the status colors under Layout → General for a warning or a problem. A color of its own replaces them, so the text no longer shows the state.",
      edColor: "Color",
      edColorHelp: "Text color. Empty keeps the theme's.",
      edPillColorHelp: "One fixed text color for the pill in every state - all fine, warning and problem alike. It overrides the status colors under Layout → General for the pill, so its text no longer shows the state; the background still does. Empty keeps the status colors.",
      edColorPlaceholder: "e.g. #ff5722 or var(--my-red)",
      edFont: "Font",
      edFontHelp: "Font size, and whether it is bold, italic, in capitals or underlined.",
      edFontPlaceholder: "e.g. 1.2em or 20px",
      edBold: "Bold",
      edItalic: "Italic",
      edUppercase: "Caps",
      edUnderline: "Underline",
      edLetterSpacing: "Letter spacing",
      edLetterSpacingHelp: "Space between the letters. Empty leaves the font's own spacing.",
      edLetterSpacingPlaceholder: "e.g. 0.05em or 1px",
      presetDefault: "Default",
      presetPrimary: "Primary",
      presetAccent: "Accent",
      presetRed: "Red",
      presetPink: "Pink",
      presetPurple: "Purple",
      presetDeepPurple: "Deep purple",
      presetIndigo: "Indigo",
      presetBlue: "Blue",
      presetLightBlue: "Light blue",
      presetCyan: "Cyan",
      presetTeal: "Teal",
      presetGreen: "Green",
      presetLightGreen: "Light green",
      presetLime: "Lime",
      presetYellow: "Yellow",
      presetAmber: "Amber",
      presetOrange: "Orange",
      presetDeepOrange: "Deep orange",
      presetBrown: "Brown",
      presetGrey: "Grey",
      presetBlueGrey: "Blue grey",
      presetCustom: "Custom",
      noEntry: "No Netatmo Weather Station entry is set up.",
      entryGone: "The station this card shows is not there any more. Pick one in the card's settings.",
      failed: (e) => `The station could not be read: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "All OK",
      cloudOff: (span) => `No data from Netatmo for ${span}`,
      cloudOffShort: "No data from Netatmo",
      stationOffline: (span) => `Station not reachable for ${span}`,
      stationOfflineShort: "Station not reachable",
      moduleOffline: (name, span) => `${name} not reachable for ${span}`,
      moduleOfflineShort: (name) => `${name} not reachable`,
      batteryLow: (name, pct) => `${name}: battery low, ${pct}`,
      batteryCritical: (name, pct) => `${name}: battery critical, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi critical: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi weak: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: radio signal critical, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: radio signal weak, ${dbm}`,
      pillNames: {
        ok: "All OK",
        cloud_offline: "No data from Netatmo",
        station_offline: "Station not reachable",
        module_offline: "Module not reachable",
        battery_critical: "Battery critical",
        battery_low: "Battery low",
        wifi_critical: "Wi-Fi critical",
        wifi_weak: "Wi-Fi weak",
        radio_critical: "Radio signal critical",
        radio_weak: "Radio signal weak",
      },
      devNormal: "Connected",
      devOffline: "Not reachable",
      devUnknown: "Unknown",
      seenAgo: (span) => `Seen ${span} ago`,
      silentFor: (span) => `Not reachable for ${span}`,
      measuredAgo: (span) => `Measured ${span} ago`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Station",
      kindNames: { station: "Station", outdoor: "Outdoor module", indoor: "Indoor module", rain: "Rain gauge", wind: "Wind gauge" },
      wifi: "Wi-Fi",
      radio: "Radio link",
      battery: "Battery",
      today: "Today",
      lastHour: (v) => `last hour ${v}`,
      gusts: (v) => `gusts ${v}`,
      cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
      detWifi: "Wi-Fi signal",
      detRadio: "Radio signal",
      detBattery: "Battery",
      detFirmware: "Firmware",
      detLastSeen: "Last seen",
      detLastMeasured: "Last measurement",
      detSetup: "Set up",
      detAnswer: "Last answer",
      // ---- editor
      edStation: "Station",
      edStationHelp: "Which station the card shows. Empty takes the first one.",
      edStationFirst: "First station",
      edLayoutHelp: "Route: the way the data takes, from the internet over the station to each module. Device: the station and its modules side by side. Minimal: one line with the route's states as colored symbols.",
      edTitleHelp: "Empty shows Netatmo.",
      edShowIcon: "Show the Netatmo symbol",
      edShowIconHelp: "The symbol at the start of the title line: Netatmo's logo unless another is set under Layout.",
      edShowSublineHelp: "When the station last measured, under the title.",
      edTapActionHelp: "What a tap on the card does. Default: every part opens its own entity. Any other action makes the whole card one tap area; the Netatmo symbol keeps its own.",
      edOpenUi: "Netatmo symbol opens Netatmo",
      edOpenUiHelp: "A tap on the symbol opens Netatmo's web app in a new tab.",
      edBlockRouteHelp: "The parts of the route, each with its own switch. A connection whose symbol is off is still drawn as a line.",
      edShowInternetHelp: "The internet symbol at the start: green while Netatmo delivers the station's data.",
      edShowWifiHelp: "The station's Wi-Fi: signal bars between internet and station.",
      edShowRadioHelp: "The radio link between the station and each module: signal bars.",
      edBlockDevicesHelp: "The station and each module, each with its own switch.",
      edShowDeviceHelp: "Shows this module in the card, with everything the card says about it. The arrows change the order.",
      edShowStationHelp: "Shows the station in the card: its drawing, its measurement tile and its details.",
      edElCloud: "Netatmo status tile",
      edElCloudHelp: "The symbol before Netatmo in the status tiles.",
      edCloudIconHelp: "Any MDI symbol in its place.",
      edMoveUp: "Move up",
      edMoveDown: "Move down",
      edShowCaptionsHelp: "The words and figures beside the symbols: Internet, the signal in dBm, the battery's percentage, when a device was last seen.",
      edShowTexts: "Names and states",
      edShowTextsHelp: "Beside each drawing the device's name and when it was last seen.",
      edShowValues: "Measurements",
      edShowValuesHelp: "One tile per device with what it measures now. Every figure opens its entity.",
      edShowStatusHelp: "Netatmo, the station and each module side by side, each with its connection state and a line of detail.",
      edShowBatteryHelp: "Each module's battery percentage, its voltage and its history over the days set below.",
      edBatteryDays: "Battery history",
      edBatteryDaysHelp: "How many days back the battery graph reaches.",
      edDays: "days",
      edShowDetailsHelp: "A footer with one group per device: signal, battery, firmware, last seen and last measurement.",
      edElStatusHelp: "The four colors every state is drawn in: the symbols and lines of the route, the pill, the tiles and the battery.",
      edColorOkHelp: "Connected, signal and battery fine. Empty takes the theme's green.",
      edColorWarnHelp: "A low battery and a weak Wi-Fi or radio signal, by the thresholds under Content. Empty takes the theme's amber.",
      edColorBadHelp: "No data from Netatmo, the station or a module not reachable, and a critical battery or signal. Empty takes the theme's red.",
      edColorUnknownHelp: "What cannot be known while Netatmo does not deliver or the station is not reachable. Empty takes the theme's grey.",
      edColorBrand: "Netatmo color",
      edColorBrandHelp: "The MDI symbol's color. Empty keeps Netatmo's orange.",
      edIconHelp: "Any MDI symbol in its place.",
      edElSublineHelp: "When the station last measured.",
      edPillTextsHelp: "The status pill's text for each state - in Minimal the line's tooltip. {name} stands for the module, {value} for the figure, {time} for how long.",
      edPillTextHelp: "Empty keeps the text shown in the field.",
      edElDevName: "Device names",
      edElDevNameHelp: "The name beside each drawing.",
      edElDevState: "Device states",
      edElDevStateHelp: "Under the name, when the device was last seen.",
      edElValueLabel: "Measurement labels",
      edElValueLabelHelp: "The device's name at the top of each measurement tile.",
      edElValueMain: "Main measurements",
      edElValueMainHelp: "The large figure of each measurement tile.",
      edElValueSub: "Further measurements",
      edElValueSubHelp: "The line of smaller figures under it.",
      edElTileHelp: "The small heading of each status tile and the line of detail under its state.",
      edElTileValueHelp: "The state in each tile, as Home Assistant writes it: Connected or Disconnected.",
      edElBatteryLabelHelp: "The word Battery and the module's name above the graph.",
      edElBatteryVoltHelp: "The voltage beside the percentage.",
      edElBatteryValueHelp: "The percentage, large.",
      edElDetailsHelp: "The figures on the right of the details.",
      edElDetailsHeadHelp: "The device names above the details.",
      edElBatteryAxisYHelp: "The percentages to the left of the battery graph.",
      edElBatteryAxisXHelp: "The start date and now beneath the battery graph.",
      edElGraphHelp: "The line of the battery graph: its thickness and its color in each range.",
      edElDetailsLabelHelp: "The names on the left of the details.",
      edElSymbol: "Netatmo symbol",
      edElSymbolHelp: "The symbol at the start of the title line: Netatmo's logo, an MDI symbol or your own image, and its size.",
      edElCaptionHelp: "The words and figures beside the symbols: Internet, the signals in dBm, the battery's percentage.",
      edElInternetHelp: "The symbol at the start of the route in each state, each with its own color and size.",
      edElWifiSymHelp: "The symbol of the station's Wi-Fi in each range of its signal, each with its own color and size.",
      edElRadioSymHelp: "The symbol of a module's radio link in each range of its signal, each with its own color and size.",
      edElBatterySymHelp: "The battery symbol of a module in each range, each with its own color and size.",
      edElLineHelp: "The line between the route's parts: its thickness, its opacity and its color in each state of the link.",
      edElDevSymHelp: "The drawing's size in Route and Device, and the symbol for each state: in the minimal line and before the name in a tile.",
      edStateHelp: {
        internet_ok: "The symbol while Netatmo delivers the station's data.",
        internet_bad: "The symbol while Netatmo does not deliver.",
        internet_unknown: "The symbol while nothing is known yet.",
        wifi_off: "The symbol while the station is not reachable.",
        wifi_unknown: "The symbol while Netatmo does not deliver, so the signal is not known.",
        radio_off: "The symbol while the module is not reachable.",
        radio_unknown: "The symbol while the station is not reachable, so the module's signal is not known.",
        battery_unknown: "The symbol while no battery level is known.",
        device: "The symbol while the device is in this state: in the minimal line and in its tiles.",
      },
      edBlockLimits: "Thresholds",
      edBlockLimitsHelp: "From where a signal counts as weak or critical and a battery as low or critical. They decide the colors, the symbols and the status.",
      edWifiWeak: "Wi-Fi weak below",
      edWifiWeakHelp: "A Wi-Fi signal of the station below this counts as weak.",
      edWifiCritical: "Wi-Fi critical below",
      edWifiCriticalHelp: "A Wi-Fi signal of the station below this counts as critical.",
      edRadioWeak: "Radio signal weak below",
      edRadioWeakHelp: "A module's radio signal below this counts as weak.",
      edRadioCritical: "Radio signal critical below",
      edRadioCriticalHelp: "A module's radio signal below this counts as critical.",
      edBatteryLow: "Battery low below",
      edBatteryLowHelp: "A battery below this counts as low.",
      edBatteryCritical: "Battery critical below",
      edBatteryCriticalHelp: "A battery below this counts as critical.",
      edIconSource: "Symbol",
      edIconSourceHelp: "Netatmo's logo, an MDI symbol or an image of your own.",
      iconSourceLogo: "Netatmo logo",
      iconSourceMdi: "MDI symbol",
      iconSourceImage: "Own image",
      edIconImage: "Image",
      edIconImageHelp: "The address of an image, or upload one with the button.",
      edIconStepHelp: "The symbol for this range. The ranges follow the thresholds under Content.",
    },
    de: {
      title: "Netatmo",
      loading: "Lädt…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 Tag" : `${n} Tagen`),
      ago: (span) => `vor ${span}`,
      now: "jetzt",
      edPanelSettings: "Einstellungen",
      edPanelSettingsDesc: "Allgemein und Inhalt",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "Allgemein, Farben und Schriften, Symbole",
      edGroupGeneral: "Allgemein",
      edGroupContent: "Inhalt",
      edGroupFonts: "Farben und Schriften",
      edGroupSymbols: "Symbole",
      edLayout: "Format",
      layoutRoute: "Strecke",
      layoutDevice: "Gerät",
      layoutMinimal: "Minimal",
      edTitle: "Kartentitel",
      edHideTitle: "Ausblenden",
      edHideTitleHelp: "Den Titel ausblenden, auch wenn oben einer gesetzt ist. Alles andere in der Titelzeile bleibt.",
      edShowSubline: "Untertitel anzeigen",
      edShowPill: "Status anzeigen",
      edShowPillHelp: "Die Pille mit dem Gesamtzustand: Alles OK, oder was nicht stimmt.",
      edTapAction: "Verhalten bei Antippen",
      edBlockShow: "Blöcke",
      edBlockShowHelp: "Woraus die Karte besteht, von oben nach unten.",
      edBlockRoute: "Strecke",
      edShowInternet: "Internet",
      edShowWifi: "WLAN",
      edShowRadio: "Funk",
      edBlockDevices: "Geräte",
      edShowCaptions: "Zusatzinfos anzeigen",
      edShowStatus: "Statuskacheln",
      edShowBattery: "Batterie",
      edShowDetails: "Details",
      edElCardBg: "Kartenhintergrund",
      edElCardBgHelp: "Eine eigene Farbe und ein eigenes Bild hinter der ganzen Karte.",
      edCardBgEnable: "Hintergrund anzeigen",
      edCardBgEnableHelp: "Zeichnet Farbe und Bild, die unten eingestellt sind. Aus behält die Karte den Hintergrund, den ihr das Theme gibt.",
      edCardBgColor: "Farbe",
      edCardBgColorHelp: "Hintergrundfarbe der Karte.",
      edCardBgImage: "Bild",
      edCardBgImageHelp: "Eines hochladen oder eine URL bzw. einen lokalen Pfad einfügen. JPEG, PNG, GIF und WebP. Klein halten: Die Karte wartet bei jedem Laden darauf.",
      edCardBgImagePlaceholder: "z. B. /local/mein-bild.jpg",
      edCardBgUpload: "Bild hochladen",
      edCardBgClear: "Bild entfernen",
      edCardBgSize: "Bildverhalten",
      edCardBgSizeHelp: "Wie das Bild an die Ränder der Karte stößt.",
      edCardBgOpacity: "Deckkraft",
      edCardBgOpacityHelp: "Wie viel von Farbe und Bild durchkommt, in Prozent.",
      bgSizeCover: "Ausfüllen",
      bgSizeContain: "Einpassen",
      bgSizeAuto: "Originalgröße",
      bgSizeRepeat: "Kacheln",
      edElStatus: "Statusfarben",
      edColorOk: "Alles in Ordnung",
      edColorWarn: "Warnung",
      edColorBad: "Problem",
      edColorUnknown: "Unbekannt",
      edElTitle: "Kartentitel",
      edElTitleHelp: "Der Titel der Karte.",
      edIcon: "Symbol",
      edElSubline: "Untertitel",
      edElPill: "Status-Pille",
      edElPillHelp: "Die Pille rechts in der Titelzeile: Alles OK, oder das Problem.",
      edPillTexts: "Statustexte",
      edElTile: "Kachel-Beschriftungen",
      edElTileValue: "Kachel-Zustände",
      edElBatteryLabel: "Batterie-Beschriftung",
      edElBatteryVolt: "Batteriespannung",
      edElBatteryValue: "Batterie-Zahl",
      edElDetails: "Detail-Werte",
      edElDetailsHead: "Detail-Überschriften",
      edElBatteryAxisY: "Graph Y-Achse",
      edElBatteryAxisX: "Graph X-Achse",
      edElGraph: "Batteriegraph",
      edElDetailsLabel: "Detail-Beschriftungen",
      edElCaption: "Zusatzinfos",
      edElInternet: "Internet",
      edElWifiSym: "WLAN",
      edElRadioSym: "Funkverbindung",
      edElBatterySym: "Batterie",
      edElLine: "Verbindungslinie",
      edLineWidth: "Stärke",
      edLineWidthHelp: "Die Stärke der Linie in Pixeln.",
      edLineOpacity: "Deckkraft",
      edLineOpacityHelp: "Wie kräftig die Linie erscheint, in Prozent: Weniger lässt sie hinter die Symbole zurücktreten.",
      edDrawingSize: "Größe der Zeichnung",
      edDrawingSizeHelp: "Die Höhe der Zeichnung, z. B. 140px; die Breite folgt. Leer behält die Größe, in der jedes Format sie zeichnet.",
      edStateConnected: "Verbunden",
      edStateNotConnected: "Nicht verbunden",
      edStateNoConnection: "Keine Verbindung",
      edStateUnknown: "Unbekannt",
      edLevelGood: "Gut",
      edLevelWeak: "Schwach",
      edLevelFine: "In Ordnung",
      edLevelLow: "Schwach",
      edLevelCritical: "Kritisch",
      edSymbolColor: "Symbolfarbe",
      edSymbolColorHelp: "Überschreibt die Vorgabe dieses Zustands aus den Statusfarben unter Layout → Allgemein.",
      edSymbolSize: "Symbolgröße",
      edSymbolSizeHelp: "Z. B. 24px. Leer behält die Größe, in der jedes Format es zeichnet.",
      edStateTextColorHelp: "Schriftfarbe in jedem Zustand. Leer: die des Themes, solange alles in Ordnung ist, bei Warnung oder Problem die Statusfarben unter Layout → Allgemein. Eine eigene Farbe ersetzt sie, die Schrift zeigt den Zustand dann nicht mehr.",
      edColor: "Farbe",
      edColorHelp: "Schriftfarbe. Leer behält die des Themes.",
      edPillColorHelp: "Eine feste Schriftfarbe für die Pille in jedem Zustand - Alles in Ordnung, Warnung und Problem gleichermaßen. Sie überschreibt für die Pille die Statusfarben unter Layout → Allgemein, ihre Schrift zeigt den Zustand dann nicht mehr; der Hintergrund schon. Leer behält die Statusfarben.",
      edColorPlaceholder: "z. B. #ff5722 oder var(--my-red)",
      edFont: "Schrift",
      edFontHelp: "Schriftgröße, und ob sie fett, kursiv, in Großbuchstaben oder unterstrichen ist.",
      edFontPlaceholder: "z. B. 1.2em oder 20px",
      edBold: "Fett",
      edItalic: "Kursiv",
      edUppercase: "Groß",
      edUnderline: "Unterstrichen",
      edLetterSpacing: "Zeichenabstand",
      edLetterSpacingHelp: "Abstand zwischen den Buchstaben. Leer lässt den Abstand der Schrift.",
      edLetterSpacingPlaceholder: "z. B. 0.05em oder 1px",
      presetDefault: "Standard",
      presetPrimary: "Primär",
      presetAccent: "Akzent",
      presetRed: "Rot",
      presetPink: "Rosa",
      presetPurple: "Violett",
      presetDeepPurple: "Dunkelviolett",
      presetIndigo: "Indigo",
      presetBlue: "Blau",
      presetLightBlue: "Hellblau",
      presetCyan: "Cyan",
      presetTeal: "Türkis",
      presetGreen: "Grün",
      presetLightGreen: "Hellgrün",
      presetLime: "Limette",
      presetYellow: "Gelb",
      presetAmber: "Bernstein",
      presetOrange: "Orange",
      presetDeepOrange: "Dunkelorange",
      presetBrown: "Braun",
      presetGrey: "Grau",
      presetBlueGrey: "Blaugrau",
      presetCustom: "Benutzerdef.",
      noEntry: "Es ist kein Eintrag von Netatmo Weather Station eingerichtet.",
      entryGone: "Die Station dieser Karte gibt es nicht mehr. Wähle in den Karteneinstellungen eine aus.",
      failed: (e) => `Die Station konnte nicht gelesen werden: ${e}`,
      allFine: "Alles OK",
      cloudOff: (span) => `Seit ${span} keine Daten von Netatmo`,
      cloudOffShort: "Keine Daten von Netatmo",
      stationOffline: (span) => `Station seit ${span} nicht erreichbar`,
      stationOfflineShort: "Station nicht erreichbar",
      moduleOffline: (name, span) => `${name} seit ${span} nicht erreichbar`,
      moduleOfflineShort: (name) => `${name} nicht erreichbar`,
      batteryLow: (name, pct) => `${name}: Batterie schwach, ${pct}`,
      batteryCritical: (name, pct) => `${name}: Batterie kritisch, ${pct}`,
      wifiCritical: (dbm) => `WLAN kritisch: ${dbm}`,
      wifiWeak: (dbm) => `WLAN schwach: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: Funksignal kritisch, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: Funksignal schwach, ${dbm}`,
      pillNames: {
        ok: "Alles OK",
        cloud_offline: "Keine Daten von Netatmo",
        station_offline: "Station nicht erreichbar",
        module_offline: "Modul nicht erreichbar",
        battery_critical: "Batterie kritisch",
        battery_low: "Batterie schwach",
        wifi_critical: "WLAN kritisch",
        wifi_weak: "WLAN schwach",
        radio_critical: "Funksignal kritisch",
        radio_weak: "Funksignal schwach",
      },
      devNormal: "Verbunden",
      devOffline: "Nicht erreichbar",
      devUnknown: "Unbekannt",
      seenAgo: (span) => `Gesehen vor ${span}`,
      silentFor: (span) => `Seit ${span} nicht erreichbar`,
      measuredAgo: (span) => `Gemessen vor ${span}`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Station",
      kindNames: { station: "Station", outdoor: "Außenmodul", indoor: "Innenmodul", rain: "Regenmesser", wind: "Windmesser" },
      wifi: "WLAN",
      radio: "Funk",
      battery: "Batterie",
      today: "Heute",
      lastHour: (v) => `letzte Stunde ${v}`,
      gusts: (v) => `Böen ${v}`,
      cardinals: ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
      detWifi: "WLAN-Signal",
      detRadio: "Funksignal",
      detBattery: "Batterie",
      detFirmware: "Firmware",
      detLastSeen: "Zuletzt gesehen",
      detLastMeasured: "Letzte Messung",
      detSetup: "Eingerichtet",
      detAnswer: "Letzte Antwort",
      // ---- editor
      edStation: "Station",
      edStationHelp: "Welche Station die Karte zeigt. Leer nimmt die erste.",
      edStationFirst: "Erste Station",
      edLayoutHelp: "Strecke: der Weg der Daten, vom Internet über die Station zu jedem Modul. Gerät: die Station und ihre Module nebeneinander. Minimal: eine Zeile mit den Zuständen der Strecke als farbige Symbole.",
      edTitleHelp: "Leer zeigt Netatmo.",
      edShowIcon: "Netatmo-Symbol anzeigen",
      edShowIconHelp: "Das Symbol am Anfang der Titelzeile: das Netatmo-Logo, solange unter Layout kein anderes gewählt ist.",
      edShowSublineHelp: "Wann die Station zuletzt gemessen hat, unter dem Titel.",
      edTapActionHelp: "Was ein Tippen auf die Karte tut. Standard: Jeder Teil öffnet seine eigene Entität. Jede andere Aktion macht die ganze Karte zu einer Tippfläche; das Netatmo-Symbol behält seine eigene.",
      edOpenUi: "Netatmo-Symbol öffnet Netatmo",
      edOpenUiHelp: "Ein Tippen auf das Symbol öffnet die Web-App von Netatmo in einem neuen Tab.",
      edBlockRouteHelp: "Die Teile der Strecke, jeder mit eigenem Schalter. Eine Verbindung, deren Symbol aus ist, wird weiter als Linie gezeichnet.",
      edShowInternetHelp: "Das Internet-Symbol am Anfang: grün, solange Netatmo die Daten der Station liefert.",
      edShowWifiHelp: "Das WLAN der Station: Signalbalken zwischen Internet und Station.",
      edShowRadioHelp: "Die Funkverbindung zwischen der Station und jedem Modul: Signalbalken.",
      edBlockDevicesHelp: "Die Station und jedes Modul, jeweils mit eigenem Schalter.",
      edShowDeviceHelp: "Zeigt dieses Modul in der Karte, mit allem, was die Karte dazu angibt. Die Pfeile ändern die Reihenfolge.",
      edShowStationHelp: "Zeigt die Station in der Karte: ihre Zeichnung, ihre Messwertkachel und ihre Details.",
      edElCloud: "Statuskachel Netatmo",
      edElCloudHelp: "Das Symbol vor Netatmo in den Statuskacheln.",
      edCloudIconHelp: "Ein beliebiges MDI-Symbol an seiner Stelle.",
      edMoveUp: "Nach oben",
      edMoveDown: "Nach unten",
      edShowCaptionsHelp: "Wörter und Zahlen neben den Symbolen: Internet, das Signal in dBm, die Prozentzahl der Batterie, wann ein Gerät zuletzt gesehen wurde.",
      edShowTexts: "Namen und Zustände",
      edShowTextsHelp: "Neben jeder Zeichnung der Name des Geräts und wann es zuletzt gesehen wurde.",
      edShowValues: "Messwerte",
      edShowValuesHelp: "Eine Kachel je Gerät mit dem, was es gerade misst. Jeder Wert öffnet seine Entität.",
      edShowStatusHelp: "Netatmo, die Station und jedes Modul nebeneinander, jeweils mit Verbindungszustand und einer Detailzeile.",
      edShowBatteryHelp: "Prozent und Spannung der Batterie jedes Moduls und ihr Verlauf über die unten eingestellten Tage.",
      edBatteryDays: "Batterieverlauf",
      edBatteryDaysHelp: "Wie viele Tage der Batteriegraph zurückreicht.",
      edDays: "Tage",
      edShowDetailsHelp: "Eine Fußzeile mit einer Gruppe je Gerät: Signal, Batterie, Firmware, zuletzt gesehen und letzte Messung.",
      edElStatusHelp: "Die vier Farben, in denen jeder Zustand gezeichnet wird: Symbole und Linien der Strecke, die Pille, die Kacheln und die Batterie.",
      edColorOkHelp: "Verbunden, Signal und Batterie gut. Leer nimmt das Grün des Themes.",
      edColorWarnHelp: "Schwache Batterie und schwaches WLAN- oder Funksignal, nach den Schwellen unter Inhalt. Leer nimmt das Gelb des Themes.",
      edColorBadHelp: "Keine Daten von Netatmo, Station oder Modul nicht erreichbar, Batterie oder Signal kritisch. Leer nimmt das Rot des Themes.",
      edColorUnknownHelp: "Was sich nicht wissen lässt, solange Netatmo nicht liefert oder die Station nicht erreichbar ist. Leer nimmt das Grau des Themes.",
      edColorBrand: "Netatmo-Farbe",
      edColorBrandHelp: "Die Farbe des MDI-Symbols. Leer behält das Netatmo-Orange.",
      edIconHelp: "Ein beliebiges MDI-Symbol an seiner Stelle.",
      edElSublineHelp: "Wann die Station zuletzt gemessen hat.",
      edPillTextsHelp: "Der Text der Status-Pille für jeden Zustand - in Minimal der Tooltip der Zeile. {name} steht für das Modul, {value} für den Wert, {time} für die Dauer.",
      edPillTextHelp: "Leer behält den im Feld angezeigten Text.",
      edElDevName: "Gerätenamen",
      edElDevNameHelp: "Der Name neben jeder Zeichnung.",
      edElDevState: "Gerätezustände",
      edElDevStateHelp: "Unter dem Namen, wann das Gerät zuletzt gesehen wurde.",
      edElValueLabel: "Messwert-Beschriftungen",
      edElValueLabelHelp: "Der Name des Geräts oben in jeder Messwertkachel.",
      edElValueMain: "Haupt-Messwerte",
      edElValueMainHelp: "Die große Zahl jeder Messwertkachel.",
      edElValueSub: "Weitere Messwerte",
      edElValueSubHelp: "Die Zeile kleinerer Werte darunter.",
      edElTileHelp: "Die kleine Überschrift jeder Statuskachel und die Detailzeile unter ihrem Zustand.",
      edElTileValueHelp: "Der Zustand in jeder Kachel, so wie Home Assistant ihn schreibt: Verbunden oder Getrennt.",
      edElBatteryLabelHelp: "Das Wort Batterie und der Name des Moduls über dem Graphen.",
      edElBatteryVoltHelp: "Die Spannung neben der Prozentzahl.",
      edElBatteryValueHelp: "Die Prozentzahl, groß.",
      edElDetailsHelp: "Die Werte rechts in den Details.",
      edElDetailsHeadHelp: "Die Gerätenamen über den Details.",
      edElBatteryAxisYHelp: "Die Prozentwerte links neben dem Batteriegraphen.",
      edElBatteryAxisXHelp: "Startdatum und jetzt unter dem Batteriegraphen.",
      edElGraphHelp: "Die Linie des Batteriegraphen: ihre Stärke und ihre Farbe in jedem Bereich.",
      edElDetailsLabelHelp: "Die Namen links in den Details.",
      edElSymbol: "Netatmo-Symbol",
      edElSymbolHelp: "Das Symbol am Anfang der Titelzeile: das Netatmo-Logo, ein MDI-Symbol oder ein eigenes Bild, und seine Größe.",
      edElCaptionHelp: "Wörter und Zahlen neben den Symbolen: Internet, die Signale in dBm, die Prozentzahl der Batterie.",
      edElInternetHelp: "Das Symbol am Anfang der Strecke in jedem Zustand, jeweils mit eigener Farbe und Größe.",
      edElWifiSymHelp: "Das Symbol für das WLAN der Station in jedem Bereich ihres Signals, jeweils mit eigener Farbe und Größe.",
      edElRadioSymHelp: "Das Symbol für die Funkverbindung eines Moduls in jedem Bereich seines Signals, jeweils mit eigener Farbe und Größe.",
      edElBatterySymHelp: "Das Batteriesymbol eines Moduls in jedem Bereich, jeweils mit eigener Farbe und Größe.",
      edElLineHelp: "Die Linie zwischen den Teilen der Strecke: ihre Stärke, ihre Deckkraft und ihre Farbe in jedem Zustand der Verbindung.",
      edElDevSymHelp: "Die Größe der Zeichnung in Strecke und Gerät, und das Symbol für jeden Zustand: in der Minimalzeile und vor dem Namen in einer Kachel.",
      edStateHelp: {
        internet_ok: "Das Symbol, solange Netatmo die Daten der Station liefert.",
        internet_bad: "Das Symbol, solange Netatmo nicht liefert.",
        internet_unknown: "Das Symbol, solange noch nichts bekannt ist.",
        wifi_off: "Das Symbol, solange die Station nicht erreichbar ist.",
        wifi_unknown: "Das Symbol, solange Netatmo nicht liefert und das Signal daher unbekannt ist.",
        radio_off: "Das Symbol, solange das Modul nicht erreichbar ist.",
        radio_unknown: "Das Symbol, solange die Station nicht erreichbar ist und das Signal des Moduls daher unbekannt.",
        battery_unknown: "Das Symbol, solange kein Batteriestand bekannt ist.",
        device: "Das Symbol, solange das Gerät in diesem Zustand ist: in der Minimalzeile und in seinen Kacheln.",
      },
      edBlockLimits: "Schwellen",
      edBlockLimitsHelp: "Ab wann ein Signal als schwach oder kritisch und eine Batterie als schwach oder kritisch gilt. Sie bestimmen Farben, Symbole und den Status.",
      edWifiWeak: "WLAN schwach unter",
      edWifiWeakHelp: "Ein WLAN-Signal der Station darunter gilt als schwach.",
      edWifiCritical: "WLAN kritisch unter",
      edWifiCriticalHelp: "Ein WLAN-Signal der Station darunter gilt als kritisch.",
      edRadioWeak: "Funksignal schwach unter",
      edRadioWeakHelp: "Ein Funksignal eines Moduls darunter gilt als schwach.",
      edRadioCritical: "Funksignal kritisch unter",
      edRadioCriticalHelp: "Ein Funksignal eines Moduls darunter gilt als kritisch.",
      edBatteryLow: "Batterie schwach unter",
      edBatteryLowHelp: "Eine Batterie darunter gilt als schwach.",
      edBatteryCritical: "Batterie kritisch unter",
      edBatteryCriticalHelp: "Eine Batterie darunter gilt als kritisch.",
      edIconSource: "Symbol",
      edIconSourceHelp: "Das Netatmo-Logo, ein MDI-Symbol oder ein eigenes Bild.",
      iconSourceLogo: "Netatmo-Logo",
      iconSourceMdi: "MDI-Symbol",
      iconSourceImage: "Eigenes Bild",
      edIconImage: "Bild",
      edIconImageHelp: "Die Adresse eines Bildes, oder lade eines mit der Schaltfläche hoch.",
      edIconStepHelp: "Das Symbol für diesen Bereich. Die Bereiche folgen den Schwellen unter Inhalt.",
    },
    fr: {
      title: "Netatmo",
      loading: "Chargement…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 jour" : `${n} jours`),
      ago: (span) => `il y a ${span}`,
      now: "maintenant",
      edPanelSettings: "Paramètres",
      edPanelSettingsDesc: "Général et contenu",
      edPanelLayout: "Mise en page",
      edPanelLayoutDesc: "Général, couleurs et polices, symboles",
      edGroupGeneral: "Général",
      edGroupContent: "Contenu",
      edGroupFonts: "Couleurs et polices",
      edGroupSymbols: "Symboles",
      edLayout: "Format",
      layoutRoute: "Parcours",
      layoutDevice: "Appareil",
      layoutMinimal: "Minimal",
      edTitle: "Titre de la carte",
      edHideTitle: "Masquer",
      edHideTitleHelp: "Masque le titre, même s'il est défini ci-dessus. Le reste de la ligne de titre reste affiché.",
      edShowSubline: "Afficher le sous-titre",
      edShowPill: "Afficher l'état",
      edShowPillHelp: "La pastille avec l'état général : Tout est OK, ou ce qui ne va pas.",
      edTapAction: "Action à l'appui",
      edBlockShow: "Blocs",
      edBlockShowHelp: "Ce dont la carte se compose, de haut en bas.",
      edBlockRoute: "Parcours",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Liaison radio",
      edBlockDevices: "Appareils",
      edShowCaptions: "Afficher les infos complémentaires",
      edShowStatus: "Tuiles d'état",
      edShowBattery: "Batterie",
      edShowDetails: "Détails",
      edElCardBg: "Arrière-plan de la carte",
      edElCardBgHelp: "Une couleur et une image de votre choix derrière toute la carte.",
      edCardBgEnable: "Afficher l'arrière-plan",
      edCardBgEnableHelp: "Dessine la couleur et l'image ci-dessous. Désactivé, la carte garde l'arrière-plan que lui donne le thème.",
      edCardBgColor: "Couleur",
      edCardBgColorHelp: "Couleur d'arrière-plan de la carte.",
      edCardBgImage: "Image",
      edCardBgImageHelp: "Téléversez-en une, ou collez une URL ou un chemin local. JPEG, PNG, GIF et WebP. Gardez-la petite : la carte l'attend à chaque chargement.",
      edCardBgImagePlaceholder: "p. ex. /local/mon-image.jpg",
      edCardBgUpload: "Téléverser une image",
      edCardBgClear: "Supprimer l'image",
      edCardBgSize: "Comportement de l'image",
      edCardBgSizeHelp: "Comment l'image s'ajuste aux bords de la carte.",
      edCardBgOpacity: "Opacité",
      edCardBgOpacityHelp: "La part de la couleur et de l'image qui transparaît, en pour cent.",
      bgSizeCover: "Remplir",
      bgSizeContain: "Ajuster",
      bgSizeAuto: "Taille réelle",
      bgSizeRepeat: "Répéter (mosaïque)",
      edElStatus: "Couleurs d'état",
      edColorOk: "Tout va bien",
      edColorWarn: "Avertissement",
      edColorBad: "Problème",
      edColorUnknown: "Inconnu",
      edElTitle: "Titre de la carte",
      edElTitleHelp: "Le titre de la carte.",
      edIcon: "Symbole",
      edElSubline: "Sous-titre",
      edElPill: "Pastille d'état",
      edElPillHelp: "La pastille à droite de la ligne de titre : Tout est OK, ou le problème.",
      edPillTexts: "Textes d'état",
      edElTile: "Libellés des tuiles",
      edElTileValue: "États des tuiles",
      edElBatteryLabel: "Libellé de la batterie",
      edElBatteryVolt: "Tension de la batterie",
      edElBatteryValue: "Pourcentage de la batterie",
      edElDetails: "Valeurs des détails",
      edElDetailsHead: "Titres des détails",
      edElBatteryAxisY: "Axe Y du graphique",
      edElBatteryAxisX: "Axe X du graphique",
      edElGraph: "Graphique de la batterie",
      edElDetailsLabel: "Libellés des détails",
      edElCaption: "Infos complémentaires",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Liaison radio",
      edElBatterySym: "Batterie",
      edElLine: "Ligne de liaison",
      edLineWidth: "Épaisseur",
      edLineWidthHelp: "L'épaisseur de la ligne en pixels.",
      edLineOpacity: "Opacité",
      edLineOpacityHelp: "L'intensité de la ligne, en pour cent : plus bas, elle s'efface derrière les symboles.",
      edDrawingSize: "Taille du dessin",
      edDrawingSizeHelp: "La hauteur du dessin, p. ex. 140px ; la largeur suit. Vide garde la taille que lui donne chaque format.",
      edStateConnected: "Connecté",
      edStateNotConnected: "Non connecté",
      edStateNoConnection: "Aucune connexion",
      edStateUnknown: "Inconnu",
      edLevelGood: "Bon",
      edLevelWeak: "Faible",
      edLevelFine: "Correct",
      edLevelLow: "Faible",
      edLevelCritical: "Critique",
      edSymbolColor: "Couleur du symbole",
      edSymbolColorHelp: "Remplace la couleur par défaut de cet état, issue des couleurs d'état sous Mise en page → Général.",
      edSymbolSize: "Taille du symbole",
      edSymbolSizeHelp: "P. ex. 24px. Vide garde la taille que lui donne chaque format.",
      edStateTextColorHelp: "Couleur du texte dans chaque état. Vide : celle du thème tant que tout va bien, les couleurs d'état sous Mise en page → Général en cas d'avertissement ou de problème. Une couleur choisie les remplace ; le texte n'indique alors plus l'état.",
      edColor: "Couleur",
      edColorHelp: "Couleur du texte. Vide garde celle du thème.",
      edPillColorHelp: "Une couleur de texte fixe pour la pastille dans chaque état - tout va bien, avertissement et problème. Elle remplace pour la pastille les couleurs d'état sous Mise en page → Général : son texte n'indique alors plus l'état ; l'arrière-plan, si. Vide garde les couleurs d'état.",
      edColorPlaceholder: "p. ex. #ff5722 ou var(--my-red)",
      edFont: "Police",
      edFontHelp: "Taille de la police, et si elle est en gras, en italique, en capitales ou soulignée.",
      edFontPlaceholder: "p. ex. 1.2em ou 20px",
      edBold: "Gras",
      edItalic: "Italique",
      edUppercase: "Capitales",
      edUnderline: "Souligné",
      edLetterSpacing: "Espacement des lettres",
      edLetterSpacingHelp: "Espace entre les lettres. Vide laisse l'espacement propre à la police.",
      edLetterSpacingPlaceholder: "p. ex. 0.05em ou 1px",
      presetDefault: "Par défaut",
      presetPrimary: "Primaire",
      presetAccent: "Accent",
      presetRed: "Rouge",
      presetPink: "Rose",
      presetPurple: "Violet",
      presetDeepPurple: "Violet foncé",
      presetIndigo: "Indigo",
      presetBlue: "Bleu",
      presetLightBlue: "Bleu clair",
      presetCyan: "Cyan",
      presetTeal: "Bleu canard",
      presetGreen: "Vert",
      presetLightGreen: "Vert clair",
      presetLime: "Citron vert",
      presetYellow: "Jaune",
      presetAmber: "Ambre",
      presetOrange: "Orange",
      presetDeepOrange: "Orange foncé",
      presetBrown: "Marron",
      presetGrey: "Gris",
      presetBlueGrey: "Gris bleu",
      presetCustom: "Personnalisé",
      noEntry: "Aucune entrée Netatmo Weather Station n'est configurée.",
      entryGone: "La station affichée par cette carte n'existe plus. Choisissez-en une dans les paramètres de la carte.",
      failed: (e) => `La station n'a pas pu être lue : ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Tout est OK",
      cloudOff: (span) => `Aucune donnée de Netatmo depuis ${span}`,
      cloudOffShort: "Aucune donnée de Netatmo",
      stationOffline: (span) => `Station injoignable depuis ${span}`,
      stationOfflineShort: "Station injoignable",
      moduleOffline: (name, span) => `${name} injoignable depuis ${span}`,
      moduleOfflineShort: (name) => `${name} injoignable`,
      batteryLow: (name, pct) => `${name} : batterie faible, ${pct}`,
      batteryCritical: (name, pct) => `${name} : batterie critique, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi critique : ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi faible : ${dbm}`,
      radioCritical: (name, dbm) => `${name} : signal radio critique, ${dbm}`,
      radioWeak: (name, dbm) => `${name} : signal radio faible, ${dbm}`,
      pillNames: {
        ok: "Tout est OK",
        cloud_offline: "Aucune donnée de Netatmo",
        station_offline: "Station injoignable",
        module_offline: "Module injoignable",
        battery_critical: "Batterie critique",
        battery_low: "Batterie faible",
        wifi_critical: "Wi-Fi critique",
        wifi_weak: "Wi-Fi faible",
        radio_critical: "Signal radio critique",
        radio_weak: "Signal radio faible",
      },
      devNormal: "Connecté",
      devOffline: "Injoignable",
      devUnknown: "Inconnu",
      seenAgo: (span) => `Vu il y a ${span}`,
      silentFor: (span) => `Injoignable depuis ${span}`,
      measuredAgo: (span) => `Mesuré il y a ${span}`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Station",
      kindNames: { station: "Station", outdoor: "Module extérieur", indoor: "Module intérieur", rain: "Pluviomètre", wind: "Anémomètre" },
      wifi: "Wi-Fi",
      radio: "Liaison radio",
      battery: "Batterie",
      today: "Aujourd'hui",
      lastHour: (v) => `dernière heure ${v}`,
      gusts: (v) => `rafales ${v}`,
      cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
      detWifi: "Signal Wi-Fi",
      detRadio: "Signal radio",
      detBattery: "Batterie",
      detFirmware: "Micrologiciel",
      detLastSeen: "Vu pour la dernière fois",
      detLastMeasured: "Dernière mesure",
      detSetup: "Mise en service",
      detAnswer: "Dernière réponse",
      // ---- editor
      edStation: "Station",
      edStationHelp: "La station affichée par la carte. Vide prend la première.",
      edStationFirst: "Première station",
      edLayoutHelp: "Parcours : le chemin des données, d'Internet à chaque module en passant par la station. Appareil : la station et ses modules côte à côte. Minimal : une ligne avec les états du parcours sous forme de symboles colorés.",
      edTitleHelp: "Vide affiche Netatmo.",
      edShowIcon: "Afficher le symbole Netatmo",
      edShowIconHelp: "Le symbole au début de la ligne de titre : le logo Netatmo, sauf si un autre est choisi sous Mise en page.",
      edShowSublineHelp: "Le moment de la dernière mesure de la station, sous le titre.",
      edTapActionHelp: "Ce que fait un appui sur la carte. Par défaut : chaque partie ouvre sa propre entité. Toute autre action fait de la carte entière une seule zone tactile ; le symbole Netatmo garde sa propre action.",
      edOpenUi: "Le symbole Netatmo ouvre Netatmo",
      edOpenUiHelp: "Un clic sur le symbole ouvre l'application web de Netatmo dans un nouvel onglet.",
      edBlockRouteHelp: "Les parties du parcours, chacune avec son interrupteur. Une liaison dont le symbole est désactivé reste dessinée comme une ligne.",
      edShowInternetHelp: "Le symbole Internet au début : vert tant que Netatmo fournit les données de la station.",
      edShowWifiHelp: "Le Wi-Fi de la station : barres de signal entre Internet et la station.",
      edShowRadioHelp: "La liaison radio entre la station et chaque module : barres de signal.",
      edBlockDevicesHelp: "La station et chaque module, chacun avec son interrupteur.",
      edShowDeviceHelp: "Affiche ce module dans la carte, avec tout ce que la carte en dit. Les flèches changent l'ordre.",
      edShowStationHelp: "Affiche la station dans la carte : son dessin, sa tuile de mesures et ses détails.",
      edElCloud: "Tuile d'état Netatmo",
      edElCloudHelp: "Le symbole devant Netatmo dans les tuiles d'état.",
      edCloudIconHelp: "N'importe quel symbole MDI à sa place.",
      edMoveUp: "Monter",
      edMoveDown: "Descendre",
      edShowCaptionsHelp: "Les mots et les chiffres à côté des symboles : Internet, le signal en dBm, le pourcentage de la batterie, quand un appareil a été vu pour la dernière fois.",
      edShowTexts: "Noms et états",
      edShowTextsHelp: "À côté de chaque dessin, le nom de l'appareil et quand il a été vu pour la dernière fois.",
      edShowValues: "Mesures",
      edShowValuesHelp: "Une tuile par appareil avec ce qu'il mesure en ce moment. Chaque valeur ouvre son entité.",
      edShowStatusHelp: "Netatmo, la station et chaque module côte à côte, chacun avec son état de connexion et une ligne de détail.",
      edShowBatteryHelp: "Le pourcentage et la tension de la batterie de chaque module, et son évolution sur les jours définis ci-dessous.",
      edBatteryDays: "Évolution de la batterie",
      edBatteryDaysHelp: "Le nombre de jours couverts par le graphique de la batterie.",
      edDays: "jours",
      edShowDetailsHelp: "Un pied de carte avec un groupe par appareil : signal, batterie, micrologiciel, vu pour la dernière fois et dernière mesure.",
      edElStatusHelp: "Les quatre couleurs dans lesquelles chaque état est dessiné : les symboles et les lignes du parcours, la pastille, les tuiles et la batterie.",
      edColorOkHelp: "Connecté, signal et batterie corrects. Vide prend le vert du thème.",
      edColorWarnHelp: "Une batterie faible et un signal Wi-Fi ou radio faible, selon les seuils sous Contenu. Vide prend l'ambre du thème.",
      edColorBadHelp: "Aucune donnée de Netatmo, station ou module injoignable, batterie ou signal critique. Vide prend le rouge du thème.",
      edColorUnknownHelp: "Ce qui ne peut pas être connu tant que Netatmo ne fournit rien ou que la station est injoignable. Vide prend le gris du thème.",
      edColorBrand: "Couleur Netatmo",
      edColorBrandHelp: "La couleur du symbole MDI. Vide garde l'orange de Netatmo.",
      edIconHelp: "N'importe quel symbole MDI à sa place.",
      edElSublineHelp: "Le moment de la dernière mesure de la station.",
      edPillTextsHelp: "Le texte de la pastille d'état pour chaque état - en Minimal, l'infobulle de la ligne. {name} représente le module, {value} la valeur, {time} la durée.",
      edPillTextHelp: "Vide garde le texte affiché dans le champ.",
      edElDevName: "Noms des appareils",
      edElDevNameHelp: "Le nom à côté de chaque dessin.",
      edElDevState: "États des appareils",
      edElDevStateHelp: "Sous le nom, quand l'appareil a été vu pour la dernière fois.",
      edElValueLabel: "Libellés des mesures",
      edElValueLabelHelp: "Le nom de l'appareil en haut de chaque tuile de mesures.",
      edElValueMain: "Mesures principales",
      edElValueMainHelp: "Le grand chiffre de chaque tuile de mesures.",
      edElValueSub: "Autres mesures",
      edElValueSubHelp: "La ligne de chiffres plus petits en dessous.",
      edElTileHelp: "Le petit titre de chaque tuile d'état et la ligne de détail sous son état.",
      edElTileValueHelp: "L'état dans chaque tuile, tel que Home Assistant l'écrit : Connecté ou Déconnecté.",
      edElBatteryLabelHelp: "Le mot Batterie et le nom du module au-dessus du graphique.",
      edElBatteryVoltHelp: "La tension à côté du pourcentage.",
      edElBatteryValueHelp: "Le pourcentage, en grand.",
      edElDetailsHelp: "Les valeurs à droite dans les détails.",
      edElDetailsHeadHelp: "Les noms des appareils au-dessus des détails.",
      edElBatteryAxisYHelp: "Les pourcentages à gauche du graphique de la batterie.",
      edElBatteryAxisXHelp: "La date de début et maintenant sous le graphique de la batterie.",
      edElGraphHelp: "La ligne du graphique de la batterie : son épaisseur et sa couleur dans chaque plage.",
      edElDetailsLabelHelp: "Les noms à gauche dans les détails.",
      edElSymbol: "Symbole Netatmo",
      edElSymbolHelp: "Le symbole au début de la ligne de titre : le logo Netatmo, un symbole MDI ou votre propre image, et sa taille.",
      edElCaptionHelp: "Les mots et les chiffres à côté des symboles : Internet, les signaux en dBm, le pourcentage de la batterie.",
      edElInternetHelp: "Le symbole au début du parcours dans chaque état, chacun avec sa couleur et sa taille.",
      edElWifiSymHelp: "Le symbole du Wi-Fi de la station dans chaque plage de son signal, chacun avec sa couleur et sa taille.",
      edElRadioSymHelp: "Le symbole de la liaison radio d'un module dans chaque plage de son signal, chacun avec sa couleur et sa taille.",
      edElBatterySymHelp: "Le symbole de batterie d'un module dans chaque plage, chacun avec sa couleur et sa taille.",
      edElLineHelp: "La ligne entre les parties du parcours : son épaisseur, son opacité et sa couleur dans chaque état de la liaison.",
      edElDevSymHelp: "La taille du dessin en Parcours et Appareil, et le symbole pour chaque état : dans la ligne minimale et devant le nom dans une tuile.",
      edStateHelp: {
        internet_ok: "Le symbole tant que Netatmo fournit les données de la station.",
        internet_bad: "Le symbole tant que Netatmo ne fournit rien.",
        internet_unknown: "Le symbole tant que rien n'est encore connu.",
        wifi_off: "Le symbole tant que la station est injoignable.",
        wifi_unknown: "Le symbole tant que Netatmo ne fournit rien et que le signal est donc inconnu.",
        radio_off: "Le symbole tant que le module est injoignable.",
        radio_unknown: "Le symbole tant que la station est injoignable et que le signal du module est donc inconnu.",
        battery_unknown: "Le symbole tant qu'aucun niveau de batterie n'est connu.",
        device: "Le symbole tant que l'appareil est dans cet état : dans la ligne minimale et dans ses tuiles.",
      },
      edBlockLimits: "Seuils",
      edBlockLimitsHelp: "À partir de quel niveau un signal est considéré comme faible ou critique, et une batterie comme faible ou critique. Ils déterminent les couleurs, les symboles et l'état.",
      edWifiWeak: "Wi-Fi faible en dessous de",
      edWifiWeakHelp: "Un signal Wi-Fi de la station inférieur à cette valeur est considéré comme faible.",
      edWifiCritical: "Wi-Fi critique en dessous de",
      edWifiCriticalHelp: "Un signal Wi-Fi de la station inférieur à cette valeur est considéré comme critique.",
      edRadioWeak: "Signal radio faible en dessous de",
      edRadioWeakHelp: "Un signal radio d'un module inférieur à cette valeur est considéré comme faible.",
      edRadioCritical: "Signal radio critique en dessous de",
      edRadioCriticalHelp: "Un signal radio d'un module inférieur à cette valeur est considéré comme critique.",
      edBatteryLow: "Batterie faible en dessous de",
      edBatteryLowHelp: "Une batterie inférieure à cette valeur est considérée comme faible.",
      edBatteryCritical: "Batterie critique en dessous de",
      edBatteryCriticalHelp: "Une batterie inférieure à cette valeur est considérée comme critique.",
      edIconSource: "Symbole",
      edIconSourceHelp: "Le logo Netatmo, un symbole MDI ou votre propre image.",
      iconSourceLogo: "Logo Netatmo",
      iconSourceMdi: "Symbole MDI",
      iconSourceImage: "Image personnelle",
      edIconImage: "Image",
      edIconImageHelp: "L'adresse d'une image, ou téléversez-en une avec le bouton.",
      edIconStepHelp: "Le symbole pour cette plage. Les plages suivent les seuils sous Contenu.",
    },
    it: {
      title: "Netatmo",
      loading: "Caricamento…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 giorno" : `${n} giorni`),
      ago: (span) => `${span} fa`,
      now: "adesso",
      edPanelSettings: "Impostazioni",
      edPanelSettingsDesc: "Generale e contenuto",
      edPanelLayout: "Aspetto",
      edPanelLayoutDesc: "Generale, colori e caratteri, simboli",
      edGroupGeneral: "Generale",
      edGroupContent: "Contenuto",
      edGroupFonts: "Colori e caratteri",
      edGroupSymbols: "Simboli",
      edLayout: "Formato",
      layoutRoute: "Percorso",
      layoutDevice: "Dispositivo",
      layoutMinimal: "Minimale",
      edTitle: "Titolo della scheda",
      edHideTitle: "Nascondi",
      edHideTitleHelp: "Nasconde il titolo, anche se sopra ne è impostato uno. Il resto della riga del titolo resta visibile.",
      edShowSubline: "Mostra il sottotitolo",
      edShowPill: "Mostra lo stato",
      edShowPillHelp: "La pillola con lo stato generale: Tutto OK, oppure cosa non va.",
      edTapAction: "Comportamento del tocco",
      edBlockShow: "Blocchi",
      edBlockShowHelp: "Di cosa è composta la scheda, dall'alto in basso.",
      edBlockRoute: "Percorso",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Collegamento radio",
      edBlockDevices: "Dispositivi",
      edShowCaptions: "Mostra le informazioni aggiuntive",
      edShowStatus: "Riquadri di stato",
      edShowBattery: "Batteria",
      edShowDetails: "Dettagli",
      edElCardBg: "Sfondo della scheda",
      edElCardBgHelp: "Un colore e un'immagine a tua scelta dietro tutta la scheda.",
      edCardBgEnable: "Mostra lo sfondo",
      edCardBgEnableHelp: "Disegna il colore e l'immagine qui sotto. Se disattivato, la scheda mantiene lo sfondo del tema.",
      edCardBgColor: "Colore",
      edCardBgColorHelp: "Colore di sfondo della scheda.",
      edCardBgImage: "Immagine",
      edCardBgImageHelp: "Caricane una, oppure incolla un URL o un percorso locale. JPEG, PNG, GIF e WebP. Tienila piccola: la scheda la attende a ogni caricamento.",
      edCardBgImagePlaceholder: "es. /local/mia-immagine.jpg",
      edCardBgUpload: "Carica immagine",
      edCardBgClear: "Rimuovi immagine",
      edCardBgSize: "Comportamento dell'immagine",
      edCardBgSizeHelp: "Come l'immagine si adatta ai bordi della scheda.",
      edCardBgOpacity: "Opacità",
      edCardBgOpacityHelp: "Quanto si vedono il colore e l'immagine, in percentuale.",
      bgSizeCover: "Riempi",
      bgSizeContain: "Adatta",
      bgSizeAuto: "Dimensione reale",
      bgSizeRepeat: "Ripeti (mosaico)",
      edElStatus: "Colori di stato",
      edColorOk: "Tutto a posto",
      edColorWarn: "Avviso",
      edColorBad: "Problema",
      edColorUnknown: "Sconosciuto",
      edElTitle: "Titolo della scheda",
      edElTitleHelp: "Il titolo della scheda.",
      edIcon: "Simbolo",
      edElSubline: "Sottotitolo",
      edElPill: "Pillola di stato",
      edElPillHelp: "La pillola a destra nella riga del titolo: Tutto OK, oppure il problema.",
      edPillTexts: "Testi di stato",
      edElTile: "Etichette dei riquadri",
      edElTileValue: "Stati dei riquadri",
      edElBatteryLabel: "Etichetta della batteria",
      edElBatteryVolt: "Tensione della batteria",
      edElBatteryValue: "Valore della batteria",
      edElDetails: "Valori dei dettagli",
      edElDetailsHead: "Intestazioni dei dettagli",
      edElBatteryAxisY: "Asse Y del grafico",
      edElBatteryAxisX: "Asse X del grafico",
      edElGraph: "Grafico della batteria",
      edElDetailsLabel: "Etichette dei dettagli",
      edElCaption: "Informazioni aggiuntive",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Collegamento radio",
      edElBatterySym: "Batteria",
      edElLine: "Linea di collegamento",
      edLineWidth: "Spessore",
      edLineWidthHelp: "Lo spessore della linea in pixel.",
      edLineOpacity: "Opacità",
      edLineOpacityHelp: "Quanto è marcata la linea, in percentuale: un valore più basso la fa arretrare dietro i simboli.",
      edDrawingSize: "Dimensione del disegno",
      edDrawingSizeHelp: "L'altezza del disegno, es. 140px; la larghezza si adatta. Vuoto mantiene la dimensione usata da ciascun formato.",
      edStateConnected: "Connesso",
      edStateNotConnected: "Non connesso",
      edStateNoConnection: "Nessuna connessione",
      edStateUnknown: "Sconosciuto",
      edLevelGood: "Buono",
      edLevelWeak: "Debole",
      edLevelFine: "A posto",
      edLevelLow: "Scarica",
      edLevelCritical: "Critico",
      edSymbolColor: "Colore del simbolo",
      edSymbolColorHelp: "Sostituisce il colore predefinito di questo stato, preso dai colori di stato in Aspetto → Generale.",
      edSymbolSize: "Dimensione del simbolo",
      edSymbolSizeHelp: "Es. 24px. Vuoto mantiene la dimensione usata da ciascun formato.",
      edStateTextColorHelp: "Colore del testo in ogni stato. Vuoto: quello del tema finché è tutto a posto, i colori di stato in Aspetto → Generale per un avviso o un problema. Un colore scelto li sostituisce, e il testo non mostra più lo stato.",
      edColor: "Colore",
      edColorHelp: "Colore del testo. Vuoto mantiene quello del tema.",
      edPillColorHelp: "Un colore fisso per il testo della pillola in ogni stato - tutto a posto, avviso e problema. Per la pillola sostituisce i colori di stato in Aspetto → Generale, quindi il testo non mostra più lo stato; lo sfondo sì. Vuoto mantiene i colori di stato.",
      edColorPlaceholder: "es. #ff5722 o var(--my-red)",
      edFont: "Carattere",
      edFontHelp: "Dimensione del carattere, e se è in grassetto, corsivo, maiuscolo o sottolineato.",
      edFontPlaceholder: "es. 1.2em o 20px",
      edBold: "Grassetto",
      edItalic: "Corsivo",
      edUppercase: "Maiuscole",
      edUnderline: "Sottolineato",
      edLetterSpacing: "Spaziatura delle lettere",
      edLetterSpacingHelp: "Spazio tra le lettere. Vuoto lascia la spaziatura propria del carattere.",
      edLetterSpacingPlaceholder: "es. 0.05em o 1px",
      presetDefault: "Predefinito",
      presetPrimary: "Primario",
      presetAccent: "Accento",
      presetRed: "Rosso",
      presetPink: "Rosa",
      presetPurple: "Viola",
      presetDeepPurple: "Viola scuro",
      presetIndigo: "Indaco",
      presetBlue: "Blu",
      presetLightBlue: "Azzurro",
      presetCyan: "Ciano",
      presetTeal: "Verde acqua",
      presetGreen: "Verde",
      presetLightGreen: "Verde chiaro",
      presetLime: "Verde lime",
      presetYellow: "Giallo",
      presetAmber: "Ambra",
      presetOrange: "Arancione",
      presetDeepOrange: "Arancione scuro",
      presetBrown: "Marrone",
      presetGrey: "Grigio",
      presetBlueGrey: "Grigio blu",
      presetCustom: "Personalizzato",
      noEntry: "Non è configurata nessuna voce di Netatmo Weather Station.",
      entryGone: "La stazione mostrata da questa scheda non esiste più. Scegline una nelle impostazioni della scheda.",
      failed: (e) => `Impossibile leggere la stazione: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Tutto OK",
      cloudOff: (span) => `Nessun dato da Netatmo da ${span}`,
      cloudOffShort: "Nessun dato da Netatmo",
      stationOffline: (span) => `Stazione non raggiungibile da ${span}`,
      stationOfflineShort: "Stazione non raggiungibile",
      moduleOffline: (name, span) => `${name} non raggiungibile da ${span}`,
      moduleOfflineShort: (name) => `${name} non raggiungibile`,
      batteryLow: (name, pct) => `${name}: batteria scarica, ${pct}`,
      batteryCritical: (name, pct) => `${name}: batteria critica, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi critico: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi debole: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: segnale radio critico, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: segnale radio debole, ${dbm}`,
      pillNames: {
        ok: "Tutto OK",
        cloud_offline: "Nessun dato da Netatmo",
        station_offline: "Stazione non raggiungibile",
        module_offline: "Modulo non raggiungibile",
        battery_critical: "Batteria critica",
        battery_low: "Batteria scarica",
        wifi_critical: "Wi-Fi critico",
        wifi_weak: "Wi-Fi debole",
        radio_critical: "Segnale radio critico",
        radio_weak: "Segnale radio debole",
      },
      devNormal: "Connesso",
      devOffline: "Non raggiungibile",
      devUnknown: "Sconosciuto",
      seenAgo: (span) => `Visto ${span} fa`,
      silentFor: (span) => `Non raggiungibile da ${span}`,
      measuredAgo: (span) => `Misurato ${span} fa`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Stazione",
      kindNames: { station: "Stazione", outdoor: "Modulo esterno", indoor: "Modulo interno", rain: "Pluviometro", wind: "Anemometro" },
      wifi: "Wi-Fi",
      radio: "Collegamento radio",
      battery: "Batteria",
      today: "Oggi",
      lastHour: (v) => `ultima ora ${v}`,
      gusts: (v) => `raffiche ${v}`,
      cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
      detWifi: "Segnale Wi-Fi",
      detRadio: "Segnale radio",
      detBattery: "Batteria",
      detFirmware: "Firmware",
      detLastSeen: "Visto l'ultima volta",
      detLastMeasured: "Ultima misurazione",
      detSetup: "Installazione",
      detAnswer: "Ultima risposta",
      // ---- editor
      edStation: "Stazione",
      edStationHelp: "Quale stazione mostra la scheda. Vuoto prende la prima.",
      edStationFirst: "Prima stazione",
      edLayoutHelp: "Percorso: la strada che fanno i dati, da Internet attraverso la stazione fino a ogni modulo. Dispositivo: la stazione e i suoi moduli affiancati. Minimale: una riga con gli stati del percorso come simboli colorati.",
      edTitleHelp: "Vuoto mostra Netatmo.",
      edShowIcon: "Mostra il simbolo Netatmo",
      edShowIconHelp: "Il simbolo all'inizio della riga del titolo: il logo Netatmo, a meno che in Aspetto non ne sia impostato un altro.",
      edShowSublineHelp: "Quando la stazione ha misurato l'ultima volta, sotto il titolo.",
      edTapActionHelp: "Cosa fa un tocco sulla scheda. Predefinito: ogni parte apre la propria entità. Qualsiasi altra azione rende l'intera scheda un'unica area di tocco; il simbolo Netatmo mantiene la propria azione.",
      edOpenUi: "Il simbolo Netatmo apre Netatmo",
      edOpenUiHelp: "Un clic sul simbolo apre l'app web di Netatmo in una nuova scheda del browser.",
      edBlockRouteHelp: "Le parti del percorso, ognuna con il proprio interruttore. Un collegamento con il simbolo disattivato viene comunque disegnato come linea.",
      edShowInternetHelp: "Il simbolo Internet all'inizio: verde finché Netatmo fornisce i dati della stazione.",
      edShowWifiHelp: "Il Wi-Fi della stazione: barre del segnale tra Internet e stazione.",
      edShowRadioHelp: "Il collegamento radio tra la stazione e ogni modulo: barre del segnale.",
      edBlockDevicesHelp: "La stazione e ogni modulo, ognuno con il proprio interruttore.",
      edShowDeviceHelp: "Mostra questo modulo nella scheda, con tutto ciò che la scheda ne dice. Le frecce cambiano l'ordine.",
      edShowStationHelp: "Mostra la stazione nella scheda: il suo disegno, il suo riquadro delle misurazioni e i suoi dettagli.",
      edElCloud: "Riquadro di stato Netatmo",
      edElCloudHelp: "Il simbolo davanti a Netatmo nei riquadri di stato.",
      edCloudIconHelp: "Un qualsiasi simbolo MDI al suo posto.",
      edMoveUp: "Sposta su",
      edMoveDown: "Sposta giù",
      edShowCaptionsHelp: "Le parole e i valori accanto ai simboli: Internet, il segnale in dBm, la percentuale della batteria, quando un dispositivo è stato visto l'ultima volta.",
      edShowTexts: "Nomi e stati",
      edShowTextsHelp: "Accanto a ogni disegno il nome del dispositivo e quando è stato visto l'ultima volta.",
      edShowValues: "Misurazioni",
      edShowValuesHelp: "Un riquadro per dispositivo con ciò che misura in questo momento. Ogni valore apre la sua entità.",
      edShowStatusHelp: "Netatmo, la stazione e ogni modulo affiancati, ognuno con il suo stato di connessione e una riga di dettaglio.",
      edShowBatteryHelp: "La percentuale e la tensione della batteria di ogni modulo e il suo andamento nei giorni impostati qui sotto.",
      edBatteryDays: "Andamento della batteria",
      edBatteryDaysHelp: "Quanti giorni indietro copre il grafico della batteria.",
      edDays: "giorni",
      edShowDetailsHelp: "Un piè di pagina con un gruppo per dispositivo: segnale, batteria, firmware, visto l'ultima volta e ultima misurazione.",
      edElStatusHelp: "I quattro colori con cui viene disegnato ogni stato: i simboli e le linee del percorso, la pillola, i riquadri e la batteria.",
      edColorOkHelp: "Connesso, segnale e batteria a posto. Vuoto prende il verde del tema.",
      edColorWarnHelp: "Una batteria scarica e un segnale Wi-Fi o radio debole, secondo le soglie in Contenuto. Vuoto prende l'ambra del tema.",
      edColorBadHelp: "Nessun dato da Netatmo, stazione o modulo non raggiungibile, batteria o segnale critico. Vuoto prende il rosso del tema.",
      edColorUnknownHelp: "Ciò che non si può sapere finché Netatmo non fornisce dati o la stazione non è raggiungibile. Vuoto prende il grigio del tema.",
      edColorBrand: "Colore Netatmo",
      edColorBrandHelp: "Il colore del simbolo MDI. Vuoto mantiene l'arancione di Netatmo.",
      edIconHelp: "Un qualsiasi simbolo MDI al suo posto.",
      edElSublineHelp: "Quando la stazione ha misurato l'ultima volta.",
      edPillTextsHelp: "Il testo della pillola di stato per ogni stato - in Minimale il tooltip della riga. {name} sta per il modulo, {value} per il valore, {time} per la durata.",
      edPillTextHelp: "Vuoto mantiene il testo mostrato nel campo.",
      edElDevName: "Nomi dei dispositivi",
      edElDevNameHelp: "Il nome accanto a ogni disegno.",
      edElDevState: "Stati dei dispositivi",
      edElDevStateHelp: "Sotto il nome, quando il dispositivo è stato visto l'ultima volta.",
      edElValueLabel: "Etichette delle misurazioni",
      edElValueLabelHelp: "Il nome del dispositivo in alto in ogni riquadro delle misurazioni.",
      edElValueMain: "Misurazioni principali",
      edElValueMainHelp: "Il valore grande di ogni riquadro delle misurazioni.",
      edElValueSub: "Altre misurazioni",
      edElValueSubHelp: "La riga di valori più piccoli sotto di esso.",
      edElTileHelp: "La piccola intestazione di ogni riquadro di stato e la riga di dettaglio sotto il suo stato.",
      edElTileValueHelp: "Lo stato in ogni riquadro, come lo scrive Home Assistant: Connesso o Disconnesso.",
      edElBatteryLabelHelp: "La parola Batteria e il nome del modulo sopra il grafico.",
      edElBatteryVoltHelp: "La tensione accanto alla percentuale.",
      edElBatteryValueHelp: "La percentuale, in grande.",
      edElDetailsHelp: "I valori a destra nei dettagli.",
      edElDetailsHeadHelp: "I nomi dei dispositivi sopra i dettagli.",
      edElBatteryAxisYHelp: "Le percentuali a sinistra del grafico della batteria.",
      edElBatteryAxisXHelp: "La data di inizio e adesso sotto il grafico della batteria.",
      edElGraphHelp: "La linea del grafico della batteria: il suo spessore e il suo colore in ogni fascia.",
      edElDetailsLabelHelp: "I nomi a sinistra nei dettagli.",
      edElSymbol: "Simbolo Netatmo",
      edElSymbolHelp: "Il simbolo all'inizio della riga del titolo: il logo Netatmo, un simbolo MDI o una tua immagine, e la sua dimensione.",
      edElCaptionHelp: "Le parole e i valori accanto ai simboli: Internet, i segnali in dBm, la percentuale della batteria.",
      edElInternetHelp: "Il simbolo all'inizio del percorso in ogni stato, ognuno con il proprio colore e la propria dimensione.",
      edElWifiSymHelp: "Il simbolo del Wi-Fi della stazione in ogni fascia del suo segnale, ognuno con il proprio colore e la propria dimensione.",
      edElRadioSymHelp: "Il simbolo del collegamento radio di un modulo in ogni fascia del suo segnale, ognuno con il proprio colore e la propria dimensione.",
      edElBatterySymHelp: "Il simbolo della batteria di un modulo in ogni fascia, ognuno con il proprio colore e la propria dimensione.",
      edElLineHelp: "La linea tra le parti del percorso: il suo spessore, la sua opacità e il suo colore in ogni stato del collegamento.",
      edElDevSymHelp: "La dimensione del disegno in Percorso e Dispositivo, e il simbolo per ogni stato: nella riga minimale e davanti al nome in un riquadro.",
      edStateHelp: {
        internet_ok: "Il simbolo finché Netatmo fornisce i dati della stazione.",
        internet_bad: "Il simbolo finché Netatmo non fornisce dati.",
        internet_unknown: "Il simbolo finché non si sa ancora nulla.",
        wifi_off: "Il simbolo finché la stazione non è raggiungibile.",
        wifi_unknown: "Il simbolo finché Netatmo non fornisce dati e il segnale è quindi sconosciuto.",
        radio_off: "Il simbolo finché il modulo non è raggiungibile.",
        radio_unknown: "Il simbolo finché la stazione non è raggiungibile e il segnale del modulo è quindi sconosciuto.",
        battery_unknown: "Il simbolo finché non è noto alcun livello della batteria.",
        device: "Il simbolo finché il dispositivo è in questo stato: nella riga minimale e nei suoi riquadri.",
      },
      edBlockLimits: "Soglie",
      edBlockLimitsHelp: "Da quale valore un segnale è considerato debole o critico e una batteria scarica o critica. Determinano i colori, i simboli e lo stato.",
      edWifiWeak: "Wi-Fi debole sotto",
      edWifiWeakHelp: "Un segnale Wi-Fi della stazione sotto questo valore è considerato debole.",
      edWifiCritical: "Wi-Fi critico sotto",
      edWifiCriticalHelp: "Un segnale Wi-Fi della stazione sotto questo valore è considerato critico.",
      edRadioWeak: "Segnale radio debole sotto",
      edRadioWeakHelp: "Un segnale radio di un modulo sotto questo valore è considerato debole.",
      edRadioCritical: "Segnale radio critico sotto",
      edRadioCriticalHelp: "Un segnale radio di un modulo sotto questo valore è considerato critico.",
      edBatteryLow: "Batteria scarica sotto",
      edBatteryLowHelp: "Una batteria sotto questo valore è considerata scarica.",
      edBatteryCritical: "Batteria critica sotto",
      edBatteryCriticalHelp: "Una batteria sotto questo valore è considerata critica.",
      edIconSource: "Simbolo",
      edIconSourceHelp: "Il logo Netatmo, un simbolo MDI o una tua immagine.",
      iconSourceLogo: "Logo Netatmo",
      iconSourceMdi: "Simbolo MDI",
      iconSourceImage: "Immagine propria",
      edIconImage: "Immagine",
      edIconImageHelp: "L'indirizzo di un'immagine, oppure caricane una con il pulsante.",
      edIconStepHelp: "Il simbolo per questa fascia. Le fasce seguono le soglie in Contenuto.",
    },
    es: {
      title: "Netatmo",
      loading: "Cargando…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 día" : `${n} días`),
      ago: (span) => `hace ${span}`,
      now: "ahora",
      edPanelSettings: "Configuración",
      edPanelSettingsDesc: "General y contenido",
      edPanelLayout: "Diseño",
      edPanelLayoutDesc: "General, colores y fuentes, símbolos",
      edGroupGeneral: "General",
      edGroupContent: "Contenido",
      edGroupFonts: "Colores y fuentes",
      edGroupSymbols: "Símbolos",
      edLayout: "Formato",
      layoutRoute: "Recorrido",
      layoutDevice: "Dispositivo",
      layoutMinimal: "Mínimo",
      edTitle: "Título de la tarjeta",
      edHideTitle: "Ocultar",
      edHideTitleHelp: "Oculta el título, aunque arriba haya uno definido. El resto de la línea del título se mantiene.",
      edShowSubline: "Mostrar el subtítulo",
      edShowPill: "Mostrar el estado",
      edShowPillHelp: "La píldora con el estado general: Todo OK, o lo que falla.",
      edTapAction: "Comportamiento del toque",
      edBlockShow: "Bloques",
      edBlockShowHelp: "De qué se compone la tarjeta, de arriba abajo.",
      edBlockRoute: "Recorrido",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Enlace de radio",
      edBlockDevices: "Dispositivos",
      edShowCaptions: "Mostrar los datos adicionales",
      edShowStatus: "Recuadros de estado",
      edShowBattery: "Batería",
      edShowDetails: "Detalles",
      edElCardBg: "Fondo de la tarjeta",
      edElCardBgHelp: "Un color y una imagen propios detrás de toda la tarjeta.",
      edCardBgEnable: "Mostrar el fondo",
      edCardBgEnableHelp: "Dibuja el color y la imagen de abajo. Si está desactivado, la tarjeta conserva el fondo del tema.",
      edCardBgColor: "Color",
      edCardBgColorHelp: "Color de fondo de la tarjeta.",
      edCardBgImage: "Imagen",
      edCardBgImageHelp: "Sube una, o pega una URL o una ruta local. JPEG, PNG, GIF y WebP. Que sea pequeña: la tarjeta la espera en cada carga.",
      edCardBgImagePlaceholder: "p. ej. /local/mi-imagen.jpg",
      edCardBgUpload: "Subir imagen",
      edCardBgClear: "Quitar imagen",
      edCardBgSize: "Comportamiento de la imagen",
      edCardBgSizeHelp: "Cómo se ajusta la imagen a los bordes de la tarjeta.",
      edCardBgOpacity: "Opacidad",
      edCardBgOpacityHelp: "Cuánto se ven el color y la imagen, en porcentaje.",
      bgSizeCover: "Rellenar",
      bgSizeContain: "Ajustar",
      bgSizeAuto: "Tamaño real",
      bgSizeRepeat: "Repetir (mosaico)",
      edElStatus: "Colores de estado",
      edColorOk: "Todo bien",
      edColorWarn: "Advertencia",
      edColorBad: "Problema",
      edColorUnknown: "Desconocido",
      edElTitle: "Título de la tarjeta",
      edElTitleHelp: "El título de la tarjeta.",
      edIcon: "Símbolo",
      edElSubline: "Subtítulo",
      edElPill: "Píldora de estado",
      edElPillHelp: "La píldora a la derecha de la línea del título: Todo OK, o el problema.",
      edPillTexts: "Textos de estado",
      edElTile: "Etiquetas de los recuadros",
      edElTileValue: "Estados de los recuadros",
      edElBatteryLabel: "Etiqueta de la batería",
      edElBatteryVolt: "Voltaje de la batería",
      edElBatteryValue: "Cifra de la batería",
      edElDetails: "Valores de los detalles",
      edElDetailsHead: "Encabezados de los detalles",
      edElBatteryAxisY: "Eje Y del gráfico",
      edElBatteryAxisX: "Eje X del gráfico",
      edElGraph: "Gráfico de la batería",
      edElDetailsLabel: "Etiquetas de los detalles",
      edElCaption: "Datos adicionales",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Enlace de radio",
      edElBatterySym: "Batería",
      edElLine: "Línea de conexión",
      edLineWidth: "Grosor",
      edLineWidthHelp: "El grosor de la línea en píxeles.",
      edLineOpacity: "Opacidad",
      edLineOpacityHelp: "La intensidad de la línea, en porcentaje: un valor más bajo la deja en segundo plano tras los símbolos.",
      edDrawingSize: "Tamaño del dibujo",
      edDrawingSizeHelp: "La altura del dibujo, p. ej. 140px; la anchura se adapta. Vacío conserva el tamaño con que lo dibuja cada formato.",
      edStateConnected: "Conectado",
      edStateNotConnected: "No conectado",
      edStateNoConnection: "Sin conexión",
      edStateUnknown: "Desconocido",
      edLevelGood: "Buena",
      edLevelWeak: "Débil",
      edLevelFine: "Bien",
      edLevelLow: "Baja",
      edLevelCritical: "Crítica",
      edSymbolColor: "Color del símbolo",
      edSymbolColorHelp: "Sustituye el color predeterminado de este estado, tomado de los colores de estado en Diseño → General.",
      edSymbolSize: "Tamaño del símbolo",
      edSymbolSizeHelp: "P. ej. 24px. Vacío conserva el tamaño con que lo dibuja cada formato.",
      edStateTextColorHelp: "Color del texto en cada estado. Vacío: el del tema mientras todo va bien, los colores de estado en Diseño → General para una advertencia o un problema. Un color elegido los sustituye, y el texto deja de mostrar el estado.",
      edColor: "Color",
      edColorHelp: "Color del texto. Vacío conserva el del tema.",
      edPillColorHelp: "Un color de texto fijo para la píldora en cada estado: todo bien, advertencia y problema por igual. Sustituye para la píldora los colores de estado en Diseño → General, así que su texto deja de mostrar el estado; el fondo lo sigue mostrando. Vacío conserva los colores de estado.",
      edColorPlaceholder: "p. ej. #ff5722 o var(--my-red)",
      edFont: "Fuente",
      edFontHelp: "Tamaño de la fuente, y si va en negrita, cursiva, mayúsculas o subrayada.",
      edFontPlaceholder: "p. ej. 1.2em o 20px",
      edBold: "Negrita",
      edItalic: "Cursiva",
      edUppercase: "Mayúsculas",
      edUnderline: "Subrayado",
      edLetterSpacing: "Espaciado entre letras",
      edLetterSpacingHelp: "Espacio entre las letras. Vacío deja el espaciado propio de la fuente.",
      edLetterSpacingPlaceholder: "p. ej. 0.05em o 1px",
      presetDefault: "Predeterminado",
      presetPrimary: "Primario",
      presetAccent: "Acento",
      presetRed: "Rojo",
      presetPink: "Rosa",
      presetPurple: "Morado",
      presetDeepPurple: "Morado oscuro",
      presetIndigo: "Índigo",
      presetBlue: "Azul",
      presetLightBlue: "Azul claro",
      presetCyan: "Cian",
      presetTeal: "Verde azulado",
      presetGreen: "Verde",
      presetLightGreen: "Verde claro",
      presetLime: "Lima",
      presetYellow: "Amarillo",
      presetAmber: "Ámbar",
      presetOrange: "Naranja",
      presetDeepOrange: "Naranja oscuro",
      presetBrown: "Marrón",
      presetGrey: "Gris",
      presetBlueGrey: "Gris azulado",
      presetCustom: "Personalizado",
      noEntry: "No hay ninguna entrada de Netatmo Weather Station configurada.",
      entryGone: "La estación que muestra esta tarjeta ya no existe. Elige una en la configuración de la tarjeta.",
      failed: (e) => `No se pudo leer la estación: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Todo OK",
      cloudOff: (span) => `Sin datos de Netatmo desde hace ${span}`,
      cloudOffShort: "Sin datos de Netatmo",
      stationOffline: (span) => `Estación inaccesible desde hace ${span}`,
      stationOfflineShort: "Estación inaccesible",
      moduleOffline: (name, span) => `${name} inaccesible desde hace ${span}`,
      moduleOfflineShort: (name) => `${name} inaccesible`,
      batteryLow: (name, pct) => `${name}: batería baja, ${pct}`,
      batteryCritical: (name, pct) => `${name}: batería crítica, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi crítico: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi débil: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: señal de radio crítica, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: señal de radio débil, ${dbm}`,
      pillNames: {
        ok: "Todo OK",
        cloud_offline: "Sin datos de Netatmo",
        station_offline: "Estación inaccesible",
        module_offline: "Módulo inaccesible",
        battery_critical: "Batería crítica",
        battery_low: "Batería baja",
        wifi_critical: "Wi-Fi crítico",
        wifi_weak: "Wi-Fi débil",
        radio_critical: "Señal de radio crítica",
        radio_weak: "Señal de radio débil",
      },
      devNormal: "Conectado",
      devOffline: "Inaccesible",
      devUnknown: "Desconocido",
      seenAgo: (span) => `Visto hace ${span}`,
      silentFor: (span) => `Inaccesible desde hace ${span}`,
      measuredAgo: (span) => `Medido hace ${span}`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Estación",
      kindNames: { station: "Estación", outdoor: "Módulo exterior", indoor: "Módulo interior", rain: "Pluviómetro", wind: "Anemómetro" },
      wifi: "Wi-Fi",
      radio: "Enlace de radio",
      battery: "Batería",
      today: "Hoy",
      lastHour: (v) => `última hora ${v}`,
      gusts: (v) => `rachas ${v}`,
      cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
      detWifi: "Señal Wi-Fi",
      detRadio: "Señal de radio",
      detBattery: "Batería",
      detFirmware: "Firmware",
      detLastSeen: "Visto por última vez",
      detLastMeasured: "Última medición",
      detSetup: "Instalación",
      detAnswer: "Última respuesta",
      // ---- editor
      edStation: "Estación",
      edStationHelp: "Qué estación muestra la tarjeta. Vacío toma la primera.",
      edStationFirst: "Primera estación",
      edLayoutHelp: "Recorrido: el camino que siguen los datos, desde Internet a través de la estación hasta cada módulo. Dispositivo: la estación y sus módulos uno al lado del otro. Mínimo: una línea con los estados del recorrido como símbolos de colores.",
      edTitleHelp: "Vacío muestra Netatmo.",
      edShowIcon: "Mostrar el símbolo de Netatmo",
      edShowIconHelp: "El símbolo al principio de la línea del título: el logotipo de Netatmo, salvo que en Diseño se elija otro.",
      edShowSublineHelp: "Cuándo midió la estación por última vez, bajo el título.",
      edTapActionHelp: "Qué hace un toque en la tarjeta. Predeterminado: cada parte abre su propia entidad. Cualquier otra acción convierte toda la tarjeta en una sola zona táctil; el símbolo de Netatmo conserva su propia acción.",
      edOpenUi: "El símbolo de Netatmo abre Netatmo",
      edOpenUiHelp: "Un clic en el símbolo abre la aplicación web de Netatmo en una pestaña nueva.",
      edBlockRouteHelp: "Las partes del recorrido, cada una con su interruptor. Una conexión cuyo símbolo está desactivado se sigue dibujando como línea.",
      edShowInternetHelp: "El símbolo de Internet al principio: verde mientras Netatmo entrega los datos de la estación.",
      edShowWifiHelp: "El Wi-Fi de la estación: barras de señal entre Internet y la estación.",
      edShowRadioHelp: "El enlace de radio entre la estación y cada módulo: barras de señal.",
      edBlockDevicesHelp: "La estación y cada módulo, cada uno con su interruptor.",
      edShowDeviceHelp: "Muestra este módulo en la tarjeta, con todo lo que la tarjeta dice de él. Las flechas cambian el orden.",
      edShowStationHelp: "Muestra la estación en la tarjeta: su dibujo, su recuadro de mediciones y sus detalles.",
      edElCloud: "Recuadro de estado de Netatmo",
      edElCloudHelp: "El símbolo delante de Netatmo en los recuadros de estado.",
      edCloudIconHelp: "Cualquier símbolo MDI en su lugar.",
      edMoveUp: "Subir",
      edMoveDown: "Bajar",
      edShowCaptionsHelp: "Las palabras y cifras junto a los símbolos: Internet, la señal en dBm, el porcentaje de la batería, cuándo se vio un dispositivo por última vez.",
      edShowTexts: "Nombres y estados",
      edShowTextsHelp: "Junto a cada dibujo, el nombre del dispositivo y cuándo se vio por última vez.",
      edShowValues: "Mediciones",
      edShowValuesHelp: "Un recuadro por dispositivo con lo que mide ahora. Cada valor abre su entidad.",
      edShowStatusHelp: "Netatmo, la estación y cada módulo uno al lado del otro, cada uno con su estado de conexión y una línea de detalle.",
      edShowBatteryHelp: "El porcentaje y el voltaje de la batería de cada módulo, y su evolución durante los días indicados abajo.",
      edBatteryDays: "Evolución de la batería",
      edBatteryDaysHelp: "Cuántos días hacia atrás abarca el gráfico de la batería.",
      edDays: "días",
      edShowDetailsHelp: "Un pie de tarjeta con un grupo por dispositivo: señal, batería, firmware, visto por última vez y última medición.",
      edElStatusHelp: "Los cuatro colores con que se dibuja cada estado: los símbolos y las líneas del recorrido, la píldora, los recuadros y la batería.",
      edColorOkHelp: "Conectado, señal y batería bien. Vacío toma el verde del tema.",
      edColorWarnHelp: "Una batería baja y una señal Wi-Fi o de radio débil, según los umbrales en Contenido. Vacío toma el ámbar del tema.",
      edColorBadHelp: "Sin datos de Netatmo, estación o módulo inaccesible, y batería o señal crítica. Vacío toma el rojo del tema.",
      edColorUnknownHelp: "Lo que no se puede saber mientras Netatmo no entrega datos o la estación está inaccesible. Vacío toma el gris del tema.",
      edColorBrand: "Color de Netatmo",
      edColorBrandHelp: "El color del símbolo MDI. Vacío conserva el naranja de Netatmo.",
      edIconHelp: "Cualquier símbolo MDI en su lugar.",
      edElSublineHelp: "Cuándo midió la estación por última vez.",
      edPillTextsHelp: "El texto de la píldora de estado para cada estado; en Mínimo, la información emergente de la línea. {name} representa el módulo, {value} el valor y {time} la duración.",
      edPillTextHelp: "Vacío conserva el texto que se muestra en el campo.",
      edElDevName: "Nombres de los dispositivos",
      edElDevNameHelp: "El nombre junto a cada dibujo.",
      edElDevState: "Estados de los dispositivos",
      edElDevStateHelp: "Bajo el nombre, cuándo se vio el dispositivo por última vez.",
      edElValueLabel: "Etiquetas de las mediciones",
      edElValueLabelHelp: "El nombre del dispositivo en la parte superior de cada recuadro de mediciones.",
      edElValueMain: "Mediciones principales",
      edElValueMainHelp: "La cifra grande de cada recuadro de mediciones.",
      edElValueSub: "Otras mediciones",
      edElValueSubHelp: "La línea de cifras más pequeñas que hay debajo.",
      edElTileHelp: "El pequeño encabezado de cada recuadro de estado y la línea de detalle bajo su estado.",
      edElTileValueHelp: "El estado en cada recuadro, tal como lo escribe Home Assistant: Conectado o Desconectado.",
      edElBatteryLabelHelp: "La palabra Batería y el nombre del módulo sobre el gráfico.",
      edElBatteryVoltHelp: "El voltaje junto al porcentaje.",
      edElBatteryValueHelp: "El porcentaje, en grande.",
      edElDetailsHelp: "Los valores a la derecha de los detalles.",
      edElDetailsHeadHelp: "Los nombres de los dispositivos sobre los detalles.",
      edElBatteryAxisYHelp: "Los porcentajes a la izquierda del gráfico de la batería.",
      edElBatteryAxisXHelp: "La fecha de inicio y ahora bajo el gráfico de la batería.",
      edElGraphHelp: "La línea del gráfico de la batería: su grosor y su color en cada rango.",
      edElDetailsLabelHelp: "Los nombres a la izquierda de los detalles.",
      edElSymbol: "Símbolo de Netatmo",
      edElSymbolHelp: "El símbolo al principio de la línea del título: el logotipo de Netatmo, un símbolo MDI o una imagen propia, y su tamaño.",
      edElCaptionHelp: "Las palabras y cifras junto a los símbolos: Internet, las señales en dBm, el porcentaje de la batería.",
      edElInternetHelp: "El símbolo al principio del recorrido en cada estado, cada uno con su color y su tamaño.",
      edElWifiSymHelp: "El símbolo del Wi-Fi de la estación en cada rango de su señal, cada uno con su color y su tamaño.",
      edElRadioSymHelp: "El símbolo del enlace de radio de un módulo en cada rango de su señal, cada uno con su color y su tamaño.",
      edElBatterySymHelp: "El símbolo de la batería de un módulo en cada rango, cada uno con su color y su tamaño.",
      edElLineHelp: "La línea entre las partes del recorrido: su grosor, su opacidad y su color en cada estado de la conexión.",
      edElDevSymHelp: "El tamaño del dibujo en Recorrido y Dispositivo, y el símbolo para cada estado: en la línea mínima y delante del nombre en un recuadro.",
      edStateHelp: {
        internet_ok: "El símbolo mientras Netatmo entrega los datos de la estación.",
        internet_bad: "El símbolo mientras Netatmo no entrega datos.",
        internet_unknown: "El símbolo mientras aún no se sabe nada.",
        wifi_off: "El símbolo mientras la estación está inaccesible.",
        wifi_unknown: "El símbolo mientras Netatmo no entrega datos y, por tanto, no se conoce la señal.",
        radio_off: "El símbolo mientras el módulo está inaccesible.",
        radio_unknown: "El símbolo mientras la estación está inaccesible y, por tanto, no se conoce la señal del módulo.",
        battery_unknown: "El símbolo mientras no se conoce ningún nivel de batería.",
        device: "El símbolo mientras el dispositivo está en este estado: en la línea mínima y en sus recuadros.",
      },
      edBlockLimits: "Umbrales",
      edBlockLimitsHelp: "A partir de qué valor una señal se considera débil o crítica y una batería baja o crítica. Determinan los colores, los símbolos y el estado.",
      edWifiWeak: "Wi-Fi débil por debajo de",
      edWifiWeakHelp: "Una señal Wi-Fi de la estación por debajo de este valor se considera débil.",
      edWifiCritical: "Wi-Fi crítico por debajo de",
      edWifiCriticalHelp: "Una señal Wi-Fi de la estación por debajo de este valor se considera crítica.",
      edRadioWeak: "Señal de radio débil por debajo de",
      edRadioWeakHelp: "Una señal de radio de un módulo por debajo de este valor se considera débil.",
      edRadioCritical: "Señal de radio crítica por debajo de",
      edRadioCriticalHelp: "Una señal de radio de un módulo por debajo de este valor se considera crítica.",
      edBatteryLow: "Batería baja por debajo de",
      edBatteryLowHelp: "Una batería por debajo de este valor se considera baja.",
      edBatteryCritical: "Batería crítica por debajo de",
      edBatteryCriticalHelp: "Una batería por debajo de este valor se considera crítica.",
      edIconSource: "Símbolo",
      edIconSourceHelp: "El logotipo de Netatmo, un símbolo MDI o una imagen propia.",
      iconSourceLogo: "Logotipo de Netatmo",
      iconSourceMdi: "Símbolo MDI",
      iconSourceImage: "Imagen propia",
      edIconImage: "Imagen",
      edIconImageHelp: "La dirección de una imagen, o sube una con el botón.",
      edIconStepHelp: "El símbolo para este rango. Los rangos siguen los umbrales en Contenido.",
    },
    pt: {
      title: "Netatmo",
      loading: "A carregar…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dia" : `${n} dias`),
      ago: (span) => `há ${span}`,
      now: "agora",
      edPanelSettings: "Configuração",
      edPanelSettingsDesc: "Geral e conteúdo",
      edPanelLayout: "Aspeto",
      edPanelLayoutDesc: "Geral, cores e tipos de letra, símbolos",
      edGroupGeneral: "Geral",
      edGroupContent: "Conteúdo",
      edGroupFonts: "Cores e tipos de letra",
      edGroupSymbols: "Símbolos",
      edLayout: "Formato",
      layoutRoute: "Percurso",
      layoutDevice: "Dispositivo",
      layoutMinimal: "Mínimo",
      edTitle: "Título do cartão",
      edHideTitle: "Ocultar",
      edHideTitleHelp: "Oculta o título, mesmo que haja um definido acima. O resto da linha do título mantém-se.",
      edShowSubline: "Mostrar o subtítulo",
      edShowPill: "Mostrar o estado",
      edShowPillHelp: "A pílula com o estado geral: Tudo OK, ou o que está mal.",
      edTapAction: "Comportamento ao pressionar",
      edBlockShow: "Blocos",
      edBlockShowHelp: "De que é feito o cartão, de cima para baixo.",
      edBlockRoute: "Percurso",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Ligação rádio",
      edBlockDevices: "Dispositivos",
      edShowCaptions: "Mostrar as informações adicionais",
      edShowStatus: "Mosaicos de estado",
      edShowBattery: "Bateria",
      edShowDetails: "Detalhes",
      edElCardBg: "Fundo do cartão",
      edElCardBgHelp: "Uma cor e uma imagem à sua escolha por trás de todo o cartão.",
      edCardBgEnable: "Mostrar o fundo",
      edCardBgEnableHelp: "Desenha a cor e a imagem abaixo. Se estiver desligado, o cartão fica com o fundo do tema.",
      edCardBgColor: "Cor",
      edCardBgColorHelp: "Cor de fundo do cartão.",
      edCardBgImage: "Imagem",
      edCardBgImageHelp: "Carregue uma, ou cole um URL ou um caminho local. JPEG, PNG, GIF e WebP. Mantenha-a pequena: o cartão espera por ela em cada carregamento.",
      edCardBgImagePlaceholder: "p. ex. /local/a-minha-imagem.jpg",
      edCardBgUpload: "Carregar imagem",
      edCardBgClear: "Remover imagem",
      edCardBgSize: "Comportamento da imagem",
      edCardBgSizeHelp: "Como a imagem se ajusta aos limites do cartão.",
      edCardBgOpacity: "Opacidade",
      edCardBgOpacityHelp: "Quanto da cor e da imagem se vê, em percentagem.",
      bgSizeCover: "Preencher",
      bgSizeContain: "Ajustar",
      bgSizeAuto: "Tamanho real",
      bgSizeRepeat: "Repetir (mosaico)",
      edElStatus: "Cores de estado",
      edColorOk: "Tudo bem",
      edColorWarn: "Aviso",
      edColorBad: "Problema",
      edColorUnknown: "Desconhecido",
      edElTitle: "Título do cartão",
      edElTitleHelp: "O título do cartão.",
      edIcon: "Símbolo",
      edElSubline: "Subtítulo",
      edElPill: "Pílula de estado",
      edElPillHelp: "A pílula à direita na linha do título: Tudo OK, ou o problema.",
      edPillTexts: "Textos de estado",
      edElTile: "Legendas dos mosaicos",
      edElTileValue: "Estados dos mosaicos",
      edElBatteryLabel: "Legenda da bateria",
      edElBatteryVolt: "Tensão da bateria",
      edElBatteryValue: "Valor da bateria",
      edElDetails: "Valores dos detalhes",
      edElDetailsHead: "Títulos dos detalhes",
      edElBatteryAxisY: "Eixo Y do gráfico",
      edElBatteryAxisX: "Eixo X do gráfico",
      edElGraph: "Gráfico da bateria",
      edElDetailsLabel: "Legendas dos detalhes",
      edElCaption: "Informações adicionais",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Ligação rádio",
      edElBatterySym: "Bateria",
      edElLine: "Linha de ligação",
      edLineWidth: "Espessura",
      edLineWidthHelp: "A espessura da linha em píxeis.",
      edLineOpacity: "Opacidade",
      edLineOpacityHelp: "A intensidade da linha, em percentagem: um valor mais baixo deixa-a em segundo plano, atrás dos símbolos.",
      edDrawingSize: "Tamanho do desenho",
      edDrawingSizeHelp: "A altura do desenho, p. ex. 140px; a largura acompanha. Vazio mantém o tamanho com que cada formato o desenha.",
      edStateConnected: "Ligado",
      edStateNotConnected: "Não ligado",
      edStateNoConnection: "Sem ligação",
      edStateUnknown: "Desconhecido",
      edLevelGood: "Bom",
      edLevelWeak: "Fraco",
      edLevelFine: "Boa",
      edLevelLow: "Fraca",
      edLevelCritical: "Crítico",
      edSymbolColor: "Cor do símbolo",
      edSymbolColorHelp: "Substitui a cor predefinida deste estado, vinda das cores de estado em Aspeto → Geral.",
      edSymbolSize: "Tamanho do símbolo",
      edSymbolSizeHelp: "P. ex. 24px. Vazio mantém o tamanho com que cada formato o desenha.",
      edStateTextColorHelp: "Cor do texto em cada estado. Vazio: a do tema enquanto está tudo bem, as cores de estado em Aspeto → Geral para um aviso ou um problema. Uma cor escolhida substitui-as, e o texto deixa de mostrar o estado.",
      edColor: "Cor",
      edColorHelp: "Cor do texto. Vazio mantém a do tema.",
      edPillColorHelp: "Uma cor de texto fixa para a pílula em cada estado: tudo bem, aviso e problema por igual. Substitui, para a pílula, as cores de estado em Aspeto → Geral, pelo que o texto deixa de mostrar o estado; o fundo continua a mostrá-lo. Vazio mantém as cores de estado.",
      edColorPlaceholder: "p. ex. #ff5722 ou var(--my-red)",
      edFont: "Tipo de letra",
      edFontHelp: "Tamanho da letra, e se está em negrito, em itálico, em maiúsculas ou sublinhada.",
      edFontPlaceholder: "p. ex. 1.2em ou 20px",
      edBold: "Negrito",
      edItalic: "Itálico",
      edUppercase: "Maiúsculas",
      edUnderline: "Sublinhado",
      edLetterSpacing: "Espaçamento entre letras",
      edLetterSpacingHelp: "Espaço entre as letras. Vazio deixa o espaçamento próprio do tipo de letra.",
      edLetterSpacingPlaceholder: "p. ex. 0.05em ou 1px",
      presetDefault: "Predefinição",
      presetPrimary: "Primária",
      presetAccent: "Destaque",
      presetRed: "Vermelho",
      presetPink: "Rosa",
      presetPurple: "Roxo",
      presetDeepPurple: "Roxo-escuro",
      presetIndigo: "Índigo",
      presetBlue: "Azul",
      presetLightBlue: "Azul-claro",
      presetCyan: "Ciano",
      presetTeal: "Verde-azulado",
      presetGreen: "Verde",
      presetLightGreen: "Verde-claro",
      presetLime: "Lima",
      presetYellow: "Amarelo",
      presetAmber: "Âmbar",
      presetOrange: "Laranja",
      presetDeepOrange: "Laranja-escuro",
      presetBrown: "Castanho",
      presetGrey: "Cinzento",
      presetBlueGrey: "Cinzento-azulado",
      presetCustom: "Personalizada",
      noEntry: "Não está configurada nenhuma entrada de Netatmo Weather Station.",
      entryGone: "A estação que este cartão mostra já não existe. Escolha uma na configuração do cartão.",
      failed: (e) => `Não foi possível ler a estação: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Tudo OK",
      cloudOff: (span) => `Sem dados da Netatmo há ${span}`,
      cloudOffShort: "Sem dados da Netatmo",
      stationOffline: (span) => `Estação inacessível há ${span}`,
      stationOfflineShort: "Estação inacessível",
      moduleOffline: (name, span) => `${name} inacessível há ${span}`,
      moduleOfflineShort: (name) => `${name} inacessível`,
      batteryLow: (name, pct) => `${name}: bateria fraca, ${pct}`,
      batteryCritical: (name, pct) => `${name}: bateria crítica, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi crítico: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi fraco: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: sinal de rádio crítico, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: sinal de rádio fraco, ${dbm}`,
      pillNames: {
        ok: "Tudo OK",
        cloud_offline: "Sem dados da Netatmo",
        station_offline: "Estação inacessível",
        module_offline: "Módulo inacessível",
        battery_critical: "Bateria crítica",
        battery_low: "Bateria fraca",
        wifi_critical: "Wi-Fi crítico",
        wifi_weak: "Wi-Fi fraco",
        radio_critical: "Sinal de rádio crítico",
        radio_weak: "Sinal de rádio fraco",
      },
      devNormal: "Ligado",
      devOffline: "Inacessível",
      devUnknown: "Desconhecido",
      seenAgo: (span) => `Visto há ${span}`,
      silentFor: (span) => `Inacessível há ${span}`,
      measuredAgo: (span) => `Medido há ${span}`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Estação",
      kindNames: { station: "Estação", outdoor: "Módulo exterior", indoor: "Módulo interior", rain: "Pluviómetro", wind: "Anemómetro" },
      wifi: "Wi-Fi",
      radio: "Ligação rádio",
      battery: "Bateria",
      today: "Hoje",
      lastHour: (v) => `última hora ${v}`,
      gusts: (v) => `rajadas ${v}`,
      cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
      detWifi: "Sinal Wi-Fi",
      detRadio: "Sinal de rádio",
      detBattery: "Bateria",
      detFirmware: "Firmware",
      detLastSeen: "Visto pela última vez",
      detLastMeasured: "Última medição",
      detSetup: "Instalação",
      detAnswer: "Última resposta",
      // ---- editor
      edStation: "Estação",
      edStationHelp: "Que estação o cartão mostra. Vazio usa a primeira.",
      edStationFirst: "Primeira estação",
      edLayoutHelp: "Percurso: o caminho que os dados fazem, da Internet até cada módulo, passando pela estação. Dispositivo: a estação e os seus módulos lado a lado. Mínimo: uma linha com os estados do percurso como símbolos coloridos.",
      edTitleHelp: "Vazio mostra Netatmo.",
      edShowIcon: "Mostrar o símbolo Netatmo",
      edShowIconHelp: "O símbolo no início da linha do título: o logótipo da Netatmo, salvo se for escolhido outro em Aspeto.",
      edShowSublineHelp: "Quando a estação mediu pela última vez, por baixo do título.",
      edTapActionHelp: "O que faz um toque no cartão. Predefinição: cada parte abre a sua própria entidade. Qualquer outra ação torna o cartão inteiro numa única área de toque; o símbolo Netatmo mantém a sua própria ação.",
      edOpenUi: "O símbolo Netatmo abre a Netatmo",
      edOpenUiHelp: "Um clique no símbolo abre a aplicação web da Netatmo num novo separador.",
      edBlockRouteHelp: "As partes do percurso, cada uma com o seu interruptor. Uma ligação cujo símbolo está desligado continua a ser desenhada como linha.",
      edShowInternetHelp: "O símbolo da Internet no início: verde enquanto a Netatmo entrega os dados da estação.",
      edShowWifiHelp: "O Wi-Fi da estação: barras de sinal entre a Internet e a estação.",
      edShowRadioHelp: "A ligação rádio entre a estação e cada módulo: barras de sinal.",
      edBlockDevicesHelp: "A estação e cada módulo, cada um com o seu interruptor.",
      edShowDeviceHelp: "Mostra este módulo no cartão, com tudo o que o cartão diz sobre ele. As setas mudam a ordem.",
      edShowStationHelp: "Mostra a estação no cartão: o seu desenho, o seu mosaico de medições e os seus detalhes.",
      edElCloud: "Mosaico de estado Netatmo",
      edElCloudHelp: "O símbolo antes de Netatmo nos mosaicos de estado.",
      edCloudIconHelp: "Qualquer símbolo MDI no seu lugar.",
      edMoveUp: "Mover para cima",
      edMoveDown: "Mover para baixo",
      edShowCaptionsHelp: "As palavras e os valores ao lado dos símbolos: Internet, o sinal em dBm, a percentagem da bateria, quando um dispositivo foi visto pela última vez.",
      edShowTexts: "Nomes e estados",
      edShowTextsHelp: "Ao lado de cada desenho, o nome do dispositivo e quando foi visto pela última vez.",
      edShowValues: "Medições",
      edShowValuesHelp: "Um mosaico por dispositivo com o que ele mede neste momento. Cada valor abre a sua entidade.",
      edShowStatusHelp: "A Netatmo, a estação e cada módulo lado a lado, cada um com o seu estado de ligação e uma linha de detalhe.",
      edShowBatteryHelp: "A percentagem e a tensão da bateria de cada módulo, e a sua evolução ao longo dos dias definidos abaixo.",
      edBatteryDays: "Evolução da bateria",
      edBatteryDaysHelp: "Quantos dias para trás abrange o gráfico da bateria.",
      edDays: "dias",
      edShowDetailsHelp: "Um rodapé com um grupo por dispositivo: sinal, bateria, firmware, visto pela última vez e última medição.",
      edElStatusHelp: "As quatro cores em que cada estado é desenhado: os símbolos e as linhas do percurso, a pílula, os mosaicos e a bateria.",
      edColorOkHelp: "Ligado, sinal e bateria bons. Vazio usa o verde do tema.",
      edColorWarnHelp: "Uma bateria fraca e um sinal Wi-Fi ou de rádio fraco, segundo os limiares em Conteúdo. Vazio usa o âmbar do tema.",
      edColorBadHelp: "Sem dados da Netatmo, estação ou módulo inacessível, e bateria ou sinal crítico. Vazio usa o vermelho do tema.",
      edColorUnknownHelp: "O que não se pode saber enquanto a Netatmo não entrega dados ou a estação está inacessível. Vazio usa o cinzento do tema.",
      edColorBrand: "Cor Netatmo",
      edColorBrandHelp: "A cor do símbolo MDI. Vazio mantém o laranja da Netatmo.",
      edIconHelp: "Qualquer símbolo MDI no seu lugar.",
      edElSublineHelp: "Quando a estação mediu pela última vez.",
      edPillTextsHelp: "O texto da pílula de estado para cada estado; em Mínimo, a dica da linha. {name} representa o módulo, {value} o valor, {time} a duração.",
      edPillTextHelp: "Vazio mantém o texto mostrado no campo.",
      edElDevName: "Nomes dos dispositivos",
      edElDevNameHelp: "O nome ao lado de cada desenho.",
      edElDevState: "Estados dos dispositivos",
      edElDevStateHelp: "Por baixo do nome, quando o dispositivo foi visto pela última vez.",
      edElValueLabel: "Legendas das medições",
      edElValueLabelHelp: "O nome do dispositivo no topo de cada mosaico de medições.",
      edElValueMain: "Medições principais",
      edElValueMainHelp: "O valor grande de cada mosaico de medições.",
      edElValueSub: "Outras medições",
      edElValueSubHelp: "A linha de valores mais pequenos por baixo.",
      edElTileHelp: "O pequeno título de cada mosaico de estado e a linha de detalhe por baixo do seu estado.",
      edElTileValueHelp: "O estado em cada mosaico, tal como o Home Assistant o escreve: Ligado ou Desligado.",
      edElBatteryLabelHelp: "A palavra Bateria e o nome do módulo por cima do gráfico.",
      edElBatteryVoltHelp: "A tensão ao lado da percentagem.",
      edElBatteryValueHelp: "A percentagem, em grande.",
      edElDetailsHelp: "Os valores à direita nos detalhes.",
      edElDetailsHeadHelp: "Os nomes dos dispositivos por cima dos detalhes.",
      edElBatteryAxisYHelp: "As percentagens à esquerda do gráfico da bateria.",
      edElBatteryAxisXHelp: "A data de início e agora por baixo do gráfico da bateria.",
      edElGraphHelp: "A linha do gráfico da bateria: a sua espessura e a sua cor em cada gama.",
      edElDetailsLabelHelp: "Os nomes à esquerda nos detalhes.",
      edElSymbol: "Símbolo Netatmo",
      edElSymbolHelp: "O símbolo no início da linha do título: o logótipo da Netatmo, um símbolo MDI ou uma imagem sua, e o seu tamanho.",
      edElCaptionHelp: "As palavras e os valores ao lado dos símbolos: Internet, os sinais em dBm, a percentagem da bateria.",
      edElInternetHelp: "O símbolo no início do percurso em cada estado, cada um com a sua cor e o seu tamanho.",
      edElWifiSymHelp: "O símbolo do Wi-Fi da estação em cada gama do seu sinal, cada um com a sua cor e o seu tamanho.",
      edElRadioSymHelp: "O símbolo da ligação rádio de um módulo em cada gama do seu sinal, cada um com a sua cor e o seu tamanho.",
      edElBatterySymHelp: "O símbolo da bateria de um módulo em cada gama, cada um com a sua cor e o seu tamanho.",
      edElLineHelp: "A linha entre as partes do percurso: a sua espessura, a sua opacidade e a sua cor em cada estado da ligação.",
      edElDevSymHelp: "O tamanho do desenho em Percurso e Dispositivo, e o símbolo para cada estado: na linha mínima e antes do nome num mosaico.",
      edStateHelp: {
        internet_ok: "O símbolo enquanto a Netatmo entrega os dados da estação.",
        internet_bad: "O símbolo enquanto a Netatmo não entrega dados.",
        internet_unknown: "O símbolo enquanto ainda nada se sabe.",
        wifi_off: "O símbolo enquanto a estação está inacessível.",
        wifi_unknown: "O símbolo enquanto a Netatmo não entrega dados e, por isso, o sinal não é conhecido.",
        radio_off: "O símbolo enquanto o módulo está inacessível.",
        radio_unknown: "O símbolo enquanto a estação está inacessível e, por isso, o sinal do módulo não é conhecido.",
        battery_unknown: "O símbolo enquanto não se conhece nenhum nível de bateria.",
        device: "O símbolo enquanto o dispositivo está neste estado: na linha mínima e nos seus mosaicos.",
      },
      edBlockLimits: "Limiares",
      edBlockLimitsHelp: "A partir de que valor um sinal é considerado fraco ou crítico e uma bateria fraca ou crítica. Determinam as cores, os símbolos e o estado.",
      edWifiWeak: "Wi-Fi fraco abaixo de",
      edWifiWeakHelp: "Um sinal Wi-Fi da estação abaixo deste valor é considerado fraco.",
      edWifiCritical: "Wi-Fi crítico abaixo de",
      edWifiCriticalHelp: "Um sinal Wi-Fi da estação abaixo deste valor é considerado crítico.",
      edRadioWeak: "Sinal de rádio fraco abaixo de",
      edRadioWeakHelp: "Um sinal de rádio de um módulo abaixo deste valor é considerado fraco.",
      edRadioCritical: "Sinal de rádio crítico abaixo de",
      edRadioCriticalHelp: "Um sinal de rádio de um módulo abaixo deste valor é considerado crítico.",
      edBatteryLow: "Bateria fraca abaixo de",
      edBatteryLowHelp: "Uma bateria abaixo deste valor é considerada fraca.",
      edBatteryCritical: "Bateria crítica abaixo de",
      edBatteryCriticalHelp: "Uma bateria abaixo deste valor é considerada crítica.",
      edIconSource: "Símbolo",
      edIconSourceHelp: "O logótipo da Netatmo, um símbolo MDI ou uma imagem sua.",
      iconSourceLogo: "Logótipo Netatmo",
      iconSourceMdi: "Símbolo MDI",
      iconSourceImage: "Imagem própria",
      edIconImage: "Imagem",
      edIconImageHelp: "O endereço de uma imagem, ou carregue uma com o botão.",
      edIconStepHelp: "O símbolo para esta gama. As gamas seguem os limiares em Conteúdo.",
    },
    nl: {
      title: "Netatmo",
      loading: "Laden…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dag" : `${n} dagen`),
      ago: (span) => `${span} geleden`,
      now: "nu",
      edPanelSettings: "Instellingen",
      edPanelSettingsDesc: "Algemeen en inhoud",
      edPanelLayout: "Lay-out",
      edPanelLayoutDesc: "Algemeen, kleuren en lettertypen, symbolen",
      edGroupGeneral: "Algemeen",
      edGroupContent: "Inhoud",
      edGroupFonts: "Kleuren en lettertypen",
      edGroupSymbols: "Symbolen",
      edLayout: "Indeling",
      layoutRoute: "Route",
      layoutDevice: "Apparaat",
      layoutMinimal: "Minimaal",
      edTitle: "Kaarttitel",
      edHideTitle: "Verbergen",
      edHideTitleHelp: "Verbergt de titel, ook als er hierboven een is ingesteld. Al het andere op de titelregel blijft staan.",
      edShowSubline: "Ondertitel tonen",
      edShowPill: "Status tonen",
      edShowPillHelp: "Het label met de algemene status: Alles OK, of wat er mis is.",
      edTapAction: "Gedrag bij tikken",
      edBlockShow: "Blokken",
      edBlockShowHelp: "Waaruit de kaart bestaat, van boven naar beneden.",
      edBlockRoute: "Route",
      edShowInternet: "Internet",
      edShowWifi: "Wifi",
      edShowRadio: "Radioverbinding",
      edBlockDevices: "Apparaten",
      edShowCaptions: "Extra info tonen",
      edShowStatus: "Statustegels",
      edShowBattery: "Batterij",
      edShowDetails: "Details",
      edElCardBg: "Kaartachtergrond",
      edElCardBgHelp: "Een eigen kleur en een eigen afbeelding achter de hele kaart.",
      edCardBgEnable: "Achtergrond tonen",
      edCardBgEnableHelp: "Tekent de kleur en de afbeelding hieronder. Uit: de kaart houdt de achtergrond van het thema.",
      edCardBgColor: "Kleur",
      edCardBgColorHelp: "Achtergrondkleur van de kaart.",
      edCardBgImage: "Afbeelding",
      edCardBgImageHelp: "Upload er een, of plak een URL of een lokaal pad. JPEG, PNG, GIF en WebP. Houd het bestand klein: de kaart wacht er bij het laden telkens op.",
      edCardBgImagePlaceholder: "bijv. /local/mijn-afbeelding.jpg",
      edCardBgUpload: "Afbeelding uploaden",
      edCardBgClear: "Afbeelding verwijderen",
      edCardBgSize: "Gedrag van de afbeelding",
      edCardBgSizeHelp: "Hoe de afbeelding op de randen van de kaart aansluit.",
      edCardBgOpacity: "Dekking",
      edCardBgOpacityHelp: "Hoeveel van de kleur en de afbeelding zichtbaar is, in procent.",
      bgSizeCover: "Vullen (cover)",
      bgSizeContain: "Passend (contain)",
      bgSizeAuto: "Werkelijke grootte",
      bgSizeRepeat: "Herhalen (tegels)",
      edElStatus: "Statuskleuren",
      edColorOk: "Alles in orde",
      edColorWarn: "Waarschuwing",
      edColorBad: "Probleem",
      edColorUnknown: "Onbekend",
      edElTitle: "Kaarttitel",
      edElTitleHelp: "De titel van de kaart.",
      edIcon: "Symbool",
      edElSubline: "Ondertitel",
      edElPill: "Statuslabel",
      edElPillHelp: "Het label rechts op de titelregel: Alles OK, of het probleem.",
      edPillTexts: "Statusteksten",
      edElTile: "Tegellabels",
      edElTileValue: "Tegelstatussen",
      edElBatteryLabel: "Batterijlabel",
      edElBatteryVolt: "Batterijspanning",
      edElBatteryValue: "Batterijwaarde",
      edElDetails: "Detailwaarden",
      edElDetailsHead: "Detailkoppen",
      edElBatteryAxisY: "Y-as van de grafiek",
      edElBatteryAxisX: "X-as van de grafiek",
      edElGraph: "Batterijgrafiek",
      edElDetailsLabel: "Detaillabels",
      edElCaption: "Extra info",
      edElInternet: "Internet",
      edElWifiSym: "Wifi",
      edElRadioSym: "Radioverbinding",
      edElBatterySym: "Batterij",
      edElLine: "Verbindingslijn",
      edLineWidth: "Dikte",
      edLineWidthHelp: "De dikte van de lijn in pixels.",
      edLineOpacity: "Dekking",
      edLineOpacityHelp: "Hoe sterk de lijn zichtbaar is, in procent: lager laat hem achter de symbolen terugwijken.",
      edDrawingSize: "Grootte van de tekening",
      edDrawingSizeHelp: "De hoogte van de tekening, bijv. 140px; de breedte volgt. Leeg houdt de grootte van de gekozen indeling aan.",
      edStateConnected: "Verbonden",
      edStateNotConnected: "Niet verbonden",
      edStateNoConnection: "Geen verbinding",
      edStateUnknown: "Onbekend",
      edLevelGood: "Goed",
      edLevelWeak: "Zwak",
      edLevelFine: "In orde",
      edLevelLow: "Laag",
      edLevelCritical: "Kritiek",
      edSymbolColor: "Symboolkleur",
      edSymbolColorHelp: "Vervangt voor deze status de standaardkleur uit de statuskleuren onder Lay-out → Algemeen.",
      edSymbolSize: "Symboolgrootte",
      edSymbolSizeHelp: "Bijv. 24px. Leeg houdt de grootte van de gekozen indeling aan.",
      edStateTextColorHelp: "Tekstkleur in elke status. Leeg: die van het thema zolang alles in orde is, de statuskleuren onder Lay-out → Algemeen bij een waarschuwing of een probleem. Een eigen kleur vervangt ze, dus de tekst toont de status dan niet meer.",
      edColor: "Kleur",
      edColorHelp: "Tekstkleur. Leeg houdt die van het thema aan.",
      edPillColorHelp: "Eén vaste tekstkleur voor het label in elke status - alles in orde, waarschuwing en probleem. Ze vervangt voor het label de statuskleuren onder Lay-out → Algemeen, dus de tekst toont de status niet meer; de achtergrond nog wel. Leeg houdt de statuskleuren aan.",
      edColorPlaceholder: "bijv. #ff5722 of var(--my-red)",
      edFont: "Lettertype",
      edFontHelp: "Lettergrootte, en of de tekst vet, cursief, in hoofdletters of onderstreept is.",
      edFontPlaceholder: "bijv. 1.2em of 20px",
      edBold: "Vet",
      edItalic: "Cursief",
      edUppercase: "Hoofdletters",
      edUnderline: "Onderstreept",
      edLetterSpacing: "Letterafstand",
      edLetterSpacingHelp: "Ruimte tussen de letters. Leeg houdt de afstand van het lettertype zelf aan.",
      edLetterSpacingPlaceholder: "bijv. 0.05em of 1px",
      presetDefault: "Standaard",
      presetPrimary: "Primair",
      presetAccent: "Accent",
      presetRed: "Rood",
      presetPink: "Roze",
      presetPurple: "Paars",
      presetDeepPurple: "Donkerpaars",
      presetIndigo: "Indigo",
      presetBlue: "Blauw",
      presetLightBlue: "Lichtblauw",
      presetCyan: "Cyaan",
      presetTeal: "Blauwgroen",
      presetGreen: "Groen",
      presetLightGreen: "Lichtgroen",
      presetLime: "Limoen",
      presetYellow: "Geel",
      presetAmber: "Amber",
      presetOrange: "Oranje",
      presetDeepOrange: "Donkeroranje",
      presetBrown: "Bruin",
      presetGrey: "Grijs",
      presetBlueGrey: "Blauwgrijs",
      presetCustom: "Aangepast",
      noEntry: "Netatmo Weather Station is niet ingesteld.",
      entryGone: "Het station van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.",
      failed: (e) => `Het station kon niet worden uitgelezen: ${e}`,
      allFine: "Alles OK",
      cloudOff: (span) => `Al ${span} geen gegevens van Netatmo`,
      cloudOffShort: "Geen gegevens van Netatmo",
      stationOffline: (span) => `Station al ${span} niet bereikbaar`,
      stationOfflineShort: "Station niet bereikbaar",
      moduleOffline: (name, span) => `${name} al ${span} niet bereikbaar`,
      moduleOfflineShort: (name) => `${name} niet bereikbaar`,
      batteryLow: (name, pct) => `${name}: batterij laag, ${pct}`,
      batteryCritical: (name, pct) => `${name}: batterij kritiek, ${pct}`,
      wifiCritical: (dbm) => `Wifi kritiek: ${dbm}`,
      wifiWeak: (dbm) => `Wifi zwak: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: radiosignaal kritiek, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: radiosignaal zwak, ${dbm}`,
      pillNames: {
        ok: "Alles OK",
        cloud_offline: "Geen gegevens van Netatmo",
        station_offline: "Station niet bereikbaar",
        module_offline: "Module niet bereikbaar",
        battery_critical: "Batterij kritiek",
        battery_low: "Batterij laag",
        wifi_critical: "Wifi kritiek",
        wifi_weak: "Wifi zwak",
        radio_critical: "Radiosignaal kritiek",
        radio_weak: "Radiosignaal zwak",
      },
      devNormal: "Verbonden",
      devOffline: "Niet bereikbaar",
      devUnknown: "Onbekend",
      seenAgo: (span) => `${span} geleden gezien`,
      silentFor: (span) => `Al ${span} niet bereikbaar`,
      measuredAgo: (span) => `${span} geleden gemeten`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Station",
      kindNames: { station: "Station", outdoor: "Buitenmodule", indoor: "Binnenmodule", rain: "Regenmeter", wind: "Windmeter" },
      wifi: "Wifi",
      radio: "Radioverbinding",
      battery: "Batterij",
      today: "Vandaag",
      lastHour: (v) => `afgelopen uur ${v}`,
      gusts: (v) => `windstoten ${v}`,
      cardinals: ["N", "NNO", "NO", "ONO", "O", "OZO", "ZO", "ZZO", "Z", "ZZW", "ZW", "WZW", "W", "WNW", "NW", "NNW"],
      detWifi: "Wifi-signaal",
      detRadio: "Radiosignaal",
      detBattery: "Batterij",
      detFirmware: "Firmware",
      detLastSeen: "Laatst gezien",
      detLastMeasured: "Laatste meting",
      detSetup: "Ingesteld",
      detAnswer: "Laatste antwoord",
      edStation: "Station",
      edStationHelp: "Welk station de kaart toont. Leeg neemt het eerste.",
      edStationFirst: "Eerste station",
      edLayoutHelp: "Route: de weg die de gegevens afleggen, van internet via het station naar elke module. Apparaat: het station en zijn modules naast elkaar. Minimaal: één regel met de statussen van de route als gekleurde symbolen.",
      edTitleHelp: "Leeg toont Netatmo.",
      edShowIcon: "Netatmo-symbool tonen",
      edShowIconHelp: "Het symbool aan het begin van de titelregel: het Netatmo-logo, tenzij onder Lay-out een ander is ingesteld.",
      edShowSublineHelp: "Wanneer het station voor het laatst heeft gemeten, onder de titel.",
      edTapActionHelp: "Wat een tik op de kaart doet. Standaard: elk onderdeel opent zijn eigen entiteit. Elke andere actie maakt van de hele kaart één tikvlak; het Netatmo-symbool houdt zijn eigen actie.",
      edOpenUi: "Netatmo-symbool opent Netatmo",
      edOpenUiHelp: "Een klik op het symbool opent de webapp van Netatmo in een nieuw tabblad.",
      edBlockRouteHelp: "De onderdelen van de route, elk met een eigen schakelaar. Een verbinding waarvan het symbool uit staat, wordt nog steeds als lijn getekend.",
      edShowInternetHelp: "Het internetsymbool aan het begin: groen zolang Netatmo de gegevens van het station levert.",
      edShowWifiHelp: "De wifi van het station: signaalbalkjes tussen internet en station.",
      edShowRadioHelp: "De radioverbinding tussen het station en elke module: signaalbalkjes.",
      edBlockDevicesHelp: "Het station en elke module, elk met een eigen schakelaar.",
      edShowDeviceHelp: "Toont deze module op de kaart, met alles wat de kaart erover vermeldt. De pijlen wijzigen de volgorde.",
      edShowStationHelp: "Toont het station op de kaart: de tekening, de meetwaardetegel en de details.",
      edElCloud: "Netatmo-statustegel",
      edElCloudHelp: "Het symbool vóór Netatmo in de statustegels.",
      edCloudIconHelp: "Een willekeurig MDI-symbool in plaats daarvan.",
      edMoveUp: "Omhoog",
      edMoveDown: "Omlaag",
      edShowCaptionsHelp: "De woorden en cijfers naast de symbolen: Internet, het signaal in dBm, het batterijpercentage, wanneer een apparaat voor het laatst is gezien.",
      edShowTexts: "Namen en statussen",
      edShowTextsHelp: "Naast elke tekening de naam van het apparaat en wanneer het voor het laatst is gezien.",
      edShowValues: "Meetwaarden",
      edShowValuesHelp: "Eén tegel per apparaat met wat het nu meet. Elke waarde opent haar entiteit.",
      edShowStatusHelp: "Netatmo, het station en elke module naast elkaar, elk met de verbindingsstatus en een detailregel.",
      edShowBatteryHelp: "Het batterijpercentage van elke module, de spanning en het verloop over de hieronder ingestelde dagen.",
      edBatteryDays: "Batterijverloop",
      edBatteryDaysHelp: "Hoeveel dagen de batterijgrafiek teruggaat.",
      edDays: "dagen",
      edShowDetailsHelp: "Een voettekst met één groep per apparaat: signaal, batterij, firmware, laatst gezien en laatste meting.",
      edElStatusHelp: "De vier kleuren waarin elke status wordt getekend: de symbolen en lijnen van de route, het label, de tegels en de batterij.",
      edColorOkHelp: "Verbonden, signaal en batterij in orde. Leeg neemt het groen van het thema.",
      edColorWarnHelp: "Een lage batterij en een zwak wifi- of radiosignaal, volgens de drempelwaarden onder Inhoud. Leeg neemt het amber van het thema.",
      edColorBadHelp: "Geen gegevens van Netatmo, het station of een module niet bereikbaar, en een kritieke batterij of een kritiek signaal. Leeg neemt het rood van het thema.",
      edColorUnknownHelp: "Wat niet bekend kan zijn zolang Netatmo niet levert of het station niet bereikbaar is. Leeg neemt het grijs van het thema.",
      edColorBrand: "Netatmo-kleur",
      edColorBrandHelp: "De kleur van het MDI-symbool. Leeg houdt het oranje van Netatmo aan.",
      edIconHelp: "Een willekeurig MDI-symbool in plaats daarvan.",
      edElSublineHelp: "Wanneer het station voor het laatst heeft gemeten.",
      edPillTextsHelp: "De tekst van het statuslabel voor elke status - bij Minimaal de tooltip van de regel. {name} staat voor de module, {value} voor de waarde, {time} voor hoe lang.",
      edPillTextHelp: "Leeg houdt de tekst aan die in het veld staat.",
      edElDevName: "Apparaatnamen",
      edElDevNameHelp: "De naam naast elke tekening.",
      edElDevState: "Apparaatstatussen",
      edElDevStateHelp: "Onder de naam, wanneer het apparaat voor het laatst is gezien.",
      edElValueLabel: "Meetwaardelabels",
      edElValueLabelHelp: "De naam van het apparaat boven in elke meetwaardetegel.",
      edElValueMain: "Hoofdmeetwaarden",
      edElValueMainHelp: "De grote waarde van elke meetwaardetegel.",
      edElValueSub: "Overige meetwaarden",
      edElValueSubHelp: "De regel met kleinere waarden daaronder.",
      edElTileHelp: "De kleine kop van elke statustegel en de detailregel onder de status.",
      edElTileValueHelp: "De status in elke tegel, zoals Home Assistant die schrijft: Verbonden of Verbroken.",
      edElBatteryLabelHelp: "Het woord Batterij en de naam van de module boven de grafiek.",
      edElBatteryVoltHelp: "De spanning naast het percentage.",
      edElBatteryValueHelp: "Het percentage, groot.",
      edElDetailsHelp: "De waarden rechts in de details.",
      edElDetailsHeadHelp: "De apparaatnamen boven de details.",
      edElBatteryAxisYHelp: "De percentages links van de batterijgrafiek.",
      edElBatteryAxisXHelp: "De begindatum en nu onder de batterijgrafiek.",
      edElGraphHelp: "De lijn van de batterijgrafiek: de dikte en de kleur in elk bereik.",
      edElDetailsLabelHelp: "De namen links in de details.",
      edElSymbol: "Netatmo-symbool",
      edElSymbolHelp: "Het symbool aan het begin van de titelregel: het Netatmo-logo, een MDI-symbool of een eigen afbeelding, en de grootte ervan.",
      edElCaptionHelp: "De woorden en cijfers naast de symbolen: Internet, de signalen in dBm, het batterijpercentage.",
      edElInternetHelp: "Het symbool aan het begin van de route in elke status, elk met een eigen kleur en grootte.",
      edElWifiSymHelp: "Het symbool van de wifi van het station in elk bereik van het signaal, elk met een eigen kleur en grootte.",
      edElRadioSymHelp: "Het symbool van de radioverbinding van een module in elk bereik van het signaal, elk met een eigen kleur en grootte.",
      edElBatterySymHelp: "Het batterijsymbool van een module in elk bereik, elk met een eigen kleur en grootte.",
      edElLineHelp: "De lijn tussen de onderdelen van de route: de dikte, de dekking en de kleur in elke status van de verbinding.",
      edElDevSymHelp: "De grootte van de tekening in Route en Apparaat, en het symbool voor elke status: in de minimale regel en vóór de naam in een tegel.",
      edStateHelp: {
        internet_ok: "Het symbool zolang Netatmo de gegevens van het station levert.",
        internet_bad: "Het symbool zolang Netatmo niet levert.",
        internet_unknown: "Het symbool zolang er nog niets bekend is.",
        wifi_off: "Het symbool zolang het station niet bereikbaar is.",
        wifi_unknown: "Het symbool zolang Netatmo niet levert en het signaal dus niet bekend is.",
        radio_off: "Het symbool zolang de module niet bereikbaar is.",
        radio_unknown: "Het symbool zolang het station niet bereikbaar is en het signaal van de module dus niet bekend is.",
        battery_unknown: "Het symbool zolang er geen batterijniveau bekend is.",
        device: "Het symbool zolang het apparaat in deze status is: in de minimale regel en in zijn tegels.",
      },
      edBlockLimits: "Drempelwaarden",
      edBlockLimitsHelp: "Vanaf welke waarde een signaal als zwak of kritiek geldt en een batterij als laag of kritiek. Ze bepalen de kleuren, de symbolen en de status.",
      edWifiWeak: "Wifi zwak onder",
      edWifiWeakHelp: "Een wifi-signaal van het station onder deze waarde geldt als zwak.",
      edWifiCritical: "Wifi kritiek onder",
      edWifiCriticalHelp: "Een wifi-signaal van het station onder deze waarde geldt als kritiek.",
      edRadioWeak: "Radiosignaal zwak onder",
      edRadioWeakHelp: "Een radiosignaal van een module onder deze waarde geldt als zwak.",
      edRadioCritical: "Radiosignaal kritiek onder",
      edRadioCriticalHelp: "Een radiosignaal van een module onder deze waarde geldt als kritiek.",
      edBatteryLow: "Batterij laag onder",
      edBatteryLowHelp: "Een batterij onder deze waarde geldt als laag.",
      edBatteryCritical: "Batterij kritiek onder",
      edBatteryCriticalHelp: "Een batterij onder deze waarde geldt als kritiek.",
      edIconSource: "Symbool",
      edIconSourceHelp: "Het Netatmo-logo, een MDI-symbool of een eigen afbeelding.",
      iconSourceLogo: "Netatmo-logo",
      iconSourceMdi: "MDI-symbool",
      iconSourceImage: "Eigen afbeelding",
      edIconImage: "Afbeelding",
      edIconImageHelp: "Het adres van een afbeelding, of upload er een met de knop.",
      edIconStepHelp: "Het symbool voor dit bereik. De bereiken volgen de drempelwaarden onder Inhoud.",
    },
    sv: {
      title: "Netatmo",
      loading: "Laddar…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dag" : `${n} dagar`),
      ago: (span) => `för ${span} sedan`,
      now: "nu",
      edPanelSettings: "Inställningar",
      edPanelSettingsDesc: "Allmänt och innehåll",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "Allmänt, färger och typsnitt, symboler",
      edGroupGeneral: "Allmänt",
      edGroupContent: "Innehåll",
      edGroupFonts: "Färger och typsnitt",
      edGroupSymbols: "Symboler",
      edLayout: "Format",
      layoutRoute: "Rutt",
      layoutDevice: "Enhet",
      layoutMinimal: "Minimal",
      edTitle: "Kortets rubrik",
      edHideTitle: "Dölj",
      edHideTitleHelp: "Döljer rubriken, även om en är angiven ovan. Allt annat på rubrikraden står kvar.",
      edShowSubline: "Visa underrubriken",
      edShowPill: "Visa statusen",
      edShowPillHelp: "Brickan med det samlade läget: Allt OK, eller vad som är fel.",
      edTapAction: "Beteende vid tryck",
      edBlockShow: "Block",
      edBlockShowHelp: "Vad kortet består av, uppifrån och ned.",
      edBlockRoute: "Rutt",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Radiolänk",
      edBlockDevices: "Enheter",
      edShowCaptions: "Visa extrauppgifterna",
      edShowStatus: "Statusrutor",
      edShowBattery: "Batteri",
      edShowDetails: "Detaljer",
      edElCardBg: "Kortets bakgrund",
      edElCardBgHelp: "En egen färg och en egen bild bakom hela kortet.",
      edCardBgEnable: "Visa bakgrund",
      edCardBgEnableHelp: "Ritar färgen och bilden nedan. Av: kortet behåller bakgrunden från temat.",
      edCardBgColor: "Färg",
      edCardBgColorHelp: "Kortets bakgrundsfärg.",
      edCardBgImage: "Bild",
      edCardBgImageHelp: "Ladda upp en, eller klistra in en URL eller en lokal sökväg. JPEG, PNG, GIF och WebP. Håll den liten: kortet väntar på den vid varje laddning.",
      edCardBgImagePlaceholder: "t.ex. /local/min-bild.jpg",
      edCardBgUpload: "Ladda upp bild",
      edCardBgClear: "Ta bort bild",
      edCardBgSize: "Bildens beteende",
      edCardBgSizeHelp: "Hur bilden möter kortets kanter.",
      edCardBgOpacity: "Genomskinlighet",
      edCardBgOpacityHelp: "Hur mycket av färgen och bilden som syns, i procent.",
      bgSizeCover: "Fyll (cover)",
      bgSizeContain: "Anpassa (contain)",
      bgSizeAuto: "Verklig storlek",
      bgSizeRepeat: "Upprepa (sida vid sida)",
      edElStatus: "Statusfärger",
      edColorOk: "Allt bra",
      edColorWarn: "Varning",
      edColorBad: "Problem",
      edColorUnknown: "Okänt",
      edElTitle: "Kortets rubrik",
      edElTitleHelp: "Kortets rubrik.",
      edIcon: "Symbol",
      edElSubline: "Underrubrik",
      edElPill: "Statusbricka",
      edElPillHelp: "Brickan till höger på rubrikraden: Allt OK, eller problemet.",
      edPillTexts: "Statustexter",
      edElTile: "Rutornas etiketter",
      edElTileValue: "Rutornas tillstånd",
      edElBatteryLabel: "Batterietikett",
      edElBatteryVolt: "Batterispänning",
      edElBatteryValue: "Batterivärde",
      edElDetails: "Detaljvärden",
      edElDetailsHead: "Detaljrubriker",
      edElBatteryAxisY: "Grafens y-axel",
      edElBatteryAxisX: "Grafens x-axel",
      edElGraph: "Batterigraf",
      edElDetailsLabel: "Detaljetiketter",
      edElCaption: "Extrauppgifter",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Radiolänk",
      edElBatterySym: "Batteri",
      edElLine: "Förbindelselinje",
      edLineWidth: "Tjocklek",
      edLineWidthHelp: "Linjens tjocklek i pixlar.",
      edLineOpacity: "Genomskinlighet",
      edLineOpacityHelp: "Hur starkt linjen syns, i procent: lägre låter den träda tillbaka bakom symbolerna.",
      edDrawingSize: "Teckningens storlek",
      edDrawingSizeHelp: "Teckningens höjd, t.ex. 140px; bredden följer med. Tomt behåller storleken som varje format ritar den i.",
      edStateConnected: "Ansluten",
      edStateNotConnected: "Inte ansluten",
      edStateNoConnection: "Ingen anslutning",
      edStateUnknown: "Okänd",
      edLevelGood: "Bra",
      edLevelWeak: "Svag",
      edLevelFine: "OK",
      edLevelLow: "Låg",
      edLevelCritical: "Kritisk",
      edSymbolColor: "Symbolfärg",
      edSymbolColorHelp: "Ersätter det här tillståndets standardfärg från statusfärgerna under Layout → Allmänt.",
      edSymbolSize: "Symbolstorlek",
      edSymbolSizeHelp: "T.ex. 24px. Tomt behåller storleken som varje format ritar den i.",
      edStateTextColorHelp: "Textfärg i alla tillstånd. Tomt: temats färg så länge allt är bra, statusfärgerna under Layout → Allmänt vid en varning eller ett problem. En egen färg ersätter dem, så texten visar inte längre tillståndet.",
      edColor: "Färg",
      edColorHelp: "Textfärg. Tomt behåller temats.",
      edPillColorHelp: "En fast textfärg för brickan i alla tillstånd - allt bra, varning och problem. Den ersätter statusfärgerna under Layout → Allmänt för brickan, så texten visar inte längre tillståndet; bakgrunden gör det fortfarande. Tomt behåller statusfärgerna.",
      edColorPlaceholder: "t.ex. #ff5722 eller var(--my-red)",
      edFont: "Typsnitt",
      edFontHelp: "Teckenstorlek, och om texten är fet, kursiv, i versaler eller understruken.",
      edFontPlaceholder: "t.ex. 1.2em eller 20px",
      edBold: "Fet",
      edItalic: "Kursiv",
      edUppercase: "Versaler",
      edUnderline: "Understruken",
      edLetterSpacing: "Teckenavstånd",
      edLetterSpacingHelp: "Avståndet mellan bokstäverna. Tomt behåller typsnittets eget avstånd.",
      edLetterSpacingPlaceholder: "t.ex. 0.05em eller 1px",
      presetDefault: "Standard",
      presetPrimary: "Primär",
      presetAccent: "Accent",
      presetRed: "Röd",
      presetPink: "Rosa",
      presetPurple: "Lila",
      presetDeepPurple: "Mörklila",
      presetIndigo: "Indigo",
      presetBlue: "Blå",
      presetLightBlue: "Ljusblå",
      presetCyan: "Cyan",
      presetTeal: "Blågrön",
      presetGreen: "Grön",
      presetLightGreen: "Ljusgrön",
      presetLime: "Lime",
      presetYellow: "Gul",
      presetAmber: "Bärnsten",
      presetOrange: "Orange",
      presetDeepOrange: "Mörkorange",
      presetBrown: "Brun",
      presetGrey: "Grå",
      presetBlueGrey: "Blågrå",
      presetCustom: "Anpassad",
      noEntry: "Netatmo Weather Station är inte konfigurerad.",
      entryGone: "Stationen som det här kortet visar finns inte längre. Välj en i kortets inställningar.",
      failed: (e) => `Stationen kunde inte läsas: ${e}`,
      allFine: "Allt OK",
      cloudOff: (span) => `Inga data från Netatmo på ${span}`,
      cloudOffShort: "Inga data från Netatmo",
      stationOffline: (span) => `Stationen inte nåbar på ${span}`,
      stationOfflineShort: "Stationen inte nåbar",
      moduleOffline: (name, span) => `${name} inte nåbar på ${span}`,
      moduleOfflineShort: (name) => `${name} inte nåbar`,
      batteryLow: (name, pct) => `${name}: batteri lågt, ${pct}`,
      batteryCritical: (name, pct) => `${name}: batteri kritiskt, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi kritiskt: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi svagt: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: radiosignal kritisk, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: radiosignal svag, ${dbm}`,
      pillNames: {
        ok: "Allt OK",
        cloud_offline: "Inga data från Netatmo",
        station_offline: "Stationen inte nåbar",
        module_offline: "Modulen inte nåbar",
        battery_critical: "Batteri kritiskt",
        battery_low: "Batteri lågt",
        wifi_critical: "Wi-Fi kritiskt",
        wifi_weak: "Wi-Fi svagt",
        radio_critical: "Radiosignal kritisk",
        radio_weak: "Radiosignal svag",
      },
      devNormal: "Ansluten",
      devOffline: "Inte nåbar",
      devUnknown: "Okänd",
      seenAgo: (span) => `Sedd för ${span} sedan`,
      silentFor: (span) => `Inte nåbar på ${span}`,
      measuredAgo: (span) => `Uppmätt för ${span} sedan`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Station",
      kindNames: { station: "Station", outdoor: "Utomhusmodul", indoor: "Inomhusmodul", rain: "Regnmätare", wind: "Vindmätare" },
      wifi: "Wi-Fi",
      radio: "Radiolänk",
      battery: "Batteri",
      today: "Idag",
      lastHour: (v) => `senaste timmen ${v}`,
      gusts: (v) => `vindbyar ${v}`,
      cardinals: ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV"],
      detWifi: "Wi-Fi-signal",
      detRadio: "Radiosignal",
      detBattery: "Batteri",
      detFirmware: "Firmware",
      detLastSeen: "Senast sedd",
      detLastMeasured: "Senaste mätning",
      detSetup: "Konfigurerad",
      detAnswer: "Senaste svar",
      edStation: "Station",
      edStationHelp: "Vilken station kortet visar. Tomt tar den första.",
      edStationFirst: "Första stationen",
      edLayoutHelp: "Rutt: vägen som data tar, från internet via stationen till varje modul. Enhet: stationen och dess moduler sida vid sida. Minimal: en rad med ruttens tillstånd som färgade symboler.",
      edTitleHelp: "Tomt visar Netatmo.",
      edShowIcon: "Visa Netatmo-symbolen",
      edShowIconHelp: "Symbolen i början av rubrikraden: Netatmos logotyp, om ingen annan är vald under Layout.",
      edShowSublineHelp: "När stationen senast mätte, under rubriken.",
      edTapActionHelp: "Vad ett tryck på kortet gör. Standard: varje del öppnar sin egen entitet. Alla andra åtgärder gör hela kortet till en enda tryckyta; Netatmo-symbolen behåller sin egen.",
      edOpenUi: "Netatmo-symbolen öppnar Netatmo",
      edOpenUiHelp: "Ett klick på symbolen öppnar Netatmos webbapp i en ny flik.",
      edBlockRouteHelp: "Ruttens delar, var och en med eget reglage. En förbindelse vars symbol är av ritas ändå som en linje.",
      edShowInternetHelp: "Internetsymbolen i början: grön så länge Netatmo levererar stationens data.",
      edShowWifiHelp: "Stationens Wi-Fi: signalstaplar mellan internet och stationen.",
      edShowRadioHelp: "Radiolänken mellan stationen och varje modul: signalstaplar.",
      edBlockDevicesHelp: "Stationen och varje modul, var och en med eget reglage.",
      edShowDeviceHelp: "Visar den här modulen i kortet, med allt kortet anger om den. Pilarna ändrar ordningen.",
      edShowStationHelp: "Visar stationen i kortet: dess teckning, dess mätvärdesruta och dess detaljer.",
      edElCloud: "Netatmo-statusruta",
      edElCloudHelp: "Symbolen framför Netatmo i statusrutorna.",
      edCloudIconHelp: "Valfri MDI-symbol i stället.",
      edMoveUp: "Flytta upp",
      edMoveDown: "Flytta ned",
      edShowCaptionsHelp: "Orden och siffrorna bredvid symbolerna: Internet, signalen i dBm, batteriprocenten, när en enhet senast sågs.",
      edShowTexts: "Namn och tillstånd",
      edShowTextsHelp: "Bredvid varje teckning enhetens namn och när den senast sågs.",
      edShowValues: "Mätvärden",
      edShowValuesHelp: "En ruta per enhet med det den mäter just nu. Varje värde öppnar sin entitet.",
      edShowStatusHelp: "Netatmo, stationen och varje modul sida vid sida, var och en med anslutningstillstånd och en detaljrad.",
      edShowBatteryHelp: "Varje moduls batteriprocent, dess spänning och dess förlopp över de dagar som ställs in nedan.",
      edBatteryDays: "Batteriförlopp",
      edBatteryDaysHelp: "Hur många dagar bakåt batterigrafen sträcker sig.",
      edDays: "dagar",
      edShowDetailsHelp: "En sidfot med en grupp per enhet: signal, batteri, firmware, senast sedd och senaste mätning.",
      edElStatusHelp: "De fyra färger som varje tillstånd ritas i: ruttens symboler och linjer, brickan, rutorna och batteriet.",
      edColorOkHelp: "Ansluten, signal och batteri bra. Tomt tar temats gröna.",
      edColorWarnHelp: "Ett lågt batteri och en svag Wi-Fi- eller radiosignal, enligt tröskelvärdena under Innehåll. Tomt tar temats bärnstensfärg.",
      edColorBadHelp: "Inga data från Netatmo, stationen eller en modul inte nåbar, och ett kritiskt batteri eller en kritisk signal. Tomt tar temats röda.",
      edColorUnknownHelp: "Det som inte går att veta så länge Netatmo inte levererar eller stationen inte är nåbar. Tomt tar temats grå.",
      edColorBrand: "Netatmo-färg",
      edColorBrandHelp: "MDI-symbolens färg. Tomt behåller Netatmos orange.",
      edIconHelp: "Valfri MDI-symbol i stället.",
      edElSublineHelp: "När stationen senast mätte.",
      edPillTextsHelp: "Statusbrickans text för varje tillstånd - i Minimal radens tooltip. {name} står för modulen, {value} för värdet, {time} för hur länge.",
      edPillTextHelp: "Tomt behåller texten som visas i fältet.",
      edElDevName: "Enhetsnamn",
      edElDevNameHelp: "Namnet bredvid varje teckning.",
      edElDevState: "Enhetstillstånd",
      edElDevStateHelp: "Under namnet, när enheten senast sågs.",
      edElValueLabel: "Mätvärdesetiketter",
      edElValueLabelHelp: "Enhetens namn överst i varje mätvärdesruta.",
      edElValueMain: "Huvudmätvärden",
      edElValueMainHelp: "Det stora värdet i varje mätvärdesruta.",
      edElValueSub: "Övriga mätvärden",
      edElValueSubHelp: "Raden med mindre värden under det.",
      edElTileHelp: "Den lilla rubriken i varje statusruta och detaljraden under dess tillstånd.",
      edElTileValueHelp: "Tillståndet i varje ruta, så som Home Assistant skriver det: Ansluten eller Frånkopplad.",
      edElBatteryLabelHelp: "Ordet Batteri och modulens namn ovanför grafen.",
      edElBatteryVoltHelp: "Spänningen bredvid procenttalet.",
      edElBatteryValueHelp: "Procenttalet, stort.",
      edElDetailsHelp: "Värdena till höger i detaljerna.",
      edElDetailsHeadHelp: "Enhetsnamnen ovanför detaljerna.",
      edElBatteryAxisYHelp: "Procenttalen till vänster om batterigrafen.",
      edElBatteryAxisXHelp: "Startdatumet och nu under batterigrafen.",
      edElGraphHelp: "Batterigrafens linje: dess tjocklek och dess färg på varje nivå.",
      edElDetailsLabelHelp: "Namnen till vänster i detaljerna.",
      edElSymbol: "Netatmo-symbol",
      edElSymbolHelp: "Symbolen i början av rubrikraden: Netatmos logotyp, en MDI-symbol eller en egen bild, och dess storlek.",
      edElCaptionHelp: "Orden och siffrorna bredvid symbolerna: Internet, signalerna i dBm, batteriprocenten.",
      edElInternetHelp: "Symbolen i början av rutten i varje tillstånd, var och en med egen färg och storlek.",
      edElWifiSymHelp: "Symbolen för stationens Wi-Fi på varje nivå av signalen, var och en med egen färg och storlek.",
      edElRadioSymHelp: "Symbolen för en moduls radiolänk på varje nivå av signalen, var och en med egen färg och storlek.",
      edElBatterySymHelp: "En moduls batterisymbol på varje nivå, var och en med egen färg och storlek.",
      edElLineHelp: "Linjen mellan ruttens delar: dess tjocklek, dess genomskinlighet och dess färg i varje tillstånd hos förbindelsen.",
      edElDevSymHelp: "Teckningens storlek i Rutt och Enhet, och symbolen för varje tillstånd: i den minimala raden och framför namnet i en ruta.",
      edStateHelp: {
        internet_ok: "Symbolen så länge Netatmo levererar stationens data.",
        internet_bad: "Symbolen så länge Netatmo inte levererar.",
        internet_unknown: "Symbolen så länge inget är känt ännu.",
        wifi_off: "Symbolen så länge stationen inte är nåbar.",
        wifi_unknown: "Symbolen så länge Netatmo inte levererar och signalen därför inte är känd.",
        radio_off: "Symbolen så länge modulen inte är nåbar.",
        radio_unknown: "Symbolen så länge stationen inte är nåbar och modulens signal därför inte är känd.",
        battery_unknown: "Symbolen så länge ingen batterinivå är känd.",
        device: "Symbolen så länge enheten är i det här tillståndet: i den minimala raden och i dess rutor.",
      },
      edBlockLimits: "Tröskelvärden",
      edBlockLimitsHelp: "Från vilket värde en signal räknas som svag eller kritisk och ett batteri som lågt eller kritiskt. De avgör färgerna, symbolerna och statusen.",
      edWifiWeak: "Wi-Fi svagt under",
      edWifiWeakHelp: "En Wi-Fi-signal hos stationen under det här värdet räknas som svag.",
      edWifiCritical: "Wi-Fi kritiskt under",
      edWifiCriticalHelp: "En Wi-Fi-signal hos stationen under det här värdet räknas som kritisk.",
      edRadioWeak: "Radiosignal svag under",
      edRadioWeakHelp: "En moduls radiosignal under det här värdet räknas som svag.",
      edRadioCritical: "Radiosignal kritisk under",
      edRadioCriticalHelp: "En moduls radiosignal under det här värdet räknas som kritisk.",
      edBatteryLow: "Batteri lågt under",
      edBatteryLowHelp: "Ett batteri under det här värdet räknas som lågt.",
      edBatteryCritical: "Batteri kritiskt under",
      edBatteryCriticalHelp: "Ett batteri under det här värdet räknas som kritiskt.",
      edIconSource: "Symbol",
      edIconSourceHelp: "Netatmos logotyp, en MDI-symbol eller en egen bild.",
      iconSourceLogo: "Netatmo-logotyp",
      iconSourceMdi: "MDI-symbol",
      iconSourceImage: "Egen bild",
      edIconImage: "Bild",
      edIconImageHelp: "Adressen till en bild, eller ladda upp en med knappen.",
      edIconStepHelp: "Symbolen för den här nivån. Nivåerna följer tröskelvärdena under Innehåll.",
    },
    nb: {
      title: "Netatmo",
      loading: "Laster…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dag" : `${n} dager`),
      ago: (span) => `for ${span} siden`,
      now: "nå",
      edPanelSettings: "Innstillinger",
      edPanelSettingsDesc: "Generelt og innhold",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "Generelt, farger og skrift, symboler",
      edGroupGeneral: "Generelt",
      edGroupContent: "Innhold",
      edGroupFonts: "Farger og skrift",
      edGroupSymbols: "Symboler",
      edLayout: "Format",
      layoutRoute: "Rute",
      layoutDevice: "Enhet",
      layoutMinimal: "Minimal",
      edTitle: "Korttittel",
      edHideTitle: "Skjul",
      edHideTitleHelp: "Skjuler tittelen, selv om det er satt en ovenfor. Alt annet på tittellinjen blir stående.",
      edShowSubline: "Vis undertittelen",
      edShowPill: "Vis statusen",
      edShowPillHelp: "Brikken med den samlede tilstanden: Alt OK, eller hva som er galt.",
      edTapAction: "Atferd ved trykk",
      edBlockShow: "Blokker",
      edBlockShowHelp: "Hva kortet består av, ovenfra og ned.",
      edBlockRoute: "Rute",
      edShowInternet: "Internett",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Radioforbindelse",
      edBlockDevices: "Enheter",
      edShowCaptions: "Vis tilleggsinfo",
      edShowStatus: "Statusfliser",
      edShowBattery: "Batteri",
      edShowDetails: "Detaljer",
      edElCardBg: "Kortbakgrunn",
      edElCardBgHelp: "En egen farge og et eget bilde bak hele kortet.",
      edCardBgEnable: "Vis bakgrunn",
      edCardBgEnableHelp: "Tegner fargen og bildet nedenfor. Av: kortet beholder bakgrunnen fra temaet.",
      edCardBgColor: "Farge",
      edCardBgColorHelp: "Bakgrunnsfarge for kortet.",
      edCardBgImage: "Bilde",
      edCardBgImageHelp: "Last opp et, eller lim inn en URL eller en lokal sti. JPEG, PNG, GIF og WebP. Hold det lite: kortet venter på det ved hver lasting.",
      edCardBgImagePlaceholder: "f.eks. /local/mitt-bilde.jpg",
      edCardBgUpload: "Last opp bilde",
      edCardBgClear: "Fjern bilde",
      edCardBgSize: "Bildets oppførsel",
      edCardBgSizeHelp: "Hvordan bildet møter kantene på kortet.",
      edCardBgOpacity: "Opasitet",
      edCardBgOpacityHelp: "Hvor mye av fargen og bildet som vises, i prosent.",
      bgSizeCover: "Fyll (cover)",
      bgSizeContain: "Tilpass (contain)",
      bgSizeAuto: "Faktisk størrelse",
      bgSizeRepeat: "Gjenta (side ved side)",
      edElStatus: "Statusfarger",
      edColorOk: "Alt i orden",
      edColorWarn: "Advarsel",
      edColorBad: "Problem",
      edColorUnknown: "Ukjent",
      edElTitle: "Korttittel",
      edElTitleHelp: "Tittelen på kortet.",
      edIcon: "Symbol",
      edElSubline: "Undertittel",
      edElPill: "Statusbrikke",
      edElPillHelp: "Brikken til høyre på tittellinjen: Alt OK, eller problemet.",
      edPillTexts: "Statustekster",
      edElTile: "Flisetiketter",
      edElTileValue: "Flistilstander",
      edElBatteryLabel: "Batterietikett",
      edElBatteryVolt: "Batterispenning",
      edElBatteryValue: "Batteriverdi",
      edElDetails: "Detaljverdier",
      edElDetailsHead: "Detaljoverskrifter",
      edElBatteryAxisY: "Grafens y-akse",
      edElBatteryAxisX: "Grafens x-akse",
      edElGraph: "Batterigraf",
      edElDetailsLabel: "Detaljetiketter",
      edElCaption: "Tilleggsinfo",
      edElInternet: "Internett",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Radioforbindelse",
      edElBatterySym: "Batteri",
      edElLine: "Forbindelseslinje",
      edLineWidth: "Tykkelse",
      edLineWidthHelp: "Linjens tykkelse i piksler.",
      edLineOpacity: "Opasitet",
      edLineOpacityHelp: "Hvor sterkt linjen vises, i prosent: lavere lar den tre tilbake bak symbolene.",
      edDrawingSize: "Tegningens størrelse",
      edDrawingSizeHelp: "Tegningens høyde, f.eks. 140px; bredden følger med. Tomt beholder størrelsen hvert format tegner den i.",
      edStateConnected: "Tilkoblet",
      edStateNotConnected: "Ikke tilkoblet",
      edStateNoConnection: "Ingen forbindelse",
      edStateUnknown: "Ukjent",
      edLevelGood: "Godt",
      edLevelWeak: "Svakt",
      edLevelFine: "I orden",
      edLevelLow: "Lavt",
      edLevelCritical: "Kritisk",
      edSymbolColor: "Symbolfarge",
      edSymbolColorHelp: "Overstyrer standardfargen for denne tilstanden fra statusfargene under Layout → Generelt.",
      edSymbolSize: "Symbolstørrelse",
      edSymbolSizeHelp: "F.eks. 24px. Tomt beholder størrelsen hvert format tegner det i.",
      edStateTextColorHelp: "Tekstfarge i alle tilstander. Tomt: temaets farge så lenge alt er i orden, statusfargene under Layout → Generelt ved en advarsel eller et problem. En egen farge erstatter dem, så teksten viser ikke lenger tilstanden.",
      edColor: "Farge",
      edColorHelp: "Tekstfarge. Tomt beholder temaets.",
      edPillColorHelp: "Én fast tekstfarge for brikken i alle tilstander - alt i orden, advarsel og problem. Den overstyrer statusfargene under Layout → Generelt for brikken, så teksten viser ikke lenger tilstanden; bakgrunnen gjør det fortsatt. Tomt beholder statusfargene.",
      edColorPlaceholder: "f.eks. #ff5722 eller var(--my-red)",
      edFont: "Skrift",
      edFontHelp: "Skriftstørrelse, og om teksten er fet, kursiv, i store bokstaver eller understreket.",
      edFontPlaceholder: "f.eks. 1.2em eller 20px",
      edBold: "Fet",
      edItalic: "Kursiv",
      edUppercase: "Store bokstaver",
      edUnderline: "Understreket",
      edLetterSpacing: "Bokstavavstand",
      edLetterSpacingHelp: "Avstanden mellom bokstavene. Tomt beholder skriftens egen avstand.",
      edLetterSpacingPlaceholder: "f.eks. 0.05em eller 1px",
      presetDefault: "Standard",
      presetPrimary: "Primær",
      presetAccent: "Aksent",
      presetRed: "Rød",
      presetPink: "Rosa",
      presetPurple: "Lilla",
      presetDeepPurple: "Mørk lilla",
      presetIndigo: "Indigo",
      presetBlue: "Blå",
      presetLightBlue: "Lyseblå",
      presetCyan: "Cyan",
      presetTeal: "Blågrønn",
      presetGreen: "Grønn",
      presetLightGreen: "Lysegrønn",
      presetLime: "Lime",
      presetYellow: "Gul",
      presetAmber: "Rav",
      presetOrange: "Oransje",
      presetDeepOrange: "Mørk oransje",
      presetBrown: "Brun",
      presetGrey: "Grå",
      presetBlueGrey: "Blågrå",
      presetCustom: "Egendefinert",
      noEntry: "Netatmo Weather Station er ikke satt opp.",
      entryGone: "Stasjonen dette kortet viser, finnes ikke lenger. Velg en i innstillingene for kortet.",
      failed: (e) => `Stasjonen kunne ikke leses: ${e}`,
      allFine: "Alt OK",
      cloudOff: (span) => `Ingen data fra Netatmo på ${span}`,
      cloudOffShort: "Ingen data fra Netatmo",
      stationOffline: (span) => `Stasjonen utilgjengelig i ${span}`,
      stationOfflineShort: "Stasjonen utilgjengelig",
      moduleOffline: (name, span) => `${name} utilgjengelig i ${span}`,
      moduleOfflineShort: (name) => `${name} utilgjengelig`,
      batteryLow: (name, pct) => `${name}: lavt batteri, ${pct}`,
      batteryCritical: (name, pct) => `${name}: kritisk batteri, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi kritisk: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi svakt: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: kritisk radiosignal, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: svakt radiosignal, ${dbm}`,
      pillNames: {
        ok: "Alt OK",
        cloud_offline: "Ingen data fra Netatmo",
        station_offline: "Stasjonen utilgjengelig",
        module_offline: "Modulen utilgjengelig",
        battery_critical: "Kritisk batteri",
        battery_low: "Lavt batteri",
        wifi_critical: "Wi-Fi kritisk",
        wifi_weak: "Wi-Fi svakt",
        radio_critical: "Kritisk radiosignal",
        radio_weak: "Svakt radiosignal",
      },
      devNormal: "Tilkoblet",
      devOffline: "Utilgjengelig",
      devUnknown: "Ukjent",
      seenAgo: (span) => `Sett for ${span} siden`,
      silentFor: (span) => `Utilgjengelig i ${span}`,
      measuredAgo: (span) => `Målt for ${span} siden`,
      sceneInternet: "Internett",
      tileCloud: "Netatmo",
      tileStation: "Stasjon",
      kindNames: { station: "Stasjon", outdoor: "Utendørsmodul", indoor: "Innendørsmodul", rain: "Regnmåler", wind: "Vindmåler" },
      wifi: "Wi-Fi",
      radio: "Radioforbindelse",
      battery: "Batteri",
      today: "I dag",
      lastHour: (v) => `siste time ${v}`,
      gusts: (v) => `vindkast ${v}`,
      cardinals: ["N", "NNØ", "NØ", "ØNØ", "Ø", "ØSØ", "SØ", "SSØ", "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV"],
      detWifi: "Wi-Fi-signal",
      detRadio: "Radiosignal",
      detBattery: "Batteri",
      detFirmware: "Fastvare",
      detLastSeen: "Sist sett",
      detLastMeasured: "Siste måling",
      detSetup: "Satt opp",
      detAnswer: "Siste svar",
      edStation: "Stasjon",
      edStationHelp: "Hvilken stasjon kortet viser. Tomt tar den første.",
      edStationFirst: "Første stasjon",
      edLayoutHelp: "Rute: veien dataene tar, fra internett via stasjonen til hver modul. Enhet: stasjonen og modulene side om side. Minimal: én linje med rutens tilstander som fargede symboler.",
      edTitleHelp: "Tomt viser Netatmo.",
      edShowIcon: "Vis Netatmo-symbolet",
      edShowIconHelp: "Symbolet først på tittellinjen: Netatmo-logoen, med mindre et annet er valgt under Layout.",
      edShowSublineHelp: "Når stasjonen sist målte, under tittelen.",
      edTapActionHelp: "Hva et trykk på kortet gjør. Standard: hver del åpner sin egen entitet. Enhver annen handling gjør hele kortet til én trykkflate; Netatmo-symbolet beholder sin egen.",
      edOpenUi: "Netatmo-symbolet åpner Netatmo",
      edOpenUiHelp: "Et klikk på symbolet åpner Netatmos nettapp i en ny fane.",
      edBlockRouteHelp: "Delene av ruten, hver med sin egen bryter. En forbindelse der symbolet er av, tegnes fortsatt som en linje.",
      edShowInternetHelp: "Internett-symbolet i starten: grønt så lenge Netatmo leverer stasjonens data.",
      edShowWifiHelp: "Stasjonens Wi-Fi: signalstreker mellom internett og stasjonen.",
      edShowRadioHelp: "Radioforbindelsen mellom stasjonen og hver modul: signalstreker.",
      edBlockDevicesHelp: "Stasjonen og hver modul, hver med sin egen bryter.",
      edShowDeviceHelp: "Viser denne modulen i kortet, med alt kortet oppgir om den. Pilene endrer rekkefølgen.",
      edShowStationHelp: "Viser stasjonen i kortet: tegningen, måleverdiflisen og detaljene.",
      edElCloud: "Netatmo-statusflis",
      edElCloudHelp: "Symbolet foran Netatmo i statusflisene.",
      edCloudIconHelp: "Et valgfritt MDI-symbol i stedet.",
      edMoveUp: "Flytt opp",
      edMoveDown: "Flytt ned",
      edShowCaptionsHelp: "Ordene og tallene ved siden av symbolene: Internett, signalet i dBm, batteriprosenten, når en enhet sist ble sett.",
      edShowTexts: "Navn og tilstander",
      edShowTextsHelp: "Ved siden av hver tegning enhetens navn og når den sist ble sett.",
      edShowValues: "Måleverdier",
      edShowValuesHelp: "Én flis per enhet med det den måler nå. Hver verdi åpner sin entitet.",
      edShowStatusHelp: "Netatmo, stasjonen og hver modul side om side, hver med tilkoblingstilstand og en detaljlinje.",
      edShowBatteryHelp: "Batteriprosenten til hver modul, spenningen og forløpet over dagene som er satt nedenfor.",
      edBatteryDays: "Batteriforløp",
      edBatteryDaysHelp: "Hvor mange dager tilbake batterigrafen går.",
      edDays: "dager",
      edShowDetailsHelp: "En bunntekst med én gruppe per enhet: signal, batteri, fastvare, sist sett og siste måling.",
      edElStatusHelp: "De fire fargene hver tilstand tegnes i: rutens symboler og linjer, brikken, flisene og batteriet.",
      edColorOkHelp: "Tilkoblet, signal og batteri i orden. Tomt tar temaets grønne.",
      edColorWarnHelp: "Et lavt batteri og et svakt Wi-Fi- eller radiosignal, etter tersklene under Innhold. Tomt tar temaets ravfarge.",
      edColorBadHelp: "Ingen data fra Netatmo, stasjonen eller en modul utilgjengelig, og et kritisk batteri eller signal. Tomt tar temaets røde.",
      edColorUnknownHelp: "Det som ikke kan vites så lenge Netatmo ikke leverer eller stasjonen er utilgjengelig. Tomt tar temaets grå.",
      edColorBrand: "Netatmo-farge",
      edColorBrandHelp: "Fargen på MDI-symbolet. Tomt beholder Netatmos oransje.",
      edIconHelp: "Et valgfritt MDI-symbol i stedet.",
      edElSublineHelp: "Når stasjonen sist målte.",
      edPillTextsHelp: "Statusbrikkens tekst for hver tilstand - i Minimal linjens verktøytips. {name} står for modulen, {value} for verdien, {time} for hvor lenge.",
      edPillTextHelp: "Tomt beholder teksten som vises i feltet.",
      edElDevName: "Enhetsnavn",
      edElDevNameHelp: "Navnet ved siden av hver tegning.",
      edElDevState: "Enhetstilstander",
      edElDevStateHelp: "Under navnet, når enheten sist ble sett.",
      edElValueLabel: "Måleverdietiketter",
      edElValueLabelHelp: "Enhetens navn øverst i hver måleverdiflis.",
      edElValueMain: "Hovedmåleverdier",
      edElValueMainHelp: "Den store verdien i hver måleverdiflis.",
      edElValueSub: "Øvrige måleverdier",
      edElValueSubHelp: "Linjen med mindre verdier under den.",
      edElTileHelp: "Den lille overskriften i hver statusflis og detaljlinjen under tilstanden.",
      edElTileValueHelp: "Tilstanden i hver flis, slik Home Assistant skriver den: Tilkoblet eller Frakoblet.",
      edElBatteryLabelHelp: "Ordet Batteri og modulens navn over grafen.",
      edElBatteryVoltHelp: "Spenningen ved siden av prosenten.",
      edElBatteryValueHelp: "Prosenten, stor.",
      edElDetailsHelp: "Verdiene til høyre i detaljene.",
      edElDetailsHeadHelp: "Enhetsnavnene over detaljene.",
      edElBatteryAxisYHelp: "Prosentene til venstre for batterigrafen.",
      edElBatteryAxisXHelp: "Startdatoen og nå under batterigrafen.",
      edElGraphHelp: "Linjen i batterigrafen: tykkelsen og fargen på hvert nivå.",
      edElDetailsLabelHelp: "Navnene til venstre i detaljene.",
      edElSymbol: "Netatmo-symbol",
      edElSymbolHelp: "Symbolet først på tittellinjen: Netatmo-logoen, et MDI-symbol eller et eget bilde, og størrelsen på det.",
      edElCaptionHelp: "Ordene og tallene ved siden av symbolene: Internett, signalene i dBm, batteriprosenten.",
      edElInternetHelp: "Symbolet i starten av ruten i hver tilstand, hvert med egen farge og størrelse.",
      edElWifiSymHelp: "Symbolet for stasjonens Wi-Fi på hvert nivå av signalet, hvert med egen farge og størrelse.",
      edElRadioSymHelp: "Symbolet for en moduls radioforbindelse på hvert nivå av signalet, hvert med egen farge og størrelse.",
      edElBatterySymHelp: "Batterisymbolet til en modul på hvert nivå, hvert med egen farge og størrelse.",
      edElLineHelp: "Linjen mellom delene av ruten: tykkelsen, opasiteten og fargen i hver tilstand av forbindelsen.",
      edElDevSymHelp: "Tegningens størrelse i Rute og Enhet, og symbolet for hver tilstand: i den minimale linjen og foran navnet i en flis.",
      edStateHelp: {
        internet_ok: "Symbolet så lenge Netatmo leverer stasjonens data.",
        internet_bad: "Symbolet så lenge Netatmo ikke leverer.",
        internet_unknown: "Symbolet så lenge ingenting er kjent ennå.",
        wifi_off: "Symbolet så lenge stasjonen er utilgjengelig.",
        wifi_unknown: "Symbolet så lenge Netatmo ikke leverer og signalet derfor ikke er kjent.",
        radio_off: "Symbolet så lenge modulen er utilgjengelig.",
        radio_unknown: "Symbolet så lenge stasjonen er utilgjengelig og modulens signal derfor ikke er kjent.",
        battery_unknown: "Symbolet så lenge ingen batterinivå er kjent.",
        device: "Symbolet så lenge enheten er i denne tilstanden: i den minimale linjen og i flisene dens.",
      },
      edBlockLimits: "Terskler",
      edBlockLimitsHelp: "Fra hvilken verdi et signal regnes som svakt eller kritisk og et batteri som lavt eller kritisk. De avgjør fargene, symbolene og statusen.",
      edWifiWeak: "Wi-Fi svakt under",
      edWifiWeakHelp: "Et Wi-Fi-signal fra stasjonen under denne verdien regnes som svakt.",
      edWifiCritical: "Wi-Fi kritisk under",
      edWifiCriticalHelp: "Et Wi-Fi-signal fra stasjonen under denne verdien regnes som kritisk.",
      edRadioWeak: "Radiosignal svakt under",
      edRadioWeakHelp: "Et radiosignal fra en modul under denne verdien regnes som svakt.",
      edRadioCritical: "Radiosignal kritisk under",
      edRadioCriticalHelp: "Et radiosignal fra en modul under denne verdien regnes som kritisk.",
      edBatteryLow: "Batteri lavt under",
      edBatteryLowHelp: "Et batteri under denne verdien regnes som lavt.",
      edBatteryCritical: "Batteri kritisk under",
      edBatteryCriticalHelp: "Et batteri under denne verdien regnes som kritisk.",
      edIconSource: "Symbol",
      edIconSourceHelp: "Netatmo-logoen, et MDI-symbol eller et eget bilde.",
      iconSourceLogo: "Netatmo-logo",
      iconSourceMdi: "MDI-symbol",
      iconSourceImage: "Eget bilde",
      edIconImage: "Bilde",
      edIconImageHelp: "Adressen til et bilde, eller last opp et med knappen.",
      edIconStepHelp: "Symbolet for dette nivået. Nivåene følger tersklene under Innhold.",
    },
    pl: {
      title: "Netatmo",
      loading: "Wczytywanie…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dzień" : `${n} dni`),
      ago: (span) => `${span} temu`,
      now: "teraz",
      edPanelSettings: "Ustawienia",
      edPanelSettingsDesc: "Ogólne i zawartość",
      edPanelLayout: "Układ",
      edPanelLayoutDesc: "Ogólne, kolory i czcionki, symbole",
      edGroupGeneral: "Ogólne",
      edGroupContent: "Zawartość",
      edGroupFonts: "Kolory i czcionki",
      edGroupSymbols: "Symbole",
      edLayout: "Format",
      layoutRoute: "Trasa",
      layoutDevice: "Urządzenie",
      layoutMinimal: "Minimalny",
      edTitle: "Tytuł karty",
      edHideTitle: "Ukryj",
      edHideTitleHelp: "Ukrywa tytuł, nawet jeśli jest wpisany powyżej. Reszta wiersza tytułu zostaje.",
      edShowSubline: "Pokaż podtytuł",
      edShowPill: "Pokaż stan",
      edShowPillHelp: "Plakietka ze stanem ogólnym: Wszystko OK albo to, co nie działa.",
      edTapAction: "Zachowanie po kliknięciu",
      edBlockShow: "Bloki",
      edBlockShowHelp: "Z czego składa się karta, od góry do dołu.",
      edBlockRoute: "Trasa",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Łącze radiowe",
      edBlockDevices: "Urządzenia",
      edShowCaptions: "Pokaż dodatkowe dane",
      edShowStatus: "Kafelki stanu",
      edShowBattery: "Bateria",
      edShowDetails: "Szczegóły",
      edElCardBg: "Tło karty",
      edElCardBgHelp: "Własny kolor i własny obraz za całą kartą.",
      edCardBgEnable: "Pokaż tło",
      edCardBgEnableHelp: "Rysuje kolor i obraz ustawione poniżej. Po wyłączeniu karta zachowuje tło z motywu.",
      edCardBgColor: "Kolor",
      edCardBgColorHelp: "Kolor tła karty.",
      edCardBgImage: "Obraz",
      edCardBgImageHelp: "Prześlij obraz albo wklej adres URL lub ścieżkę lokalną. JPEG, PNG, GIF i WebP. Niech będzie mały: karta czeka na niego przy każdym wczytaniu.",
      edCardBgImagePlaceholder: "np. /local/moj-obraz.jpg",
      edCardBgUpload: "Prześlij obraz",
      edCardBgClear: "Usuń obraz",
      edCardBgSize: "Dopasowanie obrazu",
      edCardBgSizeHelp: "Jak obraz styka się z krawędziami karty.",
      edCardBgOpacity: "Przezroczystość",
      edCardBgOpacityHelp: "Ile koloru i obrazu jest widoczne, w procentach.",
      bgSizeCover: "Wypełnij",
      bgSizeContain: "Dopasuj",
      bgSizeAuto: "Rozmiar oryginalny",
      bgSizeRepeat: "Powtarzaj",
      edElStatus: "Kolory stanu",
      edColorOk: "Wszystko w porządku",
      edColorWarn: "Ostrzeżenie",
      edColorBad: "Problem",
      edColorUnknown: "Nieznany",
      edElTitle: "Tytuł karty",
      edElTitleHelp: "Tytuł karty.",
      edIcon: "Symbol",
      edElSubline: "Podtytuł",
      edElPill: "Plakietka stanu",
      edElPillHelp: "Plakietka po prawej stronie wiersza tytułu: Wszystko OK albo problem.",
      edPillTexts: "Teksty stanu",
      edElTile: "Etykiety kafelków",
      edElTileValue: "Stany w kafelkach",
      edElBatteryLabel: "Etykieta baterii",
      edElBatteryVolt: "Napięcie baterii",
      edElBatteryValue: "Wartość baterii",
      edElDetails: "Wartości szczegółów",
      edElDetailsHead: "Nagłówki szczegółów",
      edElBatteryAxisY: "Oś Y wykresu",
      edElBatteryAxisX: "Oś X wykresu",
      edElGraph: "Wykres baterii",
      edElDetailsLabel: "Etykiety szczegółów",
      edElCaption: "Dodatkowe dane",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Łącze radiowe",
      edElBatterySym: "Bateria",
      edElLine: "Linia połączenia",
      edLineWidth: "Grubość",
      edLineWidthHelp: "Grubość linii w pikselach.",
      edLineOpacity: "Przezroczystość",
      edLineOpacityHelp: "Jak wyraźna jest linia, w procentach: mniejsza wartość chowa ją za symbole.",
      edDrawingSize: "Rozmiar rysunku",
      edDrawingSizeHelp: "Wysokość rysunku, np. 140px; szerokość dopasuje się sama. Puste pole zachowuje rozmiar właściwy dla każdego formatu.",
      edStateConnected: "Połączono",
      edStateNotConnected: "Nie połączono",
      edStateNoConnection: "Brak połączenia",
      edStateUnknown: "Nieznany",
      edLevelGood: "Dobry",
      edLevelWeak: "Słaby",
      edLevelFine: "W porządku",
      edLevelLow: "Niski",
      edLevelCritical: "Krytyczny",
      edSymbolColor: "Kolor symbolu",
      edSymbolColorHelp: "Zastępuje domyślny kolor tego stanu z kolorów stanu w sekcji Układ → Ogólne.",
      edSymbolSize: "Rozmiar symbolu",
      edSymbolSizeHelp: "Np. 24px. Puste pole zachowuje rozmiar właściwy dla każdego formatu.",
      edStateTextColorHelp: "Kolor tekstu w każdym stanie. Puste pole: kolor motywu, gdy wszystko jest w porządku, a przy ostrzeżeniu lub problemie kolory stanu z sekcji Układ → Ogólne. Własny kolor je zastępuje i tekst nie pokazuje już stanu.",
      edColor: "Kolor",
      edColorHelp: "Kolor tekstu. Puste pole zachowuje kolor motywu.",
      edPillColorHelp: "Jeden stały kolor tekstu plakietki w każdym stanie - wszystko w porządku, ostrzeżenie i problem. Zastępuje dla plakietki kolory stanu z sekcji Układ → Ogólne, więc jej tekst nie pokazuje już stanu; tło nadal go pokazuje. Puste pole zachowuje kolory stanu.",
      edColorPlaceholder: "np. #ff5722 lub var(--my-red)",
      edFont: "Czcionka",
      edFontHelp: "Rozmiar czcionki oraz to, czy jest pogrubiona, pisana kursywą, wielkimi literami lub podkreślona.",
      edFontPlaceholder: "np. 1.2em lub 20px",
      edBold: "Pogrubienie",
      edItalic: "Kursywa",
      edUppercase: "Wielkie litery",
      edUnderline: "Podkreślenie",
      edLetterSpacing: "Odstępy między literami",
      edLetterSpacingHelp: "Odstęp między literami. Puste pole zostawia odstępy samej czcionki.",
      edLetterSpacingPlaceholder: "np. 0.05em lub 1px",
      presetDefault: "Domyślny",
      presetPrimary: "Podstawowy",
      presetAccent: "Akcent",
      presetRed: "Czerwony",
      presetPink: "Różowy",
      presetPurple: "Fioletowy",
      presetDeepPurple: "Ciemnofioletowy",
      presetIndigo: "Indygo",
      presetBlue: "Niebieski",
      presetLightBlue: "Jasnoniebieski",
      presetCyan: "Cyjan",
      presetTeal: "Morski",
      presetGreen: "Zielony",
      presetLightGreen: "Jasnozielony",
      presetLime: "Limonkowy",
      presetYellow: "Żółty",
      presetAmber: "Bursztynowy",
      presetOrange: "Pomarańczowy",
      presetDeepOrange: "Ciemnopomarańczowy",
      presetBrown: "Brązowy",
      presetGrey: "Szary",
      presetBlueGrey: "Niebieskoszary",
      presetCustom: "Własny",
      noEntry: "Nie skonfigurowano żadnego wpisu Netatmo Weather Station.",
      entryGone: "Stacja pokazywana na tej karcie już nie istnieje. Wybierz inną w ustawieniach karty.",
      failed: (e) => `Nie udało się odczytać stacji: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Wszystko OK",
      cloudOff: (span) => `Brak danych z Netatmo już ${span}`,
      cloudOffShort: "Brak danych z Netatmo",
      stationOffline: (span) => `Brak łączności ze stacją już ${span}`,
      stationOfflineShort: "Brak łączności ze stacją",
      moduleOffline: (name, span) => `${name}: brak łączności już ${span}`,
      moduleOfflineShort: (name) => `${name}: brak łączności`,
      batteryLow: (name, pct) => `${name}: bateria słaba, ${pct}`,
      batteryCritical: (name, pct) => `${name}: bateria krytyczna, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi krytyczne: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi słabe: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: sygnał radiowy krytyczny, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: sygnał radiowy słaby, ${dbm}`,
      pillNames: {
        ok: "Wszystko OK",
        cloud_offline: "Brak danych z Netatmo",
        station_offline: "Brak łączności ze stacją",
        module_offline: "Brak łączności z modułem",
        battery_critical: "Bateria krytyczna",
        battery_low: "Bateria słaba",
        wifi_critical: "Wi-Fi krytyczne",
        wifi_weak: "Wi-Fi słabe",
        radio_critical: "Sygnał radiowy krytyczny",
        radio_weak: "Sygnał radiowy słaby",
      },
      devNormal: "Połączono",
      devOffline: "Brak łączności",
      devUnknown: "Nieznany",
      seenAgo: (span) => `Widziano ${span} temu`,
      silentFor: (span) => `Brak łączności już ${span}`,
      measuredAgo: (span) => `Pomiar ${span} temu`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Stacja",
      kindNames: { station: "Stacja", outdoor: "Moduł zewnętrzny", indoor: "Moduł wewnętrzny", rain: "Deszczomierz", wind: "Wiatromierz" },
      wifi: "Wi-Fi",
      radio: "Łącze radiowe",
      battery: "Bateria",
      today: "Dzisiaj",
      lastHour: (v) => `w ostatniej godzinie ${v}`,
      gusts: (v) => `porywy ${v}`,
      cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
      detWifi: "Sygnał Wi-Fi",
      detRadio: "Sygnał radiowy",
      detBattery: "Bateria",
      detFirmware: "Oprogramowanie",
      detLastSeen: "Ostatnio widziano",
      detLastMeasured: "Ostatni pomiar",
      detSetup: "Skonfigurowano",
      detAnswer: "Ostatnia odpowiedź",
      // ---- editor
      edStation: "Stacja",
      edStationHelp: "Którą stację pokazuje karta. Puste pole oznacza pierwszą.",
      edStationFirst: "Pierwsza stacja",
      edLayoutHelp: "Trasa: droga danych, z internetu przez stację do każdego modułu. Urządzenie: stacja i jej moduły obok siebie. Minimalny: jeden wiersz ze stanami trasy w postaci kolorowych symboli.",
      edTitleHelp: "Puste pole pokazuje Netatmo.",
      edShowIcon: "Pokaż symbol Netatmo",
      edShowIconHelp: "Symbol na początku wiersza tytułu: logo Netatmo, o ile w sekcji Układ nie wybrano innego.",
      edShowSublineHelp: "Czas ostatniego pomiaru stacji, pod tytułem.",
      edTapActionHelp: "Co robi kliknięcie karty. Domyślnie: każda część otwiera własną encję. Każda inna akcja zmienia całą kartę w jeden klikalny obszar; symbol Netatmo zachowuje własną.",
      edOpenUi: "Symbol Netatmo otwiera Netatmo",
      edOpenUiHelp: "Kliknięcie symbolu otwiera aplikację internetową Netatmo w nowej karcie przeglądarki.",
      edBlockRouteHelp: "Części trasy, każda z własnym przełącznikiem. Połączenie z wyłączonym symbolem nadal jest rysowane jako linia.",
      edShowInternetHelp: "Symbol internetu na początku: zielony, dopóki Netatmo dostarcza dane stacji.",
      edShowWifiHelp: "Wi-Fi stacji: paski sygnału między internetem a stacją.",
      edShowRadioHelp: "Łącze radiowe między stacją a każdym modułem: paski sygnału.",
      edBlockDevicesHelp: "Stacja i każdy moduł, każde z własnym przełącznikiem.",
      edShowDeviceHelp: "Pokazuje ten moduł na karcie ze wszystkim, co karta o nim podaje. Strzałki zmieniają kolejność.",
      edShowStationHelp: "Pokazuje stację na karcie: jej rysunek, kafelek pomiarów i szczegóły.",
      edElCloud: "Kafelek stanu Netatmo",
      edElCloudHelp: "Symbol przed Netatmo w kafelkach stanu.",
      edCloudIconHelp: "Dowolny symbol MDI w jego miejscu.",
      edMoveUp: "W górę",
      edMoveDown: "W dół",
      edShowCaptionsHelp: "Słowa i liczby obok symboli: Internet, sygnał w dBm, procent baterii, kiedy ostatnio widziano urządzenie.",
      edShowTexts: "Nazwy i stany",
      edShowTextsHelp: "Obok każdego rysunku nazwa urządzenia i to, kiedy je ostatnio widziano.",
      edShowValues: "Pomiary",
      edShowValuesHelp: "Jeden kafelek na urządzenie z tym, co właśnie mierzy. Każda wartość otwiera swoją encję.",
      edShowStatusHelp: "Netatmo, stacja i każdy moduł obok siebie, każde ze stanem połączenia i wierszem szczegółów.",
      edShowBatteryHelp: "Procent i napięcie baterii każdego modułu oraz ich przebieg w ciągu dni ustawionych poniżej.",
      edBatteryDays: "Przebieg baterii",
      edBatteryDaysHelp: "Ile dni wstecz sięga wykres baterii.",
      edDays: "dni",
      edShowDetailsHelp: "Stopka z jedną grupą na urządzenie: sygnał, bateria, oprogramowanie, ostatnio widziano i ostatni pomiar.",
      edElStatusHelp: "Cztery kolory, którymi rysowany jest każdy stan: symbole i linie trasy, plakietka, kafelki i bateria.",
      edColorOkHelp: "Połączono, sygnał i bateria w porządku. Puste pole używa zieleni motywu.",
      edColorWarnHelp: "Słaba bateria i słaby sygnał Wi-Fi lub radiowy, według progów w sekcji Zawartość. Puste pole używa bursztynowego koloru motywu.",
      edColorBadHelp: "Brak danych z Netatmo, brak łączności ze stacją lub modułem, krytyczna bateria lub sygnał. Puste pole używa czerwieni motywu.",
      edColorUnknownHelp: "To, czego nie da się ustalić, gdy Netatmo nie dostarcza danych albo nie ma łączności ze stacją. Puste pole używa szarości motywu.",
      edColorBrand: "Kolor Netatmo",
      edColorBrandHelp: "Kolor symbolu MDI. Puste pole zachowuje pomarańczowy kolor Netatmo.",
      edIconHelp: "Dowolny symbol MDI w jego miejscu.",
      edElSublineHelp: "Czas ostatniego pomiaru stacji.",
      edPillTextsHelp: "Tekst plakietki stanu dla każdego stanu - w formacie Minimalny podpowiedź wiersza. {name} oznacza moduł, {value} wartość, {time} czas trwania.",
      edPillTextHelp: "Puste pole zachowuje tekst widoczny w polu.",
      edElDevName: "Nazwy urządzeń",
      edElDevNameHelp: "Nazwa obok każdego rysunku.",
      edElDevState: "Stany urządzeń",
      edElDevStateHelp: "Pod nazwą: kiedy ostatnio widziano urządzenie.",
      edElValueLabel: "Etykiety pomiarów",
      edElValueLabelHelp: "Nazwa urządzenia u góry każdego kafelka pomiarów.",
      edElValueMain: "Główne pomiary",
      edElValueMainHelp: "Duża liczba w każdym kafelku pomiarów.",
      edElValueSub: "Pozostałe pomiary",
      edElValueSubHelp: "Wiersz mniejszych wartości pod nią.",
      edElTileHelp: "Mały nagłówek każdego kafelka stanu i wiersz szczegółów pod jego stanem.",
      edElTileValueHelp: "Stan w każdym kafelku, tak jak zapisuje go Home Assistant: Połączono lub Rozłączono.",
      edElBatteryLabelHelp: "Słowo Bateria i nazwa modułu nad wykresem.",
      edElBatteryVoltHelp: "Napięcie obok wartości procentowej.",
      edElBatteryValueHelp: "Wartość procentowa, duża.",
      edElDetailsHelp: "Wartości po prawej stronie szczegółów.",
      edElDetailsHeadHelp: "Nazwy urządzeń nad szczegółami.",
      edElBatteryAxisYHelp: "Wartości procentowe po lewej stronie wykresu baterii.",
      edElBatteryAxisXHelp: "Data początkowa i „teraz” pod wykresem baterii.",
      edElGraphHelp: "Linia wykresu baterii: jej grubość i kolor w każdym zakresie.",
      edElDetailsLabelHelp: "Nazwy po lewej stronie szczegółów.",
      edElSymbol: "Symbol Netatmo",
      edElSymbolHelp: "Symbol na początku wiersza tytułu: logo Netatmo, symbol MDI lub własny obraz, oraz jego rozmiar.",
      edElCaptionHelp: "Słowa i liczby obok symboli: Internet, sygnały w dBm, procent baterii.",
      edElInternetHelp: "Symbol na początku trasy w każdym stanie, każdy z własnym kolorem i rozmiarem.",
      edElWifiSymHelp: "Symbol Wi-Fi stacji w każdym zakresie jego sygnału, każdy z własnym kolorem i rozmiarem.",
      edElRadioSymHelp: "Symbol łącza radiowego modułu w każdym zakresie jego sygnału, każdy z własnym kolorem i rozmiarem.",
      edElBatterySymHelp: "Symbol baterii modułu w każdym zakresie, każdy z własnym kolorem i rozmiarem.",
      edElLineHelp: "Linia między częściami trasy: jej grubość, przezroczystość i kolor w każdym stanie połączenia.",
      edElDevSymHelp: "Rozmiar rysunku w formatach Trasa i Urządzenie oraz symbol każdego stanu: w wierszu formatu Minimalny i przed nazwą w kafelku.",
      edStateHelp: {
        internet_ok: "Symbol, gdy Netatmo dostarcza dane stacji.",
        internet_bad: "Symbol, gdy Netatmo nie dostarcza danych.",
        internet_unknown: "Symbol, gdy nic jeszcze nie wiadomo.",
        wifi_off: "Symbol, gdy nie ma łączności ze stacją.",
        wifi_unknown: "Symbol, gdy Netatmo nie dostarcza danych i sygnał jest przez to nieznany.",
        radio_off: "Symbol, gdy nie ma łączności z modułem.",
        radio_unknown: "Symbol, gdy nie ma łączności ze stacją i sygnał modułu jest przez to nieznany.",
        battery_unknown: "Symbol, gdy poziom baterii nie jest znany.",
        device: "Symbol, gdy urządzenie jest w tym stanie: w wierszu formatu Minimalny i w jego kafelkach.",
      },
      edBlockLimits: "Progi",
      edBlockLimitsHelp: "Od jakiej wartości sygnał uznaje się za słaby lub krytyczny, a baterię za słabą lub krytyczną. Decydują o kolorach, symbolach i stanie.",
      edWifiWeak: "Wi-Fi słabe poniżej",
      edWifiWeakHelp: "Sygnał Wi-Fi stacji poniżej tej wartości uznaje się za słaby.",
      edWifiCritical: "Wi-Fi krytyczne poniżej",
      edWifiCriticalHelp: "Sygnał Wi-Fi stacji poniżej tej wartości uznaje się za krytyczny.",
      edRadioWeak: "Sygnał radiowy słaby poniżej",
      edRadioWeakHelp: "Sygnał radiowy modułu poniżej tej wartości uznaje się za słaby.",
      edRadioCritical: "Sygnał radiowy krytyczny poniżej",
      edRadioCriticalHelp: "Sygnał radiowy modułu poniżej tej wartości uznaje się za krytyczny.",
      edBatteryLow: "Bateria słaba poniżej",
      edBatteryLowHelp: "Baterię poniżej tej wartości uznaje się za słabą.",
      edBatteryCritical: "Bateria krytyczna poniżej",
      edBatteryCriticalHelp: "Baterię poniżej tej wartości uznaje się za krytyczną.",
      edIconSource: "Symbol",
      edIconSourceHelp: "Logo Netatmo, symbol MDI lub własny obraz.",
      iconSourceLogo: "Logo Netatmo",
      iconSourceMdi: "Symbol MDI",
      iconSourceImage: "Własny obraz",
      edIconImage: "Obraz",
      edIconImageHelp: "Adres obrazu; obraz możesz też przesłać przyciskiem.",
      edIconStepHelp: "Symbol dla tego zakresu. Zakresy wynikają z progów w sekcji Zawartość.",
    },
    cs: {
      title: "Netatmo",
      loading: "Načítání…",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 den" : n >= 2 && n <= 4 ? `${n} dny` : `${n} dní`),
      ago: (span) => `před ${String(span).replace(/ den$/, " dnem").replace(/ dní$/, " dny")}`,
      now: "nyní",
      edPanelSettings: "Nastavení",
      edPanelSettingsDesc: "Obecné a obsah",
      edPanelLayout: "Rozvržení",
      edPanelLayoutDesc: "Obecné, barvy a písma, symboly",
      edGroupGeneral: "Obecné",
      edGroupContent: "Obsah",
      edGroupFonts: "Barvy a písma",
      edGroupSymbols: "Symboly",
      edLayout: "Formát",
      layoutRoute: "Trasa",
      layoutDevice: "Zařízení",
      layoutMinimal: "Minimální",
      edTitle: "Název karty",
      edHideTitle: "Skrýt",
      edHideTitleHelp: "Skryje název, i když je výše vyplněný. Vše ostatní na řádku názvu zůstává.",
      edShowSubline: "Zobrazit podtitul",
      edShowPill: "Zobrazit stav",
      edShowPillHelp: "Štítek s celkovým stavem: Vše OK, nebo co není v pořádku.",
      edTapAction: "Chování při klepnutí",
      edBlockShow: "Bloky",
      edBlockShowHelp: "Z čeho se karta skládá, shora dolů.",
      edBlockRoute: "Trasa",
      edShowInternet: "Internet",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Rádiové spojení",
      edBlockDevices: "Zařízení",
      edShowCaptions: "Zobrazit doplňující údaje",
      edShowStatus: "Stavové dlaždice",
      edShowBattery: "Baterie",
      edShowDetails: "Podrobnosti",
      edElCardBg: "Pozadí karty",
      edElCardBgHelp: "Vlastní barva a vlastní obrázek za celou kartou.",
      edCardBgEnable: "Zobrazit pozadí",
      edCardBgEnableHelp: "Vykreslí barvu a obrázek nastavené níže. Po vypnutí karta ponechá pozadí z motivu.",
      edCardBgColor: "Barva",
      edCardBgColorHelp: "Barva pozadí karty.",
      edCardBgImage: "Obrázek",
      edCardBgImageHelp: "Nahrajte obrázek, nebo vložte URL či místní cestu. JPEG, PNG, GIF a WebP. Ať je malý: karta na něj čeká při každém načtení.",
      edCardBgImagePlaceholder: "např. /local/muj-obrazek.jpg",
      edCardBgUpload: "Nahrát obrázek",
      edCardBgClear: "Odebrat obrázek",
      edCardBgSize: "Chování obrázku",
      edCardBgSizeHelp: "Jak obrázek doléhá k okrajům karty.",
      edCardBgOpacity: "Průhlednost",
      edCardBgOpacityHelp: "Kolik z barvy a obrázku je vidět, v procentech.",
      bgSizeCover: "Vyplnit",
      bgSizeContain: "Přizpůsobit",
      bgSizeAuto: "Původní velikost",
      bgSizeRepeat: "Opakovat",
      edElStatus: "Stavové barvy",
      edColorOk: "Vše v pořádku",
      edColorWarn: "Varování",
      edColorBad: "Problém",
      edColorUnknown: "Neznámý",
      edElTitle: "Název karty",
      edElTitleHelp: "Název karty.",
      edIcon: "Symbol",
      edElSubline: "Podtitul",
      edElPill: "Stavový štítek",
      edElPillHelp: "Štítek vpravo na řádku názvu: Vše OK, nebo problém.",
      edPillTexts: "Stavové texty",
      edElTile: "Popisky dlaždic",
      edElTileValue: "Stavy v dlaždicích",
      edElBatteryLabel: "Popisek baterie",
      edElBatteryVolt: "Napětí baterie",
      edElBatteryValue: "Hodnota baterie",
      edElDetails: "Hodnoty podrobností",
      edElDetailsHead: "Nadpisy podrobností",
      edElBatteryAxisY: "Osa Y grafu",
      edElBatteryAxisX: "Osa X grafu",
      edElGraph: "Graf baterie",
      edElDetailsLabel: "Popisky podrobností",
      edElCaption: "Doplňující údaje",
      edElInternet: "Internet",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Rádiové spojení",
      edElBatterySym: "Baterie",
      edElLine: "Spojovací čára",
      edLineWidth: "Tloušťka",
      edLineWidthHelp: "Tloušťka čáry v pixelech.",
      edLineOpacity: "Průhlednost",
      edLineOpacityHelp: "Jak výrazná čára je, v procentech: nižší hodnota ji nechá ustoupit za symboly.",
      edDrawingSize: "Velikost kresby",
      edDrawingSizeHelp: "Výška kresby, např. 140px; šířka se přizpůsobí. Prázdné pole ponechá velikost, v jaké ji kreslí každý formát.",
      edStateConnected: "Připojeno",
      edStateNotConnected: "Nepřipojeno",
      edStateNoConnection: "Žádné připojení",
      edStateUnknown: "Neznámý",
      edLevelGood: "Dobrý",
      edLevelWeak: "Slabý",
      edLevelFine: "V pořádku",
      edLevelLow: "Nízký",
      edLevelCritical: "Kritický",
      edSymbolColor: "Barva symbolu",
      edSymbolColorHelp: "Přepíše výchozí barvu tohoto stavu ze stavových barev v části Rozvržení → Obecné.",
      edSymbolSize: "Velikost symbolu",
      edSymbolSizeHelp: "Např. 24px. Prázdné pole ponechá velikost, v jaké ho kreslí každý formát.",
      edStateTextColorHelp: "Barva textu v každém stavu. Prázdné pole: barva motivu, když je vše v pořádku, při varování nebo problému stavové barvy z části Rozvržení → Obecné. Vlastní barva je nahradí a text pak stav už neukazuje.",
      edColor: "Barva",
      edColorHelp: "Barva textu. Prázdné pole ponechá barvu motivu.",
      edPillColorHelp: "Jedna pevná barva textu štítku v každém stavu - vše v pořádku, varování i problém. Pro štítek přepíše stavové barvy z části Rozvržení → Obecné, jeho text pak stav už neukazuje; pozadí ho ukazuje dál. Prázdné pole ponechá stavové barvy.",
      edColorPlaceholder: "např. #ff5722 nebo var(--my-red)",
      edFont: "Písmo",
      edFontHelp: "Velikost písma a zda je tučné, kurzívou, psané verzálkami nebo podtržené.",
      edFontPlaceholder: "např. 1.2em nebo 20px",
      edBold: "Tučné",
      edItalic: "Kurzíva",
      edUppercase: "Verzálky",
      edUnderline: "Podtržení",
      edLetterSpacing: "Rozestup písmen",
      edLetterSpacingHelp: "Mezera mezi písmeny. Prázdné pole ponechá rozestup samotného písma.",
      edLetterSpacingPlaceholder: "např. 0.05em nebo 1px",
      presetDefault: "Výchozí",
      presetPrimary: "Primární",
      presetAccent: "Zvýraznění",
      presetRed: "Červená",
      presetPink: "Růžová",
      presetPurple: "Fialová",
      presetDeepPurple: "Tmavě fialová",
      presetIndigo: "Indigová",
      presetBlue: "Modrá",
      presetLightBlue: "Světle modrá",
      presetCyan: "Azurová",
      presetTeal: "Modrozelená",
      presetGreen: "Zelená",
      presetLightGreen: "Světle zelená",
      presetLime: "Limetková",
      presetYellow: "Žlutá",
      presetAmber: "Jantarová",
      presetOrange: "Oranžová",
      presetDeepOrange: "Tmavě oranžová",
      presetBrown: "Hnědá",
      presetGrey: "Šedá",
      presetBlueGrey: "Modrošedá",
      presetCustom: "Vlastní",
      noEntry: "Není nastavena žádná položka Netatmo Weather Station.",
      entryGone: "Stanice zobrazená touto kartou už neexistuje. Vyberte jinou v nastavení karty.",
      failed: (e) => `Stanici se nepodařilo načíst: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Vše OK",
      cloudOff: (span) => `Žádná data z Netatmo už ${span}`,
      cloudOffShort: "Žádná data z Netatmo",
      stationOffline: (span) => `Stanice bez spojení už ${span}`,
      stationOfflineShort: "Stanice bez spojení",
      moduleOffline: (name, span) => `${name}: bez spojení už ${span}`,
      moduleOfflineShort: (name) => `${name}: bez spojení`,
      batteryLow: (name, pct) => `${name}: baterie slabá, ${pct}`,
      batteryCritical: (name, pct) => `${name}: baterie kritická, ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi kritická: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi slabá: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: rádiový signál kritický, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: rádiový signál slabý, ${dbm}`,
      pillNames: {
        ok: "Vše OK",
        cloud_offline: "Žádná data z Netatmo",
        station_offline: "Stanice bez spojení",
        module_offline: "Modul bez spojení",
        battery_critical: "Baterie kritická",
        battery_low: "Baterie slabá",
        wifi_critical: "Wi-Fi kritická",
        wifi_weak: "Wi-Fi slabá",
        radio_critical: "Rádiový signál kritický",
        radio_weak: "Rádiový signál slabý",
      },
      devNormal: "Připojeno",
      devOffline: "Bez spojení",
      devUnknown: "Neznámý",
      seenAgo: (span) => `Viděno před ${String(span).replace(/ den$/, " dnem").replace(/ dní$/, " dny")}`,
      silentFor: (span) => `Bez spojení už ${span}`,
      measuredAgo: (span) => `Měřeno před ${String(span).replace(/ den$/, " dnem").replace(/ dní$/, " dny")}`,
      sceneInternet: "Internet",
      tileCloud: "Netatmo",
      tileStation: "Stanice",
      kindNames: { station: "Stanice", outdoor: "Venkovní modul", indoor: "Vnitřní modul", rain: "Srážkoměr", wind: "Anemometr" },
      wifi: "Wi-Fi",
      radio: "Rádiové spojení",
      battery: "Baterie",
      today: "Dnes",
      lastHour: (v) => `za poslední hodinu ${v}`,
      gusts: (v) => `nárazy ${v}`,
      cardinals: ["S", "SSV", "SV", "VSV", "V", "VJV", "JV", "JJV", "J", "JJZ", "JZ", "ZJZ", "Z", "ZSZ", "SZ", "SSZ"],
      detWifi: "Signál Wi-Fi",
      detRadio: "Rádiový signál",
      detBattery: "Baterie",
      detFirmware: "Firmware",
      detLastSeen: "Naposledy viděno",
      detLastMeasured: "Poslední měření",
      detSetup: "Nastaveno",
      detAnswer: "Poslední odpověď",
      // ---- editor
      edStation: "Stanice",
      edStationHelp: "Kterou stanici karta zobrazuje. Prázdné pole zvolí první.",
      edStationFirst: "První stanice",
      edLayoutHelp: "Trasa: cesta dat, z internetu přes stanici ke každému modulu. Zařízení: stanice a její moduly vedle sebe. Minimální: jeden řádek se stavy trasy v podobě barevných symbolů.",
      edTitleHelp: "Prázdné pole zobrazí Netatmo.",
      edShowIcon: "Zobrazit symbol Netatmo",
      edShowIconHelp: "Symbol na začátku řádku názvu: logo Netatmo, pokud v části Rozvržení není zvolen jiný.",
      edShowSublineHelp: "Čas posledního měření stanice, pod názvem.",
      edTapActionHelp: "Co udělá klepnutí na kartu. Výchozí: každá část otevře svou entitu. Jakákoli jiná akce udělá z celé karty jednu dotykovou plochu; symbol Netatmo si ponechá svou.",
      edOpenUi: "Symbol Netatmo otevře Netatmo",
      edOpenUiHelp: "Kliknutí na symbol otevře webovou aplikaci Netatmo v novém panelu prohlížeče.",
      edBlockRouteHelp: "Části trasy, každá s vlastním přepínačem. Spojení s vypnutým symbolem se dál kreslí jako čára.",
      edShowInternetHelp: "Symbol internetu na začátku: zelený, dokud Netatmo dodává data stanice.",
      edShowWifiHelp: "Wi-Fi stanice: proužky signálu mezi internetem a stanicí.",
      edShowRadioHelp: "Rádiové spojení mezi stanicí a každým modulem: proužky signálu.",
      edBlockDevicesHelp: "Stanice a každý modul, každý s vlastním přepínačem.",
      edShowDeviceHelp: "Zobrazí tento modul na kartě se vším, co o něm karta uvádí. Šipky mění pořadí.",
      edShowStationHelp: "Zobrazí stanici na kartě: její kresbu, dlaždici měření a podrobnosti.",
      edElCloud: "Stavová dlaždice Netatmo",
      edElCloudHelp: "Symbol před Netatmo ve stavových dlaždicích.",
      edCloudIconHelp: "Libovolný symbol MDI na jeho místě.",
      edMoveUp: "Nahoru",
      edMoveDown: "Dolů",
      edShowCaptionsHelp: "Slova a čísla vedle symbolů: Internet, signál v dBm, procenta baterie, kdy bylo zařízení naposledy viděno.",
      edShowTexts: "Názvy a stavy",
      edShowTextsHelp: "Vedle každé kresby název zařízení a kdy bylo naposledy viděno.",
      edShowValues: "Měření",
      edShowValuesHelp: "Jedna dlaždice na zařízení s tím, co právě měří. Každá hodnota otevře svou entitu.",
      edShowStatusHelp: "Netatmo, stanice a každý modul vedle sebe, každý se stavem připojení a řádkem podrobností.",
      edShowBatteryHelp: "Procenta a napětí baterie každého modulu a jejich průběh za dny nastavené níže.",
      edBatteryDays: "Průběh baterie",
      edBatteryDaysHelp: "Kolik dní zpět graf baterie sahá.",
      edDays: "dní",
      edShowDetailsHelp: "Zápatí s jednou skupinou na zařízení: signál, baterie, firmware, naposledy viděno a poslední měření.",
      edElStatusHelp: "Čtyři barvy, kterými se kreslí každý stav: symboly a čáry trasy, štítek, dlaždice a baterie.",
      edColorOkHelp: "Připojeno, signál i baterie v pořádku. Prázdné pole použije zelenou barvu motivu.",
      edColorWarnHelp: "Slabá baterie a slabý signál Wi-Fi nebo rádiový signál, podle prahů v části Obsah. Prázdné pole použije jantarovou barvu motivu.",
      edColorBadHelp: "Žádná data z Netatmo, stanice nebo modul bez spojení, kritická baterie nebo signál. Prázdné pole použije červenou barvu motivu.",
      edColorUnknownHelp: "Co nelze zjistit, když Netatmo nedodává data nebo je stanice bez spojení. Prázdné pole použije šedou barvu motivu.",
      edColorBrand: "Barva Netatmo",
      edColorBrandHelp: "Barva symbolu MDI. Prázdné pole ponechá oranžovou barvu Netatmo.",
      edIconHelp: "Libovolný symbol MDI na jeho místě.",
      edElSublineHelp: "Čas posledního měření stanice.",
      edPillTextsHelp: "Text stavového štítku pro každý stav - ve formátu Minimální je to nápověda řádku. {name} zastupuje modul, {value} hodnotu, {time} dobu trvání.",
      edPillTextHelp: "Prázdné pole ponechá text zobrazený v poli.",
      edElDevName: "Názvy zařízení",
      edElDevNameHelp: "Název vedle každé kresby.",
      edElDevState: "Stavy zařízení",
      edElDevStateHelp: "Pod názvem, kdy bylo zařízení naposledy viděno.",
      edElValueLabel: "Popisky měření",
      edElValueLabelHelp: "Název zařízení nahoře v každé dlaždici měření.",
      edElValueMain: "Hlavní měření",
      edElValueMainHelp: "Velké číslo v každé dlaždici měření.",
      edElValueSub: "Další měření",
      edElValueSubHelp: "Řádek menších hodnot pod ním.",
      edElTileHelp: "Malý nadpis každé stavové dlaždice a řádek podrobností pod jejím stavem.",
      edElTileValueHelp: "Stav v každé dlaždici tak, jak ho píše Home Assistant: Připojeno nebo Odpojeno.",
      edElBatteryLabelHelp: "Slovo Baterie a název modulu nad grafem.",
      edElBatteryVoltHelp: "Napětí vedle procent.",
      edElBatteryValueHelp: "Procenta, velká.",
      edElDetailsHelp: "Hodnoty vpravo v podrobnostech.",
      edElDetailsHeadHelp: "Názvy zařízení nad podrobnostmi.",
      edElBatteryAxisYHelp: "Procenta vlevo od grafu baterie.",
      edElBatteryAxisXHelp: "Počáteční datum a „nyní“ pod grafem baterie.",
      edElGraphHelp: "Čára grafu baterie: její tloušťka a barva v každém rozsahu.",
      edElDetailsLabelHelp: "Názvy vlevo v podrobnostech.",
      edElSymbol: "Symbol Netatmo",
      edElSymbolHelp: "Symbol na začátku řádku názvu: logo Netatmo, symbol MDI nebo vlastní obrázek, a jeho velikost.",
      edElCaptionHelp: "Slova a čísla vedle symbolů: Internet, signály v dBm, procenta baterie.",
      edElInternetHelp: "Symbol na začátku trasy v každém stavu, každý s vlastní barvou a velikostí.",
      edElWifiSymHelp: "Symbol Wi-Fi stanice v každém rozsahu jejího signálu, každý s vlastní barvou a velikostí.",
      edElRadioSymHelp: "Symbol rádiového spojení modulu v každém rozsahu jeho signálu, každý s vlastní barvou a velikostí.",
      edElBatterySymHelp: "Symbol baterie modulu v každém rozsahu, každý s vlastní barvou a velikostí.",
      edElLineHelp: "Čára mezi částmi trasy: její tloušťka, průhlednost a barva v každém stavu spojení.",
      edElDevSymHelp: "Velikost kresby ve formátech Trasa a Zařízení a symbol pro každý stav: v řádku formátu Minimální a před názvem v dlaždici.",
      edStateHelp: {
        internet_ok: "Symbol, když Netatmo dodává data stanice.",
        internet_bad: "Symbol, když Netatmo data nedodává.",
        internet_unknown: "Symbol, když ještě není nic známo.",
        wifi_off: "Symbol, když je stanice bez spojení.",
        wifi_unknown: "Symbol, když Netatmo data nedodává, a signál proto není znám.",
        radio_off: "Symbol, když je modul bez spojení.",
        radio_unknown: "Symbol, když je stanice bez spojení, a signál modulu proto není znám.",
        battery_unknown: "Symbol, když není znám stav baterie.",
        device: "Symbol, když je zařízení v tomto stavu: v řádku formátu Minimální a ve svých dlaždicích.",
      },
      edBlockLimits: "Prahy",
      edBlockLimitsHelp: "Od jaké hodnoty se signál považuje za slabý nebo kritický a baterie za slabou nebo kritickou. Určují barvy, symboly a stav.",
      edWifiWeak: "Wi-Fi slabá pod",
      edWifiWeakHelp: "Signál Wi-Fi stanice pod touto hodnotou se považuje za slabý.",
      edWifiCritical: "Wi-Fi kritická pod",
      edWifiCriticalHelp: "Signál Wi-Fi stanice pod touto hodnotou se považuje za kritický.",
      edRadioWeak: "Rádiový signál slabý pod",
      edRadioWeakHelp: "Rádiový signál modulu pod touto hodnotou se považuje za slabý.",
      edRadioCritical: "Rádiový signál kritický pod",
      edRadioCriticalHelp: "Rádiový signál modulu pod touto hodnotou se považuje za kritický.",
      edBatteryLow: "Baterie slabá pod",
      edBatteryLowHelp: "Baterie pod touto hodnotou se považuje za slabou.",
      edBatteryCritical: "Baterie kritická pod",
      edBatteryCriticalHelp: "Baterie pod touto hodnotou se považuje za kritickou.",
      edIconSource: "Symbol",
      edIconSourceHelp: "Logo Netatmo, symbol MDI nebo vlastní obrázek.",
      iconSourceLogo: "Logo Netatmo",
      iconSourceMdi: "Symbol MDI",
      iconSourceImage: "Vlastní obrázek",
      edIconImage: "Obrázek",
      edIconImageHelp: "Adresa obrázku, nebo ho nahrajte tlačítkem.",
      edIconStepHelp: "Symbol pro tento rozsah. Rozsahy se řídí prahy v části Obsah.",
    },
    ru: {
      title: "Netatmo",
      loading: "Загрузка…",
      secs: (n) => `${n} с`,
      mins: (n) => `${n} мин`,
      hours: (n) => `${n} ч`,
      days: (n) => (n % 10 === 1 && n % 100 !== 11 ? `${n} день` : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? `${n} дня` : `${n} дней`),
      ago: (span) => `${span} назад`,
      now: "сейчас",
      edPanelSettings: "Настройки",
      edPanelSettingsDesc: "Общие и содержимое",
      edPanelLayout: "Оформление",
      edPanelLayoutDesc: "Общие, цвета и шрифты, значки",
      edGroupGeneral: "Общие",
      edGroupContent: "Содержимое",
      edGroupFonts: "Цвета и шрифты",
      edGroupSymbols: "Значки",
      edLayout: "Формат",
      layoutRoute: "Маршрут",
      layoutDevice: "Устройство",
      layoutMinimal: "Минимальный",
      edTitle: "Заголовок карточки",
      edHideTitle: "Скрыть",
      edHideTitleHelp: "Скрывает заголовок, даже если он задан выше. Всё остальное в строке заголовка остаётся.",
      edShowSubline: "Показывать подзаголовок",
      edShowPill: "Показывать состояние",
      edShowPillHelp: "Плашка с общим состоянием: Всё OK или что не так.",
      edTapAction: "При нажатии",
      edBlockShow: "Блоки",
      edBlockShowHelp: "Из чего состоит карточка, сверху вниз.",
      edBlockRoute: "Маршрут",
      edShowInternet: "Интернет",
      edShowWifi: "Wi-Fi",
      edShowRadio: "Радиосвязь",
      edBlockDevices: "Устройства",
      edShowCaptions: "Показывать дополнительные данные",
      edShowStatus: "Плитки состояния",
      edShowBattery: "Батарея",
      edShowDetails: "Подробности",
      edElCardBg: "Фон карточки",
      edElCardBgHelp: "Свой цвет и своё изображение позади всей карточки.",
      edCardBgEnable: "Показывать фон",
      edCardBgEnableHelp: "Рисует цвет и изображение, заданные ниже. Если выключено, у карточки остаётся фон из темы.",
      edCardBgColor: "Цвет",
      edCardBgColorHelp: "Цвет фона карточки.",
      edCardBgImage: "Изображение",
      edCardBgImageHelp: "Загрузите изображение или вставьте URL либо локальный путь. JPEG, PNG, GIF и WebP. Пусть оно будет небольшим: карточка ждёт его при каждой загрузке.",
      edCardBgImagePlaceholder: "напр. /local/moyo-izobrazhenie.jpg",
      edCardBgUpload: "Загрузить изображение",
      edCardBgClear: "Убрать изображение",
      edCardBgSize: "Размещение изображения",
      edCardBgSizeHelp: "Как изображение примыкает к краям карточки.",
      edCardBgOpacity: "Непрозрачность",
      edCardBgOpacityHelp: "Насколько видны цвет и изображение, в процентах.",
      bgSizeCover: "Заполнить",
      bgSizeContain: "Вписать",
      bgSizeAuto: "Исходный размер",
      bgSizeRepeat: "Повторять",
      edElStatus: "Цвета состояния",
      edColorOk: "Всё в порядке",
      edColorWarn: "Предупреждение",
      edColorBad: "Проблема",
      edColorUnknown: "Неизвестно",
      edElTitle: "Заголовок карточки",
      edElTitleHelp: "Заголовок карточки.",
      edIcon: "Значок",
      edElSubline: "Подзаголовок",
      edElPill: "Плашка состояния",
      edElPillHelp: "Плашка справа в строке заголовка: Всё OK или проблема.",
      edPillTexts: "Тексты состояния",
      edElTile: "Подписи плиток",
      edElTileValue: "Состояния в плитках",
      edElBatteryLabel: "Подпись батареи",
      edElBatteryVolt: "Напряжение батареи",
      edElBatteryValue: "Заряд батареи",
      edElDetails: "Значения подробностей",
      edElDetailsHead: "Заголовки подробностей",
      edElBatteryAxisY: "Ось Y графика",
      edElBatteryAxisX: "Ось X графика",
      edElGraph: "График батареи",
      edElDetailsLabel: "Подписи подробностей",
      edElCaption: "Дополнительные данные",
      edElInternet: "Интернет",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "Радиосвязь",
      edElBatterySym: "Батарея",
      edElLine: "Линия соединения",
      edLineWidth: "Толщина",
      edLineWidthHelp: "Толщина линии в пикселях.",
      edLineOpacity: "Непрозрачность",
      edLineOpacityHelp: "Насколько заметна линия, в процентах: меньшее значение уводит её за значки.",
      edDrawingSize: "Размер рисунка",
      edDrawingSizeHelp: "Высота рисунка, напр. 140px; ширина подстроится. Пустое поле оставляет размер, в котором его рисует каждый формат.",
      edStateConnected: "Подключено",
      edStateNotConnected: "Не подключено",
      edStateNoConnection: "Нет соединения",
      edStateUnknown: "Неизвестно",
      edLevelGood: "Хороший",
      edLevelWeak: "Слабый",
      edLevelFine: "В порядке",
      edLevelLow: "Низкий",
      edLevelCritical: "Критический",
      edSymbolColor: "Цвет значка",
      edSymbolColorHelp: "Заменяет цвет этого состояния по умолчанию из цветов состояния в разделе Оформление → Общие.",
      edSymbolSize: "Размер значка",
      edSymbolSizeHelp: "Напр. 24px. Пустое поле оставляет размер, в котором его рисует каждый формат.",
      edStateTextColorHelp: "Цвет текста в каждом состоянии. Пустое поле: цвет темы, пока всё в порядке, а при предупреждении или проблеме — цвета состояния из раздела Оформление → Общие. Свой цвет заменяет их, и текст больше не показывает состояние.",
      edColor: "Цвет",
      edColorHelp: "Цвет текста. Пустое поле оставляет цвет темы.",
      edPillColorHelp: "Один постоянный цвет текста плашки в любом состоянии — всё в порядке, предупреждение и проблема. Для плашки он заменяет цвета состояния из раздела Оформление → Общие, и её текст больше не показывает состояние; фон по-прежнему показывает. Пустое поле оставляет цвета состояния.",
      edColorPlaceholder: "напр. #ff5722 или var(--my-red)",
      edFont: "Шрифт",
      edFontHelp: "Размер шрифта и начертание: полужирный, курсив, прописные буквы или подчёркивание.",
      edFontPlaceholder: "напр. 1.2em или 20px",
      edBold: "Полужирный",
      edItalic: "Курсив",
      edUppercase: "Прописные",
      edUnderline: "Подчёркнутый",
      edLetterSpacing: "Межбуквенный интервал",
      edLetterSpacingHelp: "Расстояние между буквами. Пустое поле оставляет интервал самого шрифта.",
      edLetterSpacingPlaceholder: "напр. 0.05em или 1px",
      presetDefault: "По умолчанию",
      presetPrimary: "Основной",
      presetAccent: "Акцентный",
      presetRed: "Красный",
      presetPink: "Розовый",
      presetPurple: "Фиолетовый",
      presetDeepPurple: "Тёмно-фиолетовый",
      presetIndigo: "Индиго",
      presetBlue: "Синий",
      presetLightBlue: "Голубой",
      presetCyan: "Бирюзовый",
      presetTeal: "Сине-зелёный",
      presetGreen: "Зелёный",
      presetLightGreen: "Светло-зелёный",
      presetLime: "Лаймовый",
      presetYellow: "Жёлтый",
      presetAmber: "Янтарный",
      presetOrange: "Оранжевый",
      presetDeepOrange: "Тёмно-оранжевый",
      presetBrown: "Коричневый",
      presetGrey: "Серый",
      presetBlueGrey: "Серо-синий",
      presetCustom: "Свой",
      noEntry: "Не настроено ни одной записи Netatmo Weather Station.",
      entryGone: "Станции, которую показывает эта карточка, больше нет. Выберите другую в настройках карточки.",
      failed: (e) => `Не удалось получить данные станции: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "Всё OK",
      cloudOff: (span) => `Нет данных от Netatmo уже ${span}`,
      cloudOffShort: "Нет данных от Netatmo",
      stationOffline: (span) => `Нет связи со станцией уже ${span}`,
      stationOfflineShort: "Нет связи со станцией",
      moduleOffline: (name, span) => `${name}: нет связи уже ${span}`,
      moduleOfflineShort: (name) => `${name}: нет связи`,
      batteryLow: (name, pct) => `${name}: низкий заряд батареи, ${pct}`,
      batteryCritical: (name, pct) => `${name}: критический заряд батареи, ${pct}`,
      wifiCritical: (dbm) => `Критический сигнал Wi-Fi: ${dbm}`,
      wifiWeak: (dbm) => `Слабый сигнал Wi-Fi: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: критический радиосигнал, ${dbm}`,
      radioWeak: (name, dbm) => `${name}: слабый радиосигнал, ${dbm}`,
      pillNames: {
        ok: "Всё OK",
        cloud_offline: "Нет данных от Netatmo",
        station_offline: "Нет связи со станцией",
        module_offline: "Нет связи с модулем",
        battery_critical: "Критический заряд батареи",
        battery_low: "Низкий заряд батареи",
        wifi_critical: "Критический сигнал Wi-Fi",
        wifi_weak: "Слабый сигнал Wi-Fi",
        radio_critical: "Критический радиосигнал",
        radio_weak: "Слабый радиосигнал",
      },
      devNormal: "Подключено",
      devOffline: "Нет связи",
      devUnknown: "Неизвестно",
      seenAgo: (span) => `Связь была ${span} назад`,
      silentFor: (span) => `Нет связи уже ${span}`,
      measuredAgo: (span) => `Измерено ${span} назад`,
      sceneInternet: "Интернет",
      tileCloud: "Netatmo",
      tileStation: "Станция",
      kindNames: { station: "Станция", outdoor: "Внешний модуль", indoor: "Внутренний модуль", rain: "Дождемер", wind: "Анемометр" },
      wifi: "Wi-Fi",
      radio: "Радиосвязь",
      battery: "Батарея",
      today: "Сегодня",
      lastHour: (v) => `за последний час ${v}`,
      gusts: (v) => `порывы ${v}`,
      cardinals: ["С", "ССВ", "СВ", "ВСВ", "В", "ВЮВ", "ЮВ", "ЮЮВ", "Ю", "ЮЮЗ", "ЮЗ", "ЗЮЗ", "З", "ЗСЗ", "СЗ", "ССЗ"],
      detWifi: "Сигнал Wi-Fi",
      detRadio: "Радиосигнал",
      detBattery: "Батарея",
      detFirmware: "Прошивка",
      detLastSeen: "Последний раз на связи",
      detLastMeasured: "Последнее измерение",
      detSetup: "Настроено",
      detAnswer: "Последний ответ",
      // ---- editor
      edStation: "Станция",
      edStationHelp: "Какую станцию показывает карточка. Если пусто, берётся первая.",
      edStationFirst: "Первая станция",
      edLayoutHelp: "Маршрут: путь данных, из интернета через станцию к каждому модулю. Устройство: станция и её модули рядом. Минимальный: одна строка с состояниями маршрута в виде цветных значков.",
      edTitleHelp: "Если пусто, показывается Netatmo.",
      edShowIcon: "Показывать значок Netatmo",
      edShowIconHelp: "Значок в начале строки заголовка: логотип Netatmo, если в разделе Оформление не выбран другой.",
      edShowSublineHelp: "Время последнего измерения станции, под заголовком.",
      edTapActionHelp: "Что делает нажатие на карточку. По умолчанию: каждая часть открывает свой объект. Любое другое действие делает всю карточку одной областью нажатия; значок Netatmo сохраняет своё действие.",
      edOpenUi: "Значок Netatmo открывает Netatmo",
      edOpenUiHelp: "Щелчок по значку открывает веб-приложение Netatmo в новой вкладке.",
      edBlockRouteHelp: "Части маршрута, у каждой свой переключатель. Соединение с выключенным значком по-прежнему рисуется линией.",
      edShowInternetHelp: "Значок интернета в начале: зелёный, пока Netatmo передаёт данные станции.",
      edShowWifiHelp: "Wi-Fi станции: полоски сигнала между интернетом и станцией.",
      edShowRadioHelp: "Радиосвязь между станцией и каждым модулем: полоски сигнала.",
      edBlockDevicesHelp: "Станция и каждый модуль, у каждого свой переключатель.",
      edShowDeviceHelp: "Показывает этот модуль в карточке со всем, что карточка о нём сообщает. Стрелки меняют порядок.",
      edShowStationHelp: "Показывает станцию в карточке: её рисунок, плитку измерений и подробности.",
      edElCloud: "Плитка состояния Netatmo",
      edElCloudHelp: "Значок перед Netatmo в плитках состояния.",
      edCloudIconHelp: "Любой значок MDI на его месте.",
      edMoveUp: "Вверх",
      edMoveDown: "Вниз",
      edShowCaptionsHelp: "Слова и числа рядом со значками: Интернет, сигнал в dBm, процент заряда батареи, когда устройство последний раз было на связи.",
      edShowTexts: "Названия и состояния",
      edShowTextsHelp: "Рядом с каждым рисунком название устройства и когда оно последний раз было на связи.",
      edShowValues: "Измерения",
      edShowValuesHelp: "По одной плитке на устройство с тем, что оно измеряет сейчас. Каждое значение открывает свой объект.",
      edShowStatusHelp: "Netatmo, станция и каждый модуль рядом, у каждого состояние подключения и строка подробностей.",
      edShowBatteryHelp: "Процент заряда и напряжение батареи каждого модуля и их изменение за число дней, заданное ниже.",
      edBatteryDays: "Динамика заряда батареи",
      edBatteryDaysHelp: "За сколько последних дней строится график батареи.",
      edDays: "дн.",
      edShowDetailsHelp: "Нижний блок с одной группой на устройство: сигнал, батарея, прошивка, последний раз на связи и последнее измерение.",
      edElStatusHelp: "Четыре цвета, которыми рисуется каждое состояние: значки и линии маршрута, плашка, плитки и батарея.",
      edColorOkHelp: "Подключено, сигнал и батарея в порядке. Если пусто, используется зелёный цвет темы.",
      edColorWarnHelp: "Низкий заряд батареи и слабый сигнал Wi-Fi или радиосигнал, по порогам в разделе Содержимое. Если пусто, используется янтарный цвет темы.",
      edColorBadHelp: "Нет данных от Netatmo, нет связи со станцией или модулем, критический заряд батареи или сигнал. Если пусто, используется красный цвет темы.",
      edColorUnknownHelp: "То, что нельзя узнать, пока Netatmo не передаёт данные или нет связи со станцией. Если пусто, используется серый цвет темы.",
      edColorBrand: "Цвет Netatmo",
      edColorBrandHelp: "Цвет значка MDI. Пустое поле оставляет оранжевый цвет Netatmo.",
      edIconHelp: "Любой значок MDI на его месте.",
      edElSublineHelp: "Время последнего измерения станции.",
      edPillTextsHelp: "Текст плашки состояния для каждого состояния — в формате Минимальный это подсказка строки. {name} обозначает модуль, {value} — значение, {time} — длительность.",
      edPillTextHelp: "Пустое поле оставляет текст, показанный в поле.",
      edElDevName: "Названия устройств",
      edElDevNameHelp: "Название рядом с каждым рисунком.",
      edElDevState: "Состояния устройств",
      edElDevStateHelp: "Под названием: когда устройство последний раз было на связи.",
      edElValueLabel: "Подписи измерений",
      edElValueLabelHelp: "Название устройства вверху каждой плитки измерений.",
      edElValueMain: "Основные измерения",
      edElValueMainHelp: "Крупное число в каждой плитке измерений.",
      edElValueSub: "Прочие измерения",
      edElValueSubHelp: "Строка значений помельче под ним.",
      edElTileHelp: "Маленький заголовок каждой плитки состояния и строка подробностей под её состоянием.",
      edElTileValueHelp: "Состояние в каждой плитке так, как его пишет Home Assistant: Подключено или Отключено.",
      edElBatteryLabelHelp: "Слово Батарея и название модуля над графиком.",
      edElBatteryVoltHelp: "Напряжение рядом с процентом заряда.",
      edElBatteryValueHelp: "Процент заряда, крупно.",
      edElDetailsHelp: "Значения справа в подробностях.",
      edElDetailsHeadHelp: "Названия устройств над подробностями.",
      edElBatteryAxisYHelp: "Проценты слева от графика батареи.",
      edElBatteryAxisXHelp: "Дата начала и «сейчас» под графиком батареи.",
      edElGraphHelp: "Линия графика батареи: её толщина и цвет в каждом диапазоне.",
      edElDetailsLabelHelp: "Названия слева в подробностях.",
      edElSymbol: "Значок Netatmo",
      edElSymbolHelp: "Значок в начале строки заголовка: логотип Netatmo, значок MDI или своё изображение, и его размер.",
      edElCaptionHelp: "Слова и числа рядом со значками: Интернет, сигналы в dBm, процент заряда батареи.",
      edElInternetHelp: "Значок в начале маршрута в каждом состоянии, у каждого свой цвет и размер.",
      edElWifiSymHelp: "Значок Wi-Fi станции в каждом диапазоне его сигнала, у каждого свой цвет и размер.",
      edElRadioSymHelp: "Значок радиосвязи модуля в каждом диапазоне его сигнала, у каждого свой цвет и размер.",
      edElBatterySymHelp: "Значок батареи модуля в каждом диапазоне, у каждого свой цвет и размер.",
      edElLineHelp: "Линия между частями маршрута: её толщина, непрозрачность и цвет в каждом состоянии соединения.",
      edElDevSymHelp: "Размер рисунка в форматах Маршрут и Устройство и значок для каждого состояния: в строке формата Минимальный и перед названием в плитке.",
      edStateHelp: {
        internet_ok: "Значок, пока Netatmo передаёт данные станции.",
        internet_bad: "Значок, пока Netatmo не передаёт данные.",
        internet_unknown: "Значок, пока ещё ничего не известно.",
        wifi_off: "Значок, пока нет связи со станцией.",
        wifi_unknown: "Значок, пока Netatmo не передаёт данные и сигнал поэтому неизвестен.",
        radio_off: "Значок, пока нет связи с модулем.",
        radio_unknown: "Значок, пока нет связи со станцией и сигнал модуля поэтому неизвестен.",
        battery_unknown: "Значок, пока заряд батареи неизвестен.",
        device: "Значок, пока устройство в этом состоянии: в строке формата Минимальный и в его плитках.",
      },
      edBlockLimits: "Пороги",
      edBlockLimitsHelp: "С какого значения сигнал считается слабым или критическим, а заряд батареи — низким или критическим. Они определяют цвета, значки и состояние.",
      edWifiWeak: "Порог слабого сигнала Wi-Fi",
      edWifiWeakHelp: "Сигнал Wi-Fi станции ниже этого значения считается слабым.",
      edWifiCritical: "Порог критического сигнала Wi-Fi",
      edWifiCriticalHelp: "Сигнал Wi-Fi станции ниже этого значения считается критическим.",
      edRadioWeak: "Порог слабого радиосигнала",
      edRadioWeakHelp: "Радиосигнал модуля ниже этого значения считается слабым.",
      edRadioCritical: "Порог критического радиосигнала",
      edRadioCriticalHelp: "Радиосигнал модуля ниже этого значения считается критическим.",
      edBatteryLow: "Порог низкого заряда батареи",
      edBatteryLowHelp: "Заряд батареи ниже этого значения считается низким.",
      edBatteryCritical: "Порог критического заряда батареи",
      edBatteryCriticalHelp: "Заряд батареи ниже этого значения считается критическим.",
      edIconSource: "Значок",
      edIconSourceHelp: "Логотип Netatmo, значок MDI или своё изображение.",
      iconSourceLogo: "Логотип Netatmo",
      iconSourceMdi: "Значок MDI",
      iconSourceImage: "Своё изображение",
      edIconImage: "Изображение",
      edIconImageHelp: "Адрес изображения; можно также загрузить его кнопкой.",
      edIconStepHelp: "Значок для этого диапазона. Диапазоны следуют порогам в разделе Содержимое.",
    },
    ja: {
      title: "Netatmo",
      loading: "読み込み中…",
      secs: (n) => `${n}秒`,
      mins: (n) => `${n}分`,
      hours: (n) => `${n}時間`,
      days: (n) => `${n}日`,
      ago: (span) => `${span}前`,
      now: "今",
      edPanelSettings: "設定",
      edPanelSettingsDesc: "全般とコンテンツ",
      edPanelLayout: "レイアウト",
      edPanelLayoutDesc: "全般、色とフォント、アイコン",
      edGroupGeneral: "全般",
      edGroupContent: "コンテンツ",
      edGroupFonts: "色とフォント",
      edGroupSymbols: "アイコン",
      edLayout: "形式",
      layoutRoute: "経路",
      layoutDevice: "デバイス",
      layoutMinimal: "ミニマル",
      edTitle: "カードのタイトル",
      edHideTitle: "非表示",
      edHideTitleHelp: "上でタイトルを設定していても表示しません。タイトル行のほかの要素は残ります。",
      edShowSubline: "サブタイトルを表示",
      edShowPill: "ステータスを表示",
      edShowPillHelp: "全体の状態を示すバッジです。「すべて正常」または問題の内容を表示します。",
      edTapAction: "タップ動作",
      edBlockShow: "ブロック",
      edBlockShowHelp: "カードを構成する要素を上から順に並べています。",
      edBlockRoute: "経路",
      edShowInternet: "インターネット",
      edShowWifi: "Wi-Fi",
      edShowRadio: "無線接続",
      edBlockDevices: "デバイス",
      edShowCaptions: "補足情報を表示",
      edShowStatus: "ステータスタイル",
      edShowBattery: "バッテリー",
      edShowDetails: "詳細",
      edElCardBg: "カードの背景",
      edElCardBgHelp: "カード全体の背景に使う色と画像です。",
      edCardBgEnable: "背景を表示",
      edCardBgEnableHelp: "下の色と画像を描画します。オフにするとテーマの背景のままです。",
      edCardBgColor: "色",
      edCardBgColorHelp: "カードの背景色です。",
      edCardBgImage: "画像",
      edCardBgImageHelp: "アップロードするか、URL またはローカルパスを貼り付けます。JPEG、PNG、GIF、WebP に対応しています。カードは読み込みのたびに画像を待つので、小さいものにしてください。",
      edCardBgImagePlaceholder: "例: /local/my-image.jpg",
      edCardBgUpload: "画像をアップロード",
      edCardBgClear: "画像を削除",
      edCardBgSize: "画像の表示方法",
      edCardBgSizeHelp: "画像をカードの端にどう合わせるかを決めます。",
      edCardBgOpacity: "不透明度",
      edCardBgOpacityHelp: "色と画像をどの程度見せるかをパーセントで指定します。",
      bgSizeCover: "全体を覆う (cover)",
      bgSizeContain: "全体を収める (contain)",
      bgSizeAuto: "実際のサイズ",
      bgSizeRepeat: "繰り返し (タイル)",
      edElStatus: "ステータスの色",
      edColorOk: "すべて正常",
      edColorWarn: "警告",
      edColorBad: "問題",
      edColorUnknown: "不明",
      edElTitle: "カードのタイトル",
      edElTitleHelp: "カードのタイトルです。",
      edIcon: "アイコン",
      edElSubline: "サブタイトル",
      edElPill: "ステータスバッジ",
      edElPillHelp: "タイトル行の右にあるバッジです。「すべて正常」または問題を表示します。",
      edPillTexts: "ステータスのテキスト",
      edElTile: "タイルのラベル",
      edElTileValue: "タイルの状態",
      edElBatteryLabel: "バッテリーのラベル",
      edElBatteryVolt: "バッテリー電圧",
      edElBatteryValue: "バッテリーの数値",
      edElDetails: "詳細の値",
      edElDetailsHead: "詳細の見出し",
      edElBatteryAxisY: "グラフの Y 軸",
      edElBatteryAxisX: "グラフの X 軸",
      edElGraph: "バッテリーグラフ",
      edElDetailsLabel: "詳細のラベル",
      edElCaption: "補足情報",
      edElInternet: "インターネット",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "無線接続",
      edElBatterySym: "バッテリー",
      edElLine: "接続線",
      edLineWidth: "太さ",
      edLineWidthHelp: "線の太さ (ピクセル) です。",
      edLineOpacity: "不透明度",
      edLineOpacityHelp: "線の濃さをパーセントで指定します。低くするとアイコンより目立たなくなります。",
      edDrawingSize: "イラストのサイズ",
      edDrawingSizeHelp: "イラストの高さです (例: 140px)。幅は自動で決まります。空欄なら各形式の既定サイズです。",
      edStateConnected: "接続済み",
      edStateNotConnected: "未接続",
      edStateNoConnection: "接続なし",
      edStateUnknown: "不明",
      edLevelGood: "良好",
      edLevelWeak: "弱い",
      edLevelFine: "正常",
      edLevelLow: "低下",
      edLevelCritical: "危険域",
      edSymbolColor: "アイコンの色",
      edSymbolColorHelp: "この状態の既定色 (「レイアウト → 全般」のステータスの色) を上書きします。",
      edSymbolSize: "アイコンのサイズ",
      edSymbolSizeHelp: "例: 24px。空欄なら各形式の既定サイズです。",
      edStateTextColorHelp: "すべての状態での文字色です。空欄の場合、正常時はテーマの色、警告や問題のときは「レイアウト → 全般」のステータスの色になります。色を指定するとそれらに置き換わるため、文字で状態を区別できなくなります。",
      edColor: "色",
      edColorHelp: "文字色です。空欄ならテーマの色のままです。",
      edPillColorHelp: "正常・警告・問題のどの状態でもバッジに使う固定の文字色です。バッジについては「レイアウト → 全般」のステータスの色を上書きするため、文字では状態を区別できなくなりますが、背景は状態を示し続けます。空欄ならステータスの色のままです。",
      edColorPlaceholder: "例: #ff5722 または var(--my-red)",
      edFont: "フォント",
      edFontHelp: "文字サイズと、太字・斜体・大文字・下線の指定です。",
      edFontPlaceholder: "例: 1.2em または 20px",
      edBold: "太字",
      edItalic: "斜体",
      edUppercase: "大文字",
      edUnderline: "下線",
      edLetterSpacing: "字間",
      edLetterSpacingHelp: "文字と文字の間隔です。空欄ならフォント本来の間隔です。",
      edLetterSpacingPlaceholder: "例: 0.05em または 1px",
      presetDefault: "既定",
      presetPrimary: "プライマリ",
      presetAccent: "アクセント",
      presetRed: "赤",
      presetPink: "ピンク",
      presetPurple: "紫",
      presetDeepPurple: "濃い紫",
      presetIndigo: "インディゴ",
      presetBlue: "青",
      presetLightBlue: "ライトブルー",
      presetCyan: "シアン",
      presetTeal: "ティール",
      presetGreen: "緑",
      presetLightGreen: "ライトグリーン",
      presetLime: "ライム",
      presetYellow: "黄",
      presetAmber: "アンバー",
      presetOrange: "オレンジ",
      presetDeepOrange: "濃いオレンジ",
      presetBrown: "茶",
      presetGrey: "グレー",
      presetBlueGrey: "ブルーグレー",
      presetCustom: "カスタム",
      noEntry: "Netatmo Weather Station のエントリが設定されていません。",
      entryGone: "このカードが表示するステーションはもうありません。カードの設定で選び直してください。",
      failed: (e) => `ステーションを読み取れませんでした: ${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "すべて正常",
      cloudOff: (span) => `${span}前から Netatmo のデータなし`,
      cloudOffShort: "Netatmo のデータなし",
      stationOffline: (span) => `${span}前からステーションに接続不可`,
      stationOfflineShort: "ステーションに接続不可",
      moduleOffline: (name, span) => `${span}前から${name}に接続不可`,
      moduleOfflineShort: (name) => `${name}に接続不可`,
      batteryLow: (name, pct) => `${name}: バッテリー低下、${pct}`,
      batteryCritical: (name, pct) => `${name}: バッテリー危険域、${pct}`,
      wifiCritical: (dbm) => `Wi-Fi が危険域: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi が弱い: ${dbm}`,
      radioCritical: (name, dbm) => `${name}: 無線信号が危険域、${dbm}`,
      radioWeak: (name, dbm) => `${name}: 無線信号が弱い、${dbm}`,
      pillNames: {
        ok: "すべて正常",
        cloud_offline: "Netatmo のデータなし",
        station_offline: "ステーションに接続不可",
        module_offline: "モジュールに接続不可",
        battery_critical: "バッテリー危険域",
        battery_low: "バッテリー低下",
        wifi_critical: "Wi-Fi が危険域",
        wifi_weak: "Wi-Fi が弱い",
        radio_critical: "無線信号が危険域",
        radio_weak: "無線信号が弱い",
      },
      devNormal: "接続済み",
      devOffline: "接続不可",
      devUnknown: "不明",
      seenAgo: (span) => `${span}前に確認`,
      silentFor: (span) => `${span}前から接続不可`,
      measuredAgo: (span) => `${span}前に測定`,
      sceneInternet: "インターネット",
      tileCloud: "Netatmo",
      tileStation: "ステーション",
      kindNames: { station: "ステーション", outdoor: "屋外モジュール", indoor: "屋内モジュール", rain: "雨量計", wind: "風速計" },
      wifi: "Wi-Fi",
      radio: "無線接続",
      battery: "バッテリー",
      today: "今日",
      lastHour: (v) => `直近1時間 ${v}`,
      gusts: (v) => `突風 ${v}`,
      cardinals: ["北", "北北東", "北東", "東北東", "東", "東南東", "南東", "南南東", "南", "南南西", "南西", "西南西", "西", "西北西", "北西", "北北西"],
      detWifi: "Wi-Fi 信号",
      detRadio: "無線信号",
      detBattery: "バッテリー",
      detFirmware: "ファームウェア",
      detLastSeen: "最終確認",
      detLastMeasured: "最終測定",
      detSetup: "セットアップ日",
      detAnswer: "最終応答",
      // ---- editor
      edStation: "ステーション",
      edStationHelp: "カードに表示するステーションです。空欄なら最初のステーションになります。",
      edStationFirst: "最初のステーション",
      edLayoutHelp: "経路: インターネットからステーションを経て各モジュールまで、データの通り道を表示します。デバイス: ステーションとモジュールを横に並べます。ミニマル: 経路の各状態を色付きアイコンで 1 行に表示します。",
      edTitleHelp: "空欄なら Netatmo と表示します。",
      edShowIcon: "Netatmo アイコンを表示",
      edShowIconHelp: "タイトル行の先頭のアイコンです。レイアウトで別のものを設定しない限り Netatmo のロゴです。",
      edShowSublineHelp: "ステーションの最終測定時刻をタイトルの下に表示します。",
      edTapActionHelp: "カードをタップしたときの動作です。既定では各部分がそれぞれのエンティティを開きます。ほかの動作にするとカード全体が 1 つのタップ領域になりますが、Netatmo アイコンは独自の動作のままです。",
      edOpenUi: "Netatmo アイコンで Netatmo を開く",
      edOpenUiHelp: "アイコンをクリックすると Netatmo のウェブアプリを新しいタブで開きます。",
      edBlockRouteHelp: "経路の各部分を個別に切り替えます。アイコンをオフにした接続も線としては描かれます。",
      edShowInternetHelp: "先頭のインターネットアイコンです。Netatmo がステーションのデータを届けている間は緑になります。",
      edShowWifiHelp: "ステーションの Wi-Fi です。インターネットとステーションの間に信号バーを表示します。",
      edShowRadioHelp: "ステーションと各モジュールの間の無線接続です。信号バーで表示します。",
      edBlockDevicesHelp: "ステーションと各モジュールを個別に切り替えます。",
      edShowDeviceHelp: "このモジュールと、それに関するすべての情報をカードに表示します。矢印で順序を変えられます。",
      edShowStationHelp: "ステーションをカードに表示します。イラスト、測定値タイル、詳細が対象です。",
      edElCloud: "Netatmo のステータスタイル",
      edElCloudHelp: "ステータスタイルで Netatmo の前に付くアイコンです。",
      edCloudIconHelp: "任意の MDI アイコンに置き換えられます。",
      edMoveUp: "上へ移動",
      edMoveDown: "下へ移動",
      edShowCaptionsHelp: "アイコンの横の文字と数値です。インターネット、dBm 単位の信号、バッテリーのパーセント、デバイスの最終確認時刻を表示します。",
      edShowTexts: "名前と状態",
      edShowTextsHelp: "各イラストの横にデバイスの名前と最終確認時刻を表示します。",
      edShowValues: "測定値",
      edShowValuesHelp: "デバイスごとに現在の測定値のタイルを 1 つ表示します。各数値からエンティティを開けます。",
      edShowStatusHelp: "Netatmo、ステーション、各モジュールを横に並べ、それぞれの接続状態と 1 行の詳細を表示します。",
      edShowBatteryHelp: "各モジュールのバッテリーのパーセント、電圧、下で設定した日数分の推移を表示します。",
      edBatteryDays: "バッテリーの推移",
      edBatteryDaysHelp: "バッテリーグラフを何日前までさかのぼるかを指定します。",
      edDays: "日",
      edShowDetailsHelp: "デバイスごとにまとめたフッターです。信号、バッテリー、ファームウェア、最終確認、最終測定を表示します。",
      edElStatusHelp: "すべての状態の描画に使う 4 色です。経路のアイコンと線、バッジ、タイル、バッテリーに使われます。",
      edColorOkHelp: "接続済みで、信号とバッテリーが正常な状態です。空欄ならテーマの緑になります。",
      edColorWarnHelp: "コンテンツのしきい値で判定した、バッテリー低下や Wi-Fi・無線信号が弱い状態です。空欄ならテーマのアンバーになります。",
      edColorBadHelp: "Netatmo のデータなし、ステーションやモジュールに接続不可、バッテリーや信号が危険域の状態です。空欄ならテーマの赤になります。",
      edColorUnknownHelp: "Netatmo がデータを届けない、またはステーションに接続できないために分からないものです。空欄ならテーマのグレーになります。",
      edColorBrand: "Netatmo の色",
      edColorBrandHelp: "MDI アイコンの色です。空欄なら Netatmo のオレンジのままです。",
      edIconHelp: "任意の MDI アイコンに置き換えられます。",
      edElSublineHelp: "ステーションの最終測定時刻です。",
      edPillTextsHelp: "状態ごとのステータスバッジのテキストです。ミニマルでは行のツールチップになります。{name} はモジュール、{value} は数値、{time} は経過時間を表します。",
      edPillTextHelp: "空欄なら欄に表示されているテキストのままです。",
      edElDevName: "デバイス名",
      edElDevNameHelp: "各イラストの横の名前です。",
      edElDevState: "デバイスの状態",
      edElDevStateHelp: "名前の下に表示する、デバイスの最終確認時刻です。",
      edElValueLabel: "測定値のラベル",
      edElValueLabelHelp: "各測定値タイルの上部にあるデバイス名です。",
      edElValueMain: "主な測定値",
      edElValueMainHelp: "各測定値タイルの大きな数値です。",
      edElValueSub: "その他の測定値",
      edElValueSubHelp: "その下に並ぶ小さな数値の行です。",
      edElTileHelp: "各ステータスタイルの小見出しと、状態の下の詳細の行です。",
      edElTileValueHelp: "各タイルの状態です。Home Assistant の表記どおり「接続済み」または「切断」と表示します。",
      edElBatteryLabelHelp: "グラフの上の「バッテリー」の文字とモジュール名です。",
      edElBatteryVoltHelp: "パーセントの横の電圧です。",
      edElBatteryValueHelp: "大きく表示するパーセントです。",
      edElDetailsHelp: "詳細の右側の数値です。",
      edElDetailsHeadHelp: "詳細の上のデバイス名です。",
      edElBatteryAxisYHelp: "バッテリーグラフの左側のパーセントです。",
      edElBatteryAxisXHelp: "バッテリーグラフの下の開始日と「今」です。",
      edElGraphHelp: "バッテリーグラフの線です。太さと範囲ごとの色を設定します。",
      edElDetailsLabelHelp: "詳細の左側の名前です。",
      edElSymbol: "Netatmo アイコン",
      edElSymbolHelp: "タイトル行の先頭のアイコンです。Netatmo のロゴ、MDI アイコン、自分の画像のいずれかと、そのサイズを設定します。",
      edElCaptionHelp: "アイコンの横の文字と数値です。インターネット、dBm 単位の信号、バッテリーのパーセントを表示します。",
      edElInternetHelp: "経路の先頭のアイコンです。状態ごとに色とサイズを設定できます。",
      edElWifiSymHelp: "ステーションの Wi-Fi のアイコンです。信号の範囲ごとに色とサイズを設定できます。",
      edElRadioSymHelp: "モジュールの無線接続のアイコンです。信号の範囲ごとに色とサイズを設定できます。",
      edElBatterySymHelp: "モジュールのバッテリーアイコンです。範囲ごとに色とサイズを設定できます。",
      edElLineHelp: "経路の各部分をつなぐ線です。太さ、不透明度、接続の状態ごとの色を設定します。",
      edElDevSymHelp: "経路とデバイスでのイラストのサイズと、状態ごとのアイコンです。アイコンはミニマルの行と、タイルの名前の前に表示されます。",
      edStateHelp: {
        internet_ok: "Netatmo がステーションのデータを届けている間のアイコンです。",
        internet_bad: "Netatmo がデータを届けていない間のアイコンです。",
        internet_unknown: "まだ何も分かっていない間のアイコンです。",
        wifi_off: "ステーションに接続できない間のアイコンです。",
        wifi_unknown: "Netatmo がデータを届けず、信号が分からない間のアイコンです。",
        radio_off: "モジュールに接続できない間のアイコンです。",
        radio_unknown: "ステーションに接続できず、モジュールの信号が分からない間のアイコンです。",
        battery_unknown: "バッテリー残量が分からない間のアイコンです。",
        device: "デバイスがこの状態にある間のアイコンです。ミニマルの行とタイルに表示されます。",
      },
      edBlockLimits: "しきい値",
      edBlockLimitsHelp: "信号を「弱い」「危険域」、バッテリーを「低下」「危険域」と判定する境界です。色、アイコン、ステータスがこれで決まります。",
      edWifiWeak: "Wi-Fi が弱いと判定する値",
      edWifiWeakHelp: "ステーションの Wi-Fi 信号がこの値を下回ると「弱い」と判定します。",
      edWifiCritical: "Wi-Fi が危険域と判定する値",
      edWifiCriticalHelp: "ステーションの Wi-Fi 信号がこの値を下回ると「危険域」と判定します。",
      edRadioWeak: "無線信号が弱いと判定する値",
      edRadioWeakHelp: "モジュールの無線信号がこの値を下回ると「弱い」と判定します。",
      edRadioCritical: "無線信号が危険域と判定する値",
      edRadioCriticalHelp: "モジュールの無線信号がこの値を下回ると「危険域」と判定します。",
      edBatteryLow: "バッテリー低下と判定する値",
      edBatteryLowHelp: "バッテリーがこの値を下回ると「低下」と判定します。",
      edBatteryCritical: "バッテリー危険域と判定する値",
      edBatteryCriticalHelp: "バッテリーがこの値を下回ると「危険域」と判定します。",
      edIconSource: "アイコン",
      edIconSourceHelp: "Netatmo のロゴ、MDI アイコン、自分の画像のいずれかです。",
      iconSourceLogo: "Netatmo ロゴ",
      iconSourceMdi: "MDI アイコン",
      iconSourceImage: "自分の画像",
      edIconImage: "画像",
      edIconImageHelp: "画像のアドレスを入力するか、ボタンでアップロードします。",
      edIconStepHelp: "この範囲のアイコンです。範囲はコンテンツのしきい値に従います。",
    },
    "zh-Hans": {
      title: "Netatmo",
      loading: "正在加载…",
      secs: (n) => `${n} 秒`,
      mins: (n) => `${n} 分钟`,
      hours: (n) => `${n} 小时`,
      days: (n) => `${n} 天`,
      ago: (span) => `${span}前`,
      now: "现在",
      edPanelSettings: "设置",
      edPanelSettingsDesc: "常规和内容",
      edPanelLayout: "布局",
      edPanelLayoutDesc: "常规、颜色和字体、图标",
      edGroupGeneral: "常规",
      edGroupContent: "内容",
      edGroupFonts: "颜色和字体",
      edGroupSymbols: "图标",
      edLayout: "格式",
      layoutRoute: "路径",
      layoutDevice: "设备",
      layoutMinimal: "极简",
      edTitle: "卡片标题",
      edHideTitle: "隐藏",
      edHideTitleHelp: "隐藏标题，即使上方已填写。标题行的其他内容保留。",
      edShowSubline: "显示副标题",
      edShowPill: "显示状态",
      edShowPillHelp: "显示整体状态的胶囊：一切正常，或者哪里有问题。",
      edTapAction: "点击行为",
      edBlockShow: "区块",
      edBlockShowHelp: "卡片的组成部分，从上到下。",
      edBlockRoute: "路径",
      edShowInternet: "互联网",
      edShowWifi: "Wi-Fi",
      edShowRadio: "无线连接",
      edBlockDevices: "设备",
      edShowCaptions: "显示附加信息",
      edShowStatus: "状态磁贴",
      edShowBattery: "电池",
      edShowDetails: "详情",
      edElCardBg: "卡片背景",
      edElCardBgHelp: "整张卡片后面的自定义颜色和图片。",
      edCardBgEnable: "显示背景",
      edCardBgEnableHelp: "绘制下方的颜色和图片。关闭后卡片沿用主题的背景。",
      edCardBgColor: "颜色",
      edCardBgColorHelp: "卡片的背景颜色。",
      edCardBgImage: "图片",
      edCardBgImageHelp: "上传图片，或粘贴 URL 或本地路径。支持 JPEG、PNG、GIF 和 WebP。图片应尽量小：卡片每次加载都要等待它。",
      edCardBgImagePlaceholder: "例如 /local/my-image.jpg",
      edCardBgUpload: "上传图片",
      edCardBgClear: "移除图片",
      edCardBgSize: "图片显示方式",
      edCardBgSizeHelp: "图片如何贴合卡片边缘。",
      edCardBgOpacity: "不透明度",
      edCardBgOpacityHelp: "颜色和图片显现的程度，以百分比表示。",
      bgSizeCover: "填满（cover）",
      bgSizeContain: "适应（contain）",
      bgSizeAuto: "实际大小",
      bgSizeRepeat: "重复（平铺）",
      edElStatus: "状态颜色",
      edColorOk: "一切正常",
      edColorWarn: "警告",
      edColorBad: "问题",
      edColorUnknown: "未知",
      edElTitle: "卡片标题",
      edElTitleHelp: "卡片的标题。",
      edIcon: "图标",
      edElSubline: "副标题",
      edElPill: "状态胶囊",
      edElPillHelp: "标题行右侧的胶囊：一切正常，或者问题所在。",
      edPillTexts: "状态文字",
      edElTile: "磁贴标签",
      edElTileValue: "磁贴状态",
      edElBatteryLabel: "电池标签",
      edElBatteryVolt: "电池电压",
      edElBatteryValue: "电池数值",
      edElDetails: "详情数值",
      edElDetailsHead: "详情标题",
      edElBatteryAxisY: "图表 Y 轴",
      edElBatteryAxisX: "图表 X 轴",
      edElGraph: "电池图表",
      edElDetailsLabel: "详情标签",
      edElCaption: "附加信息",
      edElInternet: "互联网",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "无线连接",
      edElBatterySym: "电池",
      edElLine: "连接线",
      edLineWidth: "粗细",
      edLineWidthHelp: "线条的粗细，以像素为单位。",
      edLineOpacity: "不透明度",
      edLineOpacityHelp: "线条的明显程度，以百分比表示：调低后线条会退到图标之后。",
      edDrawingSize: "图示大小",
      edDrawingSizeHelp: "图示的高度，例如 140px；宽度随之变化。留空则保持各格式的默认大小。",
      edStateConnected: "已连接",
      edStateNotConnected: "未连接",
      edStateNoConnection: "无连接",
      edStateUnknown: "未知",
      edLevelGood: "良好",
      edLevelWeak: "弱",
      edLevelFine: "正常",
      edLevelLow: "低",
      edLevelCritical: "严重",
      edSymbolColor: "图标颜色",
      edSymbolColorHelp: "覆盖此状态的默认颜色，即“布局 → 常规”下的状态颜色。",
      edSymbolSize: "图标大小",
      edSymbolSizeHelp: "例如 24px。留空则保持各格式的默认大小。",
      edStateTextColorHelp: "所有状态下的文字颜色。留空：一切正常时用主题的颜色，警告或问题时用“布局 → 常规”下的状态颜色。自定义颜色会取代它们，文字就不再反映状态。",
      edColor: "颜色",
      edColorHelp: "文字颜色。留空则沿用主题的颜色。",
      edPillColorHelp: "胶囊在所有状态下使用的固定文字颜色，无论一切正常、警告还是问题。它会覆盖“布局 → 常规”下用于胶囊的状态颜色，因此文字不再反映状态，但背景仍会反映。留空则沿用状态颜色。",
      edColorPlaceholder: "例如 #ff5722 或 var(--my-red)",
      edFont: "字体",
      edFontHelp: "字号，以及是否加粗、倾斜、大写或加下划线。",
      edFontPlaceholder: "例如 1.2em 或 20px",
      edBold: "加粗",
      edItalic: "倾斜",
      edUppercase: "大写",
      edUnderline: "下划线",
      edLetterSpacing: "字间距",
      edLetterSpacingHelp: "字符之间的间距。留空则保持字体自身的间距。",
      edLetterSpacingPlaceholder: "例如 0.05em 或 1px",
      presetDefault: "默认",
      presetPrimary: "主色",
      presetAccent: "强调色",
      presetRed: "红色",
      presetPink: "粉色",
      presetPurple: "紫色",
      presetDeepPurple: "深紫色",
      presetIndigo: "靛蓝色",
      presetBlue: "蓝色",
      presetLightBlue: "浅蓝色",
      presetCyan: "青色",
      presetTeal: "蓝绿色",
      presetGreen: "绿色",
      presetLightGreen: "浅绿色",
      presetLime: "黄绿色",
      presetYellow: "黄色",
      presetAmber: "琥珀色",
      presetOrange: "橙色",
      presetDeepOrange: "深橙色",
      presetBrown: "棕色",
      presetGrey: "灰色",
      presetBlueGrey: "蓝灰色",
      presetCustom: "自定义",
      noEntry: "尚未设置 Netatmo Weather Station 条目。",
      entryGone: "此卡片显示的气象站已不存在。请在卡片设置中重新选择。",
      failed: (e) => `无法读取气象站：${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "一切正常",
      cloudOff: (span) => `已有 ${span}未收到 Netatmo 数据`,
      cloudOffShort: "未收到 Netatmo 数据",
      stationOffline: (span) => `气象站已有 ${span}无法连接`,
      stationOfflineShort: "气象站无法连接",
      moduleOffline: (name, span) => `${name} 已有 ${span}无法连接`,
      moduleOfflineShort: (name) => `${name} 无法连接`,
      batteryLow: (name, pct) => `${name}：电池电量低，${pct}`,
      batteryCritical: (name, pct) => `${name}：电池电量严重不足，${pct}`,
      wifiCritical: (dbm) => `Wi-Fi 信号极弱：${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi 信号弱：${dbm}`,
      radioCritical: (name, dbm) => `${name}：无线信号极弱，${dbm}`,
      radioWeak: (name, dbm) => `${name}：无线信号弱，${dbm}`,
      pillNames: {
        ok: "一切正常",
        cloud_offline: "未收到 Netatmo 数据",
        station_offline: "气象站无法连接",
        module_offline: "模块无法连接",
        battery_critical: "电池电量严重不足",
        battery_low: "电池电量低",
        wifi_critical: "Wi-Fi 信号极弱",
        wifi_weak: "Wi-Fi 信号弱",
        radio_critical: "无线信号极弱",
        radio_weak: "无线信号弱",
      },
      devNormal: "已连接",
      devOffline: "无法连接",
      devUnknown: "未知",
      seenAgo: (span) => `${span}前在线`,
      silentFor: (span) => `已有 ${span}无法连接`,
      measuredAgo: (span) => `${span}前测量`,
      sceneInternet: "互联网",
      tileCloud: "Netatmo",
      tileStation: "气象站",
      kindNames: { station: "气象站", outdoor: "室外模块", indoor: "室内模块", rain: "雨量计", wind: "风速计" },
      wifi: "Wi-Fi",
      radio: "无线连接",
      battery: "电池",
      today: "今天",
      lastHour: (v) => `过去一小时 ${v}`,
      gusts: (v) => `阵风 ${v}`,
      cardinals: ["北", "北东北", "东北", "东东北", "东", "东东南", "东南", "南东南", "南", "南西南", "西南", "西西南", "西", "西西北", "西北", "北西北"],
      detWifi: "Wi-Fi 信号",
      detRadio: "无线信号",
      detBattery: "电池",
      detFirmware: "固件",
      detLastSeen: "上次在线",
      detLastMeasured: "上次测量",
      detSetup: "安装时间",
      detAnswer: "上次响应",
      // ---- editor
      edStation: "气象站",
      edStationHelp: "卡片显示哪个气象站。留空则取第一个。",
      edStationFirst: "第一个气象站",
      edLayoutHelp: "路径：数据经过的路线，从互联网经气象站到各个模块。设备：气象站及其模块并排显示。极简：一行，用彩色图标显示路径上的各个状态。",
      edTitleHelp: "留空则显示 Netatmo。",
      edShowIcon: "显示 Netatmo 图标",
      edShowIconHelp: "标题行开头的图标：默认为 Netatmo 的徽标，除非在“布局”中另行设置。",
      edShowSublineHelp: "气象站上次测量的时间，显示在标题下方。",
      edTapActionHelp: "点击卡片时的行为。默认：每个部分打开各自的实体。选择其他行为后，整张卡片成为一个点击区域；Netatmo 图标保留自己的行为。",
      edOpenUi: "Netatmo 图标打开 Netatmo",
      edOpenUiHelp: "点击图标会在新标签页中打开 Netatmo 的网页应用。",
      edBlockRouteHelp: "路径的各个部分，各有开关。图标关闭的连接仍会画成一条线。",
      edShowInternetHelp: "开头的互联网图标：Netatmo 提供气象站数据时为绿色。",
      edShowWifiHelp: "气象站的 Wi-Fi：互联网与气象站之间的信号格。",
      edShowRadioHelp: "气象站与各模块之间的无线连接：信号格。",
      edBlockDevicesHelp: "气象站和各个模块，各有开关。",
      edShowDeviceHelp: "在卡片中显示此模块及卡片上与它有关的全部内容。箭头用于调整顺序。",
      edShowStationHelp: "在卡片中显示气象站：它的图示、测量值磁贴和详情。",
      edElCloud: "Netatmo 状态磁贴",
      edElCloudHelp: "状态磁贴中 Netatmo 前面的图标。",
      edCloudIconHelp: "可换成任意 MDI 图标。",
      edMoveUp: "上移",
      edMoveDown: "下移",
      edShowCaptionsHelp: "图标旁的文字和数值：互联网、以 dBm 表示的信号、电池百分比、设备上次在线的时间。",
      edShowTexts: "名称和状态",
      edShowTextsHelp: "每个图示旁显示设备名称及其上次在线的时间。",
      edShowValues: "测量值",
      edShowValuesHelp: "每台设备一个磁贴，显示它当前的测量值。每个数值都可打开对应的实体。",
      edShowStatusHelp: "Netatmo、气象站和各个模块并排显示，各带连接状态和一行详情。",
      edShowBatteryHelp: "每个模块的电池百分比、电压，以及在下方所设天数内的变化。",
      edBatteryDays: "电池变化",
      edBatteryDaysHelp: "电池图表回溯多少天。",
      edDays: "天",
      edShowDetailsHelp: "页脚，每台设备一组：信号、电池、固件、上次在线和上次测量。",
      edElStatusHelp: "绘制所有状态的四种颜色：路径的图标和线条、胶囊、磁贴和电池。",
      edColorOkHelp: "已连接，信号和电池正常。留空则取主题的绿色。",
      edColorWarnHelp: "电池电量低、Wi-Fi 或无线信号弱，按“内容”中的阈值判断。留空则取主题的琥珀色。",
      edColorBadHelp: "未收到 Netatmo 数据、气象站或模块无法连接，以及电池电量严重不足或信号极弱。留空则取主题的红色。",
      edColorUnknownHelp: "Netatmo 不提供数据或气象站无法连接时无法得知的内容。留空则取主题的灰色。",
      edColorBrand: "Netatmo 颜色",
      edColorBrandHelp: "MDI 图标的颜色。留空则保持 Netatmo 的橙色。",
      edIconHelp: "可换成任意 MDI 图标。",
      edElSublineHelp: "气象站上次测量的时间。",
      edPillTextsHelp: "状态胶囊在各状态下的文字；在“极简”格式中是该行的悬停提示。{name} 代表模块，{value} 代表数值，{time} 代表持续时间。",
      edPillTextHelp: "留空则保持输入框中显示的文字。",
      edElDevName: "设备名称",
      edElDevNameHelp: "每个图示旁的名称。",
      edElDevState: "设备状态",
      edElDevStateHelp: "名称下方，设备上次在线的时间。",
      edElValueLabel: "测量值标签",
      edElValueLabelHelp: "每个测量值磁贴顶部的设备名称。",
      edElValueMain: "主要测量值",
      edElValueMainHelp: "每个测量值磁贴中的大号数值。",
      edElValueSub: "其他测量值",
      edElValueSubHelp: "其下方一行较小的数值。",
      edElTileHelp: "每个状态磁贴的小标题，以及状态下方的那行详情。",
      edElTileValueHelp: "每个磁贴中的状态，按 Home Assistant 的写法：已连接或已断开。",
      edElBatteryLabelHelp: "图表上方的“电池”字样和模块名称。",
      edElBatteryVoltHelp: "百分比旁边的电压。",
      edElBatteryValueHelp: "大号显示的百分比。",
      edElDetailsHelp: "详情右侧的数值。",
      edElDetailsHeadHelp: "详情上方的设备名称。",
      edElBatteryAxisYHelp: "电池图表左侧的百分比。",
      edElBatteryAxisXHelp: "电池图表下方的起始日期和“现在”。",
      edElGraphHelp: "电池图表的线条：粗细以及各范围内的颜色。",
      edElDetailsLabelHelp: "详情左侧的名称。",
      edElSymbol: "Netatmo 图标",
      edElSymbolHelp: "标题行开头的图标：Netatmo 的徽标、MDI 图标或你自己的图片，以及它的大小。",
      edElCaptionHelp: "图标旁的文字和数值：互联网、以 dBm 表示的信号、电池百分比。",
      edElInternetHelp: "路径开头的图标在各状态下的样子，各有自己的颜色和大小。",
      edElWifiSymHelp: "气象站 Wi-Fi 的图标在各信号范围内的样子，各有自己的颜色和大小。",
      edElRadioSymHelp: "模块无线连接的图标在各信号范围内的样子，各有自己的颜色和大小。",
      edElBatterySymHelp: "模块的电池图标在各范围内的样子，各有自己的颜色和大小。",
      edElLineHelp: "路径各部分之间的线条：粗细、不透明度以及连接各状态下的颜色。",
      edElDevSymHelp: "图示在“路径”和“设备”格式中的大小，以及各状态的图标：用于极简行和磁贴中的名称前。",
      edStateHelp: {
        internet_ok: "Netatmo 提供气象站数据时的图标。",
        internet_bad: "Netatmo 不提供数据时的图标。",
        internet_unknown: "尚无任何信息时的图标。",
        wifi_off: "气象站无法连接时的图标。",
        wifi_unknown: "Netatmo 不提供数据、信号未知时的图标。",
        radio_off: "模块无法连接时的图标。",
        radio_unknown: "气象站无法连接、模块信号未知时的图标。",
        battery_unknown: "电池电量未知时的图标。",
        device: "设备处于此状态时的图标：用于极简行和它的磁贴。",
      },
      edBlockLimits: "阈值",
      edBlockLimitsHelp: "信号低到多少算作弱或极弱、电池低到多少算作低或严重不足。颜色、图标和状态都据此而定。",
      edWifiWeak: "Wi-Fi 低于此值为弱",
      edWifiWeakHelp: "气象站的 Wi-Fi 信号低于此值即算作弱。",
      edWifiCritical: "Wi-Fi 低于此值为极弱",
      edWifiCriticalHelp: "气象站的 Wi-Fi 信号低于此值即算作极弱。",
      edRadioWeak: "无线信号低于此值为弱",
      edRadioWeakHelp: "模块的无线信号低于此值即算作弱。",
      edRadioCritical: "无线信号低于此值为极弱",
      edRadioCriticalHelp: "模块的无线信号低于此值即算作极弱。",
      edBatteryLow: "电池低于此值为低",
      edBatteryLowHelp: "电池低于此值即算作低。",
      edBatteryCritical: "电池低于此值为严重不足",
      edBatteryCriticalHelp: "电池低于此值即算作严重不足。",
      edIconSource: "图标",
      edIconSourceHelp: "Netatmo 的徽标、MDI 图标或你自己的图片。",
      iconSourceLogo: "Netatmo 徽标",
      iconSourceMdi: "MDI 图标",
      iconSourceImage: "自己的图片",
      edIconImage: "图片",
      edIconImageHelp: "图片的地址，或用按钮上传一张。",
      edIconStepHelp: "此范围的图标。范围依照“内容”中的阈值划分。",
    },
    "zh-Hant": {
      title: "Netatmo",
      loading: "載入中…",
      secs: (n) => `${n} 秒`,
      mins: (n) => `${n} 分鐘`,
      hours: (n) => `${n} 小時`,
      days: (n) => `${n} 天`,
      ago: (span) => `${span}前`,
      now: "現在",
      edPanelSettings: "設定",
      edPanelSettingsDesc: "一般與內容",
      edPanelLayout: "版面配置",
      edPanelLayoutDesc: "一般、顏色與字型、圖示",
      edGroupGeneral: "一般",
      edGroupContent: "內容",
      edGroupFonts: "顏色與字型",
      edGroupSymbols: "圖示",
      edLayout: "格式",
      layoutRoute: "路徑",
      layoutDevice: "裝置",
      layoutMinimal: "精簡",
      edTitle: "面板標題",
      edHideTitle: "隱藏",
      edHideTitleHelp: "隱藏標題，即使上方已填寫。標題列的其他內容會保留。",
      edShowSubline: "顯示副標題",
      edShowPill: "顯示狀態",
      edShowPillHelp: "顯示整體狀態的膠囊：一切正常，或是哪裡有問題。",
      edTapAction: "點擊作用",
      edBlockShow: "區塊",
      edBlockShowHelp: "面板的組成部分，由上而下。",
      edBlockRoute: "路徑",
      edShowInternet: "網際網路",
      edShowWifi: "Wi-Fi",
      edShowRadio: "無線連線",
      edBlockDevices: "裝置",
      edShowCaptions: "顯示附加資訊",
      edShowStatus: "狀態方塊",
      edShowBattery: "電池",
      edShowDetails: "詳細資訊",
      edElCardBg: "面板背景",
      edElCardBgHelp: "整個面板後方的自訂顏色與圖片。",
      edCardBgEnable: "顯示背景",
      edCardBgEnableHelp: "繪製下方的顏色與圖片。關閉後面板沿用主題的背景。",
      edCardBgColor: "顏色",
      edCardBgColorHelp: "面板的背景顏色。",
      edCardBgImage: "圖片",
      edCardBgImageHelp: "上傳圖片，或貼上 URL 或本機路徑。支援 JPEG、PNG、GIF 與 WebP。圖片應盡量小：面板每次載入都要等待它。",
      edCardBgImagePlaceholder: "例如 /local/my-image.jpg",
      edCardBgUpload: "上傳圖片",
      edCardBgClear: "移除圖片",
      edCardBgSize: "圖片顯示方式",
      edCardBgSizeHelp: "圖片如何貼合面板邊緣。",
      edCardBgOpacity: "不透明度",
      edCardBgOpacityHelp: "顏色與圖片顯現的程度，以百分比表示。",
      bgSizeCover: "填滿（cover）",
      bgSizeContain: "符合（contain）",
      bgSizeAuto: "實際大小",
      bgSizeRepeat: "重複（並排）",
      edElStatus: "狀態顏色",
      edColorOk: "一切正常",
      edColorWarn: "警告",
      edColorBad: "問題",
      edColorUnknown: "未知",
      edElTitle: "面板標題",
      edElTitleHelp: "面板的標題。",
      edIcon: "圖示",
      edElSubline: "副標題",
      edElPill: "狀態膠囊",
      edElPillHelp: "標題列右側的膠囊：一切正常，或是問題所在。",
      edPillTexts: "狀態文字",
      edElTile: "方塊標籤",
      edElTileValue: "方塊狀態",
      edElBatteryLabel: "電池標籤",
      edElBatteryVolt: "電池電壓",
      edElBatteryValue: "電池數值",
      edElDetails: "詳細資訊數值",
      edElDetailsHead: "詳細資訊標題",
      edElBatteryAxisY: "圖表 Y 軸",
      edElBatteryAxisX: "圖表 X 軸",
      edElGraph: "電池圖表",
      edElDetailsLabel: "詳細資訊標籤",
      edElCaption: "附加資訊",
      edElInternet: "網際網路",
      edElWifiSym: "Wi-Fi",
      edElRadioSym: "無線連線",
      edElBatterySym: "電池",
      edElLine: "連接線",
      edLineWidth: "粗細",
      edLineWidthHelp: "線條的粗細，以像素為單位。",
      edLineOpacity: "不透明度",
      edLineOpacityHelp: "線條的明顯程度，以百分比表示：調低後線條會退到圖示之後。",
      edDrawingSize: "插圖大小",
      edDrawingSizeHelp: "插圖的高度，例如 140px；寬度隨之調整。留空則維持各格式的預設大小。",
      edStateConnected: "已連線",
      edStateNotConnected: "未連線",
      edStateNoConnection: "無連線",
      edStateUnknown: "未知",
      edLevelGood: "良好",
      edLevelWeak: "弱",
      edLevelFine: "正常",
      edLevelLow: "低",
      edLevelCritical: "嚴重",
      edSymbolColor: "圖示顏色",
      edSymbolColorHelp: "覆寫此狀態的預設顏色，也就是「版面配置 → 一般」下的狀態顏色。",
      edSymbolSize: "圖示大小",
      edSymbolSizeHelp: "例如 24px。留空則維持各格式的預設大小。",
      edStateTextColorHelp: "所有狀態下的文字顏色。留空：一切正常時使用主題的顏色，警告或問題時使用「版面配置 → 一般」下的狀態顏色。自訂顏色會取代它們，文字就不再反映狀態。",
      edColor: "顏色",
      edColorHelp: "文字顏色。留空則沿用主題的顏色。",
      edPillColorHelp: "膠囊在所有狀態下使用的固定文字顏色，無論一切正常、警告或問題。它會覆寫「版面配置 → 一般」下用於膠囊的狀態顏色，因此文字不再反映狀態，但背景仍會反映。留空則沿用狀態顏色。",
      edColorPlaceholder: "例如 #ff5722 或 var(--my-red)",
      edFont: "字型",
      edFontHelp: "字型大小，以及是否使用粗體、斜體、大寫或底線。",
      edFontPlaceholder: "例如 1.2em 或 20px",
      edBold: "粗體",
      edItalic: "斜體",
      edUppercase: "大寫",
      edUnderline: "底線",
      edLetterSpacing: "字距",
      edLetterSpacingHelp: "字元之間的間距。留空則維持字型本身的間距。",
      edLetterSpacingPlaceholder: "例如 0.05em 或 1px",
      presetDefault: "預設",
      presetPrimary: "主色",
      presetAccent: "強調色",
      presetRed: "紅色",
      presetPink: "粉紅色",
      presetPurple: "紫色",
      presetDeepPurple: "深紫色",
      presetIndigo: "靛藍色",
      presetBlue: "藍色",
      presetLightBlue: "淺藍色",
      presetCyan: "青色",
      presetTeal: "藍綠色",
      presetGreen: "綠色",
      presetLightGreen: "淺綠色",
      presetLime: "萊姆綠",
      presetYellow: "黃色",
      presetAmber: "琥珀色",
      presetOrange: "橘色",
      presetDeepOrange: "深橘色",
      presetBrown: "棕色",
      presetGrey: "灰色",
      presetBlueGrey: "藍灰色",
      presetCustom: "自訂",
      noEntry: "尚未設定 Netatmo Weather Station 項目。",
      entryGone: "此面板顯示的氣象站已不存在。請在面板設定中重新選擇。",
      failed: (e) => `無法讀取氣象站：${e}`,
      // Short in every language: the pill shares the title line.
      allFine: "一切正常",
      cloudOff: (span) => `已有 ${span}未收到 Netatmo 資料`,
      cloudOffShort: "未收到 Netatmo 資料",
      stationOffline: (span) => `氣象站已有 ${span}無法連線`,
      stationOfflineShort: "氣象站無法連線",
      moduleOffline: (name, span) => `${name} 已有 ${span}無法連線`,
      moduleOfflineShort: (name) => `${name} 無法連線`,
      batteryLow: (name, pct) => `${name}：電池電量低，${pct}`,
      batteryCritical: (name, pct) => `${name}：電池電量嚴重不足，${pct}`,
      wifiCritical: (dbm) => `Wi-Fi 訊號極弱：${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi 訊號弱：${dbm}`,
      radioCritical: (name, dbm) => `${name}：無線訊號極弱，${dbm}`,
      radioWeak: (name, dbm) => `${name}：無線訊號弱，${dbm}`,
      pillNames: {
        ok: "一切正常",
        cloud_offline: "未收到 Netatmo 資料",
        station_offline: "氣象站無法連線",
        module_offline: "模組無法連線",
        battery_critical: "電池電量嚴重不足",
        battery_low: "電池電量低",
        wifi_critical: "Wi-Fi 訊號極弱",
        wifi_weak: "Wi-Fi 訊號弱",
        radio_critical: "無線訊號極弱",
        radio_weak: "無線訊號弱",
      },
      devNormal: "已連線",
      devOffline: "無法連線",
      devUnknown: "未知",
      seenAgo: (span) => `${span}前上線`,
      silentFor: (span) => `已有 ${span}無法連線`,
      measuredAgo: (span) => `${span}前量測`,
      sceneInternet: "網際網路",
      tileCloud: "Netatmo",
      tileStation: "氣象站",
      kindNames: { station: "氣象站", outdoor: "室外模組", indoor: "室內模組", rain: "雨量計", wind: "風速計" },
      wifi: "Wi-Fi",
      radio: "無線連線",
      battery: "電池",
      today: "今天",
      lastHour: (v) => `過去一小時 ${v}`,
      gusts: (v) => `陣風 ${v}`,
      cardinals: ["北", "北北東", "東北", "東北東", "東", "東南東", "東南", "南南東", "南", "南南西", "西南", "西南西", "西", "西北西", "西北", "北北西"],
      detWifi: "Wi-Fi 訊號",
      detRadio: "無線訊號",
      detBattery: "電池",
      detFirmware: "韌體",
      detLastSeen: "上次上線",
      detLastMeasured: "上次量測",
      detSetup: "安裝時間",
      detAnswer: "上次回應",
      // ---- editor
      edStation: "氣象站",
      edStationHelp: "面板顯示哪一個氣象站。留空則取第一個。",
      edStationFirst: "第一個氣象站",
      edLayoutHelp: "路徑：資料經過的路線，從網際網路經氣象站到各個模組。裝置：氣象站與其模組並排顯示。精簡：一行，以彩色圖示顯示路徑上的各個狀態。",
      edTitleHelp: "留空則顯示 Netatmo。",
      edShowIcon: "顯示 Netatmo 圖示",
      edShowIconHelp: "標題列開頭的圖示：預設為 Netatmo 的標誌，除非在「版面配置」中另行設定。",
      edShowSublineHelp: "氣象站上次量測的時間，顯示在標題下方。",
      edTapActionHelp: "點擊面板時的作用。預設：每個部分開啟各自的實體。選擇其他作用後，整個面板成為一個點擊區域；Netatmo 圖示保留自己的作用。",
      edOpenUi: "Netatmo 圖示開啟 Netatmo",
      edOpenUiHelp: "點擊圖示會在新分頁開啟 Netatmo 的網頁應用程式。",
      edBlockRouteHelp: "路徑的各個部分，各有開關。圖示關閉的連線仍會畫成一條線。",
      edShowInternetHelp: "開頭的網際網路圖示：Netatmo 提供氣象站資料時為綠色。",
      edShowWifiHelp: "氣象站的 Wi-Fi：網際網路與氣象站之間的訊號格。",
      edShowRadioHelp: "氣象站與各模組之間的無線連線：訊號格。",
      edBlockDevicesHelp: "氣象站與各個模組，各有開關。",
      edShowDeviceHelp: "在面板中顯示此模組，以及面板上與它有關的所有內容。箭頭用來調整順序。",
      edShowStationHelp: "在面板中顯示氣象站：它的插圖、量測值方塊與詳細資訊。",
      edElCloud: "Netatmo 狀態方塊",
      edElCloudHelp: "狀態方塊中 Netatmo 前面的圖示。",
      edCloudIconHelp: "可換成任何 MDI 圖示。",
      edMoveUp: "上移",
      edMoveDown: "下移",
      edShowCaptionsHelp: "圖示旁的文字與數值：網際網路、以 dBm 表示的訊號、電池百分比、裝置上次上線的時間。",
      edShowTexts: "名稱與狀態",
      edShowTextsHelp: "每個插圖旁顯示裝置名稱及其上次上線的時間。",
      edShowValues: "量測值",
      edShowValuesHelp: "每個裝置一個方塊，顯示它目前的量測值。每個數值都可開啟對應的實體。",
      edShowStatusHelp: "Netatmo、氣象站與各個模組並排顯示，各附連線狀態與一行詳細資訊。",
      edShowBatteryHelp: "每個模組的電池百分比、電壓，以及在下方所設天數內的變化。",
      edBatteryDays: "電池變化",
      edBatteryDaysHelp: "電池圖表回溯多少天。",
      edDays: "天",
      edShowDetailsHelp: "頁尾，每個裝置一組：訊號、電池、韌體、上次上線與上次量測。",
      edElStatusHelp: "繪製所有狀態的四種顏色：路徑的圖示與線條、膠囊、方塊與電池。",
      edColorOkHelp: "已連線，訊號與電池正常。留空則取主題的綠色。",
      edColorWarnHelp: "電池電量低、Wi-Fi 或無線訊號弱，依「內容」中的門檻值判斷。留空則取主題的琥珀色。",
      edColorBadHelp: "未收到 Netatmo 資料、氣象站或模組無法連線，以及電池電量嚴重不足或訊號極弱。留空則取主題的紅色。",
      edColorUnknownHelp: "Netatmo 不提供資料或氣象站無法連線時無從得知的內容。留空則取主題的灰色。",
      edColorBrand: "Netatmo 顏色",
      edColorBrandHelp: "MDI 圖示的顏色。留空則維持 Netatmo 的橘色。",
      edIconHelp: "可換成任何 MDI 圖示。",
      edElSublineHelp: "氣象站上次量測的時間。",
      edPillTextsHelp: "狀態膠囊在各狀態下的文字；在「精簡」格式中是該行的工具提示。{name} 代表模組，{value} 代表數值，{time} 代表持續時間。",
      edPillTextHelp: "留空則維持欄位中顯示的文字。",
      edElDevName: "裝置名稱",
      edElDevNameHelp: "每個插圖旁的名稱。",
      edElDevState: "裝置狀態",
      edElDevStateHelp: "名稱下方，裝置上次上線的時間。",
      edElValueLabel: "量測值標籤",
      edElValueLabelHelp: "每個量測值方塊頂端的裝置名稱。",
      edElValueMain: "主要量測值",
      edElValueMainHelp: "每個量測值方塊中的大型數值。",
      edElValueSub: "其他量測值",
      edElValueSubHelp: "其下方一行較小的數值。",
      edElTileHelp: "每個狀態方塊的小標題，以及狀態下方的那行詳細資訊。",
      edElTileValueHelp: "每個方塊中的狀態，依 Home Assistant 的寫法：已連線或已斷線。",
      edElBatteryLabelHelp: "圖表上方的「電池」字樣與模組名稱。",
      edElBatteryVoltHelp: "百分比旁的電壓。",
      edElBatteryValueHelp: "以大字顯示的百分比。",
      edElDetailsHelp: "詳細資訊右側的數值。",
      edElDetailsHeadHelp: "詳細資訊上方的裝置名稱。",
      edElBatteryAxisYHelp: "電池圖表左側的百分比。",
      edElBatteryAxisXHelp: "電池圖表下方的起始日期與「現在」。",
      edElGraphHelp: "電池圖表的線條：粗細以及各範圍內的顏色。",
      edElDetailsLabelHelp: "詳細資訊左側的名稱。",
      edElSymbol: "Netatmo 圖示",
      edElSymbolHelp: "標題列開頭的圖示：Netatmo 的標誌、MDI 圖示或你自己的圖片，以及它的大小。",
      edElCaptionHelp: "圖示旁的文字與數值：網際網路、以 dBm 表示的訊號、電池百分比。",
      edElInternetHelp: "路徑開頭的圖示在各狀態下的樣子，各有自己的顏色與大小。",
      edElWifiSymHelp: "氣象站 Wi-Fi 的圖示在各訊號範圍內的樣子，各有自己的顏色與大小。",
      edElRadioSymHelp: "模組無線連線的圖示在各訊號範圍內的樣子，各有自己的顏色與大小。",
      edElBatterySymHelp: "模組的電池圖示在各範圍內的樣子，各有自己的顏色與大小。",
      edElLineHelp: "路徑各部分之間的線條：粗細、不透明度以及連線各狀態下的顏色。",
      edElDevSymHelp: "插圖在「路徑」與「裝置」格式中的大小，以及各狀態的圖示：用於精簡行與方塊中的名稱前。",
      edStateHelp: {
        internet_ok: "Netatmo 提供氣象站資料時的圖示。",
        internet_bad: "Netatmo 不提供資料時的圖示。",
        internet_unknown: "尚無任何資訊時的圖示。",
        wifi_off: "氣象站無法連線時的圖示。",
        wifi_unknown: "Netatmo 不提供資料、訊號未知時的圖示。",
        radio_off: "模組無法連線時的圖示。",
        radio_unknown: "氣象站無法連線、模組訊號未知時的圖示。",
        battery_unknown: "電池電量未知時的圖示。",
        device: "裝置處於此狀態時的圖示：用於精簡行與它的方塊。",
      },
      edBlockLimits: "門檻值",
      edBlockLimitsHelp: "訊號低到多少算是弱或極弱、電池低到多少算是低或嚴重不足。顏色、圖示與狀態都依此而定。",
      edWifiWeak: "Wi-Fi 低於此值為弱",
      edWifiWeakHelp: "氣象站的 Wi-Fi 訊號低於此值即視為弱。",
      edWifiCritical: "Wi-Fi 低於此值為極弱",
      edWifiCriticalHelp: "氣象站的 Wi-Fi 訊號低於此值即視為極弱。",
      edRadioWeak: "無線訊號低於此值為弱",
      edRadioWeakHelp: "模組的無線訊號低於此值即視為弱。",
      edRadioCritical: "無線訊號低於此值為極弱",
      edRadioCriticalHelp: "模組的無線訊號低於此值即視為極弱。",
      edBatteryLow: "電池低於此值為低",
      edBatteryLowHelp: "電池低於此值即視為低。",
      edBatteryCritical: "電池低於此值為嚴重不足",
      edBatteryCriticalHelp: "電池低於此值即視為嚴重不足。",
      edIconSource: "圖示",
      edIconSourceHelp: "Netatmo 的標誌、MDI 圖示或你自己的圖片。",
      iconSourceLogo: "Netatmo 標誌",
      iconSourceMdi: "MDI 圖示",
      iconSourceImage: "自己的圖片",
      edIconImage: "圖片",
      edIconImageHelp: "圖片的網址，或用按鈕上傳一張。",
      edIconStepHelp: "此範圍的圖示。範圍依「內容」中的門檻值劃分。",
    },
  };

  function t(hass) {
    const code = hass && hass.language ? String(hass.language) : "en";
    if (STRINGS[code]) return STRINGS[code];
    const lower = code.toLowerCase();
    if (lower.startsWith("zh")) {
      // Traditional characters for Taiwan, Hong Kong and Macau.
      return /hant|tw|hk|mo/.test(lower) ? STRINGS["zh-Hant"] : STRINGS["zh-Hans"];
    }
    return STRINGS[lower.slice(0, 2)] || STRINGS.en;
  }

  // ---------------------------------------------------------------- config
  //
  // The settings every piece of text can be given, under one prefix.
  const look = (prefix, extra) => ({
    [`${prefix}_color`]: "",
    [`${prefix}_font_size`]: "",
    [`${prefix}_bold`]: false,
    [`${prefix}_italic`]: false,
    [`${prefix}_uppercase`]: false,
    [`${prefix}_underline`]: false,
    [`${prefix}_letter_spacing`]: "",
    ...(extra || {}),
  });

  // The states the status pill knows, worst first after "ok", as the
  // editor's status texts list them.
  const PILL_STATES = [
    "ok", "cloud_offline", "station_offline", "module_offline", "battery_critical", "battery_low",
    "wifi_critical", "wifi_weak", "radio_critical", "radio_weak",
  ];

  // The card's own text for a state, with the figures put in - the pill's
  // default, and the hint in the editor's status texts.
  function pillDefault(str, state, vars = {}) {
    const { time, value, name } = vars;
    switch (state) {
      case "ok": return str.allFine;
      case "cloud_offline": return time ? str.cloudOff(time) : str.cloudOffShort;
      case "station_offline": return time ? str.stationOffline(time) : str.stationOfflineShort;
      case "module_offline": return time ? str.moduleOffline(name, time) : str.moduleOfflineShort(name);
      case "battery_critical": return str.batteryCritical(name, value);
      case "battery_low": return str.batteryLow(name, value);
      case "wifi_critical": return str.wifiCritical(value);
      case "wifi_weak": return str.wifiWeak(value);
      case "radio_critical": return str.radioCritical(name, value);
      case "radio_weak": return str.radioWeak(name, value);
      default: return "";
    }
  }

  // Every symbol the card draws, by state, in the order the editor lists
  // them, with its default. Above the weak threshold the links go up in
  // three fixed steps of 10 dB, the battery above the low one in steps of
  // ten per cent. The devices by their state, as the minimal line shows
  // them. Stored, so every picker shows the symbol in use.
  const deviceSymbol = (icon) => ({ normal: icon, offline: icon, unknown: icon });
  const SYMBOL_DEFAULTS = {
    internet: { ok: "mdi:web", bad: "mdi:web-off", unknown: "mdi:web" },
    wifi: {
      ok3: "mdi:wifi-strength-4", ok2: "mdi:wifi-strength-3", ok1: "mdi:wifi-strength-2",
      warn: "mdi:wifi-strength-2-alert", bad: "mdi:wifi-strength-1-alert",
      off: "mdi:wifi-strength-off-outline", unknown: "mdi:wifi-strength-alert-outline",
    },
    radio: {
      ok3: "mdi:wifi-strength-4", ok2: "mdi:wifi-strength-3", ok1: "mdi:wifi-strength-2",
      warn: "mdi:wifi-strength-2-alert", bad: "mdi:wifi-strength-1-alert",
      off: "mdi:wifi-strength-off-outline", unknown: "mdi:wifi-strength-alert-outline",
    },
    battery: {
      ok90: "mdi:battery", ok80: "mdi:battery-80", ok70: "mdi:battery-70", ok60: "mdi:battery-60",
      ok50: "mdi:battery-50", ok40: "mdi:battery-40", ok30: "mdi:battery-30", ok20: "mdi:battery-20",
      warn: "mdi:battery-10", bad: "mdi:battery-alert-variant-outline",
      unknown: "mdi:battery-unknown",
    },
    station: deviceSymbol("mdi:home-thermometer-outline"),
    outdoor: deviceSymbol("mdi:thermometer"),
    indoor: deviceSymbol("mdi:home-thermometer"),
    rain: deviceSymbol("mdi:weather-pouring"),
    wind: deviceSymbol("mdi:weather-windy"),
  };
  const DEVICE_KINDS = ["station", ...MODULE_KINDS];
  const DEVICE_STATES = { normal: "devNormal", offline: "devOffline", unknown: "devUnknown" };
  const DEVICE_LEVEL = { normal: "ok", offline: "bad", unknown: "unknown" };

  // Devices in the order set in the editor; those it does not name keep
  // their own order, after the named ones.
  function inOrder(devices, order) {
    const list = Array.isArray(order) ? order : [];
    const rank = (dev) => { const at = list.indexOf(dev.id); return at < 0 ? list.length : at; };
    return devices.map((dev, at) => [dev, at]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([dev]) => dev);
  }

  // Whether the card draws the words and figures beside its symbols.
  function captionsDrawn(config) {
    return config.show_captions !== false;
  }

  // Whether the card draws a connection line: a link, or two parts with a
  // bare line between them.
  function lineDrawn(config) {
    return config.layout !== "device";
  }

  // The connection line's states, top down, and their names in the editor.
  const LINE_STATES = ["ok", "warn", "bad", "off", "unknown"];
  const LINE_LABELS = { ok: "edLevelGood", warn: "edLevelWeak", bad: "edLevelCritical", off: "edStateNoConnection", unknown: "edStateUnknown" };

  const symbolDefaults = () => {
    const out = {};
    for (const [kind, states] of Object.entries(SYMBOL_DEFAULTS)) {
      for (const [state, icon] of Object.entries(states)) {
        out[`${kind}_icon_${state}`] = icon;
        out[`${kind}_icon_${state}_color`] = "";
        out[`${kind}_icon_${state}_size`] = "";
      }
    }
    return out;
  };

  const DEFAULTS = {
    // The station the card shows, by its id. Empty takes the first one,
    // which in a house with one station is the only one.
    station: "",
    // route: the way the data takes. device: the devices side by side.
    // minimal: one line of coloured symbols.
    layout: "route",
    title: "",           // empty = the station's own name
    show_icon: true,
    show_title: true,
    show_subline: true,
    show_pill: true,
    // The symbol of the title line: Netatmo's logo, an MDI symbol or a
    // picture of the user's own.
    icon_source: "logo",
    icon: "mdi:weather-partly-cloudy", // stored so the picker shows it
    icon_image: "",
    icon_size: "",
    // The status pill's own texts, by state; empty keeps the card's.
    ...Object.fromEntries(PILL_STATES.map((state) => [`pill_text_${state}`, ""])),
    open_netatmo: true,
    // The parts of the route and the blocks below them.
    show_internet: true,
    show_wifi: true,
    show_radio: true,
    // The devices the card leaves out, by their ids: the station's own id
    // for its drawing, a module's for everything about that module.
    hidden: [],
    // The modules' order, by their ids; empty keeps Netatmo's. A module
    // that is not on the list follows those that are. The station is
    // always the first.
    order: [],
    // The symbol before "Netatmo" in the status tiles.
    cloud_icon: "mdi:cloud-outline",
    show_texts: true,
    show_captions: true,
    show_values: true,
    show_status: false,
    show_battery: false,
    show_details: false,
    battery_days: BATTERY_HISTORY_DAYS,
    // The thresholds: signals in dBm, the battery in per cent.
    wifi_weak: LIMITS["wifi"].weak,
    wifi_critical: LIMITS["wifi"].critical,
    radio_weak: LIMITS["radio"].weak,
    radio_critical: LIMITS["radio"].critical,
    battery_low: LIMITS["battery"].weak,
    battery_critical: LIMITS["battery"].critical,
    // Empty takes the theme's own green, amber and red, and Netatmo's orange.
    color_ok: "",
    color_warn: "",
    color_bad: "",
    color_unknown: "",
    color_brand: "",
    // A background of the user's own behind the whole card. Off by default.
    card_background: false,
    card_background_color: "",
    card_background_image: "",
    card_background_size: "cover",
    card_background_opacity: 100,
    // The symbols, by state, and the drawings' height.
    ...symbolDefaults(),
    ...Object.fromEntries(DEVICE_KINDS.map((kind) => [`${kind}_drawing_size`, ""])),
    // The connection line: thickness in px, opacity in per cent, and its
    // colour per state of the link - empty keeps the status colour.
    line_width: 2,
    line_opacity: 50,
    line_color_ok: "",
    line_color_warn: "",
    line_color_bad: "",
    line_color_off: "",
    line_color_unknown: "",
    ...look("title"),
    ...look("subline", { subline_italic: true }),
    ...look("pill", { pill_uppercase: true }),
    ...look("caption"),
    ...look("dev_name"),
    ...look("dev_state"),
    ...look("value_label"),
    ...look("value_main"),
    ...look("value_sub"),
    ...look("tile"),
    ...look("tile_value"),
    ...look("battery_label", { battery_label_uppercase: true }),
    ...look("battery_volt"),
    ...look("battery_value"),
    ...look("battery_axis_y"),
    ...look("battery_axis_x"),
    ...look("details_head", { details_head_uppercase: true }),
    ...look("details_label"),
    ...look("details"),
    // The battery graph's line: thickness in px, a colour per range.
    graph_width: 2,
    graph_color_ok: "",
    graph_color_warn: "",
    graph_color_bad: "",
  };

  // A drawing's height as set in the editor, as a style attribute; its
  // width follows the drawing's own proportions.
  function drawingStyle(size) {
    return size ? ` style="${escapeHtml(`height: ${size}; width: auto`)}"` : "";
  }

  // The devices as they look from the front, drawn after Netatmo's own
  // product pictures: brushed aluminium cylinders with a white cap and foot
  // for the station and the outdoor and indoor modules, the rain gauge's
  // clear funnel on a black body, the wind gauge's two black rings. The
  // colours are the devices' own, not the theme's.
  let drawingIds = 0;
  let graphIds = 0;
  const WORD = (x, y, size, fill, text, spacing) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" letter-spacing="${spacing}"` +
    ` font-family="'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif" font-weight="500">${text}</text>`;

  // One aluminium cylinder, `height` tall in a 64 wide box.
  function cylinderSvg(id, height, slotTop, slotHeight) {
    const foot = height - 14;
    return (
      `<defs>` +
      `<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0" stop-color="#b9bdc2"/><stop offset="0.22" stop-color="#e3e5e8"/>` +
      `<stop offset="0.6" stop-color="#d2d5d9"/><stop offset="1" stop-color="#a9adb3"/>` +
      `</linearGradient>` +
      `<linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0" stop-color="#e4e6e9"/><stop offset="0.3" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dcdf"/>` +
      `</linearGradient>` +
      `<filter id="${id}s" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="2.5"/></filter>` +
      `</defs>` +
      `<ellipse cx="32" cy="${height - 3}" rx="24" ry="3.5" fill="#000000" opacity="0.28" filter="url(#${id}s)"/>` +
      // The foot, then the body standing on it.
      `<path d="M6 ${foot - 6} V${foot + 4} A26 7 0 0 0 58 ${foot + 4} V${foot - 6} Z" fill="url(#${id}w)" stroke="#c3c7cc" stroke-width="0.6"/>` +
      `<path d="M6 12 V${foot - 8} A26 7 0 0 0 58 ${foot - 8} V12 Z" fill="url(#${id}a)" stroke="#9ea3a9" stroke-width="0.6"/>` +
      `<ellipse cx="32" cy="12" rx="26" ry="7" fill="url(#${id}w)" stroke="#b3b8bd" stroke-width="0.6"/>` +
      `<rect x="29.4" y="${slotTop}" width="5.2" height="${slotHeight}" rx="2.6" fill="#f3f4f6" stroke="#9a9fa5" stroke-width="0.6"/>` +
      WORD(32, foot - 16, 6.2, "#4f545a", "Netatmo", 0)
    );
  }

  function rainSvg(id) {
    return (
      `<defs>` +
      `<linearGradient id="${id}k" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0" stop-color="#17181c"/><stop offset="0.7" stop-color="#2b2d34"/><stop offset="1" stop-color="#1b1c21"/>` +
      `</linearGradient>` +
      `<filter id="${id}s" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="2.5"/></filter>` +
      `</defs>` +
      `<ellipse cx="50" cy="91" rx="26" ry="3.5" fill="#000000" opacity="0.28" filter="url(#${id}s)"/>` +
      `<path d="M25 78 V84 A25 6 0 0 0 75 84 V78 Z" fill="#f6f7f8" stroke="#c9cdd1" stroke-width="0.6"/>` +
      `<path d="M25 34 V78 A25 6 0 0 0 75 78 V34 Z" fill="url(#${id}k)"/>` +
      `<ellipse cx="50" cy="34" rx="25" ry="6" fill="#2f3138"/>` +
      // The clear funnel: its wall, and the rim on top.
      `<path d="M4 16 V30 A46 11 0 0 0 96 30 V16" fill="#b9c6cf" fill-opacity="0.28" stroke="#9fabb4" stroke-width="0.8"/>` +
      `<ellipse cx="50" cy="16" rx="46" ry="11" fill="#dfe7ec" fill-opacity="0.35" stroke="#9fabb4" stroke-width="0.9"/>` +
      WORD(58, 73, 4.6, "#f2f3f4", "NETATMO", 0.3)
    );
  }

  function windSvg(id) {
    return (
      `<defs>` +
      `<linearGradient id="${id}k" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0" stop-color="#17181c"/><stop offset="0.7" stop-color="#2b2d34"/><stop offset="1" stop-color="#1b1c21"/>` +
      `</linearGradient>` +
      `<filter id="${id}s" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="2.5"/></filter>` +
      `</defs>` +
      `<ellipse cx="42" cy="99" rx="28" ry="3.5" fill="#000000" opacity="0.28" filter="url(#${id}s)"/>` +
      `<path d="M10 84 V91 A32 8 0 0 0 74 91 V84 Z" fill="#f6f7f8" stroke="#c9cdd1" stroke-width="0.6"/>` +
      `<path d="M10 58 V84 A32 8 0 0 0 74 84 V58 Z" fill="url(#${id}k)"/>` +
      `<ellipse cx="42" cy="58" rx="32" ry="8" fill="#eceef0" stroke="#c9cdd1" stroke-width="0.6"/>` +
      `<path d="M17 44 V60 M33 47 V63 M67 44 V60" stroke="#c3c8cd" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M10 12 V40 A32 8 0 0 0 74 40 V12 Z" fill="url(#${id}k)"/>` +
      `<ellipse cx="42" cy="12" rx="31" ry="7.6" fill="#f6f7f8" stroke="#b9bdc2" stroke-width="0.8"/>` +
      WORD(52, 82, 4.6, "#f2f3f4", "NETATMO", 0.3)
    );
  }

  const DRAWINGS = {
    station: { box: "0 0 64 176", body: (id) => cylinderSvg(id, 176, 50, 66) },
    outdoor: { box: "0 0 64 112", body: (id) => cylinderSvg(id, 112, 34, 34) },
    indoor: { box: "0 0 64 112", body: (id) => cylinderSvg(id, 112, 34, 34) },
    rain: { box: "0 0 100 96", body: rainSvg },
    wind: { box: "0 0 84 104", body: windSvg },
  };

  function deviceSvg(kind, size) {
    const drawing = DRAWINGS[kind] || DRAWINGS.outdoor;
    drawingIds += 1;
    return (
      `<svg class="dev-svg dev-${kind}"${drawingStyle(size)} viewBox="${drawing.box}" role="img" aria-hidden="true">` +
      drawing.body(`nwd${drawingIds}`) +
      `</svg>`
    );
  }

  const LAYOUTS = ["route", "device", "minimal"];

  // The defaults of one format: the minimal line carries no title unless
  // asked for one.
  function defaultsFor(layout) {
    return layout === "minimal" ? { ...DEFAULTS, layout, show_title: false } : { ...DEFAULTS, layout: layout || DEFAULTS.layout };
  }

  function defaultConfig(config) {
    const own = config || {};
    const layout = LAYOUTS.includes(own.layout) ? own.layout : DEFAULTS.layout;
    return { ...defaultsFor(layout), ...own, layout };
  }

  function sameValue(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      return a.every((item, i) => sameValue(item, b[i]));
    }
    return false;
  }

  // The first element of that name below root, looking into shadow roots
  // along the way - home-assistant keeps its whole page behind them.
  function findBelow(root, localName) {
    if (!root) return null;
    const children = [...(root.shadowRoot ? root.shadowRoot.children : []), ...(root.children || [])];
    for (const child of children) {
      if (child.localName === localName) return child;
      const hit = findBelow(child, localName);
      if (hit) return hit;
    }
    return null;
  }

  // Everything that differs from what defaultConfig would have produced
  // anyway: the YAML behind a card holds only what somebody chose.
  function pruneDefaults(config) {
    const out = {};
    const base = defaultsFor(config.layout);
    for (const [key, value] of Object.entries(config)) {
      if (key === "type") { out[key] = value; continue; }
      if (key === "tap_action" && !(value && value.action && value.action !== "default")) continue;
      // The format against the card's own default; everything else against
      // the defaults of that format.
      if (sameValue(value, key === "layout" ? DEFAULTS.layout : base[key])) continue;
      out[key] = value;
    }
    return out;
  }

  // ------------------------------------------------------------- formatting
  function localeOf(hass) {
    return (hass && hass.locale && hass.locale.language) || (hass && hass.language) || "en";
  }

  // The profile's number format, as a language that writes numbers that
  // way - the language itself unless the profile names a format.
  function numberStyle(hass) {
    return (hass && hass.locale && hass.locale.number_format) || "language";
  }
  function numberLocale(hass) {
    switch (numberStyle(hass)) {
      case "comma_decimal": return "en-US";
      case "decimal_comma": return "de";
      case "space_comma": return "fr";
      case "quote_decimal": return "de-CH";
      case "none": return "en-US";
      case "system": return (typeof navigator !== "undefined" && navigator.language) || localeOf(hass);
      default: return localeOf(hass);
    }
  }

  const FORMATS = new Map();
  function numberFormat(hass, options) {
    const style = numberStyle(hass);
    const locale = numberLocale(hass);
    const settings = style === "none" ? { ...options, useGrouping: false } : options;
    const key = locale + style + JSON.stringify(settings);
    let format = FORMATS.get(key);
    if (!format) {
      try {
        format = new Intl.NumberFormat(locale, settings);
      } catch (err) {
        format = new Intl.NumberFormat("en", settings);
      }
      FORMATS.set(key, format);
    }
    return format;
  }

  const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

  // What makes an element open an entity's more-info dialog - on a click,
  // on Enter or Space - or nothing when there is no entity to open.
  // A tap action as Home Assistant's own cards run it. True when it was
  // one this card runs - "default" is not: then every part opens its own
  // entity. More info and toggle without an entity take the fallback.
  function runAction(node, hass, action, fallbackEntity) {
    if (!action || !action.action || action.action === "default") return false;
    if (action.action === "none") return true;
    // "Ask before": as Home Assistant's cards do, unless this user is among
    // those it is not to ask.
    const ask = action.confirmation;
    if (ask) {
      const exempt = ((ask !== true && ask.exemptions) || []).some((e) => e && hass.user && e.user === hass.user.id);
      const text = (ask !== true && ask.text) || hass.localize("ui.panel.lovelace.cards.actions.action_confirmation", { action: action.action }) || "?";
      if (!exempt && !window.confirm(text)) return true;
    }
    switch (action.action) {
      case "more-info": {
        const entityId = action.entity || fallbackEntity;
        if (!entityId) return true;
        node.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
        return true;
      }
      case "toggle": {
        // Only what the action itself names: the card's own entities are
        // sensors, and there is nothing in them to switch.
        if (action.entity) hass.callService("homeassistant", "toggle", { entity_id: action.entity });
        return true;
      }
      case "navigate": {
        if (!action.navigation_path) return true;
        // Change the address, then tell the frontend it changed - the two
        // steps Home Assistant's own navigate() takes.
        const replace = action.navigation_replace === true;
        if (replace) window.history.replaceState(null, "", action.navigation_path);
        else window.history.pushState(null, "", action.navigation_path);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
        return true;
      }
      case "url": {
        if (action.url_path) window.open(action.url_path, "_blank", "noopener");
        return true;
      }
      case "perform-action":
      case "call-service": {
        // "service" before the 2024 rename, "perform_action" after.
        const name = action.perform_action || action.service;
        if (!name || !name.includes(".")) return true;
        const [domain, service] = name.split(".", 2);
        hass.callService(domain, service, action.data || action.service_data || {}, action.target);
        return true;
      }
      default:
        return false;
    }
  }

  function moreInfo(entity) {
    return entity ? ` data-action="more-info" data-entity="${escapeHtml(entity)}" tabindex="0" role="button"` : "";
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value).replace(
      /[&<>"']/g,
      (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
    );
  }

  function volts(hass, value, digits = 2) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)} V`;
  }

  function percentText(hass, value) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { maximumFractionDigits: 0 }).format(value)} %`;
  }

  // ------------------------------------------------------- from the states
  //
  // Every figure the card shows is read from the integration's entities: a
  // state set by hand in the developer tools shows up on the card exactly
  // as on the entity. The subscription supplies the frame - which modules
  // hang on the station and which entity holds which figure. Only an entity
  // that is missing altogether (disabled, or deleted) falls back on the
  // figure the subscription carries; one that is unavailable reads as
  // unknown.
  const NO_STATE = new Set(["unavailable", "unknown"]);
  const stateNumber = (st) => {
    if (NO_STATE.has(st.state)) return null;
    const value = Number(st.state);
    return st.state !== "" && Number.isFinite(value) ? value : null;
  };
  // A voltage in volts: the entity's unit can be changed in its settings.
  const VOLT_FACTORS = { V: 1, mV: 1e-3, "µV": 1e-6, "μV": 1e-6, kV: 1e3, MV: 1e6 };
  const stateVolts = (st) => {
    const value = stateNumber(st);
    const factor = VOLT_FACTORS[st.attributes ? st.attributes.unit_of_measurement : undefined];
    return value === null ? null : value * (factor === undefined ? 1 : factor);
  };
  const stateOn = (st) => (NO_STATE.has(st.state) ? null : st.state === "on");
  const stateText = (st) => (NO_STATE.has(st.state) ? null : st.state);

  // The entity ids a snapshot names, for telling which state changes matter.
  function watchedEntities(raw) {
    if (!raw) return [];
    const ids = Object.values((raw.station && raw.station.sensors) || {});
    for (const module of raw.modules || []) ids.push(...Object.values(module.sensors || {}));
    return ids.filter(Boolean);
  }

  function deviceFromStates(states, source) {
    const dev = { ...source, kind: KINDS[source.type] || "outdoor" };
    const sensors = dev.sensors || {};
    const read = (key, field, fn) => {
      const st = sensors[key] ? states[sensors[key]] : undefined;
      if (st) dev[field] = fn(st);
    };
    read("reachable", "reachable", stateOn);
    read(dev.kind === "station" ? "wifi_status" : "rf_status", "signal", stateNumber);
    read("battery_percent", "battery", stateNumber);
    read("battery_voltage", "battery_voltage", stateVolts);
    read("last_seen", "last_seen", stateText);
    read("last_measurement", "last_measurement", stateText);
    read("last_setup", "last_setup", stateText);
    return dev;
  }

  function fromStates(hass, raw) {
    if (!raw) return raw;
    const states = (hass && hass.states) || {};
    return {
      ...raw,
      station: deviceFromStates(states, raw.station || {}),
      modules: (raw.modules || []).map((module) => deviceFromStates(states, module)),
    };
  }

  // Signal strengths come as negative dBm; the minus is a real minus sign.
  function dbm(hass, value) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { maximumFractionDigits: 0 }).format(Math.round(value))} dBm`;
  }

  // A stretch of seconds in the largest unit that keeps a whole number
  // worth reading: 42 s, 3 min, 5 h, 2 days.
  function spanText(str, seconds) {
    const s = Math.max(0, Math.round(seconds));
    if (s < 60) return str.secs(s);
    if (s < 3600) return str.mins(Math.floor(s / 60));
    if (s < 86400) return str.hours(Math.floor(s / 3600));
    return str.days(Math.floor(s / 86400));
  }

  // Seconds since an ISO moment, or null when there is none.
  function sinceIso(iso) {
    if (!iso) return null;
    const stamp = new Date(iso).getTime();
    if (!isNumber(stamp)) return null;
    return Math.max(0, (Date.now() - stamp) / 1000);
  }

  // The settings an element was given in the editor, as an inline style.
  function elementStyle(config, prefix) {
    const parts = [];
    const color = config[`${prefix}_color`];
    const size = config[`${prefix}_font_size`];
    const spacing = config[`${prefix}_letter_spacing`];
    if (color) parts.push(`color: ${color}`);
    if (size) parts.push(`font-size: ${size}`);
    if (config[`${prefix}_bold`]) parts.push("font-weight: 700");
    if (config[`${prefix}_italic`]) parts.push("font-style: italic");
    if (config[`${prefix}_uppercase`]) parts.push("text-transform: uppercase");
    if (config[`${prefix}_underline`]) parts.push("text-decoration: underline");
    if (spacing) parts.push(`letter-spacing: ${spacing}`);
    return escapeHtml(parts.join("; "));
  }

  // A symbol's size and colour as set in the editor, as an inline style;
  // empty keeps the format's size and the state's colour.
  function symbolStyle(config, prefix) {
    const parts = [];
    const size = config[`${prefix}_size`];
    const color = config[`${prefix}_color`];
    if (size) parts.push(`--mdc-icon-size: ${size}`);
    if (color) parts.push(`color: ${color}`);
    return escapeHtml(parts.join("; "));
  }

  // The level a symbol state is drawn in, which picks its colour: a step
  // above the warning threshold is fine, no connection a problem, and a
  // battery without a figure counts as fine.
  function symbolLevel(kind, state) {
    if (DEVICE_KINDS.includes(kind)) return DEVICE_LEVEL[state] || "unknown";
    if (state === "warn" || state === "bad" || state === "unknown") {
      return kind === "battery" && state === "unknown" ? "ok" : state;
    }
    if (state === "off") return "bad";
    return "ok";
  }

  // A link without a connection, and one whose signal is not known.
  const SIGNAL_OFF = { state: "off", level: "bad" };
  const SIGNAL_UNKNOWN = { state: "unknown", level: "unknown" };

  // A link's state by its two thresholds: weak and critical, above the
  // weak one its fixed step, unknown without a figure.
  function signalState(rssi, limits) {
    if (!isNumber(rssi)) return SIGNAL_UNKNOWN;
    const level = rssi < limits.critical ? "bad" : rssi < limits.weak ? "warn" : "ok";
    return { state: level === "ok" ? `ok${signalStep(rssi, limits.weak)}` : level, level };
  }

  // The fixed steps above the warning threshold: a link's 10 dB step (1 to
  // 3), the battery's ten per cent (20 to 90).
  function signalStep(rssi, weak) {
    const above = rssi - weak;
    return above >= 20 ? 3 : above >= 10 ? 2 : 1;
  }
  function batteryStep(percent) {
    return Math.min(90, Math.max(20, Math.floor(percent / 10) * 10));
  }

  // The compass point a direction in degrees lies in, of sixteen.
  function compass(str, degrees) {
    if (!isNumber(degrees)) return "";
    return str.cardinals[Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16];
  }


  // ------------------------------------------------------------------- card
  class NetatmoWeatherCard extends HTMLElement {
    // What the card draws from: the entities' figures, without the modules
    // that are switched off. The station stays - the route runs through
    // it - and is only marked.
    _fresh(raw) {
      const data = fromStates(this._hass, raw);
      if (!data) return data;
      const hidden = Array.isArray(this._config && this._config.hidden) ? this._config.hidden : [];
      const order = this._config && this._config.order;
      const station = data.station || {};
      const modules = inOrder((data.modules || []).filter((module) => !hidden.includes(module.id)), order);
      const station_hidden = hidden.includes(station.id);
      return {
        ...data,
        station_hidden,
        modules,
        // The station among its modules, where the card lists them all.
        devices: [...(station_hidden ? [] : [station]), ...modules],
        listed: [station, ...modules],
      };
    }

    setConfig(config) {
      // As it was given, for the live update: a new version of this file
      // fills in its own defaults.
      this._given = config;
      this._config = defaultConfig(config);
      if (this._subscribedTo !== undefined && this._subscribedTo !== (this._config.station || "")) {
        this._unsubscribe();
        this._raw = null;
        this._data = null;
      }
      if (this._raw && this._hass) this._data = this._fresh(this._raw);
      this._subscribe();
      this._render();
    }

    set hass(hass) {
      const first = !this._hass;
      const language = localeOf(hass) + "|" + (hass && hass.language) + "|" + numberStyle(hass);
      const changed = language !== this._language;
      this._language = language;
      this._hass = hass;
      this._subscribe();
      // Home Assistant hands over a new state object on every change of any
      // entity. The card redraws when one of its own entities changed, on
      // the first one and on a change of language.
      if (this._statesChanged(hass)) {
        this._data = this._fresh(this._raw);
        this._render();
      } else if (first || changed) {
        this._render();
      }
    }

    // Whether any entity the card reads from has a new state object since
    // the last look. Remembers what it saw.
    _statesChanged(hass) {
      const ids = watchedEntities(this._raw);
      const seen = this._seenStates || (this._seenStates = new Map());
      let changed = false;
      for (const id of ids) {
        const st = hass && hass.states ? hass.states[id] : undefined;
        if (seen.get(id) !== st) {
          seen.set(id, st);
          changed = true;
        }
      }
      return changed;
    }

    getCardSize() {
      const config = this._config || DEFAULTS;
      if (config.layout === "minimal") return 1;
      let rows = config.layout === "device" ? 5 : 4;
      if (config.show_values) rows += 2;
      if (config.show_status) rows += 2;
      if (config.show_battery) rows += 2;
      if (config.show_details) rows += 2;
      return rows;
    }

    // What sizes the card can be given in a sections view. Answering at all
    // is what tells the layout editor that the card can be resized.
    getGridOptions() {
      const config = this._config || DEFAULTS;
      // Minimal is one line where it has the room, but its devices wrap onto
      // further lines in a narrow card: a fixed single row would cut those off.
      if (config.layout === "minimal") return { columns: 12, rows: "auto", min_columns: 3, min_rows: 1 };
      return { columns: 12, rows: "auto", min_columns: 3, min_rows: 2 };
    }

    static getConfigElement() {
      return document.createElement(EDITOR_TAG);
    }

    // Deliberately bare: defaultConfig fills the rest in on load, and an
    // empty station takes the first one.
    static getStubConfig() {
      return {};
    }

    connectedCallback() {
      this._subscribe();
      // "sent 3 min ago" goes stale by itself between two answers.
      if (!this._clock) this._clock = setInterval(() => this._render(), 30000);
      this._render();
    }

    disconnectedCallback() {
      this._unsubscribe();
      if (this._clock) clearInterval(this._clock);
      this._clock = null;
      if (this._retry) clearTimeout(this._retry);
      this._retry = null;
    }

    // ------------------------------------------------------------ the data
    //
    // The station arrives over a subscription: once now, and again after
    // every answer of Netatmo. Home Assistant's connection renews the
    // subscription by itself after a reconnect.
    _subscribe() {
      if (this._unsub || this._subscribing || !this._hass || !this._config || !this.isConnected) {
        return;
      }
      const station = this._config.station || "";
      this._subscribedTo = station;
      this._subscribing = true;
      const message = { type: `${DOMAIN}/subscribe` };
      if (station) message.station = station;
      this._hass.connection
        .subscribeMessage((data) => {
          this._raw = data;
          this._statesChanged(this._hass);
          this._data = this._fresh(data);
          this._error = null;
          this._render();
        }, message)
        .then((unsub) => {
          this._subscribing = false;
          if (!this.isConnected || this._subscribedTo !== (this._config.station || "")) {
            unsub();
            this._subscribe();
            return;
          }
          this._unsub = unsub;
        })
        .catch((err) => {
          this._subscribing = false;
          // Home Assistant still starting, or the entry not loaded: say so,
          // and look again in a little while.
          this._error =
            err && err.code === "not_found" ? "none"
            : err && err.code === "station_gone" ? "gone"
            : (err && err.message) || String(err);
          this._render();
          if (!this._retry) {
            this._retry = setTimeout(() => {
              this._retry = null;
              this._subscribe();
            }, 15000);
          }
        });
    }

    _unsubscribe() {
      if (this._unsub) this._unsub();
      this._unsub = null;
    }

    // The day the battery's course starts: so many days back, at midnight -
    // "now less ninety days" would be another moment at every drawing.
    _batteryStart() {
      const days = Number(this._config.battery_days);
      const span = Number.isFinite(days) && days > 0 ? days : BATTERY_HISTORY_DAYS;
      const start = new Date(Date.now() - span * 86400000);
      start.setHours(0, 0, 0, 0);
      return start;
    }

    // The battery's course: the hourly - over a longer span the daily -
    // means Home Assistant keeps for the sensor. Asked for again after half
    // an hour or when the start moves; until the answer is in, the card
    // draws what it had, or only the present figure.
    _batteryHistory(module) {
      const entity = module.sensors && module.sensors.battery_percent;
      if (!entity || !this._hass) return null;
      const start = this._batteryStart();
      const key = `${entity}|${start.getTime()}`;
      const cache = (this._batHistory = this._batHistory || {});
      const hit = cache[entity];
      const fresh = hit && hit.key === key && Date.now() - hit.at < HISTORY_REFRESH_MS;
      if (!fresh && !(hit && hit.loading === key)) this._loadBatteryHistory(entity, key, start);
      return hit && hit.key === key ? hit : null;
    }

    async _loadBatteryHistory(entity, key, start) {
      const cache = this._batHistory;
      cache[entity] = { ...(cache[entity] || {}), loading: key };
      const days = (Date.now() - start.getTime()) / 86400000;
      let points = [];
      try {
        const result = await this._hass.callWS({
          type: "recorder/statistics_during_period",
          start_time: start.toISOString(),
          statistic_ids: [entity],
          period: days > HOURLY_UP_TO_DAYS ? "day" : "hour",
          types: ["mean"],
        });
        points = ((result && result[entity]) || [])
          .filter((row) => isNumber(row.mean))
          .map((row) => [typeof row.start === "number" ? row.start : Date.parse(row.start), row.mean]);
      } catch (err) {
        points = [];
      }
      cache[entity] = { key, at: Date.now(), points };
      this._render();
    }

    // ---------------------------------------------------------- the state
    //
    // Whether the station is reachable, as far as anything is known: Netatmo
    // delivers and does not say the station is gone.
    _stationUp() {
      const data = this._data;
      return !!data.ok && data.station.reachable !== false;
    }

    _moduleUp(module) {
      return this._stationUp() && module.reachable !== false;
    }

    // normal, offline or unknown: what a device's drawing and its symbol
    // in the minimal line show.
    _deviceState(dev) {
      const data = this._data;
      if (!data.ok) return "unknown";
      if (dev.kind === "station") return dev.reachable === false ? "offline" : "normal";
      if (!this._stationUp()) return "unknown";
      return dev.reachable === false ? "offline" : "normal";
    }

    // How long a device has been silent, as words, or nothing.
    _silence(str, dev) {
      const since = sinceIso(dev.last_seen);
      return isNumber(since) ? spanText(str, since) : null;
    }

    // The one line that says what is wrong, in the order it matters: with
    // nothing from Netatmo every other question is moot, and without the
    // station nothing is known of its modules.
    _problem(str) {
      const data = this._data;
      const hass = this._hass;
      if (!data.ok) {
        const since = sinceIso(data.updated);
        return this._pillFor(str, "bad", "cloud_offline", { time: isNumber(since) ? spanText(str, since) : null });
      }
      if (data.station.reachable === false) {
        return this._pillFor(str, "bad", "station_offline", { time: this._silence(str, data.station) });
      }
      const modules = data.modules || [];
      for (const module of modules) {
        if (module.reachable === false) {
          return this._pillFor(str, "bad", "module_offline", { name: module.name, time: this._silence(str, module) });
        }
      }
      // Critical before weak, batteries before the Wi-Fi before the radio links.
      const found = [];
      for (const module of modules) {
        const level = this._batteryValueLevel(module);
        const vars = { name: module.name, value: percentText(hass, module.battery) };
        if (level === "bad") found.push(this._pillFor(str, "bad", "battery_critical", vars));
        if (level === "warn") found.push(this._pillFor(str, "warn", "battery_low", vars));
      }
      const wifi = signalState(data.station.signal, this._limits.wifi);
      if (wifi.level === "bad") found.push(this._pillFor(str, "bad", "wifi_critical", { value: dbm(hass, data.station.signal) }));
      if (wifi.level === "warn") found.push(this._pillFor(str, "warn", "wifi_weak", { value: dbm(hass, data.station.signal) }));
      for (const module of modules) {
        const radio = signalState(module.signal, this._limits.radio);
        const vars = { name: module.name, value: dbm(hass, module.signal) };
        if (radio.level === "bad") found.push(this._pillFor(str, "bad", "radio_critical", vars));
        if (radio.level === "warn") found.push(this._pillFor(str, "warn", "radio_weak", vars));
      }
      return found.find((f) => f.level === "bad") || found[0] || this._pillFor(str, "ok", "ok");
    }

    // A pill text: the user's own for the state, with {name}, {value} and
    // {time} filled in, or the card's.
    _pill(level, state, text, vars = {}) {
      const own = this._config[`pill_text_${state}`];
      if (!own) return { level, text };
      const filled = String(own)
        .replace(/\{(name|value|time)\}/g, (match, key) => (vars[key] === undefined || vars[key] === null ? "" : vars[key]))
        .replace(/\s{2,}/g, " ")
        .trim();
      return { level, text: filled };
    }

    _pillFor(str, level, state, vars = {}) {
      return this._pill(level, state, pillDefault(str, state, vars), vars);
    }

    // A symbol in a state, as the attributes of its ha-icon: the card's
    // symbol for it and, where set, its own size and colour.
    _symAttrs(kind, state) {
      const config = this._config;
      const key = `${kind}_icon_${state}`;
      const icon = config[key] || (SYMBOL_DEFAULTS[kind] || {})[state] || "";
      const style = symbolStyle(config, key);
      return ` icon="${escapeHtml(icon)}"` + (style ? ` style="${style}"` : "");
    }

    // A connection line's own colour for a link's state, as a style
    // attribute; the steps above the weak threshold share one, "ok".
    _lineStyle(state) {
      const color = this._config[`line_color_${/^ok/.test(state) ? "ok" : state}`];
      return color ? ` style="--nw-line-c: ${escapeHtml(color)}"` : "";
    }

    // The battery's state: unknown without a figure, low and critical by
    // the thresholds, above them its step of ten per cent.
    _batteryState(module) {
      if (!isNumber(module.battery)) return "unknown";
      const level = this._batteryValueLevel(module);
      return level === "ok" ? `ok${batteryStep(module.battery)}` : level;
    }

    // The battery's level as the card colours it: unknown while the module
    // is not reachable - its last figure may be long out of date then.
    _batteryLevel(module) {
      if (!this._moduleUp(module)) return "unknown";
      return this._batteryValueLevel(module);
    }

    // The level the battery's last figure stands at, whether or not it is
    // current - it picks the battery's symbol.
    _batteryValueLevel(module) {
      if (!isNumber(module.battery)) return "ok";
      return module.battery < this._limits.battery.critical ? "bad" : module.battery < this._limits.battery.weak ? "warn" : "ok";
    }

    // The states along the route: the internet as Netatmo delivers, the
    // station's Wi-Fi and each module's radio link.
    _netLevel() {
      return this._data.ok ? "ok" : "bad";
    }

    _wifiSignal() {
      const data = this._data;
      if (!data.ok) return SIGNAL_UNKNOWN;
      if (data.station.reachable === false) return SIGNAL_OFF;
      return signalState(data.station.signal, this._limits.wifi);
    }

    _radioSignal(module) {
      if (!this._stationUp()) return SIGNAL_UNKNOWN;
      if (module.reachable === false) return SIGNAL_OFF;
      return signalState(module.signal, this._limits.radio);
    }

    // ---------------------------------------------------------------- draw
    _render() {
      if (!this._config || !this._hass) return;
      const str = t(this._hass);
      const config = this._config;

      if (!this._root) {
        if (!this.shadowRoot) this.attachShadow({ mode: "open" });
        // In place of what an earlier build of this card left here (see the
        // live update at the end of the file) - and beside whatever else
        // lives in this shadow root: card-mod keeps its stylesheet in here.
        for (const old of [...this.shadowRoot.children]) {
          if (old.localName === "style" || old.localName === "ha-card") old.remove();
        }
        const made = document.createElement("template");
        made.innerHTML = `<style>${STYLE}</style><ha-card></ha-card>`;
        this.shadowRoot.prepend(made.content);
        this._root = this.shadowRoot.querySelector("ha-card");
        this._root.addEventListener("click", (ev) => this._onClick(ev));
        this._root.addEventListener("keydown", (ev) => {
          if (ev.key !== "Enter" && ev.key !== " ") return;
          const el = ev.composedPath().find((node) => node.dataset && node.dataset.action);
          if (el ? el.tagName === "BUTTON" : !(this._tapAction && ev.target === this._root)) return;
          ev.preventDefault();
          this._onClick(ev);
        });
      }

      const card = this._root;
      const setVar = (name, value) => {
        if (value === "" || value === undefined || value === null) card.style.removeProperty(name);
        else card.style.setProperty(name, String(value));
      };
      setVar("--nw-ok", config.color_ok);
      setVar("--nw-warn", config.color_warn);
      setVar("--nw-bad", config.color_bad);
      setVar("--nw-unknown", config.color_unknown);
      setVar("--nw-brand", config.color_brand);
      const px = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? `${Number(value)}px` : "");
      for (const name of LAYOUTS) card.classList.toggle(`layout-${name}`, config.layout === name);
      setVar("--nw-line-w", px(config.line_width));
      setVar("--nw-line-o", Number.isFinite(Number(config.line_opacity)) ? Number(config.line_opacity) / 100 : "");
      this._applyBackground();

      const data = this._data;
      if (!data) {
        const text =
          this._error === "none" ? str.noEntry
          : this._error === "gone" ? str.entryGone
          : this._error ? str.failed(this._error) : str.loading;
        card.innerHTML = `<div class="empty">${escapeHtml(text)}</div>`;
        return;
      }

      let html;
      if (config.layout === "minimal") html = this._minimalHtml(str);
      else if (config.layout === "device") html = this._deviceHtml(str);
      else html = this._routeHtml(str);
      card.innerHTML = html;
      // With an action of its own the card is one tap area: its parts give
      // up their links to their entities. The Netatmo symbol's way to
      // Netatmo keeps its own.
      const tap = this._tapAction;
      card.classList.toggle("tap-card", !!tap);
      if (tap) {
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        for (const el of card.querySelectorAll('[data-action="more-info"]')) {
          for (const attr of ["data-action", "data-entity", "tabindex", "role"]) el.removeAttribute(attr);
          el.classList.remove("link");
        }
      } else {
        card.removeAttribute("role");
        card.removeAttribute("tabindex");
      }
    }

    _applyBackground() {
      const card = this._root;
      for (const name of ["color", "image", "size", "repeat", "opacity"]) {
        card.style.removeProperty(`--nw-card-background-${name}`);
      }
      if (this._config.card_background !== true) return;
      if (this._config.card_background_color) {
        card.style.setProperty("--nw-card-background-color", this._config.card_background_color);
      }
      if (this._config.card_background_image) {
        card.style.setProperty(
          "--nw-card-background-image",
          `url("${this._config.card_background_image.replace(/"/g, "%22")}")`
        );
      }
      const fits = {
        cover: ["cover", "no-repeat"],
        contain: ["contain", "no-repeat"],
        auto: ["auto", "no-repeat"],
        repeat: ["auto", "repeat"],
      };
      const [size, repeat] = fits[this._config.card_background_size] || fits.cover;
      card.style.setProperty("--nw-card-background-size", size);
      card.style.setProperty("--nw-card-background-repeat", repeat);
      const percentage = Number(this._config.card_background_opacity);
      const opacity = Number.isFinite(percentage) ? Math.max(0, Math.min(100, percentage)) : 100;
      card.style.setProperty("--nw-card-background-opacity", String(opacity / 100));
    }

    // The Netatmo symbol, as a button when it opens Netatmo and as a plain
    // symbol otherwise.
    _brandHtml() {
      const config = this._config;
      const data = this._data;
      const opens = config.open_netatmo === true && data && data.url;
      const source = ICON_SOURCES.includes(config.icon_source) ? config.icon_source : "logo";
      const inner = source === "mdi"
        ? `<ha-icon icon="${escapeHtml(config.icon || DEFAULTS.icon)}"></ha-icon>`
        : `<img class="brand-img" alt="" src="${escapeHtml(source === "image" && config.icon_image ? config.icon_image : LOGO_URL)}">`;
      return (
        `<span class="brand${source === "mdi" ? "" : " picture"}${opens ? " link" : ""}" style="${symbolStyle(config, "icon")}"` +
        (opens ? ` data-action="ui" tabindex="0" role="link" title="${escapeHtml(data.url)}"` : "") +
        `>${inner}</span>`
      );
    }

    _titleText(str) {
      return this._config.title || str.title;
    }

    _pillHtml(str) {
      const problem = this._problem(str);
      return (
        `<span class="pill ${problem.level}" style="${elementStyle(this._config, "pill")}">` +
        // The unit keeps its own case when the pill is set in capitals.
        `<span class="pill-text">${escapeHtml(problem.text).replace(/dBm/g, '<span class="unit">dBm</span>')}</span></span>`
      );
    }

    // The line under the title: when the station last measured.
    _sublineText(str) {
      const since = sinceIso(this._data.station.last_measurement);
      return isNumber(since) ? str.measuredAgo(spanText(str, since)) : "";
    }

    // The title line: the Netatmo symbol, the title and the subtitle under
    // it, the status pill - each on its own switch.
    _headHtml(str, canFloat) {
      const config = this._config;
      const icon = config.show_icon !== false ? this._brandHtml() : "";
      const title = config.show_title !== false
        ? `<div class="title" style="${elementStyle(config, "title")}">${escapeHtml(this._titleText(str))}</div>`
        : "";
      const subEntity = (this._data.station.sensors || {}).last_measurement;
      const subText = this._sublineText(str);
      const sub = config.show_subline !== false && subText
        ? `<div class="subline${subEntity ? " link" : ""}" style="${elementStyle(config, "subline")}"${moreInfo(subEntity)}>${escapeHtml(subText)}</div>`
        : "";
      const pill = config.show_pill !== false ? this._pillHtml(str) : "";
      if (!icon && !title && !sub && !pill) return "";
      // The status always ends the line on the right.
      const tools = pill ? `<div class="head-tools">${pill}</div>` : "";
      // Without title and subtitle there is no title line: what is left of
      // it floats in the corners above the drawings, which move up.
      if (!title && !sub && canFloat) {
        return `<div class="head bare${icon ? " with-icon" : ""}">${icon}${tools}</div>`;
      }
      return `<div class="head">${icon}<div class="head-text">${title}${sub}</div>${tools}</div>`;
    }

    // ------------------------------------------------------ the measurements
    //
    // A figure as Home Assistant writes its entity's state, opening that
    // entity; nothing for an entity that is not there.
    _figure(dev, key, wrap) {
      const hass = this._hass;
      const entity = (dev.sensors || {})[key];
      const st = entity && hass.states[entity];
      if (!st) return "";
      let text = "–";
      if (!NO_STATE.has(st.state)) {
        text = hass.formatEntityState ? hass.formatEntityState(st) : `${st.state} ${(st.attributes || {}).unit_of_measurement || ""}`.trim();
      }
      const shown = wrap ? wrap(escapeHtml(text), st) : escapeHtml(text);
      return `<span class="fig link"${moreInfo(entity)}>${shown}</span>`;
    }

    // The trend of a temperature, as Home Assistant's arrow for it.
    _trendHtml(dev) {
      const entity = (dev.sensors || {}).temp_trend;
      const st = entity && this._hass.states[entity];
      const icon = st && { up: "mdi:trending-up", down: "mdi:trending-down", stable: "mdi:trending-neutral" }[st.state];
      return icon ? `<ha-icon class="trend link" icon="${icon}"${moreInfo(entity)}></ha-icon>` : "";
    }

    // What one device measures: the figure that matters most, and the
    // others on two lines.
    _measurements(dev, str) {
      const fig = (key, wrap) => this._figure(dev, key, wrap);
      // A word of the card's around a figure, the figure already escaped.
      const within = (phrase) => (text) => escapeHtml(phrase("\u0000")).replace("\u0000", text);
      switch (dev.kind) {
        case "station":
          return { main: fig("temperature") + this._trendHtml(dev), sub: [[fig("humidity"), fig("co2")], [fig("pressure"), fig("noise")]] };
        case "indoor":
          return { main: fig("temperature") + this._trendHtml(dev), sub: [[fig("humidity")], [fig("co2")]] };
        case "outdoor":
          return {
            main: fig("temperature") + this._trendHtml(dev),
            sub: [[fig("humidity")], [fig("min_temp", (text) => `↓ ${text}`), fig("max_temp", (text) => `↑ ${text}`)]],
          };
        case "rain": {
          const day = fig("sum_rain_24");
          return { main: day, sub: [[day ? escapeHtml(str.today) : ""], [fig("sum_rain_1", within(str.lastHour))]] };
        }
        case "wind":
          return {
            main: fig("windstrength"),
            sub: [
              [fig("windangle_value", (text, st) => {
                const point = compass(str, stateNumber(st));
                return point ? `${escapeHtml(point)} ${text}` : text;
              })],
              [fig("guststrength", within(str.gusts))],
            ],
          };
        default:
          return { main: "", sub: [] };
      }
    }

    // One tile per device: its name, what it measures most, and the rest.
    _valuesHtml(str) {
      const config = this._config;
      const data = this._data;
      let tiles = "";
      for (const dev of data.devices || []) {
        const { main, sub } = this._measurements(dev, str);
        // Always two lines under the figure, so every tile is as tall as
        // its neighbours; a line nothing is known for stays empty.
        const lines = sub.map((line) => line.filter(Boolean)).filter((line) => line.length);
        if (!main && !lines.length) continue;
        while (lines.length < 2) lines.push([]);
        const level = DEVICE_LEVEL[this._deviceState(dev)];
        tiles +=
          `<div class="tile value-tile ${level}">` +
          `<div class="tile-label" style="${elementStyle(config, "value_label")}"><ha-icon${this._symAttrs(dev.kind, this._deviceState(dev))}></ha-icon><span>${escapeHtml(dev.name)}</span></div>` +
          `<div class="tile-value" style="${elementStyle(config, "value_main")}">${main || "–"}</div>` +
          `<div class="tile-sub" style="${elementStyle(config, "value_sub")}">` +
          lines.map((line) => `<div class="sub-line">${line.join('<span class="sep"> · </span>') || "&nbsp;"}</div>`).join("") +
          `</div>` +
          `</div>`;
      }
      return tiles ? `<div class="tiles values">${tiles}</div>` : "";
    }

    // ------------------------------------------------------ the status tiles
    _tileHtmlFor(icon, label, value, sub, level, entity) {
      const config = this._config;
      return (
        `<div class="tile ${level}${entity ? " link" : ""}"${moreInfo(entity)}>` +
        `<div class="tile-label" style="${elementStyle(config, "tile")}"><ha-icon icon="${escapeHtml(icon)}"></ha-icon><span>${escapeHtml(label)}</span></div>` +
        `<div class="tile-value state" style="${elementStyle(config, "tile_value")}">${escapeHtml(value)}</div>` +
        `<div class="tile-sub" style="${elementStyle(config, "tile")}">${escapeHtml(sub)}</div>` +
        `</div>`
      );
    }

    // A tile's state the way Home Assistant writes a connectivity sensor's,
    // in the user's language - the card keeps no words of its own for these.
    _stateText(entity, on) {
      const hass = this._hass;
      const st = entity && hass && hass.states[entity];
      if (st && hass.formatEntityState) return hass.formatEntityState(st);
      const localize = (key) => (hass && hass.localize && hass.localize(key)) || "";
      if (on === null) return localize("state.default.unknown") || "?";
      return localize(`component.binary_sensor.entity_component.connectivity.state.${on ? "on" : "off"}`) || (on ? "on" : "off");
    }

    _tilesHtml(str) {
      const data = this._data;
      const hass = this._hass;
      const since = sinceIso(data.updated);
      let html = this._tileHtmlFor(
        this._config.cloud_icon || "mdi:cloud-outline",
        str.tileCloud,
        this._stateText(null, !!data.ok),
        isNumber(since) ? str.ago(spanText(str, since)) : "",
        data.ok ? "ok" : "bad",
        null
      );
      const tile = (dev, signalWord) => {
        const state = this._deviceState(dev);
        const entity = (dev.sensors || {}).reachable;
        const silent = this._silence(str, dev);
        const sub = state === "offline" && silent
          ? str.silentFor(silent)
          : [isNumber(dev.signal) ? `${signalWord} ${dbm(hass, dev.signal)}`.trim() : "", dev.kind === "station" || !isNumber(dev.battery) ? "" : percentText(hass, dev.battery)]
              .filter(Boolean).join(" · ");
        return this._tileHtmlFor(
          this._config[`${dev.kind}_icon_${state}`] || SYMBOL_DEFAULTS[dev.kind][state],
          dev.name,
          this._stateText(state === "unknown" ? null : entity, state === "unknown" ? null : state === "normal"),
          state === "unknown" ? "" : sub,
          DEVICE_LEVEL[state],
          entity
        );
      };
      for (const dev of data.listed || []) html += tile(dev, dev.kind === "station" ? str.wifi : "");
      return `<div class="tiles">${html}</div>`;
    }

    // ----------------------------------------------------------- the battery
    //
    // The battery block of one module: the figure with the voltage beside
    // it, and its course under it.
    _batteryHtml(module, str) {
      const config = this._config;
      const hass = this._hass;
      const level = this._batteryLevel(module);
      const entity = module.sensors && module.sensors.battery_percent;
      return (
        `<div class="battery${entity ? " link" : ""}"${moreInfo(entity)}>` +
        `<div class="bat-row">` +
        `<span class="bat-label" style="${elementStyle(config, "battery_label")}">${escapeHtml(`${str.battery} · ${module.name}`)}</span>` +
        `<span class="bat-figure">` +
        `<span class="bat-pct ${level}" style="${elementStyle(config, "battery_value")}">${escapeHtml(percentText(hass, module.battery))}</span>` +
        `<span class="bat-small" style="${elementStyle(config, "battery_volt")}">${escapeHtml(volts(hass, module.battery_voltage))}</span>` +
        `</span>` +
        `</div>` +
        this._batteryGraphHtml(module, level, str) +
        `</div>`
      );
    }

    // The battery's course from its start to now on a fixed 0 to 100 %,
    // with its scale to the left: the line in the fine colour above the
    // low threshold, shading over the warning colour into the problem
    // colour below the critical one. The present figure ends it in a dot
    // of its level's colour.
    _batteryGraphHtml(module, level, str) {
      const config = this._config;
      const hass = this._hass;
      const width = 300;
      const height = 60;
      const start = this._batteryStart().getTime();
      const now = Date.now();
      const history = this._batteryHistory(module);
      const points = (history ? history.points : []).filter(([at]) => at >= start && at <= now);
      if (isNumber(module.battery)) points.push([now, module.battery]);
      const x = (at) => ((at - start) / Math.max(1, now - start)) * width;
      const y = (v) => (1 - Math.max(0, Math.min(100, v)) / 100) * height;
      const path = points.map(([at, v], i) => `${i ? "L" : "M"}${x(at).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
      const { weak, critical } = this._limits.battery;
      const offset = (v) => (1 - Math.max(0, Math.min(100, v)) / 100).toFixed(4);
      const color = {
        ok: config.graph_color_ok || "var(--nw-ok-c)",
        warn: config.graph_color_warn || "var(--nw-warn-c)",
        bad: config.graph_color_bad || "var(--nw-bad-c)",
      };
      const stroke = Number(config.graph_width) > 0 ? Number(config.graph_width) : 2;
      graphIds += 1;
      const id = `nwg${graphIds}`;
      const last = points[points.length - 1];
      const dot = last && isNumber(module.battery)
        ? `<span class="bat-dot" style="${escapeHtml(`left: ${((x(last[0]) / width) * 100).toFixed(2)}%; top: ${((y(last[1]) / height) * 100).toFixed(2)}%; background: ${level === "unknown" ? "var(--nw-unknown-c)" : color[level] || color.ok}; width: ${stroke + 5}px; height: ${stroke + 5}px; margin: ${-(stroke + 5) / 2}px 0 0 ${-(stroke + 5) / 2}px`)}"></span>`
        : "";
      const ticks = [100, 50, 0]
        .map((v) => `<span class="bat-tick" style="top: ${100 - v}%">${escapeHtml(percentText(hass, v))}</span>`)
        .join("");
      const day = new Intl.DateTimeFormat(localeOf(hass), { day: "numeric", month: "short" }).format(new Date(start));
      return (
        `<div class="bat-chart">` +
        `<div class="bat-scale" style="${elementStyle(config, "battery_axis_y")}"><span class="bat-scale-size">${escapeHtml(percentText(hass, 100))}</span>${ticks}</div>` +
        `<div class="bat-graph">` +
        `<i class="bat-grid" style="top: 0"></i><i class="bat-grid" style="top: 50%"></i>` +
        `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">` +
        `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${height}">` +
        `<stop offset="${offset(weak)}" style="stop-color: ${escapeHtml(color.ok)}"/>` +
        `<stop offset="${offset((weak + critical) / 2)}" style="stop-color: ${escapeHtml(color.warn)}"/>` +
        `<stop offset="${offset(critical)}" style="stop-color: ${escapeHtml(color.bad)}"/>` +
        `</linearGradient></defs>` +
        (path ? `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="${stroke}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>` : "") +
        `</svg>` +
        dot +
        `</div>` +
        `<div class="bat-axis" style="${elementStyle(config, "battery_axis_x")}"><span>${escapeHtml(day)}</span><span>${escapeHtml(str.now)}</span></div>` +
        `</div>`
      );
    }

    // ----------------------------------------------------------- the details
    _detailsHtml(str) {
      const config = this._config;
      const hass = this._hass;
      const data = this._data;
      // A row opens the entity its figure comes from.
      const kv = (label, value, entity) =>
        `<div class="kv${entity ? " link" : ""}"${moreInfo(entity)}>` +
        `<span class="kv-label" style="${elementStyle(config, "details_label")}">${escapeHtml(label)}</span><span class="kv-value" style="${elementStyle(config, "details")}">${escapeHtml(value)}</span></div>`;
      const relative = (iso) => {
        const since = sinceIso(iso);
        return isNumber(since) ? str.ago(spanText(str, since)) : "–";
      };
      const day = (iso) => {
        const stamp = iso ? new Date(iso) : null;
        return stamp && isNumber(stamp.getTime())
          ? new Intl.DateTimeFormat(localeOf(hass), { day: "numeric", month: "short", year: "numeric" }).format(stamp)
          : "–";
      };
      let html = "";
      for (const dev of data.devices || []) {
        const ss = dev.sensors || {};
        const station = dev.kind === "station";
        let rows = station
          ? kv(str.detWifi, dbm(hass, dev.signal), ss.wifi_status)
          : kv(str.detRadio, dbm(hass, dev.signal), ss.rf_status);
        if (!station) {
          rows += kv(str.detBattery, [percentText(hass, dev.battery), isNumber(dev.battery_voltage) ? volts(hass, dev.battery_voltage) : ""].filter(Boolean).join(" · "), ss.battery_percent);
        }
        if (dev.firmware) rows += kv(str.detFirmware, dev.firmware, null);
        rows += kv(str.detLastSeen, relative(dev.last_seen), ss.last_seen);
        rows += kv(str.detLastMeasured, relative(dev.last_measurement), ss.last_measurement);
        rows += kv(str.detSetup, day(dev.last_setup), ss.last_setup);
        if (station) rows += kv(str.detAnswer, relative(data.updated), null);
        html += `<div class="kv-group"><div class="kv-head" style="${elementStyle(config, "details_head")}">${escapeHtml(dev.name)}</div>${rows}</div>`;
      }
      return `<div class="details">${html}</div>`;
    }

    // ------------------------------------------------------------- the scene
    //
    // A device's name and when it last sent, beside or under its drawing.
    _deviceTextHtml(dev, str) {
      const config = this._config;
      const state = this._deviceState(dev);
      const silent = this._silence(str, dev);
      const line = state === "unknown" ? str.devUnknown
        : state === "offline" ? (silent ? str.silentFor(silent) : str.devOffline)
        : silent ? str.seenAgo(silent) : str.devNormal;
      const entity = (dev.sensors || {}).last_seen;
      return (
        `<div class="dev-text">` +
        `<div class="dev-name" style="${elementStyle(config, "dev_name")}">${escapeHtml(dev.name)}</div>` +
        (config.show_captions !== false
          ? `<div class="dev-state ${DEVICE_LEVEL[state]}${entity ? " link" : ""}" style="${elementStyle(config, "dev_state")}"${moreInfo(entity)}>${escapeHtml(line)}</div>`
          : "") +
        `</div>`
      );
    }

    // One device drawn, opening its connectivity sensor.
    _deviceFigure(dev, extra = "") {
      const state = this._deviceState(dev);
      const size = this._config[`${dev.kind}_drawing_size`];
      const entity = (dev.sensors || {}).reachable;
      return (
        `<div class="scene-dev kind-${dev.kind}${size ? " sized" : ""}${entity ? " link" : ""}" data-state="${state}"${moreInfo(entity)}>` +
        deviceSvg(dev.kind, size) + extra +
        `</div>`
      );
    }

    // A module's battery: Home Assistant's battery symbol and, with the
    // extra figures on, the percentage.
    _batteryBadge(module) {
      const level = this._batteryLevel(module);
      const entity = (module.sensors || {}).battery_percent;
      return (
        `<span class="dev-bat ${level}${entity ? " link" : ""}"${moreInfo(entity)}><ha-icon${this._symAttrs("battery", this._batteryState(module))}></ha-icon>` +
        (this._config.show_captions !== false ? `<span style="${elementStyle(this._config, "caption")}">${escapeHtml(percentText(this._hass, module.battery))}</span>` : "") +
        `</span>`
      );
    }

    // Route: the way the data takes. On the left the trunk - the internet,
    // the Wi-Fi, the station - and from the station one branch per module:
    // its radio link, the module with its battery, its name.
    _sceneHtml(str) {
      const config = this._config;
      const hass = this._hass;
      const data = this._data;
      const station = data.station;
      const ss = station.sensors || {};
      const caps = config.show_captions !== false;
      const cap = (text) => (caps && text ? `<span class="cap" style="${elementStyle(config, "caption")}">${escapeHtml(text)}</span>` : "");
      const link = (kind, signal, figure, entity) =>
        `<div class="scene-link ${signal.level}${entity ? " link" : ""}"${this._lineStyle(signal.state)}${moreInfo(entity)}><ha-icon${this._symAttrs(kind, signal.state)}></ha-icon>${cap(figure)}</div>`;
      const gap = (signal) => `<div class="scene-link gap ${signal.level}"${this._lineStyle(signal.state)}></div>`;

      const wifi = this._wifiSignal();
      let trunk = "";
      if (config.show_internet) {
        const net = this._netLevel();
        trunk += `<div class="scene-net ${net}"><ha-icon${this._symAttrs("internet", net)}></ha-icon>${cap(str.sceneInternet)}</div>`;
      }
      if (config.show_wifi) trunk += link("wifi", wifi, this._stationUp() ? dbm(hass, station.signal) : "", ss.wifi_status);
      else if (config.show_internet && !data.station_hidden) trunk += gap(wifi);
      if (!data.station_hidden) {
        trunk += `<div class="station-box">${this._deviceFigure(station)}${config.show_texts ? this._deviceTextHtml(station, str) : ""}</div>`;
      }

      const modules = data.modules || [];
      let branches = "";
      for (const module of modules) {
        const radio = this._radioSignal(module);
        let row = "";
        if (config.show_radio) row += link("radio", radio, this._moduleUp(module) ? dbm(hass, module.signal) : "", (module.sensors || {}).rf_status);
        else if (trunk) row += gap(radio);
        row += this._deviceFigure(module) + this._batteryBadge(module);
        if (config.show_texts) row += this._deviceTextHtml(module, str);
        branches += `<div class="branch ${radio.level}"${this._lineStyle(radio.state)}>${row}</div>`;
      }
      if (!trunk && !branches) return "";
      // The bus the branches hang on is the station's: unknown while
      // nothing is known of it, a problem while it is not reachable.
      const bus = DEVICE_LEVEL[this._deviceState(station)];
      const joined = trunk && branches;
      return (
        `<div class="scene"><div class="scene-row${config.show_texts && !data.station_hidden ? " with-texts" : ""}${config.show_texts && branches ? " mod-texts" : ""}">` +
        (trunk ? `<div class="trunk${branches ? "" : " alone"}">${trunk}${joined ? `<i class="stub ${bus}"></i>` : ""}</div>` : "") +
        (branches ? `<div class="branches ${bus}${joined ? "" : " loose"}${config.show_texts ? " texts" : ""}">${branches}</div>` : "") +
        `</div></div>`
      );
    }

    // The blocks either format can add below its drawings.
    _extrasHtml(str) {
      const config = this._config;
      let html = "";
      if (config.show_values) html += this._valuesHtml(str);
      if (config.show_status) html += this._tilesHtml(str);
      if (config.show_battery) html += (this._data.modules || []).map((module) => this._batteryHtml(module, str)).join("");
      if (config.show_details) html += this._detailsHtml(str);
      return html;
    }

    _routeHtml(str) {
      const scene = this._sceneHtml(str);
      return this._headHtml(str, !!scene) + scene + this._extrasHtml(str);
    }

    // Device: the station and each module side by side, drawn larger, each
    // with its name and state under it.
    _deviceHtml(str) {
      const config = this._config;
      const data = this._data;
      let cols = "";
      const col = (dev, badge) =>
        `<div class="device-col">` +
        `<div class="device-pic">${this._deviceFigure(dev)}${badge}</div>` +
        (config.show_texts ? this._deviceTextHtml(dev, str) : "") +
        `</div>`;
      for (const dev of data.devices || []) cols += col(dev, dev.kind === "station" ? "" : this._batteryBadge(dev));
      let html = this._headHtml(str, !!cols);
      if (cols) html += `<div class="devices${config.show_texts ? "" : " bare"}">${cols}</div>`;
      return html + this._extrasHtml(str);
    }

    // Minimal: one line - the route's states as coloured symbols, each
    // with its state on hover, and each module's battery. What is wrong is
    // the line's own tooltip.
    _minimalHtml(str) {
      const config = this._config;
      const data = this._data;
      const station = data.station;
      const ss = station.sensors || {};
      const problem = this._problem(str);
      const sym = (kind, state, level, title, entity) =>
        `<ha-icon class="chain-sym ${level}${entity ? " link" : ""}"${this._symAttrs(kind, state)} title="${escapeHtml(title)}"${moreInfo(entity)}></ha-icon>`;
      const seg = (level, state) => `<i class="chain-seg ${level}"${this._lineStyle(state || level)}></i>`;
      const device = (dev) => {
        const state = this._deviceState(dev);
        return sym(dev.kind, state, DEVICE_LEVEL[state], `${dev.name}: ${str[DEVICE_STATES[state]]}`, (dev.sensors || {}).reachable);
      };
      const wifi = this._wifiSignal();
      let chain = "";
      if (config.show_internet) chain += sym("internet", this._netLevel(), this._netLevel(), str.sceneInternet, null);
      if (config.show_wifi) chain += seg(wifi.level, wifi.state) + sym("wifi", wifi.state, wifi.level, str.wifi, ss.wifi_status) + seg(wifi.level, wifi.state);
      else if (config.show_internet && !data.station_hidden) chain += seg(wifi.level, wifi.state);
      if (!data.station_hidden) chain += device(station);
      {
        for (const module of data.modules || []) {
          const radio = this._radioSignal(module);
          let group = "";
          if (config.show_radio) {
            group += seg(radio.level, radio.state) + sym("radio", radio.state, radio.level, `${str.radio}: ${module.name}`, (module.sensors || {}).rf_status) + seg(radio.level, radio.state);
          } else if (chain) {
            group += seg(radio.level, radio.state);
          }
          group += device(module);
          const entity = (module.sensors || {}).battery_percent;
          const level = this._batteryLevel(module);
          group +=
            `<span class="bat-mini ${level}${entity ? " link" : ""}" style="${elementStyle(config, "battery_value")}"${moreInfo(entity)}>` +
            `<ha-icon${this._symAttrs("battery", this._batteryState(module))}></ha-icon>` +
            (config.show_captions !== false ? escapeHtml(percentText(this._hass, module.battery)) : "") +
            `</span>`;
          chain += `<span class="chain-group">${group}</span>`;
        }
      }
      return (
        `<div class="min ${problem.level}${config.show_icon === false && config.show_title === false ? " alone" : ""}" title="${escapeHtml(problem.text)}">` +
        (config.show_icon !== false ? this._brandHtml() : "") +
        (config.show_title === false
          ? ""
          : `<span class="title" style="${elementStyle(config, "title")}">${escapeHtml(this._titleText(str))}</span>`) +
        `<span class="chain">${chain}</span>` +
        `</div>`
      );
    }

    // -------------------------------------------------------------- input
    // What a tap on the card is set to do, or nothing - then every part
    // opens its own entity.
    get _limits() {
      return limitsOf(this._config);
    }

    get _tapAction() {
      const action = this._config && this._config.tap_action;
      return action && action.action && action.action !== "default" ? action : null;
    }

    _onClick(ev) {
      // The innermost one: a figure inside a tile opens its own entity.
      const el = ev.composedPath().find((node) => node.dataset && node.dataset.action);
      if (!el) {
        const fallback = this._data && ((this._data.station || {}).sensors || {}).reachable;
        if (this._tapAction) runAction(this, this._hass, this._tapAction, fallback);
        return;
      }
      switch (el.dataset.action) {
        case "more-info":
          this.dispatchEvent(
            new CustomEvent("hass-more-info", {
              detail: { entityId: el.dataset.entity },
              bubbles: true,
              composed: true,
            })
          );
          return;
        case "ui":
          if (this._data && this._data.url) window.open(this._data.url, "_blank", "noopener");
          return;
        default:
          return;
      }
    }
  }

  // ---------------------------------------------------------------- editor
  //
  // The Annuals card's editor, field for field: two collapsible super-panels,
  // two tabs each, "General" first. The markup and styling are the Scalable
  // card's, which copied them from Annuals, so the integrations read as one
  // product - a plain styled <input> where Annuals uses one, an HA picker
  // only where a plain input cannot do the job.
  const SUPER_GROUPS = [
    { key: "settings", icon: "mdi:tune", groups: ["general", "content"] },
    { key: "layout", icon: "mdi:view-dashboard-outline", groups: ["look", "fonts", "symbols"] },
  ];

  const GROUPS = [
    { key: "general", icon: "mdi:cog" },
    { key: "content", icon: "mdi:filter-variant" },
    { key: "look", icon: "mdi:cog" },
    { key: "fonts", icon: "mdi:format-font" },
    { key: "symbols", icon: "mdi:shape-outline" },
  ];

  // Annuals' own palette, in its own order, so a colour picked in one card can
  // be named the same way in the other.
  const PRESET_COLORS = [
    { key: "default", labelKey: "presetDefault", value: "" },
    { key: "primary", labelKey: "presetPrimary", value: "var(--primary-color)" },
    { key: "accent", labelKey: "presetAccent", value: "var(--accent-color)" },
    { key: "red", labelKey: "presetRed", value: "#f44336" },
    { key: "pink", labelKey: "presetPink", value: "#e91e63" },
    { key: "purple", labelKey: "presetPurple", value: "#9c27b0" },
    { key: "deep_purple", labelKey: "presetDeepPurple", value: "#673ab7" },
    { key: "indigo", labelKey: "presetIndigo", value: "#3f51b5" },
    { key: "blue", labelKey: "presetBlue", value: "#2196f3" },
    { key: "light_blue", labelKey: "presetLightBlue", value: "#03a9f4" },
    { key: "cyan", labelKey: "presetCyan", value: "#00bcd4" },
    { key: "teal", labelKey: "presetTeal", value: "#009688" },
    { key: "green", labelKey: "presetGreen", value: "#4caf50" },
    { key: "light_green", labelKey: "presetLightGreen", value: "#8bc34a" },
    { key: "lime", labelKey: "presetLime", value: "#cddc39" },
    { key: "yellow", labelKey: "presetYellow", value: "#ffeb3b" },
    { key: "amber", labelKey: "presetAmber", value: "#ffc107" },
    { key: "orange", labelKey: "presetOrange", value: "#ff9800" },
    { key: "deep_orange", labelKey: "presetDeepOrange", value: "#ff5722" },
    { key: "brown", labelKey: "presetBrown", value: "#795548" },
    { key: "grey", labelKey: "presetGrey", value: "#9e9e9e" },
    { key: "blue_grey", labelKey: "presetBlueGrey", value: "#607d8b" },
  ];

  // The three state colours as the swatches preview them: the theme's own,
  // which is what the card falls back to (see STYLE).
  const OK_FALLBACK = "var(--success-color, #4caf50)";
  const WARN_FALLBACK = "var(--warning-color, #ffa600)";
  const BAD_FALLBACK = "var(--error-color, #db4437)";
  const UNKNOWN_FALLBACK = "var(--secondary-text-color)";

  // Every piece of the card Layout -> Design can restyle. `fallback` is what
  // each one actually renders in when nothing is set (see STYLE), so a
  // swatch previews the real colour rather than falling back to white. Every
  // element here carries text, so every one has a font.
  const below = (key) => (config) => config.layout === "minimal" || config[key] === false;
  const textElement = (label, fallback, hidden, colorHelp) => ({
    label,
    help: `${label}Help`,
    colorHelp: colorHelp || "edColorHelp",
    fontHelp: "edFontHelp",
    fallback,
    hidden,
  });
  const PRIMARY = "var(--primary-text-color)";
  const SECONDARY = "var(--secondary-text-color)";
  const DESIGN_ELEMENTS = {
    title: textElement("edElTitle", PRIMARY, (config) => config.show_title === false),
    subline: textElement("edElSubline", SECONDARY, below("show_subline")),
    // The pill's text is the state's colour; a colour of its own replaces
    // it. null: the status decides, so the swatch stays empty.
    pill: textElement("edElPill", null, below("show_pill"), "edPillColorHelp"),
    caption: textElement("edElCaption", SECONDARY, (config) => !captionsDrawn(config)),
    dev_name: textElement("edElDevName", PRIMARY, below("show_texts")),
    dev_state: textElement("edElDevState", null, (config) => below("show_texts")(config) || config.show_captions === false, "edStateTextColorHelp"),
    value_label: textElement("edElValueLabel", SECONDARY, below("show_values")),
    value_main: textElement("edElValueMain", PRIMARY, below("show_values")),
    value_sub: textElement("edElValueSub", SECONDARY, below("show_values")),
    tile: textElement("edElTile", SECONDARY, below("show_status")),
    tile_value: textElement("edElTileValue", null, below("show_status"), "edStateTextColorHelp"),
    // A heading, like the details' ones.
    battery_label: textElement("edElBatteryLabel", PRIMARY, below("show_battery")),
    battery_value: textElement(
      "edElBatteryValue", null,
      (config) => (config.layout === "minimal" ? config.show_captions === false : config.show_battery === false),
      "edStateTextColorHelp"
    ),
    battery_volt: textElement("edElBatteryVolt", SECONDARY, below("show_battery")),
    battery_axis_y: textElement("edElBatteryAxisY", SECONDARY, below("show_battery")),
    battery_axis_x: textElement("edElBatteryAxisX", SECONDARY, below("show_battery")),
    details_head: textElement("edElDetailsHead", PRIMARY, below("show_details")),
    details_label: textElement("edElDetailsLabel", SECONDARY, below("show_details")),
    details: textElement("edElDetails", PRIMARY, below("show_details")),
  };
  // The order of the blocks under Colours and fonts: the title line, the
  // drawings' words, the blocks below them.
  const DESIGN_ORDER = [
    "title", "subline", "pill", "caption", "dev_name", "dev_state", "value_label", "value_main", "value_sub",
    "tile", "tile_value", "battery_label", "battery_value", "battery_volt", "battery_axis_y", "battery_axis_x",
    "details_head", "details_label", "details",
  ];

  class NetatmoWeatherCardEditor extends HTMLElement {
    setConfig(config) {
      this._given = config;
      this._config = defaultConfig(config);
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      this._render();
    }

    _emit() {
      const config = pruneDefaults(this._config);
      this._given = config;
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          detail: { config },
          bubbles: true,
          composed: true,
        })
      );
    }

    _set(key, value) {
      if (key === "layout" && value !== this._config.layout) {
        // What was set by hand stays; the rest takes the new format's
        // defaults - the minimal line its missing title.
        const own = pruneDefaults(this._config);
        this._config = defaultConfig({ ...own, layout: value });
        this._emit();
        this._syncValues();
        return;
      }
      this._config = { ...this._config, [key]: value };
      this._emit();
      this._syncValues();
    }

    // An open colour menu is closed by anything that says "not this": a
    // click that lands somewhere else, or Escape. On the window rather than
    // on our own root, because a click on the card preview beside the form
    // never reaches the form at all, and while it is going down rather than
    // coming back up, so that nothing can swallow it on the way.
    connectedCallback() {
      if (!this._onOutsideClick) {
        this._onOutsideClick = (ev) => this._closeMenus(ev.composedPath());
        this._onMenuEscape = (ev) => {
          // Only when one of ours is open. Otherwise Escape still belongs to
          // the dialog around us, and closing that is what it should do.
          if (ev.key !== "Escape" || !this._closeMenus([])) return;
          ev.stopPropagation();
          ev.preventDefault();
        };
      }
      window.addEventListener("pointerdown", this._onOutsideClick, true);
      window.addEventListener("keydown", this._onMenuEscape, true);
    }

    disconnectedCallback() {
      window.removeEventListener("pointerdown", this._onOutsideClick, true);
      window.removeEventListener("keydown", this._onMenuEscape, true);
      this._dropViewVars();
    }

    // A theme set on a view stays on that view: a colour written as
    // var(--my-blue) resolves on the dashboard, where the card is inside the
    // view, and not in this dialog, which hangs off home-assistant itself.
    // Every variable the config names is read off the live view and set on
    // the dialog around the preview and on this form, only where the dialog
    // has no value of its own, and taken away again when the config stops
    // naming it or the dialog closes.
    _carryViewVars() {
      const names = new Set();
      for (const value of Object.values(this._config || {})) {
        if (typeof value !== "string") continue;
        for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) names.add(m[1]);
      }
      const carried = this._carriedVars || (this._carriedVars = new Map());
      for (const [name, holders] of carried) {
        if (names.has(name)) continue;
        holders.forEach((el) => el.style.removeProperty(name));
        carried.delete(name);
      }
      const view = names.size ? findBelow(document.querySelector("home-assistant"), "hui-view") : null;
      if (!view) return;
      const viewStyle = getComputedStyle(view);
      const targets = this._viewVarTargets();
      for (const name of names) {
        const value = viewStyle.getPropertyValue(name).trim();
        if (!value) continue;
        const holders = carried.get(name) || [];
        for (const el of targets) {
          if (!holders.includes(el)) {
            if (getComputedStyle(el).getPropertyValue(name).trim()) continue;
            holders.push(el);
          }
          el.style.setProperty(name, value);
        }
        if (holders.length) carried.set(name, holders);
      }
    }

    _dropViewVars() {
      for (const [name, holders] of this._carriedVars || []) {
        holders.forEach((el) => el.style.removeProperty(name));
      }
      this._carriedVars = null;
    }

    // This form and the dialog that holds the preview: the nearest element
    // this form sits under with a hui-card in its shadow root, short of
    // home-assistant. The dialog rather than the hui-card itself, because
    // the dialog builds its preview afresh on every change to the config.
    _viewVarTargets() {
      const targets = [this];
      const nextUp = (node) => node.getRootNode() && node.getRootNode().host;
      for (let host = nextUp(this); host && host.localName !== "home-assistant"; host = nextUp(host)) {
        if (findBelow(host, "hui-card")) {
          targets.push(host);
          break;
        }
      }
      return targets;
    }

    // Closes every open colour menu except the one the event happened
    // inside, and says whether it closed anything.
    _closeMenus(path) {
      if (!this.shadowRoot) return false;
      let closed = false;
      for (const menu of this.shadowRoot.querySelectorAll(".preset-menu")) {
        if (menu.hidden || path.includes(menu.parentElement)) continue;
        menu.hidden = true;
        closed = true;
      }
      return closed;
    }

    // Accordion: opening one panel closes the other, as in Annuals. Both start
    // closed, so the form opens as two lines rather than a wall of fields.
    _toggleSuper(key) {
      this.shadowRoot.querySelectorAll(".super-panel").forEach((panel) => {
        panel.classList.toggle(
          "open",
          panel.dataset.super === key && !panel.classList.contains("open")
        );
      });
      // Remembered on the element, not only in the DOM: the form is built
      // again by a new version of this file taking the element over, and
      // that puts it back the way it was.
      const open = this.shadowRoot.querySelector(".super-panel.open");
      this._openSuper = open ? open.dataset.super : null;
    }

    _selectTab(superKey, groupKey) {
      this._activeTabs = { ...(this._activeTabs || {}), [superKey]: groupKey };
      const panel = this.shadowRoot.querySelector(`.super-panel[data-super="${superKey}"]`);
      if (!panel) return;
      panel.querySelectorAll(".tab").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.key === groupKey);
      });
      panel.querySelectorAll(".group-body").forEach((body) => {
        body.hidden = body.dataset.group !== groupKey;
      });
    }

    _groupText(key, str) {
      return {
        general: str.edGroupGeneral,
        content: str.edGroupContent,
        look: str.edGroupGeneral,
        fonts: str.edGroupFonts,
        symbols: str.edGroupSymbols,
      }[key];
    }

    _hasFocus(el) {
      return !!el && this.shadowRoot.activeElement === el;
    }

    // Annuals' own row: label line with its "i", then the control inside a
    // .field-input-row.
    _fieldRow(label, tooltip, inner, sub) {
      const row = document.createElement("div");
      row.className = sub ? "field-row sub-field-row" : "field-row";
      // No "i" where there is nothing to say: an anchor with an empty tooltip
      // still draws its icon and opens an empty box on hover.
      row.innerHTML = `
        <div class="field-label">
          <span class="label-text"></span>
          ${tooltip
            ? `<span class="tooltip-anchor" data-tooltip="">
                 <ha-icon icon="mdi:information-outline"></ha-icon>
               </span>`
            : ""}
        </div>
        <div class="field-input-row"></div>`;
      row.querySelector(".label-text").textContent = label;
      const anchor = row.querySelector(".tooltip-anchor");
      if (anchor) anchor.dataset.tooltip = tooltip;
      if (inner) row.querySelector(".field-input-row").appendChild(inner);
      return row;
    }

    // Names the indented block below it and carries no control of its own -
    // the heading a design block gets in Annuals. Here it doubles as the
    // block's own handle. `collapsible` false gives a plain heading.
    _groupLabelRow(label, tooltip, collapsible = true) {
      const row = this._fieldRow(label, tooltip, null);
      row.classList.add("group-label-row");
      row.querySelector(".field-input-row").remove();
      if (!collapsible) {
        row.classList.add("plain-label-row");
        return row;
      }

      const chevron = document.createElement("ha-icon");
      chevron.className = "design-chevron";
      chevron.icon = "mdi:chevron-down";
      row.querySelector(".field-label").appendChild(chevron);

      row.tabIndex = 0;
      row.setAttribute("role", "button");
      // Reading the "i" must not fold the block away underneath the cursor.
      const anchor = row.querySelector(".tooltip-anchor");
      if (anchor) anchor.addEventListener("click", (ev) => ev.stopPropagation());
      const toggle = () => {
        const block = row.closest(".design-element");
        if (!block) return;
        const open = !block.classList.contains("open");
        // One at a time, the way the two big panels above already behave.
        block.parentElement.querySelectorAll(".design-element").forEach((el) => {
          el.classList.toggle("open", el === block && open);
          const head = el.querySelector(".group-label-row");
          if (head) head.setAttribute("aria-expanded", el === block && open ? "true" : "false");
        });
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (ev) => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault();
        toggle();
      });
      row.setAttribute("aria-expanded", "false");
      return row;
    }

    _textInput(key, placeholder) {
      const input = document.createElement("input");
      input.type = "text";
      input.dataset.field = key;
      input.placeholder = placeholder || "";
      input.addEventListener("input", () => this._set(key, input.value));
      return input;
    }

    _numberInput(key, min, max) {
      const input = document.createElement("input");
      input.type = "number";
      input.dataset.field = key;
      input.min = min;
      input.max = max;
      input.addEventListener("input", () => {
        const value = Number.parseInt(input.value, 10);
        // Emptied, the field means the default - which is not written to
        // the YAML. It used to store the field's minimum: a cleared opacity
        // made the background or the lines invisible.
        const base = defaultsFor(this._config.layout);
        this._set(key, Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : key in base ? base[key] : min);
      });
      return input;
    }

    _select(key, options) {
      const select = document.createElement("select");
      select.dataset.field = key;
      for (const option of options) {
        const el = document.createElement("option");
        el.value = option.value;
        el.textContent = option.label;
        select.appendChild(el);
      }
      select.addEventListener("change", () => this._set(key, select.value));
      return select;
    }

    // Only where a plain input cannot do the job - picking the entry or a
    // symbol needs Home Assistant's own picker.
    _picker(key, selector) {
      const control = document.createElement("ha-selector");
      control.selector = selector;
      control.dataset.key = key;
      // Every option here is optional; without this the pickers draw the
      // asterisk that means "you have to fill this in".
      control.required = false;
      control.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._set(key, ev.detail.value);
      });
      return control;
    }

    // A switch with its label beside it, as in the Annuals editor. `invert`
    // drives a "Hide" switch off a "show" config key.
    _toggleRow(key, label, tooltip, invert) {
      const row = document.createElement("div");
      row.className = "toggle-row";
      row.innerHTML = `
        <label class="toggle">
          <input type="checkbox" data-toggle="${key}"${invert ? ' data-invert="1"' : ""}>
          <span class="track"></span>
        </label>
        <span class="toggle-label"></span>
        ${tooltip
          ? `<span class="tooltip-anchor" data-tooltip="">
               <ha-icon icon="mdi:information-outline"></ha-icon>
             </span>`
          : ""}`;
      row.querySelector(".toggle-label").textContent = label;
      const anchor = row.querySelector(".tooltip-anchor");
      if (anchor) anchor.dataset.tooltip = tooltip;
      row.querySelector("input").addEventListener("change", (ev) => {
        const device = ev.target.dataset.device;
        if (device) {
          // A device's switch: its id goes on the list of those left out.
          const hidden = new Set(Array.isArray(this._config.hidden) ? this._config.hidden : []);
          if (ev.target.checked) hidden.delete(device);
          else hidden.add(device);
          this._set("hidden", [...hidden]);
          return;
        }
        this._set(key, invert ? !ev.target.checked : ev.target.checked);
      });
      return row;
    }

    // A switch that rides on another row's label line instead of taking a
    // row of its own, right aligned.
    _inlineToggle(key, label, tooltip, invert) {
      const group = this._toggleRow(key, label, tooltip, invert);
      group.className = "toggle-group inline-toggle";
      return group;
    }

    // A number with its unit written inside the field.
    _unitRow(key, label, tooltip, min, max, unit, sub) {
      const wrap = document.createElement("div");
      wrap.className = "unit-input-wrap";
      wrap.appendChild(this._numberInput(key, min, max));
      const suffix = document.createElement("span");
      suffix.className = "unit-suffix";
      suffix.textContent = unit;
      wrap.appendChild(suffix);
      return this._fieldRow(label, tooltip, wrap, sub);
    }

    // The card's own background: a switch, a colour, an image with an upload
    // and a preview, how that image meets the edges, and how much of both
    // comes through. Wearing the same collapsible block as the design
    // elements so it folds with its neighbours.
    _backgroundBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "card_background";
      block.appendChild(this._groupLabelRow(str.edElCardBg, str.edElCardBgHelp));

      const on = this._toggleRow("card_background", str.edCardBgEnable, str.edCardBgEnableHelp);
      on.classList.add("sub-field-row", "sub-toggle-row");
      block.appendChild(on);

      // Everything below the switch describes a background that is not being
      // drawn until it is on, so it waits until then. Kept in the DOM rather
      // than rebuilt, so the wiring survives being switched off and on.
      const wanted = [];
      const add = (row) => { wanted.push(row); block.appendChild(row); };
      add(this._colorRow("card_background_color", str.edCardBgColor, str.edCardBgColorHelp, str));

      const image = this._textInput("card_background_image", str.edCardBgImagePlaceholder);
      const upload = document.createElement("button");
      upload.type = "button";
      upload.className = "upload-btn";
      upload.title = str.edCardBgUpload;
      upload.innerHTML = `<ha-icon icon="mdi:upload"></ha-icon>`;
      const imageRow = this._fieldRow(str.edCardBgImage, str.edCardBgImageHelp, image, true);
      imageRow.querySelector(".field-input-row").appendChild(upload);
      const preview = document.createElement("div");
      preview.className = "bg-image-preview";
      preview.dataset.bgPreview = "";
      preview.hidden = true;
      preview.innerHTML = `<img alt=""><button type="button" class="bg-image-clear"
        title="${escapeHtml(str.edCardBgClear)}"><ha-icon icon="mdi:close"></ha-icon></button>`;
      imageRow.appendChild(preview);
      add(imageRow);

      add(this._fieldRow(str.edCardBgSize, str.edCardBgSizeHelp,
        this._select("card_background_size", [
          { value: "cover", label: str.bgSizeCover },
          { value: "contain", label: str.bgSizeContain },
          { value: "auto", label: str.bgSizeAuto },
          { value: "repeat", label: str.bgSizeRepeat },
        ]), true));

      add(this._unitRow("card_background_opacity", str.edCardBgOpacity, str.edCardBgOpacityHelp, 0, 100, "%", true));

      for (const row of wanted) row.dataset.withCardBg = "";

      // Uploads go through Home Assistant's own image endpoint - the one its
      // dashboard and area pickers use - so what comes back is an ordinary
      // /api/image/serve URL that the text field can hold like any other.
      const setImage = (value) => {
        this._set("card_background_image", value);
        // Picking an image is the clearest way of saying it should be shown.
        if (value && this._config.card_background !== true) this._set("card_background", true);
        this._syncValues();
      };
      upload.addEventListener("click", () => this._uploadBackground(setImage));
      preview.querySelector(".bg-image-clear").addEventListener("click", () => setImage(""));
      return block;
    }

    // The file input is created on document.body rather than kept in this
    // shadow root: inside the dialog, the native file picker handing focus
    // back is read as a click outside it, and the whole editor closes before
    // the pick is even delivered.
    async _uploadBackground(setImage) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.style.cssText = "position: fixed; opacity: 0; pointer-events: none";
      document.body.appendChild(input);
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        input.remove();
        if (!file || !this._hass) return;
        const body = new FormData();
        body.append("file", file);
        try {
          const response = await fetch("/api/image/upload", {
            method: "POST",
            headers: { Authorization: `Bearer ${this._hass.auth.data.access_token}` },
            body,
          });
          if (!response.ok) throw new Error(`upload failed: ${response.status}`);
          const result = await response.json();
          setImage(`/api/image/serve/${result.id}/original`);
        } catch (err) {
          console.error(`${CARD_TAG}: background image upload failed`, err);
        }
      });
      input.click();
    }

    // Preset dropdown, free-text field and native colour square, in that
    // order - Annuals' colour row exactly.
    _colorRow(key, label, tooltip, str) {
      const row = this._fieldRow(label, tooltip, null, true);
      const slot = row.querySelector(".field-input-row");
      slot.innerHTML = `
        <div class="preset-select" data-preset-for="${key}">
          <button type="button" class="preset-btn">
            <span class="preset-swatch"></span>
            <span class="preset-name"></span>
            <ha-icon icon="mdi:menu-down"></ha-icon>
          </button>
          <div class="preset-menu" hidden></div>
        </div>
        <input type="text" data-color-text="${key}">
        <input type="color" data-color="${key}">`;

      const menu = slot.querySelector(".preset-menu");
      for (const preset of PRESET_COLORS) {
        const item = document.createElement("div");
        item.className = "preset-item";
        item.innerHTML = `<span class="preset-swatch"></span><span class="preset-item-name"></span>`;
        const swatch = item.querySelector(".preset-swatch");
        swatch.style.background = preset.value || "transparent";
        if (!preset.value) swatch.style.boxShadow = "inset 0 0 0 2px var(--divider-color, #ccc)";
        item.querySelector(".preset-item-name").textContent = str[preset.labelKey] || preset.key;
        item.addEventListener("click", () => {
          this._set(key, preset.value);
          menu.hidden = true;
        });
        menu.appendChild(item);
      }

      const select = slot.querySelector(".preset-select");
      select.querySelector(".preset-btn").addEventListener("click", (ev) => {
        ev.stopPropagation();
        const isOpen = !menu.hidden;
        this.shadowRoot.querySelectorAll(".preset-menu").forEach((m) => (m.hidden = true));
        if (!isOpen) {
          // The edit dialog clips this menu well before the browser viewport
          // does, and its scrolling box is not always one the menu can find by
          // walking up - so measure against everything that really clips it,
          // the box the tooltips use, on every open. Whichever side has more
          // room wins, and the menu is capped to that room.
          const rect = select.getBoundingClientRect();
          const box = this._clipRect(select, false);
          const below = box.bottom - rect.bottom - 8;
          const above = rect.top - box.top - 8;
          const up = above > below;
          menu.classList.toggle("menu-up", up);
          menu.style.maxHeight = `${Math.max(96, Math.min(260, up ? above : below))}px`;
        }
        menu.hidden = isOpen;
      });

      const textInput = slot.querySelector(`input[data-color-text="${key}"]`);
      const colorInput = slot.querySelector(`input[data-color="${key}"]`);
      textInput.placeholder = str.edColorPlaceholder;
      textInput.addEventListener("input", () => this._set(key, textInput.value));
      colorInput.addEventListener("input", () => this._set(key, colorInput.value));
      return row;
    }

    // Size field with Bold/Italic/Uppercase/Underline beside it, then letter
    // spacing on its own indented line underneath.
    _fontRows(key, label, tooltip, str) {
      const rows = document.createElement("div");
      const row = this._fieldRow(label, tooltip, null, true);
      const slot = row.querySelector(".field-input-row");

      const size = document.createElement("input");
      size.type = "text";
      size.dataset.field = `${key}_font_size`;
      size.placeholder = str.edFontPlaceholder;
      size.addEventListener("input", () => this._set(`${key}_font_size`, size.value));
      slot.appendChild(size);

      const toggles = document.createElement("div");
      toggles.className = "field-toggles";
      for (const [attr, text] of [
        ["bold", str.edBold],
        ["italic", str.edItalic],
        ["uppercase", str.edUppercase],
        ["underline", str.edUnderline],
      ]) {
        const group = document.createElement("div");
        group.className = "toggle-group";
        group.innerHTML = `
          <label class="toggle">
            <input type="checkbox" data-toggle="${key}_${attr}">
            <span class="track"></span>
          </label>
          <span class="toggle-label toggle-label-${attr}"></span>`;
        group.querySelector(".toggle-label").textContent = text;
        group.querySelector("input").addEventListener("change", (ev) =>
          this._set(`${key}_${attr}`, ev.target.checked)
        );
        toggles.appendChild(group);
      }
      slot.appendChild(toggles);
      rows.appendChild(row);

      const spacing = this._fieldRow(
        str.edLetterSpacing,
        str.edLetterSpacingHelp,
        this._textInput(`${key}_letter_spacing`, str.edLetterSpacingPlaceholder),
        true
      );
      spacing.classList.add("sub-field-row-nested");
      rows.appendChild(spacing);
      return rows;
    }

    // One element's block under Layout -> Design: its own heading, then
    // colour, font and letter spacing indented beneath it. Hidden as a whole
    // when the card does not draw the element.
    _designElement(prefix, el, str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = prefix;
      block.appendChild(this._groupLabelRow(str[el.label], str[el.help]));
      if (!el.noColor) {
        block.appendChild(this._colorRow(`${prefix}_color`, str.edColor, str[el.colorHelp], str));
      }
      if (!el.noFont) {
        block.appendChild(this._fontRows(prefix, str.edFont, str[el.fontHelp], str));
      }
      return block;
    }

    // The four state colours, in a collapsible block of their own, like the
    // card background.
    _statusBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "status";
      block.appendChild(this._groupLabelRow(str.edElStatus, str.edElStatusHelp));
      block.appendChild(this._colorRow("color_ok", str.edColorOk, str.edColorOkHelp, str));
      block.appendChild(this._colorRow("color_warn", str.edColorWarn, str.edColorWarnHelp, str));
      block.appendChild(this._colorRow("color_bad", str.edColorBad, str.edColorBadHelp, str));
      block.appendChild(this._colorRow("color_unknown", str.edColorUnknown, str.edColorUnknownHelp, str));
      return block;
    }

    // The Netatmo symbol: which symbol, and its colour - Netatmo's orange
    // unless set.
    _symbolBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "symbol";
      block.appendChild(this._groupLabelRow(str.edElSymbol, str.edElSymbolHelp));
      block.appendChild(
        this._fieldRow(str.edIconSource, str.edIconSourceHelp,
          this._select("icon_source", [
            { value: "logo", label: str.iconSourceLogo },
            { value: "mdi", label: str.iconSourceMdi },
            { value: "image", label: str.iconSourceImage },
          ]), true)
      );
      const only = (row, source) => {
        row.dataset.iconSource = source;
        block.appendChild(row);
        return row;
      };
      only(this._fieldRow(str.edIcon, str.edIconHelp, this._picker("icon", { icon: {} }), true), "mdi");
      only(this._colorRow("color_brand", str.edColorBrand, str.edColorBrandHelp, str), "mdi");
      // The picture: an address, or an upload through Home Assistant's own
      // image store, as for the card background.
      const image = this._textInput("icon_image", str.edCardBgImagePlaceholder);
      const upload = document.createElement("button");
      upload.type = "button";
      upload.className = "upload-btn";
      upload.title = str.edCardBgUpload;
      upload.innerHTML = `<ha-icon icon="mdi:upload"></ha-icon>`;
      const imageRow = this._fieldRow(str.edIconImage, str.edIconImageHelp, image, true);
      imageRow.querySelector(".field-input-row").appendChild(upload);
      const preview = document.createElement("div");
      preview.className = "bg-image-preview";
      preview.dataset.iconPreview = "";
      preview.hidden = true;
      preview.innerHTML = `<img alt=""><button type="button" class="bg-image-clear"
        title="${escapeHtml(str.edCardBgClear)}"><ha-icon icon="mdi:close"></ha-icon></button>`;
      imageRow.appendChild(preview);
      only(imageRow, "image");
      const setImage = (value) => {
        this._set("icon_image", value);
        this._syncValues();
      };
      upload.addEventListener("click", () => this._uploadBackground(setImage));
      preview.querySelector(".bg-image-clear").addEventListener("click", () => setImage(""));
      block.appendChild(this._fieldRow(str.edSymbolSize, str.edSymbolSizeHelp, this._textInput("icon_size", str.edFontPlaceholder), true));
      return block;
    }

    // The status pill's texts, one per state, each showing the card's own
    // text - with {name}, {value} and {time} where the figures go - until
    // one is typed.
    _pillTextsBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "pill_texts";
      block.appendChild(this._groupLabelRow(str.edPillTexts, str.edPillTextsHelp));
      for (const state of PILL_STATES) {
        const hint = pillDefault(str, state, { name: "{name}", value: "{value}", time: "{time}" });
        block.appendChild(
          this._fieldRow(str.pillNames[state], str.edPillTextHelp, this._textInput(`pill_text_${state}`, hint), true)
        );
      }
      return block;
    }

    // A range's name and span, from the card's fixed thresholds.
    _rangeLabel(str, kind, level, step) {
      const { weak, critical } = limitsOf(this._config)[kind];
      const fmt = (value) => numberFormat(this._hass, { maximumFractionDigits: 0 }).format(value).replace("-", "\u2212");
      const unit = kind === "battery" ? "%" : "dBm";
      const name = kind === "battery"
        ? { ok: str.edLevelFine, warn: str.edLevelLow, bad: str.edLevelCritical }[level]
        : { ok: str.edLevelGood, warn: str.edLevelWeak, bad: str.edLevelCritical }[level];
      let span;
      let hidden = false;
      if (level === "ok" && kind === "battery") {
        // A step of ten per cent, cut at the low threshold; one wholly
        // below it is never drawn and has no row. The lowest step also
        // takes what lies between a threshold under 20 % and 20 %.
        hidden = step + 10 <= weak;
        span = `${fmt(step === 20 ? Math.min(weak, 20) : Math.max(step, weak))} \u2013 ${fmt(step === 90 ? 100 : step + 10)} ${unit}`;
      } else if (level === "ok") {
        const from = weak + (step - 1) * 10;
        span = step === 3 ? `\u2265 ${fmt(from)} ${unit}` : `${fmt(from)} \u2013 ${fmt(from + 10)} ${unit}`;
      } else {
        span = level === "warn" ? `${fmt(critical)} \u2013 ${fmt(weak)} ${unit}` : `< ${fmt(critical)} ${unit}`;
      }
      return { text: `${name} \u00b7 ${span}`, hidden };
    }

    // The symbols along the route: the internet one, for Wi-Fi, the radio
    // link and the battery one per range, the connection line, the battery
    // graph, and one block per kind of device.
    _routeSymbolBlocks(str) {
      const blocks = [];
      // One state: its symbol on the state's own row, and its colour and
      // size indented beneath, as one group the editor hides together.
      const stateRows = (kind, state, label, help) => {
        const key = `${kind}_icon_${state}`;
        const group = document.createElement("div");
        group.className = "symbol-state";
        group.appendChild(this._fieldRow(label, help, this._picker(key, { icon: {} }), true));
        const color = this._colorRow(`${key}_color`, str.edSymbolColor, str.edSymbolColorHelp, str);
        color.classList.add("sub-field-row-nested");
        group.appendChild(color);
        const size = this._fieldRow(str.edSymbolSize, str.edSymbolSizeHelp, this._textInput(`${key}_size`, str.edFontPlaceholder), true);
        size.classList.add("sub-field-row-nested");
        group.appendChild(size);
        return group;
      };
      const element = (design, label, help) => {
        const block = document.createElement("div");
        block.className = "design-element";
        block.dataset.design = design;
        block.appendChild(this._groupLabelRow(label, help));
        return block;
      };
      const help = str.edStateHelp;

      const internet = element("sym_internet", str.edElInternet, str.edElInternetHelp);
      for (const [state, label] of [["ok", str.edStateConnected], ["bad", str.edStateNotConnected], ["unknown", str.edStateUnknown]]) {
        internet.appendChild(stateRows("internet", state, label, help[`internet_${state}`]));
      }
      blocks.push(internet);

      // Top down: the fixed steps above the weak threshold, the weak and
      // the critical range, then the states without a figure.
      const ranged = (kind, label, blockHelp) => {
        const block = element(`sym_${kind}`, label, blockHelp);
        for (const state of Object.keys(SYMBOL_DEFAULTS[kind])) {
          const match = /^(ok)(\d+)$|^(warn|bad)$/.exec(state);
          if (!match) {
            const name = { off: str.edStateNoConnection, unknown: str.edStateUnknown }[state];
            block.appendChild(stateRows(kind, state, name, help[`${kind}_${state}`]));
            continue;
          }
          // The label names the level and its range - written in by
          // _syncValues, from the thresholds.
          const group = stateRows(kind, state, "", str.edIconStepHelp);
          group.dataset.rangeKind = kind;
          group.dataset.rangeLevel = match[1] || match[3];
          group.dataset.rangeStep = match[2] || "0";
          block.appendChild(group);
        }
        return block;
      };
      // The symbol before "Netatmo" in the status tiles.
      const cloud = element("sym_cloud", str.edElCloud, str.edElCloudHelp);
      cloud.appendChild(this._fieldRow(str.edIcon, str.edCloudIconHelp, this._picker("cloud_icon", { icon: {} }), true));
      blocks.push(cloud);
      blocks.push(ranged("wifi", str.edElWifiSym, str.edElWifiSymHelp));
      blocks.push(ranged("radio", str.edElRadioSym, str.edElRadioSymHelp));

      // The connection line: thickness, opacity, a colour per state.
      const line = element("sym_line", str.edElLine, str.edElLineHelp);
      line.appendChild(this._unitRow("line_width", str.edLineWidth, str.edLineWidthHelp, 1, 12, "px", true));
      line.appendChild(this._unitRow("line_opacity", str.edLineOpacity, str.edLineOpacityHelp, 0, 100, "%", true));
      for (const state of LINE_STATES) {
        line.appendChild(this._colorRow(`line_color_${state}`, str[LINE_LABELS[state]], str.edSymbolColorHelp, str));
      }
      blocks.push(line);

      blocks.push(ranged("battery", str.edElBatterySym, str.edElBatterySymHelp));

      // The battery graph's line: thickness, a colour per range.
      const graph = element("sym_graph", str.edElGraph, str.edElGraphHelp);
      graph.appendChild(this._unitRow("graph_width", str.edLineWidth, str.edLineWidthHelp, 1, 12, "px", true));
      for (const [state, label] of [["ok", str.edLevelFine], ["warn", str.edLevelLow], ["bad", str.edLevelCritical]]) {
        graph.appendChild(this._colorRow(`graph_color_${state}`, label, str.edSymbolColorHelp, str));
      }
      blocks.push(graph);

      // The station and each kind of module: the drawing's size in Route
      // and Device, the symbol per state in Minimal.
      for (const kind of DEVICE_KINDS) {
        const block = element(`sym_${kind}`, str.kindNames[kind], str.edElDevSymHelp);
        const size = this._fieldRow(str.edDrawingSize, str.edDrawingSizeHelp, this._textInput(`${kind}_drawing_size`, str.edFontPlaceholder), true);
        size.dataset.formats = "route,device";
        block.appendChild(size);
        for (const state of Object.keys(SYMBOL_DEFAULTS[kind])) {
          const group = stateRows(kind, state, str[DEVICE_STATES[state]], help.device);
          // In the minimal line, and before the name in a tile.
          group.dataset.formats = "minimal";
          group.dataset.orValues = "";
          block.appendChild(group);
        }
        blocks.push(block);
      }
      return blocks;
    }

    // Where the devices' switches go: _syncDevices writes one row per
    // device into it, once the stations are known.
    _deviceRows(part) {
      const box = document.createElement("div");
      box.className = "device-rows";
      box.dataset.part = part;
      return box;
    }

    // The station the card shows, with its modules, as the editor knows it.
    _stationShown() {
      const id = this._config.station || "";
      return (this._stations || []).find((station) => !id || station.id === id) || null;
    }

    _syncDevices(str) {
      const station = this._stationShown();
      const natural = station ? station.modules || [] : [];
      const devices = inOrder(natural, this._config.order);
      const key = JSON.stringify([station, ...devices].filter(Boolean).map((dev) => [dev.id, dev.name]));
      // A new order: the ids as they stand now, two of them swapped; back
      // in Netatmo's own order nothing is stored.
      const move = (id, step) => {
        const ids = devices.map((dev) => dev.id);
        const at = ids.indexOf(id);
        const to = at + step;
        if (at < 0 || to < 0 || to >= ids.length) return;
        [ids[at], ids[to]] = [ids[to], ids[at]];
        this._moved = { id, step };
        this._set("order", sameValue(ids, natural.map((dev) => dev.id)) ? [] : ids);
      };
      const hidden = Array.isArray(this._config.hidden) ? this._config.hidden : [];
      let built = false;
      this.shadowRoot.querySelectorAll(".device-rows").forEach((box) => {
        if (box.dataset.devices !== key) {
          box.dataset.devices = key;
          box.textContent = "";
          // The station stands first and stays there; only modules move.
          const own = box.dataset.part === "station";
          for (const dev of own ? [station].filter(Boolean) : devices) {
            const row = this._toggleRow("", dev.name, own ? str.edShowStationHelp : str.edShowDeviceHelp);
            const input = row.querySelector("input");
            input.removeAttribute("data-toggle");
            input.dataset.device = dev.id;
            if (own) { box.appendChild(row); continue; }
            const moves = document.createElement("span");
            moves.className = "moves";
            for (const [step, icon, label] of [[-1, "mdi:chevron-up", str.edMoveUp], [1, "mdi:chevron-down", str.edMoveDown]]) {
              const button = document.createElement("button");
              button.type = "button";
              button.className = "move";
              button.dataset.move = String(step);
              button.title = label;
              button.setAttribute("aria-label", `${dev.name}: ${label}`);
              button.disabled = devices.indexOf(dev) + step < 0 || devices.indexOf(dev) + step >= devices.length;
              button.innerHTML = `<ha-icon icon="${icon}"></ha-icon>`;
              button.addEventListener("click", () => move(dev.id, step));
              moves.appendChild(button);
            }
            row.appendChild(moves);
            box.appendChild(row);
          }
          built = true;
        }
        box.querySelectorAll("input[data-device]").forEach((input) => {
          input.checked = !hidden.includes(input.dataset.device);
        });
      });
      if (built) this._prepareTooltips();
      // The rows were written anew: the arrow that was clicked keeps the
      // focus, or its twin once the device stands at the end.
      const moved = this._moved;
      this._moved = null;
      if (built && moved) {
        const row = [...this.shadowRoot.querySelectorAll(`input[data-device="${moved.id}"]`)]
          .map((input) => input.closest(".toggle-row")).find((el) => el.getClientRects().length);
        if (row) {
          const same = row.querySelector(`.move[data-move="${moved.step}"]`);
          (same.disabled ? row.querySelector(`.move[data-move="${-moved.step}"]`) : same).focus();
        }
      }
    }

    // A heading and the rows that belong under it.
    _contentBlock(label, tooltip, rows) {
      const block = document.createElement("div");
      block.className = "content-block";
      block.appendChild(this._groupLabelRow(label, tooltip, false));
      for (const row of rows) if (row) block.appendChild(row);
      return block;
    }

    // The stations the card can be pointed at, asked for once and written
    // into the dropdown by their names.
    _loadStations() {
      if (this._stations || !this._hass) return;
      if (this._stationsAsked && Date.now() - this._stationsAsked < 30000) return;
      this._stationsAsked = Date.now();
      this._hass
        .callWS({ type: `${DOMAIN}/stations` })
        .then((stations) => {
          this._stations = Array.isArray(stations) ? stations : [];
          this._syncValues();
        })
        .catch(() => {});
    }

    _applyStations() {
      const select = this.shadowRoot.querySelector('select[data-field="station"]');
      if (!select) return;
      for (const station of this._stations || []) {
        let option = [...select.options].find((o) => o.value === station.id);
        if (!option) {
          option = document.createElement("option");
          option.value = station.id;
          select.appendChild(option);
        }
        option.textContent = station.name;
      }
    }

    _buildGroup(groupKey, str) {
      const body = document.createElement("div");
      body.className = "group-body";
      body.dataset.group = groupKey;
      // A row that belongs under the one above it, shown while that one is on.
      const indented = (row, flag) => {
        row.classList.add("sub-field-row", "sub-toggle-row");
        if (flag) row.dataset[flag] = "";
        return row;
      };
      // A row that means something only in some formats, and - for a row
      // under another - only while that one is on.
      const only = (row, formats, flag) => {
        row.dataset.formats = formats;
        if (flag) {
          row.classList.add("sub-field-row");
          row.dataset[flag] = "";
        }
        return row;
      };

      if (groupKey === "general") {
        // First, because it decides whose station this is before anything
        // else decides how it is shown.
        body.appendChild(
          this._fieldRow(str.edStation, str.edStationHelp,
            this._select("station", [{ value: "", label: str.edStationFirst }]))
        );
        body.appendChild(
          this._fieldRow(str.edLayout, str.edLayoutHelp,
            this._select("layout", [
              { value: "route", label: str.layoutRoute },
              { value: "device", label: str.layoutDevice },
              { value: "minimal", label: str.layoutMinimal },
            ]))
        );
        // The title line, left to right: the Netatmo symbol - and under it
        // what a click on it does, while it is shown - the title, the
        // subtitle, the status pill.
        body.appendChild(this._toggleRow("show_icon", str.edShowIcon, str.edShowIconHelp));
        body.appendChild(indented(this._toggleRow("open_netatmo", str.edOpenUi, str.edOpenUiHelp), "withIcon"));
        // "Hide" sits on the title's own label line rather than on a row of
        // its own: it is the same setting, saying that whatever the field
        // below holds is not to be drawn.
        const titleRow = this._fieldRow(
          str.edTitle, str.edTitleHelp, this._textInput("title", str.title)
        );
        titleRow
          .querySelector(".field-label")
          .appendChild(
            this._inlineToggle("show_title", str.edHideTitle, str.edHideTitleHelp, true)
          );
        body.appendChild(titleRow);
        body.appendChild(only(this._toggleRow("show_subline", str.edShowSubline, str.edShowSublineHelp), "route,device"));
        body.appendChild(only(this._toggleRow("show_pill", str.edShowPill, str.edShowPillHelp), "route,device"));
        // Home Assistant's own action picker, so the card offers what every
        // other card offers, down to the wording.
        body.appendChild(this._fieldRow(str.edTapAction, str.edTapActionHelp,
          this._picker("tap_action", {
            // No "toggle": it would want an entity to switch, and the card
            // has only sensors of its own.
            ui_action: { actions: ["more-info", "navigate", "url", "perform-action", "none"] },
          })));
      }

      if (groupKey === "content") {
        // Route and Minimal: the five parts of the route. Device: the
        // devices. Then what each format can add.
        body.appendChild(only(
          this._contentBlock(str.edBlockRoute, str.edBlockRouteHelp, [
            this._toggleRow("show_internet", str.edShowInternet, str.edShowInternetHelp),
            this._toggleRow("show_wifi", str.edShowWifi, str.edShowWifiHelp),
            this._deviceRows("station"),
            // Without a module there is no radio link to show.
            // Above them: it belongs to all the modules.
            (() => { const row = this._toggleRow("show_radio", str.edShowRadio, str.edShowRadioHelp); row.dataset.withModules = ""; return row; })(),
            this._deviceRows("modules"),
          ]),
          "route,minimal"
        ));
        body.appendChild(only(
          this._contentBlock(str.edBlockDevices, str.edBlockDevicesHelp, [
            this._deviceRows("station"),
            this._deviceRows("modules"),
          ]),
          "device"
        ));
        const days = this._unitRow("battery_days", str.edBatteryDays, str.edBatteryDaysHelp, 1, 365, str.edDays, true);
        body.appendChild(
          this._contentBlock(str.edBlockShow, str.edBlockShowHelp, [
            this._toggleRow("show_captions", str.edShowCaptions, str.edShowCaptionsHelp),
            only(this._toggleRow("show_texts", str.edShowTexts, str.edShowTextsHelp), "route,device"),
            only(this._toggleRow("show_values", str.edShowValues, str.edShowValuesHelp), "route,device"),
            only(this._toggleRow("show_status", str.edShowStatus, str.edShowStatusHelp), "route,device"),
            only(this._toggleRow("show_battery", str.edShowBattery, str.edShowBatteryHelp), "route,device"),
            only(days, "route,device", "withBattery"),
            only(this._toggleRow("show_details", str.edShowDetails, str.edShowDetailsHelp), "route,device"),
          ])
        );
        body.appendChild(
          this._contentBlock(str.edBlockLimits, str.edBlockLimitsHelp, [
            this._unitRow("wifi_weak", str.edWifiWeak, str.edWifiWeakHelp, -100, -20, "dBm"),
            this._unitRow("wifi_critical", str.edWifiCritical, str.edWifiCriticalHelp, -100, -20, "dBm"),
            this._unitRow("radio_weak", str.edRadioWeak, str.edRadioWeakHelp, -100, -20, "dBm"),
            this._unitRow("radio_critical", str.edRadioCritical, str.edRadioCriticalHelp, -100, -20, "dBm"),
            this._unitRow("battery_low", str.edBatteryLow, str.edBatteryLowHelp, 1, 99, "%"),
            this._unitRow("battery_critical", str.edBatteryCritical, str.edBatteryCriticalHelp, 1, 99, "%"),
          ])
        );
        body.appendChild(this._pillTextsBlock(str));
      }

      if (groupKey === "look") {
        body.appendChild(this._backgroundBlock(str));
        body.appendChild(this._statusBlock(str));
      }

      if (groupKey === "fonts") {
        for (const prefix of DESIGN_ORDER) {
          body.appendChild(this._designElement(prefix, DESIGN_ELEMENTS[prefix], str));
        }
      }

      if (groupKey === "symbols") {
        body.appendChild(this._symbolBlock(str));
        for (const block of this._routeSymbolBlocks(str)) body.appendChild(block);
      }
      return body;
    }

    _render() {
      if (!this._hass || !this._config) return;
      const str = t(this._hass);

      if (!this.shadowRoot) this.attachShadow({ mode: "open" });

      if (!this.shadowRoot.querySelector(".super-panel")) {
        // What was open before, if this is a rebuild: see _toggleSuper.
        const openSuper = this._openSuper || null;
        const activeTabs = { ...(this._activeTabs || {}) };
        this.shadowRoot.innerHTML = `<style>${EDITOR_STYLE}</style>`;
        for (const superGroup of SUPER_GROUPS) {
          const panel = document.createElement("div");
          panel.className = "super-panel";
          panel.dataset.super = superGroup.key;
          panel.innerHTML = `
            <div class="super-header">
              <div class="super-icon"><ha-icon icon="${superGroup.icon}"></ha-icon></div>
              <div class="super-text">
                <span class="super-title"></span>
                <span class="super-subtitle"></span>
              </div>
              <ha-icon class="super-chevron" icon="mdi:chevron-down"></ha-icon>
            </div>
            <div class="super-body">
              <div class="tabs"></div>
              <div class="super-content"></div>
            </div>`;
          panel.querySelector(".super-title").textContent =
            superGroup.key === "settings" ? str.edPanelSettings : str.edPanelLayout;
          panel.querySelector(".super-subtitle").textContent =
            superGroup.key === "settings" ? str.edPanelSettingsDesc : str.edPanelLayoutDesc;
          panel
            .querySelector(".super-header")
            .addEventListener("click", () => this._toggleSuper(superGroup.key));

          const tabsEl = panel.querySelector(".tabs");
          const contentEl = panel.querySelector(".super-content");
          for (const groupKey of superGroup.groups) {
            const group = GROUPS.find((g) => g.key === groupKey);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tab";
            btn.dataset.key = groupKey;
            btn.innerHTML = `<ha-icon icon="${group.icon}"></ha-icon><span></span>`;
            btn.querySelector("span").textContent = this._groupText(groupKey, str);
            btn.addEventListener("click", () => this._selectTab(superGroup.key, groupKey));
            tabsEl.appendChild(btn);
            contentEl.appendChild(this._buildGroup(groupKey, str));
          }
          this.shadowRoot.appendChild(panel);
          this._selectTab(superGroup.key, superGroup.groups[0]);
        }
        for (const [superKey, groupKey] of Object.entries(activeTabs)) this._selectTab(superKey, groupKey);
        if (openSuper) {
          const panel = this.shadowRoot.querySelector(`.super-panel[data-super="${openSuper}"]`);
          if (panel) panel.classList.add("open");
          this._openSuper = openSuper;
        }
      }

      this._prepareTooltips();
      this._syncValues();
    }

    // Every "i" carries its text in a real element, floating above the icon
    // on hover - the Annuals editor's tooltip. An element rather than a
    // ::after so that it can be measured and placed: _placeTooltip below
    // puts it where nothing cuts it.
    _prepareTooltips() {
      for (const anchor of this.shadowRoot.querySelectorAll(".tooltip-anchor")) {
        let tip = anchor.querySelector(".tip");
        if (!tip) {
          tip = document.createElement("span");
          tip.className = "tip";
          anchor.appendChild(tip);
          anchor.addEventListener("pointerenter", () => this._placeTooltip(anchor));
        }
        tip.textContent = anchor.dataset.tooltip || "";
      }
    }

    // Keeps the tooltip inside the editor's own column.
    //
    // The column, not the dialog: the dialog is twice as wide because the card
    // preview sits beside the form, so a tooltip can be well inside the dialog
    // and still lie across the preview. That is what a check against the
    // dialog missed.
    //
    // And inside everything that clips it top to bottom (see _clipRect): below
    // the icon when there is no room above it, which is where a long tooltip
    // on a row near the top of the dialog's form column used to lose its
    // first lines.
    //
    // Overlapping the rows behind it is not a fault - it is what a floating
    // tooltip does, in Annuals as here. Being cut off is.
    _placeTooltip(anchor) {
      let tip = anchor.querySelector(".tip");
      if (!tip) {
        tip = document.createElement("span");
        tip.className = "tip";
        anchor.appendChild(tip);
      }
      tip.textContent = anchor.dataset.tooltip || "";
      // Put at 0,0 first: where that lands on screen is the corner of the
      // box a fixed element is placed in - the window, or a transformed
      // ancestor - and the offsets below are measured from it.
      tip.style.left = "0px";
      tip.style.top = "0px";
      const origin = tip.getBoundingClientRect();
      const width = origin.width;
      const height = origin.height;
      const icon = anchor.getBoundingClientRect();
      const pane = this.getBoundingClientRect();
      const box = this._clipRect(anchor);
      // Inside the editor's own column - the dialog is twice as wide, with
      // the preview beside the form - and inside whatever clips a fixed box.
      const minX = Math.max(pane.left, box.left) + 4;
      const maxX = Math.min(pane.right, box.right) - 4 - width;
      let x = icon.left;
      if (x > maxX) x = icon.right - width;
      x = Math.max(minX, Math.min(x, maxX));
      // Above the icon; below it when there is no room above; and when
      // neither side has the room, the side that cuts less.
      const minY = box.top + 4;
      const maxY = box.bottom - 4 - height;
      let y = icon.top - 6 - height;
      if (y < minY) {
        y = icon.bottom + 6;
        if (y > maxY) y = Math.max(minY, Math.min(icon.top - 6 - height, maxY));
      }
      tip.style.left = `${x - origin.left}px`;
      tip.style.top = `${y - origin.top}px`;
      // Not shown while the icon itself is scrolled out of sight: a fixed
      // box would otherwise go on floating where its row used to be.
      const seen = this._clipRect(anchor, false);
      const iconSeen = icon.bottom > seen.top && icon.top < seen.bottom && icon.right > seen.left && icon.left < seen.right;
      tip.style.visibility = iconSeen ? "" : "hidden";
      this._followTooltip(anchor, icon);
    }

    // A fixed box does not move with the row it belongs to, so while the
    // pointer rests on the icon - or, on a touch screen, until the next tap
    // elsewhere, which is how long a tap keeps it hovered - it is placed
    // again on every frame the icon has moved in: scrolling the form takes
    // the tooltip along, and out of sight with the icon. One follower at a
    // time; hovering the next icon hands over to it. It ends once the icon
    // is no longer hovered - but only after it has been: iOS reports the
    // touch before the finger lifts and applies :hover only afterwards, so
    // a second is allowed for that to happen.
    _followTooltip(anchor, rect) {
      if (this._tipFollowing === anchor) return;
      this._tipFollowing = anchor;
      let last = rect;
      let hovered = false;
      const started = performance.now();
      const step = () => {
        if (this._tipFollowing !== anchor) return;
        const onIcon = anchor.isConnected && anchor.matches(":hover");
        if (onIcon) hovered = true;
        if (!anchor.isConnected || (!onIcon && (hovered || performance.now() - started > 1000))) {
          this._tipFollowing = null;
          return;
        }
        if (!onIcon) {
          requestAnimationFrame(step);
          return;
        }
        const now = anchor.getBoundingClientRect();
        if (now.top !== last.top || now.left !== last.left) {
          last = now;
          this._placeTooltip(anchor);
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    // The area a fixed tooltip can be seen in: the window, narrowed by the
    // ancestor it is fixed to and every ancestor of that one which clips
    // its content. The scrolling areas below that ancestor - the form
    // column, the dialog body - do not clip a fixed box, which is the point
    // of it (see _placeTooltip). An ancestor becomes the box a fixed
    // element is placed in when it has a transform, a filter or paint
    // containment - the edit dialog has one - and without any such
    // ancestor the window alone is the bound. The walk follows the rendered
    // tree, through the slot an element is shown in before its parent: the
    // dialog slots the form column into its own shadow DOM.
    //
    // With fixed set to false, the area the icon itself can be seen in
    // instead: every clipping ancestor counts, the scrolling ones included.
    _clipRect(from, fixed = true) {
      const nextUp = (node) =>
        node.assignedSlot || node.parentElement || (node.getRootNode() && node.getRootNode().host) || null;
      const holdsFixed = (style) =>
        style.transform !== "none" ||
        style.perspective !== "none" ||
        style.filter !== "none" ||
        (style.backdropFilter && style.backdropFilter !== "none") ||
        (style.translate && style.translate !== "none") ||
        (style.scale && style.scale !== "none") ||
        (style.rotate && style.rotate !== "none") ||
        /transform|perspective|filter/.test(style.willChange || "") ||
        /paint|layout|strict|content/.test(style.contain || "") ||
        (style.containerType && style.containerType !== "normal");
      // The layout viewport, the space getBoundingClientRect and a fixed
      // box are measured in - not innerWidth/innerHeight, which on iOS
      // shrink to the visible part of a pinch-zoomed page.
      const root = document.documentElement;
      const box = { top: 0, bottom: root.clientHeight, left: 0, right: root.clientWidth };
      // A box that sits in the viewport rather than in its parents is not
      // clipped by them, whatever their overflow: a fixed box, until an
      // ancestor holds it - and everything above a fixed ancestor, which is
      // the edit dialog. The page under the dialog can be scrolled away
      // (Bubble Card's pop-up editor does that) while the dialog stays in
      // view; <body> is then an overflow-hidden box far above the window,
      // and it must not count, or every tooltip in the dialog is hidden
      // for lying outside it.
      let loose = fixed;
      for (let node = nextUp(from || this); node && node !== root; node = nextUp(node)) {
        const style = getComputedStyle(node);
        if (loose && !holdsFixed(style)) continue;
        loose = false;
        if (style.overflowX !== "visible" || style.overflowY !== "visible") {
          const r = node.getBoundingClientRect();
          box.top = Math.max(box.top, r.top);
          box.bottom = Math.min(box.bottom, r.bottom);
          box.left = Math.max(box.left, r.left);
          box.right = Math.min(box.right, r.right);
        }
        if (style.position === "fixed") loose = true;
      }
      return box;
    }

    // Resolves a theme variable or colour name to the hex the native colour
    // square needs, by probing a span inside this shadow root.
    _resolveToHex(value) {
      if (!value) return null;
      if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
      const probe = document.createElement("span");
      probe.style.display = "none";
      probe.style.color = value;
      this.shadowRoot.appendChild(probe);
      const rgb = getComputedStyle(probe).color;
      probe.remove();
      const parts = rgb.match(/[\d.]+/g);
      if (!parts || parts.length < 3) return null;
      const hex = (n) =>
        Math.max(0, Math.min(255, Math.round(Number(n)))).toString(16).padStart(2, "0");
      return `#${hex(parts[0])}${hex(parts[1])}${hex(parts[2])}`;
    }

    _syncColorRow(key, value, fallback, str) {
      const textInput = this.shadowRoot.querySelector(`input[data-color-text="${key}"]`);
      const colorInput = this.shadowRoot.querySelector(`input[data-color="${key}"]`);
      if (!colorInput) return;
      if (!this._hasFocus(textInput)) textInput.value = value;
      // A fallback of null: the status decides the colour, so an empty
      // field previews nothing rather than one state's colour.
      colorInput.value = this._resolveToHex(value || fallback || "") || "#ffffff";
      colorInput.classList.toggle("unset", !value && fallback === null);

      const select = this.shadowRoot.querySelector(`.preset-select[data-preset-for="${key}"]`);
      const preset = PRESET_COLORS.find((p) => p.value === value);
      const swatch = select.querySelector(".preset-btn .preset-swatch");
      swatch.style.background = value || "transparent";
      swatch.style.boxShadow = value
        ? "inset 0 0 0 1px rgba(0, 0, 0, 0.15)"
        : "inset 0 0 0 2px var(--divider-color, #ccc)";
      select.querySelector(".preset-name").textContent = preset
        ? str[preset.labelKey]
        : str.presetCustom;
    }

    // Values are pushed into the already-built controls rather than the form
    // being rebuilt: rebuilding would close whichever panel is open and drop
    // the focus out of the field being typed into.
    _syncValues() {
      if (!this.shadowRoot || !this._config) return;
      const str = t(this._hass);
      const config = this._config;
      this._carryViewVars();
      this._loadStations();
      this._applyStations();
      this.shadowRoot.querySelectorAll("ha-selector").forEach((el) => {
        el.hass = this._hass;
        const value = config[el.dataset.key];
        if (value !== el.value) el.value = value;
      });
      this.shadowRoot.querySelectorAll("input[data-field], select[data-field]").forEach((el) => {
        const value = config[el.dataset.field];
        const next = value === undefined || value === null ? "" : String(value);
        // A value the dropdown has no entry for - one written by hand in the
        // YAML - is given one, rather than the field falling blank and the
        // next change quietly overwriting what somebody chose.
        if (el.tagName === "SELECT" && next && ![...el.options].some((o) => o.value === next)) {
          const extra = document.createElement("option");
          extra.value = next;
          extra.textContent = next;
          el.appendChild(extra);
        }
        if (el.value !== next && !this._hasFocus(el)) el.value = next;
      });
      this.shadowRoot.querySelectorAll("input[data-toggle]").forEach((el) => {
        const on = config[el.dataset.toggle] === true;
        el.checked = el.dataset.invert ? !on : on;
      });
      this._syncDevices(str);
      const shown = this._stationShown();
      const left = Array.isArray(config.hidden) ? config.hidden : [];
      const stationHidden = !!shown && left.includes(shown.id);
      const noModules = !!shown && (shown.modules || []).every((module) => left.includes(module.id));
      // Rows for elements the chosen format does not draw, and rows under a
      // switch that is off, are not shown.
      this.shadowRoot.querySelectorAll("[data-formats], [data-with-icon], [data-with-battery], [data-with-modules]").forEach((row) => {
        const formats = row.dataset.formats ? row.dataset.formats.split(",") : null;
        row.hidden =
          (formats && !formats.includes(config.layout) && !(row.dataset.orValues !== undefined && (config.show_values !== false || config.show_status === true))) ||
          (row.dataset.withIcon !== undefined && config.show_icon === false) ||
          (row.dataset.withBattery !== undefined && config.show_battery === false) ||
          (row.dataset.withModules !== undefined && noModules);
      });
      const symbol = this.shadowRoot.querySelector('[data-design="symbol"]');
      if (symbol) symbol.hidden = config.show_icon === false;
      // A route symbol's block, only while the card draws that symbol: the
      // Device format has no internet and no links.
      const routeOnly = config.layout === "device";
      const hide = {
        sym_internet: routeOnly || config.show_internet === false,
        sym_wifi: routeOnly || config.show_wifi === false,
        sym_radio: routeOnly || config.show_radio === false || noModules,
        sym_battery: noModules,
        pill_texts: config.layout !== "minimal" && config.show_pill === false,
        sym_line: !lineDrawn(config),
        sym_graph: config.layout === "minimal" || config.show_battery === false,
        sym_cloud: config.layout === "minimal" || config.show_status !== true,
        sym_station: stationHidden,
        ...Object.fromEntries(MODULE_KINDS.map((kind) => [`sym_${kind}`, noModules])),
      };
      for (const [design, hidden] of Object.entries(hide)) {
        const block = this.shadowRoot.querySelector(`[data-design="${design}"]`);
        if (block) block.hidden = hidden;
      }
      // Each range row with its span, from the thresholds.
      this.shadowRoot.querySelectorAll("[data-range-kind]").forEach((row) => {
        const range = this._rangeLabel(str, row.dataset.rangeKind, row.dataset.rangeLevel, Number(row.dataset.rangeStep));
        row.hidden = range.hidden;
        row.querySelector(".label-text").textContent = range.text;
      });
      // The Netatmo symbol's rows, by where the symbol comes from.
      this.shadowRoot.querySelectorAll("[data-icon-source]").forEach((row) => {
        row.hidden = row.dataset.iconSource !== (config.icon_source || "logo");
      });
      const iconPreview = this.shadowRoot.querySelector("[data-icon-preview]");
      if (iconPreview) {
        const src = config.icon_image || "";
        iconPreview.hidden = !src || config.icon_source !== "image";
        if (src) iconPreview.querySelector("img").src = src;
      }
      // The card background: its own colour swatch, its preview, and the
      // rows that only mean something once it is switched on.
      this._syncColorRow(
        "card_background_color",
        config.card_background_color || "",
        "var(--ha-card-background, var(--card-background-color))",
        str
      );
      const bgPreview = this.shadowRoot.querySelector("[data-bg-preview]");
      if (bgPreview) {
        const src = config.card_background_image || "";
        bgPreview.hidden = !src;
        if (src) bgPreview.querySelector("img").src = src;
      }
      this.shadowRoot.querySelectorAll("[data-with-card-bg]").forEach((row) => {
        row.hidden = config.card_background !== true;
      });
      this._syncColorRow("color_ok", config.color_ok || "", OK_FALLBACK, str);
      this._syncColorRow("color_warn", config.color_warn || "", WARN_FALLBACK, str);
      this._syncColorRow("color_bad", config.color_bad || "", BAD_FALLBACK, str);
      this._syncColorRow("color_unknown", config.color_unknown || "", UNKNOWN_FALLBACK, str);
      this._syncColorRow("color_brand", config.color_brand || "", BRAND, str);
      // Every symbol state previews the colour it is drawn in until one is
      // set: its level's status colour, grey while unknown.
      const levelColor = {
        ok: config.color_ok || OK_FALLBACK,
        warn: config.color_warn || WARN_FALLBACK,
        bad: config.color_bad || BAD_FALLBACK,
        unknown: config.color_unknown || UNKNOWN_FALLBACK,
      };
      for (const [kind, states] of Object.entries(SYMBOL_DEFAULTS)) {
        for (const state of Object.keys(states)) {
          const key = `${kind}_icon_${state}_color`;
          this._syncColorRow(key, config[key] || "", levelColor[symbolLevel(kind, state)], str);
        }
      }
      for (const state of ["ok", "warn", "bad"]) {
        const key = `graph_color_${state}`;
        this._syncColorRow(key, config[key] || "", levelColor[state], str);
      }
      for (const state of LINE_STATES) {
        const key = `line_color_${state}`;
        this._syncColorRow(key, config[key] || "", levelColor[symbolLevel("wifi", state)], str);
      }
      for (const [prefix, el] of Object.entries(DESIGN_ELEMENTS)) {
        if (!el.noColor) {
          this._syncColorRow(`${prefix}_color`, config[`${prefix}_color`] || "", el.fallback, str);
        }
        // A block whose element the card does not draw at all has nothing to
        // offer, so it goes rather than sitting there doing nothing.
        const block = this.shadowRoot.querySelector(`[data-design="${prefix}"]`);
        if (block) block.hidden = el.hidden ? el.hidden(config) : false;
      }
    }
  }

  const EDITOR_STYLE = `
    /* Every row in this editor is given an explicit display - flex, grid -
       and any of those beats the browser's own [hidden] { display: none } on
       specificity. This one line makes .hidden mean what it says. */
    [hidden] { display: none !important; }
    .super-panel {
      border: 2px solid rgba(128, 128, 128, 0.4);
      border-radius: 12px;
      margin-bottom: 16px;
      background-color: var(--card-background-color, #1c1c1c);
      overflow: hidden;
    }
    .super-header {
      display: grid;
      grid-template-columns: 36px 1fr 16px;
      align-items: center;
      gap: 0 10px;
      padding: 14px 16px;
      background-color: rgba(255, 255, 255, 0.05);
      cursor: pointer;
    }
    .super-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background-color: rgba(74, 144, 217, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--primary-color);
      flex-shrink: 0;
    }
    .super-icon ha-icon { --mdc-icon-size: 18px; }
    .super-text { display: flex; flex-direction: column; min-width: 0; }
    .super-title {
      font-size: 15px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: var(--primary-text-color, #e1e1e1);
    }
    .super-subtitle {
      font-size: 11px;
      color: var(--secondary-text-color, #9b9b9b);
    }
    .super-chevron {
      --mdc-icon-size: 16px;
      color: var(--secondary-text-color);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      justify-self: end;
    }
    .super-panel.open .super-chevron { transform: rotate(180deg); }
    .super-body { display: none; padding: 0 16px 16px; }
    .super-panel.open .super-body { display: block; }
    .tabs {
      display: grid;
      /* One row whatever the count, equally wide, as in TomTom. */
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: 2px;
      padding: 4px;
      margin: 6px 0 16px;
      background: rgba(127, 127, 127, 0.1);
      border-radius: 10px;
    }
    .tab {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 8px 10px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--secondary-text-color);
      font: inherit;
      font-weight: 400;
      font-size: 11.5px;
      letter-spacing: 0.46px;
      text-transform: uppercase;
      cursor: pointer;
      transition: 0.2s;
    }
    .tab ha-icon { --mdc-icon-size: 13px; flex-shrink: 0; }
    .tab.active {
      background: var(--card-background-color, #1c1c1c);
      color: var(--primary-color);
      font-weight: 600;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
    }
    .field-row { margin-bottom: 16px; }
    .field-label {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      margin-bottom: 6px;
      font-size: 0.9em;
      font-weight: 500;
    }
    .field-input-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      row-gap: 8px;
      gap: 8px;
    }
    .field-input-row input[type="text"],
    .field-input-row input[type="number"],
    .field-input-row select {
      flex: 1;
      min-width: 0;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid var(--divider-color, #e0e0e0);
      background: var(--card-background-color, transparent);
      color: inherit;
      font: inherit;
    }
    .field-input-row select { cursor: pointer; }
    .field-input-row ha-selector { flex: 1; min-width: 0; }
    /* Home Assistant's own pickers draw themselves as a filled box with an
       underline, which sits oddly beside this editor's plain bordered fields.
       They read three inheritable variables for it, so handing them our own
       values is enough to make them match. */
    .field-input-row ha-selector {
      --ha-color-form-background: transparent;
      --ha-color-border-neutral-loud: transparent;
      --ha-border-radius-sm: 4px;
      display: block;
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 4px;
      background: var(--card-background-color, transparent);
    }
    /* flow-root keeps the last row's margin inside the block, the way
       TomTom's grid cells do: a block ends 8px below that margin, so the
       next heading sits 18px under a switch and 24px under a field. */
    .content-block { min-width: 0; display: flow-root; margin-bottom: 8px; }
    .content-block .group-label-row { margin-bottom: 8px; }
    .content-block .toggle-row { margin-bottom: 10px; }
    /* A device's row: the arrows that move it, at the row's end. */
    .device-rows .moves { margin-left: auto; display: inline-flex; gap: 2px; }
    .device-rows .move { all: unset; display: inline-flex; cursor: pointer; border-radius: 50%;
                         color: var(--secondary-text-color); --mdc-icon-size: 20px; }
    .device-rows .move:hover { color: var(--primary-text-color); }
    .device-rows .move:focus-visible { outline: 2px solid var(--primary-color); }
    .device-rows .move:disabled { opacity: 0.25; cursor: default; }
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      margin-bottom: 16px;
    }
    .toggle {
      position: relative;
      display: inline-block;
      width: 30px;
      height: 16px;
      flex-shrink: 0;
      cursor: pointer;
    }
    .toggle input { position: absolute; opacity: 0; width: 0; height: 0; }
    .toggle .track {
      position: absolute;
      inset: 0;
      background: var(--disabled-text-color, #ccc);
      border-radius: 20px;
      transition: 0.2s;
    }
    .toggle .track::before {
      content: "";
      position: absolute;
      width: 12px;
      height: 12px;
      left: 2px;
      top: 2px;
      background: #fff;
      border-radius: 50%;
      transition: 0.2s;
    }
    .toggle input:checked + .track { background: var(--primary-color); }
    .toggle input:checked + .track::before { transform: translateX(14px); }
    .toggle-label {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    /* Anchored on a plain span rather than the ha-icon itself: Annuals found
       Chromium paints a tooltip generated on a shadow-hosting element in a way
       that does not reliably stack above the rows behind it. */
    .tooltip-anchor { position: relative; display: flex; cursor: help; }
    .tooltip-anchor ha-icon { --mdc-icon-size: 16px; opacity: 0.6; }
    .tip {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 20;
      width: max-content;
      max-width: 220px;
      padding: 6px 10px;
      border-radius: 6px;
      background-color: #383838;
      opacity: 1;
      color: #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      font-size: 12px;
      font-weight: 400;
      text-transform: none;
      letter-spacing: normal;
      white-space: normal;
      text-align: start;
      visibility: hidden;
      pointer-events: none;
    }
    .tooltip-anchor:hover .tip { visibility: visible; }
    /* Marks a row as a dependent sub-option of the block above it -
       indented, smaller, with a left border. */
    .sub-field-row {
      margin: -8px 0 16px 20px;
      padding-left: 12px;
      border-left: 2px solid var(--divider-color, #e0e0e0);
    }
    .sub-field-row-nested { margin-left: 32px; }
    .sub-field-row .field-label { font-size: 0.8em; }
    .sub-field-row .field-label ha-icon,
    .sub-field-row .tooltip-anchor ha-icon { --mdc-icon-size: 14px; }
    .sub-field-row .field-input-row input[type="text"] {
      padding: 6px 8px;
      font-size: 0.85em;
    }
    .sub-field-row .field-input-row input[type="color"] { width: 28px; height: 28px; }
    .sub-field-row .field-input-row ha-selector { --mdc-typography-subtitle1-font-size: 0.85em; }
    .sub-field-row .preset-btn { padding: 4px 6px; font-size: 0.8em; max-width: 110px; }
    .sub-field-row .preset-btn .preset-swatch { width: 14px; height: 14px; }
    .group-label-row {
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--divider-color, #e0e0e0);
    }
    .group-label-row + .sub-field-row { margin-top: 0; }
    .group-label-row { cursor: pointer; }
    .group-label-row.plain-label-row { cursor: default; }
    .group-label-row:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .design-chevron {
      --mdc-icon-size: 16px;
      margin-left: auto;
      color: var(--secondary-text-color);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .design-element.open .design-chevron { transform: rotate(180deg); }
    /* Folded away, heading and all its rows - the heading stays, so the tab
       reads as a list of what can be styled rather than a wall of fields. */
    .design-element:not(.open) .sub-field-row { display: none; }
    .sub-toggle-row { display: flex; }
    .design-element:not(.open) .sub-toggle-row { display: none; }
    .design-element { margin-bottom: 20px; }
    .design-element:not(.open) { margin-bottom: 8px; }
    .design-element:not(.open) .group-label-row { margin-bottom: 0; }
    .toggle-label-bold { font-weight: 700; }
    .toggle-label-italic { font-style: italic; }
    .toggle-label-uppercase { text-transform: uppercase; }
    .toggle-label-underline { text-decoration: underline; }
    .field-input-row > .toggle-group { flex-basis: 100%; justify-content: flex-end; margin-top: 4px; }
    .field-input-row > .field-toggles {
      flex-basis: 100%;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      row-gap: 8px;
      gap: 16px;
      white-space: nowrap;
    }
    .toggle-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .upload-btn { display: flex; align-items: center; justify-content: center;
                  width: 36px; height: 36px; flex-shrink: 0; border-radius: 6px;
                  border: 1px solid var(--divider-color, #e0e0e0);
                  background: var(--card-background-color, transparent);
                  color: inherit; cursor: pointer; }
    .upload-btn:hover { background: var(--secondary-background-color, rgba(0, 0, 0, 0.05)); }
    .upload-btn ha-icon { --mdc-icon-size: 18px; }
    .bg-image-preview { position: relative; display: inline-block; margin-top: 8px;
                        width: fit-content; }
    .bg-image-preview img { display: block; max-width: 100%; max-height: 120px;
                            border-radius: 6px; border: 1px solid var(--divider-color, #e0e0e0); }
    .bg-image-clear { position: absolute; top: 4px; right: 4px; width: 22px; height: 22px;
                      border-radius: 50%; border: none; background: rgba(0, 0, 0, 0.6);
                      color: #fff; display: flex; align-items: center;
                      justify-content: center; cursor: pointer; }
    .bg-image-clear ha-icon { --mdc-icon-size: 14px; }
    .unit-input-wrap { position: relative; flex: 1; min-width: 0; display: flex; }
    .unit-input-wrap input[type="number"] { width: 100%; padding-right: 32px; }
    .unit-suffix { position: absolute; top: 50%; right: 10px; transform: translateY(-50%);
                   color: var(--secondary-text-color); font-size: 0.9em;
                   pointer-events: none; }
    .field-label > .inline-toggle { margin-left: auto; font-weight: 400; }
    .field-input-row input[type="color"] {
      width: 36px;
      height: 36px;
      padding: 0;
      border: none;
      border-radius: 6px;
      background: none;
      cursor: pointer;
      flex-shrink: 0;
    }
    .field-input-row input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
    .field-input-row input[type="color"]::-webkit-color-swatch {
      border: none;
      border-radius: 6px;
    }
    /* Empty where the status decides the colour - one rule per engine, as
       an unknown pseudo-element would void the whole list. */
    .field-input-row input[type="color"].unset::-webkit-color-swatch {
      background: transparent !important;
      box-shadow: inset 0 0 0 2px var(--divider-color, #ccc);
    }
    .field-input-row input[type="color"].unset::-moz-color-swatch {
      background: transparent !important;
      box-shadow: inset 0 0 0 2px var(--divider-color, #ccc);
    }
    .preset-select { position: relative; flex-shrink: 0; }
    .preset-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 4px;
      background: var(--card-background-color, transparent);
      color: inherit;
      font: inherit;
      font-size: 0.85em;
      cursor: pointer;
      max-width: 130px;
    }
    .preset-btn .preset-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      text-align: left;
    }
    .preset-btn ha-icon { --mdc-icon-size: 16px; opacity: 0.6; flex-shrink: 0; }
    .preset-swatch {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      flex-shrink: 0;
      box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.15);
    }
    .preset-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 10;
      box-sizing: border-box;
      max-height: 260px;
      overflow-y: auto;
      background: var(--card-background-color, #1c1c1c);
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      min-width: 170px;
      padding: 4px;
    }
    .preset-menu.menu-up {
      top: auto;
      bottom: calc(100% + 4px);
    }
    .preset-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.85em;
    }
    .preset-item:hover { background: var(--secondary-background-color, rgba(0, 0, 0, 0.06)); }
  `;

  // ------------------------------------------------------------------ style
  const STYLE = `
    [hidden] { display: none !important; }
    :host { display: block; height: 100%; }
    ha-card { padding: 16px 18px 14px; display: flex; flex-direction: column; gap: 14px;
              height: 100%; box-sizing: border-box; overflow: hidden;
              container-type: inline-size; position: relative;
              --nw-ok-c: var(--nw-ok, ${OK_FALLBACK});
              --nw-warn-c: var(--nw-warn, ${WARN_FALLBACK});
              --nw-bad-c: var(--nw-bad, ${BAD_FALLBACK});
              --nw-unknown-c: var(--nw-unknown, ${UNKNOWN_FALLBACK});
              --nw-brand-c: var(--nw-brand, ${BRAND});
              --nw-panel: rgba(127, 127, 127, 0.1); }
    /* The card's own background on a layer of its own, behind everything
       the card draws and in front of the one the theme gives it. Its own
       layer because of the opacity: set on the card itself it would fade
       the text with it. */
    ha-card::before {
      content: "";
      position: absolute;
      inset: 0;
      background-color: var(--nw-card-background-color, transparent);
      background-image: var(--nw-card-background-image, none);
      background-size: var(--nw-card-background-size, cover);
      background-repeat: var(--nw-card-background-repeat, no-repeat);
      background-position: center;
      opacity: var(--nw-card-background-opacity, 1);
      pointer-events: none;
      z-index: 0;
    }
    ha-card > * { position: relative; z-index: 1; }
    button { font: inherit; }
    /* A symbol as tall as its drawing: as a line box it would be the line's
       height, with the drawing 1px below the middle of the line beside it. */
    ha-icon { display: flex; }
    button:focus-visible, [tabindex]:focus-visible {
      outline: 2px solid var(--nw-brand-c); outline-offset: 2px; border-radius: 6px;
    }
    .empty { color: var(--secondary-text-color); }
    .link { cursor: pointer; }
    ha-card.tap-card { cursor: pointer; }
    ha-card.tap-card:focus-visible { outline: 2px solid var(--nw-brand-c); outline-offset: -2px; }
    .ok { --nw-level: var(--nw-ok-c); }
    .warn { --nw-level: var(--nw-warn-c); }
    .bad { --nw-level: var(--nw-bad-c); }
    .unknown { --nw-level: var(--nw-unknown-c); }

    .head { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .brand { display: inline-flex; color: var(--nw-brand-c); --mdc-icon-size: 28px; line-height: 0; flex-shrink: 0; }
    .brand.link:hover { opacity: 0.8; }
    .head-text { flex: 1 1 0; min-width: 0; }
    /* The status and the button: always at the right end, on the title's
       own line. */
    .head-tools { flex: 0 1 auto; max-width: 60%; min-width: 0; margin-left: auto; align-self: flex-start;
                  display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
    /* No title line: its symbol and its tools float in the corners above
       the drawings, which keep a band free for them. */
    ha-card > .head.bare { position: absolute; top: 16px; left: 18px; right: 18px; z-index: 2; pointer-events: none; }
    .head.bare > * { pointer-events: auto; }
    .head.bare ~ .scene .scene-row { padding-top: 30px; }
    .head.bare.with-icon ~ .devices { padding-top: 34px; }
    .brand.picture { --mdc-icon-size: 34px; }
    .brand-img { display: block; width: var(--mdc-icon-size); height: var(--mdc-icon-size); object-fit: contain; }
    .min .brand.picture { --mdc-icon-size: 26px; }
    .title { font-size: 1.15em; font-weight: 500; color: var(--primary-text-color);
             overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .subline { font-size: 0.8em; color: var(--secondary-text-color); }
    /* A centred row: the word is centred on its capitals, and the pill is
       one line tall at the least. */
    .pill { flex: 0 1 auto; min-width: 0; display: inline-flex; align-items: center; justify-content: center;
            gap: 6px; min-height: 1lh; box-sizing: content-box; padding: 3px 10px; border-radius: 999px;
            font-size: 0.78em; text-align: center;
            color: var(--nw-level); background: color-mix(in srgb, var(--nw-level) 16%, transparent); }
    .pill-text { text-box: trim-both cap alphabetic; }
    .pill .unit { text-transform: none; }

    /* Route: the trunk on the left, one branch per module on the right. */
    .scene { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    /* A card the row makes taller than its content: the drawings take the
       middle of the room between the head line and what follows. */
    .scene, .devices { margin-block: auto; }
    .scene-row { display: flex; align-items: center; min-width: 0; padding-block: 2px 16px; }
    /* Room for the station's name above it and its state below. */
    .scene-row.with-texts { padding-block: 24px; }
    .trunk { flex: 0 1 auto; display: flex; align-items: center; gap: 4px; min-width: 0; }
    .trunk.alone { justify-content: center; }
    .branches { flex: 1 1 0; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    .branches.loose { align-items: stretch; }
    .branch { position: relative; display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 56px; }
    /* The bus the branches hang on: a piece per branch, from the first
       one's middle to the last one's, in the station's colour. */
    .branches:not(.loose) > .branch::before {
      content: ""; position: absolute; left: 0; top: var(--nw-reach, -5px); bottom: var(--nw-reach, -5px);
      border-left: var(--nw-line-w, 2px) solid var(--nw-bus); opacity: var(--nw-line-o, 0.5);
    }
    .branches:not(.loose) > .branch:first-child::before { top: 50%; }
    .branches:not(.loose) > .branch:last-child::before { bottom: 50%; }
    .branches:not(.loose) > .branch:only-child::before { display: none; }
    .branches.ok, .stub.ok { --nw-bus: var(--nw-ok-c); }
    .branches.bad, .stub.bad { --nw-bus: var(--nw-bad-c); }
    .branches.unknown, .stub.unknown { --nw-bus: var(--nw-unknown-c); }
    .stub { flex: 0 0 14px; align-self: center; border-top: var(--nw-line-w, 2px) solid var(--nw-bus);
            opacity: var(--nw-line-o, 0.5); }
    .stub.bad, .stub.unknown { border-top-style: dashed; }
    .scene-net, .scene-dev { position: relative; flex: none; display: flex; align-items: center;
                             justify-content: center; line-height: 0; }
    .scene-net ha-icon { --mdc-icon-size: 32px; }
    .scene-link { position: relative; flex: 1 1 40px; min-width: 34px; height: 32px; display: flex;
                  align-items: center; justify-content: center; }
    .scene-link::before { content: ""; position: absolute; left: 0; right: 2px; top: 50%;
                          border-top: var(--nw-line-w, 2px) solid var(--nw-line-c, currentColor);
                          transform: translateY(-50%); opacity: var(--nw-line-o, 0.5); }
    .trunk .scene-link::before { left: 2px; }
    .scene-link.bad::before, .scene-link.unknown::before { border-top-style: dashed; }
    .scene-link.gap { flex-basis: 24px; min-width: 16px; }
    /* Wide enough for its caption to stand clear of its neighbours'. */
    .trunk .scene-link { flex: 0 1 72px; min-width: 56px; }
    .branch .scene-link { flex: 0 1 64px; min-width: 48px; }
    .trunk .scene-link.gap, .branch .scene-link.gap { flex-basis: 24px; min-width: 16px; }
    .scene-link ha-icon { position: relative; --mdc-icon-size: 22px; padding: 3px; border-radius: 50%;
                          background: var(--ha-card-background, var(--card-background-color, #fff)); }
    .scene-net, .scene-link { color: var(--nw-level); }
    .scene .cap { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 3px;
                  font-size: 11px; line-height: 1.2; color: var(--secondary-text-color); white-space: nowrap; }
    .scene-link .cap { margin-top: 0; }

    /* The drawings. Their colours are the devices' own; one that is not
       reachable, or of which nothing is known, is drawn pale. */
    .dev-svg { flex: none; display: block; overflow: visible; }
    .scene-dev[data-state="offline"] .dev-svg, .scene-dev[data-state="unknown"] .dev-svg {
      filter: grayscale(1); opacity: 0.4;
    }
    .scene .dev-station { height: 100px; width: auto; }
    .scene .dev-outdoor, .scene .dev-indoor { height: 56px; width: auto; }
    .scene .dev-rain { height: 44px; width: auto; }
    .scene .dev-wind { height: 50px; width: auto; }
    /* One width for every module, so the batteries and names line up. */
    .branch .scene-dev { width: 46px; }
    .branch .scene-dev.sized { width: auto; }
    .station-box { position: relative; flex: none; display: flex; }
    .station-box .dev-text { display: contents; }
    /* The station's words: centred on it while they are short, and growing
       to the left only when they are long - to the right the branches'
       own words begin at the bus. */
    .station-box .dev-name, .station-box .dev-state {
      position: absolute; right: -14px; min-width: calc(100% + 28px); box-sizing: border-box;
      text-align: center; white-space: nowrap; overflow: visible;
    }
    .trunk.alone .station-box .dev-name, .trunk.alone .station-box .dev-state {
      right: auto; left: 50%; min-width: 0; transform: translateX(-50%);
    }
    /* Nothing to the left of the station: room for its words there. */
    .scene-row.with-texts .trunk:not(.alone) > .station-box:first-child { margin-left: 44px; }
    .station-box .dev-name { bottom: 100%; margin-bottom: 4px; }
    .station-box .dev-state { top: 100%; margin-top: 4px; }
    .dev-text { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .dev-name { font-weight: 500; color: var(--primary-text-color); line-height: 1.25;
                overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* The state may take a second line; the name is cut. */
    .dev-state { font-size: 0.8em; line-height: 1.25; color: var(--secondary-text-color); overflow-wrap: anywhere; }
    .dev-state.bad { color: var(--nw-bad-c); }
    .dev-state.unknown { color: var(--nw-unknown-c); }
    .dev-state.link:hover { text-decoration: underline; }
    /* A narrow card has no room beside the modules: their names go above
       them and their states below, as the station's do. */
    @container (max-width: 439px) {
      .scene-row.mod-texts { padding-block: 24px; }
      .branches.texts { gap: 46px; --nw-reach: -23px; }
      .branch .dev-text { display: contents; }
      .branch .dev-name, .branch .dev-state {
        position: absolute; left: 8px; max-width: calc(100% - 8px); box-sizing: border-box;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .branch .dev-name { bottom: 100%; margin-bottom: 1px; }
      .branch .dev-state { top: 100%; margin-top: 1px; }
    }
    /* A module's battery: the symbol, the percentage under it. */
    .dev-bat { flex: none; min-width: 30px; display: inline-flex; flex-direction: column; align-items: center; gap: 1px;
               line-height: 1; --mdc-icon-size: 22px; color: var(--nw-level); }
    .dev-bat > span { font-size: 11px; line-height: 1.2; color: var(--secondary-text-color); white-space: nowrap; }

    /* Device: a column per device, the drawings standing on one line. */
    /* The measurement tiles' own grid, so each device stands above its
       tile. A row is as tall as its tallest drawing, and the drawings of
       a row stand on one line: each column shares the row's two tracks. */
    .devices { display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); gap: 16px 8px; }
    .device-col { display: grid; grid-template-rows: subgrid; grid-row: span 2; row-gap: 10px;
                  min-width: 0; text-align: center; }
    .devices.bare .device-col { grid-row: span 1; }
    .device-col .dev-text { flex: none; align-self: start; min-width: 0; }
    /* The drawing in the middle of its column, the battery beside it. */
    .device-pic { display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; column-gap: 4px;
                  align-self: end; min-width: 0; }
    .device-pic .scene-dev { grid-column: 2; }
    .device-pic .dev-bat { grid-column: 3; justify-self: start; }
    .devices .dev-station { height: 150px; width: auto; }
    .devices .dev-outdoor, .devices .dev-indoor { height: 96px; width: auto; }
    .devices .dev-rain { height: 76px; width: auto; }
    .devices .dev-wind { height: 86px; width: auto; }

    /* The tiles: as many across as fit. A word too long for its tile wraps
       rather than being cut off. */
    .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; }
    .tiles.values { grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); }
    .tile { padding: 8px; border-radius: 10px; border: 1px solid var(--divider-color);
            border-left: 3px solid var(--nw-level, var(--nw-ok-c)); min-width: 0; }
    .tile.link:hover { background: var(--nw-panel); }
    .tile-label { display: flex; align-items: center; gap: 4px; font-size: 0.78em;
                  color: var(--secondary-text-color); --mdc-icon-size: 14px; white-space: nowrap; min-width: 0; }
    .tile-label ha-icon { flex: none; }
    .tile-label span { overflow: hidden; text-overflow: ellipsis; }
    .tile-value { font-weight: 500; color: var(--primary-text-color); margin-top: 2px; overflow-wrap: anywhere; }
    .tile.warn .tile-value.state, .tile.bad .tile-value.state, .tile.unknown .tile-value.state { color: var(--nw-level); }
    .tile-sub { font-size: 0.72em; color: var(--secondary-text-color); margin-top: 1px; overflow-wrap: anywhere; }
    .value-tile .tile-value { display: flex; align-items: center; gap: 6px; font-size: 1.5em; line-height: 1.2; }
    .value-tile .tile-sub { font-size: 0.8em; line-height: 1.35; margin-top: 2px; }
    .value-tile .sep { opacity: 0.6; }
    .value-tile .sub-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fig { white-space: nowrap; }
    .fig.link:hover { text-decoration: underline; }
    .trend { flex: none; --mdc-icon-size: 18px; color: var(--secondary-text-color); }

    .battery { border-radius: 10px; }
    .battery.link:hover { background: var(--nw-panel); margin: 0 -6px; padding: 0 6px; }
    .bat-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; min-width: 0; }
    .bat-label { font-size: 0.82em; font-weight: 500; color: var(--primary-text-color); }
    .bat-figure { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
    .bat-pct { font-size: 1.4em; font-weight: 500; color: var(--primary-text-color); }
    .bat-pct.warn, .bat-pct.bad, .bat-pct.unknown, .bat-mini.warn, .bat-mini.bad, .bat-mini.unknown { color: var(--nw-level); }
    .bat-small { font-size: 0.78em; color: var(--secondary-text-color); white-space: nowrap;
                 overflow: hidden; text-overflow: ellipsis; }
    /* The graph with its scale to the left and its dates beneath. */
    .bat-chart { display: grid; grid-template-columns: auto 1fr; column-gap: 6px; margin-top: 12px; }
    .bat-scale { position: relative; height: 60px; font-size: 0.72em; color: var(--secondary-text-color);
                 text-align: right; white-space: nowrap; }
    /* Only there for its width: the widest figure on the scale. */
    .bat-scale-size { display: block; height: 0; overflow: hidden; visibility: hidden; }
    .bat-tick { position: absolute; right: 0; line-height: 1; transform: translateY(-50%); }
    .bat-graph { position: relative; height: 60px; border-bottom: 1px solid var(--divider-color); }
    .bat-grid { position: absolute; left: 0; right: 0; border-top: 1px dashed var(--divider-color); }
    .bat-graph svg { position: relative; display: block; width: 100%; height: 100%; overflow: visible; }
    .bat-dot { position: absolute; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; }
    .bat-axis { grid-column: 2; display: flex; justify-content: space-between; gap: 8px; margin-top: 3px;
                font-size: 0.72em; color: var(--secondary-text-color); }

    /* A column per device, side by side where the card is wide enough. */
    .details { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px 24px;
               font-size: 0.82em; }
    .kv-group { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .kv-head { font-weight: 500; }
    .kv { display: flex; justify-content: space-between; gap: 8px; min-width: 0; }
    .kv-label { color: var(--secondary-text-color); white-space: nowrap; }
    .kv-value { text-align: right; min-width: 0; overflow-wrap: anywhere; }
    .kv.link { border-radius: 6px; }
    .scene-net.link:hover, .scene-link.link:hover, .scene-dev.link:hover, .chain-sym.link:hover, .dev-bat.link:hover { opacity: 0.75; }
    .subline.link:hover { text-decoration: underline; }
    .kv.link:hover { background: var(--nw-panel); margin: 0 -6px; padding: 0 6px; }
    .kv.link:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }

    /* One line. */
    /* In a sections view (which sets --row-height) one line still fills one
       grid row, as it did while the card asked for a fixed single row. */
    ha-card.layout-minimal { padding: 10px 14px; justify-content: center; min-height: var(--row-height, 0px); box-sizing: border-box; }
    .min { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .min .brand { --mdc-icon-size: 22px; }
    .min .title { font-size: 1em; flex: 0 1 auto; min-width: 0; }
    /* The chain takes the room between the title and the button; a long
       one goes on by whole devices on a second line. */
    .chain { flex: 1 1 0; display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap;
             gap: 3px; row-gap: 6px; min-width: 0; }
    .chain-group { display: inline-flex; align-items: center; gap: 3px; }
    .chain-group + .chain-group { margin-left: 8px; }
    /* Without the Netatmo symbol and the title the line stands in the middle. */
    .min.alone { justify-content: center; }
    .min.alone .chain { justify-content: center; }
    .chain-sym { --mdc-icon-size: 20px; color: var(--nw-level, var(--nw-ok-c)); flex: none; }
    .chain-seg { display: inline-block; width: 10px; flex: none; opacity: var(--nw-line-o, 0.5);
                 border-top: var(--nw-line-w, 2px) solid var(--nw-line-c, var(--nw-level, var(--nw-ok-c))); }
    .chain-seg.bad, .chain-seg.unknown { border-top-style: dashed; }
    .bat-mini { display: inline-flex; align-items: center; gap: 2px; font-weight: 500;
                --mdc-icon-size: 18px; white-space: nowrap; }
    .bat-mini ha-icon { color: var(--nw-level, var(--nw-ok-c)); }
  `;

  // ---------------------------------------------------------- registration
  //
  // Home Assistant's app bundle replaces the browser's custom element
  // registry with a scoped one of its own as its very first statement, and
  // that replacement answers only for what was defined into it. So: define
  // now, remember which registry took it, and watch for that object being
  // replaced - see the Blitzer card, where this was measured.
  // Which build of this file is running: the "?v=" it was fetched under,
  // which the integration sets to the files' modification time. The loader
  // imports a newer file into a page that is already running one, and this
  // number is how the two tell which of them is newer - see defineAll.
  const BUILD = (() => {
    try {
      return Number(new URL(import.meta.url).searchParams.get("v")) || 0;
    } catch (err) {
      return 0;
    }
  })();
  const TAGS = [
    [CARD_TAG, NetatmoWeatherCard],
    [EDITOR_TAG, NetatmoWeatherCardEditor],
  ];
  const [LIVE_CARD, LIVE_EDITOR] = [TAGS[0][0], TAGS[1][0]];
  const LIVE_LATEST = "__netatmoWeatherLatest";
  for (const [, cls] of TAGS) cls.build = BUILD;
  const WATCHING = "__netatmoWeatherCardRegistryWatch";
  const WARNED = "__netatmoWeatherCardDefineWarned";

  // A tag can be defined once per registry, and this file runs again in a
  // page that already runs it: the loader imports a newer version after
  // Home Assistant restarted, so that nobody has to reload the page. The
  // class that is registered stays - the browser will not take another -
  // but everything it does is on its prototype, and that is what is handed
  // over: every method, getter and setter of the new class, and its static
  // side (getConfigElement, getStubConfig). Neither class has a constructor
  // or a field of its own; a card holds all its state from setConfig on,
  // which is also why a redraw afterwards is a setConfig with what the
  // card has, and its hass again.
  const adopt = (into, from) => {
    for (const key of Reflect.ownKeys(from.prototype)) {
      if (key === "constructor") continue;
      Object.defineProperty(into.prototype, key, Object.getOwnPropertyDescriptor(from.prototype, key));
    }
    for (const key of Reflect.ownKeys(from)) {
      if (key === "length" || key === "name" || key === "prototype") continue;
      Object.defineProperty(into, key, Object.getOwnPropertyDescriptor(from, key));
    }
  };

  // Every card and editor on the page, in the document and in every shadow
  // root of it - the dashboard's, a dialog's, an editor's preview.
  const liveElements = (tags) => {
    const out = [];
    const walk = (node) => {
      if (!node) return;
      if (node.localName && tags.includes(node.localName)) out.push(node);
      if (node.shadowRoot) walk(node.shadowRoot);
      for (const child of node.children || []) walk(child);
    };
    walk(document.documentElement);
    return out;
  };

  const redraw = () => {
    for (const el of liveElements([LIVE_CARD, LIVE_EDITOR])) {
      try {
        if (!el._config) continue;
        // An editor's form is built once and then only has values pushed
        // into it; a new version means building it again - with the panel
        // and the tabs the person had open, so that the swap is not seen
        // as the form folding up.
        if (el.localName === LIVE_EDITOR && el.shadowRoot) {
          // An element from before these fields existed: read what it has
          // open off the DOM, so that _render puts it back.
          const open = el.shadowRoot.querySelector(".super-panel.open");
          el._openSuper = open ? open.dataset.super : null;
          el._activeTabs = {};
          for (const tab of el.shadowRoot.querySelectorAll(".super-panel .tab.active")) {
            const panel = tab.closest(".super-panel");
            if (panel) el._activeTabs[panel.dataset.super] = tab.dataset.key;
          }
          el.shadowRoot.innerHTML = "";
        }
        // A card is built anew as well: its methods are the new version's
        // from here on and must not meet the old one's markup and
        // stylesheet, and its subscription still answers into the old
        // file's code. _render replaces the card's own nodes only.
        if (el.localName === LIVE_CARD && el.shadowRoot) {
          try {
            if (typeof el._unsubscribe === "function") el._unsubscribe();
          } catch (err) {
            // Gone with the connection, then.
          }
          el._root = undefined;
        }
        // With the configuration as it was given, so that this version's
        // defaults are the ones filled in; an element from before that was
        // kept has only the filled-in one.
        el.setConfig(el._given || el._config);
        if (el._hass) el.hass = el._hass;
      } catch (err) {
        console.warn(`${LIVE_CARD}: could not redraw with the new version`, err);
      }
    }
    const entry = (window.customCards || []).find((c) => c.type === LIVE_CARD);
    if (entry && window.customCards[LIVE_LATEST]) Object.assign(entry, window.customCards[LIVE_LATEST]);
  };

  const defineAll = () => {
    const registry = window.customElements;
    let adopted = false;
    for (const [tag, cls] of TAGS) {
      const existing = registry.get(tag);
      if (existing === cls) continue;
      if (existing) {
        // Only ever forward. The build of a file from before this mechanism
        // is 0, and such a class is taken over by any versioned one.
        if ((Number(existing.build) || 0) < BUILD) {
          adopt(existing, cls);
          adopted = true;
        }
        continue;
      }
      try {
        registry.define(tag, cls);
      } catch (err) {
        if (!window[WARNED]) {
          window[WARNED] = true;
          console.warn(`${CARD_TAG}: could not define ${tag}`, err);
        }
      }
    }
    if (adopted) redraw();
    return registry;
  };

  let registry = defineAll();

  // One watcher per page: this file can be evaluated twice. Half a minute of
  // a page's life, then the page is what it is going to be.
  if (!window[WATCHING]) {
    window[WATCHING] = true;
    const deadline = performance.now() + 30000;
    const watch = setInterval(() => {
      if (window.customElements !== registry) registry = defineAll();
      if (performance.now() > deadline) {
        clearInterval(watch);
        window[WATCHING] = false;
      }
    }, 100);
  }

  window.customCards = window.customCards || [];
  // What the card picker shows. Pushed by the first version to run in the
  // page; a newer version keeps the entry and updates its words through
  // redraw() above, which is why they are kept aside here too.
  const pickerEntry = {
      type: CARD_TAG,
      name: "Netatmo Weather Station",
      description: "The station and its modules: connection, radio links, batteries and what they measure.",
      preview: true,
      documentationURL: "https://github.com/somansch/netatmo_weather",
      // Offered where Home Assistant asks what to build for a picked entity,
      // and only for this integration's own.
      getEntitySuggestion: (hass, entityId) => {
        if (typeof entityId !== "string") return null;
        const entry = hass && hass.entities && hass.entities[entityId];
        if (!entry || entry.platform !== DOMAIN) return null;
        return { config: { type: `custom:${CARD_TAG}` } };
      },
  };
  window.customCards["__netatmoWeatherLatest"] = pickerEntry;
  const listed = window.customCards.find((c) => c.type === pickerEntry.type);
  if (listed) Object.assign(listed, pickerEntry);
  else window.customCards.push(pickerEntry);
})();
