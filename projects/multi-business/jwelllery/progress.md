## Update 13 Dec 2026 (fresh visits)

- Fresh tab sessions opening plain `/collection` start on Home. Verified with two Chromium launches, same-tab refresh and a Rings link. Browser session restoration can preserve the previous tab.

## Update 13 Dec 2026 (WebP sample collection)

- Added one AI-generated illustration for each of the 12 designs, including the four Signature pieces. All WebPs are 1122 × 1402 and below 300 KB each.
- The sample label follows the `/products/samples/` path. Replace sample details and images with approved inventory before presenting the pieces as stock.
- Checked all 12 images in the Collection viewer using mobile Chromium emulation.

## Update 13 Dec 2026 (product viewer)

- Grouped the photo and product details on phones. Wide layouts place them side by side. The name, ruled specifications, description and enquiry link now enter in sequence.
- Checked Chromium layouts at 320×568, 375×667, 390×844, 844×390 and 1280×800. Used the logo and favicon as temporary multi-image fixtures. Recheck with real jewellery photos on a physical phone.

## Update 13 Dec 2026 (public website polish and QA)

- Preserved the two routes, five Home sections, shared WebGL layer, local catalogue, contact details and Vercel rewrite. No admin or Firebase changes.
- Local variable fonts and licences in `public/fonts/`. Shared spacing and text styles in `src/index.css`. The header keeps the monogram visible on short screens. Hero and house wording remain drafts.
- The Collection uses arched covers and supports multiple search terms including weight. The viewer has keyboard focus containment, a zoom control and focus restoration. Showroom arrows complement drag and swipe. Restart Vite after adding showroom images.
- Production build passed. Collection refresh worked locally. The main JS is about 127 KB compressed. The separate 265 KB 3D bundle was requested only after opening a viewer on a direct Collection visit.
- Playwright Chromium checks included 320×568, 375×667, 390×844, 844×390, 768×1024 and 1280×800 across runs. Checked the hero, Signature pieces, showroom, filters, search, route navigation, viewer, reduced motion and WebGL fallback. Swipe, pinch, double-tap and keyboard photo navigation used temporary browser fixtures with the logo and favicon.
- Before publishing, verify on physical phones and refresh the deployed Collection URL. Confirm model licences and required credits, WhatsApp number, business wording and product specifications. Supply real product photos and the three showroom images listed in WEBSITE-README.md. No push or deployment performed.

## Update 12 Dec 2026 (later: story timing, Collection gallery, speed, Vercel)

- Owner feedback: in "Chosen with care" the first change needed extra scrolling to start; the Collection needed something unique; animations and transitions had become a little too fast; refreshing `/collection` online showed a 404.
- **Signature pieces (`home/Featured.jsx`):** the first piece now starts leaving as soon as the section pins (`OUT_FIRST = 0.1`), and the timing is built from `IN`, `HOLD`, `OUT` so pieces always overlap with no blank gap. `UNIT = 90`, `scrub: 0.9`, slightly longer transitions, first piece rises in a little slower. The dots and the "active" counter follow the new timing.
- **Collection (`pages/Collection.jsx`, `ProductTile.jsx`):** all pieces stay on the page and non-matching ones are hidden, so GSAP Flip makes the pieces glide to their new places when the category, search or Clear changes (new ones fade in, leaving ones fade out). Gold underline that slides between tabs (tab row centres the chosen tab on phones), piece count on each tab, rolling piece count, a staggered gallery (every second column on phones and the middle column on computers sit lower), pictures drift slightly inside their frames while scrolling, tiles reveal in column order. Flip is loaded on its own and guarded, so the page still works if it fails to load.
- **Speed (a little slower than the 11 Dec setting, calmer):** scroll reveals 0.95 s, picture unveil 1.25 s, heading words 1.15 s (70 ms apart), page curtain 0.5 s + 0.8 s, Lenis `duration: 1.1` (top glide 1.3, jumps 1.4), Hero opening about 25% slower and `scrub: 0.6`, photo viewer: circle 1 s, photo flight 1.1 s, shine 1.15 s, pulse 1.05 s, close 0.85 s and 0.8 s. Cursor unchanged (still quick).
- **Hosting:** the site is on Vercel (`https://jwelllery-rho.vercel.app`). Refreshing `/collection` gave `404 Not Found` because Vercel did not know the page. Fixed by adding `vercel.json` in the project root (rewrites every address to `index.html`). WEBSITE-README section 6 now describes Vercel.
- New file: `vercel.json` (project root). Files changed: `src/index.css`, `src/lib/lenis.js`, `SplitReveal.jsx`, `Transition.jsx`, `Hero.jsx`, `Lightbox.jsx`, `home/Featured.jsx`, `ProductTile.jsx`, `pages/Collection.jsx`, `WEBSITE-README.md`.
- Not yet run through `npm run build` or checked on a real phone after this update.
- Still to do:
  - [ ] Push `vercel.json` and confirm that refreshing `/collection` works online
  - [ ] Run `npm run build` and test on a real phone (the first change in Signature pieces, filtering in the Collection, strip swipe and snapping, the viewer opening from the arch, speed of everything)
  - [ ] Check the story on a short phone (about 640-700px tall) and on a large computer; adjust the arch size in `Featured.jsx` if needed
  - [ ] Check the engagement ring's tilt in the hero (`rot` in `models3d.js`) and change it if it looks edge-on
  - [ ] Delete the removed files from the folder (see WEBSITE-README section 3)
  - [ ] Owner to approve the Hero scroll sentences, "The house" text and showroom wording (`data/showroom.js`)
  - [ ] Owner to send 3 showroom photos (`public/showroom/showroom-1.jpg`, `-2.jpg`, `-3.jpg`; subject in the middle, because arches cut the top corners)
  - [ ] Owner to check the licence of each 3D model (the solitaire file says CC-BY-4.0, so a credit line is needed in the Footer for it; check the others too)
  - [ ] Decide whether to keep the necklace model (thin strand) or swap it for a fuller one
  - [ ] Add real products and photos (`public/products/`, under 300 KB each, arch-friendly), or connect the admin app (see WEBSITE-README section 7)

## Update 12 Dec 2026 (Signature pieces scroll story, swipeable showroom strip)

- Owner feedback: on phones "Chosen with care" was just big boxes one below another, and The showroom was also very big blocks with the same slow animations. They wanted something unique and beautiful on every device that does not turn into boring doom scrolling, with animated text and transitions.
- **Signature pieces (`home/Featured.jsx`) rebuilt as a pinned scroll story:** a tall section with a sticky screen (like the Hero). Each piece sits in a gold-outlined arch with a big outlined number behind it. Scrolling swaps the pieces: the old photo wipes upward, the next arch grows from the bottom, the name rises out of a mask, the details fade up one by one, the number slides across, the arch outline appears. Counter ("01 / 04") and dots at the bottom; tapping a dot glides to that piece. Pieces alternate left and right on computers; on phones the arch is above and the words below, centred (story cut to 2 lines, hidden on screens under 640px tall; the button is a small label on the photo). Tapping a piece still opens the photo viewer. Scroll length per piece: `UNIT = 85`. "Reduce motion" visitors get a plain list.
- **The showroom (`home/Showroom.jsx`) rebuilt as a swipeable strip:** words on top (two columns on computers), then a sideways strip of 3 arched photos plus a "Come in" doorway card that links to the footer. Phones swipe with snapping; computers drag with the mouse or scroll sideways. The centre photo is full size, the others shrink and dim a little, and each picture slides inside its arch. Gold progress line and a "Swipe" hint that fades after the first move. Cards rise in one after another. Captions now show on all devices. The old drifting photos (`data-speed`) are gone.
- `lib/lenis.js` got `scrollToY` (used by the dots).
- Files changed: `src/components/home/Featured.jsx`, `src/components/home/Showroom.jsx`, `src/lib/lenis.js`, `WEBSITE-README.md`. No change needed in `index.css`, `Home.jsx` or `data/showroom.js` (`linkText` is now the label on the last doorway card).
- Not yet run through `npm run build` or checked on a real phone after this update.
- Still to do:
  - [ ] Run `npm run build` and test on a real phone (does each piece fit on one screen, scroll length per piece, dots, strip swipe and snapping, the viewer opening from the arch)
  - [ ] Check the story on a short phone (about 640-700px tall) and on a large computer; adjust the arch size in `Featured.jsx` if needed
  - [ ] Check the engagement ring's tilt in the hero (`rot` in `models3d.js`) and change it if it looks edge-on
  - [ ] Delete the removed files from the folder (see WEBSITE-README section 3)
  - [ ] Owner to approve the Hero scroll sentences, "The house" text and showroom wording (`data/showroom.js`)
  - [ ] Owner to send 3 showroom photos (`public/showroom/showroom-1.jpg`, `-2.jpg`, `-3.jpg`; subject in the middle, because arches cut the top corners)
  - [ ] Owner to check the licence of each 3D model (the solitaire file says CC-BY-4.0, so a credit line is needed in the Footer for it; check the others too)
  - [ ] Decide whether to keep the necklace model (thin strand) or swap it for a fuller one
  - [ ] Add real products and photos (`public/products/`, under 300 KB each, arch-friendly), or connect the admin app (see WEBSITE-README section 7)
  - [ ] Put it on GitHub and Cloudflare Pages

## Update 11 Dec 2026 (engagement ring hero, new viewer animation, faster and softer, text sizing, navbar to top)

- Owner feedback: text sizes and spacing needed fixing on every device (except the product viewer text); the hero should use the engagement ring; the site was hard on the eyes; navbar buttons should take the visitor to the top; opening a product should have a proper animation instead of just appearing; the cursor, scroll animations and photo loading felt slow; the ring in the viewer flew in late.
- **Hero:** now uses the `engagement` ring (`<JewelHero piece="engagement" />`). Opening sequence about 30% quicker, scroll story follows tighter (`scrub: 0.4`), name size now `clamp(...)` that adapts to short and narrow screens, scroll sentences repositioned (`bottom-[17%]`), small paragraphs hidden on phones under 700px tall, "Scroll" cue hidden under 620px tall.
- **Photo viewer opening (`Lightbox.jsx`):** circular reveal growing from the tapped piece, gold ring pulse at the tap, photo flies from its tile with a small turn, one soft shine crosses it on landing, words rise in one after another. Closing reverses it (photo flies back, circle shrinks into the piece). No-photo pieces rise and settle.
- **The ring in the viewer:** starts 0.45 s after the viewer opens (was 1.1 s), flight 1.25 s (was 2 s), next photo after a swipe 0.4 s (was 0.85 s). The 3D layer no longer falls asleep while waiting for a slow photo. The landing flash is gentler (`0.9`, was `1.8`).
- **Photo loading:** new `lib/preload.js`; a piece's photos start downloading on hover / touch. First 6 Collection tiles and the first Signature piece load at once; photos decode asynchronously.
- **Speed:** cursor follows at once (dot `0.04`, ring `0.18`), page curtain 0.4 s + 0.65 s, scroll reveals 0.8 s (was 1.1 s), picture unveil 1 s (was 1.5 s), heading words 0.95 s with 55 ms gaps, Lenis `duration: 0.95` (was 1.2), reveals start a little before the piece is in view.
- **Eyes:** warm near-black `#0a0908`, softer cream `#E6DCC6`, body text weight 400 (was 300), calmer gold shimmer (14 s, lower contrast), grain 0.03 (was 0.06), dimmer hero halo, gentler shine on tiles.
- **Text sizing and spacing:** new shared classes in `index.css`: `title-xl`, `title-lg`, `title-md`, `body-text` (all `clamp`), used by Home, Collection and Footer. Section spacing is now `py-24 md:py-40`, side padding `px-5 sm:px-6 md:px-10`. Signature piece pictures are at most 26rem wide and centred on phones. Search box text is 16px on phones (stops the iPhone zooming in). Navbar spacing and sizes adjusted for small phones.
- **Navbar:** Home and Collection glide to the top, also when you are already on that page; opening another page starts at the top; Visit glides to the top of the footer. A refresh no longer reopens the page halfway down.
- New file: `src/lib/preload.js`. Files changed: `tailwind.config.js`, `src/index.css`, `lib/useReveal.js`, `lib/lenis.js`, `App.jsx`, `Header.jsx`, `Cursor.jsx`, `Transition.jsx`, `SplitReveal.jsx`, `Hero.jsx`, `three/Floaters.jsx`, `Lightbox.jsx`, `ProductTile.jsx`, `pages/Collection.jsx`, `home/About.jsx`, `home/Featured.jsx`, `home/Showroom.jsx`, `home/Explore.jsx`, `Footer.jsx`, `WEBSITE-README.md`.
- Not yet run through `npm run build` or checked on a real phone after this update.
- Still to do:
  - [ ] Run `npm run build` and test on a real phone (hero text fit, the new viewer opening, where the ring lands, text sizes, speed of the 3D)
  - [ ] Check the engagement ring's tilt in the hero (`rot` in `models3d.js`) and change it if it looks edge-on
  - [ ] Delete the removed files from the folder (see WEBSITE-README section 3)
  - [ ] Owner to approve the Hero scroll sentences, "The house" text and showroom wording
  - [ ] Owner to send 3 showroom photos (`public/showroom/showroom-1.jpg`, `-2.jpg`, `-3.jpg`)
  - [ ] Owner to check the licence of each 3D model (the solitaire file says CC-BY-4.0, so a credit line is needed in the Footer for it; check the others too)
  - [ ] Decide whether to keep the necklace model (thin strand) or swap it for a fuller one
  - [ ] Add real products and photos (`public/products/`, under 300 KB each), or connect the admin app (see WEBSITE-README section 7)
  - [ ] Put it on GitHub and Cloudflare Pages

## Update 8 Dec 2026 (Home redesign, 3D ring that "wears" the photo, viewer fixes)

- Owner feedback: the earlier 3D jewels felt random, the "Turn it. Look closer." spinning section had nothing to do with selling, and jewels should not appear automatically in the Collection. They wanted the hero kept, jewels used with a clear purpose, and a ring that flies in and fits on the corner of a product photo only when the visitor taps a piece.
- **Hero:** now a tall section with a sticky screen. The ring grows from small to large, turns, and on computers slides right then left while two short sentences appear beside it (draft wording). Its path is `heroEval` in `Floaters.jsx`.
- **The ring in the photo viewer:** when a piece is tapped (Signature pieces or Collection), the photo grows to the viewer, then a small ring flies in diagonally from the photo's bottom-left to its top-right corner (growing, spinning, tiny wobble on landing, sparkles). It flies in again for each photo swiped to, hides while zoomed and when the viewer closes. Size is about 22% of the photo's width (44-64px phones, 44-96px computers). Path is `hookEval` in `Floaters.jsx`. The 3D layer now sits above the viewer (`zIndex: 60`).
- **Viewer photo size:** on phones the photo is limited to about 78% of the width and 80% of the height (computers 70% / 88%), so it no longer fills the screen.
- **Glow bubble removed** from all 3D jewels. Sparkles kept.
- **Home is now:** Hero, The house (centred story and four offerings), Signature pieces (alternating picture and words rows, tap opens the viewer), The showroom, Explore. No jewels in the page itself, only in the Hero and the viewer.
- **Collection:** category tabs (scroll sideways on phones) + search, bigger spacing, no jewels in the grid. Tapping a tile opens the viewer.
- **Removed:** "Turn it. Look closer." section (`Showcase3D.jsx`, `ShowcaseScene.jsx`), words band (`Marquee.jsx`), `GoldDust.jsx`, corner bookmark jewels (`JewelChapter`, `JewelHook`). Silk waves now only in the Footer.
- **Data:** `models3d.js` now has `hookScale`, `byId`, `pieceFor(product)` (necklaces get the necklace, others get a ring, stable per product) and `seedOf(id)`. The `text` and `pinScale` fields are gone.
- New or changed files: `lib/slots.js`, `components/JewelSlot.jsx` (JewelHero, JewelWear), `three/Floaters.jsx`, `Hero.jsx`, `Lightbox.jsx`, `ProductTile.jsx`, `pages/Home.jsx`, `pages/Collection.jsx`, `home/About.jsx`, `home/Featured.jsx`, `home/Showroom.jsx`, `home/Explore.jsx`, `data/models3d.js`, `WEBSITE-README.md`.
- Not yet run through `npm run build` or checked on a real phone after this update.
- Still to do:
  - [ ] Run `npm run build` and test on a real phone (hero scroll story, photo size in the viewer, where the ring lands, speed of the 3D)
  - [ ] Delete the removed files from the folder (see WEBSITE-README section 3)
  - [ ] Owner to approve the Hero scroll sentences, "The house" text and showroom wording
  - [ ] Owner to send 3 showroom photos (`public/showroom/showroom-1.jpg`, `-2.jpg`, `-3.jpg`)
  - [ ] Owner to check the licence of each 3D model (add a credit line in the Footer if any is CC-BY)
  - [ ] Decide whether to keep the necklace model (thin strand) or swap it for a fuller one
  - [ ] Add real products and photos (`public/products/`), or connect the admin app (see WEBSITE-README section 7)
  - [ ] Put it on GitHub and Cloudflare Pages

## Update 7 Dec 2026 (later: scroll-driven jewels, new hero stage, showroom section)

- Owner feedback: the hero ring was too big and badly placed on phones, and the other jewels were only a toy at the bottom. They wanted jewels that move with the scroll on both computers and phones, arriving like bookmarks with a spark and then fading, plus a new business/showroom block with photos.
- **Hero redesigned:** the ring now lives in a fixed stage box (phones: centred above the words; computers: right side, vertically centred) with a soft gold halo, a thin orbit line with a travelling light, and a ground glow. Three-quarter angle, follows the mouse a little on computers, fades out as the Hero scrolls away. Hero name size reduced so words and ring never overlap.
- **One page-wide 3D layer** (`three/Floaters.jsx`, replaces `HeroRing.jsx`, which should be deleted). Sections leave notes (`JewelSlot` / `JewelChapter`, stored in `lib/slots.js`) and the layer draws the jewel there. Chapter bookmarks float up to the top-right corner when their section arrives (spark burst, flash of shine, slow twinkle), stay while the section is on screen, then fade away. Pieces: royal (hero), solitaire (Our story), floral (Showroom), engagement (Signature pieces and Collection title), necklace (Explore, bigger because it is a thin strand). The layer stops drawing when nothing is on screen.
- **New Home section "The showroom"** (`home/Showroom.jsx`, words and photo paths in `data/showroom.js`): 3 photos that drift at different speeds on scroll, overlapping on phones. Quiet arch drawing shows until real photos are added to `public/showroom/`.
- **New:** `home/Marquee.jsx` (big outlined words slide sideways as you scroll, between Showroom and Signature pieces) and `ScrollProgress.jsx` (thin gold progress line at the top).
- "Turn it. Look closer." section kept; its canvas now frees memory when far away.
- Home order is now: Hero, Our story, The showroom, words band, Signature pieces, Turn it, Explore.
- Checked with `npm run build` and a headless browser at desktop and phone sizes (hero, each corner jewel, showroom, Collection, no console errors). Not yet checked on a real phone.
- New files: `src/lib/slots.js`, `src/components/JewelSlot.jsx`, `FloatersMount.jsx`, `ScrollProgress.jsx`, `three/Floaters.jsx`, `home/Showroom.jsx`, `home/Marquee.jsx`, `src/data/showroom.js`, `public/showroom/` (folder).
- Files changed: `Hero.jsx`, `pages/Home.jsx`, `pages/Collection.jsx`, `App.jsx`, `home/About.jsx`, `home/Featured.jsx`, `home/Explore.jsx`, `home/Showcase3D.jsx`, `three/Studio.jsx`, `data/models3d.js` (no more `heroPiece`; added `pinScale`), `WEBSITE-README.md`.
- Deleted: `src/components/three/HeroRing.jsx`.
- Docs: `WEBSITE-README.md` updated (new "How the 3D works" section, jewel placement table, showroom, folder map, troubleshooting).
- Still to do:
  - [ ] Test on a real phone (hero size, corner jewels, speed of the 3D, showroom overlap)
  - [ ] Owner to send 3 showroom photos (`public/showroom/showroom-1.jpg`, `-2.jpg`, `-3.jpg`) and approve or rewrite the showroom wording (`data/showroom.js`)
  - [ ] Owner to check the licence of each 3D model (add a credit line in the Footer if any is CC-BY)
  - [ ] Owner to approve the 3D section wording (names and sentences in `models3d.js`)
  - [ ] Decide whether to keep the necklace model (thin strand, looks small as a corner bookmark) or swap it for a fuller one
  - [ ] Optional: liquid ripple transition between photos in the viewer (not built)
  - [ ] Optional: replace the 3D pieces with the owner's real CAD pieces later (same `.glb` format, same `models3d.js`)

## Update 7 Dec 2026 (3D ring, 3D showpieces, premium motion upgrade)

- Added Three.js (`three`, `@react-three/fiber` v8, `@react-three/drei` v9) and Lenis (smooth scroll). `npm run build` passes.
- **3D models:** 5 free `.glb` files downloaded by the owner were compressed with gltf-transform (meshopt, webp textures) from about 44 MB total to about 1.5 MB total, and put in `public/models/`: `solitaire`, `royal-ring`, `engagement`, `floral-ring`, `necklace`. The red display bust was removed from the necklace file. The engagement ring needed a fix (line-strip parts removed) before it could be compressed. The necklace is a thin strand, not a full necklace.
- **Hero:** a floating gold ring (the Royal Diamond Ring) with studio-style reflections, sparkles and mouse follow. (Replaced by the redesigned hero stage in the later update above.)
- **New Home section "Turn it. Look closer."** (`home/Showcase3D.jsx`): drag to spin 5 pieces, switch with a list (chips on phones), smooth swap between pieces, "Ask for a similar design" WhatsApp button, labelled "3D preview, for illustration". Loads only near the screen, pauses when off screen. Hidden on devices without WebGL.
- **Photo viewer (`Lightbox.jsx`) rebuilt:** the photo grows out of its tile and flies back on close; swipe between photos; pinch, double-tap or double-click zoom; trackpad pinch; drag to move when zoomed; page behind is frozen.
- **Collection tiles:** tilt toward the mouse, gold light follows it, shine sweep on hover.
- **Whole site:** smooth scrolling (Lenis, synced with GSAP ScrollTrigger), logo loading screen (once per visit), gold page curtain between Home and Collection, word-by-word heading reveals (`SplitReveal`), gold cursor (computers), film grain, light streak on gold buttons. All of it switches off for "reduce motion".
- New files: `src/components/three/Studio.jsx`, `three/ShowcaseScene.jsx`, `home/Showcase3D.jsx`, `Loader.jsx`, `Transition.jsx`, `Cursor.jsx`, `SplitReveal.jsx`, `src/lib/lenis.js`, `lib/intro.js`, `lib/device.js`, `src/data/models3d.js`, `public/models/*.glb`.
- Files changed: `package.json` (new packages), `vite.config.js` (dev server open to phone, 3D in its own chunk), `src/index.css`, `src/App.jsx`, `src/pages/Home.jsx`, `src/pages/Collection.jsx`, `src/components/Hero.jsx`, `ProductTile.jsx`, `Lightbox.jsx`, `home/Featured.jsx`, `home/About.jsx`, `home/Explore.jsx`, `WEBSITE-README.md`.
- To install: copy the files, run `npm install`, then `npm run dev`. To test on a phone: same Wi-Fi, open the `Network:` address that `npm run dev` prints.

## Update 28 Nov 2026 (new project: Gauri Shankar Prasad Saraf & Santosh Kumar Jewellers)

- New, separate website project `gspsk-website` (jewellery, black and gold). Not connected to Firebase / the admin app yet.
- Stack: React + Vite + Tailwind + React Router + GSAP. `npm run build` passes.
- Two pages. **Home:** hero with animated silk waves, "Our story" (draft text), "Signature pieces" (3-4 chosen pieces, picture one side and text the other, scroll animations), "Explore" (category list). **Collection:** search bar + category dropdown, grid with metal / purity / weight, full-screen photo viewer with swipe and a WhatsApp enquiry per piece.
- **Later on 28 Nov (motion upgrade):** added GSAP (+ ScrollTrigger). Hero now has a slow ~4 s opening sequence (waves unfurl, logo, letter-spaced tagline, name rises from a mask), gold dust, scroll-away and mouse drift. Silk waves slowed to 40-67 s cycles. Signature pieces: on computers the section pins and scrolling turns through the 4 pieces (picture reveal + text swap + counter); on phones it is a sideways swipe, one piece per screen (no more stacked blocks). Fade-ins slowed (1.8 s). Navbar logo hides on top of Home (the Hero shows the logo).
- Files changed: `src/components/Hero.jsx`, `Silk.jsx`, `Header.jsx`, `GoldDust.jsx` (new), `home/Featured.jsx`, `src/lib/gsap.js` (new), `src/index.css`, `package.json` (gsap added), `WEBSITE-README.md`.
- Logo: `public/logo.png` (GRS monogram) used in the navbar; a diamond icon shows if the file is missing.
- Business details live in `src/config/site.js`; products in `src/data/products.js` (12 samples, 4 marked `featured`, no photos yet).
- Business facts: Ghantaghar, Gopi Gali, Bade Kajipur, Diwan Dayaram, Gorakhpur 273005, UP. Phone 099565 62120 (WhatsApp assumed same number).
- Docs: `WEBSITE-README.md` inside `gspsk-website` rewritten for the two-page structure.
- Still to do:
  - [ ] Owner to approve or rewrite the "Our story" text, tagline and the four offerings
  - [ ] Add real products and photos (`public/products/`); mark 3-4 as `featured` with a `story`
  - [ ] Confirm the WhatsApp number, showroom hours, extras such as year established or BIS hallmark
  - [ ] Check on a real phone and a computer
  - [ ] Put it on GitHub and Cloudflare Pages
  - [ ] Later: admin app support for several photos, `purity`, `weight`, `featured`, `story` (keep `image` for Natusz), then site id `gspsk`

- Note (28 Nov): after copying the GSAP files, run `npm install` (or `npm install gsap react-router-dom`) or Vite shows "Failed to resolve import gsap". Added to WEBSITE-README troubleshooting.
