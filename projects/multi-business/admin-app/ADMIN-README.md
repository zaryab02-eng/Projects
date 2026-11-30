# Website Admin: one phone app for many websites

Last updated: 30 Nov 2026

## 0. Quick facts (read this first in a new chat)

| Item                        | Value                                                                                                                                                                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What it is                  | Installable phone app (PWA) where a website owner changes his own website: products, photos, categories (and before/after projects for sites that need it)                                                                                                     |
| Stack                       | React + Vite + Tailwind, Firebase Auth + Firestore, Cloudinary (photos), Cloudflare Pages (hosting)                                                                                                                                                            |
| Folder                      | `admin-app` (inside the repo `zaryab02-eng/Projects`, next to `natusz-website`)                                                                                                                                                                                |
| Hosting                     | Its own Cloudflare Pages project (`natusz-admin`), separate from every website                                                                                                                                                                                 |
| One app, many sites         | Each login is linked to ONE `siteId`; it only sees and edits that site. Sites so far: `natusz`, `shamsalam`. Extra screens and options for a site (Before & After, photo categories, per-product WhatsApp number) are switched on in `src/data/sitePresets.js` |
| Categories                  | ONE list per site (Settings → Categories). It is used by Products, and (for sites with photo categories) also by Photos and Projects. Nothing about categories is fixed in code                                                                                |
| Language                    | Simple English only                                                                                                                                                                                                                                            |
| Never change without asking | Firestore data format (section 3), `firestore.rules`, the Cloudinary upload logic in `src/lib/upload.js`                                                                                                                                                       |
| Keep                        | `noindex` and the title "Website Admin" in `index.html` (so Google never lists the admin)                                                                                                                                                                      |

```
                         ┌────────────────────────────────────────────┐
 Admin app (ONE copy,    │ Firebase (ONE project)                     │       Website A  (natusz)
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
├─ index.html              noindex + title "Website Admin" (keep)
├─ vite.config.js          App name, colours, icons, PWA ("installable")
├─ tailwind.config.js      Brand colours (ink, deep, brand, brand-dark, mist, paper, rose)
├─ public/                 App icons
└─ src/
   ├─ main.jsx             Starts the app
   ├─ App.jsx              Login check, header (tab name + site name), bottom bar: Products / Photos / Projects (only sites with Before & After) / Settings
   ├─ index.css            Global look: 18px base text, .input, .btn, .btn-primary, .btn-ghost, .btn-danger, .btn-rose
   ├─ firebase.js          Firebase connection, `siteUrl`, `cloudinaryReady`
   ├─ data/products.js     DEFAULT categories + 18 sample products (used by "Add samples", Natusz medicines)
   ├─ data/sitePresets.js  Per-site extras: `features` (which extra screens/options a site has) and a DEFAULT product category list used only until the owner saves his own. Natusz needs none. (Its old fixed `galleryCategories` / `restorationCategories` lists are no longer used by the app.)
   ├─ lib/site.jsx         Finds which site the login manages; provides siteId, siteName, categories, getCategory, slugify, features, galleryCategories, restorationCategories. For photo and project categories it simply returns the NAMES of `categories` (the same list as Products)
   ├─ lib/useCollection.js Live list from sites/{siteId}/{products|gallery|restorations}, sorted by `order`
   ├─ lib/upload.js        Shrinks photos on the phone, uploads to Cloudinary (unsigned preset)
   ├─ lib/useInstall.js    "Install app" logic (Android / iPhone)
   └─ components/
      ├─ ui.jsx            Shared pieces: Sheet (form panel with big Back button), Field, Switch (Yes/No),
      │                    ImagePicker, Spinner, useToast (green/red message at TOP), useConfirm ("Are you sure?" box),
      │                    friendlyError
      ├─ Login.jsx         Email + password, Show/Hide, Forgot password
      ├─ Products.jsx      Product list + product form (has the optional WhatsApp number box on sites with the `product-whatsapp` feature)
      ├─ Gallery.jsx       Photo grid + photo form (shown to the owner as "Photos"); has a Category box on sites with photo categories, and a banner to fix photos whose category was removed
      ├─ Restorations.jsx  Before & After screen (tab "Projects"): list + form with a Before photo and an After photo; same category box and banner
      ├─ Categories.jsx    Edit categories (opened from Settings)
      └─ Settings.jsx      Site name, categories, see website, sign out, "More options" (install, samples)
```

---

## 2. Screens (what the owner sees)

- **Products tab:** list of big rows (photo, name, price · category, "Hidden from website" label). Search box appears only when there are more than 8 products. Big **Add product** button at the bottom.
- **Product form (opens as a panel with a big Back button):** Photo, Product name, Price (₹), **WhatsApp number for this product (optional, only on sites with the `product-whatsapp` feature, e.g. Gun House)**, Category, Short description, "Show on website" (Yes/No). A **More details** button opens: pack size, composition, form, how to use, any other detail, and "Show on home page".
- **Photos tab:** grid of photos with titles, big **Add photos** button (several at once). Tap a photo: title (max 24 characters), caption (max 180), Earlier / Later (order), Delete.
- **Photos tab, sites with photo categories (e.g. Gun House):** the photo form also has a **Category** box (the list comes from Settings → Categories). It is used for the filter dropdown on the website. If some photos have a category that no longer exists, a box at the top says so and one button moves them all to the first category.
- **Projects tab (only sites with Before & After, e.g. `shamsalam`):** list of projects (small before + after pictures, title, category), big **Add before & after** button. The form has a Before photo, an After photo, title, category (from Settings → Categories), "About this project" and "Work done" (one item per line), plus Earlier / Later (order) and Delete. Same "category no longer exists" box as Photos.
- **Settings tab:** site name, Product categories (this one list is also used by Photos and Projects), See my website (only if `VITE_SITE_URL` is set), Signed in as + Sign out. **More options** (collapsed): Install app, Add sample products. For sites like `shamsalam`, do not use "Add sample products" (those are Natusz medicines).
- **Safety:** every delete asks "Are you sure?" with two large buttons (no browser pop-ups). Every save shows a message at the top of the screen.

### Design rules (keep these when changing the UI)

Target user: a non-technical owner aged 40 to 50 on a phone.

1. Text at least 18px (`html { font-size: 18px }`); secondary text dark enough to read (`text-ink/70`, never lighter than `/60`).
2. Every button at least 56px tall, with a word (never an icon alone). Bottom bar has icon + text.
3. One main action per screen; rare things hide under "More details" / "More options".
4. Plain words: "Add product", "Save", "Show on website", "Delete". No tech words (no site id, no "Firestore").
5. Confirm before delete with `useConfirm`; confirm result with `useToast`. Do not use `window.confirm`.
6. No colour picker, no pack-drawing dropdown (removed on purpose; see section 3 notes).

---

## 3. Data format (Firestore). The websites depend on this, do not change it

```
users/{uid}                      siteId (string)            ← links a login to one website; created by hand
sites/{siteId}                   name (string), categories (array)
                                 optional: features (array of text, e.g. "restorations", "gallery-categories", "product-whatsapp"),
                                 galleryCategories (array of text), restorationCategories (array of text)
                                 ← if `features` is missing, src/data/sitePresets.js is used.
                                   `galleryCategories` / `restorationCategories` are NO LONGER used by the app:
                                   photo and project categories now come from `categories`
   categories[i]                 { id, name, blurb, color }
sites/{siteId}/products/{id}     name, category (category id or "others"), description,
                                 details: [ { label, value }, ... ],
                                 pack, form, composition      ← copied from details named "Pack size", "Form", "Composition"
                                 featured (bool), visible (bool), image (Cloudinary URL or ""), visual ("tube"|"jar"|"bottle"), order (number)
                                 optional: whatsapp (text, digits only, e.g. "919415281681"; only saved for sites with the `product-whatsapp` feature; empty = use the shop's main number)
sites/{siteId}/gallery/{id}      src (Cloudinary URL), title, description, order (number)
                                 optional: category (text = the category NAME, only for sites with photo categories)
sites/{siteId}/restorations/{id} title, category (the category NAME), description, workPerformed (array of text),
                                 beforeImage (Cloudinary URL), afterImage (Cloudinary URL), order (number)
```

Notes:

- **Price** is saved as a detail `{ label: "Price", value: "250" }`. The website shows it in bold with ₹.
- `visual` is kept (default "tube") because the website uses it when a product has no photo; the owner no longer sees it.
- Category `color` is kept (default `#059EA9`) because the website uses it for no-photo products; the owner no longer sees a colour picker.
- Photos are shrunk on the phone before upload (products 1200px, gallery and before/after 1600px). Deleting a photo removes it from the website only; the file stays in Cloudinary.
- Before/after photos go to the Cloudinary folder `<siteId>/restorations`; gallery photos to `<siteId>/gallery`; product photos to `<siteId>/products`.
- **Categories for photos and projects are saved as the category NAME** (for example "Tools"), while products save the category ID. The Gun House website lists only the category names that photos / projects really have, and turns product ids into names using `sites/{siteId}.categories`.
- **Renaming or deleting a category** in Settings does not change photos and projects that already use the old name. The Photos and Projects tabs then show a box "N photo(s) have a category that no longer exists" with one button to move them to the first category. Prefer adding new categories over renaming.
- `shamsalam` DEFAULT product categories are in `sitePresets.js`. They are used only until the owner saves his own list in Settings (the saved list in `sites/shamsalam` wins). The website no longer has a fixed copy of them, so nothing needs to be kept in sync in the website code.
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
First sign-in: **Settings → More options → Add samples** copies the sample products and categories so the owner can edit instead of typing (Natusz only).
Remove someone's access: delete their `users/{uid}` document and their Authentication user.

**Second website (`shamsalam`, Sham's Alam Gun House):** its owner needs his own login (new email), a `users/{uid}` document with `siteId` = `shamsalam`, and a `sites/shamsalam` document with `name` = `Sham's Alam Gun House`. Natusz's login stays linked to `natusz`.
**Several owners on one shop:** if the shop has 3 owners, they can all use the same login, or each gets his own login with the same `siteId`. Each owner sets his own WhatsApp number on the products he uploads, so buyers message that person.

---

## 6. Put the admin app online (Cloudflare Pages)

1. Code is on GitHub (repo `zaryab02-eng/Projects`, folder `admin-app`; folder names without spaces).
2. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** (if you only see Workers, use the small link "Looking to deploy Pages? Get started").
3. Settings: Framework **Vite**, build command `npm run build`, output `dist`, **Root directory = `admin-app`**.
4. Environment variables: the 4 Firebase values, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`, `NODE_VERSION` = `20`.
5. Deploy. In Firebase → **Authentication → Settings → Authorized domains** add the `xxxx.pages.dev` address (and any custom domain). Without this, login fails online.
6. Share this one address with all clients.
7. Changed a variable? **Deployments → Retry deployment** (values are baked in at build time).

**Install on a phone** (needs https): Android Chrome ⋮ → Install app; iPhone Safari Share → Add to Home Screen.
**After a new version:** the installed app updates itself; close it fully and open it twice to see the new look.

---

## 7. Connecting a website (and adding a new one)

Each website has its own `.env` with the same four Firebase values plus its own `VITE_SITE_ID` (e.g. `natusz`). It reads `sites/<VITE_SITE_ID>/products`, `/gallery` (and `/restorations` if it has before/after) and the site document's `categories`.

Checklist for a brand-new website `clientb`:

1. Build the site, `VITE_SITE_ID=clientb` in its `.env` and in the hosting settings (Cloudflare or Vercel).
2. Create the owner's login and `users/{uid}` document with `siteId = clientb` (section 5).
   2b. If the site needs extra screens or options, add its id to `src/data/sitePresets.js` with a `features` list: `"restorations"` (Projects tab), `"gallery-categories"` (Category box on photos), `"product-whatsapp"` (own WhatsApp number per product). A TypeScript website can start from `src/lib/firebase.ts` + `src/lib/useContent.ts` + `src/lib/productWhatsapp.ts` + `src/components/ui/FilterBar.tsx` of the Sham's Alam Gun House project.
3. The owner signs in to the same admin app, sets categories (Settings → Product categories), then adds products and photos.
4. The new website's product card and pop-up must show the `details` list (copy `ProductCard.jsx` / `ProductModal.jsx` from the Natusz website). The Gun House website instead reads the price from the detail named "Price" (`priceOf` in `useContent.ts`) and shows the other details in its own `ProductModal.tsx`.
5. Do not hard-code category lists in a new website. Build the dropdown from the categories the loaded items have, and get product category names from `sites/<id>.categories` (as `useContent.ts` of the Gun House project does).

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
- **Projects tab missing:** the site's id is not in `sitePresets.js` (check spelling) or the installed app is old. Close it fully and open it twice.
- **WhatsApp number box missing in the product form:** the site's `features` does not contain `product-whatsapp`. Add it in `sitePresets.js`. If the document `sites/<siteId>` in Firestore has its own `features` field, add `product-whatsapp` there too, because it overrides `sitePresets.js`. (`sites/shamsalam` currently has only `categories` and `name`, so `sitePresets.js` is used.) Then close the installed app fully and open it twice.
- **Photo / project Category box is empty or missing:** create categories first (Settings → Product categories). The box lists those. Photos also need the `gallery-categories` feature.
- **"N photo(s) have a category that no longer exists":** a category was renamed or deleted. Tap the button in that box to move them to the first category, or edit them one by one.
- **Website dropdown shows only one category:** expected when all items use one category. Only categories that have items are listed.
- **Header shows the id instead of a name:** add `sites/<siteId>` with field `name`.
- **Photo upload fails:** check the Cloudinary cloud name and that the preset is **Unsigned**.
- **Blank white screen:** press F12 → Console, read the red error, send it with the file it names.
- **Login fails online but works on localhost:** add the address under Firebase → Authorized domains.
- **Website shows sample products:** check `VITE_SITE_ID` and the four Firebase values on the website (and in Cloudflare / Vercel), and that the site has products.
- **Website shows ₹0 / "Ask price" for an accessory:** the Price box was left empty in the admin app.
- **New product is on the list but its own page or sitemap entry is missing:** redeploy the website project (Natusz).
- **Old design still showing on the phone:** close the installed app fully and open it twice.
- **Install button missing:** open the https address, not localhost.
- **GitHub "Google API key" secret alert:** it is the public Firebase web key. Make sure `.env`, `dist`, `node_modules` and build temp folders (`.vite-react-ssg-temp`) are in `.gitignore`, then close the alert as a false positive.
- **Price or details not showing on the website:** the website's `ProductCard.jsx`, `ProductModal.jsx`, `src/lib/content.jsx` and `catalog.js` must be the versions that read `details`.

---

## 10. Change log

- **30 Nov 2026 (evening), categories and WhatsApp:** photo and project categories now come from the same list as products (Settings → Categories); the fixed lists in `sitePresets.js` are no longer used for them (`lib/site.jsx`, `Gallery.jsx`, `Restorations.jsx`). New "category no longer exists" box with a one-tap fix. New optional field `whatsapp` on products and a WhatsApp number box in the product form, only for sites with the `product-whatsapp` feature (`Products.jsx`, `sitePresets.js`). Natusz is not affected (its product form, data and website are unchanged). `firestore.rules` unchanged.
- **30 Nov 2026, second website:** `shamsalam` added. New Projects (Before & After) tab, photo categories, `sitePresets.js`, `Restorations.jsx`, new `restorations` rule. Natusz data format unchanged.
- **24 Nov 2026, UI redesign:** larger text, 56px buttons, plain words, big Back button on forms, "Are you sure?" box and top messages, separate Price field, "More details" section, tab renamed Photos, rare options under "More options". Data format and rules unchanged.
- **23 Nov 2026:** website pre-rendering (product pages, sitemap); admin unchanged.
- Earlier: Product details list, Others category, photos shown whole, Settings blank-screen fix.

To pause a client's public website, see "Pause / resume the website" in `WEBSITE-README.md`. The admin app is not affected.
