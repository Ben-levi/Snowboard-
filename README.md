# 🏔️ Snow Crew

A shared trip board for a group ski/snowboard trip to Andorra: one list, flights, weather and everyone's details in one place. The UI is in **Hebrew** (right-to-left); all strings live in [`src/i18n/he.js`](src/i18n/he.js).

At the top of every page:

- **Banner (באנר):** the manager's slides: a title, a line of text and a photo. They change every 6 seconds (not when the viewer has reduced motion on), can be swiped on phones, and pause under the mouse. The manager adds, edits, reorders and deletes them in the admin panel; photos are shrunk in the browser (≤1200 px, about 150-250 KB) and stored with the slide in Firestore, so no paid Storage is needed. After the manager's slides come six built-in photos of Pas de la Casa, Grau Roig and Grandvalira from Wikimedia Commons (`public/banner/`, listed with authors and licences in `public/banner/CREDITS.md` and `src/data/bannerPhotos.js`). Each is credited on its slide with a link to its Commons page. A manager slide without its own photo borrows one, and the manager can turn the built-in photos off.
- **Countdown:** a flip clock (days on the left, then hours, minutes, seconds) to the trip's start. It counts to 24 January 2027, 00:00 Israel time, until the manager sets another moment in the trip details ("ספירה לאחור עד").

The first page, **הטיול** (the trip), is everything the crew shares:

- **Trip header:** name, resort and dates, plus the logistics the admin fills in (lodging, meeting point, emergency contact, notes). Two chips show your next flight and how many list items are on you, and links jump to each section.
- **What's on me (מה עליי):** everything you still have to do, in one card. It shows the admin's items for everyone, split into 🛒 to buy and 📋 to arrange, which you tick for yourself. It also shows the shared-list items you took on, your groups (lesson group, room, car) with who else is in them, and the details you haven't filled in yet (phone, insurance).
- **Shared list (רשימה משותפת):** split into groups such as documents, apartment, car or shared gear. Anyone can add a group or an item, tick it off, tap "אני לוקח/ת" to take it on, or tap the item to add a note or hand it to someone else. Filters show everything, what's still open, or only what's on you.
- **Ski map (מפת המסלולים):** the Pas de la Casa sector of Grandvalira (its runs and lifts east of the Coma Blanca col, plus the town), drawn from the OpenStreetMap runs and lifts baked for the game, over a shaded relief with 100 m contour lines (`relief.png`, made at build time by `src/lib/relief.js`). Tap a run or lift for its name, level and length. Full screen adds zoom buttons and run names, and there's a link to grandvalira.com.
- **Weather (מזג האוויר באנדורה):** live conditions and a 7-day outlook for Pas de la Casa from [Open-Meteo](https://open-meteo.com) (free, no API key, refreshed every 30 minutes), plus the snow on the ground at the town's lowest point (the north-east end by the French border, ~2,050 m, found from the baked terrain and OSM buildings). That depth is Open-Meteo's model estimate, not a measuring station. The background snow follows the weather. Under it, snow-forecast.com's own widget gives a second 6-day forecast for mid-mountain, with a link to its full page.
- **Town map (מפת העיירה):** Pas de la Casa on OpenStreetMap's embedded map (streets, shops, hotels), with links to open it full screen, to Google Maps and, once the admin has filled in the lodging, to navigate there.
- **Webcams (מצלמות):** feratel's live player for the cameras at Pas de la Casa, Coll Blanc and Grau Roig (`src/data/webcams.js`), one at a time, with a button to open the camera's own page full screen. The player addresses are the embed links feratel publishes on each camera page.
- **Flights (טיסות):** add a flight number with its date and times. Everyone marks whether they're on it, and each flight shows a schedule-based status (in N days, today, in the air, done) and a **מעקב חי** link to the flight's live page on Flightradar24. The free ADS-B APIs don't allow browser requests, so live positions aren't pulled into the app.
- **Notes (פתקים):** short notes anyone can post, with the author and date. You can delete your own; the admin can pin or delete any note.
- **The crew (החבר׳ה):** each person's details: phone, flights, room, ski pass, rental and sizes (shoe, height, weight), insurance, instructor and personal notes. You edit your own; the admin can edit everyone's.

On phones the sections stack (weather and flights first). On wide screens, weather, flights and notes sit beside the list.

The second page, **מידע** (info), has the crew's groups (lessons, rooms, cars, each with its people and details) and the admin's info pages (getting there, ski pass, the apartment...). In those pages, web addresses and phone numbers can be tapped.

The background pages are **locked for the crew** until the admin opens them (Admin → "עמודים פתוחים לחבר׳ה"). A locked tab shows 🔒 and a "not yet" card. The admin always gets in. This lock is in the app only: `ride.html` can still be opened by its address.

- **My gear (הציוד שלי):** personal lists (what to buy, don't forget, packing from the gear catalog) and the 3D rider with each body part's gear.
- **Ranking (דירוג):** the gear leaderboard with podium and badges, plus everyone's gear and a "who has…?" search for borrowing.
- **Game (משחק):** the snowboard simulation (`ride.html`, below).
- **Requests (בקשות):** optional, and the tab only appears once someone has asked or been asked. Ask to borrow, and the owner lends or declines.
- **Admin (ניהול):** behind the trip's admin password.
  - **Reminders (תזכורות):** who still has what open. Each person has a WhatsApp button that opens a ready message to their phone (Israeli 05x numbers get 972), and there's one message for the crew's WhatsApp group.
  - **What everyone has to buy and arrange:** each item shows how many people ticked it.
  - **Groups and info pages:** create and edit them.
  - **Which pages are open:** lock or open each background page.
  - **Also:** trip details, banner, messages, people (instructor, lessons) and the password.

**Live site:** one trip (`src/lib/liveTrip.js`), opened straight from the site's link: no code, no password, no names or per-person pages. The shared list is read-only for everyone but the admin, notes are signed with a typed name, and the admin unlocks editing with the admin password (top button). In demo mode: join with a **trip code**. The live site holds one trip: `firestore.rules` blocks creating trips, so a code with no trip behind it shows "no trip with this code" (in demo mode a new code still asks for a trip name and an **admin password**, and the creator is logged in as admin). Others unlock admin mode from the profile menu. Share the invite link (`?trip=ALPS26`) from the profile menu.

**About the admin password:** only a SHA-256 hash of `CODE:password` is stored on the trip, and it is checked in the browser. That keeps friends out of the admin panel by accident, but it is not real security: anyone with the trip code can still write to the trip through Firestore. Trips created before passwords existed let the first person who opens the admin dialog set one.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for ranking/badges/status logic
```

Without Firebase config the app runs in **demo mode**. Data stays in your browser, and new trips come with 4 sample friends, trip details, flights, a shared list and notes so you can try everything (use "אני מישהו אחר" in the profile menu to switch people). The join screen also offers a ready-made **demo trip** (code `DEMO`) whose admin password is **`1234`**.

## Connect Firebase (so the crew shares one live list)

1. Create a project at <https://console.firebase.google.com> (the free Spark plan is plenty).
2. **Build → Authentication → Sign-in method** → enable **Anonymous**.
3. **Build → Firestore Database** → create a database (production mode).
4. **Firestore → Rules** → paste the contents of [`firestore.rules`](firestore.rules) → Publish. Paste them again whenever the file changes. Notes need the current rules to save their author (with older rules they're saved without one). Banner slides, groups and info pages need them at all: with older rules those stay empty, and saving one says the rules need updating.
5. **Project settings → Your apps → Web app (`</>`)** → register an app and copy its config values.
6. Locally: copy `.env.example` to `.env.local` and fill in the values.

## Deploy to GitHub Pages

1. Repo **Settings → Secrets and variables → Actions** → add the six `VITE_FIREBASE_*` values as repository secrets.
2. Repo **Settings → Pages** → Source: **GitHub Actions**.
3. Push to `main` (or run the "Deploy to GitHub Pages" workflow manually).
4. In Firebase **Authentication → Settings → Authorized domains**, add `<your-user>.github.io`.

The Firebase web config isn't secret (it ships to every browser). Access is controlled by `firestore.rules`.

## Photos on Cloudflare R2 (optional)

Banner photos can live in a Cloudflare R2 bucket instead of inside the database: sharper (up to 2000 px instead of 1200), and the trip data stays small. A small Cloudflare Worker ([`worker/`](worker)) takes the uploads and serves the photos; the slide keeps only the photo's address.

1. Cloudflare → **R2** → a bucket named `snow-crew-photos` (it already exists for this trip).
2. Cloudflare → **My Profile → API Tokens → Create Token** → template **Edit Cloudflare Workers**, your account → copy the token.
3. Repo **Settings → Secrets and variables → Actions** → add `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID` (Cloudflare → **Workers & Pages** → Account ID).
4. Push to `main`: the workflow tests and deploys the Worker, then builds the app with its address (`VITE_MEDIA_URL`).

Uploads need the app's anonymous Firebase sign-in (the Worker checks the ID token, as the rules do), are limited to 5 MB and must really be a JPEG, PNG or WebP. Photo addresses use random keys.

Without the secrets, in demo mode, or when an upload fails, photos are saved in the database as before, and photos saved either way keep showing. No rules change is needed: `firestore.rules` already accepts a short address as a slide image.

Locally: `npx wrangler dev --config worker/wrangler.toml --var FIREBASE_PROJECT_ID:<your project id>`, and `VITE_MEDIA_URL=http://localhost:8787` in `.env.local`.

## Project layout

```
src/i18n/he.js              every UI string (Hebrew)
src/data/gearCatalog.js     gear sections + items (ski / snowboard aware)
src/data/infoFields.js      trip details + personal details form fields
src/lib/admin.js            admin password hashing + session check
src/lib/groups.js           the shared list: groups, items, notes, who takes what
src/lib/teams.js            crew groups: lessons, rooms, cars
src/lib/infoPages.js        info pages + linkify (links and phone numbers)
src/lib/reminders.js        what's open per person, WhatsApp messages and links
src/lib/pages.js            which tabs are locked for the crew
src/lib/maps.js             town map (OpenStreetMap), Google Maps links, snow-forecast.com addresses
src/lib/flights.js          flight numbers, schedule status, live-tracking link
src/lib/tripInfo.js         trip dates, countdown, message order
src/lib/stats.js            owned count, readiness, badges, ranking
src/lib/store/              Firestore adapter + localStorage demo adapter (same interface)
src/lib/media.js            photo uploads to the R2 Worker (falls back to data URLs)
worker/                     Cloudflare Worker that stores and serves the photos in R2
src/components/RiderModel   the Blender-built rider (glTF) on a dark studio stage
src/components/Rider3D      fallback 3D rider made from primitives
src/components/RiderSpline  rider designed in Spline (optional, via VITE_SPLINE_SCENE)
src/components/RiderStage   picks Spline → rider model → built-in 3D → SVG, with fallbacks
tools/blender/              scripts that build the rider models
src/components/RiderFigure  the 2.5D parallax SVG rider (fallback + crew mini cards)
src/ride/                   the snowboard simulation (ride.html): terrain, physics, lifts, runs, HUD
tools/resort/               bakes real terrain + OpenStreetMap data for the simulation
src/components/HomeView     the first page: SharedList, WeatherCard, FlightsCard, NotesCard, PeopleCard
src/components/…            MyListsView, GearView, GearSection, ShoppingList, CrewView,
                            Leaderboard, RequestsInbox, AdminPanel, JoinScreen
```

## Ride: snowboard simulation of Pas de la Casa

`ride.html` (live at `…/Snowboard-/ride.html`) is a 3D snowboard simulation on the **real terrain of Pas de la Casa** (Grandvalira, Andorra). It's a separate page that shares only the rider model with the gear app.

- **The popular runs only**, curated from riders' guides (`src/ride/runs.js`):
  - **Green:** Pista Escola
  - **Blue:** Isards, Tubs, Camí de Pessons, Pastora
  - **Red:** Pista Llarga, Directa I, Montmalús, Moreto
  - **Black:** Mirador, Jordi Angles, Granota
  - **Boardercross:** the Boardercross Tubs course
  - Every other OSM piste stays as background groomed snow.
- **Made like the real thing** (`src/ride/grooming.js`, `PisteFurniture.jsx`, `Npcs.jsx`):
  - **Groomed and graded runs:** small bumps are smoothed out and the cross-slope is graded (cat-tracks like Pastora are cut level into the hillside). The boardercross gets rollers and banked berms.
  - **Piste furniture:** orange safety nets where the snow drops away, padded lift towers, start signs and snow guns.
  - **Other riders:** bot-driven riders out on the runs.
- **Graphics** (everything generated in code, no downloaded art besides the rider):
  - **Mountain light** (`src/ride/lightBake.js`, baked at build time): ridges cast shadows from a low morning sun, valleys and gullies get less sky light, and the ridge shape decides where rock breaks through. Everything standing on the mountain (trees, buildings, lifts, riders) is lit by the same bake (`atmosphere.js`).
  - **Sky and air** (`SkyDome.jsx`, `atmosphere.js`): a deep blue sky with a sun and drifting clouds; height fog fades distant slopes into exactly the sky colour behind them.
  - **Snow and rock** (`terrainMaterial.js`): powder with wind ripples, groomed pistes with corduroy and skiers' tracks, blue shade, glinting crystals near the camera, and dark rock outcrops with dusted ledges on steep faces and scoured ridges.
  - **Trees and boulders** (`natureGeometry.js`, `Nature.jsx`): snowy firs in three shapes with a detailed model nearby and a light one further away; boulders off-piste on steep ground.
  - **The village** (`villageGeometry.js`, `facadeMaterial.js`): Pas de la Casa from its OSM footprints, with stone ground floors, shop fronts, framed windows reflecting the sky (some lit), wooden balconies, and pitched snowy roofs with chimneys.
  - **Lifts and furniture** (`models.js`): tapered towers with sheave trains, terminals with streamlined hoods, six-seat chairs, gondola cabins, T-bars, fan snow guns, padded towers and orange safety nets.
  - **Phones** get the same world with lighter shaders, fewer trees and boulders, and nearer level-of-detail switches (`quality.js`).
- **Medals and ghost:**
  - **Target times:** a bot rides each run with the real physics. Its time is gold; silver is +12% and bronze +30%.
  - **Stars and unlocks:** medals give 1–3 stars. Reds unlock at 3 stars, blacks at 9 and the boardercross at 5.
  - **Ghost:** your best run is saved as a ghost (the gold bot run until you have one), with split times at every gate.
  - **Finish screen:** time, medal, stats, retry and next run.
- **Controls:**
  - **Desktop:** A/D or ←/→ to turn, W to tuck, S to brake, hold and release Space to ollie, R to restart, C to switch camera, M or Esc for the menu. A gamepad works too.
  - **Phone (default):** hold the left or right side of the screen to turn, swipe up to jump, swipe down to brake, two fingers to tuck. Tilt or a thumb stick can be picked in ⚙️ settings.
  - **Smoothing:** steering eases in and out through a critically damped spring, and rendering interpolates between physics steps.
  - **Camera:** rides on springs over smoothed ground.
  - **Steering assist:** on by default on phones, and toggleable in settings.
- **Physics** (`src/ride/physics.js`, unit tested):
  - gravity along the slope, snow friction and air drag
  - carving on the sidecut, and edge grip strong enough to hold a traverse
  - side-slip, skid braking
  - ollies, take-offs and landings
  - collisions with trees, towers, nets and buildings
  - steering is relative to the direction of travel, so riding switch still turns the way you press
- `?autopilot=1` lets the bot ride timed runs for you (debugging), and `?q=low|medium|high` forces a graphics preset.

### The resort data

`tools/resort/bake.mjs` bakes a resort (configured in `tools/resort/resorts/<id>.json`) into `public/resort/<id>/`:

| File | What | Source |
| --- | --- | --- |
| `height.bin`, `meta.json` | 1024×960 height grid, 7.2 m cells (7.4 × 6.9 km), lightly smoothed | [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Terrarium, z14) |
| `far.bin` | 30 km horizon grid | same, z11 |
| `features.json` | pistes (name, difficulty), lifts, buildings, roads, peaks | [OpenStreetMap](https://www.openstreetmap.org/copyright) via Overpass, © OpenStreetMap contributors (ODbL) |

```bash
npm run bake:resort                                        # terrain + OSM
node tools/resort/bake.mjs pas-de-la-casa --skip-osm       # terrain only
```

The **Bake resort** GitHub workflow (Actions → Bake resort → Run workflow) runs the same bake on GitHub's runners and commits the result. That's useful where Overpass isn't reachable.

`tools/resort/prepare.mjs` then does the heavy, never-changing work once, so phones only download and draw. It needs no network and runs automatically before `npm run dev` and `npm run build` (or `npm run prepare:resort`). Its outputs are gitignored:

| File | What |
| --- | --- |
| `terrain.bin.gz` | groomed heights (pistes smoothed, boardercross rollers and berms), delta encoded and gzipped: ~0.6 MB instead of 2 MB |
| `mask.png` | snow texture mask: pistes, roads, shade under trees |
| `relief.png` | grayscale shaded relief with contours for the home page ski map |
| `light.png`, `farlight.png` | baked sunlight (ridge shadows), sky light (valleys darker) and ridge shape, near and horizon grids |
| `world.json` | curated runs with gates and gold times, trees, boulders, piste poles, nets, pads, snow guns, signs |
| `bots.json` | the gold-medal bot's ghost for each run, fetched in the background once the menu is up |

The pure logic is in `src/ride/worldPrep.js` (with `raster.js` and `terrainCodec.js`), shared with the tests. `ride.html` preloads the big files so they download while the code loads.

Trees are placed procedurally, because OSM has no forest mapped here: below a ~2,250 m treeline, and off pistes, roads, buildings and lift lines. Peaks come out ~50 m lower than their mapped heights because the source elevation data is ~30 m resolution.

## The rider models

`public/models/rider-{snowboard,ski}.glb` (plus `-thumb.png` for the Crew cards) are generated in Blender from a CC0 base character. See [tools/blender/source/CREDITS.md](tools/blender/source/CREDITS.md). To tweak colors, pose or gear and rebuild:

```bash
python3 -m venv tools/blender/.venv && tools/blender/.venv/bin/pip install "bpy==4.5.*"
tools/blender/.venv/bin/python tools/blender/dress_rider.py --thumbs          # export models + thumbnails
tools/blender/.venv/bin/python tools/blender/dress_rider.py --render /tmp/r   # optional preview renders
```

Colors live in the `DARK` palette in `tools/blender/build_rider.py`. Parts are named after gear sections (`head-…`, `upper-…`, `hands-…`, `lower-…`, `feet-…`, `equipment-…`, `extras-…`), which is how taps map to the dropdowns.

## Design the rider in Spline

The app can show a rider designed in [Spline](https://spline.design) (a browser 3D design tool) instead of the built-in one. If the scene fails to load, the app falls back to the built-in rider automatically.

1. **Make the rider in Spline.** Remix a character from the [Spline Community](https://community.spline.design/), generate one with Spline's AI, or build your own. Give it a helmet, goggles, jacket, gloves, pants, boots, a board (or skis and poles) and a backpack.
2. **Name the parts** (objects or groups) after the gear sections, so taps open the right dropdown:

   | Name | Section |
   |---|---|
   | `head` | helmet, goggles, beanie, gaiter |
   | `upper` | jacket, layers |
   | `hands` | gloves |
   | `lower` | pants |
   | `feet` | boots, socks |
   | `equipment` | board / skis / poles |
   | `extras` | backpack |

   Child objects can use a prefix, like `head-helmet` or `equipment_board`. Give each part a **Mouse Down** event (a small bounce is nice) so Spline reports the click, and optionally a **Mouse Hover** event.
3. **Optional: show gear status in the scene.**
   - **Number variables** `head_status`, `upper_status`, `hands_status`, `lower_status`, `feet_status`, `equipment_status`, `extras_status`. The app sets them to 0 = not set, 1 = in progress, 2 = borrow, 3 = buy, 4 = sorted. Use Spline's *Variable Change* events to switch each part's material state.
   - **Or** name an object `head-tint` (etc.) and the app recolors it to the status color.
   - **Number variable `rider`:** 0 = snowboard, 1 = ski. Use it to show the board or the skis.
   - **String variable `name`:** the person's name, for a name tag.
4. **Export:** Export → Code → download the `.splinecode` file and put it in `public/rider.splinecode` (self-hosting avoids CORS issues). You can also copy the `https://prod.spline.design/…/scene.splinecode` URL instead.
5. **Point the app at it:**
   - Locally: set `VITE_SPLINE_SCENE=./rider.splinecode` (or the URL) in `.env.local`.
   - For GitHub Pages: add a repository **variable** (not a secret) called `VITE_SPLINE_SCENE`.

Under the figure, a row of section chips always shows each section's status, whether or not the scene uses the status variables.

## Design & 3D resources

Useful if you want to take the look further:

- **3D tooling (MCP servers for AI coding tools):** [threejs-devtools-mcp](https://github.com/DmitriyGolub/threejs-devtools-mcp) (inspect and tweak a live scene), [basementstudio/mcp-three](https://github.com/basementstudio/mcp-three) (turn `.glb` files into R3F JSX), [blender-mcp](https://github.com/ahujasid/blender-mcp) (drive Blender to model custom gear).
- **Free CC0 characters:** [Quaternius Ultimate Modular Men](https://quaternius.com/packs/ultimatemodularcharacters.html) and [Kenney Modular Characters](https://kenney.nl/assets/modular-characters), if you ever want a rigged, animated character instead of the hand-built one. (Ready Player Me shut down on Jan 31, 2026.)
- **Pro 3D design:** [Spline](https://spline.design) (see above). For AI-generated models: [Meshy](https://www.meshy.ai), [Tripo](https://www.tripo3d.ai), [Hyper3D Rodin](https://hyper3d.ai). Pro model marketplaces: Sketchfab, Fab, CGTrader.
- **UI components:** [21st.dev Magic MCP](https://github.com/21st-dev/magic-mcp) and a [shadcn/ui MCP](https://github.com/Jpisnice/shadcn-ui-mcp-server), for a Tailwind + shadcn redesign.
