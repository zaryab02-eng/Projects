# StorePilot: one phone app for many websites

Last updated: 1 Dec 2026

(Earlier called "Website Admin". The app name is now **StorePilot** everywhere: login screen, installed app name, browser title.)

## 0. Quick facts (read this first in a new chat)

| Item                        | Value                                                                                                                                                                                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| What it is                  | Installable phone app (PWA) called **StorePilot**, where a website owner changes his own website: products, photos, categories (and before/after projects for sites that need it)                                                                                                                            |
| Stack                       | React + Vite + Tailwind, Firebase Auth + Firestore, Cloudinary (photos), Cloudflare Pages (hosting)                                                                                                                                                                                                          |
| Folder                      | `admin-app` (inside the repo `zaryab02-eng/Projects`, next to `natusz-website`)                                                                                                                                                                                                                              |
| Hosting                     | Its own Cloudflare Pages project (`natusz-admin`), separate from every website                                                                                                                                                                                                                               |
| One app, many sites         | Each login is linked to ONE `siteId`; it only sees and edits that site. Sites so far: `natusz`, `shamsalam`. Each site's tab names, extra screens and extra options are set in `src/data/sitePresets.js`                                                                                                     |
| Names follow the website    | The app shows the same words the website uses. Natusz: Products, Photos. Gun House (`shamsalam`): Accessories, Gallery, Restorations. Buttons and messages use the same words ("Add accessory", "New restoration"). Set in `sitePresets.js` → `labels`                                                       |
| Nothing extra               | A site only sees the tabs, boxes and switches its website really uses (for example Gun House has no "Show on home page" and no sample products)                                                                                                                                                              |
| Categories                  | ONE list per site (Settings → Categories). It is used by products, and (for sites with photo categories) also by photos and projects. Nothing about categories is fixed in code                                                                                                                              |
| Several photos              | A product or a gallery photo can have up to 5 photos (swipe on the website, like an Instagram post). The first one is the "Main" photo. Switched on for products and gallery on every site unless `options.multiPhotoProducts` / `multiPhotoGallery` is `false`. Before/after projects keep exactly 2 photos |
| Language                    | Simple English only                                                                                                                                                                                                                                                                                          |
| Never change without asking | Firestore data format (section 3), `firestore.rules`, the Cloudinary upload logic in `src/lib/upload.js`                                                                                                                                                                                                     |
| Keep                        | `noindex` and the title "StorePilot" in `index.html` (so Google never lists the admin)                                                                                                                                                                                                                       |

```
                         ┌────────────────────────────────────────────┐
 StorePilot (ONE copy,   │ Firebase (ONE project)                     │       Website A  (natusz)
 hosted once) ──────────►│  Auth:      logins                         │◄────── reads sites/natusz/...
  login → users/{uid}    │  Firestore: users/{uid}   → siteId         │
  → edits its own site   │             sites/natusz/...               │◄────── Website B  (shamsalam)
                         │             sites/shamsalam/...            │        reads sites/shamsalam/...
                         └────────────────────────────────────────────┘
  photos ──► Cloudinary (free), stored in folders  natusz/…  shamsalam/…
```

---

## 1. Folder map (what each file does)

```
admin-app/
├─ .env.example            Template for keys (copy to .env)
├─ firestore.rules         Security rules (paste into Firebase)
├─ index.html              noindex + title "StorePilot" + iPhone app title "StorePilot" (keep)
├─ vite.config.js          App name "StorePilot", colours, icons, PWA ("installable")
├─ tailwind.config.js      Brand colours (ink, deep, brand, brand-dark, mist, paper, rose)
├─ public/                 App icons (icon-192.png, icon-512.png, maskable-512.png, favicon.svg, apple-touch-icon.png)
└─ src/
   ├─ main.jsx             Starts the app
   ├─ App.jsx              Login check, header (tab name + site name), bottom bar. Tabs: Products / Photos / Restorations-or-Projects (only sites with Before & After) / Settings, each named from `labels`. Remembers the open tab on refresh (sessionStorage key `storepilot-tab`)
   ├─ index.css            Global look: 16px base text, .input, .btn (48px), .btn-primary, .btn-ghost, .btn-danger, .btn-rose, .btn-sm (40px), .card
   ├─ firebase.js          Firebase connection, `siteUrl`, `cloudinaryReady`
   ├─ data/products.js     DEFAULT categories + 18 sample products (used by "Add samples", Natusz medicines)
   ├─ data/sitePresets.js  `defaultLabels`, `defaultOptions` and a block per site (`shamsalam`): `features`, `labels`, `options` and a DEFAULT category list used only until the owner saves his own. Natusz needs no block
   ├─ lib/site.jsx         Finds which site the login manages; provides siteId, siteName, categories, getCategory, slugify, features, labels, options, galleryCategories, restorationCategories. For photo and project categories it simply returns the NAMES of `categories` (the same list as products)
   ├─ lib/useCollection.js Live list from sites/{siteId}/{products|gallery|restorations}, sorted by `order`
   ├─ lib/upload.js        Shrinks photos on the phone, uploads to Cloudinary (unsigned preset)
   ├─ lib/useInstall.js    "Install app" logic (Android / iPhone)
   └─ components/
      ├─ ui.jsx            Shared pieces: Sheet (form panel with Back button), Field, Switch, ImagePicker (ONE photo), MultiImagePicker + PhotoTile (up to 5 photos, "Main" photo, Make main, Remove),
      │                    Spinner, Loading, Notice (info / error box), Empty (empty list message), Fab (floating Add button), cap() (capitalise a word),
      │                    useToast (message at TOP), useConfirm ("Are you sure?" box), friendlyError
      ├─ Login.jsx         Email + password, Show/Hide, Forgot password
      ├─ Products.jsx      List + form for products / accessories (Photos box = MultiImagePicker; WhatsApp number box only with `product-whatsapp`; "Show on home page" only if `options.featured`)
      ├─ Gallery.jsx       Photo grid (3 across) + photo form (Photos box = MultiImagePicker, "N photos" badge on posts with several); Category box on sites with photo categories, and a banner to fix photos whose category was removed
      ├─ Restorations.jsx  Before & After list + form (Before photo, After photo); same category box and banner
      ├─ Categories.jsx    Edit categories (opened from Settings). Short description box only if `options.categoryBlurb`
      └─ Settings.jsx      Site name, Categories, see website, sign out, "More options" (install app, sample products only if `options.samples`)
```

---

## 2. Screens (what the owner sees)

Words in **bold italics below** change per website (see `labels` in section 7). Natusz example first, Gun House example in brackets.

- **Products tab (_Products_ / [Accessories]):** list of compact rows (photo, name, price · category, "Hidden from website" label). Search box appears only when there are more than 8 items. A small **Add product / [Add accessory]** button floats above the bottom bar.
- **Product form (opens as a panel with a Back button):** **Photos** (up to 5: tap "Add more", the first one is "Main", "Make main" moves a photo to the front, "Remove" deletes one), name, Price (₹) and Category side by side, **WhatsApp number (optional; only sites with `product-whatsapp`, e.g. Gun House)**, Short description, "Show on website" switch. **More details** opens: extra detail rows with quick suggestions (Natusz: Pack size, Composition, Form, How to use; Gun House: Brand, Size, Material, Colour) and "Show on home page" (only if `options.featured`, so Natusz only).
- **Photos tab (_Photos_ / [Gallery]):** grid of photos (3 across), button **Add photos** (several at once; each becomes its own post). Tap a photo: **Photos** box (add more photos to the same post, Make main, Remove), title (max 24 characters), caption (max 180), Earlier / Later (order), Delete. Posts with several photos show an "N photos" badge in the grid.
- **Photos tab, sites with photo categories (e.g. Gun House):** the photo form also has a **Category** box (list from Settings → Categories), used for the filter dropdown on the website. If some photos have a category that no longer exists, a box at the top says so and one button moves them to the first category.
- **Projects tab (_Projects_ / [Restorations]), only sites with Before & After (e.g. `shamsalam`):** list of items (small before + after pictures, title, category) and the **Add restoration** button. The form has a Before photo, an After photo, title, category (from Settings → Categories), "About" and "Work done" (one item per line), plus Earlier / Later (order) and Delete. Same "category no longer exists" box as Photos.
- **Settings tab:** site name card, **Categories** (one list for products, photos and projects), See my website (only if `VITE_SITE_URL` is set), Signed in as + Sign out. **More options** (collapsed): Install app, and Add sample products (only Natusz, because the samples are Natusz medicines).
- **Safety:** every delete asks "Are you sure?" with two buttons (no browser pop-ups). Every save shows a message at the top of the screen.
- **Refresh:** a refresh keeps the open tab. Closing the app fully starts on Products. An open form closes on refresh and you return to that tab's list.

### Design rules (keep these when changing the UI)

Target user: a non-technical owner aged 40 to 50 on a phone. The app should look calm and simple, not big and shouting.

1. Base text 16px (`html { font-size: 16px }`); small text never below 12px (`text-xs`); secondary text dark enough to read (`text-ink/65`, never lighter than `/60`).
2. Buttons about 48px tall (`.btn`), small ones 40px (`.btn-sm`), always with a word. Icon-only buttons are allowed only for up / down / delete in the category list, and they need an `aria-label`.
3. One main action per screen (the floating `Fab` button); rare things hide under "More details" / "More options".
4. Plain words: "Add accessory", "Save", "Show on website", "Delete". No tech words (no site id, no "Firestore").
5. Words for sections come from `labels` in `sitePresets.js`. Never write "product", "photo" or "project" directly in a component; use `labels.<section>.one / many / tab` and `cap()`.
6. Show only what the website uses: gate extra boxes with `features` or `options`, never show a field the website does not read.
7. Confirm before delete with `useConfirm`; confirm results with `useToast`. Do not use `window.confirm`.
8. No colour picker, no pack-drawing dropdown (removed on purpose; see section 3 notes).

---

## 3. Data format (Firestore). The websites depend on this, do not change it

```
users/{uid}                      siteId (string)            ← links a login to one website; created by hand
sites/{siteId}                   name (string), categories (array)
                                 optional: features (array of text, e.g. "restorations", "gallery-categories", "product-whatsapp")
                                 ← if `features` is missing, src/data/sitePresets.js is used.
                                   Labels and options are NOT stored in Firestore, only in sitePresets.js.
                                   Photo and project categories come from `categories`
   categories[i]                 { id, name, blurb, color }
sites/{siteId}/products/{id}     name, category (category id or "others"), description,
                                 details: [ { label, value }, ... ],
                                 pack, form, composition      ← copied from details named "Pack size", "Form", "Composition"
                                 featured (bool), visible (bool), image (Cloudinary URL or ""), visual ("tube"|"jar"|"bottle"), order (number)
                                 optional: images (array of Cloudinary URLs, up to 5; the first one is always the same as `image`)
                                 optional: whatsapp (text, digits only, e.g. "919415281681"; only saved for sites with the `product-whatsapp` feature; empty = use the shop's main number)
sites/{siteId}/gallery/{id}      src (Cloudinary URL), title, description, order (number)
                                 optional: images (array of Cloudinary URLs, up to 5; the first one is always the same as `src`)
                                 optional: category (text = the category NAME, only for sites with photo categories)
sites/{siteId}/restorations/{id} title, category (the category NAME), description, workPerformed (array of text),
                                 beforeImage (Cloudinary URL), afterImage (Cloudinary URL), order (number)
```

Notes:

- **Price** is saved as a detail `{ label: "Price", value: "250" }`. The website shows it in bold with ₹.
- `visual` is kept (default "tube") because the Natusz website uses it when a product has no photo; the owner no longer sees it.
- Category `color` is kept (default `#059EA9`) because the Natusz website uses it for no-photo products; the owner no longer sees a colour picker.
- `featured` is still saved (false) on sites that hide the switch.
- **Several photos (`images`):** StorePilot saves `images` only for sections where several photos are on, and always keeps `image` / `src` equal to the first photo, so old items and old website code keep working. Items without `images` simply have one photo. The limit of 5 is set in StorePilot only (`MultiImagePicker`, `max = 5`), to protect the free Cloudinary credits. The websites show every URL in `images`, in order, as a swipe slider.
- Photos are shrunk on the phone before upload (products 1200px, gallery and before/after 1600px). Deleting a photo removes it from the website only; the file stays in Cloudinary.
- Before/after photos go to the Cloudinary folder `<siteId>/restorations`; gallery photos to `<siteId>/gallery`; product photos to `<siteId>/products`.
- **Categories for photos and projects are saved as the category NAME** (for example "Tools"), while products save the category ID. The Gun House website lists only the category names that photos / projects really have, and turns product ids into names using `sites/{siteId}.categories`.
- **Renaming or deleting a category** in Settings does not change photos and projects that already use the old name. The Photos and Projects tabs then show a box "N photo(s) with a category that no longer exists" with one button to move them to the first category. Prefer adding new categories over renaming.
- `shamsalam` DEFAULT categories are in `sitePresets.js`. They are used only until the owner saves his own list in Settings (the saved list in `sites/shamsalam` wins). The website has no fixed copy of them.
- The Natusz website makes each product's web address from its name, so renaming a product changes its link.

---

## 4. One-time setup

### A. Firebase (about 10 minutes)

1. https://console.firebase.google.com → **Add project** (Analytics not needed).
2. **Authentication → Get started → Email/Password → Enable.**
3. **Firestore Database → Create database** → production mode → location `asia-south1` (Mumbai) for India.
4. Firestore **Rules** tab: paste `firestore.rules` from this folder → **Publish**. (Anyone may read site content, only the linked login may write.) The rules also have a block for `restorations`. If you ever change the rules file, paste and Publish again.
5. **Project settings → Your apps → Web (`</>`)** → register an app → copy `apiKey`, `authDomain`, `projectId`, `appId`.
6. Recommended: **Authentication → Settings → User actions** → turn off **Enable create (sign-up)**.

### B. Cloudinary (about 5 minutes)

1. Sign up free at https://cloudinary.com, note the **Cloud name** (never use or share the API secret).
2. **Settings → Upload → Upload presets → Add**: Signing mode **Unsigned**, name `sites_unsigned`, Save.

### C. `.env` file (no quotes, no spaces around `=`)

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
VITE_CLOUDINARY_CLOUD_NAME=...
VITE_CLOUDINARY_UPLOAD_PRESET=sites_unsigned
VITE_SITE_URL=          (optional; leave empty when you manage several sites)
```

### D. Run

```bash
npm install
npm run dev
```

After changing `.env`, stop (`Ctrl + C`) and run `npm run dev` again.

---

## 5. Give a website owner an account (about 2 minutes, in the Firebase console)

1. **Authentication → Users → Add user** (email + password). Copy the **User UID**.
2. **Firestore → collection `users` → new document**, Document ID = that UID (not Auto-ID), field `siteId` (string) = the website id, e.g. `natusz`.
3. Optional: collection `sites`, document `natusz`, field `name` = `Natusz Healthcare` (shown in the app header).

Two people can manage one site: give each a `users/{uid}` document with the same `siteId`.
First sign-in: **Settings → More options → Add samples** copies the sample products and categories so the owner can edit instead of typing (Natusz only; the button is hidden for sites with `options.samples: false`).
Remove someone's access: delete their `users/{uid}` document and their Authentication user.

**Second website (`shamsalam`, Sham's Alam Gun House):** its owner needs his own login (new email), a `users/{uid}` document with `siteId` = `shamsalam`, and a `sites/shamsalam` document with `name` = `Sham's Alam Gun House`. Natusz's login stays linked to `natusz`.
**Several owners on one shop:** if the shop has 3 owners, they can all use the same login, or each gets his own login with the same `siteId`. Each owner sets his own WhatsApp number on the items he uploads, so buyers message that person.

---

## 6. Put StorePilot online (Cloudflare Pages)

1. Code is on GitHub (repo `zaryab02-eng/Projects`, folder `admin-app`; folder names without spaces).
2. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** (if you only see Workers, use the small link "Looking to deploy Pages? Get started").
3. Settings: Framework **Vite**, build command `npm run build`, output `dist`, **Root directory = `admin-app`**.
4. Environment variables: the 4 Firebase values, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`, `NODE_VERSION` = `20`.
5. Deploy. In Firebase → **Authentication → Settings → Authorized domains** add the `xxxx.pages.dev` address (and any custom domain). Without this, login fails online.
6. Share this one address with all clients.
7. Changed a variable? **Deployments → Retry deployment** (values are baked in at build time).

**Install on a phone** (needs https): Android Chrome ⋮ → Install app; iPhone Safari Share → Add to Home Screen.
**After a new version:** the installed app updates itself; close it fully and open it twice to see the new look.
**After a name or icon change** (for example the rename to StorePilot): the installed app keeps its old name and icon. Delete it and install it again.

---

## 7. Connecting a website (and adding a new one)

Each website has its own `.env` with the same four Firebase values plus its own `VITE_SITE_ID` (e.g. `natusz`). It reads `sites/<VITE_SITE_ID>/products`, `/gallery` (and `/restorations` if it has before/after) and the site document's `categories`.

Checklist for a brand-new website `clientb`:

1. Build the site, `VITE_SITE_ID=clientb` in its `.env` and in the hosting settings (Cloudflare or Vercel).
2. Create the owner's login and `users/{uid}` document with `siteId = clientb` (section 5).
3. Add a block for `clientb` in `src/data/sitePresets.js`. Write only what is different from the defaults:
   - `features`: `"restorations"` (own tab for before/after), `"gallery-categories"` (Category box on photos), `"product-whatsapp"` (own WhatsApp number per product)
   - `labels`: the words the website uses, for example `products: { tab: "Menu", one: "dish", many: "dishes" }`, and the same for `gallery` and `restorations`
   - `options`: `samples` (sample products button), `featured` ("Show on home page" switch), `categoryBlurb` (short description on categories), `detailSuggestions` (quick buttons in "More details"), `namePlaceholder` (grey example in the name box), `multiPhotoProducts` and `multiPhotoGallery` (several photos per item; ON unless you set them to `false`, so set `false` only if the new website cannot show several photos)
   - `categories`: optional default list until the owner saves his own
     Example:
   ```js
   clientb: {
     features: [],
     labels: { products: { tab: "Menu", one: "dish", many: "dishes" } },
     options: { samples: false, featured: false, categoryBlurb: false,
                detailSuggestions: ["Size", "Spice level"], namePlaceholder: "e.g. Paneer tikka" },
   },
   ```
   A TypeScript website can start from `src/lib/firebase.ts` + `src/lib/useContent.ts` + `src/lib/productWhatsapp.ts` + `src/components/ui/FilterBar.tsx` + `src/components/shared/PhotoSlider.tsx` of the Sham's Alam Gun House project.
4. The owner signs in to StorePilot, sets categories (Settings → Categories), then adds items and photos.
5. The new website's product card and pop-up must show the `details` list (copy `ProductCard.jsx` / `ProductModal.jsx` from the Natusz website). The Gun House website instead reads the price from the detail named "Price" (`priceOf` in `useContent.ts`) and shows the other details in its own `ProductModal.tsx`.
6. Do not hard-code category lists in a new website. Build the dropdown from the categories the loaded items have, and get product category names from `sites/<id>.categories` (as `useContent.ts` of the Gun House project does).
7. To show several photos, read `images` (fall back to the single `image` / `src` when it is missing) and show them with a swipe slider (`PhotoSlider.tsx` in Gun House, `PhotoSlider.jsx` in Natusz).

The Natusz website is pre-rendered: at build time a script copies the public product list. **After adding, renaming or deleting products, redeploy the website project** (Deployments → Retry) so product pages and the sitemap update. Visitors see changes without that.

---

## 8. Free-plan limits (so no subscription is needed)

| Service                    | Free allowance                                                                        | What uses it                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Firebase Firestore (Spark) | about 50,000 reads/day, 20,000 writes/day, 1 GiB data                                 | Each website visit reads all products + gallery + site doc (about 30 to 40 reads); each website build reads them once |
| Firebase Auth              | tens of thousands of users                                                            | a handful of owner logins: no concern                                                                                 |
| Cloudinary                 | 25 credits/month (1 credit = 1 GB storage OR 1 GB bandwidth OR 1,000 transformations) | photo storage + visitors loading photos                                                                               |
| Cloudflare Pages           | 500 builds/month, unlimited visitors for static pages, up to 100 projects per account | every push rebuilds every project connected to the repo                                                               |

**Real bottleneck: Firestore reads.** Rough guide: 50,000 ÷ 35 reads ≈ 1,400 website visits per day in total across ALL websites. When this runs out, Spark stops serving reads until the next day (no bill, but sites show sample data).
Several photos per item do NOT add Firestore reads (they are a list inside the same document). They only use more Cloudinary storage and bandwidth, which is why the limit is 5 photos per item.
Sham's Alam Gun House is not pre-rendered: every visit to a page reads that page's collection once (one read per item, once per visit), and the products list also reads the site document once for the category names. This counts toward the same shared total.
**Photos have no per-site count limit,** only the shared Cloudinary credits (about 3,000+ photos per GB because photos are shrunk).
**Builds:** if several websites share one repo, one push triggers one build per website. Use Cloudflare **Build watch paths** (project Settings → Builds) so each project only rebuilds when its own folder changes.
Limits can change; check the Firebase, Cloudinary and Cloudflare pricing pages before relying on exact numbers.

Ways to stretch the free plan later: make websites use only the build-time copy of products (near-zero reads, needs a redeploy per change via a Cloudflare deploy hook); or move a busy client to its own Firebase project.

---

## 9. Troubleshooting

- **"Almost there" screen:** `.env` missing, or app not restarted after creating it.
- **"Account not linked":** the login has no `users/{uid}` document, or the Document ID is not exactly the User UID.
- **"Not allowed" when saving:** rules not Published, or `siteId` misspelled.
- **"Not allowed" when saving a before/after project:** the new `firestore.rules` (with the `restorations` block) is not published.
- **Tab names are the default ones (Products, Photos, Projects) on a site that should have its own words:** the site's id is missing or misspelled in `sitePresets.js`, or the installed app is old. Close it fully and open it twice.
- **Projects / Restorations tab missing:** the site's `features` does not contain `restorations` (check `sitePresets.js` spelling). If `sites/<siteId>` in Firestore has its own `features` field it overrides `sitePresets.js`, so add it there too.
- **WhatsApp number box missing in the product form:** the site's `features` does not contain `product-whatsapp`. Same rule as above (a `features` field in Firestore overrides `sitePresets.js`; `sites/shamsalam` currently has only `categories` and `name`).
- **"Show on home page" or "Add sample products" is missing:** expected for sites whose `options` turn them off (Gun House). Change `options` in `sitePresets.js` if needed.
- **A form shows medicine words (Pack size, Composition) on a new site:** set `options.detailSuggestions` for that site.
- **Photo / project Category box is empty or missing:** create categories first (Settings → Categories). The box lists those. Photos also need the `gallery-categories` feature.
- **"N photo(s) with a category that no longer exists":** a category was renamed or deleted. Tap the button in that box to move them to the first category, or edit them one by one.
- **Only ONE photo box (no "Add more") in a product or gallery form:** the site's `options` has `multiPhotoProducts: false` or `multiPhotoGallery: false`, or the installed app is old (close it fully and open it twice).
- **Several photos were added but the website shows only one:** the website is an old version (push and rebuild it; for Natusz also redeploy so its build-time copy refreshes), or the item was not saved (tap Save after adding photos).
- **Natusz gallery: the big photo does not swipe:** `src/gallery/NatuszGallery.js` must be the version with `setupPhotoSwiper`, and `src/lib/catalog.js` must keep `images` in `normalizeGallery`. If the arrows are hidden behind the photo, check the `z-index` of `.scaling-image-overlay` in `src/gallery.css`.
- **Website dropdown shows only one category:** expected when all items use one category. Only categories that have items are listed.
- **Header shows the id instead of a name:** add `sites/<siteId>` with field `name`.
- **Photo upload fails:** check the Cloudinary cloud name and that the preset is **Unsigned**.
- **Blank white screen:** press F12 → Console, read the red error, send it with the file it names.
- **Login fails online but works on localhost:** add the address under Firebase → Authorized domains.
- **Website shows sample products:** check `VITE_SITE_ID` and the four Firebase values on the website (and in Cloudflare / Vercel), and that the site has products.
- **Website shows ₹0 / "Ask price" for an accessory:** the Price box was left empty in StorePilot.
- **New product is on the list but its own page or sitemap entry is missing:** redeploy the website project (Natusz).
- **Old design or old name still showing on the phone:** close the installed app fully and open it twice. If still old, delete the app and install it again.
- **Refresh sends me to another tab:** `App.jsx` must be the version that saves the tab (`storepilot-tab`).
- **Install button missing:** open the https address, not localhost.
- **GitHub "Google API key" secret alert:** it is the public Firebase web key. Make sure `.env`, `dist`, `node_modules` and build temp folders (`.vite-react-ssg-temp`) are in `.gitignore`, then close the alert as a false positive.
- **Price or details not showing on the website:** the website's `ProductCard.jsx`, `ProductModal.jsx`, `src/lib/content.jsx` and `catalog.js` must be the versions that read `details`.

---

## 10. Change log

- **1 Dec 2026 (later), several photos per item:** products and gallery posts can now have up to 5 photos (optional `images` list, first = `image` / `src`). New `MultiImagePicker` and `PhotoTile` in `ui.jsx`; `Products.jsx` and `Gallery.jsx` use them; gallery grid shows an "N photos" badge. New options `multiPhotoProducts` / `multiPhotoGallery` (on unless `false`). Websites: Gun House got `PhotoSlider.tsx` (product pop-up and gallery viewer), Natusz got `PhotoSlider.jsx` (product pop-up) and a swipe layer in `NatuszGallery.js`. Data format gained only the optional `images` field. `firestore.rules` and upload logic unchanged. Before/after projects unchanged (always 2 photos).
- **1 Dec 2026, StorePilot redesign:** app renamed **StorePilot** (`index.html`, `vite.config.js`, `Login.jsx`). Tab kept on refresh (`App.jsx`). Full UI polish: 16px text, 48px buttons, lighter cards, smaller floating Add button, 3-across photo grid, compact category rows, no Yes/No words on switches. Section names now come from each website (`labels` in `sitePresets.js`): Natusz = Products / Photos, Gun House = Accessories / Gallery / Restorations. New `options` per site (sample products, "Show on home page", category description, detail suggestions, name placeholder). New shared pieces in `ui.jsx` (`Fab`, `Empty`, `Notice`, `Loading`, `cap`). The old fixed `galleryCategories` / `restorationCategories` lists were removed from `sitePresets.js`. Files changed: `App.jsx`, `index.css`, `data/sitePresets.js`, `lib/site.jsx`, `components/ui.jsx`, `Products.jsx`, `Gallery.jsx`, `Restorations.jsx`, `Categories.jsx`, `Settings.jsx`, `Login.jsx`. Data format, `firestore.rules` and upload logic unchanged.
- **30 Nov 2026 (evening), categories and WhatsApp:** photo and project categories now come from the same list as products; new "category no longer exists" box with a one-tap fix. New optional field `whatsapp` on products and a WhatsApp number box, only for sites with the `product-whatsapp` feature. Natusz not affected. `firestore.rules` unchanged.
- **30 Nov 2026, second website:** `shamsalam` added. New Projects (Before & After) tab, photo categories, `sitePresets.js`, `Restorations.jsx`, new `restorations` rule. Natusz data format unchanged.
- **24 Nov 2026, UI redesign:** larger text, big buttons, plain words, big Back button on forms, "Are you sure?" box and top messages, separate Price field, "More details" section, tab renamed Photos, rare options under "More options". Data format and rules unchanged. (Superseded by the 1 Dec 2026 redesign, which made text and buttons smaller.)
- **23 Nov 2026:** website pre-rendering (product pages, sitemap); admin unchanged.
- Earlier: Product details list, Others category, photos shown whole, Settings blank-screen fix.

To pause a client's public website, see "Pause / resume the website" in `WEBSITE-README.md`. StorePilot is not affected.
