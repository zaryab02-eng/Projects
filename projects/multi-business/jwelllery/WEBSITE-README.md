# Gauri Shankar Prasad Saraf & Santosh Kumar Jewellers: Website

Last updated: 8 Dec 2026 (scroll-driven hero ring, ring that "wears" the photo in the viewer, redesigned Home)

A black and gold jewellery website. Two pages:

| Page       | Route         | What it has                                                                                                                                                                               |
| ---------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home       | `/`           | Hero (tall, scroll-driven 3D ring), "The house" (our story), "Signature pieces" (3-4 pieces, picture and words side by side), "The showroom" (3 photos + words), "Explore the collection" |
| Collection | `/collection` | Category tabs, search bar, grid of all pieces with metal / purity / weight, full-screen photo viewer (zoom, swipe) where a 3D ring flies in and settles on the photo's corner             |

Built with **React + Vite + Tailwind CSS + React Router + GSAP** (with ScrollTrigger, free in the `gsap` package), **Three.js** (through `@react-three/fiber` and `@react-three/drei`) for the 3D, and **Lenis** for smooth scrolling.
Address: Ghantaghar, Gopi Gali, Bade Kajipur, Diwan Dayaram, Gorakhpur - 273005, Uttar Pradesh. Phone: 099565 62120.

## 1. Run it

```bash
npm install       # installs everything, including gsap, three, lenis and react-router-dom
npm run dev       # test on your computer (also reachable from your phone, see below)
npm run build     # makes /dist (must pass with no red errors)
npm run preview   # test the built site
```

**Test on your phone without hosting:** phone and computer on the same Wi-Fi, run `npm run dev`, then open the `Network:` address it prints (like `http://192.168.1.5:5173/`) in the phone's browser. This works because `vite.config.js` has `server: { host: true }`. If it does not open, allow Node.js through the computer's firewall.

## 2. How the 3D works (read this first)

3D jewels appear in exactly **two** places. Both are drawn by one transparent 3D canvas (`components/three/Floaters.jsx`) fixed over the whole page. It never blocks taps. Components leave a small "a jewel belongs here" note (`lib/slots.js`) and the layer draws the jewel there.

1. **The hero ring** (`JewelHero` in `Hero.jsx`). The Hero is a tall section (330 screen heights on a phone or computer) with a sticky screen inside. As you scroll through it, the ring grows from small to large, turns to show its stone, and on computers slides to the right and then the left of the screen while two short sentences appear beside it. It fades away at the end. All of this is `heroEval` in `Floaters.jsx`.
2. **The ring that "wears" the photo** (`JewelWear` in `Lightbox.jsx`). Only when a visitor taps a piece (in "Signature pieces" or the Collection), the photo grows to the viewer; then a small ring flies in diagonally from the bottom-left of the photo to its top-right corner, growing and spinning, and settles on the corner with a tiny wobble and a few sparkles. It flies in again for every photo the visitor swipes to. It fades away while the photo is zoomed in and when the viewer closes. This is `hookEval` in `Floaters.jsx`.

Nothing else on the site has a 3D jewel. Jewels always mean "this is a piece" or "this is the opening".

When nothing is on screen the layer stops drawing, so it costs nothing. There is no glow bubble behind the jewels (on purpose).

Which jewel is used:

| Place                    | Piece                                                                                                         | How                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Hero                     | `royal`                                                                                                       | `<JewelHero piece="royal" />` in `Hero.jsx`   |
| Photo viewer (any piece) | necklaces get `necklace`; everything else gets one of the 4 rings (always the same ring for the same product) | `pieceFor(product)` in `src/data/models3d.js` |

## 3. Folder map

```
gspsk-website/
├─ index.html              Title, description, fonts, JSON-LD (JewelryStore, address, phone)
├─ vite.config.js          Opens the dev server to your phone; puts the 3D code in its own file
├─ tailwind.config.js      ★ Colours (night, coal, smoke, gold, gold-light, gold-deep, cream) and fonts
├─ .env.example            Reserved for the admin app (Firebase) later. Not needed now
├─ public/
│  ├─ logo.png             ★ The GRS monogram (navbar, hero, loading screen). Add this file yourself
│  ├─ favicon.svg          Gold diamond (replace later with the monogram)
│  ├─ products/            ★ Real product photos go here
│  ├─ showroom/            ★ 3 showroom photos: showroom-1.jpg, showroom-2.jpg, showroom-3.jpg
│  └─ models/              ★ 3D files (.glb) for the jewels
└─ src/
   ├─ App.jsx              Routes and page layout (loading screen, page curtain, cursor, grain, progress line, 3D layer, Header + page + Footer), smooth scroll
   ├─ main.jsx             Starts the app with the router
   ├─ index.css            Global look, gold text, gold button, scroll animations, word reveals, photo shine, grain, cursor
   ├─ config/site.js       ★ Name, address, phone, WhatsApp number, map link
   ├─ data/
   │  ├─ products.js       ★ Categories and products (12 samples now)
   │  ├─ models3d.js       ★ The 5 3D pieces (name, file, starting angle, size), plus pieceFor() and seedOf()
   │  └─ showroom.js       ★ Words and photo paths for "The showroom"
   ├─ lib/
   │  ├─ gsap.js           Registers GSAP + ScrollTrigger once. Import { gsap, ScrollTrigger } from here
   │  ├─ lenis.js          Smooth scrolling. Also lockScroll / unlockScroll used by the loading screen and the photo viewer
   │  ├─ slots.js          Small list of "a jewel belongs here" notes left for the 3D layer
   │  ├─ intro.js          Loading screen timing (shows once per visit) so the Hero waits for it
   │  ├─ device.js         Small checks: reduced motion, mouse or touch, WebGL available
   │  ├─ catalog.js        The ONE place that supplies products to the pages (later: Firebase)
   │  └─ useReveal.js      Adds "is-in" when something scrolls into view
   ├─ pages/
   │  ├─ Home.jsx          Hero + About + Featured + Showroom + Explore
   │  └─ Collection.jsx    Title, category tabs + search (sticky), grid, viewer
   └─ components/
      ├─ Header.jsx        Logo + Home / Collection / Visit. Transparent on top of Home, solid elsewhere
      ├─ Hero.jsx          ★ Tall scroll-driven hero: opening sequence, halo and orbit line, the two scroll sentences, the ring's scroll story
      ├─ JewelSlot.jsx     JewelHero (hero ring) and JewelWear (the ring in the photo viewer) for the 3D layer
      ├─ FloatersMount.jsx Loads the 3D layer a moment after the page shows; skipped if the device has no WebGL
      ├─ ScrollProgress.jsx Hair-thin gold line at the top that fills as you scroll
      ├─ Loader.jsx        Logo and a gold line, then the screen lifts. Once per visit
      ├─ Transition.jsx    Dark curtain with a gold line when moving between Home and Collection
      ├─ Cursor.jsx        Gold dot and ring that follow the mouse (computers only)
      ├─ SplitReveal.jsx   Headings whose words rise out of a mask one by one
      ├─ Silk.jsx          The thin shiny gold silk waves (SVG, still). Used only in the Footer
      ├─ Reveal.jsx        Wrapper that fades and lifts content in on scroll
      ├─ ProductTile.jsx   One piece in the grid. Tilts toward the mouse, gold light and shine on hover
      ├─ Lightbox.jsx      ★ Full-screen viewer: photo grows out of its tile, swipe / arrows / keys, pinch and double-tap zoom, WhatsApp enquiry, and the ring that settles on the corner
      ├─ Placeholder.jsx   Quiet line drawing shown when a piece has no photo yet
      ├─ Footer.jsx        "Visit the showroom": address, phone, Open in Maps, copyright
      ├─ three/            The 3D code. Loaded only when needed, in its own file
      │  ├─ Floaters.jsx   ★ The page-wide 3D layer: hero ring path, ring fly-in path, fade, sparkles and shine
      │  └─ Studio.jsx     ★ Studio lighting, the shared diamond material, and the loader that centres and sizes any .glb
      └─ home/
         ├─ About.jsx      "The house": centred text + the four offerings row
         ├─ Featured.jsx   ★ Signature pieces: 3-4 rows, picture one side and words the other (alternating). Tapping opens the viewer
         ├─ Showroom.jsx   ★ "The showroom": words + 3 photos that drift at different speeds
         └─ Explore.jsx    "Explore every design": category list with counts, link to the Collection
```

**Files that were removed and must be deleted if they are still in your folder:** `src/components/three/HeroRing.jsx`, `src/components/three/ShowcaseScene.jsx`, `src/components/home/Showcase3D.jsx`, `src/components/home/Marquee.jsx`, `src/components/GoldDust.jsx`. They are no longer used. (The "Turn it. Look closer." spinning section was removed because it did nothing for a shop.)

## 4. Where to make changes

- **Business details:** `src/config/site.js`. The WhatsApp number is currently the same as the phone number. Change it if different.
- **Products and photos:** `src/data/products.js`. Copy photos into `public/products/`, then:

  ```js
  { id: "n1", name: "Temple Haar", category: "necklaces", metal: "gold", purity: "22K", weight: "38 g",
    description: "A long traditional haar with temple-style motifs.",
    featured: true,
    story: "One or two sentences shown beside it on the Home page.",
    images: ["/products/n1-a.jpg", "/products/n1-b.jpg", "/products/n1-c.jpg"] }
  ```

  - First image = cover. Two or more images: an "N photos" badge shows, the cover fades to the second photo on hover, and the viewer lets visitors swipe (phone) or use arrows / keyboard (computer).
  - In the viewer: double-tap (phone) or double-click (computer) zooms in and out; pinch also zooms. When zoomed, drag to move around the photo.
  - `featured: true` puts it on the Home page (use 3 or 4; only the first 4 are shown). `story` is the sentence beside it.
  - `purity` and `weight` are free text, shown as written. Leave out anything you do not want to show.
  - `metal` is `"gold"` or `"silver"`.

- **Categories (tabs on Collection, list on Home):** `categories` in the same file. A category appears only if at least one piece uses it.
- **Search:** matches the start of a word in the name, category, metal, purity and description (so "ring" finds Ring but not Earrings).
- **Links to a category:** `/collection?c=rings` opens the Collection with Rings selected.
- **Showroom block ("The showroom"):**
  - Words and photo paths: `src/data/showroom.js` (draft wording, show it to the owner first).
  - Photos: copy 3 files into `public/showroom/` named `showroom-1.jpg` (tall, 4:5), `showroom-2.jpg` (tall, 4:5), `showroom-3.jpg` (wide, 3:2). Under 300 KB each, at least 1000px wide.
  - Until a photo exists, a quiet drawing of an arched doorway shows in its place.
  - Photo drift speeds: `data-speed="3" / "7" / "4"` in `Showroom.jsx` (bigger = moves more). Captions show on computers only.
- **3D pieces (`src/data/models3d.js`):** these are decorative models, not the shop's own stock. To add one:
  1. Put a `.glb` file in `public/models/` (best under 1 MB; see "Making a 3D file light" below).
  2. Add an entry: `{ id: "x", name: "...", kind: "Ring", file: "/models/x.glb", rot: [0.7, 0, 0] }`.
  3. `rot` is the starting tilt `[x, y, z]` in radians. If the piece looks edge-on or sideways, change it (try `[0.7, 0, 0]`, `[1.1, 0, 0]`, `[0, 0, 0.6]`).
  4. Optional: `env: 2.4` makes a dark-looking metal brighter. `gems: false` keeps the file's own diamond material. `hookScale: 1.9` makes the ring in the viewer bigger (used for the thin necklace; it is still capped at 36% of the photo's width).
  5. To use it for products, add its id to the `RINGS` list in the same file (or change `pieceFor`). To use it in the hero, change `piece="royal"` in `Hero.jsx`.
  - **Diamonds:** every material that looks like a gem (named diamond / gem / stone, or see-through) is swapped for one bright, faceted material (`GEM` in `Studio.jsx`). This is cheap on phones and sparkles under the lights.
  - **Lighting:** `Studio` in `Studio.jsx`. The `Lightformer` lines are the soft light panels that gold reflects. More `intensity` = brighter reflections.
- **Hero ring (size, place, turning):** `heroEval` in `Floaters.jsx`. `base` is its full size. `sc = kf(p, [[0, 0.46], …])` is how big it is at each point of the scroll (`p` goes 0 to 1; 0.46 = small at the start, 1 = full size). `dx` / `dy` are where it sits (computers slide right then left; phones stay centred). `rotY: p * Math.PI * 2.3` is how many turns it makes. Its starting tilt is the `royal` piece's `rot` in `models3d.js`.
- **Hero length and words:** `h-[330svh]` in `Hero.jsx` is the scroll length (bigger = slower story). The two sentences are the `cap-a` and `cap-b` blocks (draft wording, show it to the owner first). Their timing is the `.fromTo(q(".cap-a"), …, 0.3)` lines at the bottom of the scroll timeline.
- **The ring in the photo viewer:** `hookEval` in `Floaters.jsx`.
  - Size: `clamp(r.width * 0.22, 44, phone ? 64 : 96)` (22% of the photo's width, minimum 44px, maximum 64px on phones and 96px on computers).
  - Where it rests: `rx` / `ry` (`size * 0.2` = how far inside the corner it sits; bigger number = further in).
  - Where it starts: `st.sx` / `st.sy` (just outside the photo's bottom-left corner).
  - How curved the path is: the `0.14` in `cx` / `cy` (0 = a straight line).
  - Speed: `T = 2000` (milliseconds). Start-up wait after the photo has grown: `delay` in `<JewelWear />` at the bottom of `Lightbox.jsx` (1.1 seconds).
- **Photo size in the viewer:** the `<img>` classes in `Lightbox.jsx`: `max-h-[80%] max-w-[78%]` (phones) and `md:max-h-[88%] md:max-w-[70%]` (computers). Make the numbers smaller for a smaller photo.
- **Sparkles and shine:** `Sparks` in `Floaters.jsx` (14 sparkles, about 1.3 s). The flash of extra shine on landing is `st.flash = 1`; the twinkle speed is `elapsedTime * 1.6`.
- **Making a 3D file light (for phones):** free models are often 5-25 MB. Compress with gltf-transform (needs Node):
  `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify-error 0.0008`
  The site already reads meshopt-compressed files. If a model has a display stand or unwanted parts, remove them first (Blender), or ask for help.
- **Text to replace (draft wording, show it to the owner first):**
  - Home "The house": `src/components/home/About.jsx` (heading, two paragraphs, the four offerings).
  - "The showroom": `src/data/showroom.js`.
  - Hero tagline: `tagline` in `src/config/site.js`. Hero line "Ghantaghar, Gopi Gali, Gorakhpur" and the two scroll sentences: `Hero.jsx`.
  - Collection page title: `pages/Collection.jsx`. Home section headings: `Featured.jsx`, `Explore.jsx`.
- **Logo:** `public/logo.png` (transparent background, at least 200px tall). Used in `Header.jsx`, `Hero.jsx` and `Loader.jsx`. If the file is missing, a gold diamond shows in the navbar and loading screen, and the hero simply leaves it out. On short phone screens the hero logo is hidden on purpose so everything fits. The name text beside the logo is the `<span className="hidden ... md:inline">` in `Header.jsx`; delete it if the monogram is enough.
- **Colours / fonts:** `tailwind.config.js` and the font link in `index.html` (Cormorant Garamond + Jost).
- **Silk waves (Footer only):** `src/components/Silk.jsx` (`lines` = how many; widths and opacity in `items`).
- **Hero opening speed and order:** the first timeline in `Hero.jsx`. Each line is `.from(target, { ... duration: N }, startTime)`. Bigger `duration` = slower; change `startTime` to reorder.
- **Signature pieces layout:** `Row` in `Featured.jsx` (pictures alternate left and right on computers; on phones each piece is a picture with its words below).
- **Loading screen:** `Loader.jsx`; length is `INTRO_SECONDS` in `src/lib/intro.js`. It shows once per visit (per browser tab). To see it again, close the tab and open the site again.
- **Page curtain:** `Transition.jsx` (durations in the two `.fromTo` / `.to` lines).
- **Smooth scrolling:** `src/lib/lenis.js` (`duration` = how long it glides; bigger = slower). Remove `<Smooth />` from `App.jsx` to turn it off.
- **Gold cursor, film grain, progress line:** `Cursor.jsx`, `.grain` in `index.css` (opacity 0.06), `ScrollProgress.jsx`. Remove `<Cursor />`, `<div className="grain" />` or `<ScrollProgress />` from `App.jsx` to turn each off.
- **Photo tilt and shine on tiles:** `ProductTile.jsx` (tilt amount is the `* 9` in `onMove`) and `.tilt`, `.shine-glow`, `.shine-sweep` in `index.css`.
- **Word-by-word headings:** wrap a heading in `<SplitReveal as="h2">…</SplitReveal>`. An element such as `<em className="gold-text">…</em>` rises as one piece.
- **Reduced motion:** visitors who turn on "reduce motion" in their device get no loading screen, no hero sequence, a still hero (one screen, ring in a fixed place, no scroll story), no smooth scroll, no cursor, no page curtain, and a ring that simply appears on the photo's corner (no flying, no sparkles).
- **No WebGL:** if a device cannot draw 3D, all jewels are simply left out. Nothing breaks.
- **Page title and search description:** `index.html`.

## 5. Design decisions (keep these when changing things)

- Black is the main colour. Gold is used sparingly: thin lines, small caps labels, the name, hover states.
- Silk waves appear only in the Footer, faint and still.
- On the Home page the big logo is in the Hero, so the navbar logo appears only after you scroll (no double logo).
- Motion is slow on purpose (long durations, soft easing). If something feels rushed, raise its `duration`.
- The Home page tells a story in order: hero, the house, signature pieces, the showroom, then the full range. The full range lives on the Collection page.
- **Jewels follow a rule:** one big ring in the Hero (scroll-driven), and one small ring that settles on the corner of a photo when a visitor taps a piece. No jewels anywhere else. Jewels are never automatic decoration in the Collection grid or in the Signature pieces list, never inside text, and have no glow bubble behind them.
- The ring in the viewer must always look small and worn: about 22% of the photo's width, capped at 64px on phones and 96px on computers.
- The photo in the viewer must never fill the whole screen on phones (about 78% of the width), so the ring and the details always have room.
- No cards or shadows: photos sit directly on black with the name and details underneath.
- No prices on the site (jewellery prices change daily). Visitors enquire on WhatsApp from the viewer.
- Phone number and address appear once, in the Footer. The only other contact is the WhatsApp button in the viewer.
- The shop's real products are normal photos. The 3D rings are decoration: they are not the shop's own stock and are never presented as such.
- 3D is heavy, so it is loaded late and only when needed: the 3D code is a separate file, models load when a slot is near, and drawing pauses when nothing is on screen. Keep each model under about 1 MB.
- The page behind the photo viewer and the loading screen is frozen (`lockScroll` in `lib/lenis.js`). Use the same two functions for any new full-screen overlay.
- Layers (z-index): navbar 40, photo viewer 50, 3D layer 60 (above the viewer so the ring is visible there), page curtain 95, loading screen 100, cursor 120.
- Spacing: sections use `py-28 md:py-44` (About uses `py-32 md:py-52`), content width `max-w-[1200px]`, side padding `px-6 md:px-10`. Keep new sections to the same rhythm.
- Photo tips: 4:5 portrait covers, dark or neutral background, at least 1000px wide, under 300 KB each.

## 6. Putting it online (Cloudflare Pages)

Same steps as the Natusz website: GitHub, Cloudflare Pages, Framework **Vite**, build `npm run build`, output `dist`,
Root directory = this folder's name if it shares a repo. Add `NODE_VERSION` = `20`. No other variables are needed yet.
Cloudflare Pages serves `index.html` for `/collection`, so refreshing that page works. (Do not add a `404.html` file.)
`.glb` files in `public/models/` are served as they are. The 3D code (about 300 KB compressed) downloads only when the page needs it.
This site has no build-time pre-rendering yet. If Google visibility matters later, add `vite-react-ssg` as on the Natusz site.
Use **Build watch paths** so other projects in the same repo do not rebuild with it.

## 7. Admin app connection (planned, not built yet)

Pages read products only through `src/lib/catalog.js`, so connecting to the shared admin app later changes mostly that file.
The 3D pieces and the showroom block are not products and stay in `src/data/models3d.js` and `src/data/showroom.js`.
Decide first:

- The admin app saves ONE `image` per product. This site needs a list `images`, plus `purity`, `weight`, `featured`, `story`.
  The admin Product form and the data format (`ADMIN-README.md` section 3) need those fields first. Keep `image` and add the new
  fields, so the Natusz website keeps working.
- The 3D ring is chosen from the product's `category` and `id` (`pieceFor` in `models3d.js`), so no new admin field is needed for it.
- New site id `gspsk`, owner login and `users/{uid}` document as in `ADMIN-README.md` section 5.

## 8. Troubleshooting

- **`Failed to resolve import "gsap"` (or `"three"`, `"@react-three/fiber"`, `"@react-three/drei"`, `"lenis"`, `"react-router-dom"`):** that package is not installed in your folder. Run `npm install` in the project folder, then stop (`Ctrl + C`) and run `npm run dev` again. This happens when you copy files but keep an old `package.json`; copy the new `package.json` too and run `npm install`. If it still fails: `npm install lenis three@0.169.0 @react-three/fiber@8 @react-three/drei@9`.
- **Blank page or "module not found":** run `npm install` again, then `npm run dev`. Also make sure the removed files listed under the folder map (section 3) are deleted, and that nothing still imports them (`Marquee`, `Showcase3D`, `GoldDust`, `JewelSlot`, `JewelChapter`, `JewelHook`).
- **Photo not showing:** the path must start with `/products/` (or `/showroom/`) and match the file name exactly (capital letters count).
- **Logo not showing:** the file must be exactly `public/logo.png`. In the Hero and loading screen the logo is left out or replaced by a diamond when the file is missing; in the navbar a gold diamond shows.
- **A change does not show:** save the file; if it still does not, stop the terminal (`Ctrl + C`) and run `npm run dev` again.
- **The hero ring is missing:** open the browser console. If the device has no WebGL it is hidden on purpose. Otherwise check that `public/models/royal-ring.glb` exists and the name matches `models3d.js` exactly. The ring appears about a second after the loading screen lifts.
- **No ring appears on the photo in the viewer:** it appears about 1.1 seconds after the photo has grown. Check that the `.glb` files are in `public/models/`, and that the 3D layer is above the viewer (`zIndex: 60` in `Floaters.jsx`, the viewer is `z-50`).
- **The ring in the viewer is too big, too small or lands in the wrong spot:** see "The ring in the photo viewer" in section 4 (`hookEval`).
- **The photo in the viewer is too big or too small:** see "Photo size in the viewer" in section 4.
- **A 3D piece looks edge-on, sideways or upside down:** change its `rot` in `src/data/models3d.js` (see section 4).
- **A 3D piece looks too dark:** add `env: 2.4` to its entry in `models3d.js`. Diamonds look black or flat: check the material is named diamond / gem / stone in the model, or it will keep its own look.
- **A 3D model is slow to load or phones struggle:** the file is too heavy. Compress it (section 4, "Making a 3D file light").
- **The hero feels too long or too short to scroll:** change `h-[330svh]` in `Hero.jsx`.
- **Hero words overlap the ring on a small phone:** the words sit at `bottom-[14%]` in `Hero.jsx`; lower the number or shorten the sentences.
- **Scrolling feels too floaty or slow:** lower `duration` in `src/lib/lenis.js`, or remove `<Smooth />` from `App.jsx`.
- **Page does not scroll after closing the photo viewer or the loading screen:** `unlockScroll()` was not called. Every `lockScroll()` needs a matching `unlockScroll()` (see `Lightbox.jsx`).
- **The native cursor is gone:** that is the gold cursor (computers only). Remove `<Cursor />` from `App.jsx` to get the normal one back.
- **Home pictures or text stay invisible:** make sure `src/index.css` still has the "scroll animations" and "headings that rise word by word" blocks and that `Reveal.jsx`, `SplitReveal.jsx` and `useReveal.js` exist.
- **Showroom shows drawings instead of photos:** the files are not in `public/showroom/` or the names differ from `src/data/showroom.js`.
- **Fonts look plain:** they load from Google Fonts, so internet is needed.
- **`/collection` gives "not found" online:** remove any `404.html` file from `public/` so Cloudflare uses its single-page mode.
