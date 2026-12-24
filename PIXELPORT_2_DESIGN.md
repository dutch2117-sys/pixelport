# Pixelport 2 · Airport Empire

## 2.0.5 · Municipal airports

After qualifying two local fields and meeting all current expansion goals, choose up to two municipal sites from Ames, Ottumwa, Burlington, Fort Dodge and Mason City. Prices are 350,000 and 550,000 AC plus the normal 23,000 reserve. Full headquarters can expand again for 125,000 AC over ten minutes. Municipal departures have 40% higher base fares. Level four opening facilities allow eight stands and four more aircraft models. Owned destinations must support the aircraft runway level.

## 2.0.4 · Scheduled routes

Flights → Scheduled routes assigns a parked plane to an open owned link. Service starts immediately, reserves both directions, pays the 20% network bonus and repeats after one minute on the ground even offline with auto off. Stopping allows the current trip to finish. Stop service before transferring the plane.

## 2.0.3 · Headquarters and transfers

Each region supports three local airports. The twelve Iowa properties share one region. Existing companies keep all their fields and receive sufficient HQ capacity. New companies start with two slots. After purchasing a second airport, upgrade HQ in Network for 35,000 AC and two minutes to open the third slot. The original airport hosts the HQ office. Future tiers and regions will use additional capacity levels.

Fleet supports free transfers of grounded aircraft to an open owned airport within range with a compatible runway, hangar and available stand. A transfer reserves the stand, preserves aircraft history and earns no flight income. Travel continues offline.

## 2.0.2 · Iowa expansion

Network → Market lists unowned local properties with distances, price and treasury shortfall. All 12 are starter choices. Pella, Newton and Oskaloosa retain list prices. The additions are Fairfield, Marshalltown, Monticello, Muscatine, Clinton, Keokuk, Iowa City, Spencer and Davenport. These are local-tier game sites. One unsold addition receives 15% off, recalculated after purchases and at midnight UTC. The player must retain 23,000 AC after purchase. Existing per-field qualification and six-plane capacity remain unchanged. The Network view keeps live builder timers, per-field automation and ready counts, plus total ready across all airports. Coverage includes a 12-field save, 72 aircraft, all 132 directed connections and 24-hour simulation parity.

## 2.0.1.1 · Local Aviation

The Network status release already used 2.0.1. This follow-up covers the original Local Aviation milestone. Eight aircraft are available including the Piper J-3 Cub and DHC-6 Twin Otter. Local capacity remains six. A three-level fuel station earns 450 AC per level per completed visitor and requires a tower. Visiting models vary by runway. Company shows the local visitor countdown and payment breakdown. Each field independently targets highest AC/hr, new network-wide destinations, owned fields or shortest trips. Choose at the bottom of Flights and check the setting in Network. Existing saves default to highest AC/hr with no fuel station. No changes to existing flight payouts.

## 2.0.1 · Network status

Every owned site shows ready aircraft out of total fleet, plus the current project and remaining time or an idle construction status. Timers update in place. Playtest feedback: the player enjoys the added involvement for now. Watch for repetitive checking and airport switching as more sites open. Prefer making status visible before adding more management chores.

## 2.0.0 · First playable build · December 23, 2026

[Play Airport Empire](https://dutch2117-sys.github.io/pixelport/v2/) · [Play Classic](https://dutch2117-sys.github.io/pixelport/)

Classic remains available at the root. Its saved airports remain independent. The new engine owns its company state. It shares the location and aircraft catalog, drawing functions and artwork with Classic. The v2 page uses a base URL pointing to the repository root for these assets. Run the site from the repository root.

### Live scope

- Form a company with a name, emblem and fleet color. Pick Pella, Oskaloosa or Newton as the first local site. These are gameplay classifications and the region is a pilot market.
- Start with 25,000 AC. Build the strip, terminal, apron and hangar in any order for 13,000 AC over 80 seconds. Optional spending unlocks after buying the first Cessna. Opening projects finish offline.
- Each field has a private fleet, one builder, local receipts and flight history. Hangar and apron capacity grow from two to six planes. Six light aircraft become available through runway and hangar upgrades.
- The first board emphasizes nearby flights. Later boards rotate every 30 minutes. Flight quotes cover a round trip. Individual dispatch earns 5% extra. Batch and automatic departures use standard pay. Initial auto wait is 15 minutes, with crew upgrades and a per-field switch. The café earns every minute and the tower enables visits every three minutes. The engine settles earnings across all fields.
- The Company screen tracks network Passport results and local income. Each site needs 12 flights, five destinations and two aircraft before the next acquisition. Additional sites cost 65,000 and 130,000 AC. Keep 23,000 AC available after purchase. That check leaves opening funds in the shared balance, without earmarking them.
- Owned fields with all four opening projects and sufficient runway are eligible for direct service. One active network round trip per pair in either direction, with a 20% same-region premium. Manual and network bonuses add. An acquisition cannot cancel a trip already underway.
- Three independent local browser slots under pixelport-empire-v2-1 through -3, one previous snapshot per slot and JSON export. No Classic migration. No import or cloud sync yet. The browser must retain site data. Use one active window per company.

### Approved network direction

Permanent multiple properties per tier across countries. Each starts largely undeveloped with a fixed maximum classification. Continental and regional licenses, neighboring discounts and reachability. Headquarters expands management capacity. Purchases unlocked by requirements with optional rotating discounts. Hard route caps, aircraft eligibility at both ends, owned destinations always available subject to restrictions, scheduled services later, variable network premiums from 20 to 35% by geography and hub status. Configurable airport managers. See the network decisions in GAME_MEMORY.md.

### Next development

Evaluate first payouts and second-site pacing before expanding. Next priorities include additional locations and layouts, transfers, airport compatibility data, regional licensing, headquarters and managers. Larger aircraft, military and historical fields, partnerships and spaceports remain future work. This pilot only sells light aircraft. Outside the three pilot sites, destination eligibility currently uses range. Detailed operating specifications and worldwide acquisitions are pending. Prototype prices, thresholds, color choices, local class limits and storage implementation are test values.

### Verification

Run `node v2/test.cjs` from the repository root with @napi-rs/canvas available. Use SHOTS=1 to render sample fields to /tmp. The harness loads the page scripts in order with simulated controls and canvas artwork. It checks opening purchases, saved cash, payout idempotence, expansion, route occupancy, offline equivalence, 180-day catch-up and capacity. Real iPhone layout and performance still require playtesting.
