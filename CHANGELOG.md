# Changelog

All notable changes to this integration are documented here.

## v1.0.1

### Fixed
- **The Minimal format is no longer cut off in a narrow card.** In a sections view the card asked for a fixed height of one row. Where the devices did not fit on one line - a narrow column, or several modules - they wrapped onto further lines, and those were cut off. The card grows with its lines now; one line is as high as before. A Minimal card that was set to a fixed number of rows by hand in the layout editor keeps that height.

## v1.0.0

Initial release: the Netatmo Weather Station with a Netatmo app of your own - live values of the station every two minutes, the modules in step with their measurements, values that stay through Netatmo's short outages, the history Netatmo keeps loaded into the long-term statistics, public weather areas, a take-over of the built-in integration's entities, and a dashboard card of its own. Everything it does is described in the [README](README.md).
