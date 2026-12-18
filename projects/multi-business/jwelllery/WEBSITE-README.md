# Gauri Shankar Prasad Saraf & Santosh Kumar Jewellers: Website

[Open the showroom demo](https://jwelllery-rho.vercel.app/)

Browse the collection, open a sample piece, and try the 3D viewer. The enquiry action includes the selected item in the WhatsApp message. This is a showroom demo with sample content, not a checkout or a live owner-admin integration.

**Stack:** React, Vite, Tailwind CSS, GSAP, and React Three Fiber. See Run it below to start the site locally.


Last updated 14 Dec 2026 (mobile scrolling and product viewer transitions, business logo)

A black and gold jewellery website. Two pages:

| Page       | Route         | What it has                                                                                                                                                                                                                                                                                                      |
| ---------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home       | `/`           | Hero (tall, scroll-driven 3D engagement ring), "The house" (our story), "Signature pieces" (a pinned scroll story: one arch-framed piece per screen, 3-4 pieces), "The showroom" (swipeable strip of 3 arched photos + words), "Explore the collection"                                                          |
| Collection | `/collection` | Category tabs with a sliding gold underline, search bar, a staggered gallery of all pieces with metal / purity / weight (pieces glide to their new places when you filter), full-screen photo viewer (zoom, swipe) that opens with a circular reveal from the tapped piece, with a 3D ring on the photo's corner |

Built with **React + Vite + Tailwind CSS + React Router + GSAP** (with ScrollTrigger and Flip, both free in the `gsap` package), **Three.js** (through `@react-three/fiber` and `@react-three/drei`) for the 3D, and **Lenis** for smooth scrolling.
Address: Ghantaghar, Gopi Gali, Bade Kajipur, Diwan Dayaram, Gorakhpur - 273005, Uttar Pradesh. Phone: 099565 62120.
Hosted on **Vercel** (see section 6).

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

1. **The hero ring** (`JewelHero` in `Hero.jsx`). It is the **engagement ring**. The Hero is a tall section (295svh, just under three screens) with a sticky screen inside. As you scroll through it, the ring grows from small to large, turns to show its stone, and on computers slides to the right and then the left of the screen while two short sentences appear beside it. It fades away at the end. All of this is `heroEval` in `Floaters.jsx`.
2. **The ring that "wears" the photo** (`JewelWear` in `Lightbox.jsx`). Only when a visitor taps a piece (in "Signature pieces" or the Collection). The viewer opens (see below); after about 0.45 seconds on desktop or 0.65 seconds on touch devices a small ring flies in diagonally from the bottom-left of the photo to its top-right corner, growing and spinning (about 1.05 seconds), and settles on the corner with a tiny wobble and a few sparkles. It flies in again for every photo the visitor swipes to. It fades away while the photo is zoomed in and when the viewer closes. This is `hookEval` in `Floaters.jsx`.

**How the photo viewer opens (Lightbox.jsx)**

On narrow screens (below 768px) and devices with a coarse pointer, the backdrop fades in without blur. The photo moves and scales over 0.52 seconds. Ring setup starts after 0.65 seconds.

On desktop with a mouse, a thin gold ring pulses out from the tapped piece; the dark viewer opens as a circle growing from that spot (about 0.74 seconds); the photo flies from its tile (or the arch in Signature pieces) into the viewer (about 0.82 seconds, with a slight turn that straightens out); one soft shine crosses it as it lands; the name, details and button rise in one after another. Closing plays it in reverse (the photo flies back, the dark circle shrinks into the piece). Pieces without a photo (the drawing) rise and settle instead of flying.

Nothing else on the site has a 3D jewel. Jewels always mean "this is a piece" or "this is the opening".

When nothing is on screen the layer stops drawing, so it costs nothing. There is no glow bubble behind the jewels (on purpose).

Which jewel is used:

| Place                    | Piece                                                                                                         | How                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Hero                     | `engagement`                                                                                                  | `<JewelHero piece="engagement" />` in `Hero.jsx` |
| Photo viewer (any piece) | necklaces get `necklace`; everything else gets one of the 4 rings (always the same ring for the same product) | `pieceFor(product)` in `src/data/models3d.js`    |

(`royal` is no longer used in the hero. It stays in `models3d.js` and is still one of the 4 rings that can land on a photo in the viewer.)

## 3. Folder map

```
gspsk-website/
├─ index.html              Title, description, fonts, JSON-LD (JewelryStore, address, phone)
├─ vercel.json             ★ Makes Vercel open index.html for every address, so refreshing /collection works. Keep it in the project root
├─ vite.config.js          Opens the dev server to your phone; puts the 3D code in its own file
├─ tailwind.config.js      ★ Colours (night, coal, smoke, gold, gold-light, gold-deep, cream) and fonts
├─ .env.example            Reserved for the admin app (Firebase) later. Not needed now
├─ public/
│  ├─ logo.png             ★ Business logo, ring placeholder, browser and touch icons
│  ├─ products/            ★ Real product photos go here
│  ├─ showroom/            ★ 3 showroom photos: showroom-1.jpg, showroom-2.jpg, showroom-3.jpg
│  └─ models/              ★ 3D files (.glb) for the jewels
└─ src/
   ├─ App.jsx              Routes and page layout (loading screen, page curtain, cursor, grain, progress line, 3D layer, Header + page + Footer), smooth scroll, "every page starts at the top"
   ├─ main.jsx             Starts the app with the router
   ├─ index.css            ★ Global look, gold text, gold button, heading sizes (title-xl / title-lg / title-md), body text, scroll animations, word reveals, photo shine, grain, cursor
   ├─ config/site.js       ★ Name, address, phone, WhatsApp number, map link
   ├─ data/
   │  ├─ products.js       ★ Categories and products (12 samples now)
   │  ├─ models3d.js       ★ The 5 3D pieces (name, file, starting angle, size), plus pieceFor() and seedOf()
   │  └─ showroom.js       ★ Words and photo paths for "The showroom"
   ├─ lib/
   │  ├─ gsap.js           Registers GSAP + ScrollTrigger once. Import { gsap, ScrollTrigger } from here
   │  ├─ lenis.js          Smooth scrolling. scrollToTop (instant), scrollToTopSmooth (glide), scrollToY (glide to a pixel position, used by the dots in Signature pieces), scrollToTarget, and lockScroll / unlockScroll used by the loading screen and the photo viewer
   │  ├─ slots.js          Small list of "a jewel belongs here" notes left for the 3D layer
   │  ├─ intro.js          Loading screen timing (shows once per visit) so the Hero waits for it
   │  ├─ device.js         Small checks: reduced motion, mouse or touch, WebGL available
   │  ├─ catalog.js        The ONE place that supplies products to the pages (later: Firebase)
   │  ├─ preload.js        Starts downloading a piece's photos when a visitor hovers or touches it, so the viewer opens with the picture ready
   │  └─ useReveal.js      Adds "is-in" when something scrolls into view (starts a little before it is visible)
   ├─ pages/
   │  ├─ Home.jsx          Hero + About + Featured + Showroom + Explore
   │  └─ Collection.jsx    ★ Title, category tabs with sliding underline + search (sticky), staggered gallery, gliding filter (GSAP Flip), rolling piece count, viewer
   └─ components/
      ├─ Header.jsx        Logo + Home / Collection / Visit. Transparent on top of Home, solid elsewhere. Home and Collection glide to the top (also when you are already on that page); Visit glides to the top of the footer
      ├─ Hero.jsx          ★ Tall scroll-driven hero: opening sequence, halo and orbit line, the two scroll sentences, the ring's scroll story
      ├─ JewelSlot.jsx     JewelHero (hero ring) and JewelWear (the ring in the photo viewer) for the 3D layer
      ├─ FloatersMount.jsx Loads the shared 3D layer on first use with WebGL2
      ├─ ScrollProgress.jsx Hair-thin gold line at the top that fills as you scroll
      ├─ Loader.jsx        Logo and a gold line, then the screen lifts. Once per visit
      ├─ Transition.jsx    Dark curtain with a gold line when moving between Home and Collection
      ├─ Cursor.jsx        Gold dot and ring that follow the mouse (computers only)
      ├─ SplitReveal.jsx   Headings whose words rise out of a mask one by one
      ├─ Silk.jsx          The thin shiny gold silk waves (SVG, still). Used only in the Footer
      ├─ Reveal.jsx        Wrapper that fades and lifts content in on scroll
      ├─ ProductTile.jsx   One piece in the Collection gallery. Reveals in column order, its picture drifts inside the frame while you scroll, tilts toward the mouse, gold light and shine on hover, preloads its photos on hover / touch
      ├─ Lightbox.jsx      ★ Full-screen viewer: circular reveal from the tapped piece, photo flies out of its tile, swipe / arrows / keys, pinch and double-tap zoom, WhatsApp enquiry, and the ring that settles on the corner
      ├─ Placeholder.jsx   Quiet line drawing shown when a piece has no photo yet
      ├─ Footer.jsx        "Visit the showroom": address, phone, Open in Maps, copyright
      ├─ three/            The 3D code. Loaded only when needed, in its own file
      │  ├─ Floaters.jsx   ★ The page-wide 3D layer: hero ring path, ring fly-in path, fade, sparkles and shine
      │  └─ Studio.jsx     ★ Studio lighting, the shared diamond material, and the loader that centres and sizes any .glb
      └─ home/
         ├─ About.jsx      "The house": centred text + the four offerings row
         ├─ Featured.jsx   ★ Signature pieces: a pinned scroll story, one arch-framed piece per screen (photo wipes, name rises, counter and dots). Tapping a piece opens the viewer
         ├─ Showroom.jsx   ★ "The showroom": words + a swipeable strip of 3 arched photos that slide inside their frames, and a "Come in" doorway card at the end
         └─ Explore.jsx    "Explore every design": category list with counts, link to the Collection
```

**Files that were removed and must be deleted if they are still in your folder:** `src/components/three/HeroRing.jsx`, `src/components/three/ShowcaseScene.jsx`, `src/components/home/Showcase3D.jsx`, `src/components/home/Marquee.jsx`, `src/components/GoldDust.jsx`. They are no longer used. (The "Turn it. Look closer." spinning section was removed because it did nothing for a shop.)

## 4. Where to make changes

The 12 sample designs use AI-generated illustrations in `public/products/samples/`. Each has one WebP named for the design. The Sample label follows this path. For verified stock, place real photographs directly under `public/products/` and replace the `images` paths and sample details in `src/data/products.js`.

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
  - `featured: true` puts it on the Home page in "Signature pieces" (use 3 or 4; only the first 4 are shown). `story` is the sentence shown with it (on phones it is cut to 2 lines, so keep it short and put the best words first).
  - `purity` and `weight` are free text, shown as written. Leave out anything you do not want to show.
  - `metal` is `"gold"` or `"silver"`.
  - Photos load faster when they are small: under 300 KB each. The first 6 tiles in the Collection and the first 2 Signature pieces load at once; the rest load as the visitor nears them. A piece's photos also start downloading when the visitor hovers or touches it (`lib/preload.js`).
  - Cover photos in Signature pieces are shown in an arch (4:5 portrait), so keep the subject in the middle and away from the very top corners. In the Collection, covers drift slightly inside their frames while you scroll, so leave some space around the subject.

- **Categories (tabs on Collection, list on Home):** `categories` in the same file. A category appears only if at least one piece uses it. The tabs show how many pieces each has.
- **Search:** each term matches a word prefix in the name, category, metal, purity, weight or description (so "ring" finds Ring but not Earrings).
- **Links to a category:** `/collection?c=rings` opens the Collection with Rings selected.
- **Collection gallery:** `pages/Collection.jsx` and `ProductTile.jsx`.
  - Gliding filter: all pieces are always on the page; the ones that do not match are hidden. When a category, the search or Clear changes, GSAP **Flip** (`capture()` and the `Flip.from(...)` call) makes the remaining pieces glide to their new places, new ones fade in and leaving ones fade out. Speed: `duration: 0.62` and `stagger: 0.03`; fade-in `delay: 0.12`. Flip is loaded on its own at the top of the file; if it ever fails to load, the pieces simply change without gliding.
  - **Grid layout.** The gallery shows two columns below 768px, three from 768px, and four from 1024px. In `Collection.jsx`, `offset(i)` lowers every other column in the two- and four-column layouts and only the middle column in the three-column layout. To align all cards, return an empty string from `offset(i)`.
  - Picture drift: the `parallax` effect sets `--py` on each tile; the strength is `calc(var(--py, 0) * -4%)` and `scale(1.09)` in `ProductTile.jsx` (keep the scale at least 2 x the percentage + 1 so edges never show).
  - Sliding underline: `moveIndicator` (`duration: 0.44`). On phones the tab row also scrolls to centre the chosen tab.
  - Rolling count: `count` ref (`duration: 0.38`).
  - **Reveal timing.** In `ProductTile.jsx`, the delay increases in 75 ms steps and resets every four pieces on desktop (`lg`) and every three pieces on smaller screens.
  - With "reduce motion": no gliding, no drift, no rolling number.
- **Signature pieces (the scroll story):** `Featured.jsx`.
  - How it works: the section is tall with a sticky screen inside (like the Hero). All pieces sit on top of each other on that screen and the scroll swaps them: the photo of the old piece wipes upward, the new arch grows from the bottom, the name rises out of a mask, the details fade up one after another, the big outlined number slides across, and the gold arch outline appears. A counter and dots at the bottom show where you are; tapping a dot glides to that piece.
  - The first piece starts leaving almost at once when the section pins, so there is no dead scrolling before the first change (`OUT_FIRST = 0.1`).
  - Scroll length: `UNIT = 84` at the top of the file (screen heights x 100 per story step; bigger = slower story, smaller = quicker). Total height is `lengthOf(N, phone) * UNIT + 100` svh.
  - Timing (story steps): `IN = 0.42` (a piece coming in), `HOLD = 0.36` (standing still), `OUT = 0.3` (leaving), `OUT_FIRST = 0.1` (when the first piece starts leaving). The next piece starts coming in 0.14 before the old one has finished leaving, so pieces always overlap and never leave a blank gap. Keep that overlap if you change the numbers (`STEP = IN + HOLD + OUT - 0.14`).
  - Arch size: `w-[min(34svh,72vw)]` (phones) and `md:w-[min(48svh,34vw)]` (computers) on the `div` around the arch. Smaller numbers = smaller picture.
  - Which side the picture sits on (computers): pieces alternate left and right (`flip`). On phones the picture is above and the words below, centred.
  - On phones the story paragraph is cut to 2 lines and hidden on screens shorter than 640px; the "View photos / View piece" button is a small label on the photo (phones) and a full button (computers).
  - The first piece rises in when the section comes into view (the `scrollTrigger: st` tweens near the end of the effect).
  - Below 768px, `scrub` is 0.18 and the final hold is 0.21 story units so the showroom comes into view sooner. Larger screens use 0.65 and 0.55 respectively.
  - Visitors with "reduce motion" get a plain list: one piece after another, no pinning.
- **Showroom block ("The showroom"):** `Showroom.jsx`.
  - Words and photo paths: `src/data/showroom.js` (draft wording, show it to the owner first). `linkText` is the label on the last "Come in" doorway card (it links to the footer).
  - Photos: copy 3 files into `public/showroom/` named `showroom-1.jpg` (tall, 4:5), `showroom-2.jpg` (tall, 4:5), `showroom-3.jpg` (wide, 3:2). Under 300 KB each, at least 1000px wide. Each is shown in an arch, so keep the subject in the middle.
  - Vite reads the showroom folder when it starts. Restart the development server or rebuild after adding files. Missing photos use an arched doorway drawing.
  - How it works: a sideways strip. Phones swipe it (it snaps one photo at a time); computers drag it with the mouse or scroll sideways on a trackpad. The photo in the centre is full size and the others shrink and dim a little; each picture slides slightly inside its arch as you move. A gold line shows how far along you are, and the "Swipe →" hint disappears after the first move.
  - Card sizes: `widthClass` on each `<Card />` (tall cards `w-[74vw] sm:w-[52vw] md:w-[32vw] lg:w-[24rem]`, wide card larger). Vertical stagger: `offsetClass` (`mt-10 md:mt-16` on the second card).
  - Strength of the effects: in the `update` function, `0.045` (how much the others shrink), `0.21` (how much they dim), `-6%` in the photo's `translate3d` (how far pictures slide). Set them to 0 to turn them off.
  - Captions show on every device (small number + line + caption).
  - Cards rise in one by one when the strip comes into view (`gsap.from(... stagger: 0.12)`).
- **3D pieces (`src/data/models3d.js`):** these are decorative models, not the shop's own stock. To add one:
  1. Put a `.glb` file in `public/models/` (best under 1 MB; see "Making a 3D file light" below).
  2. Add an entry: `{ id: "x", name: "...", kind: "Ring", file: "/models/x.glb", rot: [0.7, 0, 0] }`.
  3. `rot` is the starting tilt `[x, y, z]` in radians. If the piece looks edge-on or sideways, change it (try `[0.7, 0, 0]`, `[1.1, 0, 0]`, `[0, 0, 0.6]`).
  4. Optional: `env: 2.4` makes a dark-looking metal brighter. `gems: false` keeps the file's own diamond material. `hookScale: 1.9` makes the ring in the viewer bigger (used for the thin necklace; it is still capped at 36% of the photo's width).
  5. To use it for products, add its id to the `RINGS` list in the same file (or change `pieceFor`). To use it in the hero, change `piece="engagement"` in `Hero.jsx` (currently the engagement ring; its starting tilt is the `engagement` piece's `rot` in `models3d.js`).
  - **Diamonds:** every material that looks like a gem (named diamond / gem / stone, or see-through) is swapped for one bright, faceted material (`GEM` in `Studio.jsx`). This is cheap on phones and sparkles under the lights.
  - **Lighting:** `Studio` in `Studio.jsx`. The `Lightformer` lines are the soft light panels that gold reflects. More `intensity` = brighter reflections.
- **Hero ring (size, place, turning)**. In `heroEval` the engagement ring starts at 83% of its base size on phones and 68% on wider screens. It turns once over the scroll sequence. Its champagne finish and gem reflections are set in `Studio.jsx`. The model remains decorative.
- **Hero length and words:** `h-[295svh]` in `Hero.jsx` is the scroll length (bigger = slower story). The two sentences are the `cap-a` and `cap-b` blocks (draft wording, show it to the owner first). Their timing is the `.fromTo(q(".cap-a"), …, 0.3)` lines at the bottom of the scroll timeline. How closely the story follows your finger or wheel: `scrub: 0.6` (smaller = tighter, bigger = floatier).
- **Hero on small screens:** the name size is `text-[clamp(1.9rem,min(8.6vw,6.2svh),4.4rem)]`, so it shrinks on short or narrow screens. On phones shorter than 700px the small paragraph under each scroll sentence is hidden, and under 620px the "Scroll" cue is hidden, so nothing overlaps the ring. Change these with `[@media(max-height:700px)]:hidden` and `[@media(max-height:620px)]:hidden` in `Hero.jsx`.
- **The ring in the photo viewer:** `hookEval` in `Floaters.jsx`.
  - Size: `clamp(r.width * 0.22, 44, phone ? 64 : 96)` (22% of the photo's width, minimum 44px, maximum 64px on phones and 96px on computers).
  - Where it rests: `rx` / `ry` (`size * 0.2` = how far inside the corner it sits; bigger number = further in).
  - Where it starts: `st.sx` / `st.sy` (just outside the photo's bottom-left corner).
  - How curved the path is: the `0.14` in `cx` / `cy` (0 = a straight line).
  - Speed: `T = 1050` (milliseconds the flight takes). Desktop wait after the viewer opens: `delay` in `<JewelWear />` at the bottom of `Lightbox.jsx` (0.45 seconds). For the next photo after a swipe: `s.readyAt = now + 300` in `hookEval`.
  - The ring only starts flying once the photo is on screen, so on a slow connection it waits for the picture.
- **Photo viewer opening and closing animation:** the `useLayoutEffect` (opening) and `close` (closing) in `Lightbox.jsx`.
  - Desktop circle reveal: `duration: 0.74` on the `clipPath` line. Gold ring pulse: the `pulse` block (`scale: 5`, `duration: 1.05`).
  - Photo flight on desktop: `duration: 0.82, ease: "expo.inOut"`; its small turn is `{ rotation: -3 }`.
  - Shine across the photo: the `sheen` block (`duration: 0.9`).
  - On phones, the stage uses the photo’s natural aspect ratio. The name stays close below it, with the photo count in between for multiple images. Wider screens show the details alongside the image.
  - The name rises through a mask, gold lines draw across the specifications, the values appear in order and the description unfolds before the WhatsApp link. Reduced motion shows everything immediately. Layout styles are under `.viewer-layout` in `src/index.css`.
  - Closing: the photo flies back in `0.63` and the circle shrinks in `0.64`.
- **Photo size in the viewer:** the `<img>` classes in `Lightbox.jsx`: `max-h-[80%] max-w-[78%]` (phones) and `md:max-h-[88%] md:max-w-[70%]` (computers). Make the numbers smaller for a smaller photo.
- **Sparkles and shine:** `Sparks` in `Floaters.jsx` (14 sparkles, about 1.3 s). The flash of extra shine on landing is `st.flash = 1` and its strength is the `0.55` in `st.flash * 0.55` (kept gentle on purpose so it does not dazzle); the twinkle speed is `elapsedTime * 1.6`.
- **Making a 3D file light (for phones):** free models are often 5-25 MB. Compress with gltf-transform (needs Node):
  `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify-error 0.0008`
  The site already reads meshopt-compressed files. If a model has a display stand or unwanted parts, remove them first (Blender), or ask for help.
- **Text sizes (all screens):** one scale, in `src/index.css`. Headings use `title-xl` (page titles), `title-lg` (big section titles) and `title-md` (smaller section titles and piece names); paragraphs use `body-text`; small caps labels use `eyebrow`. Each is a `clamp(min, flexible, max)` size, so it grows smoothly from a small phone to a large computer. Change a size in one place and every section follows.
- **Text to replace (draft wording, show it to the owner first):**
  - Home "The house": `src/components/home/About.jsx` (heading, two paragraphs, the four offerings).
  - "The showroom": `src/data/showroom.js`.
  - Hero tagline: `tagline` in `src/config/site.js`. Hero line "Ghantaghar, Gopi Gali, Gorakhpur" and the two scroll sentences: `Hero.jsx`.
  - Collection page title: `pages/Collection.jsx`. Home section headings: `Featured.jsx`, `Explore.jsx`.
- **Logo** — Replace `public/logo.png` with a transparent PNG to update the navbar, intro, hero, browser tab, touch icon and store metadata. The logo sits behind the 3D ring while it loads and stays in its place if WebGL is unavailable. Once the ring arrives, the logo appears above the name on tall screens or in the navbar on shorter screens.
- **Fresh visits** — On the first load in a new tab session, `src/main.jsx` changes a plain `/collection` address to Home. Category links such as `/collection?c=rings` still work. Refreshing Collection during a visit stays there. A browser that restores tab storage may resume the old session.
- **Navbar buttons:** `Header.jsx`. Tapping Home or Collection glides the page to the top, also when you are already on that page; opening the other page always starts at the top (`ScrollToTop` in `App.jsx`, which also stops the browser from reopening a refreshed page halfway down). Visit glides to the top of the footer block. Glide speed: `scrollToTopSmooth` in `src/lib/lenis.js` (`duration: 1.3`).
- **Colours / fonts:** `tailwind.config.js` (night `#0a0908`, cream `#E6DCC6`, gold), the same colours at the top of `src/index.css`, and local variable fonts and their licences in `public/fonts/` (Cormorant Garamond + Jost). Body text weight is 400 (clearer than thin text on black).
- **Silk waves (Footer only):** `src/components/Silk.jsx` (`lines` = how many; widths and opacity in `items`).
- **Hero opening speed and order:** the first timeline in `Hero.jsx`. Each line is `.from(target, { ... duration: N }, startTime)`. Bigger `duration` = slower; change `startTime` to reorder.
- **Loading screen:** `Loader.jsx`; length is `INTRO_SECONDS` in `src/lib/intro.js`. It shows once per visit (per browser tab). To see it again, close the tab and open the site again.
- **Page curtain:** `Transition.jsx` (durations in the two `.fromTo` / `.to` lines: 0.36 s and 0.68 s).
- **Speed of the scroll animations:** `src/index.css`. `.reveal` (text and blocks fading up, 0.95 s), `.unveil` (pictures uncovering, 1.25 s), `.split .wi` (heading words, 1.15 s; the gap between words is the `70` in `SplitReveal.jsx`). Bigger numbers = slower. When they start: `rootMargin` and `threshold` in `src/lib/useReveal.js` (they begin a little before the piece is fully in view).
- **Smooth scrolling:** `src/lib/lenis.js` (`duration: 1.1` = how long it glides; bigger = slower). Remove `<Smooth />` from `App.jsx` to turn it off.
- **Gold cursor:** `Cursor.jsx`. How fast it follows: the `duration` values in `quickTo` (dot `0.04`, ring `0.18`; smaller = quicker). Ring size change on hover: `.gold-ring` in `index.css`. Anything with a `data-cursor` attribute (such as the showroom strip) makes the ring grow. Remove `<Cursor />` from `App.jsx` to turn it off.
- **Film grain, progress line:** `.grain` in `index.css` (opacity 0.03), `ScrollProgress.jsx`. Remove `<div className="grain" />` or `<ScrollProgress />` from `App.jsx` to turn each off.
- **Photo tilt and shine on tiles:** `ProductTile.jsx` (tilt amount is the `* 8` in `onMove`) and `.tilt`, `.shine-glow`, `.shine-sweep` in `index.css`.
- **Word-by-word headings:** wrap a heading in `<SplitReveal as="h2">…</SplitReveal>`. An element such as `<em className="gold-text">…</em>` rises as one piece.
- **Reduced motion:** visitors who turn on "reduce motion" in their device get no loading screen, no hero sequence, a still hero (one screen, ring in a fixed place, no scroll story), a plain list in Signature pieces (no pinned story), a showroom strip that only scrolls (no sliding, shrinking or dimming), a Collection with no gliding, drifting or rolling number, no smooth scroll, no cursor, no page curtain, a viewer that simply appears (no circle, no flying photo), and a ring that simply appears on the photo's corner (no flying, no sparkles).
- **No WebGL:** the hero shows a static engraved arch and the viewer works without the decorative model.
- **Page title and search description:** `index.html`.

## 5. Design decisions (keep these when changing things)

- Black is the main colour. Gold is used sparingly: thin lines, small caps labels, the name, hover states.
- **Easy on the eyes:** the black is a warm near-black (`#0a0908`), the text is a soft cream (`#E6DCC6`, never pure white), body text has normal weight and good line height, the gold shimmer is slow (14 s) and low in contrast, the grain is very faint, the halo behind the hero ring is dim, and the flash when a ring lands is gentle. Do not brighten these again without testing on a phone at night.
- **The arch is the site's shape.** Pieces in Signature pieces and photos in The showroom sit in arched "doorway" frames (`rounded-t-[999px]`), echoing the arched doorway drawing. Use it for new feature photos too. Collection photos use the same arch in a 4:5 frame.
- **No long stacks of big boxes on phones.** Every part of the site has its own rhythm so it never feels like the same thing repeated: the Hero and Signature pieces are pinned scroll stories (the content changes while the screen stays), The showroom is a sideways strip (the visitor moves it), the Collection is a staggered gallery whose pieces glide when you filter, and the other sections are short and centred. Keep new sections to a different rhythm from their neighbours.
- Silk waves appear only in the Footer, faint and still.
- On the Home page the big logo is in the Hero, so the navbar logo appears only after you scroll (no double logo).
- Motion is smooth, calm and not rushed: scroll reveals are about 1 s, the viewer takes about 1 to 1.2 s to open, the curtain 0.8 s. The cursor is the exception: it follows at once. If something feels rushed, raise its `duration`; if it feels sluggish, lower it.
- The Home page tells a story in order: hero, the house, signature pieces, the showroom, then the full range. The full range lives on the Collection page.
- **Jewels follow a rule:** one big ring (the engagement ring) in the Hero (scroll-driven), and one small ring that settles on the corner of a photo when a visitor taps a piece. No jewels anywhere else. Jewels are never automatic decoration in the Collection gallery or in Signature pieces, never inside text, and have no glow bubble behind them.
- The ring in the viewer must always look small and worn: about 22% of the photo's width, capped at 64px on phones and 96px on computers.
- The photo in the viewer must never fill the whole screen on phones (about 78% of the width), so the ring and the details always have room.
- Opening a piece should feel like a reveal that starts where the visitor tapped (circle, photo flight, shine), and closing should return to that spot. Keep it under about 1.5 seconds in total.
- Every page change and every Home / Collection tap in the navbar ends at the top of the page.
- No cards or shadows: photos sit directly on black with the name and details underneath.
- No prices on the site (jewellery prices change daily). Visitors enquire on WhatsApp from the viewer.
- Phone number and address appear once, in the Footer. The only other contact is the WhatsApp button in the viewer.
- The shop's real products are normal photos. The 3D rings are decoration: they are not the shop's own stock and are never presented as such.
- 3D is heavy, so it is loaded late and only when needed: the 3D code is a separate file, models load when a slot is near, and drawing pauses when nothing is on screen. Keep each model under about 1 MB.
- The page behind the photo viewer and the loading screen is frozen (`lockScroll` in `lib/lenis.js`). Use the same two functions for any new full-screen overlay.
- Layers (z-index): navbar 40, photo viewer 50, 3D layer 60 (above the viewer so the ring is visible there), page curtain 95, loading screen 100, cursor 120.
- Spacing: sections use `py-24 md:py-36` or `md:py-40`, content width `max-w-[1200px]`, side padding `px-5 sm:px-6 md:px-10`. Keep new sections to the same rhythm. Headings and paragraphs use the shared size classes (`title-xl`, `title-lg`, `title-md`, `body-text`) rather than fixed sizes. The pinned story in Signature pieces fits one screen (`100svh`), so its sizes use `svh` and `vw` limits: check any change on a short phone (about 640-700px tall).
- Photo tips: 4:5 portrait covers, dark or neutral background, subject in the middle (arches cut the top corners and Collection pictures drift a little), at least 1000px wide, under 300 KB each.

## 6. Putting it online (Vercel)

The site is hosted on **Vercel** (currently `https://jwelllery-rho.vercel.app`).

- Push the project to GitHub. In Vercel choose **Add New > Project**, import the repository. Vercel detects **Vite**: build command `npm run build`, output folder `dist`. If the project shares a repo with others, set **Root Directory** to this folder's name. Add the environment variable `NODE_VERSION` = `20` only if the build asks for a newer Node.
- **`vercel.json` is required** (in the project root, next to `package.json`):

  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```

  Without it, refreshing `/collection` (or opening it from a link) shows "404 Not Found", because the page only exists inside the app. Real files (`/models/*.glb`, `/products/*`, `/logo.png`) are still served as they are.

- Every push to the main branch deploys again by itself.
- `.glb` files in `public/models/` are served as they are. The 3D code (about 265 KB compressed) downloads only when the page needs it.
- This site has no build-time pre-rendering yet. If Google visibility matters later, add `vite-react-ssg` as on the Natusz site.
- (If you ever move to Cloudflare Pages instead: Framework Vite, build `npm run build`, output `dist`, no `vercel.json` needed, and do not add a `404.html`.)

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

- **`/collection` shows "404 Not Found" when you refresh it online (the console says `GET .../collection 404`):** the file `vercel.json` is missing from the project root, or was not pushed. Add it (section 6), push, and wait for Vercel to redeploy.
- **`Failed to resolve import "gsap"` (or `"gsap/Flip"`, `"three"`, `"@react-three/fiber"`, `"@react-three/drei"`, `"lenis"`, `"react-router-dom"`):** that package is not installed in your folder, or `gsap` is too old to include Flip. Run `npm install` in the project folder, then stop (`Ctrl + C`) and run `npm run dev` again. This happens when you copy files but keep an old `package.json`; copy the new `package.json` too and run `npm install`. If it still fails: `npm install gsap@latest lenis three@0.169.0 @react-three/fiber@8 @react-three/drei@9`.
- **Blank page or "module not found":** run `npm install` again, then `npm run dev`. Also make sure the removed files listed under the folder map (section 3) are deleted, and that nothing still imports them (`Marquee`, `Showcase3D`, `GoldDust`, `JewelChapter`, `JewelHook`). Also check that the new file `src/lib/preload.js` exists (it is imported by `ProductTile.jsx` and `Featured.jsx`) and that `src/lib/lenis.js` exports `scrollToY` (imported by `Featured.jsx`).
- **Photo not showing:** the path must start with `/products/` (or `/showroom/`) and match the file name exactly (capital letters count).
- **Logo not showing** — Check that `/logo.png` opens directly. Browsers may cache tab icons between visits.
- **A change does not show:** save the file; if it still does not, stop the terminal (`Ctrl + C`) and run `npm run dev` again.
- **Collection: pieces change without gliding:** GSAP Flip did not load (check the `gsap` version, see above) or the visitor has "reduce motion" on. The page still works.
- **Collection: pieces overlap or jump while filtering:** the grid wrapper in `Collection.jsx` must keep the `relative` class, and every piece must stay inside a `div` with the class `tile`.
- **Collection: pieces stay invisible after filtering:** each tile fades in by its own scroll reveal (`ProductTile.jsx`, `useReveal`). Check that `src/lib/useReveal.js` and the `.reveal` rules in `index.css` exist.
- **Collection: pictures show edges while scrolling:** the picture drift is too strong. In `ProductTile.jsx` lower the `-4%` or raise the `scale(1.09)`.
- **Signature pieces: the story feels too long or too short:** change `UNIT` at the top of `Featured.jsx` (90 now).
- **Signature pieces: the first change starts too late or too early:** change `OUT_FIRST` at the top of `Featured.jsx` (0.1 now; smaller = changes sooner).
- **Signature pieces: two pieces show at once, or there is a blank moment between them:** the timing numbers at the top of `Featured.jsx` no longer overlap properly. The next piece must start coming in (the `- 0.14` in `STEP` and `A1`) before the old one has finished leaving. Restore those numbers.
- **Signature pieces: only the first piece shows, or the pieces do not change:** the pieces are chosen by `featured: true` in `products.js` (3 or 4). Also check the browser console for errors, and that the section is not inside a parent with `overflow: hidden` (that breaks the sticky screen).
- **Signature pieces: the words are cut off or touch the dots on a small phone:** make the arch smaller (`w-[min(34svh,72vw)]` in `Featured.jsx`, try `30svh`), shorten the `story`, or shorten the product name.
- **Signature pieces: a dot does not jump to its piece:** make sure `Featured.jsx` imports `scrollToY` from `src/lib/lenis.js`.
- **Showroom strip does not snap, or cannot be dragged with the mouse:** check that `Showroom.jsx` still has `snap-x snap-mandatory` on the strip and `snap-center` on each card. Dragging only works with a mouse; on phones just swipe.
- **Showroom photos look cut off or shifted:** each picture is 116% of its frame wide so it can slide; if you change `-6%` in its `translate3d`, keep it at 8% or less of the frame width, or edges show.
- **Showroom shows drawings instead of photos:** the files are not in `public/showroom/` or the names differ from `src/data/showroom.js`.
- **The hero ring is missing:** open the browser console. If the device has no WebGL it is hidden on purpose. Otherwise check that `public/models/engagement.glb` exists and the name matches `models3d.js` exactly. The ring appears about a second after the loading screen lifts.
- **The hero ring looks edge-on or sideways:** change the `engagement` piece's `rot` in `src/data/models3d.js` (the same tilt is used for the small ring on photos). Try `[0.4, 0, 0]`, `[0.7, 0, 0]`, `[1.1, 0, 0]`.
- **No ring appears on the photo in the viewer:** it starts after about 0.45 seconds on desktop or 0.65 seconds on touch devices once the viewer opens, and only once the photo itself is on screen. Check that the `.glb` files are in `public/models/`, and that the 3D layer is above the viewer (`zIndex: 60` in `Floaters.jsx`, the viewer is `z-50`).
- **The ring in the viewer flies in too late or too slowly:** check the 650 ms mobile timer or the desktop `JewelWear` delay in `Lightbox.jsx`, then check `T` in `hookEval`. Large photos also make it wait: compress them (under 300 KB).
- **The ring in the viewer is too big, too small or lands in the wrong spot:** see "The ring in the photo viewer" in section 4 (`hookEval`).
- **The photo viewer opens too slowly or feels too busy:** see "Photo viewer opening and closing animation" in section 4. The circle (`1`) and the photo flight (`1.1`) set the length.
- **The photo in the viewer is too big or too small:** see "Photo size in the viewer" in section 4.
- **Product photos appear slowly:** make them smaller (under 300 KB, about 1000-1400px wide). Photos near the top load at once; others load as you approach. Check that `src/lib/preload.js` exists.
- **Things appear too slowly or too fast when scrolling:** see "Speed of the scroll animations" in section 4 (`index.css`).
- **The gold cursor lags behind the mouse:** lower the `duration` values in `Cursor.jsx` (dot `0.04`, ring `0.18`).
- **A navbar button does not take you to the top:** make sure `Header.jsx` imports `scrollToTopSmooth` and `scrollToTarget` from `src/lib/lenis.js`, and that `App.jsx` still has `<ScrollToTop />` inside `Layout`.
- **Text looks too big or too small on one device:** change the matching `clamp(...)` in `src/index.css` (`title-xl`, `title-lg`, `title-md`, `body-text`), not each page.
- **A 3D piece looks edge-on, sideways or upside down:** change its `rot` in `src/data/models3d.js` (see section 4).
- **A 3D piece looks too dark:** add `env: 2.4` to its entry in `models3d.js`. Diamonds look black or flat: check the material is named diamond / gem / stone in the model, or it will keep its own look.
- **A 3D model is slow to load or phones struggle:** the file is too heavy. Compress it (section 4, "Making a 3D file light").
- **The hero feels too long or too short to scroll:** change `h-[295svh]` in `Hero.jsx`.
- **Hero words overlap the ring on a small phone:** the words sit at `bottom-[17%]` in `Hero.jsx`; lower the number or shorten the sentences. (The small paragraphs are already hidden on phones under 700px tall.)
- **Scrolling feels too floaty or slow:** lower `duration` in `src/lib/lenis.js`, or remove `<Smooth />` from `App.jsx`.
- **Page does not scroll after closing the photo viewer or the loading screen:** `unlockScroll()` was not called. Every `lockScroll()` needs a matching `unlockScroll()` (see `Lightbox.jsx`).
- **The native cursor is gone:** that is the gold cursor (computers only). Remove `<Cursor />` from `App.jsx` to get the normal one back.
- **Home pictures or text stay invisible:** make sure `src/index.css` still has the "scroll animations" and "headings that rise word by word" blocks and that `Reveal.jsx`, `SplitReveal.jsx` and `useReveal.js` exist.
- **Fonts look plain:** they load from Google Fonts, so internet is needed.
