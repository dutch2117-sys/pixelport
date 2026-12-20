# Pixelport 0.2.2 — Airport Businesses & Flight Insights
Original browser-based idle airport tycoon. This GitHub repository contains the Pixelport 0.2.2 living-airport prototype. No build dependencies.

* `index.html`: full-page landscape UI
* `style.css`: responsive styling
* `data.js`: 156 rounded geographic airport records, twelve real aircraft models, upgrade definitions and simulated events
* `engine.js`: deterministic timestamp-based flight and construction simulation
* `traffic.js`: autonomous visitor arrivals, turnaround, departure fees, offline catch-up and traffic statistics
* `app.js`: UI, Open-Meteo weather, local timezone lighting and local saves
* `airport-art.js`: overhead illustrated airport, building upgrades, taxiing aircraft, seasonal scenery and night lighting
* `art-assets.js` and `assets/overhead-*.webp`: original landscape, facility and aircraft atlas art with crop metadata
* `node test-engine.cjs`: simulation regression test

Game balances are illustrative, not actual airline economics or certified performance specs. The prototype uses a single rotating board with mission labels by aircraft category rather than dedicated specialized boards. World exploration is regional progress, visit history and achievements rather than a full illustrated world map. No active military combat. Research and spaceflight are future expansions. Data persistence is browser-local; export/import in Settings enables manual backup. Live weather is retrieved for the player's chosen airport, not their device's location; the interface falls back to time-based clear conditions if unavailable. Weather remains cosmetic. Weather data powered by Open-Meteo (https://open-meteo.com/). Airport coordinates are approximated for gameplay.

Starter offer: one 200 AC purchase; then duplicate prices increase by 8% per copy to 2.5x base. Flight Board refreshes every 30 minutes. Flight durations are compressed and calculated from approximate distance and a game speed. Departure wait starts at 15 minutes. Manual dispatch adds 5%, special heritage edition adds 8%; the collection tracks both.

## 0.1.1 playtest changes

The Flights navigation button now shows the number of ready aircraft, replacing the floating Flight Board panel. The airport has a new original isometric view. Early aircraft and facility prices and construction timers are lower; base flight payouts start at 100 AC rather than 60, and minimum trip duration is 2 minutes. Existing saves, active flights and construction jobs keep their existing balances, payouts and completion times. The long-term six-month spaceport progression target is not yet validated, because commercial jet and spaceport content is not yet implemented.

## 0.2.0 — Autonomous visitors

Independent visiting aircraft arrive, taxi, park and depart, depositing airport-service Aero Credits automatically. Tap the Visitors badge at the top of the airport to view active visitors, their departure countdowns, completed visits, estimated hourly visitor income, and lifetime visitor revenue. The HUD hourly figure includes both owned flights and visitors. Visitor aircraft do not enter the player's fleet, create passport stamps, change the ready-to-fly count or prevent owned departures.

Visitor stands start at one and increase with runway and apron development (up to eight in this release). Runway, terminal and tower improvements shorten average arrival intervals; terminal improvements also increase fees. Ground operations improve visitor turnaround. Museums, military facilities and cargo facilities permit compatible visiting aircraft. Initial arrival occurs 20 seconds after a new airport starts or a legacy save first loads 0.2.0; subsequent arrival windows are randomized around an initial seven-minute mean, falling with upgrades. Initial visitors generally pay about 50 AC per completed visit; all numbers are provisional game balancing. The first release uses existing aircraft models with distinct guest liveries, including occasional eligible heritage and noncombat military visitors. Larger commercial aircraft are future content.

Visitors earn normally while offline. Existing 0.1 saves retain the same save key and original balances, flight schedules, construction jobs and airport progress. New visitor income begins when 0.2.0 is first opened, not retroactively for earlier game time. Facility-based passive income and additional economy statistics are now implemented in 0.2.2.

## 0.2.0 Overhead — Graphics correction

The user clarified that concept A, the elevated overhead pixel-art view, is preferred over the side-on panorama. This visual patch restores the full runway and apron in one view with marked parking stands and connected taxiways, original top-down aircraft sprites, roof-and-front building artwork, grassy scenery and visible construction plots. Aircraft turn as they taxi, and the same top-down sprites are used in the market and fleet. Tap a building or plot to open its upgrade. Existing saves, flight and visitor timers, construction, prices, fees and progression remain unchanged. Weather and day/night are cosmetic. The dedicated portrait layout remains planned.

## 0.2.1 + 0.2.2 — Airport Businesses & Flight Insights

Five businesses generate continuous AC once completed: passenger parking (65 AC/hr at level 1, costs 500 AC), fuel station (110/hr, 850), café (160/hr, 1,500, requires terminal 2), rental hangars (220/hr, 2,500, requires hangar 2) and aviation museum admissions (80/hr, existing 2,000 cost). Upgrades scale rates by 1.75 (museum 1.7) per level. Fixed locations appear as buildable plots; existing museum behavior is preserved. Passive payouts accrue at each current level, one AC at a time with a saved fractional remainder, including offline and through construction boundaries. Existing airports start new facility revenue when they first open the release; no retroactive windfall. Prices and rates are provisional.

Tap the HUD's AC/hr rate, Settings → Income report, or Build → Income report for owned/visitor/business income estimates, lifetime totals, facility-level income, and seven days of daily UTC revenue. Upgrade payback estimates use current projected hourly earnings (not guaranteed), excluding construction time. Flight Board estimates use manual round-trip AC/min and highlights for best reachable rate, highest reachable payout, unvisited destinations and events. Board sorting never promotes unreachable routes above reachable routes. Passport sorting uses real saved destination earnings and counts, average payout, measured AC/min, first/last visits, distances, names and countries; region filter and search are included. Previously untracked flight-time/last-visit/aircraft-type metrics begin with this release, while existing passport records remain intact. The usual save key and version are preserved. No changes to the 12 aircraft, existing flight payouts, visitor fee rules, or visual-only weather.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` from the repository root and visit http://localhost:8000. Rotate your iPhone to landscape for the intended layout. To host on GitHub Pages, choose the main branch and /(root) in Settings → Pages. Save data is local to the browser and origin; export it from Settings before moving between hosts.

## Full-screen play

Use Settings → Full Screen on browsers that support it. On iPhone, open the game in Safari, tap Share → Add to Home Screen, enable Open as Web App, and open the new icon in landscape. Export your save before switching to installed mode in case the web app has separate storage.
