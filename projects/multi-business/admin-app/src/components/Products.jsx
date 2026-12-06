import { useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, setDoc } from "firebase/firestore";
import {
  Package,
  Search,
  EyeOff,
  ChevronDown,
  ArrowUpDown,
} from "lucide-react";
import { db } from "../firebase";
import { useSite } from "../lib/site";
import { uploadImage } from "../lib/upload";
import useCollection from "../lib/useCollection";
import ReorderSheet from "./Reorder";
import {
  Sheet,
  Field,
  Switch,
  ImagePicker,
  MultiImagePicker,
  Spinner,
  Loading,
  Notice,
  Empty,
  Fab,
  cap,
  friendlyError,
  useConfirm,
} from "./ui";

const emptyProduct = {
  name: "",
  category: "",
  visual: "tube",
  description: "",
  featured: false,
  visible: true,
  image: "",
};

const isPriceLabel = (l) => /^\s*price\s*$/i.test(l || "");

// Old products stored pack / form / composition as fixed fields. Turn them into detail rows.
function detailsFromProduct(p) {
  if (Array.isArray(p.details)) {
    return p.details.map((d) => ({
      label: d.label || "",
      value: d.value || "",
    }));
  }
  return [
    ["Pack size", p.pack],
    ["Form", p.form],
    ["Composition", p.composition],
  ]
    .filter(([, v]) => v && String(v).trim())
    .map(([label, value]) => ({ label, value }));
}

const money = (v) => {
  const s = String(v || "").trim();
  if (!s) return "";
  return /^\d[\d,.]*\s*(\/-)?$/.test(s) ? `₹${s}` : s;
};

function useCategoryName() {
  const { getCategory } = useSite();
  return (id) => getCategory(id)?.name || (id === "others" ? "Others" : "");
}

function Thumb({ p }) {
  const { getCategory } = useSite();
  const cat = getCategory(p.category);
  if (p.image)
    return (
      <img src={p.image} alt="" className="h-full w-full object-contain" />
    );
  return (
    <div
      className="flex h-full w-full items-center justify-center text-xl font-bold text-white"
      style={{ background: cat?.color || "#059EA9" }}
    >
      {p.name?.[0]?.toUpperCase() || "?"}
    </div>
  );
}

function ProductForm({ product, onClose, notify }) {
  const { siteId, categories, features, labels, options } = useSite();
  const L = labels.products;
  const hasWa = features.includes("product-whatsapp");
  const multi = options?.multiPhotoProducts !== false;
  const [wa, setWa] = useState(product.whatsapp || "");
  const [confirmNode, ask] = useConfirm();
  const isNew = !product.id;
  const hasOthers = categories.some((c) => c.id === "others");

  const all = detailsFromProduct(product);
  const priceRow = all.find((d) => isPriceLabel(d.label));
  const others = all.filter((d) => !isPriceLabel(d.label));

  const [price, setPrice] = useState(priceRow?.value || "");
  const [f, setF] = useState({
    ...emptyProduct,
    category: categories[0]?.id || "others",
    ...product,
    details: others,
  });
  const [more, setMore] = useState(others.length > 0);
  const [file, setFile] = useState(null);
  const [photos, setPhotos] = useState(() => {
    const urls =
      Array.isArray(product.images) && product.images.length
        ? product.images
        : product.image
          ? [product.image]
          : [];
    return urls.map((url, i) => ({ key: `old-${i}`, url }));
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const setDetail = (i, k, v) =>
    setF((s) => ({
      ...s,
      details: s.details.map((d, j) => (j === i ? { ...d, [k]: v } : d)),
    }));
  const addDetail = (label = "") => {
    setMore(true);
    setF((s) => ({ ...s, details: [...s.details, { label, value: "" }] }));
  };
  const removeDetail = (i) =>
    setF((s) => ({ ...s, details: s.details.filter((_, j) => j !== i) }));

  const usedLabels = f.details.map((d) => d.label.trim().toLowerCase());
  const freeSuggestions = options.detailSuggestions.filter(
    (s) => !usedLabels.includes(s.toLowerCase()),
  );
  const extraCount = f.details.filter((d) => d.value.trim()).length;

  const save = async () => {
    if (!f.name.trim()) return notify(`Please type the ${L.one} name`, "error");
    setBusy(true);
    try {
      let image = f.image;
      const images = [];
      if (multi) {
        for (const p of photos) {
          images.push(
            p.file
              ? await uploadImage(p.file, {
                  maxSize: 1200,
                  folder: `${siteId}/products`,
                })
              : p.url,
          );
        }
        image = images[0] || "";
      } else if (file) {
        image = await uploadImage(file, {
          maxSize: 1200,
          folder: `${siteId}/products`,
        });
      }
      const rows = [
        ...(price.trim() ? [{ label: "Price", value: price.trim() }] : []),
        ...f.details.map((d) => ({
          label: d.label.trim(),
          value: d.value.trim(),
        })),
      ].filter((d) => d.label && d.value);
      const find = (re) => rows.find((d) => re.test(d.label))?.value || "";
      const data = {
        name: f.name.trim(),
        category: f.category,
        visual: f.visual,
        description: f.description.trim(),
        details: rows,
        // kept so older website code and search still work
        pack: find(/^pack/i),
        form: find(/^form$/i),
        composition: find(/^composition/i),
        featured: Boolean(f.featured),
        visible: f.visible !== false,
        image: image || "",
        ...(multi ? { images } : {}),
        ...(hasWa ? { whatsapp: wa.replace(/[^0-9]/g, "") } : {}),
      };
      if (isNew) {
        await addDoc(collection(db, "sites", siteId, "products"), {
          ...data,
          order: Date.now(),
        });
      } else {
        await setDoc(doc(db, "sites", siteId, "products", product.id), data, {
          merge: true,
        });
      }
      notify(
        isNew ? `${cap(L.one)} added. It is now on your website.` : "Saved",
      );
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  const remove = async () => {
    const yes = await ask(
      `Delete “${product.name}” from your website? This cannot be undone.`,
    );
    if (!yes) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, "sites", siteId, "products", product.id));
      notify(`${cap(L.one)} deleted`);
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  return (
    <>
      <Sheet
        title={isNew ? `New ${L.one}` : `Edit ${L.one}`}
        onClose={busy ? () => {} : onClose}
        footer={
          <div className="flex gap-2">
            {!isNew && (
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="btn-danger"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="btn-primary flex-1"
            >
              {busy ? <Spinner /> : isNew ? `Add ${L.one}` : "Save"}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          <Field
            label={multi ? "Photos" : "Photo"}
            hint="The whole photo is kept, nothing is cut off."
          >
            {multi ? (
              <MultiImagePicker photos={photos} onChange={setPhotos} />
            ) : (
              <ImagePicker
                url={f.image}
                file={file}
                onPick={setFile}
                onClear={() => {
                  setFile(null);
                  setF((s) => ({ ...s, image: "" }));
                }}
              />
            )}
          </Field>

          <Field label={`${cap(L.one)} name`}>
            <input
              className="input"
              value={f.name}
              onChange={set("name")}
              placeholder={options.namePlaceholder}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (₹)" hint="Just the number, like 250.">
              <input
                className="input"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="250"
              />
            </Field>
            <Field label="Category">
              <select
                className="input"
                value={f.category}
                onChange={set("category")}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                {!hasOthers && <option value="others">Others</option>}
              </select>
            </Field>
          </div>

          {hasWa && (
            <Field
              label="WhatsApp number (optional)"
              hint="Buyers of this item message this number. Empty = the shop's main number."
            >
              <input
                className="input"
                inputMode="tel"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                placeholder="9415281681"
              />
            </Field>
          )}

          <Field label="Short description">
            <textarea
              className="input"
              rows={3}
              value={f.description}
              onChange={set("description")}
              placeholder={`One or two lines about this ${L.one}`}
            />
          </Field>

          <Switch
            checked={f.visible !== false}
            onChange={(v) => setF((s) => ({ ...s, visible: v }))}
            label="Show on website"
            hint="Turn off to hide it without deleting."
          />

          {/* Everything else lives here, so the main form stays short */}
          <div>
            <button
              type="button"
              onClick={() => setMore((m) => !m)}
              aria-expanded={more}
              className="flex w-full items-center justify-between rounded-xl border border-ink/15 bg-white px-4 py-3 text-left text-[15px] font-semibold"
            >
              <span>More details{extraCount ? ` (${extraCount})` : ""}</span>
              <ChevronDown
                className={`h-5 w-5 transition ${more ? "rotate-180" : ""}`}
              />
            </button>

            {more && (
              <div className="mt-3 space-y-4">
                <p className="text-xs text-ink/65">
                  Anything else people should know. It is shown on the website.
                </p>

                {f.details.map((d, i) => (
                  <div key={i} className="card space-y-2 p-3">
                    <input
                      className="input"
                      value={d.label}
                      onChange={(e) => setDetail(i, "label", e.target.value)}
                      placeholder={`Name, e.g. ${options.detailSuggestions[0]}`}
                      aria-label="Detail name"
                    />
                    <textarea
                      className="input"
                      rows={2}
                      value={d.value}
                      onChange={(e) => setDetail(i, "value", e.target.value)}
                      placeholder="Value"
                      aria-label="Detail value"
                    />
                    <button
                      type="button"
                      onClick={() => removeDetail(i)}
                      className="h-9 rounded-lg px-1 text-xs font-semibold text-[#b4141a]"
                    >
                      Remove this detail
                    </button>
                  </div>
                ))}

                <div className="flex flex-wrap gap-2">
                  {freeSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addDetail(s)}
                      className="min-h-[40px] rounded-full border border-ink/20 bg-white px-3.5 text-sm font-semibold"
                    >
                      + {s}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => addDetail("")}
                    className="min-h-[40px] rounded-full border border-brand-dark bg-mist px-3.5 text-sm font-semibold text-brand-dark"
                  >
                    + Other
                  </button>
                </div>

                {options.featured && (
                  <Switch
                    checked={f.featured}
                    onChange={(v) => setF((s) => ({ ...s, featured: v }))}
                    label="Show on home page"
                    hint="The first 4 chosen are shown on the Home page."
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </Sheet>
      {confirmNode}
    </>
  );
}

export default function Products({ notify }) {
  const { labels } = useSite();
  const L = labels.products;
  const catName = useCategoryName();
  const { items, loading, error } = useCollection("products");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [reordering, setReordering] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((p) =>
      [
        p.name,
        p.composition,
        p.form,
        catName(p.category),
        ...(p.details || []).map((d) => d.value),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query]);

  return (
    <div className="px-4 pb-32 pt-4">
      {items.length > 8 && (
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
          <input
            className="input pl-10"
            type="search"
            placeholder={`Search ${L.many}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}

      {items.length > 1 && (
        <button
          onClick={() => setReordering(true)}
          className="btn-ghost btn-sm mb-3 w-full"
        >
          <ArrowUpDown className="h-4 w-4" /> Change order of {L.many}
        </button>
      )}
      {error && <Notice kind="error">{friendlyError(error)}</Notice>}
      {loading && <Loading />}

      {!loading && items.length === 0 && !error && (
        <Empty icon={Package} title={`No ${L.many} yet`}>
          Tap <b>Add {L.one}</b> to add your first one.
        </Empty>
      )}

      {!loading && items.length > 0 && filtered.length === 0 && (
        <p className="mt-8 text-center text-sm text-ink/65">
          Nothing found for “{query}”.
        </p>
      )}

      <ul className="space-y-2">
        {filtered.map((p) => {
          const price = detailsFromProduct(p).find((d) =>
            isPriceLabel(d.label),
          )?.value;
          return (
            <li key={p.id}>
              <button
                onClick={() => setEditing(p)}
                className="card flex w-full items-center gap-3 p-2.5 text-left transition active:scale-[0.99]"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-mist">
                  <Thumb p={p} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold">{p.name}</p>
                  <p className="mt-0.5 truncate text-sm text-ink/65">
                    {[money(price), catName(p.category)]
                      .filter(Boolean)
                      .join(" · ") || "No price"}
                  </p>
                  {p.visible === false && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#b4141a]">
                      <EyeOff className="h-3.5 w-3.5" /> Hidden from website
                    </p>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <Fab onClick={() => setEditing({})}>Add {L.one}</Fab>

      {reordering && (
        <ReorderSheet
          title={`Change order of ${L.many}`}
          collectionName="products"
          items={items}
          onClose={() => setReordering(false)}
          notify={notify}
          renderItem={(p) => (
            <>
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-mist">
                <Thumb p={p} />
              </div>
              <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                {p.name}
              </p>
            </>
          )}
        />
      )}
      {editing && (
        <ProductForm
          key={editing.id || "new"}
          product={editing}
          onClose={() => setEditing(null)}
          notify={notify}
        />
      )}
    </div>
  );
}
