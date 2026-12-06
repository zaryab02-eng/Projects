import { useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { Wrench, ArrowUpDown } from "lucide-react";
import { db } from "../firebase";
import { uploadImage } from "../lib/upload";
import useCollection from "../lib/useCollection";
import { useSite } from "../lib/site";
import ReorderSheet from "./Reorder";
import {
  Sheet,
  Field,
  ImagePicker,
  Spinner,
  Loading,
  Notice,
  Empty,
  Fab,
  cap,
  friendlyError,
  useConfirm,
} from "./ui";

function ProjectForm({ item, onClose, notify }) {
  const { siteId, restorationCategories, labels } = useSite();
  const L = labels.restorations;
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
      notify(isNew ? `${cap(L.one)} added` : "Saved");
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
      await deleteDoc(doc(db, "sites", siteId, "restorations", item.id));
      notify(`${cap(L.one)} removed`);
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
              <button onClick={remove} disabled={busy} className="btn-danger">
                Delete
              </button>
            )}
            <button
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
          <div className="space-y-4">
            <Field label="Before photo">
              <ImagePicker
                url={item.beforeImage}
                file={beforeFile}
                onPick={setBeforeFile}
                onClear={() => setBeforeFile(null)}
                aspect="aspect-[4/3]"
                label="Tap to add the BEFORE photo"
                removable={Boolean(beforeFile)}
              />
            </Field>
            <Field
              label="After photo"
              hint="Tip: take both photos from the same angle."
            >
              <ImagePicker
                url={item.afterImage}
                file={afterFile}
                onPick={setAfterFile}
                onClear={() => setAfterFile(null)}
                aspect="aspect-[4/3]"
                label="Tap to add the AFTER photo"
                removable={Boolean(afterFile)}
              />
            </Field>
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
          <Field label="About (optional)">
            <textarea
              className="input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field
            label="Work done (optional)"
            hint="One thing per line, e.g. Rust removal."
          >
            <textarea
              className="input"
              rows={4}
              value={work}
              onChange={(e) => setWork(e.target.value)}
            />
          </Field>
        </div>
      </Sheet>
      {confirmNode}
    </>
  );
}

export default function Restorations({ notify }) {
  const { siteId, restorationCategories, labels } = useSite();
  const L = labels.restorations;
  const { items, loading, error } = useCollection("restorations");
  const [editing, setEditing] = useState(null);
  const [reordering, setReordering] = useState(false);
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
    <div className="px-4 pb-32 pt-4">
      {error && <Notice kind="error">{friendlyError(error)}</Notice>}
      {loading && <Loading />}

      {stale.length > 0 && restorationCategories.length > 0 && (
        <div className="mb-3 rounded-xl bg-mist p-3">
          <p className="text-sm text-ink/80">
            {stale.length} {stale.length === 1 ? L.one : L.many} with a category
            that no longer exists.
          </p>
          <button onClick={fixAll} className="btn-primary btn-sm mt-2 w-full">
            Move to “{restorationCategories[0]}”
          </button>
        </div>
      )}

      {!loading && items.length === 0 && !error && (
        <Empty icon={Wrench} title={`No ${L.many} yet`}>
          Tap <b>Add {L.one}</b>. Add a photo from before the work and one from
          after.
        </Empty>
      )}

      {items.length > 0 && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs text-ink/65">
            {items.length} {items.length === 1 ? L.one : L.many} · tap one to
            edit
          </p>
          {items.length > 1 && (
            <button
              onClick={() => setReordering(true)}
              className="btn-ghost btn-sm shrink-0"
            >
              <ArrowUpDown className="h-4 w-4" /> Change order
            </button>
          )}
        </div>
      )}

      <div className="space-y-2">
        {items.map((r) => (
          <button
            key={r.id}
            onClick={() => setEditing(r)}
            className="card flex w-full items-center gap-3 p-2.5 text-left transition active:scale-[0.99]"
          >
            <div className="grid w-24 shrink-0 grid-cols-2 gap-1">
              <img
                src={r.beforeImage}
                alt="Before"
                loading="lazy"
                className="aspect-square w-full rounded-md bg-mist object-cover"
              />
              <img
                src={r.afterImage}
                alt="After"
                loading="lazy"
                className="aspect-square w-full rounded-md bg-mist object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{r.title}</p>
              <p className="truncate text-sm text-ink/65">
                {restorationCategories.includes(r.category)
                  ? r.category
                  : "No category"}
              </p>
            </div>
          </button>
        ))}
      </div>

      <Fab onClick={() => setEditing({})}>Add {L.one}</Fab>

      {reordering && (
        <ReorderSheet
          title={`Change order of ${L.many}`}
          collectionName="restorations"
          items={items}
          onClose={() => setReordering(false)}
          notify={notify}
          renderItem={(r) => (
            <>
              <div className="grid w-20 shrink-0 grid-cols-2 gap-1">
                <img
                  src={r.beforeImage}
                  alt=""
                  className="aspect-square w-full rounded-md bg-mist object-cover"
                />
                <img
                  src={r.afterImage}
                  alt=""
                  className="aspect-square w-full rounded-md bg-mist object-cover"
                />
              </div>
              <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                {r.title}
              </p>
            </>
          )}
        />
      )}

      {editing && (
        <ProjectForm
          key={editing.id || "new"}
          item={editing}
          onClose={() => setEditing(null)}
          notify={notify}
        />
      )}
    </div>
  );
}
