# Break Home

A family home screen for Samsung TVs, in English and Arabic: clock, prayer times and Athan, weather, news, Quran radio, your own app tiles and quick source switching.

## Install

| Your TV | File |
|---|---|
| 2019 or newer (Tizen 5 and up) | [BreakHome-Tizen5-and-newer.wgt](https://github.com/mohamed-break/BreakHome/raw/main/dist/BreakHome-Tizen5-and-newer.wgt) |
| 2017 or 2018 (Tizen 3 or 4) | [BreakHome-Tizen3-and-4.wgt](https://github.com/mohamed-break/BreakHome/raw/main/dist/BreakHome-Tizen3-and-4.wgt) (new, still being tested) |

Turn on Developer Mode on the TV, then install the file with Apps2Samsung or Tizen Studio. Installing over an older version keeps your settings.

## Updates

From version 2.8.0 on, Break Home updates itself from this repository: nightly, hourly or never, or within minutes of a release when pushed updates are allowed, as chosen in **Settings > Updates**, which also has **Check now**. Each download is checked before use, and if a new version does not start properly the TV returns to the previous one. Changes to the app icon, TV permissions or the background service still need the file above to be installed again; the app says so when that happens.

## For development

- `app/` is the source; `app/js/boot.js` is the starter and updater.
- Raise the version in `app/config.xml`, describe it in `app/js/changes.js` (English and Arabic), then run `python3 build/build.py`. It writes `dist/` (packages) and `release/` (what TVs download).
- **Pushing to `main` publishes the release to every TV that has updates turned on.**

Photo, font and other credits: [app/CREDITS.txt](app/CREDITS.txt)
