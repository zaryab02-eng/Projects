# Sham's Alam Gun House

Last updated: 14 Dec 2026

A premium React + TypeScript + Vite website for a licensed gun repair
and restoration workshop in Gorakhpur, India.

## The Family Archive

The homepage follows the family history through the original portraits,
a paired timeline, the workshop story and customer reviews. Its eight
sections keep their existing order. The iron and charcoal backgrounds
support ivory text, with brass used for selected controls and details.
The mobile portrait sits above the title. On larger screens a masked
landscape photograph sits beside the text.

The public site reads content managed in **StorePilot**, a separate
application. References to `ADMIN-README.md` and admin source files
below refer to that project. No admin credentials belong in this SPA.

## Stack

- React 18
- TypeScript 5.6 and Vite 5
- Tailwind CSS (v3, version 3.3 or newer because `line-clamp-*`
  classes are used)
- Framer Motion 11
- React Router DOM 6
- lucide-react
- Firebase 13 (Firestore, read-only on the website; content is edited
  from the admin app)

---

## Features

- Premium single-page marketing layout for a firearms workshop
- Gallery page with a **Photos | Restorations** switch under the navbar
  (Photos is the default; only one section shows at a time), and a
  separate Accessories page for the shop
- Gallery photos, before/after projects, accessories and ALL their
  categories are edited from the phone admin app (Firebase +
  Cloudinary). Nothing about them is hard-coded
- Every list has a category dropdown with a search box beside it
- Responsive grids for
  photos and products
- Product pop-up with large photo, price, description and details
- Several photos per product and per gallery post: swipe left / right
  like an Instagram post (arrows at all widths, dots, and a photo-count
  badge on the grid)
- **Pinch to zoom:** tap a photo in the product pop-up or the gallery
  viewer to open a full-screen zoom view (pinch, drag, double-tap,
  mouse wheel)
- **Share button** in the product pop-up (phone share sheet, or copies
  the link on a computer)
- **Sold out label:** a product marked "Sold out" in the admin app
  stays on the site with a label and no Buy button
- "Buy" opens WhatsApp with the product info and links, using the
  product's own owner number (or the shop default)
- Floating WhatsApp CTA
- Footer with contact and business hours
- Centralized business settings in one config file
- Responsive layout for mobile and desktop
- Phone/tablet navbar: logo on top and an always-visible link row
  under it (no hamburger menu)
- Horizontal, snap-scrolling rows (Services, Reviews, Why Choose Us)
  instead of wrapping card grids

---

## Getting started

1.  Install dependencies

    ```bash
    npm install
    ```

2.  Start the dev server

    ```bash
    npm run dev
    ```

3.  Build for production

    ```bash
    npm run build
    ```

4.  Preview production build locally

    ```bash
    npm run preview
    ```

---

## Project structure

```text
ShamsAlamGunHouse/
├── index.html
├── package.json
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── vercel.json                (SPA fallback, see "Deploying on Vercel")
├── public/
│   ├── about.png
│   ├── fonts/                  (variable WOFF2 files and OFL licences)
│   ├── hero/
│   │   ├── grandfather-desktop.webp
│   │   └── grandfather-mobile.webp
│   ├── site.webmanifest
│   ├── robots.txt
│   ├── sitemap.xml
│   └── reviews/
├── src/
│   ├── App.tsx                (router, ScrollToTop, layout)
│   ├── main.tsx
│   ├── index.css
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Footer.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── WhatsAppFloatButton.tsx
│   │   ├── sections/
│   │   │   ├── AboutUs.tsx
│   │   │   ├── AccessoriesShop.tsx
│   │   │   ├── BeforeAfterGallery.tsx
│   │   │   ├── BusinessHighlights.tsx
│   │   │   ├── Contact.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── LegacyTimeline.tsx
│   │   │   ├── Reviews.tsx
│   │   │   ├── Services.tsx
│   │   │   ├── WhyChooseUs.tsx
│   │   │   └── WorkshopGallery.tsx
│   │   ├── shared/
│   │   │   ├── BeforeAfterSlider.tsx
│   │   │   ├── PhotoSlider.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductModal.tsx
│   │   │   └── ZoomViewer.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Divider.tsx
│   │       ├── FilterBar.tsx
│   │       ├── RevealOnScroll.tsx
│   │       └── SectionHeading.tsx
│   ├── data/
│   │   ├── gallery.ts
│   │   ├── products.ts
│   │   ├── restorations.ts
│   │   ├── reviews.ts
│   │   ├── services.ts
│   │   ├── siteConfig.ts
│   │   └── timeline.ts
│   ├── hooks/
│   │   ├── useCountUp.ts
│   │   ├── useModal.ts          (native dialog focus and scroll lock)
│   │   └── useScrolled.ts
│   ├── lib/
│   │   ├── firebase.ts
│   │   ├── productWhatsapp.ts
│   │   └── useContent.ts
│   ├── pages/
│   │   ├── AccessoriesPage.tsx
│   │   ├── GalleryPage.tsx
│   │   ├── Home.tsx
│   │   └── RestorationsPage.tsx   (only redirects old links)
│   ├── types/
│   │   └── index.ts
│   └── vite-env.d.ts
└── README.md
```

---

## Business config

Most site content is centralized in
[src/data/siteConfig.ts](src/data/siteConfig.ts). This is the main file
to update when changing:

- shop name
- legal name
- phone number
- email
- address
- WhatsApp number (the shop's default number)
- social links
- hours
- legal disclaimer

### Example values to update

- `shopName`
- `legalName`
- `tagline`
- `heroSubline`
- `contact.phoneDisplay`
- `contact.phoneHref`
- `contact.email`
- `contact.address`
- `contact.hours`
- `links.instagram`
- `links.facebook`

The WhatsApp link is built dynamically from the number in `siteConfig`,
so updating the number there is enough in most cases. This is the
DEFAULT number. A product can have its own number set in the admin app
(see "Accessories and WhatsApp").

### Business identity & founding story

`siteConfig.ts` tracks the business's history. The years of trust are
always counted from 1935:

| Field                                          | Value                             | Meaning                                                                           |
| ---------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------- |
| `establishedYear`                              | `1935`                            | When the family craft began                                                       |
| `trustYears`                                   | `new Date().getFullYear() - 1935` | Years of trust, always counted from 1935 (91 in 2026). Updates itself every year  |
| `independentSince` / `independentSinceDisplay` | `2023-10-03` / `3 October 2023`   | When this specific shop reopened independently after the family business division |

These are consumed in: `AboutUs.tsx` (founding story, "Years of Trust"
badge, Experience pillar), `WhyChooseUs.tsx` (section description) and
`BusinessHighlights.tsx` (via `businessStats` in `reviews.ts`, which
uses `siteConfig.trustYears`).

When editing founding-story copy, use `trustYears` and `establishedYear`
(1935). Do not write a fixed "100+" anywhere. The Hero text says "nine
decades" and `index.html` says "over 90 years".

---

## Environment variables

This project supports environment variables for dynamic contact and
review values, and for the connection to the admin app (Firebase).

Create a `.env` file in the project root with values such as:

```bash
VITE_WHATSAPP_NUMBER=919415281681
VITE_GOOGLE_REVIEWS_URL=https://g.page/your-review-link
VITE_GOOGLE_MAPS_EMBED_URL=https://www.google.com/maps?q=your+location

# Admin app connection (same four Firebase values as the admin app)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
VITE_SITE_ID=shamsalam
```

If the WhatsApp, reviews or map values are not set, the app falls back
to the defaults in [src/data/siteConfig.ts](src/data/siteConfig.ts). If
any of the API key, project ID, app ID or site ID is missing,
`firebaseReady` is false and the three collections use local fallback
data. Configure the auth domain too, although the readiness check
does not require it. All `VITE_*` values are public in the browser.
The existing `.env.example` omits the Firebase entries. It also lists
`VITE_CONTACT_FORM_ENDPOINT` and `VITE_ANALYTICS_ID`, which the app
does not consume. Contact provides phone and WhatsApp links only.
After changing `.env`, stop
`npm run dev` and start it again.

On Vercel add the same five Firebase values (Project → Settings →
Environment Variables), then redeploy. Values are baked in at build
time.

---

## Content managed from the admin app

The gallery, before/after projects, accessories and their categories are
edited from the phone admin app, StorePilot (site id `shamsalam`), not
in code. See `ADMIN-README.md` for the admin app.

| Website section                     | Admin app tab         | Firestore path                         | Read by (hook in `src/lib/useContent.ts`)    |
| ----------------------------------- | --------------------- | -------------------------------------- | -------------------------------------------- |
| Photos (Gallery page)               | Gallery               | `sites/shamsalam/gallery`              | `useGallery` (`WorkshopGallery.tsx`)         |
| Before & After (Gallery page)       | Restorations          | `sites/shamsalam/restorations`         | `useRestorations` (`BeforeAfterGallery.tsx`) |
| Accessories shop (Accessories page) | Accessories           | `sites/shamsalam/products`             | `useProducts` (`AccessoriesShop.tsx`)        |
| Category names for products         | Settings → Categories | `sites/shamsalam` (field `categories`) | `useProducts` (via `loadSiteCategories`)     |

How it behaves:

- The website reads the live content once per page load. While loading
  it shows "Loading..." (never sample data). The fallback files
  `src/data/gallery.ts`, `restorations.ts` and `products.ts` are used
  ONLY when Firebase is not configured at all (no env values). An
  empty section on a configured site shows "No photos / projects /
  products found".
- **Categories are never hard-coded.** `GalleryImage`,
  `RestorationProject` and `Product` have `category: string`.
- Photos and projects save the category NAME (text) picked in the
  admin app. Products save a category id; the website turns the id
  into a name using the `categories` list of the site document
  (`sites/shamsalam`), and if an id is not found it shows the id made
  readable ("gun-bags" becomes "Gun Bags").
- In the admin app, Settings → Categories is the single list used by
  Products, Photos and Projects. Whatever is created there is what
  visitors see.
- **Accessories dropdown:** it lists EVERY category from the admin app
  (Settings → Categories), even with no products yet, plus any category
  a product already has (`useProducts` returns `siteCategories`).
  Products saved with an old category stay under that old name until
  they are opened in the admin app, given a new category and saved.
  The Gallery and Before & After dropdowns still list only categories
  that have at least one item.
- An item with no category (or a removed one) shows only under "All
  categories".
- Accessories: the price is read from the product detail named
  **Price** (a missing price shows "Ask price"). Products with "Show
  on website" off are hidden. Other details (pack size, etc.) show in
  the product pop-up.
- **Sold out:** the admin app saves an optional `soldOut` field on a
  product. `useContent.ts` maps it with `soldOut: r.soldOut === true`,
  so old products (without the field) are simply "not sold out". A
  sold out product is NOT hidden (that is what "Show on website" is
  for): it stays in the list with a "Sold out" label, a faded photo and
  no Buy button.
- **Several photos:** products and gallery posts can have an optional
  `images` list (up to 5 URLs; the first is the cover and is also
  saved as `image` / `src`). `useContent.ts` builds `images` with the
  helper `photosOf(raw, main)`: it uses the `images` list when
  present, otherwise just the one main photo, so old items keep
  working. Before/after projects are not affected (always 2 photos).
- Photos are on Cloudinary (folders `shamsalam/gallery`,
  `shamsalam/restorations`, `shamsalam/products`), not in `public/`.

Files: `src/lib/firebase.ts` (connection and site id) and
`src/lib/useContent.ts` (loading and mapping).

---

## Pages

| Page         | Route           | What it has                                                                                                                            |
| ------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Home         | `/`             | Hero, legacy, about, services, reviews, stats, why choose us, contact                                                                  |
| Gallery      | `/gallery`      | A sticky **Photos \| Restorations** switch under the navbar. Photos is the default. `?tab=restorations` opens the other one            |
| Accessories  | `/accessories`  | The accessories shop (2 / 3 / 4 / 5 columns at base / sm / lg / xl) with its own dropdown + search. `?product=<id>` opens a product pop-up         |
| Restorations | `/restorations` | No content. Redirects: with `?product=` to `/accessories?product=`, otherwise to `/gallery?tab=restorations` (keeps old links working) |

The header, inner-page padding, root scroll padding and sticky Gallery
switch share `--header` in `src/index.css` (104px below lg, 80px from lg).

### Gallery page switch (`src/pages/GalleryPage.tsx`)

- The open tab is stored in the address (`?tab=photos` or
  `?tab=restorations`), so refresh restores it. Switching replaces the current history entry.
  No `tab` = Photos.
- Both sections stay mounted; the hidden one uses the `hidden` class.
  This keeps each section's category and search choices when you
  switch. Both load their content when the page opens (same cached
  reads, no extra Firestore reads).
- Changing tab scrolls to the top. Each tab button shows the item
  count.
- `BeforeAfterGallery.tsx` shows only the first `LIMIT = 6` projects
  until "Show all N projects" is tapped. Changing the category or
  search resets it to 6. The "Show all" button only appears when there
  are more than 6 results.

### Scrolling to the top

`ScrollToTop` (inside `App.tsx`) scrolls to the top whenever the page
path changes. Changing only `?product=` or `?tab=` does not trigger it.
In `Navbar.tsx`, tapping the link of the page you are already on
scrolls smoothly to its top.

### Filter bar (`src/components/ui/FilterBar.tsx`)

One shared component used on Gallery, Restorations and Products:
The category dropdown stacks above search and the live result count below 420px. A disabled dropdown reserves space during loading. It disappears if there are no categories.
Props: `categories`, `category`, `onCategory`, `query`, `onQuery`,
`placeholder`, `count`, `loading`.

### Photos and images

All photos are shown whole (`object-contain`): gallery tiles, product
photos, the product pop-up and the before/after slider. Nothing is
cropped. If photos have different sizes, empty space shows around them.

`BeforeAfterSlider.tsx` shows both the Before and After photo inside the
same 4:3 box with `object-contain`, so photos of different sizes both
show fully. Props: `beforeImage`, `afterImage`, `altText`.

### Several photos: `PhotoSlider` (`src/components/shared/PhotoSlider.tsx`)

Swipe left / right through photos, like an Instagram post. It is a plain
horizontal scroll-snap row (no library), with small previous / next
arrows at all widths, and dots at the bottom. One photo = a plain
image (no dots or arrows). Props: `images: string[]`, `alt`, optional
`imgClassName`, optional `onImageClick(index)`. It fills its parent
(`h-full w-full`), so the parent must have a size (for example
`aspect-square`). Use `key={item.id}` on it so it resets when another
item opens.

When `onImageClick` is given, tapping a photo calls it with the photo's
number and the photo shows a zoom-in cursor. A swipe does not count as a
tap (the browser only sends a click for a real tap). Both users of the
slider pass it, to open the zoom view.

Used in: `ProductModal.tsx` (big product photo) and the gallery viewer
in `WorkshopGallery.tsx`. Grid cards (`ProductCard.tsx`, gallery tiles)
show only the cover photo plus a small "photos" badge with the count
when an item has 2 or more.

### Pinch to zoom: `ZoomViewer` (`src/components/shared/ZoomViewer.tsx`)

A full-screen photo view with zoom. Props: `images: string[]`,
`startIndex`, `alt`, `onClose`.

- **Phone:** pinch with two fingers to zoom (up to 5x), drag with one
  finger when zoomed in, double-tap to zoom in or back out. If you let
  go while nearly zoomed out, it snaps back to normal size.
- **Computer:** mouse wheel zooms, double-click zooms, drag moves.
- Several photos: previous / next arrows and a "2 / 4" counter; the
  arrow keys also work. Esc or the X closes it.
- It is built with plain pointer events (no library, no new package).
  The image area has `touch-none`, so the browser does not scroll or
  zoom the page while you pinch.
- Sits above everything (`z-[80]`, the pop-up and viewer are `z-[60]`).
  While it is open, Esc closes only the zoom view, not the pop-up under
  it.

---

## Accessories and WhatsApp

- `ProductCard.tsx`: compact card (cover photo with a photo-count
  badge, category, name, price, Buy). Tapping the photo or name opens
  the large view; Buy goes straight to WhatsApp. A sold out product
  shows a "Sold out" label on the photo, a faded photo and a "Sold
  out" box in place of the Buy button.
- `ProductModal.tsx`: large pop-up with the swipeable photos
  (`PhotoSlider`, tap a photo to zoom), category, name, price, a
  "Sold out" label when it applies, description, the details list, a
  **Buy on WhatsApp** button (or a disabled "Sold out" box) and a
  **Share** button. Closes with the X, a tap outside, or Esc.
- **Share button:** on phones it opens the phone's share sheet
  (`navigator.share`). Where that is not available (most computers) it
  copies the product link and the button says "Link copied" for 2
  seconds. The link is `/accessories?product=<id>`. A sold out product
  can still be opened and shared.
- The open product is kept in the web address as `?product=<id>` (for
  example `/accessories?product=abc123`). That is the link sent in
  WhatsApp, and opening it shows that product's pop-up directly.
  Older links with `/restorations?product=` still work through the
  redirect in `RestorationsPage.tsx`.
- `src/lib/productWhatsapp.ts`:
  - `normalizeNumber()` turns `9415281681`, `09415281681` or
    `+91 94152 81681` into `919415281681`.
  - `productWhatsappHref(product)` builds the WhatsApp link. The
    message has the product name, category, price, a link to the
    product photo (the cover photo) and a link to the product on the
    website (`/accessories?product=<id>`).
  - The number used is the product's own `whatsapp` number if the
    owner set one in the admin app, otherwise
    `siteConfig.contact.whatsappNumber`. This lets each of several
    owners get the buyers for their own products.
- `Product` type has optional `whatsapp`, `details`, `images` and
  `soldOut` fields; `useContent.ts` fills them (`toProduct`).

---

## Content editing guide

### Business text

Update text directly in the data files under [src/data](src/data):

- [src/data/services.ts](src/data/services.ts)
- [src/data/reviews.ts](src/data/reviews.ts)
- [src/data/timeline.ts](src/data/timeline.ts)
- [src/data/gallery.ts](src/data/gallery.ts),
  [src/data/restorations.ts](src/data/restorations.ts) and
  [src/data/products.ts](src/data/products.ts) are only the fallback
  used when Firebase is not configured (see "Content managed from the
  admin app"). They no longer define the categories shown to visitors.

#### Google rating

- **Default location:** `src/data/reviews.ts` (exported as
  `googleRating`).
- **Default value:** `googleRating.average` is set to `5` in the data
  file. Update this value to reflect a different displayed average
  rating.

#### Business stats (Business Highlights section)

Default `businessStats` in `src/data/reviews.ts`:

- Years of Trust: **calculated** from `siteConfig.trustYears` (counts
  from 1935; 91+ in 2026)
- Repairs Completed: **12,500+**
- Restorations Completed: **1,900+**
- Happy Customers: **5,500+**

Update the `value` field per stat in that array to change the fixed
numbers; `suffix` (`"+"`) and `label` can also be edited per entry. Do
not hard-code the Years of Trust value.

### Photos

| What                            | Where it comes from                                | Path is set in                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero background (desktop)       | `public/hero/grandfather-desktop.webp`             | `Hero.tsx` (`<picture>` source at 768px and above)                                                                                                                        |
| Hero background (mobile/tablet) | `public/hero/grandfather-mobile.webp`              | `Hero.tsx` (default `<img>` source below 768px)                                                                                                                           |
| About Us photo                  | `public/about.png`                                 | `AboutUs.tsx` (`<img src>`)                                                                                                                                               |
| Family legacy photos            | Unused paths only (no local family folder)                              | `photo` field per entry in `timeline.ts` (data exists but is not yet rendered in `LegacyTimeline.tsx`; add an `<img src={gen.photo}>` there if you want these to display) |
| Google review screenshots       | `public/reviews/review-01.png` ... `review-08.png` | `reviewScreenshots` array in `reviews.ts`                                                                                                                                 |
| Gallery photos                  | Admin app, Gallery tab (up to 5 per post)          | `useGallery` in `useContent.ts`                                                                                                                                           |
| Restoration before/after photos | Admin app, Restorations tab                        | `useRestorations` in `useContent.ts`                                                                                                                                      |
| Product photos                  | Admin app, Accessories tab (up to 5 per product)   | `useProducts` in `useContent.ts`                                                                                                                                          |

General rule: for the sections handled by the admin app, upload in the
admin app. For the others, drop the image file into the matching
`public/` subfolder, then either match the existing filename or update
the path string in the relevant `data/*.ts` file.

#### Responsive hero images

The homepage hero uses two separate WebP images so each interface gets a
composition suited to its screen:

- Desktop (768px and wider): `public/hero/grandfather-desktop.webp`
- Mobile and smaller screens (below 768px):
  `public/hero/grandfather-mobile.webp`

Both paths are selected in `src/components/sections/Hero.tsx` with a
`<picture>` element. The image uses `object-fit: cover` in the
`.archive-cover` composition. Check the focal point at the 768px switch
when replacing a photograph. The navbar displays the firm name alone.

### Layout and sections

The page sections are in
[src/components/sections](src/components/sections). Each section can be
customized without changing the app structure.

### Footer and nav

- [src/components/layout/Footer.tsx](src/components/layout/Footer.tsx)
- [src/components/layout/Navbar.tsx](src/components/layout/Navbar.tsx)
- [src/components/layout/WhatsAppFloatButton.tsx](src/components/layout/WhatsAppFloatButton.tsx)

#### Navbar behaviour

- Desktop shows the full `links` array in `Navbar.tsx` and the contact CTA.
- The phone and tablet brand row sits above a horizontally scrollable
  link row. Legacy and Services are omitted from this row.
- React Router links and `ScrollToTop` handle cross-page anchors after
  mounting. The hero and footer point to `/gallery?tab=restorations`.
  The footer Shop link points to `/accessories`.
- Reselecting the current inner route scrolls up. Active styles use
  the route and hash. Navbar heights follow `--header`.

---

## Notes

- The current project is meant to be a polished brand website rather
  than a full e-commerce app.
- The contact section is intentionally minimal and does not duplicate
  the footer details.
- Before/after projects are on the Gallery page (Restorations tab).
  `/restorations` only redirects.
- The Accessories shop is on its own page (`/accessories`). It is not
  on the Home page.
- For real launch content, replace demo placeholders such as the
  email, social URLs, and review links.

---

## Common commands

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

If you need to update the brand identity, business details, or launch
content, start in [src/data/siteConfig.ts](src/data/siteConfig.ts).

### Homepage Sections

These files contain the section layout and visible text:

- [src/components/sections/Hero.tsx](src/components/sections/Hero.tsx)
- [src/components/sections/AboutUs.tsx](src/components/sections/AboutUs.tsx)
- [src/components/sections/LegacyTimeline.tsx](src/components/sections/LegacyTimeline.tsx)
- [src/components/sections/Services.tsx](src/components/sections/Services.tsx)
- [src/components/sections/Reviews.tsx](src/components/sections/Reviews.tsx)
- [src/components/sections/BusinessHighlights.tsx](src/components/sections/BusinessHighlights.tsx)
- [src/components/sections/WhyChooseUs.tsx](src/components/sections/WhyChooseUs.tsx)
- [src/components/sections/Contact.tsx](src/components/sections/Contact.tsx)

### Inner-page sections

- [src/components/sections/BeforeAfterGallery.tsx](src/components/sections/BeforeAfterGallery.tsx)
  (Gallery page, Restorations tab)
- [src/components/sections/WorkshopGallery.tsx](src/components/sections/WorkshopGallery.tsx)
  (Gallery page, Photos tab)
- [src/components/sections/AccessoriesShop.tsx](src/components/sections/AccessoriesShop.tsx)
  (Accessories page)

### Data-Driven Content

Most text content is stored in these files:

- [src/data/services.ts](src/data/services.ts)
- [src/data/reviews.ts](src/data/reviews.ts)
- [src/data/timeline.ts](src/data/timeline.ts)
- [src/data/siteConfig.ts](src/data/siteConfig.ts)
- Fallback only (live content comes from the admin app):
  [src/data/restorations.ts](src/data/restorations.ts),
  [src/data/gallery.ts](src/data/gallery.ts),
  [src/data/products.ts](src/data/products.ts)

If you want to change wording, service titles or review details, start
here. To change gallery photos, before/after projects, accessories,
their prices, sold out status, WhatsApp numbers or categories, use the
admin app.

---

## How to Run the Project

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev -- --host 0.0.0.0
```

Then open:

```text
http://localhost:5173/
```

Build for production:

```bash
npm run build
```

---

## Deploying on Vercel

The site is hosted on Vercel (`shamsalamgunhouse.vercel.app`). Add the
five Firebase values (see "Environment variables") and redeploy after
changing them.

Because the site is a single-page app, links such as
`/accessories?product=...` and `/gallery?tab=restorations` must be
served by `index.html`. Make sure the project has a `vercel.json` in the
root with:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Without it, opening a product link directly (for example from WhatsApp)
or refreshing `/gallery` can show a 404.

---

## Recommended Editing Workflow

1.  Update business identity in
    [src/data/siteConfig.ts](src/data/siteConfig.ts)
2.  In the admin app: create the categories (Settings → Categories),
    then upload gallery photos, before/after projects and accessories
    (with Price, extra photos if wanted, and a WhatsApp number if an
    owner has his own). Turn on "Sold out" when an accessory runs out
3.  Update contact details and social links
4.  Edit service/review/timeline copy in the data files
5.  Update SEO metadata in [index.html](index.html)
6.  Run the project locally and verify the result

---

## Important Notes for Future AI Assistants

When updating this project, preserve these rules:

- Keep business content in the data files whenever possible
- Gallery, before/after projects and accessories come from the admin
  app through the hooks in `src/lib/useContent.ts` (`useGallery`,
  `useRestorations`, `useProducts`). Each hook returns
  `{ items, loading }` (`useProducts` also returns `siteCategories`).
  Use these hooks in components; do not import `gallery.ts`,
  `restorations.ts` or `products.ts` for the lists
- Never hard-code category lists. Build the dropdown from the
  categories present on the loaded items (see `WorkshopGallery.tsx`);
  the Accessories dropdown also adds the categories from the site
  document. Do not bring back `productCategoryNames`,
  `galleryCategories` or `restorationCategories` as fixed lists in
  components or types
- The `category` field of `GalleryImage`, `RestorationProject` and
  `Product` is a plain `string`
- Use `FilterBar` for any new list that needs a category dropdown and
  search
- Show photos whole (`object-contain`); do not crop with
  `object-cover`
- Items can have several photos: `GalleryImage.images` and
  `Product.images` (optional, first = cover). Always fall back to the
  single `src` / `image` when `images` is missing, and show several
  photos with `PhotoSlider`, not a new carousel
- Photo zoom is `ZoomViewer`. Open it from `PhotoSlider`'s
  `onImageClick`. Do not add a zoom library
- `Product.soldOut` is optional. Treat a missing value as "not sold
  out". A sold out product stays visible, shows a "Sold out" label and
  has no Buy button (card and pop-up). Do not hide sold out products
  and do not build a WhatsApp link for them
- Product WhatsApp links must be built with `productWhatsappHref()` so
  the product's own number is used; the default number is
  `siteConfig.contact.whatsappNumber`
- Do not hard-code business details directly into components unless
  necessary
- Use the existing `siteConfig` as the main source of truth for
  contact details
- Years of trust are counted from 1935: use `siteConfig.trustYears`
  (and `siteConfig.establishedYear`) everywhere. Never write a fixed
  "100+" and never use 1958
- Replace placeholder images before publishing
- Keep the business name as Sham's Alam Gun House everywhere it
  appears
- Keep section vertical spacing consistent --- see [Section
  spacing](#section-spacing) below; don't reintroduce the old, larger
  `py-28 sm:py-36` spacing
- Keep horizontal-scroll sections (`Services`, `Reviews`,
  `WhyChooseUs`) using the scroll pattern described below rather than
  reverting to a wrapping grid, unless asked
- Keep the phone navbar as a visible link row under the logo (no
  hamburger) unless asked
- Keep Restorations and Photos together on the Gallery page as a
  switch (one visible at a time, Photos default), and Accessories on
  its own page. Do not stack them one below another again unless asked
- Keep `ScrollToTop` in `App.tsx` so every new page starts at the top
- Keep `overflow-x: clip` and the iron background on `html` and `body`
  in `src/index.css`: they stop the phone page from opening zoomed in,
  scrolling sideways or showing a black line (use `clip`, not
  `hidden`, so sticky elements keep working)
- Keep the Gallery page switch's offsets (`top-[var(--header)]`) in
  step with the navbar height
- In Tailwind v3, avoid arbitrary-value classes with nested
  `calc()`/`max()` and commas (e.g. `px-[max(2.5rem,calc(...))]`) ---
  the class scanner can silently fail to pick these up. Prefer plain
  responsive padding (`px-6 sm:px-8 lg:px-12`) instead

---

## Quick Summary

If you want to make the site your real business website, the most
important files to edit are:

- [src/data/siteConfig.ts](src/data/siteConfig.ts) for name, address,
  phone, email, hours, legal info, the default WhatsApp number, and
  the founding-story fields
- [src/data/timeline.ts](src/data/timeline.ts) for family history
- [src/data/services.ts](src/data/services.ts) for services offered
- the admin app for before/after work, gallery photos, accessories
  (including sold out) and categories
- [src/data/reviews.ts](src/data/reviews.ts) for social proof and
  business stats
- [index.html](index.html) for SEO and browser metadata

---

## Final Note

This project is set up to be easily customized for Sham's Alam Gun
House. If you paste this README into another AI tool, it should be able
to understand the project structure, where to edit content, and how to
continue development.

### Typography and tokens

`public/fonts/` contains Jost for text and controls, Cormorant Garamond
for display text, its italic face for family names and both OFL licences.
`index.html` preloads the two upright faces. `tailwind.config.ts` maps
`font-display` and `font-signature` to Cormorant. Both `font-body` and
the legacy label utility `font-mono` use Jost.

In `src/index.css`, tune `--type-title`, `--type-section`,
`--type-compact`, `--type-copy` and `--type-label` for fluid sizing.
The cover has separate responsive title rules. `--gutter`,
`--heading-gap`, `--header` and `--feedback` control spacing, offsets
and control transitions.

### Shared style utilities

Reusable class combinations live in `src/index.css` under
`@layer components`, e.g. `.btn-primary`, `.btn-ghost`, `.card-surface`,
`.section-heading`, `.eyebrow`, `.glass-panel`. Prefer editing these
over changing className strings in every component --- they're the
site's design system in CSS form.

---

## Animations

Animations are built with **Framer Motion**. Two conventions:

1.  **Scroll reveals** --- most home-page sections use
    `<RevealOnScroll>` (`src/components/ui/RevealOnScroll.tsx`), which
    fades and slides content in once when it scrolls into view. Usage:

    ```tsx
    <RevealOnScroll direction="left" delay={0.1}>
      <YourContent />
    </RevealOnScroll>
    ```

    `direction` accepts `up | left | right`; `delay` staggers multiple
    items (commonly `(index % n) * 0.08`). The compact grids on the
    Gallery and Accessories pages (photos, projects, products) do not
    use it, so filtering and searching feel instant.

2.  **One-off animations** --- the Hero's single entrance and the
    animated stat counters use `motion.*` components directly, since
    they need custom timing not covered by `RevealOnScroll`.

The animated number counters (Business Highlights) use a custom hook,
`src/hooks/useCountUp.ts`, driven by `requestAnimationFrame` rather than
Framer Motion, for finer control over the counting easing.

**Reduced motion:** `src/index.css` includes a `prefers-reduced-motion`
media query that collapses all animation/transition durations to
near-zero and disables smooth scrolling. The hero, reveals and
counter hook also use Framer Motion's `useReducedMotion` to bypass
movement and render final values.

To adjust animation feel site-wide: tweak the `transition` defaults
inside `RevealOnScroll.tsx` (duration, easing curve). To adjust one
section's animation only, edit that section's own `motion.*` props.

### Horizontal scroll sections

`Services`, `Reviews`, and `WhyChooseUs` use a horizontal,
snap-scrolling row. The focusable `.archive-row` region owns the
scroll container, gutters, thin scrollbar and snap positions. Keep
children non-shrinking. The phone navigation and `PhotoSlider`
retain hidden scrollbars.

---

## Adding New Pages

The app is already wired for multi-page growth via `react-router-dom`.
To add a page (e.g. a dedicated Blog):

1.  Create `src/pages/Blog.tsx`:

    ```tsx
    export default function Blog() {
      return (
        <section className="pt-[var(--header)] container-px">
          {/* content */}
        </section>
      );
    }
    ```

2.  Register the route in `src/App.tsx`:

    ```tsx
    import Blog from "@/pages/Blog";
    // ...
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog" element={<Blog />} />
    </Routes>;
    ```

3.  Add a link to it in `src/components/layout/Navbar.tsx`'s `links`
    array (use a real path like `/blog` instead of a `#anchor`).

4.  If deploying to a static host, make sure it's configured to fall
    back to `index.html` for unknown paths (SPA routing). On Vercel see
    "Deploying on Vercel".

`Navbar`, `Footer`, and `WhatsAppFloatButton` are already outside
`<Routes>` in `App.tsx`, so they'll automatically appear on the new page
too. `ScrollToTop` also covers new pages automatically.

---

## Reusable Components

| Component              | Location                                  | Purpose                                                                                                                                                                                  |
| ---------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`, `LinkButton` | `components/ui/Button.tsx`                | Primary/ghost CTA styles, as a `<button>` or `<a>`                                                                                                                                       |
| `SectionHeading`       | `components/ui/SectionHeading.tsx`        | Eyebrow + title + description header, used at the top of every section. The `compact` prop gives a tight, left-aligned version (small title, no divider) used on Gallery and Accessories |
| `FilterBar`            | `components/ui/FilterBar.tsx`             | Category dropdown + search box (+ count), used on Gallery, Restorations and Products                                                                                                     |
| `RevealOnScroll`       | `components/ui/RevealOnScroll.tsx`        | Scroll-triggered fade/slide wrapper                                                                                                                                                      |
| `Divider`              | `components/ui/Divider.tsx`               | Thin horizontal rule for separating content                                                                                                                                              |
| `BeforeAfterSlider`    | `components/shared/BeforeAfterSlider.tsx` | Draggable before/after comparison, both photos shown whole, keyboard-accessible                                                                                                          |
| `PhotoSlider`          | `components/shared/PhotoSlider.tsx`       | Swipe through several photos (dots, arrows at all widths); one photo = plain image; optional `onImageClick` to open the zoom view                                                           |
| `ZoomViewer`           | `components/shared/ZoomViewer.tsx`        | Full-screen photo with pinch / double-tap / wheel zoom, drag, and previous / next for several photos                                                                                     |
| `ProductCard`          | `components/shared/ProductCard.tsx`       | Compact product card with photo-count badge and Sold out label; opens the pop-up, Buy opens WhatsApp                                                                                     |
| `ProductModal`         | `components/shared/ProductModal.tsx`      | Large product view with swipeable, zoomable photos, details, "Buy on WhatsApp" (or Sold out) and Share                                                                                   |

Favor extending these over writing new one-off markup --- most visual
consistency in the site comes from every section reusing the same
handful of primitives.

---

## Best Practices Followed

- **Content/component separation** --- business text lives in
  `src/data/`; gallery, before/after projects, accessories and
  categories live in Firebase (edited from the admin app). The data
  files are fallback only when Firebase is not configured. Section headings and some introductory copy live in JSX.
- **Single source of truth** --- `siteConfig.ts` centralizes business
  identity so contact details and founding-story facts never drift out
  of sync between sections.
- **Typed data contracts** --- every content shape (`Product`,
  `Service`, `TimelineGeneration`, etc.) is defined once in
  `src/types/index.ts`. Live Firebase items are mapped into these same
  types in `useContent.ts`.
- **Component boundaries** --- `sections/` never import from each
  other; shared logic lives in `shared/`, `ui/` or `lib/` instead,
  keeping each section independently movable/removable.
- **Path aliases** (`@/`) instead of long relative imports
  (`../../../data/...`), configured in both `tsconfig.json` and
  `vite.config.ts`.
- **Environment-driven config** --- anything environment-specific
  (WhatsApp number, map embed, Firebase values, site id) is read from
  `import.meta.env`, never hardcoded, with safe fallbacks for local
  development.
- **Consistent, tightened spacing** --- see [Section
  spacing](#section-spacing) below.

---

## Section spacing

All major Home sections use `py-16 sm:py-20` for vertical rhythm
(reduced from an earlier `py-28 sm:py-36`). `BusinessHighlights` uses a
slightly smaller `py-14 sm:py-16`. The full-viewport `Hero`
(`min-height: 100svh`) is intentionally excluded from this pattern. Internal
gaps below section headings (e.g. before a filter row or review
summary) were also tightened, typically from `mb-14` to `mb-8`. Keep
new sections within this range rather than reintroducing the old,
larger spacing.

The Gallery and Accessories sections are tighter on purpose:
`py-5 sm:py-8`, `<SectionHeading compact />`, and `py-16` for the
loading and empty messages. Home sections keep the spacing above.

---

## Performance Optimizations

`App.tsx` loads Gallery and Accessories through React.lazy and
Suspense. Their shared code, including Firestore, is deferred on Home.
The review screenshots remain original PNGs with lazy loading and
reserved aspect ratios. The hero uses responsive WebP sources.

- **Lazy-loaded images** --- every content image (`loading="lazy"`)
  below the hero fold is deferred until it's near the viewport. In
  `PhotoSlider` only the first photo loads eagerly; the other photos
  load lazily as they are swiped to.
- **Code splitting** --- `vite.config.ts` splits
  `react`/`react-dom`/`react-router-dom` and `framer-motion` into
  separate vendor chunks, so route/library code caches independently
  from your own code.
- **Animate-once reveals** --- `RevealOnScroll` uses
  `viewport={{ once: true }}`, so animations don't re-trigger or keep
  listening after the first play.
- **Client-side filtering** --- category and search filters use array
  `.filter()` on already-loaded data rather than re-fetching.
- **One cached query per collection per page load** --- `useContent.ts`
  caches each collection for the page load, so several components
  share one request. A query can return multiple billable documents. The Gallery page reads the gallery and the projects
  once each (both tabs load together); the Accessories page reads the
  products once plus one read of the site document (`sites/shamsalam`)
  for the category names. Several photos per item and the `soldOut`
  field add no reads (they are inside the same document). These count
  toward the free Firestore limit shared with the other websites; see
  `ADMIN-README.md` section 8.
- **No unnecessary client state libraries** --- the project relies on
  local component state and props; there's no global state library to
  ship or hydrate. The zoom view uses plain pointer events, not a
  gesture library.

**For production, also consider:** converting remaining non-WebP images
to WebP/AVIF (the two responsive hero images are already WebP), adding
explicit `width`/`height` attributes (or `aspect-ratio` CSS, already
used in several sections) to prevent layout shift, and serving images
from an image CDN that can resize on the fly.

---

## SEO Considerations

- `index.html` includes descriptive `<title>`,
  `<meta name="description">`, Open Graph, and Twitter Card tags ---
  update these with the real business name/description before launch.
  They say "over 90 years of trust".
- The hero and each visible inner page have an H1. Compact
  `SectionHeading` renders the inner-page H1.
- `PageMetadata` updates the title, description and canonical link in
  the browser. Product queries canonicalize to Accessories. The
  Restorations tab has a separate canonical URL. Social previews
  share the static homepage metadata and desktop portrait.
- Page text (services, about, reviews, contact) is static JSX. The
  gallery, before/after projects and accessories are loaded in the
  browser from Firebase after the page opens (the site is not
  pre-rendered), so crawlers that do not run JavaScript will not see
  those items.
- `alt` text is required and descriptive on every content image.
  Gallery photos use the title (or caption) set in the admin app as
  `alt`; in `PhotoSlider` each photo's alt gets "(2 of 4)" added. Give
  real review screenshots distinct, descriptive `alt` text
  (e.g. "Google review from Punit Chand") rather than a repeated
  generic string.
- Update the deployed origin in `index.html`, `public/sitemap.xml`
  and `public/robots.txt` together when changing domains.

---

## Accessibility Considerations

- **Visible focus states** --- `:focus-visible` is styled globally in
  `index.css` with a brass outline, so keyboard users can always see
  what's focused.
- **Keyboard-operable before/after slider** --- `BeforeAfterSlider`
  responds to arrow keys when focused, not just drag gestures.
- **Gallery switch** --- the Photos | Restorations buttons use
  `role="tab"` with `aria-selected`, and each section is a
  `role="tabpanel"`.
- **Dialogs** --- the product pop-up, the gallery photo viewer and the
  zoom view close with Esc, the X button, or (pop-up and viewer) a tap
  outside. The zoom view also uses the arrow keys for previous / next.
- **`aria-label`s** on icon-only controls (photo viewer close, zoom
  close, product pop-up close, WhatsApp float button, slider, previous
  / next photo buttons, Share button) since they have no visible text.
  The category dropdown and search box have `aria-label`s too.
- **Reduced motion respected** --- see [Animations](#animations).
- **Color contrast** --- the ivory-on-iron and ash-on-charcoal text
  pairings were chosen to stay comfortably readable at body-copy
  sizes; if you customize the palette, re-check contrast with a tool
  like the [WebAIM contrast
  checker](https://webaim.org/resources/contrastchecker/).
- **Navigation** includes a skip link and focusable horizontal rows.
  Gallery tabs support Left, Right, Home and End. The comparison
  slider supports Left and Right in five-point steps plus Home and End.
- **Viewer focus** uses `src/hooks/useModal.ts` with native
  `showModal()`, body scroll locking and trigger focus restoration.
  Enter and Space open the current image. Escape dismisses the top layer.

---

## Troubleshooting

- **Home page opens slightly zoomed in, scrolls sideways, or shows a
  thin black line on the left on a phone (it fixes itself after
  scrolling):** something on the page is wider than the screen while
  it animates in. `src/index.css` must keep `overflow-x: clip` and the
  iron background on `html` and `body`. If it still happens, check the
  `RevealOnScroll` sections that slide in from the left or right.
- **Accessories dropdown shows only one old category (for example
  "Cap"):** the products still have the old category. Open each product
  in the admin app, pick the new category and Save. Categories created
  in Settings → Categories already show in the dropdown even with no
  products. If the dropdown is still wrong, press F12 → Console and
  look for a red `[shams] site categories failed` line (the site
  document could not be read).
- **Gallery or Before & After dropdown only lists one category:**
  expected. Only categories that have at least one item are listed.
  Check the items' categories in the admin app.
- **Photos or projects show under "All categories" only:** the item
  has no category, or its category was removed. In the admin app
  (Gallery / Restorations) tap the "Move them to..." button.
- **A product opens a blank page or 404 from a WhatsApp link:** the
  Vercel SPA fallback is missing. Add `vercel.json` (see "Deploying on
  Vercel") and redeploy.
- **An old WhatsApp link with `/restorations?product=` does not open
  the product:** `RestorationsPage.tsx` must be the redirect version
  (see "Pages").
- **Buy opens the shop number instead of the owner's:** the product
  has no number saved. Open it in the admin app and fill in "WhatsApp
  number for this product".
- **Product shows "Ask price":** the Price box was left empty in the
  admin app.
- **A product or gallery post shows only one photo although several
  were added:** save the item again in the admin app (tap Save after
  adding photos), make sure this website is the latest version
  (`useContent.ts` with `photosOf`, `PhotoSlider.tsx`), and reload the
  page.
- **A product is marked Sold out in the admin app but the website
  still shows Buy:** make sure this website is the latest version
  (`useContent.ts` with `soldOut: r.soldOut === true`, `types/index.ts`
  with `soldOut?`, `ProductCard.tsx`, `ProductModal.tsx`), and that the
  product was saved after turning the switch on. Reload the page.
- **The Sold out switch is missing in the admin app:** it is shown only
  for sites with `options.soldOut: true` in the admin app's
  `sitePresets.js` (see `ADMIN-README.md`).
- **Tapping a photo does not open the zoom view:** `PhotoSlider.tsx`
  must be the version with `onImageClick`, and the parent must pass it
  (`ProductModal.tsx`, `WorkshopGallery.tsx`). A swipe never opens it,
  only a tap.
- **The page scrolls or the browser zooms while pinching in the zoom
  view:** the image area of `ZoomViewer.tsx` must keep the `touch-none`
  class.
- **The Share button only says "Link copied":** expected on computers
  and browsers without a share sheet. On a phone over https it opens
  the share sheet.
- **Header overlap** — verify the rendered height against `--header`
  in `src/index.css`, including the Gallery sticky offset.

- **A page opens scrolled down instead of at the top:** `ScrollToTop`
  is missing from `App.tsx`.
- **Website shows nothing (Loading, then "No ... found"):** check
  `VITE_SITE_ID` and the four Firebase values on Vercel, then
  redeploy. Without these values the old sample data files are shown
  instead.

---

## Verification and known limitations

The December 2026 pass used `npm run lint`, `npm run build` and
`npm run dev -- --host 127.0.0.1` with an external Playwright
installation. There is no bundled browser test command.

- Chromium checks covered widths from 320 to 1920px, mobile and
  desktop navigation, sticky offsets, reduced motion, filters, search,
  modal URLs, Escape, return focus, multi-image navigation and
  emulated double-tap, pinch and wheel zoom. Screenshots were inspected
  at phone, tablet and desktop sizes.
- The live collections returned photos and products. Browser-only
  fixtures exercised the empty restoration collection's comparison
  controls, expansion beyond six entries and sold-out presentation.
  Direct loads, refreshes and legacy redirects were also checked with
  fixtures. The Share API payload was intercepted and the clipboard
  fallback tested. Contact destinations were checked without sending
  messages. No admin documents were changed.
- Real-device gestures, system share sheets, assistive technology and
  deployed Vercel routing still need independent verification.
  Filtering can move results. No field Core Web Vitals score was measured.
- Vite warns about the roughly 585 kB shared inner-page chunk. The
  original eight review PNGs total roughly 7 MB. Check readability
  before optimizing screenshot delivery.
- Failed Firestore reads resolve to cached empty results until reload.
  Missing product photography may reference `/logo.png`, which is absent.
  Some fallback sample image paths also lack local assets. Verify the
  configured business details and placeholder social URLs before launch.
- Keep StorePilot mapping and the public reader synchronized when
  extending the schema. Check both populated and empty collections,
  old single-image records, visibility, categories and deep links.

## Future Enhancements

Ideas for growing this project beyond the current marketing-site scope
(the admin dashboard for gallery, before/after and accessories is done:
it is the shared admin app):

- **Online appointment booking** --- a calendar/slot picker for
  scheduling drop-offs, backed by a booking API.
- **Customer login** --- accounts so customers can view their service
  history.
- **Repair status tracking** --- a "track my repair" page/portal tied
  to a job ID.
- **Online payments** --- replacing the WhatsApp "Buy" flow with real
  checkout (Razorpay/Stripe) once the business is ready to sell
  online.
- **Inventory management** --- stock counts for the Accessories Shop
  (a simple Sold out switch already exists).
- **Product categories as dedicated pages** --- SEO-friendly category
  landing pages instead of in-page filters only.
- **Blog section** --- for gunsmithing tips, maintenance guides, and
  shop news (also good for SEO).
- **Live Google Reviews integration** --- swap the manual screenshot
  gallery for the real Google Places API once budget/quota allows.
- **Multi-language support** --- Hindi/regional language toggle via
  `react-i18next` or similar.
- **Dark/Light theme toggle** --- the current dark theme is
  intentional to the brand, but a light mode could be added using
  Tailwind's `dark:` variant infrastructure already present in
  `tailwind.config.ts` (`darkMode: 'class'`).
- **Email notifications** --- automated confirmation emails when the
  contact form or booking flow is submitted.
- **WhatsApp order automation** --- a bot/Business API flow to
  auto-acknowledge "Buy" and booking messages.
- **Analytics dashboard** --- internal reporting on popular
  services/products and conversion from the contact form (the
  `VITE_ANALYTICS_ID` env var is already reserved for this).
- **Pre-rendering** --- evaluate rendering and indexing with real crawler tests before changing the SPA.
- **Faster photos** --- Cloudinary `f_auto,q_auto` with 2 or 3 fixed
  sizes.
- **Legacy timeline photos** --- render `gen.photo` from `timeline.ts`
  inside `LegacyTimeline.tsx` (currently unused data field).
- **Editable reviews and services from the admin app** --- not built
  yet; reviews screenshots and services still live in the data files.
