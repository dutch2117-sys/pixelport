# Pixelport 0.6.4 — International Service
Original browser-based idle airport tycoon. This GitHub repository contains the Pixelport 0.6.4 single-airport prototype. No build dependencies.

* `index.html`: full-page landscape UI
* `style.css`: responsive styling
* `data.js`: 466 original rounded geographic airport records plus base aircraft and upgrades, upgrade definitions and simulated events
* `destinations.js`: 534 additional real airport records; 1,000 total. Loaded only by Classic. Source: [OpenFlights airport database](https://github.com/jpatokal/openflights/blob/master/data/airports.dat) (OurAirports-derived records; database attribution and license at [OpenFlights data](https://openflights.org/data.php)). Rounded for gameplay, historical source, not current airport operational information.
* `aviation.js`: historical, military, cargo, specialty and commercial aircraft; 60 total standard models.
* `service.js`: permanent scheduled flights, fixed-term destination contracts, deterministic offers and settlement.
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

The user clarified that concept A, the elevated overhead pixel-art view, is preferred over the side-on panorama. This visual patch restores the full runway and apron in one view with marked parking stands and connected taxiways, original top-down aircraft sprites, roof-and-front building artwork, grassy scenery and visible construction plots. Aircraft turn as they taxi, and the same top-down sprites are used in the market and fleet. Tap a building or plot to open its upgrade. Existing saves, flight and visitor timers, construction, prices, fees and progression remain unchanged. Weather and day/night are cosmetic. The dedicated portrait layout was subsequently implemented in 0.3.0.

## 0.2.1 + 0.2.2 — Airport Businesses & Flight Insights

Five businesses generate continuous AC once completed: passenger parking (65 AC/hr at level 1, costs 500 AC), fuel station (110/hr, 850), café (160/hr, 1,500, requires terminal 2), rental hangars (220/hr, 2,500, requires hangar 2) and aviation museum admissions (80/hr, existing 2,000 cost). Upgrades scale rates by 1.75 (museum 1.7) per level. Fixed locations appear as buildable plots; existing museum behavior is preserved. Passive payouts accrue at each current level, one AC at a time with a saved fractional remainder, including offline and through construction boundaries. Existing airports start new facility revenue when they first open the release; no retroactive windfall. Prices and rates are provisional.

Tap the HUD's AC/hr rate, Settings → Income report, or Build → Income report for owned/visitor/business income estimates, lifetime totals, facility-level income, and seven days of daily UTC revenue. Upgrade payback estimates use current projected hourly earnings (not guaranteed), excluding construction time. Flight Board estimates use manual round-trip AC/min and highlights for best reachable rate, highest reachable payout, unvisited destinations and events. Board sorting never promotes unreachable routes above reachable routes. Passport sorting uses real saved destination earnings and counts, average payout, measured AC/min, first/last visits, distances, names and countries; region filter and search are included. Previously untracked flight-time/last-visit/aircraft-type metrics begin with this release, while existing passport records remain intact. The usual save key and version are preserved. No changes to the 12 aircraft, existing flight payouts, visitor fee rules, or visual-only weather.

## 0.2.3 + 0.3.0 — Regional Expansion

The combined release adds twelve real regional aircraft (six turboprops, six jets), stylized original overhead atlas, rotating regional limited livery alongside the original offer, and five regional achievements. The King Air 350 starts at 350,000 AC on runway level 4. Later jet models have increasingly substantial prices through the A220-100 at 80M base AC. All prices, range and speed are illustrative balancing values, not real specs. Runway max 8, apron max 10, up to 12 visiting stands and 10 displayed owned stands. Owned inventory remains uncapped. New regional terminal & concourse (160k base; runway 5/terminal 3; four levels) expands the board and unlocks aircraft; jet maintenance center (780k base; runway 6/regional terminal 2/hangar 3; five levels) adds passive income and supports jet upgrades. Original aircraft prices/payouts are unchanged; visiting traffic grows with compatible types and upgrades. The old save key, schema version, history, balances and existing timers remain compatible.

Rotate the phone to portrait for a dedicated airport dashboard and lower management panels; landscape keeps the full-width airport and side panels. The manifest accepts any orientation; the OS/browser controls actual rotation. The Fleet and Collection filters and regional build filter make the bigger catalog accessible; the art uses smoothed turns, new gates and larger regional aircraft. Engine regression, simulated UI and canvas tests passed. Actual physical iPhone and full mobile browser viewport testing remain pending (local Chromium was unavailable).

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` from the repository root and visit http://localhost:8000. Rotate your phone to choose landscape or the dedicated portrait layout. To host on GitHub Pages, choose the main branch and /(root) in Settings → Pages. Save data is local to the browser and origin; export it from Settings before moving between hosts.

## Full-screen play

Use Settings → Full Screen on browsers that support it. On iPhone, open the game in Safari, tap Share → Add to Home Screen, enable Open as Web App, and open the new icon in landscape. Export your save before switching to installed mode in case the web app has separate storage.

## 0.3.1 — Ready-first Flights
Opening Flights automatically selects a ready aircraft if one is available. The aircraft picker groups ready aircraft above in-flight aircraft, preserving their fleet order within each group. Selecting an aircraft explicitly (including from My Fleet) continues to show its own flight details. No economy, flight timing or save changes.

## 0.3.2 + 0.4.0 — World Exploration & Fleet Groups

- **Fleet → Groups:** Create, rename or delete named groups free of charge. Assign aircraft individually, or move all aircraft matching an aircraft type and membership filter. Aircraft keep their timers and already-booked revenue when reassigned or ungrouped.
- **Flights → Departure center:** Scope to all aircraft, ungrouped aircraft or a chosen group. Preview estimated total income, departure count, last-return estimate and new destination count; dispatch all ready aircraft in scope with the existing +5% bonus. Group route preferences can be overridden for a batch. The first 30 planned flights are shown in the preview; all valid ready aircraft in scope are dispatched.
- **Group strategy:** Rate, payout, exploration, events, short/long flights, wait-adjusted hourly rate, and random. Strategy preferences govern group automation after the Operations center is constructed. Exploration prioritizes destinations that are new and not already reserved by a flight. Ungrouped aircraft retain the airport-wide automatic preference. Before unlocking Operations, auto dispatch remains random.
- **Passport:** 466 real airport records (original 156 preserved, plus 310 additions); 104 countries/territories; local interactive map with region, country, visited, reachable and active-flight filters, airport detail picker and country completion. Eight additional achievement targets, route status and region filters, four simulated event types, range hints.
- Existing browser save key and schema version remain unchanged. Newly added group fields are hydrated on load; original aircraft start ungrouped, and completed badges/visits, existing flight payouts, job timers, balances, owned models and upgrades are retained. Future board selections reflect the expanded catalog, and country/region totals can increase. No aircraft price, flight duration formula, construction formula, or manual bonus change.
- **Data attribution:** the additional airport records and country names are selected from the public-domain [OurAirports open-data downloads](https://ourairports.com/data/) ([source CSV repository](https://github.com/davidmegginson/ourairports-data)). Coordinates are rounded for gameplay; new multi-zone-country time zones are approximated using the nearest IANA zone exemplar. The schematic world-land outline uses public-domain [Natural Earth 1:110m land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson). These are not navigational data. The map shows destination points, not actual aircraft positions.
- Validation: `node test-engine.cjs` checks migration, range across all 466 airports, group preferences and scope, group CRUD and reassignment without altering active flight data, batch preview/dispatch, deterministic offline catch-up and country progress. The local UI harness additionally exercised both group-creation and dispatch flows and map filters; physical iPhone layout testing is pending.


## 0.4.1 — Airport Operations

Turn automatic departures on/off in Flights or Settings, and opt out selected groups in Fleet > Groups. Manual and bulk dispatch still earn +5%; turned-off aircraft remain parked until dispatched. Visitors and visitor services stay autonomous.

Five owned stands initially, plus three per additional apron level and four per regional terminal level (maximum 48). Ownership remains unlimited. Returning aircraft that cannot park circle in a FIFO queue; they receive approximately 10% of the booked automatic cycle income per hour, online and offline, while their original payout and Passport stamp wait for actual landing. New purchases await delivery at a full airport without holding income. Each departure or completed capacity expansion releases the next aircraft if a stand is available. Previously parked aircraft in existing saves are grandfathered; existing balances, flights, construction, and offline catch-up are retained.

Tap the parked aircraft badge or Flights > Landing queue to see queue order, expected payout and holding rate. The scene shows representative parked/circling aircraft rather than every stand. Income report tracks holding separately. Capacity and rate are initial balance choices subject to playtesting. Run `node test-engine.cjs`, `node qa-ui.cjs`, and `node qa-overhead.cjs` for simulation and local harness tests.

## 0.4.2 — Airport Evolution

[Compare the local, regional and hub views](evolution.webp). The three screenshots use simulated test saves. Use Zoom or pinch to inspect your airport, drag the enlarged view and tap Fit to return. Tap a plot to open its Build card and select Preview upgrade to compare the current and next level.

The first expansion opens at runway 4, apron 4 or regional terminal 1. The second opens at runway 7, apron 8 or regional terminal 3. The new grounds, additional runway, service traffic and facility artwork reflect existing levels and do not modify the economy or save format. Up to 34 parked owned aircraft are pictured. The parked counter reports actual occupancy. The second runway is a visual upgrade and does not change dispatch limits.

## 0.5.0 — Aviation Collection

[View the 16 new aircraft](fleet50.png). Fleet → Market → Show new models lists all 16 with their unlock requirements. The catalog now has 40 models. The third rotating heritage offer changes every 72 hours. The Collection screen tracks four new families and supports model, origin and assignment search. Built museums link to historical aircraft.

Matching destinations earn a 25% assignment premium already included in the quote. Select Reachable assignments on the Flight Board or use Assignments first for a group. That strategy falls back to the best AC/min when no assignment is reachable. Automatic group strategy requires Operations level 1. The normal manual and heritage bonuses still apply. Completion credit arrives on landing. Military assignments are noncombat. All speeds, prices, ranges and unlocks are game values. Existing saves remain local under the same key.

The new aviation.js script follows data.js and precedes engine.js. It defines the aircraft data, mission rules and original canvas artwork. Run node test-engine.cjs, node qa-ui.cjs and node qa-overhead.cjs to test the release. The graphics harness regenerates fleet50.png.


## 0.5.1–0.5.6 — Airport Economy

Settings → Airport saves supports three independent local airports. Slot 1 uses the original storage key. On first migration the previous save is backed up in the browser before writing the upgraded state. Export the original and each slot separately for portable copies. Open an inactive airport to settle offline revenue, arrivals and jobs. Use one tab at a time. No cloud sync.

Income Report → Playtest statistics shows actual revenue shares since migration or creation, foreground time, spending, passenger movements and milestones. The HUD estimates recurring earnings using current conditions. Estimates and realized earnings can diverge. Sales are part of business revenue. No commissions are taken from flight pay.

The Airport Authority, gift shop, lounge and freight warehouse are upgrades inside airport facilities. Runway development and service contracts raise visitor rates. The new shops, parking, fuel and café earn from completed movements. Passenger figures are simulated. Upper-level pricing has been revised. The 65/25/10 benchmark assumes a fully built Pella airport, one of each standard aircraft and the efficiency strategy. There are no forced income shares.

Run node balance.cjs for the level comparison or node balance.cjs --long for fixed-fleet 7/30/90/180-day simulations. These test income mix and do not model purchase pacing. The simulation, UI and canvas tests are node test-engine.cjs, node qa-ui.cjs and node qa-overhead.cjs.

## 0.6.0 — Flight Board

Flights opens full screen in either orientation. Ready lists the longest-idle aircraft first. Pick a sort, expand a route to change the destination, then tap Fly for the 5% individual bonus. Dispatch All sends the displayed choices at standard pay and skips rows with no matches. Group dispatch in Operations also uses standard pay. Airborne lists returns in order. Holding retains the existing queue. Contracts is a preview for 0.6.4.

The sort preference is stored locally. Existing save slots and in-flight payouts remain intact. Older idle times are estimated from the scheduled departure and current turnaround until the next landing.

## 0.6.1 — Airport Transformation

Existing airport upgrades reveal concourses, gate bridges, vehicle traffic, night lights and freight yards. On expanded airports large aircraft favor remote stands. At the parallel-runway stage those stands use the longer runway. Large visiting aircraft can also use unused remote stands. Stand assignments are purely visual. Settings → Airport animation reduces incidental motion on this device.

Run `node qa-overhead.cjs` with @napi-rs/canvas to render the airport scenes and check stand and runway routing. Run `node qa-ui.cjs` and `node test-engine.cjs` for interface and simulation regressions.

## 0.6.2–0.6.3 — Commercial Aviation

Original single-airport development resumed after the player preferred 0.6.1 to Airport Empire. Current version is 0.6.3 Commercial Aviation.

- Progression: reputation derives from verifiable lifetime completed flights (1 each) and distinct visited airports (5 each), including legacy flight and visit totals; no fabricated historic individual flight data. Commercial certification requires runway 8, 200 reputation, either commercial passenger concourse or commercial freight center level 1, 25M AC and a two-hour project. Both facility paths open independently at runway 7 with relevant existing facilities. Construction office levels 1–2 unlock the fourth and fifth construction slots. Additional commercial land opens automatically; each concourse or freight center level adds four owned stands.
- Commercial passenger concourse and freight center each cost 8M AC initially (3x per level), start with a one-hour build and have three levels. Each additional level adds 16% of original visitor fees and 20% of original business base income; no changes to rates before a commercial facility opens.
- Ten new standard real-world aircraft: A220-300, A319-100, 737-700, 737-800, 737-800BCF, A320-200, A320neo, 737-900ER, 737 MAX 8, 757-200PF. 95–235M AC provisional base prices; reputation 200/350, certification, jet maintenance 2 and relevant concourse/freight level 1/2 unlock them. Original 40 planes, prices and flight formula unchanged. Original individual purchases remain instant. New planes have 15 minutes to six hours of timed delivery, then enter existing FIFO delivery queue if stands are full, with no income before delivery. Fleet shows orders; parking is allocated at delivery, avoiding empty reserved stands blocking existing operations. New cargo planes earn +25% on priority cargo missions. Longer commercial flight duration follows the approved distance bands with speed adjustment and up to 35% distance efficiency bonus, with existing event/manual multipliers. The ten commercial planforms are original drawn sprites with different colors, length/span.
- Individual career counters track flights, earned flight AC and unique airports from first tracked completion; purchases after this update record actual cost and time. Prior career histories are intentionally not inferred. Save key, three slots, original in-flight payouts, jobs and existing facility rates preserved. No changes to /v2/ catalog or save.
- 700 real airport records (234 added from OpenFlights airport data sourced from OurAirports; historical source, rounded for gameplay, not current operational verification). Dedicated destinations.js loaded only by Classic. Existing IDs and badges retained. Country totals remain 104. Current opportunities rotate among the expanded catalog.
- Seven-day deterministic Pella benchmark of one of each standard model, maximum unlocked facilities, efficiency strategy: regional 40-model scenario 64.9/25.1/10.0, commercial 50-model scenario 65.6/25.3/9.1 (owned/visitors/businesses). Rates remain fixed by upgrades; income shares are not enforced. Benchmark can be reproduced via node balance.cjs --commercial. Six-month spaceport pace remains unvalidated.
- Engine, simulated mobile UI, original overhead graphics and V2 regression tests passed. Physical iPhone playtest pending. 0.6.4 International Service is next: remaining ten models, 1,000 airports, route office, schedules and destination contracts.


## 0.6.4 — International Service

- Classic now has 60 standard real aircraft and 1,000 airport records (300 additional OurAirports-derived OpenFlights records; rounded gameplay locations, historical sources, not operational verification). Existing airport IDs, earned achievements and saves remain. International certification expands the rotating board with more 3,700–6,500 mile opportunities. The additional catalog is only loaded by Classic.
- International certification requires commercial certification, runway 8, reputation 500 and either passenger concourse or freight center level 2. Costs 180M AC and eight hours. The international terminal and freight district appear beyond the parallel runway. Specialist military aircraft use noncombat logistics, with military and freight prerequisites.
- Ten new aircraft: A321neo, A321LR, A321XLR, Boeing 757-200, 767-300F, A300-600F, A400M, C-17, C-390, An-124. Provisional prices 285M–680M AC, deliveries 6–12 hours, normal delivery queue and offline progression. International models require reputation 500/650 and relevant facility levels. No changes to earlier aircraft purchase costs, flight formula or active bookings.
- Route Office (Operations 1 + Regional concourse 1) costs 1.2M AC / 10 minutes initially. Five levels (2/5/10/15/20 schedules and 1/2/4/6/8 contract slots); first five visits qualify a scheduled destination. Access Flights > Contracts, then Contracts or Schedules. Assign a parked aircraft. Permanent scheduled service repeats a known route at normal pay and normal turnaround, no random event/manual bonus. Stop any time; booked trip finishes normally. Both explicit services bypass general/group auto-dispatch options. Assigned planes remain physically parked but are excluded from Ready/batch/manual dispatch.
- Passenger/cargo contract offers refresh every 12 hours; familiar airports after five visits, occasional unsolicited invitations, durations 12h/1d/3d/5d/7d and premiums 10/15/25/35/40%. Longer terms unlock through familiarity. Quotes freeze base pay and flight duration at acceptance. 80% of each trip premium is paid with booked earnings, 20% deferred until successful term completion. No +5% manual bonus. Trips launched before expiry may finish afterward; if holding, settle only when landing. Contract completion also earns 10 reputation and a destination relationship; renewal offers valid for a day, sometimes five percentage points better (45% cap). Cancellation fee is 10% of remaining projected base earnings, capped at one day's projected base earnings; forfeit deferred bonus, preserve booked current-trip payout, refuse cancellation if cash insufficient. One aircraft per contract, limited slots, no operating expenses otherwise. All service actions are persisted and run offline. Actual paid completion bonuses count in owned-flight income.
- Group strategy enhancement: secondary objective as tie-break, preferred region and duration, fallbacks to available routes. These affect group manual batches and automated flights once Operations 1 is built. Contracts/schedules override group preferences until released.
- International services office has two optional levels after certification, 100M AC then 350M AC; each adds 23% visitor fees and 54% base business revenue relative to commercial rates. This keeps previous-stage rates unchanged and preserves alternate income strategies. Seven-day matched maximum-facility Pella benchmark: 40-plane regional 64.9/25.1/10.0, 50-plane commercial 65.4/25.4/9.1, 60-plane international 65.7/24.8/9.5 (owned/visitors/business; one of every standard model with efficiency strategy; normal offline). Actual shares depend on investments and fleet. Rates, prices, terms and pacing are provisional; six-month goal not yet validated.
- Full regression engine, UI, renderer, 1,000 unique codes/timezones, 20 commercial/international sprites, and V2 separate tests pass. New tests cover route prerequisites and slots, exclusive assignments, auto-off, contract offline equivalence, renewal, cancellation cash protection, exactly-once settlement after expiry/holding, international certification and group preferences. Physical iPhone playtesting remains pending.
- Next: 0.6.5 Airline partnerships (independent visiting-airline proposals, dedicated visitor capacity, renewals), then 0.6.6 Commercial district. No changes authorized beyond 0.6.4.

