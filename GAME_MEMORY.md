# Pixelport — Living Game Memory

**Last updated:** 2026-12-30  
**Current release:** 0.7.3 Living Aviation World
**Primary repository:** [dutch2117-sys/pixelport](https://github.com/dutch2117-sys/pixelport)  
**Playable build:** [GitHub Pages](https://dutch2117-sys.github.io/pixelport/)

This is Pixelport's durable design record. Consult this document and the current repository before planning or changing the game. It records user-approved decisions, the current prototype, and unimplemented feedback separately. Update it when a decision is made or an authorized change ships. Do not treat an idea, balancing example, or playtest note as permission to implement it.

## 0.7.3 implemented — Living Aviation World

- User authorized 0.7.3 and specifically requested seasonal airport visuals (winter in Iowa) and a single aircraft occupying each runway at a time visually, with trip countdowns starting immediately on dispatch. Preserve the single-airport Classic game and do not start 0.8.
- New hamburger navigation page **Aviation events**: three-day deterministic regional demand windows; home region +12%, a rotating other region +25%. Strongest of the existing destination event or regional demand applies (not additive); actual booked payout remains locked on dispatch. Fixed contracts and schedules unchanged. Flight Board marks regional opportunities and links to world events from filters.
- Optional hosted events: community fly-in (12 completed visitor services, 4,000 AC), regional travel festival (16 owned passenger flights, 18,000 AC), heritage airshow (10 historical or military owned flights, 30,000 AC), cargo trade expo (12 owned cargo flights, 42,000 AC), international aviation summit (24 owned commercial flights, 1,000,000 AC). Appropriate facilities/active aircraft required; one event per 72-hour world cycle and at most one running, 72 hours from activation, no fees/failure penalties. Count completed movements while offline, save progress, claim once; unclaimed completed rewards never expire. Rewards are separate one-time bonuses, not operating income. Event names/banners appear near relevant facility. These numerical values are initial balancing decisions, not user-confirmed final targets.
- Seasonal scenery follows the home airport's local calendar and hemisphere, with frosted snowy terrain in colder winter locations such as Pella, muted winter terrain in milder climates, spring greens, summer greens, autumn warm colors, distinct active weather effects; tropical/desert climates remain mostly summer-toned. Actual weather and season affect visuals only. Cached recoloring preserves pixel-art textures and clear pavement.
- Render-only runway animation FIFO sequences owned flights, visiting aircraft, airline partners, arrivals and departures. One motion per runway at a time; larger campus can operate both separately. Aircraft wait at available stands visually; flight timers, ground capacity, payout and holding rules remain unchanged. Large queues compress animations, and stale/offscreen animations are not replayed after long gaps or prolonged overload. No offline animation state is stored.
- Existing save slots migrate without resets. No changes to aircraft/building costs or ordinary flight timers; regional bonus may affect actual route choice and earnings. Tests: Classic simulation and offline parity, UI, seasonal and batch-rendering tests, independent Version 2 suite. Physical iPhone appearance and long-term reward balancing still require playtesting. 0.8 is not included.

## 0.7.2 implemented — Full-screen Interface (visual update only)

- User reported the Visiting Aircraft / Airline partners proposals layout collapsed airline names to single letters in portrait. User approved portrait and landscape mockups: persistent slim top information bar and hamburger menu at top left, no bottom navigation or airport dashboard overlays, management pages occupy all space below the header. User explicitly does NOT want 0.8 gameplay development yet.
- Airport is a full-viewport canvas below the HUD. Proportional cover camera defaults to filling the available viewport, with pinch/scroll zoom, drag to pan, and Fit/Explore controls in the drawer. Cover can crop the outskirts in portrait or on advanced campuses; Fit intentionally shows the complete campus at its original aspect ratio. Building/aircraft artwork and positions are unchanged.
- Drawer links directly to Airport, Flights (ready badge), Fleet, Build, Airline partners, Visiting aircraft, Flight passport, Collection, Income report, Settings. Gate/visitor and camera controls moved into drawer. Close buttons, backdrop and Escape return to the appropriate view; tapping the current hourly income still opens the income report.
- Partnerships now have their own full-screen page and Passenger/Cargo tabs, compact gate capacity status, upgrade link, active agreements and proposals. Responsive grid prevents long rates from crowding names. Existing signing, renewal, end-agreement and fee/lease timing remain unchanged. Income report links directly to partnerships.
- All management pages use the full available viewport in both orientations; existing Flight Board and Construction controls are retained. No economy, save format, progression, aircraft or Version 2 changes. Version 0.8 remains reserved for later gameplay development.
- Automated UI and canvas regression suites pass, including direct navigation, both partnership types, gate links and proportional camera tests across five viewport sizes. Real iPhone testing remains necessary.

## 0.7.1 implemented — Compact Fleet & Construction Guide

- User playtest: the airport visuals and progression are good; keep them. Fleet/Market are too busy, particularly the large category and collection-progress tiles. Construction needs clearer direction and effects.
- Market uses one compact category selector with discovered/total model counts, aircraft search, twenty models per page, and a Collection shortcut. Owned fleet uses compact rows, filters, pagination, delivery count, and existing career and aircraft actions. No aircraft availability, price, or earnings changes.
- Build opens with a next-upgrade guide. Select Airport expansion, Aircraft unlocks, Visiting aircraft income, or Business income. It recommends an actionable prerequisite, shows cost and build time, explains blockers, and previews subsequent steps. Expansion follows actual requirements through global and aerospace research milestones, selecting the less expensive remaining eligible commercial branch when appropriate; other branch choices remain valid. Aircraft uses lowest remaining construction cost for eligible unlock paths, subject to reputation. Visitor and business guides rank estimated independent visitor hourly or steady business base-income improvement per remaining construction cost; these are estimates, not guaranteed total-income forecasts.
- Individual build rows label their purpose. Expanded details show next-level aircraft unlocks and exact effective capacity/slot changes and estimated passive income improvement where relevant. Completed filter, sorting, construction queue and milestone roadmap remain intact.
- No automatic purchases, no new economy changes, no save format changes, no changes to airport artwork or Version 2.

## 0.7.0 implemented — Global hub and research

- Classic single-airport progression continues; Version 2 remains isolated and paused. Existing saves retain all aircraft, facilities, earnings, construction, careers, contracts and three save slots. Missing global buildings initialize at level zero; research's formerly reserved plot is now buildable.
- Global certification: international certification, International Services 2, Runway 8, Jet Maintenance 4, passenger concourse OR commercial freight 3, 2,500 reputation. Fixed 6B AC and two-day inspection (no calendar lock).
- Five additional facility definitions and the former research plot: global certification; three-level widebody passenger terminal and intercontinental freight terminal (1.6B AC initial price and 12-hour construction each, four owned stands per level; respective mature commercial branch required); three-level global airport services (2B initial); three-level aerospace research center (4.5B initial, one day); two-level aerospace test facilities (10B initial, two days). Test facility level 1 requires 10 recorded research flights, level 2 requires 30 and research center 3. Existing construction slots and exact offline boundaries apply. Prices/times grow by existing fixed formulas.
- Thirteen new real aircraft, 73 total: Boeing 767-300ER, Airbus A330-300, McDonnell Douglas MD-11F, Airbus A330-900, Boeing 777-300ER, Boeing 787-9, Boeing 777F, Boeing 747-400, Airbus A350-900, Airbus A350-1000, Airbus A380-800, Lockheed ER-2 and Martin WB-57. Boeing 747-8F is already in the earlier aviation collection. New airframes unlock by facility level (and 2,500/3,250/4,000 reputation), 18–48 hour deliveries, 30-minute through multi-day game-balanced mission durations, distinctive original overhead sprites and historical career recording. Aircraft stats and curated destination compatibility are game abstractions rather than actual operational data.
- Global flight board adds major-airport opportunities in long-haul distance bands. New widebodies use a curated list of major hubs and must remain within aircraft range, including fixed schedules, contracts and automatic dispatch. Research aircraft accept optional scientific assignments and time-limited research contracts through the existing Route Office. Research center generates passive grant income. Research flights counted from real in-game careers including retired and sold records, no fabricated history. No combat or launch mechanics.
- Fifth rotating special edition slot cycles the 13 global models without changing the previous four rotation pools. Collection catalog now tracks 73 models and a new 73-model reward.
- Global category in Construction Board, global/research filter in Fleet and Collection, HUD stage, portrait dashboard and Build > Milestones show the next path. Road to a spaceport is an informational preparation checklist: global certification, passenger OR freight level 3, research center 3, test facilities 2, 30 science flights. Actual spacecraft, launches and spaceport rules remain for 0.8.
- Global district extends the native canvas southward; 24 additional visible gate positions at maximum widebody/freight levels, distinct passenger/cargo stands, research campus, test labs and services. Larger aircraft taxi to the long runway through the new district, preserving the proportional camera and Fit/Explore behavior.
- Seven-day stabilized, fixed-seed Pella simulations (one of each unlocked aircraft, eight agreements, efficiency auto strategy), after three delivery-settling days: mature international 60 aircraft, 97.8M AC/hr and shares 63.4/26.4/10.2; global 73 aircraft, 268.4M AC/hr and rounded shares 66.8/24.4/8.9 (owned/visitors including partnerships/businesses), including approximately 4.58M/hr research grants at maximum. No fixed revenue-share enforcement, no changes to rates before global facilities are built. Long-term six-month progression is not yet validated; actual player pacing varies by strategy and fleet size.
- Engine, renderer and UI regression tests pass, including legacy save migration, global certification and delivery boundaries, long-haul eligibility, research contract acceptance, offline parity, 120-aircraft board, camera and rotated views, distinct unclipped sprites, and new market/construction flows. Physical iPhone playtesting remains outstanding.
- Next: 0.7.1 playtest-driven balancing and polish if needed, then 0.8 civilian spaceport development. Do not introduce calendar locks or reset progress.

## 0.6.8.1 implemented — Proportional airport camera

- User reported that expanded campuses appeared stretched, especially on landscape iPhone. Root cause: every growing campus was compressed into a fixed 1536×720 backing canvas, followed by a second non-uniform CSS fill on compact landscape screens. Aircraft-only aspect compensation did not address the rest of the airport.
- Classic now sizes the backing canvas to the actual safe-area-aware viewport (density capped at 2× and 2048×1600 for rendering cost). Buildings, aircraft, taxi paths, terrain, weather and hit testing share a single uniform world-to-screen scale. The original overhead artwork is retained; expanded grass/tree borders are tiled at native proportions rather than stretched.
- Local airports and portrait screens initially fit the entire campus. Expanded campuses on wide landscape screens initially use a width-filling, proportion-preserving view centered on the original terminal area; drag to explore the runway and newer districts. Fit switches to the complete campus without clipping; Explore, pinch or wheel zoom allow closer inspection. Explicit player zoom choices override adaptive framing until the airport is switched or the page is reloaded.
- Renderer regression tests cover local, regional, hub and commercial district at five viewport sizes, proportional camera dimensions, pinch/pan, rotation, fit, transformed taps, airport state unchanged and existing airport/weather/aircraft rendering. Canvas snapshots reviewed for wide landscape and portrait. Automated UI regression passed. Physical iPhone testing remains outstanding.
- Visual-only update; no changes to airport economy, save schema, construction, aircraft progression or Version 2.

## 0.6.7–0.6.8 implemented — Careers, museum and balance polish

- Classic remains the single-airport main game. Version 2 remains preserved separately at `/v2/`; nothing in its saves or simulation changed.
- Fleet > My fleet > individual aircraft opens Career: permanent PP registration, optional nickname, original acquisition details where available, completed flights, income, visited airports, flight time and miles tracked from this release as applicable. Historic unknown values are not backfilled. Fleet > Records preserves sold aircraft histories.
- Sell grounded, uncommitted aircraft individually or in a confirmed bulk selection; 75% of actual original purchase price including duplicate premium, excluding free starter value. Old saves lacking purchase details use a clearly labeled conservative estimate. At least one operational aircraft must remain. Selling does not inflate flight earnings.
- Retire parked uncommitted aircraft to Collection > Museum (three exhibition spaces per museum level, maximum 18); exhibits do not occupy active stands, historical/military/special editions and accomplished careers contribute more to admissions, duplicate exhibits have diminishing returns and historical sets provide a small bonus. The additional admissions increase is capped at 75% of existing museum income. Restoration costs 20% of current standard/special base model price, minimum 100 AC, preserving registration/history; aircraft join the normal ground queue if necessary.
- Passport > Goals offers permanent milestones for trips, new destinations, unique models, editions and distinct exhibits, with claim-once AC, reputation and selectable titles. Optional UTC weekly 40 flights (12,000 AC / 5 reputation) and monthly 200 flights (75,000 AC / 15 reputation) goals count completed online/offline flights from this release. Earned but unclaimed recurring rewards remain available after a period ends; no streaks or punishment. Revenue report separates sales, restoration charges and goal awards from operations.
- Standard 72-hour special rotation expanded to include commercial/international variants; existing +8% special flight bonus and owned aircraft are unchanged.
- Fleet list has registration/model/ready/trips/lifetime-income sorting, 20-row pages, sale selection and individual records. Airport displays static museum aircraft, independent of flight traffic. Construction Board from 0.6.6.1 stays intact.
- Economy checks using deterministic Pella simulations: full-upgrade 60-aircraft fleet with eight agreements, seven days, 62.3% owned / 27.0% visitors and partner income / 10.7% airport businesses. Three-day from-start simulations at half-hour spending intervals, claiming earned goal rewards, with fleet-first and business-first priorities both reached runway 5 and 18 active aircraft; day-one income shares respectively 70.6/26.2/3.2 and 57.3/35.5/7.2. This is not a six-month progression forecast. No global income/price multipliers changed; continue to calibrate with real playtesting.
- Automated engine, UI, renderer and Version 2 regressions passed, including legacy migration, 35-day recurring goals and offline equivalence, three slots, sale protections, museum history, 46-plane pagination and existing 120-plane Flight Board. Physical iPhone readability/performance and actual long-term pacing still require playtesting.
- Next substantive release: 0.7 Global hub and research (widebodies, long-haul routes, advanced facilities and spaceport preparation). Keep this single-airport core and preserve saves. Do not add new requirements without defining their progression balance.

## 0.6.6.1 implemented — Construction Board

- User requested a construction redesign consistent with the Flight Board and the ability to hide fully upgraded facilities, then requested cost, duration and level sorting. Classic Build now opens a full-screen, safe-area-aware compact board in landscape and portrait. Rows show facility, current/max level, next cost, next duration and Build/Upgrade. Live projects are pinned in completion order across categories (except the completed-only view) with progress/countdown.
- Default scope is Unfinished; fully upgraded facilities disappear after completion and can be reviewed with Completed or All including completed. Also Can build now and Locked filters. Preserve existing category filters and reserved research plot. Default Ready first, with cost, construction time and current level ascending/descending; sort preference persists locally. Only the requested facility's expandable details are rendered: prerequisites, exact cost/time, income/payback, owned stand effects, museum exhibit link and visual previews. Airport plot, apron, authority, partnership and route-office deep links reveal the targeted facility even when maxed. Certification milestones and Income Report are accessible from the header.
- UI-only redesign: no changes to costs, build times, construction slots, income or save schema. All engine, UI (including sort and hiding on completion), renderer and separate V2 regression tests pass. A physical iPhone layout check remains pending; local Chromium binary was unavailable for screenshot review. 
- Next substantive roadmap release remains 0.6.7 Careers & Museum.

## 0.6.5–0.6.6 implemented — Airline Partnerships & Commercial District (December 24, 2026)

- User authorized continuing the original game and building the next part, with questions only for substantive decisions. Root Classic progresses; separate /v2/ remains paused and retains its saves.
- 0.6.5: twelve fictional regional carriers (six passenger, six cargo) offer compatible real aircraft and real reachable origins every 12 hours. Open Visitors > Airline partners. Passenger airline gates require commercial passenger concourse 1; cargo airline gates require commercial freight center 1. Each of four levels adds one agreement slot and three contiguous gate units. Aircraft reserve 1–3 units based on size and make autonomous visits every 8–15 minutes, allowing turnaround before the next arrival. Dedicated gate reservations never block independent visitors or owned stands. Initial gate construction is 18M AC and one hour; levels scale by 3× price and 2.32× duration.
- Agreements last 2–5 days, with optional auto-renew off by default. Two completed successful terms qualify the next term for a permanent agreement. Manual renewals are available within 24 hours of expiry; stopping an agreement ends its lease and future arrivals, but an existing visitor finishes and pays normally before the gate is released. No cancellation fee. Prices and arrival intervals are locked for a term; renewal recalculates fees. Roughly 25% guaranteed hourly lease income and 75% completed movements at typical occupancy; overall partner fee is 36% of the independent fee for the same aircraft as a balancing choice. Partner revenue is a subset of visiting-aircraft revenue. The passive lease does not trigger per-tick notifications. Independent traffic remains unchanged.
- 0.6.6: hotel, terminal retail district, premium services center and logistics district are distinct new four-level buildings with base lease rates and movement-dependent passenger/cargo sales. Initial costs 1.8M/3M/4M/3M AC and 30/40/60/40 minutes. Passenger unlocks require appropriate concourse and 1,000/5,000/15,000 recorded passenger movements; logistics requires commercial freight 1 and 100,000 kg of recorded cargo. Previous shops, lounges and warehouses remain. Income Report > Passenger & cargo report separates owned, independent visitor and airline-partner activity. Prior observed passengers carried forward, no fabricated historical cargo; cargo estimates begin on the saved timeline. All new income and agreements advance offline without a cap.
- Newly built district expands the lower campus with separate marked passenger/cargo gate aprons, taxi lanes linked to the parallel runway, distinct carrier liveries, four fixed business plots, upgraded facades and empty future plots. Construction previews cover the district; no change to owned ground capacity.
- Seven-day full-upgrade Pella benchmark (60 aircraft, efficiency strategy, eight agreements) yielded 62.3% owned flights, 27.0% visiting aircraft including partnerships, 10.7% businesses; new business forecast approximately 59% base and 41% activity. Prior rates left intact. No fixed revenue-share enforcement. The new economic parameters remain provisional for actual playtesting.
- Regression tests cover existing simulation and UI, dedicated capacity, signing, expiry, renewal, permanence, stopping, 12-day hourly vs offline equivalence, lease accrual, activity unlocks, revenue accounting, gate visuals, business report and V2 separation. Physical iPhone test and six-month pacing validation pending.
- Next recommended 0.6.7 Careers & Museum: aircraft resale/restoration, exhibits, career records, goals and recurring collector challenges. 0.6.8 global progression and 0.7 research follow. Preserve the single-airport core.

## 0.6.4 implemented — International Service (December 24, 2026)

- Classic now has 60 standard real aircraft and 1,000 airport records (300 additional OurAirports-derived OpenFlights records; rounded gameplay locations, historical sources, not operational verification). Existing airport IDs, earned achievements and saves remain. International certification expands the rotating board with more 3,700–6,500 mile opportunities. The additional catalog is only loaded by Classic.
- International certification requires commercial certification, runway 8, reputation 500 and either passenger concourse or freight center level 2. Costs 180M AC and eight hours. The international terminal and freight district appear beyond the parallel runway. Specialist military aircraft use noncombat logistics, with military and freight prerequisites.
- Ten new aircraft: A321neo, A321LR, A321XLR, Boeing 757-200, 767-300F, A300-600F, A400M, C-17, C-390, An-124. Provisional prices 285M–680M AC, deliveries 6–12 hours, normal delivery queue and offline progression. International models require reputation 500/650 and relevant facility levels. No changes to earlier aircraft purchase costs, flight formula or active bookings.
- Route Office (Operations 1 + Regional concourse 1) costs 1.2M AC / 10 minutes initially. Five levels (2/5/10/15/20 schedules and 1/2/4/6/8 contract slots); first five visits qualify a scheduled destination. Access Flights > Contracts, then Contracts or Schedules. Assign a parked aircraft. Permanent scheduled service repeats a known route at normal pay and normal turnaround, no random event/manual bonus. Stop any time; booked trip finishes normally. Both explicit services bypass general/group auto-dispatch options. Assigned planes remain physically parked but are excluded from Ready/batch/manual dispatch.
- Passenger/cargo contract offers refresh every 12 hours; familiar airports after five visits, occasional unsolicited invitations, durations 12h/1d/3d/5d/7d and premiums 10/15/25/35/40%. Longer terms unlock through familiarity. Quotes freeze base pay and flight duration at acceptance. 80% of each trip premium is paid with booked earnings, 20% deferred until successful term completion. No +5% manual bonus. Trips launched before expiry may finish afterward; if holding, settle only when landing. Contract completion also earns 10 reputation and a destination relationship; renewal offers valid for a day, sometimes five percentage points better (45% cap). Cancellation fee is 10% of remaining projected base earnings, capped at one day's projected base earnings; forfeit deferred bonus, preserve booked current-trip payout, refuse cancellation if cash insufficient. One aircraft per contract, limited slots, no operating expenses otherwise. All service actions are persisted and run offline. Actual paid completion bonuses count in owned-flight income.
- Group strategy enhancement: secondary objective as tie-break, preferred region and duration, fallbacks to available routes. These affect group manual batches and automated flights once Operations 1 is built. Contracts/schedules override group preferences until released.
- International services office has two optional levels after certification, 100M AC then 350M AC; each adds 23% visitor fees and 54% base business revenue relative to commercial rates. This keeps previous-stage rates unchanged and preserves alternate income strategies. Seven-day matched maximum-facility Pella benchmark: 40-plane regional 64.9/25.1/10.0, 50-plane commercial 65.4/25.4/9.1, 60-plane international 65.7/24.8/9.5 (owned/visitors/business; one of every standard model with efficiency strategy; normal offline). Actual shares depend on investments and fleet. Rates, prices, terms and pacing are provisional; six-month goal not yet validated.
- Full regression engine, UI, renderer, 1,000 unique codes/timezones, 20 commercial/international sprites, and V2 separate tests pass. New tests cover route prerequisites and slots, exclusive assignments, auto-off, contract offline equivalence, renewal, cancellation cash protection, exactly-once settlement after expiry/holding, international certification and group preferences. Physical iPhone playtesting remains pending.
- Historical next steps 0.6.5 and 0.6.6 have since been implemented above.

## 0.6.2–0.6.3 implemented — December 24, 2026

Original single-airport development resumed after the player preferred 0.6.1 to Airport Empire. Current version is 0.6.3 Commercial Aviation.

- Progression: reputation derives from verifiable lifetime completed flights (1 each) and distinct visited airports (5 each), including legacy flight and visit totals; no fabricated historic individual flight data. Commercial certification requires runway 8, 200 reputation, either commercial passenger concourse or commercial freight center level 1, 25M AC and a two-hour project. Both facility paths open independently at runway 7 with relevant existing facilities. Construction office levels 1–2 unlock the fourth and fifth construction slots. Additional commercial land opens automatically; each concourse or freight center level adds four owned stands.
- Commercial passenger concourse and freight center each cost 8M AC initially (3x per level), start with a one-hour build and have three levels. Each additional level adds 16% of original visitor fees and 20% of original business base income; no changes to rates before a commercial facility opens.
- Ten new standard real-world aircraft: A220-300, A319-100, 737-700, 737-800, 737-800BCF, A320-200, A320neo, 737-900ER, 737 MAX 8, 757-200PF. 95–235M AC provisional base prices; reputation 200/350, certification, jet maintenance 2 and relevant concourse/freight level 1/2 unlock them. Original 40 planes, prices and flight formula unchanged. Original individual purchases remain instant. New planes have 15 minutes to six hours of timed delivery, then enter existing FIFO delivery queue if stands are full, with no income before delivery. Fleet shows orders; parking is allocated at delivery, avoiding empty reserved stands blocking existing operations. New cargo planes earn +25% on priority cargo missions. Longer commercial flight duration follows the approved distance bands with speed adjustment and up to 35% distance efficiency bonus, with existing event/manual multipliers. The ten commercial planforms are original drawn sprites with different colors, length/span.
- Individual career counters track flights, earned flight AC and unique airports from first tracked completion; purchases after this update record actual cost and time. Prior career histories are intentionally not inferred. Save key, three slots, original in-flight payouts, jobs and existing facility rates preserved. No changes to /v2/ catalog or save.
- 700 real airport records (234 added from OpenFlights airport data sourced from OurAirports; historical source, rounded for gameplay, not current operational verification). Dedicated destinations.js loaded only by Classic. Existing IDs and badges retained. Country totals remain 104. Current opportunities rotate among the expanded catalog.
- Seven-day deterministic Pella benchmark of one of each standard model, maximum unlocked facilities, efficiency strategy: regional 40-model scenario 64.9/25.1/10.0, commercial 50-model scenario 65.6/25.3/9.1 (owned/visitors/businesses). Rates remain fixed by upgrades; income shares are not enforced. Benchmark can be reproduced via node balance.cjs --commercial. Six-month spaceport pace remains unvalidated.
- Engine, simulated mobile UI, original overhead graphics and V2 regression tests passed. Physical iPhone playtest pending. 0.6.4 International Service is next: remaining ten models, 1,000 airports, route office, schedules and destination contracts.

## Current development direction — December 24, 2026

The player prefers the original single-airport game after playtesting Airport Empire 2.0.5. Resume development of the original 0.6.1 game at the repository root, with 0.6.2 and 0.6.3 now implemented and 0.6.4 International Service and 0.6.5–0.6.6 Airline Partnerships & Commercial District now implemented. Pause development of the separate /v2/ network game and retain it and its separate saves. The network proposal below is historical for that separate branch of the design; it no longer supersedes the original game's single-airport progression. Preserve the original saves, independent development branches, unlimited ownership and tested income balance. The player subsequently authorized 0.6.2, 0.6.3 and 0.6.4.

## 1. Game identity and goals

- **Name:** Pixelport.
- Original long-term idle airport tycoon. Start at a small local airport and gradually develop it into a global aviation hub, with potential spaceflight at very advanced levels.
- Three complementary goals: **build** the airport, **collect** aircraft, and **explore** real-world destinations.
- Main currency: **Aero Credits (AC)**. No dollars, operating expenses, upkeep, or separate fuel budgets.
- Permanent progression; no prestige resets. Large purchases and major milestones should take time.
- Income comes from the player’s own aircraft and, starting in 0.2.0, autonomous visiting aircraft. Visiting traffic is a confirmed additional revenue stream (PT-05). Starting in 0.2.2, airport businesses also earn AC automatically, including offline (PT-04).
- The player can own unlimited aircraft, including multiple copies of every model. Do not impose an ownership cap.
- Standard aircraft remain available once unlocked; special editions rotate and should return eventually.
- Real-world aircraft only, including civilian, historical, military, experimental and eventual real-world spacecraft. Military aircraft operate noncombat training, demonstrations, transport or research flights. No combat gameplay.

## 2. Platform and presentation

- Target mobile browser, particularly iPhone in landscape. The user requested a portrait view option (PT-06); 0.3.0 implements automatic orientation-adaptive portrait and landscape layouts using the same save. Portrait uses a dedicated upper airport view and lower dashboard/management panels. The manifest permits either orientation; actual installed app rotation depends on iOS/browser/device settings.
- The animated airport is the main screen and remains visible behind management panels.
- Small bottom navigation buttons open panels for Airport, Flights, Fleet, Build, Passport and Collection. Settings is also accessible.
- The user clarified that overhead mockup A is preferred over side-on concept B. 0.2.0 Overhead implements this corrected direction: elevated straight-on building fronts/roofs, full aircraft planforms, runway, apron and taxiway markings in one view (PT-08).
- Current airport art is a modular overhead view: original landscape, facility and two 12-aircraft sprite atlases (WebP), animated runway/taxi/apron and aircraft, construction plots, upgrade-dependent facade sizes, weather and night lighting. The full field fits in one view; new businesses have their own fixed visual plots. Original mockup is an art reference, not a baked scene. Preserve the independent simulation and the same save.
- Upgrade locations are predetermined; empty future construction plots are visible.
- Weather is based on the selected airport's actual local conditions and is **visual only**. It must not reduce earnings, suspend dispatch, or penalize airport choice.
- Day/night lighting uses the selected airport's local time and sunrise/sunset where available. Aircraft continue flying overnight.
- Full Screen setting is implemented, with an iPhone Home Screen web app fallback where native browser fullscreen is unsupported. Landscape safe areas matter.

## 3. Starting conditions and airport geography

- New player chooses a real-world airport. All starting airports have equivalent facilities and difficulty; choosing a major city does not skip progression.
- Flight distances use real-world airport coordinates, rounded for gameplay. Flight times and aircraft statistics are intentionally game-balanced.
- Regional variation can influence scenery, not progression difficulty.
- No destination purchase system: the **Flight Board replaces it**.
- Long-term target of hundreds of airports; do not promise an exact catalog size until validated.

## 4. The flight loop (confirmed)

1. Owned aircraft completes a round trip and earns AC.
2. Aircraft becomes ready after its turnaround, and starts an automatic departure countdown (15 minutes initially).
3. Player can choose a compatible Flight Board opportunity and manually dispatch the aircraft early. Manual departure earns a small income bonus.
4. If the player does not dispatch, the plane automatically departs when the countdown expires, including offline.
5. Flight completes, income is credited, the airport visit is recorded, and the cycle repeats.

- Short early-game flights; longer flights may last hours or days later.
- Offline earnings and construction continue indefinitely at normal rates. No daily cap or reduced offline payout.
- Manual dispatch rewards active play; idle play remains rewarding without constant check-ins.
- Manual route choice plus unlockable automatic route optimization.
- Income is awarded on returning to the home airport in the current prototype.
- Ground operations upgrades reduce automatic departure wait over time.
- Airplanes have different ranges, speeds, revenue potential and specializations. Range restricts available destinations.
- No loss of player time or currency due to cosmetic weather.

## 5. Flight Board (confirmed design)

- Randomized opportunities from actual airports; different distance, trip time and income.
- Show destinations beyond the selected aircraft's range as aspirational opportunities, but do not allow incompatible dispatch.
- Always give owned aircraft a viable flight option (a local circuit is the prototype fallback when necessary).
- Multiple aircraft may use the same opportunity; unlimited ownership is preserved.
- Random automatic dispatch can discover new destinations while offline.
- Special simulated events offer increased income (potential examples: high demand, sporting events, conventions, festivals, airshows, priority cargo, heritage celebrations).
- Once dispatched, the chosen flight's duration and event earnings are fixed.
- Exploration achievements for visiting different airports, completing a region, and visiting countries or continents.
- Later potential: separate Passenger, Cargo, Historical, Military, Research and Space opportunities; current 0.1 uses one board with mission labels.
- Later route optimization can prioritize random destinations, revenue per flight, revenue per hour, unexplored airports, special events, short flights or long flights.

## 6. Economy and progression

- Currency is earned from owned flight payouts and autonomous visitor departure fees in 0.2.0, then invested in aircraft and airport upgrades. Further facility-based hourly income is planned (PT-04).
- No operating expenses; calculations are straightforward. A flight's gameplay payout can include aircraft, facility, event and manual-dispatch multipliers.
- Aircraft prices for repeated purchases increase gradually but **eventually stop increasing**. The exact curve is a balancing parameter.
- Large purchases should remain meaningful even with unlimited fleet size.
- Longer trips should generally have stronger income potential; short flights provide more frequent payouts.
- Do not make real-world prices or performance statistics mandatory for balancing.
- Unlock larger aircraft through facility development, not simply by accumulating currency.
- Development branches advance independently; players can choose to focus on passenger, cargo, historical or military aviation.
- **Updated pacing target (user decision, 2026-12-19):** Accelerate early-game progress; current 0.1 feels too slow. Aim for the player to be working toward a spaceport after approximately six months of normal play, rather than 12+ months. This is a target for approaching spaceport development, not a guaranteed completion date. Rebalance aircraft, earnings, unlocks and upgrade costs/timers together while preserving the permanent, long-term idle progression. Exact milestone schedules and numerical changes require playtesting.
- All economic values are subject to playtesting. Do not treat an illustrative example from planning as final unless confirmed.

## 7. Building and construction decisions

- Predetermined locations. Empty plots remain visible until facilities are developed.
- Upgrades change the appearance of facilities and/or provide a meaningful mechanical improvement.
- Start with one construction slot; unlock additional slots through progression.
- Increasing construction times at higher levels. Existing operations continue during construction; offline construction progresses normally.
- Branches are independent. Avoid forcing the player to develop every branch at the same rate.

| Facility | Intended role |
|---|---|
| Runway | Unlock larger aircraft; physically expands/develops |
| Passenger terminal | Passenger income multiplier |
| Apron/gates | Ground operations efficiency or earnings bonuses, never a fleet ownership cap |
| Taxiways | Ground movement efficiency (future expansion) |
| Hangar | Aircraft improvements/earning bonuses, not an ownership cap |
| Control tower | Flight coordination and construction slot milestones |
| Ground operations | Reduce automatic departure wait |
| Cargo terminal | Unlock cargo aircraft / improve cargo revenue |
| Operations center | Unlock automatic dispatch optimization |
| Aviation museum | Unlock historical aircraft / boost heritage flights |
| Military aviation center | Unlock military aircraft and noncombat missions |
| Research center | Advanced and experimental aircraft (future) |
| Spaceport | Extremely late-game spaceflight (future) |

The exact number of levels, construction times, and individual costs remain balancing parameters, not immutable design promises.

## 8. Aircraft collecting

- All aircraft models must exist or have existed in the real world.
- Categories: general aviation, commercial passenger, cargo, historical civilian, historical and modern military, experimental/research and eventually space.
- Include aircraft from many countries, not just US designs.
- Each aircraft ideally has a recognizable original pixel-art sprite, name, range, speed, income multiplier and unlock requirements.
- Collectible editions can have distinctive liveries and optional bonuses, bought with normal AC; rotations must recur.
- Collection and achievements reward variety, geography and aviation history.
- Potential later expansion: real-world manufacturer, origin, first-flight era, history and approximate specifications, searchable/filterable catalog.
- Examples of future models favored during planning: commercial Boeing and Airbus families, Concorde, historic DC-3, Spitfire, Mustang, F-14, MiG, Saab, Rafale and other international designs. These are examples, not a guaranteed implemented roster.
- Long-term content ideas: 300+ models, special liveries, hundreds of airports and multiple branches, with scope increased incrementally.

## 9. What is actually implemented in 0.5.6

The current source is authoritative for exact values and mechanics. The playable prototype, updated in 0.5.6, has:

- Static HTML/CSS/JavaScript, original overhead illustrated canvas airport with modular facility and top-down aircraft sprite atlases, full runway and marked apron in one view, no build dependencies. The floating Ready to Fly panel has been removed; the Flights button displays a live ready-aircraft count.
- 466 real-world airports across 104 countries and territories (156 original records retained, 310 added), with rounded coordinates and approximate time zones. New records are curated from OurAirports public-domain data; Natural Earth public-domain land outlines power the offline Passport map.
- 0.5.6 combines the approved three-slot and economic playtest updates. Settings → Airport saves gives three independent local slots. Slot 1 keeps pixelport-v01 and the pre-update record is copied to pixelport-v01-pre056 before the first upgraded save. Export each slot or the original separately. Switching settles offline time. Legacy catch-up uses the old rates up to first migration. Only one browser tab at a time is recommended.
- Airport Authority has seven contract levels and raises fees alongside runway development. Terminal gift shop, passenger lounge and freight warehouse operate within existing structures. Parking, café, fuel and new businesses earn activity sales as well as base revenue. Aircraft, route payouts and existing purchases are preserved. Visitor and business growth are independent of player-owned flight income. Later runway, terminal, apron, tower and business upgrade costs were adjusted. Sales are counted in business revenue.
- Income Report → Playtest statistics tracks actual source shares, spending, purchases, foreground time, airport age, passenger movements and milestones since migration or creation. The HUD shows estimates. The user's target is 65% owned flights, 25% visiting aircraft and 10% businesses with balanced investment. Holding remains separate. The fixed Pella benchmark uses one of each of 40 standard models, all facilities at maximum and highest AC/hr strategy. A simulated 180 days gave 64.5/25.5/10.0. These are test results for the chosen fleet, not enforced shares. Test fresh progression and investment choices on iPhone. The time to reach spaceflight remains unvalidated.
- 0.5.0 adds 16 original top-down aircraft designs, a third rotating 72-hour heritage offer, collection search and category filters, a museum link, visiting aircraft eligibility and nine new goals. Historical models are the Tiger Moth, Mustang, Ju 52 and Super Constellation. Military models are the Tucano, Hawk T1, Hercules and Kawasaki C-2 with noncombat assignments. Cargo includes the Skyvan, An-26, BelugaXL and 747-8F. Specialty includes the Beaver, CL-415, PC-24 and G650ER.
- Unlocks use existing facilities. Initial balancing choices range from 125,000 to 195 million AC. Matching assignments pay 25% extra, included in quotes. Assignments first prefers matching routes then AC/min. The same Operations level requirement applies to automatic strategies. Assignments count on landing, including after holding. No reset or change to the save key. Physical iPhone playtesting and balancing remain pending.
- 40 standard aircraft total. Original 12: Cessna 172, Piper PA-28, Cessna 182, Beechcraft Bonanza, Piper J-3 Cub, North American T-6, Beechcraft Baron, Cessna 208 Caravan, DHC-6 Twin Otter, Supermarine Spitfire, Douglas DC-3, Pilatus PC-12.
- Regional expansion adds 12 real aircraft models: Beechcraft King Air 350 (350k AC), Beechcraft 1900D (480k), Saab 340 (900k), ATR 42-600 (1.5M), Dash 8 Q400 (2.5M), ATR 72-600 (4M), Embraer ERJ-145 (7M), Bombardier CRJ-200 (11M), CRJ-700 (18M), Embraer E170 (29M), Embraer E190 (48M), and Airbus A220-100 (80M). Prices are base costs, not real prices or permanently fixed balance. Fictional liveries and stylized original overhead sprites; actual flight speed/range values are gameplay abstractions. Regional rates and costs deliberately increase more steeply than the original early progression. Existing standard models and base prices are unchanged. King Air unlocks at runway level 4 so an established game has a near-term new purchase.
- Runway max level increased 6→8 and apron max 8→10. Regional terminal & concourse (4 levels; 160k AC initial, runway 5/terminal 3 required) unlocks medium-range board expansion and later aircraft, plus 8% regional-flight bonus per level and visitor stand capacity. Jet maintenance center (5 levels; 780k initial, runway 6/regional terminal 2/hangar 3 required) unlocks advanced jets, provides 2,000 AC/hr level 1 with normal business upgrade growth, and +6% jet-flight bonus per level. Existing construction slots and timers apply; costs/bonuses provisional.
- Up to 12 visitor stands and up to 10 visually displayed owned stands without any ownership or departure cap. Regional guest types, the expanded runway, new plots, concourse and service center, additional apron markings and service vehicles distinguish regional development; smoother rounded taxi paths and larger in-motion aircraft visuals. Existing owned/visitor timers and queued payouts preserved.
- Two 72-hour special-edition offers: original rotation preserved exactly, independent regional rotation added with the existing +8% special-income bonus and price premium. New milestone achievements for first regional aircraft, first jet, all regional turboprops, all regional aircraft and regional hub.
- Flight Board gains up to seven additional mid/long-range opportunities when the regional terminal is built; earlier board opportunities remain and are not replaced. Same eligibility, payout timing, manual bonus, strategy and offline system.
- Mobile portrait uses the full (noncropped) airport above a management/dashboard area, income and ready/construction/collection shortcuts, safe-area layout, bottom navigation, automatic rotation and the same local save. No forced orientation. Landscape retains side panels/full airport. Fleet Market filters for regional aircraft, props, jets, unlocked/uncollected and original models, owned fleet ready/flying filter, Collection filters, regional construction filter, compact very-large HUD balances with exact accessible labels. Hourly estimates group equivalent aircraft for better performance. UI harness, artwork, and engine tests passed; local Chromium executable unavailable, so physical iPhone and true mobile viewport testing remain pending.
- Starting Cessna 172, 50 AC, one construction slot and one-time 200 AC starter aircraft offer.
- Early progression rebalance in 0.1.1: regular Cessna 172 base price 10,000 AC (previously 24,000); one-time 200 AC offer unchanged. Base flight income starts at 100 AC (previously 60), distance-based income coefficient is also 100 (previously 60), and minimum flight duration is 2 minutes (previously 3). Early building base prices and timers are reduced; later growth multipliers are unchanged. Exact prices and requirements are in data.js. The six-month target is a design goal, not validated; spaceport and commercial jet progression still require development.
- Prototype duplicate pricing: +8% per additional copy, capped at 2.5× base. These values are provisional.
- Board refresh every 30 minutes; special edition rotation every 72 hours.
- Manual dispatch bonus: +5%. Heritage edition bonus: +8%. These are provisional values used by 0.1.1.
- Automatic departure waits by ground level: 15, 12, 10, 7, 5, 3, 1 minutes.
- Flight Board opportunities, event modifiers, range eligibility, automatic dispatch strategies and completion-based income.
- Building upgrades, timers, empty plots, independent categories and additional construction slots when the tower reaches levels 2 and 4.
- Passport regional progress, visited destinations and achievements. A fully illustrated interactive world map is not yet implemented (planned 0.4).
- Aircraft market, owned fleet, rotating special edition market and collection.
- Cosmetic live weather (Open-Meteo), cached weather and local time fallback; daylight/night and weather rendering.
- Browser-local save, export/import and unlimited timestamp-based offline catch-up.
- Autonomous visiting aircraft arrive, taxi, park and depart; completed visits credit airport service fees, including offline. Visitors have independent stands, distinct liveries and a compact clickable Visitors status badge with a traffic panel. Visitor stats are separate from owned fleet and passport data. Initial capacity is 1, up to 8 with runway/apron upgrades. Initial subsequent arrival interval averages 7 minutes; runway, terminal and tower upgrades accelerate it. First visitor starts 20 seconds after new game or legacy save migration. Visitor fees start around 50 AC. Rates and capacity are provisional; see traffic.js. No historic visitor payments are credited before the first 0.2.0 launch. Legacy save key/version are preserved.
- Five upgradable, independent passive income facilities: passenger parking, fuel station, airport café, rental hangars, and museum admissions (existing museum). Fuel sales do not create fuel expenses. All have fixed build locations, construction timers/slots and automatic normal offline income, updated using exact timestamp segments at construction completion. Existing museums start new passive earnings at migration, not before.
- Business level-one price / earnings per hour: parking 500 AC / 65 AC; fuel 850 / 110; café 1,500 / 160 (requires terminal level 2); rentals 2,500 / 220 (requires hangar level 2); museum 2,000 / 80 (existing price, aircraft unlocks and historical bonuses unchanged). Business rates scale by 1.75 per level, museum by 1.7, rounded per hour; higher costs/time grow as in data.js. These values are provisional balancing decisions; no retroactive passive windfall. No changes to original aircraft flight payouts or visitor fees.
- Income Report via the HUD's hourly rate, Settings, or Build: current estimated hourly and lifetime revenue split into owned-flight, holding, visitor and business streams; per-business revenue; trailing seven UTC calendar days of exact recorded revenue. Daily history only goes back as far as known event data, not invented lifetime records. Build cards show current/next facility rates and estimated income gains and payback where positive, based on the current selected automatic policy, board and fleet, not a guaranteed return. Construction time is separate from payback.
- Flight Board displays estimated manual round-trip AC/min (flight duration only, excludes auto wait), highest reachable rate and highest reachable payout, new-airport and event labels; sort options for distance, AC/min, payout, duration, new airports and events. Reachable rows always precede out-of-range rows. Manual/auto payout and timing logic is unchanged.
- Passport's Visited tab sorts by lifetime earned, count, average AC/trip, measured AC/min, last/first visit, distance, airport name or country; region filter and airport search. Existing counts, earnings and first visit dates survive. Timing efficiency, actual last visit and aircraft types are tracked from 0.2.2 (including known completed in-flight/elapsed events); unavailable history is clearly labeled.
- Native fullscreen toggle where supported; web app manifest and iPhone Add to Home Screen fallback.
- Research is a reserved plot; larger mainline and widebody commercial jets, advanced research, spaceflight and additional historical/military catalogs are future expansions.
- Regression tests pass for manual dispatch, all 466 airports’ route eligibility, duplicate cap, construction, early-game payouts/timers, legacy save migration, existing in-flight payout and job completion preservation, visitor fee exact-once accounting, compatible types, traffic capacity, deterministic offline catch-up, seven offline days with 61 owned aircraft, and 180 offline days of visiting traffic. Local application and canvas harnesses exercised the visitor badge/panel, fee notifications, owned dispatch, saves and arrival/parking/departure art. New 0.2.2 regression tests also cover passive accrual, exact construction boundaries, prerequisites, legacy migration, fractional carry, deterministic offline equivalence, 180-day offline facility accrual, daily ledger and route/Passport sorting; UI and canvas harnesses passed for new controls and plots. Physical iPhone testing remains pending.

- 0.4.1 adds optional dispatch automation, independent owned parking capacity, FIFO landing/delivery queue, circling animation and separately tracked holding income. See PT-14.

## 10. Playtest backlog — record only until implementation is authorized

| ID | Requested change | Status |
|---|---|---|
| PT-01 | Remove the floating Ready to Fly / Flight Board panel. Put a small numerical badge on the existing Flights navigation button showing how many aircraft are ready to depart, reclaiming screen space for the airstrip. | Implemented in 0.1.1 |
| PT-02 | Redesign airport art from straight top-down to the user's reference's angled, detailed, colorful isometric pixel-art look. Give buildings depth and shadows, recognizable aircraft sprites, richer scenery, and visually evolving weather/seasonal details. Keep the airport visible behind panels. Use original artwork and a distinct layout, rather than copying another game's assets. | Implemented in 0.1.1 |
| PT-03 | Rebalance progression to make the early game faster and target working toward spaceport development at approximately six months of normal play. Tune prices, earnings and unlock/upgrade pacing together. | Early economy rebalance implemented in 0.1.1; six-month spaceport progression target remains open pending late-game content and validation |
| PT-04 | Explore additional passive income beyond owned-aircraft flight payouts, including airport facilities and services that generate Aero Credits automatically. | Implemented in combined 0.2.2 release; provisional balancing |
| PT-05 | Reintroduce visiting airlines as a passive-income possibility: independent aircraft arrive and depart automatically, earn AC per visit, and become more frequent and numerous as the airport develops, giving the airport a livelier appearance. | Implemented in 0.2.0; playtesting and future content expansion pending |
| PT-06 | Add a purpose-designed portrait view option on mobile while retaining landscape. | Implemented in 0.3.0; actual mobile/installed iPhone playtest pending |
| PT-07 | Explore three non-isometric graphics directions via visual mockups before deciding on a new art style. | Option B previously implemented in Panorama; superseded by PT-08 |
| PT-08 | Correct art selection: prefer the attached classic overhead pixel-art mockup over the shipped side-on panorama. A slightly elevated, straight-on camera should reveal the full aircraft planform, runway, apron and taxiways. | Implemented in 0.2.0 Overhead; physical iPhone playtest pending |

| PT-09 | Sort the Flight Passport by destination earnings and other useful statistics so the player can compare airports. | Implemented in 0.2.2; mobile playtest pending |
| PT-10 | Make the Flight Board's most profitable flights and new destinations easier to identify; show a comparable earnings rate such as AC/minute. | Implemented in 0.2.2; mobile playtest pending |
| PT-11 | When opening Flights, show ready-to-depart aircraft before in-flight aircraft, so large fleets do not require scrolling to find departures. Automatically select a ready aircraft, while allowing explicit selection of flying aircraft. | Implemented in 0.3.1; mobile playtest pending |
| PT-12 | Improve the workflow for handling many manual aircraft departures as the owned fleet grows, reducing repetitive taps and time spent selecting individual flights. | Implemented in 0.4.0 |
| PT-13 | Create custom aircraft groups so different groups can pursue different route strategies (e.g. regional explorers and income aircraft). | Implemented in 0.4.0 |
| PT-14 | Add an auto-dispatch off switch and a holding queue for owned aircraft that cannot land because airport ground space is full. Holding aircraft earn reduced hourly income; dispatching a parked aircraft permits the next queued aircraft to land. Visiting planes and visitor services continue normally. | Implemented in 0.4.1; physical device playtest pending |

| PT-15 | The airport itself should visibly grow as it expands, with distinct-looking facilities as their levels increase; current progression is mostly visible through the Build screen rather than the airport scene. | First implementation in 0.4.2, iPhone playtest pending |
| PT-16 | Give large aircraft preferred parking positions that lead to regular use of the longer runway. Visual only. | Implemented 0.6.1 |

### 0.6 planning status — December 23, 2026

The player reports that 0.5.6 supports different strategies better and the revised costs feel good. Preserve that balance as the starting point. The player wants to plan 0.6 together in detail before starting development. Planning completed. PT-16 remains visual only.

**Round 1 approved — progression and infrastructure (D, A, A, A, B, C)**

1. International status requires facilities, reputation and a financial requirement.
2. Reputation is permanent and unlocks progression.
3. Land expands automatically at facility milestones. No parcel purchases.
4. Facilities have predetermined locations.
5. Upgrades increase the construction slot limit from three to five.
6. Multiple specialization paths can qualify for international status. No requirement to develop every branch.

Exact thresholds, financial mechanism and prices remain open.

**Round 2 decisions — aircraft and routes (December 23, 2026, planning only)**

1. C. Reputation plus specialized facilities unlock new aircraft.
2. C. Retain immediate delivery for existing models subject to parking. New commercial aircraft have delivery timers.
3. A. Retain current aircraft timings. Proposed new round-trip bands by miles: under 250, 5–15 min; 250–500, 15–30 min; 500–1000, 30–60 min; 1000–2000, 1–2 h; 2000–3000, 2–4 h; 3000–4000, 4–6 h; 4000–5000, 6–9 h; 5000+, 9–12 h. Speed influences duration.
4. C. Long flights can earn up to 35% more per hour.
5. C. Unified Flight Board tailored to the selected aircraft, with category filters. Player wants a visual overhaul. Filters and controls ahead of opportunities are unappealing. Discuss the player's ideas soon before settling layout.
6. C + D. Limited permanent scheduled routes unlocked by upgrades and prior visits. Exact visit tiers and rewards open. Player also proposes optional fixed-term passenger and cargo contracts with destinations for one assigned aircraft, running automatically for bonus income. Example: Denver for five days, possibly +50%. Duration, rates, overlap with scheduled routes and bonus stacking are open.
7. C. Groups support primary and secondary objectives, geography and flight duration preferences.
8. B + E only. Aircraft resale and retirement to museum/static display. No special short-distance advantage contracts from option D.

**Round 2B approved — Destination contracts (C, C, D, A, C, C, C)**

1. Offer passenger and cargo contracts at familiar destinations with occasional unsolicited offers from new airports.
2. Expiring contracts may offer renewal, sometimes with improved terms.
3. Early cancellation carries a financial penalty. Formula and amount remain open.
4. Accepting a contract authorizes automatic dispatch for its assigned aircraft even with airport-wide auto dispatch off.
5. Refresh available offers every 12 hours.
6. Reward increased flight income, a completion bonus, reputation and improved destination relationships.
7. One aircraft per contract in 0.6. Larger contracts may be considered later.

**Flight Board design direction — player request**

Use the full screen for the Flight Board. Prioritize aircraft that have been idle longest. Each row has a small aircraft image on the left, then aircraft name, range and speed, then a flight opportunity dropdown for that plane. A compact sort control at the top orders opportunities across all dropdowns, including new destinations and highest AC/hour. Proposed interpretation for review is longest idle at the top of the vertical list. Portrait layout still open.

**Flight Board dispatch decisions approved (B, B, B, five tabs, A)**

- Preselect the best eligible opportunity under the shared sort. Changing the dropdown selects a destination. Tap Fly to dispatch individually with the existing 5% manual bonus.
- Dispatch All uses the current sort preferences. Reserve the manual bonus for individual departures.
- When targeting new destinations, prioritize different unvisited airports across the ready fleet.
- Five compact tabs: Ready, Airborne, Holding, Contracts and Operations (groups, scheduled routes and automation).

**Flight Board mockup feedback**

Use smaller aircraft sprites. Keep the selected opportunity on one line with the three-letter airport code, NEW badge only for unvisited destinations, flight duration to the right and AC/hr. Retain the Fly +5% button design.

Proceed with the revised six-row landscape mockup as the Flight Board design reference. Show full airport name and location in the expanded dropdown. Next planning topic is airline partnerships, visitor traffic and commercial expansion.

**Round 3 approved — Airline partnerships and commercial expansion (C, D, D, C, C, C, C, D, E)**

1. Fictional airlines with realistic fleets, distinctive liveries and geographic identities.
2. Continue automatic independent visitor traffic alongside periodic airline proposals. These partnerships use visiting aircraft and are separate from owned-aircraft destination contracts.
3. Successful renewals can lead to permanent partnerships. Offer optional automatic renewal.
4. Visitor gate capacity depends on aircraft size and flight frequency. Keep it separate from owned parking and holding.
5. Businesses earn guaranteed base income plus activity-driven earnings.
6. Automatically track passenger and freight activity for income and upgrade unlocks.
7. Preserve the balanced 65% owned / 25% visitors including partnerships / 10% business benchmark while allowing specialization. No enforced shares.
8. Expanded buildings and gates, airline liveries, animated ground vehicles and optional reduced animation for performance.
9. Separate passenger and cargo hub slots, starting limited and expanding through major milestones.

Example rates, durations, capacity thresholds, facility lists and bonus values remain subject to tuning.

**Round 4 approved — B, C, E, C, C, E, D, D, E, C**

- Permanent reputation unlocks opportunities. Advance through paid, timed certification after meeting facility and reputation requirements. Allow passenger, cargo or mixed qualification. Show missing requirements and time up front.
- Tiered achievements award AC, reputation and exclusive cosmetics. Permanent challenges plus optional weekly and monthly goals. No streak requirements.
- Resale at 75% of actual purchase cost, including duplicate premiums. Grounded, uncommitted aircraft only. Confirm bulk sales, preserve collection credit and history. Track paid cost and prevent arbitrage. For legacy purchases without cost records show a conservative base-price estimate before confirmation, protect starter offers and free awards.
- Allow retirement and paid restoration. Museum earnings reflect exhibit count, historical significance/rarity, career and completed sets. Diminishing returns for duplicates. Preserve existing admissions and unlocks. Track registration, nickname, personal statistics, milestones and unique airports per aircraft. Archive records when sold.
- Keep +8% special edition pay with museum and reputation benefits. Limited offers return. Award unique discovery credit once.
- Credit all verifiable existing accomplishments and earned classifications on migration. Preserve every slot, AC, owned aircraft, facilities, active flights and construction. Never infer missing individual history from fleet totals. Mark new counters as tracked since update. Backfill once, including offline returns without duplicate payouts.

**Rounds 5–6 — delegated design plan, December 23, 2026**

Player chose Flight Board first and airport visuals second. Remaining sequencing and numerical targets below are design decisions for playtesting, not shipped values. This supersedes earlier tentative ordering. Planning only.

### Round 5 — aircraft, network and pacing

Expand 40 to 60 real models across four unlock groups. Unlock individually through reputation and the relevant facility, not purchase of every earlier model. Standard models stay available. New aircraft get distinct planforms, capacity, speed, range, delivery time and role. Numbers are game values.

| Milestone | New models | Purpose |
|---|---|---|
| Commercial entry | A220-300, A319-100, 737-700, 737-800, 737-800BCF | Frequent passenger service and a cargo entry point |
| Expanded service | A320-200, A320neo, 737-900ER, 737 MAX 8, 757-200PF | Capacity, faster turnaround or higher AC/hour |
| International | A321neo, A321LR, A321XLR, 757-200, 767-300F, A300-600F | Longer passenger routes and heavy freight |
| Specialist branch | Airbus A400M, Boeing C-17, Embraer C-390, Antonov An-124 | Noncombat relief, logistics and outsized loads |

- Specialist unlocks run alongside commercial tiers. Keep widebody passenger aircraft for 0.7. Make each variant worth choosing through reachable routes, payload thresholds or purchase payback. Preserve specialty roles for old aircraft. Start new commercial deliveries at 15 min, scale to 6 h, run independently of construction, reserve parking and finish offline.
- Expand 466 to 1,000 airports in two passes, first 700 then 1,000. Prioritize reachable regional gaps and underserved countries, then international passenger and freight hubs. Validate codes, coordinates, time zones, duplicate locations and range coverage. Preserve old IDs, home choices and earned completion awards. Show updated completion totals separately from earned badges.
- Keep Round 2 timing bands. Interpolate within bands, adjust for speed, cap long-route efficiency at +35%. Keep existing model durations. Guarantee a reachable choice whenever a valid route exists. Keep exploration previews separate from dispatchable rows. Prioritize distinct reachable new destinations for shortest-range planes first without reordering the idle list.
- Start scheduled service after five completed visits with two route slots and one contract slot at the first Route Office level. Scale to 20 routes and 8 contracts initially. A schedule repeats a known destination at regular rates. A contract reserves one plane exclusively. Familiarity improves offer quality, occasional invitations bypass visit thresholds.
- Trial total contract premiums for 12h / 1d / 3d / 5d / 7d are 10 / 15 / 25 / 35 / 40% of normal route pay. Pay 80% of premium on completed flights, remaining 20% at successful completion. Denver five-day example gives +28% per flight and +7% deferred. No manual bonus. Quote cancellation fee before acceptance and cancellation: 10% of remaining projected base revenue capped at one day of base earnings. No negative balances. Flights launched before expiry finish at agreed rates. Respect FIFO holding, settle after landing, then release plane. Display estimates with congestion caveat.
- Baseline progression targets for regular play: local at start, municipal within first hour, regional day 1, metropolitan days 2–4, commercial days 5–10, international weeks 2–3, major international weeks 4–6. Global hub months 2–3, aerospace months 4–5 and spaceport around month 6 are future goals. Avoid calendar locks. Price certification against benchmark airport income, never player cash. Start testing at 6h benchmark earnings and 2h construction for commercial, 24h and 8h for international. Preserve early costs.
- Compare fresh and mature airports with active, offline, fleet-heavy, visitor-heavy and business-heavy runs. Use actual seven-day receipts to assess 65/25/10 at matched upgrades. Count owned contracts with owned flights, partners with visitors and concessions with businesses. Keep existing base earnings. Tune incremental gains and fixed upgrade prices before touching the 0.5.6 economy.

### Round 6 — release order and acceptance criteria

| Build | Playable change | Acceptance check |
|---|---|---|
| 0.6.0 Flight Board | Approved compact Ready view and five tabs. Implement existing manual, group and bulk actions first. Contracts shows unlock preview until available. Full names on expand, shared sort and secondary filters tucked away. | Aim for six landscape rows with comfortable taps. Portrait stacks range/speed under name, keeps route and Fly visible. Test 100+ aircraft, no lost selections, stale departures or double taps. Preserve 5% individual bonus only. |
| 0.6.1 Airport visuals | Refresh current airport immediately from existing levels. Larger aircraft favor outer stands and long runway visually. Add distinct terminal wings, marked aprons, gate equipment, service roads, construction cranes, night lighting and moving ground vehicles. | Compare same save before/after. No change to income, timings, queues or capacity. Test pan, zoom, rotation, weather and reduced motion. |
| 0.6.2 Progression (implemented) | Save migration, career tracking, reputation, certification, construction slots 4–5, predetermined expansion and initial commercial facilities. | Old saves get verified credit once. Passenger and cargo paths qualify independently. |
| 0.6.3 Commercial fleets (implemented) | First 10 commercial models, deliveries, 700 airports, timed long routes and specialized cargo. | Old flight payouts preserved. Compare payback by model and reachable offers across starting regions. |
| 0.6.4 International service (implemented) | Remaining 10 models, 1,000 airports, Route Office, schedules, contracts and group preferences. | Test renewal, cancellation, offline expiry, range, auto-off and full stands. |
| 0.6.5 Airline partners | Implemented: proposals, liveries, dedicated visitor capacity, renewals and passenger/cargo hub progression. | Visitor operations remain autonomous when player fleet is parked or holding. |
| 0.6.6 Commercial district | Implemented: hotel, retail district, premium services center, logistics district and passenger/cargo report. Tested 59% base / 41% activity in the full-upgrade benchmark. | No double counting, offline parity, benefits for alternative strategies. |
| 0.6.7 Careers and museum | Resale, restoration, exhibits, career records, tiered goals, returning specials and challenges. | Preserve unique histories and prevent duplicate rewards and resale exploits. |
| 0.6.8 Balance and polish | Compare progression simulations and on-device feedback, tune fixed prices and test all three save slots. | Verify export/import, repeated migration, offline catch-up, large fleets, small-screen readability and animation performance. |

Keep the slightly overhead pixel view and visible aircraft planforms. Anchor the original runway and terminal. Expand passenger concourses beside the terminal, cargo and logistics along the outer apron, and commercial buildings toward the access road. Extend land automatically, retain visible future plots and preserve camera focus. Each major facility gets distinct silhouettes at entry, expanded and major tiers. Introduce new assets with their corresponding playable facilities. Reduced animation removes incidental traffic while keeping status cues. No gameplay effect from runway artwork.

**0.6.0 implemented — December 23, 2026.** Player authorized beginning the roadmap. Full-screen Ready, Airborne, Holding, Contracts preview and Operations. Shared saved sorting, inline route picker with city and country, manual +5%, standard bulk and group payouts, oldest ready first, distinct exploration and portrait layout. Older ready times are estimated from due time until next landing. No save reset. Engine, simulated UI (including 120 aircraft) and overhead tests passed. Visual review on iPhone pending. Followed by 0.6.1.

**0.6.1 Airport Transformation implemented December 23, 2026.** Player requested immediate development before playtesting. Existing levels reveal numbered gate wings with boarding bridges, cargo sheds and container yards, parking, perimeter access, moving buses, baggage tractors, fuel trucks and night lighting. Device-local reduced motion hides incidental vehicles and stills precipitation. No changes to simulation, capacity, payout or flight timing. Renderer checks include long-runway arrivals and departures, 120 aircraft, unchanged simulation and local fallback. iPhone playtest pending. 0.6.2 progression is next.

### Airport network direction under discussion — December 23, 2026

Before implementing 0.6.2, revisit single-airport classification progression. The player proposes starting with a local airfield and earning access to purchase larger airports through objectives. Newly acquired sites start largely undeveloped. Previous sites remain operational and upgradeable, helping fund future acquisitions. Military and historical airfields could be optional branches.

**Network decisions approved for planning — C, C, B, B, C with aircraft restrictions, C, C, B, C**

1. Continental licenses followed by regional expansion licenses. Exact boundaries and prices open.
2. Allow multiple airports at each tier across countries. Headquarters upgrades expand airport management slots to eventual unlimited ownership.
3. Each site starts largely undeveloped and has a fixed maximum classification.
4. Variable network bonus for flights between owned airports, 20–35% based on geography and hub status. Apply highest applicable tier only.
5. Owned destinations are always available subject to aircraft compatibility and range. Permanent scheduled routes unlock later. Aircraft classes require suitable airport specifications, including at the destination. Large freighters cannot serve local airfields. Exact class matrix and migration rules still open.
6. Hard limits on aircraft assignments per route. No diminishing-return overflow. Directionality, upgrades and treatment of one-off flights still open.
7. All airports available when qualified, with rotating acquisition discounts.
8. Unlockable airport managers with configurable strategies.
9. Unlock any reachable region, with neighboring-region discounts.

These decisions take precedence over conflicting single-airport progression proposals. Reconcile the 0.6.2 roadmap and legacy saves before development. No network implementation authorized. Live version remains 0.6.1.

### PT-16 — Large-aircraft stands and long-runway traffic

- User wants larger planes to park at specific tarmac locations so the longer runway sees more regular use. Visual adjustment only.
- Implemented 0.6.1. once the parallel runway opens, prefer stable outer stands for large aircraft such as the 747-8F, BelugaXL and C-2 even with central vacancies. Animate their arrivals and departures via the long runway. Large visitors can reserve spare remote stands for the duration of a visit. Visitor and owned capacity remain independent. Fall back to available stands without delaying any aircraft.
- Keep fleet order, landing queue, capacity, visitor frequency, earnings, flight times, dispatch rules and offline progress unchanged. No additional unlocks or forced minimum runway use.

### PT-15 — Visible airport growth and facility evolution (0.4.2)

- User feedback on December 21, 2026 called for more visible growth and distinct upgrade artwork. The next development request was applied to this release. The following thresholds are initial design choices.
- The airport expands at runway 4, apron 4 or regional terminal 1, then again at runway 7, apron 8 or regional terminal 3. The final area covers 2.25 times the initial land area. Side aprons, a service road, new buildings and a parallel runway appear as the footprint grows. Up to 34 parked owned aircraft are represented. The HUD gives the full count. Visual taxi routes and the additional runway do not change simulation throughput.
- Facilities evolve with saved levels. The main terminal gains glass wings, hangars add bays, the tower gains upper decks and parking becomes a garage. Construction cranes mark active building jobs. Compare current and next levels through Build > Preview upgrade. Zoom or pinch, drag to pan and use Fit to return. Tap targets follow the camera.
- The engine, visitor simulation, costs and save key remain unchanged. Automated UI and renderer tests cover previews, gestures, runway routing and tap transforms. Physical iPhone testing still pending. Further art refinement and future mainline and spaceport stages remain open.
 
### PT-14 — Optional manual operations and landing queue (implemented in 0.4.1)

- Authorized December 21, 2026. Flights and Settings expose the persistent airport-wide auto-dispatch switch (default on); Fleet > Groups can opt individual groups out even when the airport is on. Turning the airport off overrides every group. In-progress flights still return; parked timers pause dispatch, and overdue eligible flights depart when automation is enabled again. Manual and batch departures retain +5%.
- Unlimited fleet ownership remains. Owned ground parking is independent of visitor stands: 5 starting stands, +3 each additional apron level, +4 each regional terminal level, max 48. The scene represents a subset of stands/aircraft; the HUD reports actual occupancy. Existing parked aircraft above capacity are grandfathered and may depart normally; pre-update offline time is processed according to the prior rules before the new constraint begins.
- When full, arriving owned aircraft circle in a first-in, first-out queue. Each held return earns 10% of its booked normal automatic cycle rate (excluding manual bonus, including normal dispatch wait, rounded with a 1 AC/hr minimum). Holding income accrues continuously online/offline with fractional carry. Original flight payout and Passport trip credit happen exactly once when the aircraft lands; measured trip duration excludes holding. New aircraft bought when full join the queue as deliveries with no holding income. Manual or automatic dispatch frees a stand, and finished apron/terminal construction can release more. Bulk dispatch targets only aircraft already parked at preview/execution time.
- Airport badge and Flights > Landing queue show occupancy, circling, pending arrival payouts and waiting deliveries; aircraft statuses appear in the Fleet and individual picker. Up to four circling aircraft animate overhead, with amber status markers. Income Report tracks holding separately from completed flights, visitors and airport businesses. Visitor operations and passive building income are unchanged, even when auto dispatch is off.
- Capacity and the reduced rate are provisional balancing values. Test suite covers FIFO, exact offline income, legacy migration, master/group precedence, batch dispatch, capacity upgrades, independent visitors and facilities; UI and canvas harnesses cover controls/queue/animation. Physical iPhone playtest pending.

### PT-12 / PT-13 — Large-fleet manual departures and group strategies (implemented in 0.4.0)

- User playtest note (2026-12-20): an improved way to handle lots of manual departures is needed, even after the ready-first aircraft picker update.
- User authorized combined 0.3.2 + 0.4 development and proposed custom fleet groups, allowing regional or other groups to pursue different goals independently.
- Fleet > Groups: free custom named groups, one group per aircraft, individual assignment and bulk moves by model/category or current membership; rename/delete without changing assigned flights. Newly purchased and pre-existing aircraft start ungrouped. Groups are optional and saved alongside the original version-1 save format.
- Flights > Departure center: choose all aircraft, ungrouped, or one group; preview eligible ready aircraft, routes, total estimated credits, last return and planned new destinations. Dispatch the selected pool in one tap, earning the existing manual +5% bonus; no change to timers on inactive/flying aircraft. Choose group preferences or override with one strategy for that departure.
- Strategy options: highest AC/min, highest payout, new destinations, special events, shortest, longest, highest AC/hr including auto wait, random. Group preferences guide manual batches immediately and automatic departures once Operations center level 1 is built. Ungrouped aircraft retain their airport-wide automatic preference (random before Operations center). Exploration prefers distinct unvisited destinations not already in flight or the same batch, with rate-based fallback; visits count on landing. Manual individual dispatch remains available.
- World exploration: 466 airports, Passport map (region/country/visited/reachable/in-flight filters and airport details), country/territory completion tracking, eight additional goals, route status/region filters, country names, new simulated events, range requirement hints. Map is schematic; not a live flight tracker. Existing earned achievement badges and historic destination earnings remain. Larger catalog changes future board opportunities, including expanded region completion totals; no aircraft price, flight formula, construction, or wait-time changes.
- Tests: legacy migration, group creation/rename/deletion, moving aircraft in flight, group strategy isolation and Operations gate, batch quote and range checks, exact-once dispatch, +5% bonus, distinct exploration, deterministic offline catch-up, all 466 airports and IANA time zone validity, UI harness for grouping, dispatch and map filters. Physical iPhone layout playtest still pending.

### PT-04 — Passive income facilities (implemented in 0.2.2)

- The user wants to explore more passive income opportunities (2026-12-19). Visiting-aircraft income shipped in 0.2.0; facility income shipped in the combined 0.2.2 release.
- Candidate income sources: aircraft hangar rentals and maintenance leases, parking, café and retail concessions, aviation museum admissions, airport hotel, cargo and warehouse rental, business lounge, and eventual research contracts. External airline landing fees were reopened by the user as a design possibility in PT-05; the 0.2.0 prototype now generates third-party airport service revenue.
- Suggested hybrid: buildings earn a modest, steady AC/hour base after completion; compatible owned-fleet activity can boost their earnings. Expand eligibility as the airport grows. Keep flight income the primary engine; an illustrative target of roughly 15–30% of total income from facilities at a balanced airport is a proposal, not a fixed requirement. Consider facility costs, payback periods and progression stage together so passive earnings support the six-month spaceport goal without trivializing major purchases.
- Proposed rules to preserve: unlimited offline earnings at normal rates, no operating expenses, permanent progression, predetermined building plots, and construction timers/slots. Credit income automatically; no collection taps or storage caps. Weather remains cosmetic.
- Implementation authorized on 2026-12-19 with 0.2.1 and 0.2.2 together. First iteration uses fixed hourly business rates rather than traffic-driven boosts; tune the rates and relative income shares through playtesting. Hotel, lounges, retail, warehouse and research contracts remain possible future content.

### PT-05 — Visiting aircraft and airlines (implemented core in 0.2.0)

- The user wants other airlines and aircraft to visit the home airport again as an additional passive revenue stream, explicitly reconsidering the earlier owned-aircraft-only decision.
- Visiting planes are not part of the player's owned fleet. They land and take off autonomously, without dispatching or other player interaction. Each completed visit generates additional Aero Credits.
- As the airport develops, it can accommodate more visitors and receive them at shorter intervals. Their arrivals, taxiing, parking/turnaround and departures should animate, making the airport feel alive even while owned aircraft are away.
- Proposed progression: start with occasional general aviation visitors, then regional aircraft, commercial jets, cargo, historical/military noncombat visitors and eventually larger aircraft as compatible facilities unlock. Revenue should scale with visiting aircraft and airport development.
- Suggested mechanics (not approved numerical tuning): runway unlocks compatible types, apron/gates affect simultaneous visiting capacity, terminal/ground operations affect visitor demand and frequency; production should not impose a cap on owned aircraft, block owned-flight income, or require manual collection. Unlimited offline income at normal rates, no operating expenses and cosmetic-only weather remain intended. Use the same deterministic timestamp catch-up approach so income is not tied to rendering or open-screen time.
- Distinguish visitors visually from the player's aircraft and exclude them from the Flights-ready badge. Consider a separate visiting traffic count/income breakdown, without crowding the airport UI.
- Balance visiting revenue alongside owned flights and possible facility income to preserve the six-month spaceport goal. Specific intervals, fees, concurrent visitor counts and unlocks are provisional playtest values. Core 0.2.0 implementation was authorized when the user responded “Let’s do it” to the proposed next release.

### PT-06 — Portrait view option

- User requested an optional portrait view (2026-12-19). Preserve landscape as an alternative, with the same airport and save across orientations.
- Proposed: responsive portrait composition with a wider-fitting airport camera in the upper portion, readable touch controls, compact HUD, lower management panels and bottom navigation; keep the animated airport visible even while menus are open. Avoid merely cropping the landscape scene or stretching the UI.
- Consider automatic adaptation to phone orientation and a saved display preference where feasible. Ordinary iPhone web pages cannot reliably force orientation; the layout and full-screen / installed web-app behavior must be tested separately. Use the existing one-save model.
- User authorized 0.2.3 with 0.3 on 2026-12-20 after collecting the original full aircraft fleet. Implemented dedicated automatic portrait dashboard and lower management panels, with the manifest accepting both device orientations. Physical iPhone rotation test pending.

### PT-07 — Alternative graphics mockups (Option B selected and implemented)

- User expressed uncertainty about the current graphics and requested three distinct non-isometric options to compare before selection/refinement.
- A: Classic overhead 16-bit-style pixel art; bright and detailed, straight grid/runway, roof-focused buildings with readable facades.
- B: Side-on illustrated airport panorama; orthographic elevation, profile aircraft silhouettes, sky and scenery, horizontal runway, layered scenery.
- C: Modern illustrated airfield map; clean overhead composition, smoother vector-inspired art, clear markings, colorful aircraft and soft shadows.
- The user selected B and requested the graphics change immediately. Implemented original modular side-on art using independent landscape, facilities and aircraft atlases; upgraded facility size, marked plots, animated visitors/owned aircraft, side-profile fleet/market/collection thumbnails, and cosmetic weather/day-night lighting. Expanded horizontal camera with swipes and arrows to make facilities and aircraft larger without crowding the scene. The graphics patch uses a generic illustrated landscape with seasonal/local-weather color and effects. It does not change the simulation, payouts, visitor timing, aircraft catalog or save schema. Full portrait layout (PT-06) and facility income (PT-04) remain pending. Local canvas and UI harness tests passed; physical iPhone feedback remains pending.

### PT-08 — Preferred overhead graphics clarification

- User liked the current illustrated side-on art but clarified that the attached earlier overhead pixel-art mockup (option A) is their preferred design. Prioritize the actual image and description rather than option letters in future revisions.
- Preserve its colorful, detailed pixel-art feel, straight horizontal continuous runway with both ends and clear markings, separate apron with marked parking stands and connected curved taxiways, readable aircraft from above (wings, fuselages, tails and liveries), front-facing/roof-visible buildings, green landscaping and reserved build plots. Avoid diagonal isometric tiles or a purely flat side-elevation view.
- Make owned and visiting aircraft visible on the apron and animated landing/taxi/departure paths; retain existing weather/day-night visuals, construction, incomes, navigation, and saves. Explore fitting the full airport onscreen with panning/zoom only where growth requires it. All visual assets must remain original.
- User explicitly authorized the new graphics now on 2026-12-19. Implemented as 0.2.0 Overhead, using a full-airport view, original overhead sprites, daytime/night/weather visuals, marked taxi routes and parking stands. Previous side-on assets remain in the repository but are not used in the default renderer. No simulation changes. Dedicated portrait view remains pending. Physical iPhone testing remains pending.

### PT-09 — Flight Passport sorting

- User wants to identify which visited airports have earned them the most Aero Credits and sort the passport by other useful measures.
- Proposed sorts: lifetime AC, completed visits, average AC per flight, average AC per flight minute/hour, distance, last visited, alphabetical name, and country/region. Preserve prior passport records; if historic earnings or flight times were not tracked, label the new statistics as tracked from the update onwards rather than inventing past data. First visit and aircraft used are optional future enhancements.
- Implemented in 0.2.2 after user authorization. Legacy earnings/visit counts preserved; new timing metrics labeled.

### PT-10 — Flight Board decision support

- User wants visual distinctions for profitable routes and destinations they have not yet visited, and/or a comparable earnings metric such as Aero Credits per minute, to enable more knowledgeable dispatch choices.
- Proposed: show expected total AC and estimated AC/min for each eligible route based on the selected aircraft's full in-game flight duration and applicable dispatch/route/event bonuses. Label the highest AC/min route and the highest total payout separately if different; mark unvisited destinations as NEW and distinguish event bonuses. Use subtle shades in addition to text or icons, not color alone. Keep the current compact board and airport background. Consider optional sorting by AC/min, total payout, duration, or new destinations.
- Preserve route eligibility, random Flight Board rotation, existing payouts, and automatic dispatch mechanics; UI decision support rather than an economy rebalance. Implemented in 0.2.2 after user authorization.

**Current instruction:** The user authorized implementing PT-01 through PT-03 in 0.1, the 0.2.0 visiting-aircraft release (PT-05), the side-on Option B panorama (PT-07), and its overhead correction (PT-08) on 2026-12-19. The user then authorized the combined 0.2.1 facility income and 0.2.2 income management/flight insights release (PT-04, PT-09, PT-10). Shipped as 0.2.2. On 2026-12-20 user reported owning all original aircraft and only upgrading facilities; authorized 0.2.3 and 0.3 together. Shipped as 0.3.0, preserving the original save; further progression/economy pacing remains a playtest priority. On 2026-12-20, the user authorized the ready-first Flights UX patch (PT-11), shipped in 0.3.1 without changes to simulation, economy or saves. The user then authorized the combined 0.3.2 flight management + 0.4 world exploration update and custom fleet groups (PT-12, PT-13); shipped as 0.4.0. On 2026-12-21 the user authorized PT-14 (optional automatic dispatch, FIFO landing queues, reduced holding revenue and independent visitors); shipped as 0.4.1. The next development request led to Airport Evolution (PT-15) in 0.4.2. The user then authorized 0.5, implemented as Aviation Collection. On December 22 the user authorized the three-slot and economic overhaul through 0.5.6. On December 23 the user authorized starting development. 0.6.0 Flight Board implemented first. Player authorized 0.6.1 airport visuals next, now implemented. For new playtesting notes, record feedback without modifying or deploying game code until the user explicitly authorizes implementation. Updating this memory document is allowed when a decision or note is shared.

## 11. Development and release workflow

- GitHub `main` is the primary source. GitHub Pages hosts the playable build from the repository root. The earlier ChatGPT-hosted prototype is separate; do not assume its version is synchronized.
- Core files: `index.html` (UI), `style.css` (responsive styles), `data.js` (catalog), `engine.js` (simulation), `traffic.js` (visitor simulation), `app.js` (interface), `airport-art.js` (panorama renderer), `art-assets.js` (sprite coordinates), `assets/*.webp` (original modular illustrated assets), `manifest.webmanifest` (web app), `test-engine.cjs` (regression tests), `README.md` (technical overview).
- Keep game saves compatible when updating where feasible. If a migration is necessary, plan it and communicate it. Do not reset player progress unintentionally.
- Saves are browser/origin-specific; use export/import for backup or transferring between hosts or installed web app modes.
- Before deployment: review the current code, run `node test-engine.cjs`, check JS syntax and inspect the relevant interface if possible.
- On each authorized release, update this document: implemented changes, unresolved issues, and current version; preserve the user's confirmed design choices.
- If making changes without deployment is requested, respect that and do not push.
- On new notes: add a backlog entry, mark status, and clarify proposals versus accepted changes. On implementation authorization: group notes into the intended release, test, and mark verified completed items.
- For planning, read this file instead of reconstructing the entire conversation. Where it differs from the current code, distinguish planned design from shipped behavior rather than silently assuming implementation.

## 12. Development roadmap — proposed release plan

**Priority update (user, 2026-12-19):** Put passive income modules first in the next development cycle; continue building incrementally beyond the enjoyable 0.1.1 prototype after the user's first 3–4 hours of play. The user asked for a development roadmap and authorized the proposed 0.2.0 visitor update. The user authorized 0.2.1 and 0.2.2 together, then 0.2.3 and 0.3 after collecting the original aircraft. Subsequent releases and milestone timelines remain recommendations, not authorization to implement.

| Release | Priority and scope |
|---|---|
| 0.2.0 — Living airport | Implemented: autonomous visiting aircraft, arrival/turnaround/departure animation, fees, capacity, traffic growth and offline catch-up. Initial visitor income panel and backward-compatible saves. |
| 0.2.0 Overhead — Graphics correction | Implemented: overhead concept A, full visible runway, marked apron and taxiways, original aircraft planforms and building art. Simulation unchanged; supersedes the side-on Panorama patch. |
| 0.2.1 — Facility income | Implemented in combined 0.2.2: fuel station, café, parking, rental hangars and museum admissions; unlocks and rates as documented above. |
| 0.2.2 — Income management | Implemented: multi-stream income breakdown, seven-day daily statistics, estimated upgrade payback periods, destination earnings and Passport sorting, Flight Board profitability and new-airport indicators. |
| 0.2.3 — Mobile experience | Implemented within 0.3.0: automatic portrait overview and panels, landscape preservation, filters, compact HUD, smoother movement and performance improvements. Numerical economy adjustments confined to new regional content and visiting progression. |
| 0.2.x — Pacing and polish | Incorporate playtest feedback; tune visitor frequency/capacity, passive revenue, investment paybacks, badge and scene visibility, and performance. Test new and existing saves plus multi-day offline catch-up. |
| 0.3 — Regional airport | Implemented in 0.3.0: 12 regional aircraft, runway 7–8, apron 9–10, regional terminal, maintenance center, regional arrivals, expanded board, special rotation, achievements and visual expansion. Prices and pace provisional. |
| 0.3.2 — Flight management | Implemented within 0.4.0: group-based and all-fleet bulk dispatch, route previews, independent group strategies and existing manual bonus. |
| 0.4.2 — Airport Evolution | Implemented. Facility artwork, land expansions, camera controls and upgrade comparisons. |
| 0.4.1 — Airport operations | Implemented: global/group auto-dispatch controls, owned stands, FIFO holding, reduced income, visitor independence and offline accrual. |
| 0.4 — World exploration | Implemented in 0.4.0: 466 airports in 104 countries/territories, interactive Passport map, country progress and new goals, route filters and richer events. |
| 0.5 — Aviation collection | Implemented in 0.5.0 with 16 models, specialized missions, searchable collection, a third heritage rotation and nine achievements. |
| 0.5.1–0.5.6 — Airport Economy | Implemented in 0.5.6. Three save slots, independent visitor rates, Airport Authority, passenger activity, additional shops, revised costs and playtest statistics. |
| 0.6.0 — Flight Board | Implemented. Full-screen ready list and dispatch controls. |
| 0.6.1 — Airport Transformation | Implemented. Visual growth, service traffic, long-runway routing and reduced motion. |
| 0.6.2–0.6.3 — Commercial airport | Implemented; certification, career tracking, commercial passenger/cargo facilities, expanded campus, 50 standard aircraft, timed deliveries and 700 airports. |
| 0.6.4 — International service | Implemented: 60 standard aircraft, 1,000 airports, international certification, Route Office, schedules, contracts and group preferences. |
| 0.6.5–0.6.8 — International airport | Introduce major passenger and cargo jets, long-haul routes measured in hours, larger terminals and gates, hotel/retail/cargo and visitor income, stronger automation and airport expansion. |
| 0.7 — Global hub and research | Introduce widebody and ultra-long-haul aircraft, freighters, experimental aircraft, research facilities/contracts, major infrastructure upgrades and staged prerequisites for spaceport development. |
| 0.8 — Spaceport | Add spaceport construction milestones, real-world spacecraft and civilian space opportunities, distinct facilities and long missions; validate the economy from a new and established save. |
| 0.9+ / 1.0 — Refinement | Expand the catalog, add recurring events and achievements, tune late-game progression, improve art, performance, accessibility and save reliability. Consider optional cloud saves as a separately scoped feature. |

**Illustrative player progression targets (normal play with regular idle catch-up; not release dates):** First session: purchase an additional aircraft and unlock or work toward initial passive modules; days 1–7: develop a local airport; weeks 2–4: regional airport; months 2–3: international airport; months 4–5: global hub and advanced research; around month 6: start working toward a spaceport. These milestones are hypotheses; use simulations and actual playtests to tune them, not hard-coded calendar locks. Preserve permanent progression, unlimited aircraft ownership, no operating expenses, real-world aircraft, visual-only weather, and uncapped offline earnings.

**Release gate:** Each release is playable and backward-compatible where feasible, verified with regression tests and scenario simulations before deployment, and documented here. Prefer smaller releases with user feedback between them. Avoid automatically changing numerical rules or implementing future roadmap items without user authorization.


