# PROJECT PROGRESS (read this first in a new chat)

Last updated: 6 Dec 2026

## STATUS: LIVE (SEO / pre-render update built, build check pending; Gun House redesign built, push, upload and go-live checks pending; StorePilot rename and redesign written, build, push and phone checks pending; Gun House Gallery switch, Accessories page and spacing update written, build, push and phone checks pending; StorePilot drag and drop order written, install, build, push and phone checks pending; owner tools update (undo, select many, crop, camera, duplicate, sold out, zoom, share) written, NOT yet built or tested)

Both the website and the admin app are deployed on Cloudflare Pages and working. The owner can log in on his phone and
change products, categories and gallery photos, and the website shows the changes straight away.

On 23 Nov 2026 the website was updated for search engines (pre-rendering, product URLs, SEO tags) and the company
name / location were standardised. On 28 Nov 2026 new favicons were added and the navbar WhatsApp button was removed.
Mark the SEO update as fully done after `npm run build` passes with no errors and the live site is checked.

On 30 Nov 2026 a second website (Sham's Alam Gun House, site id `shamsalam`) was connected to the same admin app, and
later the same day its navbar, Gallery and Restorations pages, categories and product WhatsApp buttons were reworked.

On 1 Dec 2026 the admin app was renamed **StorePilot**, its tab is now kept on refresh, and the whole app was redesigned
(smaller, calmer, and its section names now follow each website). See "Update 1 Dec 2026" below.

On 6 Dec 2026 the Gun House website got a Photos | Restorations switch on the Gallery page, its own Accessories page,
a fixed Accessories category dropdown, scroll-to-top on every page and tighter spacing. The same day StorePilot got a
drag and drop **Change order** screen on every list. Later that day StorePilot and the Gun House website got a set of
"premium" features (undo, select many, crop, camera, duplicate, sold out, zoom, share). See the "Update 6 Dec 2026"
blocks below.

## Documents (which file to read for what)

- `ADMIN-README.md`: StorePilot, the admin app (setup, data format, design rules, labels and options per site, limits, troubleshooting)
- `WEBSITE-README.md`: the Natusz website (setup, where to change things, SEO, pause switch, troubleshooting)
- `PROGRESS.md` (this file): status, ids, what is done, what is next
- Sham's Alam Gun House `README.md` (in its own project): the Gun House website

## What we built

1. **Website** for Neu Natusz Healthcare Private Limited (React + Vite + pre-rendering). Folder: `natusz-website`
2. **StorePilot** (installable phone app, login, edits products / categories / photos / before-after, drag and drop order, undo, select many, crop, camera). Folder: `admin-app`
   (was `admin app`; the app was called "Website Admin" before 1 Dec 2026). One StorePilot app is meant to serve many future websites.
   It shows each website's own section names (Natusz: Products, Photos; Gun House: Accessories, Gallery, Restorations).
3. **Website for Sham's Alam Gun House** (React + TypeScript + Vite, Gorakhpur). Its own project, hosted on Vercel.
   Connected to the same StorePilot app with site id `shamsalam`.

The Natusz website and StorePilot live in ONE GitHub repo (`zaryab02-eng/Projects`) but are deployed as TWO separate
Cloudflare Pages projects. All websites connect to StorePilot only through **Firebase**. Photos are stored in **Cloudinary**.
Everything is on free plans.

## Company facts to keep consistent everywhere (Natusz)

- Name: **Neu Natusz Healthcare Private Limited**; abbreviated **Neu Natusz Healthcare Pvt Ltd**
- Location: **Dombivli, Thane, Maharashtra 421203** only (never any other city)
- Working hours: **10:00 AM – 6:00 PM** (structured data currently says Monday to Saturday; confirm)
- Website: https://natusz.pages.dev

## Accounts and ids (no secrets here)

| Thing                                     | Value                                                                                                                                           |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub repo                               | `zaryab02-eng/Projects` (holds `natusz-website` and `admin-app`)                                                                                |
| Cloudflare Pages projects                 | website: `natusz-website`, admin (StorePilot): `natusz-admin` (Root directory = each folder)                                                    |
| Firebase project id                       | `storepilot-8a157` (Firestore in asia-south1, Mumbai), shared by all websites                                                                   |
| Site id for the Natusz website            | `natusz`                                                                                                                                        |
| Firestore `sites/natusz`                  | field `name` = `Natusz Healthcare`; also holds `categories` (set by StorePilot)                                                                 |
| Firestore `users/<the owner's User UID>`  | field `siteId` = `natusz`                                                                                                                       |
| Site id for Sham's Alam Gun House         | `shamsalam` (same Firebase project and Cloudinary; photos go to folders `shamsalam/gallery`, `shamsalam/restorations` and `shamsalam/products`) |
| Firestore `sites/shamsalam`               | fields `name` = `Sham's Alam Gun House` and `categories` (set by StorePilot). No `features` field (so `sitePresets.js` is used)                 |
| Firestore `users/<Gun House owner's UID>` | field `siteId` = `shamsalam` (his own login, separate from the Natusz one)                                                                      |
| Cloudinary cloud name                     | `lfpnw5u1`                                                                                                                                      |
| Cloudinary upload preset                  | `sites_unsigned` (must be **Unsigned**)                                                                                                         |

Live addresses: website `natusz.pages.dev`, StorePilot `__________.pages.dev` (fill in), Gun House `shamsalamgunhouse.vercel.app`

The 4 Firebase values (apiKey, authDomain, projectId, appId) are in the `.env` files and in the Cloudflare / Vercel variables.
The Firebase web API key is public by design (it is in every visitor's browser). Never share the Cloudinary API secret. It is never needed.

Environment variable lists and the exact names are in `ADMIN-README.md` (section 4C) and `WEBSITE-README.md` (section 5).
No quotes, no spaces around `=`. After changing a variable on Cloudflare or Vercel, redeploy.

## DONE

- [x] StorePilot (admin app) and website built; Firebase, Cloudinary, the owner's login and site records set up
- [x] Fixed: blank Settings tab (stray line in `Settings.jsx`)
- [x] Products: own "Product details" list (price, pack size, anything), "Others" category, photos shown whole
- [x] Website: price in bold with ₹, product pop-up opens centred with the close button always visible,
      menu bar solid on all pages except the top of Home
- [x] Gallery: blurred, centred photo view with title and caption underneath; back arrow always visible;
      taps open photos reliably (Draggable `onClick`); lighter on phones
- [x] Fixed: blank hero on the very first visit (`src/lib/ready.js`)
- [x] Both projects deployed on Cloudflare Pages; Firebase Authorized domains added; admin app installed on the owner's phone
- [x] Home swipe rows on phones, spacing pass, simplified navbar and footer, pause switch
- [x] Admin app redesigned for non-technical users (24 Nov)
- [x] Website favicons replaced with the new generated set (28 Nov)
- [x] Navbar "Enquire" WhatsApp button removed; floating WhatsApp button stays (28 Nov)
- [x] Sham's Alam Gun House connected to the admin app: Projects (Before & After) tab, photo categories, `sitePresets.js`, new `restorations` rule (30 Nov)
- [x] Gun House `users` and `sites` documents created in Firebase for `shamsalam` (30 Nov)
- [x] Gun House: phone navbar with an always-visible link row, no hamburger (30 Nov)
- [x] Gun House: Gallery page = photos only, Restorations page = before/after + accessories, compact grids, category dropdown + search on every list (30 Nov; changed again on 6 Dec, see below)
- [x] Gun House + admin: categories no longer hard-coded; one category list (Settings) for products, photos and projects (30 Nov)
- [x] Gun House + admin: product pop-up, WhatsApp message with product info and links, own WhatsApp number per product (30 Nov)
- [x] Gun House: photos shown whole, before/after slider shows both photos without cropping (30 Nov)
- [x] Gun House: old sample data no longer shown once Firebase is configured (30 Nov)
- [x] Admin app renamed to StorePilot: code written (`index.html`, `vite.config.js`, `Login.jsx`) (1 Dec)
- [x] StorePilot keeps the open tab on refresh (`App.jsx`, sessionStorage) (1 Dec)
- [x] StorePilot full redesign written: smaller text and buttons, section names per website (`labels`), extra options per website (`options`) (1 Dec)
- [x] Gun House: Gallery page with Photos | Restorations switch (Photos default), Accessories on its own page, phone navbar row Home / Gallery / Accessories / Contact (6 Dec)
- [x] Gun House: Accessories category dropdown lists every category from StorePilot Settings (6 Dec)
- [x] Gun House: every new page starts at the top (`ScrollToTop`); tapping the current page's navbar link scrolls to the top (6 Dec)
- [x] Gun House: compact headers and tighter spacing on Gallery and Accessories (6 Dec)
- [x] StorePilot: drag and drop **Change order** on Products / Accessories, Photos / Gallery and Restorations; old Earlier / Later buttons removed; files edited and checked (6 Dec)
- [x] StorePilot: Undo on delete, Select many, Duplicate, Sold out switch (Gun House), camera "Take photo", Crop / rotate, upload progress bar, loading placeholders, animations, offline bar, small buzz: code written (6 Dec, night). NOT built or tested yet
- [x] Gun House website: pinch to zoom (`ZoomViewer.tsx`), Share button, Sold out label and no Buy button: code written (6 Dec, night). NOT built or tested yet

## How to update the live sites later

1. Change files on your computer and test with `npm run dev`.
2. Run `npm run build` once to check there are no red errors.
3. In the terminal at the top of the repo:
   ```
   git add .
   git commit -m "update"
   git push
   ```
4. Cloudflare rebuilds BOTH projects automatically (normal, free). Wait a few minutes.
5. If you change an environment variable on Cloudflare, redeploy that project.
6. After adding, renaming, deleting or reordering products in StorePilot, redeploy the Natusz WEBSITE project (Deployments → Retry deployment) so product pages and the sitemap update. (The Gun House site does not need this.)
7. The Gun House website is a separate project hosted on Vercel: push it from its own folder/repo; Vercel rebuilds it.

If VS Code shows no changes to push: save the files (`Ctrl + S`), check they are inside the repo folder, and run `git status`.

## Adding a new client website later

Follow `ADMIN-README.md`, section 7 (checklist) and section 5 (create the owner's login). Short version: new id (e.g. `clientb`),
same 4 Firebase values, `VITE_SITE_ID=clientb`, copy the shared `src/lib` files and the product card / pop-up logic.
In StorePilot add a block for the new id in `src/data/sitePresets.js`: `features` (extra screens), `labels` (the words the
website uses for its sections) and `options` (which extra boxes the forms show; turn `soldOut` on only if the website shows it). The new website must sort every list by `order`.

## Possible next steps (all optional)

- Buy a domain (for example `natuszhealthcare.com`) and connect it: Cloudflare Pages project → Custom domains.
  Then update `url` in `src/config/site.js`, the links in the JSON-LD in `index.html`, and `public/robots.txt`.
  Add the domain to Firebase Authorized domains if you also point StorePilot at a custom domain.
- Replace sample content with the owner's real products, photos, team quote and social links.
- Give every gallery photo a short title (max 24 characters) in StorePilot, so the name shows when it opens.
- Set `VITE_SITE_URL` on the StorePilot Cloudflare project to show the "See my website" button.
- Add a Cloudflare deploy hook so the website rebuilds itself after product changes.
- Move the Gun House website from Vercel to Cloudflare Pages (Vercel's free plan is meant for non-commercial use; Cloudflare Pages is free for business use).
- Faster photos on the websites: Cloudinary `f_auto,q_auto` with 2 or 3 fixed sizes (not a different size per screen, to protect the free credits).
- Pre-render the Gun House website (Natusz already is) so Google can see the accessories.
- Skip passkeys (face / fingerprint login) for now: they may need a paid Firebase upgrade.
- Ideas: enquiry basket, price list PDF, blog page, Hindi/Marathi, analytics, dashboard home in StorePilot, reorder photos inside one post.

## Known notes

- Firebase free limit: about 50,000 reads a day across all websites on the project.
- If every product is deleted on Natusz, the website shows its built-in samples. Use "Show on website" off to hide things. (The Gun House site shows "No products found" instead.)
- Product fields suit catalogue-style websites. Very different site types need different fields.
- Keep folder names without spaces.
- A product's web address comes from its name (Natusz). Renaming a product changes its link.
- Gun House: photo and project categories are saved as the category NAME, products save the category id. Renaming a category in Settings does not rename it on old photos and projects; StorePilot shows a box to move them.
- Gun House: the Accessories dropdown shows every category from Settings, but old products keep their old category (for example "Cap") until they are opened in StorePilot, given a new category and saved. The Gallery and Before & After dropdowns list only categories that have items.
- Gun House: the Gallery page loads both the photos and the projects when it opens (same cached reads, no extra Firestore reads).
- Order: every website sorts by each item's `order` field. **Change order** in StorePilot rewrites it as 1, 2, 3… for the items that moved; new items get a large number and appear last. The Natusz product pages and sitemap use a build-time copy, so redeploy the Natusz website after reordering products.
- Section names and extra options per website live only in `sitePresets.js` (not in Firebase). A `features` field in `sites/<id>` in Firebase would override the `features` list there.
- Sold out (`soldOut`) is a new optional product field, saved only for sites with `options.soldOut` (Gun House). Missing = not sold out. It is not the same as "Show on website" (hidden).
- Undo works for 7 seconds after a delete and only restores the Firestore document. Photos are never removed from Cloudinary, so nothing is lost.
- Haptics (phone buzz) work on Android only. The offline bar only shows a warning; the app does not save changes for later.
- `src/lib/upload.js` changed on 6 Dec 2026 (progress bar) with the owner's OK. Preset, folders and photo shrinking are the same.
- When something breaks: press F12 → Console, copy the red error, and send it with the file named in the error.

## How to continue in a new chat

Paste this file, then say what you want to do next and any error text you see. Also attach the file the error names
(for example `Settings.jsx`) so it can be fixed with the real code in front of it.

---

## Update 6 Dec 2026, night (owner tools: undo, select many, crop, camera, duplicate, sold out, zoom, share)

**StorePilot (`admin-app`)**

- **Undo on delete:** deleting an item (from its form, or many with Select) shows "Deleted. Undo" at the top for 7 seconds; Undo writes the items back with the same ids. The "Are you sure?" box is no longer used for items (still used for other deletes, for example categories). New `lib/bulk.js` (`deleteWithUndo`, `deleteMany`, `restoreMany`, `setVisibleMany`); the toast (`useToast`) can now carry an action button.
- **Select many:** new **Select** button on Products, Gallery and Restorations. Products: Hide / Show / Delete. Gallery and Restorations: Delete. New `components/Select.jsx` (`useSelect`, `Tick`, `SelectBar`).
- **Photos:** every photo box now has **Take photo** (phone camera, `capture="environment"`) and **Crop** / **Crop / rotate** (new `components/PhotoEditor.jsx`, plain canvas code, no package). Gallery also has a **Take photo** button above the grid.
- **Upload progress bar:** `lib/upload.js` now sends with XMLHttpRequest (same preset, folders and shrinking) and has `uploadImages(files, opts, onPercent)`. Product, photo and restoration forms show a progress bar; the Gallery floating button shows "Uploading 2 of 5 · 40%".
- **Duplicate** button in the product form (opens a copy, nothing saved until Add).
- **Sold out** switch in the product form, only for sites with `options.soldOut` (now `shamsalam`). Saves optional `soldOut` on the product. Natusz unchanged.
- **Polish:** loading placeholders (`Skeleton`), slide / fade animations (`.anim-*` in `index.css`, off with "reduce motion"), red "No internet" bar (`App.jsx`), small phone buzz (`buzz()` in `ui.jsx`, Android only).
- Files: new `lib/bulk.js`, `components/Select.jsx`, `components/PhotoEditor.jsx`; changed `lib/upload.js`, `components/ui.jsx`, `Products.jsx`, `Gallery.jsx`, `Restorations.jsx`, `Reorder.jsx`, `App.jsx`, `index.css`, `data/sitePresets.js`. No new packages. `firestore.rules` unchanged. Data format gained only the optional `soldOut` field.

**Gun House website (`shamsalam`)**

- **Pinch to zoom:** new `components/shared/ZoomViewer.tsx` (pinch, drag, double-tap, mouse wheel, previous / next). `PhotoSlider.tsx` has a new optional `onImageClick(index)`; `ProductModal.tsx` and `WorkshopGallery.tsx` use it.
- **Share button** in the product pop-up (phone share sheet, or copies the link `/accessories?product=<id>`).
- **Sold out:** `useContent.ts` maps `soldOut: r.soldOut === true`; `types/index.ts` has `Product.soldOut?`; `ProductCard.tsx` shows a label, a faded photo and no Buy button; `ProductModal.tsx` shows a label and a disabled button.
- Files: new `components/shared/ZoomViewer.tsx`; changed `PhotoSlider.tsx`, `ProductModal.tsx`, `ProductCard.tsx`, `WorkshopGallery.tsx`, `lib/useContent.ts`, `types/index.ts`. `productWhatsapp.ts` and `package.json` unchanged. Gun House `README.md` updated.
- Natusz website: not changed.

**Still to do** (nothing in this update has been built or run yet)

- [ ] StorePilot: `npm run build` in `admin-app` and fix any red errors (check especially the 3 new files and the imports of `buzz`, `Skeleton`, `UploadBar` from `./ui`)
- [ ] Gun House: `npm run build` and fix any red errors (check `ZoomViewer.tsx` types)
- [ ] Push both, check the Cloudflare build of `natusz-admin` and the Vercel build of Gun House
- [ ] Close and reopen the installed StorePilot app twice on both owners' phones
- [ ] On a phone, Gun House login: add an accessory with 2 photos and watch the progress bar; tap **Take photo**; tap **Crop**, drag a corner, rotate, Done, Save
- [ ] Delete an accessory and tap **Undo** within 7 seconds; check it returns in the same place with its photos
- [ ] **Select** 3 accessories: Hide, Show, then Delete + Undo. Check the same Select on Gallery and Restorations
- [ ] **Duplicate** an accessory: change the name, tap Add, check there is a new item and the old one is unchanged
- [ ] Turn **Sold out** on, save, open the Gun House website: label shows, Buy is gone on the card and in the pop-up, the share link still opens it. Turn it off and check Buy returns
- [ ] On the Gun House website on a phone: open an accessory, tap its photo, pinch to zoom, double-tap, drag, swipe between photos in the zoom view, close it; check the same in the Gallery photo viewer
- [ ] Tap **Share** in the pop-up (phone share sheet) and on a computer (should say "Link copied")
- [ ] Turn the phone to airplane mode: the red "No internet" bar should show, and go away when the connection is back
- [ ] Check the Natusz login: no Sold out switch; Select, Undo, Crop and Take photo work; Natusz website unchanged
- [ ] Check the crop screen with an existing Cloudinary photo (it is fetched from the web). If it says "could not be opened for editing", tell me, because Cloudinary's cross-origin setting may need checking

---

## Update 6 Dec 2026 (StorePilot: drag and drop order)

**StorePilot (`admin-app`)**

- New **Change order** button on every list: Products / Accessories, Photos / Gallery, Restorations (shown only when there are 2 or more items). It opens a full-screen drag and drop screen (`components/Reorder.jsx`, `ReorderSheet`) with one line of help at the top, a number, a small picture and name per row, and a drag handle (⋮⋮) on the right. **Save order** is disabled until something moves. Back without saving drops the change.
- Saving rewrites `order` as 1, 2, 3… for the items that moved (batches of up to 400). The websites already sort by `order`, so they follow straight away. Data format, `firestore.rules` and upload logic are unchanged.
- The old **Earlier / Later** buttons were removed from the Photos and Restorations forms (replaced by Change order).
- New packages: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (installed with `npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`).
- Files: new `components/Reorder.jsx`; changed `components/Gallery.jsx`, `components/Restorations.jsx`, `components/Products.jsx` (four small edits: icon import, `ReorderSheet` import, `reordering` state, button and sheet); `package.json` and `package-lock.json`. `ADMIN-README.md` updated.
- Works for every login automatically and uses each site's own words (Products, Accessories, Photos, Gallery, Restorations).

**Still to do**

- [ ] Run `npm install` in `admin-app`, then `npm run build` and fix any red errors
- [ ] Push `package.json` and `package-lock.json` too, check the Cloudflare build of `natusz-admin`
- [ ] Close and reopen the installed app twice on the owner's phone
- [ ] On a phone: log in as Gun House, open Accessories, Gallery and Restorations, tap **Change order**, drag a row, tap **Save order**, then check the Gun House website shows the new order
- [ ] Check the same on the Natusz login (Products and Photos). Redeploy the Natusz website to refresh product pages after reordering products
- [ ] Check the page still scrolls normally on a phone when you swipe outside the drag handle

---

## Update 6 Dec 2026 (Gun House: Gallery switch, Accessories page, spacing)

**Gun House website (`shamsalam`)**

- Navbar: phone row is now Home, Gallery, Accessories, Contact (Legacy and Services only on desktop). The separate Restorations link was removed. Tapping the link of the page you are already on scrolls to its top.
- Gallery page (`/gallery`): a sticky **Photos | Restorations** switch under the navbar. Photos is the default, only one section shows at a time, and the tab is kept in the address (`?tab=restorations`). Both sections stay loaded, so category and search choices are kept when you switch.
- Accessories is its own page (`/accessories`, new `AccessoriesPage.tsx`). `/restorations` now only redirects: `?product=` goes to `/accessories?product=`, otherwise to `/gallery?tab=restorations`, so old WhatsApp links keep working.
- WhatsApp product links now use `/accessories?product=<id>` (`lib/productWhatsapp.ts`).
- Accessories dropdown: `useProducts` now also returns `siteCategories` (the names from `sites/shamsalam.categories`), and `AccessoriesShop.tsx` lists all of them plus any category a product already has.
- New `ScrollToTop` in `App.tsx`: every new page starts at the top (changing only `?product=` or `?tab=` does not trigger it).
- Spacing: `SectionHeading` has a new `compact` option (small left-aligned header, no divider). Gallery, Before & After and Accessories use it with `py-5 sm:py-8` and `py-10` loading messages. Home sections are unchanged. The Accessories description was shortened to one line.
- Files: new `pages/AccessoriesPage.tsx`; changed `App.tsx`, `components/layout/Navbar.tsx`, `pages/GalleryPage.tsx`, `pages/RestorationsPage.tsx`, `components/sections/AccessoriesShop.tsx`, `WorkshopGallery.tsx`, `BeforeAfterGallery.tsx`, `components/ui/SectionHeading.tsx`, `lib/useContent.ts`, `lib/productWhatsapp.ts`. Gun House `README.md` updated.
- StorePilot, the data format, `firestore.rules` and the upload logic are unchanged by this update.

**Still to do**

- [ ] Push the Gun House website, check the Vercel build
- [ ] On a phone: open Gallery (Photos should be selected), switch to Restorations and back, check the switch sits under the navbar with no gap or overlap
- [ ] Open Accessories and check the dropdown lists the categories created in StorePilot Settings
- [ ] Open old Accessories products in StorePilot and save them with the new categories
- [ ] Test Buy from a card and the pop-up: the link in the message should be `/accessories?product=<id>`; also open an old `/restorations?product=<id>` link
- [ ] Check that tapping a navbar link opens the page at the top
- [ ] Optional: in `FilterBar.tsx` change `mb-6` to `mb-4` to tighten the gap above the grids
- [ ] If tapping Home or Contact on the Home page leaves the section top hidden under the navbar, add a scroll offset in `index.css`

---

## Update 1 Dec 2026 (StorePilot rename, tab kept on refresh, full redesign)

**Rename:** the admin app is now **StorePilot**. Changed: `index.html` (title and iPhone app title, `noindex` kept), `vite.config.js` (manifest `name` and `short_name`), `Login.jsx` (heading and wording).

**Refresh bug fixed:** a refresh used to send the owner back to Products (where "Add product" is). `App.jsx` now saves the open tab in `sessionStorage` (`storepilot-tab`). An open form still closes on refresh and you return to that tab's list. Closing the app fully starts on Products.

**Redesign (StorePilot only; websites, data format, `firestore.rules` and upload logic unchanged):**

- Calmer look: 16px text (was 18px), buttons about 48px (was 56px), lighter borders and cards, smaller floating Add button, 3-across photo grid, compact category rows, no Yes/No words on switches.
- **Section names follow each website** (`labels` in `src/data/sitePresets.js`): Natusz keeps Products / Photos / Settings. Gun House shows Accessories / Gallery / Restorations / Settings, and buttons and messages use the same words ("Add accessory", "New restoration").
- **Nothing extra:** per-site `options` hide what a website does not use. Gun House has no "Show on home page", no category description, no "Add sample products", and its detail suggestions are Brand / Size / Material / Colour.
- One shared "Categories" list (Settings → Categories) for products, photos and projects.
- Files changed (all in `admin-app/src/`): `App.jsx`, `index.css`, `data/sitePresets.js`, `lib/site.jsx`, `components/ui.jsx`, `Products.jsx`, `Gallery.jsx`, `Restorations.jsx`, `Categories.jsx`, `Settings.jsx`, `Login.jsx`. `tailwind.config.js` unchanged. The old fixed `galleryCategories` / `restorationCategories` lists were removed from `sitePresets.js` (they were no longer used).
- Docs: `ADMIN-README.md` rewritten for StorePilot. `WEBSITE-README.md` and the Gun House `README.md` need no change (they only say "admin app", which is still correct).

**Still to do**

- [ ] Run `npm run build` in `admin-app` and fix any red errors
- [ ] Push, check the Cloudflare build of `natusz-admin`
- [ ] Check the icons `icon-192.png`, `icon-512.png`, `maskable-512.png` in `admin-app/public/`: if the old name is written inside the picture, make new ones
- [ ] Each owner (Natusz and Gun House) deletes the installed app and installs it again, to get the name "StorePilot"
- [ ] Open both logins and check: tab names, product / photo / restoration forms, Settings, category editing, refresh keeps the tab
- [ ] Optional: if the text feels too small on the owner's phone, raise `html { font-size }` in `index.css` from 16px to 17px

---

## Update 30 Nov 2026, evening (Gun House navbar, pages, categories, WhatsApp)

(Note: the Gallery / Restorations page layout described here was changed on 6 Dec 2026. See the update above.)

**Gun House website (`shamsalam`)**

- `Navbar.tsx`: on phones/tablets no hamburger. Logo bar on top and a second row under it with Home, Restorations, Gallery, Contact (Legacy and Services left out). Desktop unchanged. Phone navbar is about 104px tall, so the Gallery and Restorations pages use `pt-[104px] lg:pt-20`.
- Gallery page: photos only, compact grid, category dropdown + search box, tap a photo for a larger view. Restorations page: before/after grid, then the Accessories shop (small marketplace-style cards), each with its own dropdown + search. New shared `components/ui/FilterBar.tsx`.
- Categories are not hard-coded any more: the dropdowns list only categories that the loaded items have. `category` is a plain string in `types/index.ts`. Product category ids are turned into names using `sites/shamsalam.categories`. The data files (`gallery.ts`, `restorations.ts`, `products.ts`) are used ONLY when Firebase is not configured (`useContent.ts` now returns `{ items, loading }`).
- Products: card opens a large pop-up (`ProductModal.tsx`). Buy (card and pop-up) opens WhatsApp with name, price, category, photo link and a link to the product (`/restorations?product=<id>`, now `/accessories?product=<id>`). Each product can have its own WhatsApp number; empty means the default number from `siteConfig.ts`. Logic in `lib/productWhatsapp.ts`. No price shows "Ask price".
- Photos are shown whole (`object-contain`) in the gallery, products and before/after. `BeforeAfterSlider.tsx` was rewritten to show both photos inside the same box without cutting.
- Files: new `FilterBar.tsx`, `ProductModal.tsx`, `lib/productWhatsapp.ts`; changed `Navbar.tsx`, `GalleryPage.tsx`, `RestorationsPage.tsx`, `WorkshopGallery.tsx`, `BeforeAfterGallery.tsx`, `AccessoriesShop.tsx`, `ProductCard.tsx`, `BeforeAfterSlider.tsx`, `lib/useContent.ts`, `types/index.ts`.

**Admin app**

- `lib/site.jsx`: photo and project category lists are now the names of the site's `categories` (the same list as products). The fixed lists in `sitePresets.js` are no longer used for them.
- `Gallery.jsx` and `Restorations.jsx`: category box uses that list; new box "N photo(s)/project(s) have a category that no longer exists" with one button to move them to the first category.
- `Products.jsx` + `sitePresets.js`: new optional "WhatsApp number for this product" box, shown only for sites with the `product-whatsapp` feature (added for `shamsalam`). Saved as `whatsapp` (digits only). Natusz is not affected: its form, data, rules and website are unchanged. `firestore.rules` unchanged.
- `sites/shamsalam` in Firebase has only `categories` and `name` (no `features`), so no change is needed there.

**Still to do**

- [ ] Push the admin app, check the Cloudflare build, close and reopen the installed app twice (now covered by the 1 Dec list above)
- [ ] In StorePilot Photos and Projects tabs (Gun House: Gallery and Restorations), tap "Move to…" once so old items use your categories
- [ ] Check the product form shows the WhatsApp number box (Accessories → open one), then add each owner's number on his items
- [ ] Push the Gun House website, check the Vercel build, and check the new navbar, Gallery and Restorations pages on a phone
- [ ] Make sure the Gun House project has `vercel.json` with the SPA rewrite (`/(.*)` to `/index.html`), then test a product link opened directly
- [ ] Test Buy from a card and from the pop-up (message text, photo link, product link, correct owner number)
- [ ] Earlier open items below that are still open: publish the new `firestore.rules`, add the 5 Firebase variables on Vercel, upload real photos / projects / accessories (with Price), check `Hero.tsx`, `timeline.ts` and `Footer.tsx` for old "100 years" text
- (The optional rename of "Product categories" to "Categories" is DONE in the 1 Dec redesign.)

---

## Update 30 Nov 2026 (Sham's Alam Gun House connected to the admin app)

- Second website connected: Sham's Alam Gun House (`shamsalam`). Same Firebase project, same Cloudinary, same admin app. It has its own login and its own `users` and `sites` documents.
- Admin app: new Projects (Before & After) tab, a Category box on photos, per-site settings in `src/data/sitePresets.js`. Files: `sitePresets.js` (new), `Restorations.jsx` (new), `lib/site.jsx`, `App.jsx`, `components/Gallery.jsx`, `firestore.rules` (new `restorations` block). Natusz is not affected (its tabs and data are unchanged).
- Gun House website: now reads photos, before/after projects and accessories from Firebase. New files `src/lib/firebase.ts`, `src/lib/useContent.ts`. Changed: `WorkshopGallery.tsx`, `BeforeAfterGallery.tsx`, `AccessoriesShop.tsx`, `RestorationsPage.tsx` (the "Coming Soon" page is now the real before/after page).
- Gun House years of trust now counted from 1935 (91+ in 2026, calculated each year): `siteConfig.ts`, `reviews.ts`, `AboutUs.tsx`, `index.html`.
- Still to do: [ ] publish the new `firestore.rules` in Firebase, [ ] push the admin app and check the Cloudflare build, [ ] upload the real photos, before/after pairs and accessories (with Price) in StorePilot, [ ] add the 5 Firebase variables on Vercel for the Gun House site and redeploy, [ ] check `Hero.tsx`, `timeline.ts` and `Footer.tsx` of Gun House for old "100 years" text. (The optional `setItems(mapped.length ? mapped : fallback)` change is DONE: the sample data no longer shows once Firebase is configured.)

---

## Update 28 Nov 2026 (favicons, navbar)

- Favicons: new set from a favicon generator. Files in `natusz-website/public/`: `favicon.ico`, `favicon.svg`, `favicon-96x96.png`,
  `apple-touch-icon.png`, `site.webmanifest`, `web-app-manifest-192x192.png`, `web-app-manifest-512x512.png`. The old `favicon.svg` was replaced.
  `index.html` now has 5 `<link>` lines for them (icon png, icon svg, shortcut icon, apple-touch-icon, manifest).
- `site.webmanifest`: name "Neu Natusz Healthcare Pvt Ltd", short name "Natusz", theme colour `#062A2E`, icons `purpose: "any"`
  (the logo sits close to the edges, so `maskable` could crop it).
- Google Search favicon: not showing yet. Needs a re-crawl (days to weeks). To do: Search Console, request indexing, submit sitemap. A custom domain makes it more reliable.
- `Navbar.jsx`: removed the "Enquire" WhatsApp button and its two imports (`generalEnquiryLink`, `WhatsAppIcon`). The floating WhatsApp button (`WhatsAppFloat.jsx`) and the Home call-to-action card are unchanged. On desktop the menu now sits to the right of the logo.
- Docs: `WEBSITE-README.md` updated (favicons, navbar, admin names "Photos" / "Product categories" / "More options"). `ADMIN-README.md` unchanged.
- Still to do: [ ] check `/favicon.ico` and `/favicon-96x96.png` open on the live site, [ ] check the navbar on a phone and on a desktop, [ ] Search Console steps above.

---

## Update 24 Nov 2026 (admin app redesign)

- Admin app UI redesigned for non-technical users (age 40 to 50): 18px text, 56px buttons, plain words, big Back button, "Are you sure?" box instead of browser pop-ups, messages at the top. (Made smaller and calmer in the 1 Dec 2026 redesign.)
- Product form: photo, name, Price (₹), category, description, Show on website; everything else under "More details". Price is still saved as a detail named "Price".
- Gallery tab renamed "Photos". Install app and Add samples moved to Settings → More options. Colour picker and pack-drawing dropdown removed from the screens (data fields kept).
- Files changed (admin): `src/index.css`, `components/ui.jsx`, `App.jsx`, `Login.jsx`, `Products.jsx`, `Gallery.jsx`, `Categories.jsx`, `Settings.jsx`. No new packages.
- `ADMIN-README.md` rewritten with a quick-facts table, folder map, data format, design rules and limits, so a new chat can start from it.
- Still to do: [ ] run `npm run build` in `admin-app` and fix any red errors, [ ] test every screen on the owner's phone, [ ] push and check the Cloudflare build, [ ] set Cloudflare "Build watch paths" so each project rebuilds only for its own folder.
- Capacity (free plans): the limit is Firestore reads (about 1,400 website visits per day in total across all sites), not photos. See `ADMIN-README.md` section 8.

---

## Update 23 Nov 2026 (design / layout)

- Founder's name removed from Home and the docs; use "team" wording. Done in About.jsx and config/site.js.
- Home page now swipeable rows on phones (Home.jsx, ProductShowcase.jsx, ProductCard.jsx), spacing tightened.
- Added pause switch: `VITE_SITE_PAUSED=true` + redeploy pauses the site; remove it + redeploy resumes. See WEBSITE-README.md.
- Spacing pass done on Home, About, Products, Contact, PageHeader, Footer.
- Navbar: no drop-down; equal-width text tabs row on phones/tablets.
- Footer simplified (no WhatsApp button, no menu); short footer on About and Contact. Home hero WhatsApp button and bottom strip removed (duplicates).
- Not yet reviewed: Gallery page spacing.

## Update 23 Nov 2026 (SEO, pre-rendering, company name and location)

**Content changes**

- Company name standardised to **Neu Natusz Healthcare Private Limited** / **Neu Natusz Healthcare Pvt Ltd** (`src/config/site.js` has `legalName`, `legalNameShort`, `name`).
- Location everywhere is **Dombivli, Thane, Maharashtra 421203** (was "Dombivli East ... 421204"). Working hours **10:00 AM – 6:00 PM** shown on Contact and in the footer.
- Product images were NOT touched (the `NATUZ Q10` image is being fixed separately).

**Search engine work**

- Whole site is pre-rendered with `vite-react-ssg` (installed as `vite-react-ssg@0.8.9` because the project uses Vite 5). Every page's text is in the first HTML. The opening logo screen is only a visual overlay (`Preloader.jsx` now always starts the same on server and browser).
- New build: `npm run build` = `node scripts/fetch-content.mjs && vite-react-ssg build`. The script copies the public product list from Firebase (REST) into `src/data/snapshot.json` and writes `public/sitemap.xml`. It never fails the build.
- Every product has its own address `/products/:slug` (slug from its name, `src/lib/slug.js`). Cards are real links; the pop-up opens on top of the Products page; Close returns to the list.
- Unique `<title>`, description and Open Graph / Twitter tags on every page via `src/components/Seo.jsx`. Product pages also get `Product` JSON-LD.
- `index.html`: `Organization` + `LocalBusiness` JSON-LD (Dombivli, Thane 421203, 10:00–18:00, Mon–Sat assumed) and a marked comment where the Google Search Console verification tag goes. Real italic Fraunces font link kept.
- `public/robots.txt` and `public/sitemap.xml` added (sitemap regenerated each build).
- Routes moved to `src/routes.jsx` (the pause switch moved there from `main.jsx`). `src/App.jsx` and `vercel.json` are no longer used.
- Gallery engine loads only in the browser. `whatsapp.js` no longer prints "(undefined)" for products without a pack size.
- GitHub secret-scanning email: the Firebase web key was found in `.vite-react-ssg-temp` (build temp folder). Fix: add `.vite-react-ssg-temp`, `dist`, `node_modules`, `.env` to `.gitignore`, `git rm -r --cached .vite-react-ssg-temp`, commit, push, close the alert as a false positive. No key rotation needed.

**Files changed / added (website)**
New: `src/routes.jsx`, `src/components/Seo.jsx`, `src/lib/catalog.js`, `src/lib/slug.js`, `src/lib/hydrated.js`, `src/data/snapshot.json`, `scripts/fetch-content.mjs`, `public/robots.txt`, `public/sitemap.xml`.
Changed: `index.html`, `package.json`, `vite.config.js`, `src/main.jsx`, `src/config/site.js`, `src/lib/content.jsx`, `src/lib/whatsapp.js`, `src/components/Preloader.jsx`, `ProductShowcase.jsx`, `ProductCard.jsx`, `ProductModal.jsx`, `Footer.jsx`, `Logo.jsx` (labels), `WhatsAppFloat.jsx` (label), `src/pages/Home.jsx`, `About.jsx`, `Contact.jsx`, `Products.jsx`, `Gallery.jsx`, `Paused.jsx`, `NotFound.jsx`, `src/data/gallery.js` (one line).

**Still to do for this update**

- [ ] Run `npm run build` locally: look for `[natusz] Saved N products` and `sitemap.xml written`, no red errors. Open `dist/about/index.html` and one `dist/products/<name>/index.html` and check the text is there.
- [ ] Run `npm run preview` and check Home, Products, a product card, Close, Gallery, Contact.
- [ ] Confirm every page that uses `<Seo />` has `import Seo from "../components/Seo";` (About, Home, Contact were missed once).
- [ ] Add `public/og-image.png` (1200 x 630).
- [ ] Confirm working days (Mon–Sat in the structured data) and fix `index.html` if different.
- [ ] Push, check Cloudflare build variables, then check the live site.
- [ ] Paste the Search Console verification tag into `index.html`, deploy, verify, submit `https://natusz.pages.dev/sitemap.xml`.
- [ ] Optional: restrict the Firebase API key to the site addresses in Google Cloud Console (then add a `Referer` header in `scripts/fetch-content.mjs`).
