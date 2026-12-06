import { useRef, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  ImagePlus,
  Images,
  ArrowUpDown,
  ListChecks,
  Trash2,
} from "lucide-react";
import { db } from "../firebase";
import { uploadImages } from "../lib/upload";
import { deleteWithUndo } from "../lib/bulk";
import useCollection from "../lib/useCollection";
import { useSite } from "../lib/site";
import ReorderSheet from "./Reorder";
import { useSelect, Tick, SelectBar } from "./Select";
import {
  Sheet,
  Field,
  ImagePicker,
  MultiImagePicker,
  Spinner,
  Skeleton,
  UploadBar,
  Notice,
  Empty,
  Fab,
  cap,
  friendlyError,
} from "./ui";

function PhotoForm({ item, onClose, notify }) {
  const { siteId, features, galleryCategories, labels, options } = useSite();
  const L = labels.gallery;
  const useCats =
    features.includes("gallery-categories") && galleryCategories.length > 0;
  // several photos per post: only on sites that need it (Gun House for now)
  const multi = options?.multiPhotoGallery !== false;
  const [title, setTitle] = useState(item.title || "");
  const [description, setDescription] = useState(item.description || "");
  const [category, setCategory] = useState(
    galleryCategories.includes(item.category)
      ? item.category
      : galleryCategories[0] || "",
  );
  const [file, setFile] = useState(null);
  const [photos, setPhotos] = useState(() => {
    const urls =
      Array.isArray(item.images) && item.images.length
        ? item.images
        : item.src
          ? [item.src]
          : [];
    return urls.map((url, i) => ({ key: `old-${i}`, url }));
  });
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(null);

  const save = async () => {
    if (multi && photos.length === 0)
      return notify("Please keep at least one photo", "error");
    setBusy(true);
    try {
      let src = item.src;
      let images = [];
      const opts = { maxSize: 1600, folder: `${siteId}/gallery` };
      if (multi) {
        const pending = photos.filter((p) => p.file);
        const urls = pending.length
          ? await uploadImages(
              pending.map((p) => p.file),
              opts,
              setPct,
            )
          : [];
        let k = 0;
        images = photos.map((p) => (p.file ? urls[k++] : p.url));
        src = images[0];
      } else if (file) {
        const [u] = await uploadImages([file], opts, setPct);
        src = u;
      }
      setPct(null);
      await setDoc(
        doc(db, "sites", siteId, "gallery", item.id),
        {
          src,
          ...(multi ? { images } : {}),
          title: title.trim(),
          description: description.trim(),
          ...(useCats ? { category } : {}),
        },
        { merge: true },
      );
      notify("Saved");
      onClose();
    } catch (e) {
      setPct(null);
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteWithUndo({
        siteId,
        col: "gallery",
        items: [item],
        notify,
        message: `${cap(L.one)} removed`,
      });
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  return (
    <Sheet
      title={`Edit ${L.one}`}
      onClose={busy ? () => {} : onClose}
      footer={
        <div className="space-y-2">
          {pct !== null && <UploadBar percent={pct} />}
          <div className="flex gap-2">
            <button onClick={remove} disabled={busy} className="btn-danger">
              Delete
            </button>
            <button
              onClick={save}
              disabled={busy}
              className="btn-primary flex-1"
            >
              {busy ? <Spinner /> : "Save"}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {multi ? (
          <MultiImagePicker photos={photos} onChange={setPhotos} />
        ) : (
          <ImagePicker
            url={item.src}
            file={file}
            onPick={setFile}
            onClear={() => setFile(null)}
            aspect="aspect-[4/3]"
            removable={Boolean(file)}
          />
        )}
        {useCats && (
          <Field label="Category" hint="Used for the filter on the website.">
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {galleryCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field
          label="Title"
          hint={`Shown when someone opens the ${L.one}. ${title.length}/24`}
        >
          <input
            className="input"
            maxLength={24}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Workshop bench"
          />
        </Field>
        <Field label="Caption (optional)" hint={`${description.length}/180`}>
          <textarea
            className="input"
            rows={3}
            maxLength={180}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
      </div>
    </Sheet>
  );
}

export default function Gallery({ notify }) {
  const { siteId, features, galleryCategories, labels } = useSite();
  const L = labels.gallery;
  const useCats =
    features.includes("gallery-categories") && galleryCategories.length > 0;
  const { items, loading, error } = useCollection("gallery");
  const [editing, setEditing] = useState(null);
  const [reordering, setReordering] = useState(false);
  const [progress, setProgress] = useState(null);
  const [pct, setPct] = useState(0);
  const [working, setWorking] = useState(false);
  const input = useRef(null);
  const cam = useRef(null);
  const sel = useSelect();

  const chosen = items.filter((g) => sel.ids.includes(g.id));

  const stale = useCats
    ? items.filter((g) => !galleryCategories.includes(g.category))
    : [];
  const fixAll = async () => {
    try {
      const batch = writeBatch(db);
      stale.forEach((g) =>
        batch.update(doc(db, "sites", siteId, "gallery", g.id), {
          category: galleryCategories[0],
        }),
      );
      await batch.commit();
      notify("Categories updated");
    } catch (e) {
      notify(friendlyError(e), "error");
    }
  };

  const addPhotos = async (files) => {
    const list = Array.from(files);
    if (!list.length) return;
    let done = 0;
    for (let i = 0; i < list.length; i++) {
      setProgress(`Uploading ${i + 1} of ${list.length}`);
      setPct(0);
      try {
        const [src] = await uploadImages(
          [list[i]],
          { maxSize: 1600, folder: `${siteId}/gallery` },
          setPct,
        );
        await addDoc(collection(db, "sites", siteId, "gallery"), {
          src,
          title: "",
          description: "",
          ...(useCats ? { category: galleryCategories[0] } : {}),
          order: Date.now() + i,
        });
        done++;
      } catch (e) {
        notify(friendlyError(e), "error");
        break;
      }
    }
    setProgress(null);
    if (done)
      notify(done === 1 ? `${cap(L.one)} added` : `${done} ${L.many} added`);
  };

  const removeSelected = async () => {
    if (!chosen.length) return;
    setWorking(true);
    try {
      await deleteWithUndo({
        siteId,
        col: "gallery",
        items: chosen,
        notify,
        message: `${chosen.length} ${chosen.length === 1 ? L.one : L.many} removed`,
      });
      sel.stop();
    } catch (e) {
      notify(friendlyError(e), "error");
    }
    setWorking(false);
  };

  return (
    <div className={`px-4 pt-4 ${sel.on ? "pb-56" : "pb-32"}`}>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          addPhotos(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={cam}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          addPhotos(e.target.files);
          e.target.value = "";
        }}
      />

      {error && <Notice kind="error">{friendlyError(error)}</Notice>}
      {loading && <Skeleton kind="grid" />}

      {stale.length > 0 && (
        <div className="mb-3 rounded-xl bg-mist p-3">
          <p className="text-sm text-ink/80">
            {stale.length} {stale.length === 1 ? L.one : L.many} with a category
            that no longer exists.
          </p>
          <button onClick={fixAll} className="btn-primary btn-sm mt-2 w-full">
            Move to “{galleryCategories[0]}”
          </button>
        </div>
      )}

      {!loading && items.length === 0 && !error && (
        <Empty icon={Images} title={`No ${L.many} yet`}>
          Tap <b>Add {L.many}</b>. You can pick several at once, or take a photo
          now.
        </Empty>
      )}

      {!loading && !sel.on && (
        <div className="mb-3">
          {items.length > 0 && (
            <p className="mb-2 text-xs text-ink/65">
              {items.length} {items.length === 1 ? L.one : L.many} · tap one to
              edit
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => cam.current?.click()}
              disabled={Boolean(progress)}
              className="btn-ghost btn-sm px-2 text-[13px]"
            >
              Take photo
            </button>
            {items.length > 1 && (
              <>
                <button
                  onClick={sel.start}
                  className="btn-ghost btn-sm px-2 text-[13px]"
                >
                  Select
                </button>
                <button
                  onClick={() => setReordering(true)}
                  className="btn-ghost btn-sm px-2 text-[13px]"
                >
                  Change order
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {sel.on && (
        <p className="mb-3 rounded-xl bg-mist px-3 py-2.5 text-sm text-ink/80">
          Tap the {L.many} you want to choose.
        </p>
      )}

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.map((g) => {
          const picked = sel.has(g.id);
          return (
            <button
              key={g.id}
              onClick={() => (sel.on ? sel.toggle(g.id) : setEditing(g))}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-mist text-left ${
                picked
                  ? "border-brand-dark ring-2 ring-brand-dark"
                  : "border-ink/10"
              }`}
            >
              <img
                src={g.src}
                alt={g.title || cap(L.one)}
                loading="lazy"
                className="h-full w-full object-contain"
              />
              {sel.on && (
                <span className="absolute left-1.5 top-1.5">
                  <Tick on={picked} />
                </span>
              )}
              {Array.isArray(g.images) && g.images.length > 1 && (
                <span className="absolute right-1 top-1 rounded-md bg-ink/75 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {g.images.length} photos
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-2 pb-1.5 pt-6 text-xs font-semibold text-white">
                <span className="block truncate">{g.title || "No title"}</span>
                {useCats && !galleryCategories.includes(g.category) && (
                  <span className="block truncate text-white/80">
                    No category
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {!sel.on && (
        <Fab
          icon={ImagePlus}
          onClick={() => input.current?.click()}
          disabled={Boolean(progress)}
        >
          {progress ? (
            <>
              <Spinner /> {progress} · {pct}%
            </>
          ) : (
            `Add ${L.many}`
          )}
        </Fab>
      )}

      {sel.on && (
        <SelectBar
          count={sel.ids.length}
          allOn={items.length > 0 && sel.ids.length === items.length}
          onAll={() => sel.toggleAll(items)}
          onCancel={sel.stop}
        >
          <button
            disabled={!chosen.length || working}
            onClick={removeSelected}
            className="btn-danger btn-sm flex-1"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </SelectBar>
      )}

      {reordering && (
        <ReorderSheet
          title={`Change order of ${L.many}`}
          collectionName="gallery"
          items={items}
          onClose={() => setReordering(false)}
          notify={notify}
          renderItem={(g) => (
            <>
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-mist">
                <img
                  src={g.src}
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                {g.title || "No title"}
              </p>
            </>
          )}
        />
      )}

      {editing && (
        <PhotoForm
          key={editing.id}
          item={editing}
          onClose={() => setEditing(null)}
          notify={notify}
        />
      )}
    </div>
  );
}
