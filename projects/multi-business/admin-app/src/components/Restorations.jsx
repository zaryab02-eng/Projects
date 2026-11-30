import { useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "../firebase";
import { uploadImage } from "../lib/upload";
import useCollection from "../lib/useCollection";
import { useSite } from "../lib/site";
import {
  Sheet,
  Field,
  ImagePicker,
  Spinner,
  friendlyError,
  useConfirm,
} from "./ui";

function ProjectForm({ item, items, onClose, notify }) {
  const { siteId, restorationCategories } = useSite();
  const isNew = !item.id;
  const [confirmNode, ask] = useConfirm();
  const [title, setTitle] = useState(item.title || "");
  const [category, setCategory] = useState(
    restorationCategories.includes(item.category)
      ? item.category
      : restorationCategories[0] || "",
  );
  const [description, setDescription] = useState(item.description || "");
  const [work, setWork] = useState((item.workPerformed || []).join("\n"));
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const index = items.findIndex((x) => x.id === item.id);

  const save = async () => {
    if (!title.trim()) return notify("Please write a title", "error");
    if (!(beforeFile || item.beforeImage) || !(afterFile || item.afterImage))
      return notify("Please add both the Before and After photos", "error");
    setBusy(true);
    try {
      const opts = { maxSize: 1600, folder: `${siteId}/restorations` };
      const beforeImage = beforeFile
        ? await uploadImage(beforeFile, opts)
        : item.beforeImage;
      const afterImage = afterFile
        ? await uploadImage(afterFile, opts)
        : item.afterImage;
      const data = {
        title: title.trim(),
        category,
        description: description.trim(),
        workPerformed: work
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        beforeImage,
        afterImage,
      };
      if (isNew) {
        await addDoc(collection(db, "sites", siteId, "restorations"), {
          ...data,
          order: Date.now(),
        });
      } else {
        await setDoc(doc(db, "sites", siteId, "restorations", item.id), data, {
          merge: true,
        });
      }
      notify("Saved");
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  const remove = async () => {
    const yes = await ask("Remove this project from your website?", {
      yes: "Yes, remove it",
      no: "No, keep it",
    });
    if (!yes) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, "sites", siteId, "restorations", item.id));
      notify("Project removed");
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  const move = async (dir) => {
    const other = items[index + dir];
    if (!other) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "sites", siteId, "restorations", item.id), {
        order: other.order,
      });
      batch.update(doc(db, "sites", siteId, "restorations", other.id), {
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
        title={isNew ? "Add before & after" : "Edit project"}
        onClose={busy ? () => {} : onClose}
        footer={
          <div className="flex gap-3">
            {!isNew && (
              <button onClick={remove} disabled={busy} className="btn-danger">
                Delete
              </button>
            )}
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
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-base font-bold">Before photo</p>
            <ImagePicker
              url={item.beforeImage}
              file={beforeFile}
              onPick={setBeforeFile}
              onClear={() => setBeforeFile(null)}
              aspect="aspect-[4/3]"
              label="Tap to add the BEFORE photo"
              removable={Boolean(beforeFile)}
            />
          </div>
          <div>
            <p className="mb-2 text-base font-bold">After photo</p>
            <ImagePicker
              url={item.afterImage}
              file={afterFile}
              onPick={setAfterFile}
              onClear={() => setAfterFile(null)}
              aspect="aspect-[4/3]"
              label="Tap to add the AFTER photo"
              removable={Boolean(afterFile)}
            />
            <p className="mt-2 text-sm text-ink/70">
              Tip: take both photos from the same angle so the slider lines up.
            </p>
          </div>
          <Field label="Title">
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Double-barrel shotgun, full restoration"
            />
          </Field>
          {restorationCategories.length > 0 && (
            <Field label="Category">
              <select
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {restorationCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="About this project (optional)">
            <textarea
              className="input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field
            label="Work done (optional)"
            hint="Write one thing per line, e.g. Rust removal."
          >
            <textarea
              className="input"
              rows={4}
              value={work}
              onChange={(e) => setWork(e.target.value)}
            />
          </Field>
          {!isNew && (
            <div>
              <p className="mb-2 text-base font-bold">Order on the website</p>
              <div className="flex gap-3">
                <button
                  onClick={() => move(-1)}
                  disabled={busy || index <= 0}
                  className="btn-ghost flex-1"
                >
                  <ChevronLeft className="h-5 w-5" /> Earlier
                </button>
                <button
                  onClick={() => move(1)}
                  disabled={busy || index >= items.length - 1}
                  className="btn-ghost flex-1"
                >
                  Later <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </Sheet>
      {confirmNode}
    </>
  );
}

export default function Restorations({ notify }) {
  const { siteId, restorationCategories } = useSite();
  const { items, loading, error } = useCollection("restorations");
  const [editing, setEditing] = useState(null);
  const stale = items.filter(
    (r) => !restorationCategories.includes(r.category),
  );
  const fixAll = async () => {
    try {
      const batch = writeBatch(db);
      stale.forEach((r) =>
        batch.update(doc(db, "sites", siteId, "restorations", r.id), {
          category: restorationCategories[0],
        }),
      );
      await batch.commit();
      notify("Categories updated");
    } catch (e) {
      notify(friendlyError(e), "error");
    }
  };

  return (
    <div className="px-4 pb-40 pt-4">
      {items.length > 0 && (
        <p className="text-base text-ink/70">
          Tap a project to change its photos or remove it.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-2xl bg-[#b4141a] p-4 text-base font-semibold text-white">
          {friendlyError(error)}
        </p>
      )}
      {stale.length > 0 && restorationCategories.length > 0 && (
        <div className="mt-3 rounded-2xl bg-mist p-4">
          <p className="text-base text-ink/80">
            {stale.length} project(s) have a category that no longer exists.
          </p>
          <button onClick={fixAll} className="btn-primary mt-3 w-full">
            Move them to “{restorationCategories[0]}”
          </button>
        </div>
      )}
      {loading && (
        <div className="mt-16 flex justify-center text-brand-dark">
          <Spinner className="h-8 w-8" />
        </div>
      )}

      {!loading && items.length === 0 && !error && (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-ink/25 bg-white p-8 text-center">
          <h3 className="text-2xl">No projects yet</h3>
          <p className="mx-auto mt-2 max-w-xs text-base text-ink/70">
            Tap <b>Add before &amp; after</b> below. Add a photo from before the
            work and one from after.
          </p>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {items.map((r) => (
          <button
            key={r.id}
            onClick={() => setEditing(r)}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3 text-left"
          >
            <div className="grid w-28 shrink-0 grid-cols-2 gap-1">
              <img
                src={r.beforeImage}
                alt="Before"
                loading="lazy"
                className="aspect-square w-full rounded-lg bg-mist object-cover"
              />
              <img
                src={r.afterImage}
                alt="After"
                loading="lazy"
                className="aspect-square w-full rounded-lg bg-mist object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold">{r.title}</p>
              <p className="truncate text-base text-ink/70">
                {restorationCategories.includes(r.category)
                  ? r.category
                  : "No category"}
              </p>
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={() => setEditing({})}
        className="fixed bottom-28 left-1/2 z-30 flex h-16 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-brand-dark px-8 text-lg font-bold text-white shadow-xl transition active:scale-95"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <Plus className="h-6 w-6" /> Add before &amp; after
      </button>

      {editing && (
        <ProjectForm
          key={editing.id || "new"}
          item={editing}
          items={items}
          onClose={() => setEditing(null)}
          notify={notify}
        />
      )}
    </div>
  );
}
