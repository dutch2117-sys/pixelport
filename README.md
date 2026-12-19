# Pixelport 0.1.1
Original browser-based idle airport tycoon. This GitHub repository contains the Pixelport 0.1 prototype with the 0.1.1 playtest patch. No build dependencies.

* `index.html`: full-page landscape UI
* `style.css`: responsive styling
* `data.js`: 156 rounded geographic airport records, twelve real aircraft models, upgrade definitions and simulated events
* `engine.js`: deterministic timestamp-based flight and construction simulation
* `app.js`: UI, Open-Meteo weather, local timezone lighting and local saves
* `airport-art.js`: original procedural isometric artwork, building upgrades, taxiing aircraft, seasonal scenery and night lighting
* `node test-engine.cjs`: simulation regression test

Game balances are illustrative, not actual airline economics or certified performance specs. The prototype uses a single rotating board with mission labels by aircraft category rather than dedicated specialized boards. World exploration is regional progress, visit history and achievements rather than a full illustrated world map. No active military combat. Research and spaceflight are future expansions. Data persistence is browser-local; export/import in Settings enables manual backup. Live weather is retrieved for the player's chosen airport, not their device's location; the interface falls back to time-based clear conditions if unavailable. Weather remains cosmetic. Weather data powered by Open-Meteo (https://open-meteo.com/). Airport coordinates are approximated for gameplay.

Starter offer: one 200 AC purchase; then duplicate prices increase by 8% per copy to 2.5x base. Flight Board refreshes every 30 minutes. Flight durations are compressed and calculated from approximate distance and a game speed. Departure wait starts at 15 minutes. Manual dispatch adds 5%, special heritage edition adds 8%; the collection tracks both.

## 0.1.1 playtest changes

The Flights navigation button now shows the number of ready aircraft, replacing the floating Flight Board panel. The airport has a new original isometric view. Early aircraft and facility prices and construction timers are lower; base flight payouts start at 100 AC rather than 60, and minimum trip duration is 2 minutes. Existing saves, active flights and construction jobs keep their existing balances, payouts and completion times. The long-term six-month spaceport progression target is not yet validated, because commercial jet and spaceport content is not yet implemented.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` from the repository root and visit http://localhost:8000. Rotate your iPhone to landscape for the intended layout. To host on GitHub Pages, choose the main branch and /(root) in Settings → Pages. Save data is local to the browser and origin; export it from Settings before moving between hosts.

## Full-screen play

Use Settings → Full Screen on browsers that support it. On iPhone, open the game in Safari, tap Share → Add to Home Screen, enable Open as Web App, and open the new icon in landscape. Export your save before switching to installed mode in case the web app has separate storage.
