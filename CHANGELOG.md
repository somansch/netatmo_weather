# Changelog

All notable changes to this integration are documented here.

## v1.0.4

### Security
- **An icon in the card's configuration can no longer carry code.** The status tiles put the cloud icon and the device icons into the page without escaping them. A card configuration copied from someone else could have run a script in the browser of everyone who opened that dashboard with the status tiles on. These icons are escaped now, like all the others.

### Fixed
- **The diagnostics download no longer contains personal data from Netatmo's events.** Only a few fields at the top level of an event were masked. The account with its email address, the home, the names, the device addresses and the coordinates are masked now at any depth. If you posted a diagnostics file in public before, check its `recent_events`.
- **The options open while the integration is not running**, for example when Netatmo had an outage during the start. "Own station" shows a dash in place of the number of requests sent, and excluding stations says that they are not known right now. Both ended in an unknown error before.

## v1.0.3

No change to the integration or the card - this version brings the new website and the shorter README to the Marketplace.

### Added
- **A website with the documentation and a live demo of the card.** At [somansch.github.io/netatmo_weather](https://somansch.github.io/netatmo_weather/) you can try the card and its visual editor in the browser, on a made-up station, before installing anything. The documentation moved there too, in the 15 languages of the card.

### Changed
- **The README is short now.** It keeps the overview, the quick start and the installation, and links to the website for everything else. A new badge in the header leads there.

## v1.0.2

### Fixed
- **The wind direction of a public weather area no longer points north when the wind comes from elsewhere.** Netatmo sends exactly 359° for a wind gauge that has no direction, just as it sends -1. These stations were averaged in as north wind and pulled the area's wind and gust direction north - around one area, 8 of 17 wind gauges reported 359° at the same moment. They are left out of the direction now. Their wind and gust strength still count, and so do they in "Stations with wind gauge".

### Changed
- **The direction of a public weather area is weighted by the strength of the wind.** A station with a strong wind counts more for the wind direction than one with a light wind, whose direction wanders; the gust direction is weighted by the gust strength in the same way.

## v1.0.1

### Fixed
- **The Minimal format is no longer cut off in a narrow card.** In a sections view the card asked for a fixed height of one row. Where the devices did not fit on one line - a narrow column, or several modules - they wrapped onto further lines, and those were cut off. The card grows with its lines now; one line is as high as before. A Minimal card that was set to a fixed number of rows by hand in the layout editor keeps that height.

## v1.0.0

Initial release: the Netatmo Weather Station with a Netatmo app of your own - live values of the station every two minutes, the modules in step with their measurements, values that stay through Netatmo's short outages, the history Netatmo keeps loaded into the long-term statistics, public weather areas, a take-over of the built-in integration's entities, and a dashboard card of its own. Everything it does is described in the [documentation](https://somansch.github.io/netatmo_weather/docs/).
