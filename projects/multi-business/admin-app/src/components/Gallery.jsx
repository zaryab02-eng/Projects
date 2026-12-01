import { useRef, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { ImagePlus, Images, ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "../firebase";
import { uploadImage } from "../lib/upload";
import useCollection from "../lib/useCollection";
import { useSite } from "../lib/site";
import {
  Sheet,
  Field,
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

function PhotoForm({ item, items, onClose, notify }) {
  const { siteId, features, galleryCategories, labels, options } = useSite();
  const L = labels.gallery;
  const useCats =
    features.includes("gallery-categories") && galleryCategories.length > 0;
  // several photos per post: only on sites that need it (Gun House for now)
  const multi = options?.multiPhotoGallery !== false;
  const [confirmNode, ask] = useConfirm();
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
  const index = items.findIndex((x) => x.id === item.id);

  const save = async () => {
    if (multi && photos.length === 0)
      return notify("Please keep at least one photo", "error");
    setBusy(true);
    try {
      let src = item.src;
      const images = [];
      if (multi) {
        for (const p of photos) {
          images.push(
            p.file
              ? await uploadImage(p.file, {
                  maxSize: 1600,
                  folder: `${siteId}/gallery`,
                })
              : p.url,
          );
        }
        src = images[0];
      } else if (file) {
        src = await uploadImage(file, {
          maxSize: 1600,
          folder: `${siteId}/gallery`,
        });
      }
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
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  const remove = async () => {
    const yes = await ask(`Remove this ${L.one} from your website?`, {
      yes: "Yes, remove it",
      no: "No, keep it",
    });
    if (!yes) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, "sites", siteId, "gallery", item.id));
      notify(`${cap(L.one)} removed`);
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  // swap the order value with the neighbour
  const move = async (dir) => {
    const other = items[index + dir];
    if (!other) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "sites", siteId, "gallery", item.id), {
        order: other.order,
      });
      batch.update(doc(db, "sites", siteId, "gallery", other.id), {
        order: item.order,
      });
      await batch.commit();
      notify(dir < 0 ? "Moved earlier" : "Moved later");
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  return (
    <>
      <Sheet
        title={`Edit ${L.one}`}
        onClose={busy ? () => {} : onClose}
        footer={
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
          <div>
            <p className="mb-1.5 text-sm font-semibold">Order on the website</p>
            <div className="flex gap-2">
              <button
                onClick={() => move(-1)}
                disabled={busy || index <= 0}
                className="btn-ghost btn-sm flex-1"
              >
                <ChevronLeft className="h-4 w-4" /> Earlier
              </button>
              <button
                onClick={() => move(1)}
                disabled={busy || index >= items.length - 1}
                className="btn-ghost btn-sm flex-1"
              >
                Later <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </Sheet>
      {confirmNode}
    </>
  );
}

export default function Gallery({ notify }) {
  const { siteId, features, galleryCategories, labels } = useSite();
  const L = labels.gallery;
  const useCats =
    features.includes("gallery-categories") && galleryCategories.length > 0;
  const { items, loading, error } = useCollection("gallery");
  const [editing, setEditing] = useState(null);
  const [progress, setProgress] = useState(null);
  const input = useRef(null);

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
      setProgress(`Uploading ${i + 1} of ${list.length}…`);
      try {
        const src = await uploadImage(list[i], {
          maxSize: 1600,
          folder: `${siteId}/gallery`,
        });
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

  return (
    <div className="px-4 pb-32 pt-4">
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

      {error && <Notice kind="error">{friendlyError(error)}</Notice>}
      {loading && <Loading />}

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
          Tap <b>Add {L.many}</b>. You can pick several at once.
        </Empty>
      )}

      {items.length > 0 && (
        <p className="mb-3 text-xs text-ink/65">
          {items.length} {items.length === 1 ? L.one : L.many} · tap one to edit
        </p>
      )}

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.map((g) => (
          <button
            key={g.id}
            onClick={() => setEditing(g)}
            className="relative aspect-square overflow-hidden rounded-xl border border-ink/10 bg-mist text-left"
          >
            <img
              src={g.src}
              alt={g.title || cap(L.one)}
              loading="lazy"
              className="h-full w-full object-contain"
            />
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
        ))}
      </div>

      <Fab
        icon={ImagePlus}
        onClick={() => input.current?.click()}
        disabled={Boolean(progress)}
      >
        {progress ? (
          <>
            <Spinner /> {progress}
          </>
        ) : (
          `Add ${L.many}`
        )}
      </Fab>

      {editing && (
        <PhotoForm
          key={editing.id}
          item={editing}
          items={items}
          onClose={() => setEditing(null)}
          notify={notify}
        />
      )}
    </div>
  );
}
