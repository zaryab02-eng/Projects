import { createPortal } from "react-dom";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  Camera,
  ArrowUpDown,
  ListChecks,
  Loader2,
  Check,
  Plus,
  Crop,
  ImagePlus,
} from "lucide-react";
import ModalFrame from "./ModalFrame";
import PhotoEditor from "./PhotoEditor";

/** "accessory" -> "Accessory" */
export const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);

/** Small phone buzz (Android only; iPhone ignores it). */
export function buzz(pattern = 12) {
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate)
      navigator.vibrate(pattern);
  } catch {
    // ignore
  }
}

export function Brand() {
  return (
    <div className="brand">
      <img src="/icon-192.png" alt="" />
      StorePilot
    </div>
  );
}

export function ListHeader({
  labels,
  count,
  selecting,
  onSelect,
  onOrder,
  children,
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="flex items-center gap-3 text-2xl">
          {labels.tab}
          {count != null && (
            <span className="rounded-full bg-mist px-3 py-1 text-sm text-brand-dark">
              {count}
            </span>
          )}
        </h1>
        {count > 0 && (
          <p className="mt-1 text-sm text-ink/75">
            {selecting
              ? `Tap the ${labels.many} you want to choose.`
              : `Tap a${/^[aeiou]/i.test(labels.one) ? "n" : ""} ${labels.one} to edit it.`}
          </p>
        )}
      </div>
      {!selecting && (children || count > 1) && (
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {children}
          {count > 1 && (
            <>
              <button onClick={onSelect} className="btn-ghost btn-sm flex-auto">
                <ListChecks size={17} /> Select
              </button>
              <button onClick={onOrder} className="btn-ghost btn-sm flex-auto">
                <ArrowUpDown size={17} /> Change order
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Full-height bottom sheet used for editing. */
export function Sheet({ title, onClose, children, footer }) {
  const { siteName } = useContext(ShellContext);
  return (
    <ModalFrame
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      aria-label={title}
    >
      <div className="anim-fade absolute inset-0 bg-ink/50" onClick={onClose} />
      <div className="sheet anim-sheet relative flex max-h-[96dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-paper shadow-2xl sm:rounded-2xl">
        <div className="flex items-center gap-2 border-b border-ink/10 bg-white px-2 py-2">
          <button
            onClick={onClose}
            className="flex h-10 items-center gap-0.5 rounded-lg pl-1 pr-3 text-sm font-semibold text-brand-dark hover:bg-mist"
          >
            <ChevronLeft className="h-5 w-5" /> Back
          </button>
          <div className="min-w-0 flex-1 pr-2 text-right">
            <h2 className="text-base leading-tight">{title}</h2>
            <p className="truncate text-xs text-ink/75">{siteName}</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
          {children}
        </div>
        {footer && (
          <div className="sheet-footer border-t border-ink/10 bg-white px-4 pt-3">
            {footer}
          </div>
        )}
      </div>
    </ModalFrame>
  );
}

export function Field({ label, hint, children }) {
  const Tag = typeof children.type === "string" ? "label" : "div";
  return (
    <Tag className="block min-w-0">
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      {children}
      {hint && (
        <span className="mt-1 block text-[13px] text-ink/75">{hint}</span>
      )}
    </Tag>
  );
}

/** On / off switch. */
export function Switch({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        buzz(10);
        onChange(!checked);
      }}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-ink/15 bg-white px-4 py-3 text-left"
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold">{label}</span>
        {hint && (
          <span className="mt-0.5 block text-[13px] text-ink/75">{hint}</span>
        )}
      </span>
      <span
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-brand-dark" : "bg-ink/25"}`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`}
        />
      </span>
    </button>
  );
}

/** Pick a photo from the phone or take one with the camera. The whole photo is shown (nothing is cropped). */
export function ImagePicker({
  url,
  file,
  onPick,
  onClear,
  aspect = "aspect-square",
  label = "Tap to add a photo",
  removable = true,
}) {
  const input = useRef(null);
  const cam = useRef(null);
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!file) return setPreview(null);
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const handle = (e) => {
    const f = e.target.files?.[0];
    if (f) onPick(f);
    e.target.value = "";
  };

  const shown = preview || url;
  return (
    <div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handle}
      />
      <input
        ref={cam}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handle}
      />
      {shown ? (
        <div>
          <div
            className={`overflow-hidden rounded-xl border border-ink/10 bg-mist ${aspect}`}
          >
            <img src={shown} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,145px),1fr))] gap-2">
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="btn-ghost btn-sm"
            >
              <ImagePlus className="h-4 w-4" /> Change photo
            </button>
            <button
              type="button"
              onClick={() => cam.current?.click()}
              className="btn-ghost btn-sm"
            >
              <Camera className="h-4 w-4" /> Take photo
            </button>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="btn-ghost btn-sm"
            >
              <Crop className="h-4 w-4" /> Crop / rotate
            </button>
            {removable && (
              <button
                type="button"
                onClick={onClear}
                className="btn-danger btn-sm"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brand-dark/60 bg-mist text-brand-dark transition hover:border-brand-dark hover:text-brand-dark ${aspect === "aspect-square" ? "py-10" : aspect}`}
          >
            <ImagePlus className="h-8 w-8" strokeWidth={1.6} />
            <span className="text-sm font-semibold">{label}</span>
          </button>
          <button
            type="button"
            onClick={() => cam.current?.click()}
            className="btn-ghost btn-sm mt-2 w-full"
          >
            <Camera className="h-4 w-4" /> Take photo
          </button>
        </div>
      )}
      {editing && shown && (
        <PhotoEditor
          src={file || url}
          onCancel={() => setEditing(false)}
          onDone={(f) => {
            setEditing(false);
            onPick(f);
          }}
        />
      )}
    </div>
  );
}

function PhotoTile({ photo, first, onMakeFirst, onRemove, onEdit }) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!photo.file) return setPreview(null);
    const u = URL.createObjectURL(photo.file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [photo.file]);
  const shown = preview || photo.url;
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl border border-ink/10 bg-mist">
        {shown && (
          <img src={shown} alt="" className="h-full w-full object-contain" />
        )}
        {first && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-brand-dark px-1.5 py-0.5 text-xs font-semibold text-white">
            Main
          </span>
        )}
      </div>
      <div className="mt-1 grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={onEdit}
          className="min-h-[40px] rounded-lg border border-ink/20 bg-white text-xs font-semibold"
        >
          Crop
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="min-h-[40px] rounded-lg text-xs font-semibold text-[#b4141a]"
        >
          Remove
        </button>
        {!first && (
          <button
            type="button"
            onClick={onMakeFirst}
            className="col-span-2 min-h-[40px] rounded-lg border border-ink/20 bg-white text-xs font-semibold"
          >
            Make main
          </button>
        )}
      </div>
    </div>
  );
}

/** Several photos. photos = [{ key, url } or { key, file }]. The first one is the main photo. */
export function MultiImagePicker({ photos, onChange, max = 5 }) {
  const input = useRef(null);
  const cam = useRef(null);
  const [editIndex, setEditIndex] = useState(null);
  const add = (files) => {
    const room = Math.max(max - photos.length, 0);
    const next = Array.from(files)
      .slice(0, room)
      .map((file, i) => ({ key: `new-${Date.now()}-${i}`, file, url: "" }));
    onChange([...photos, ...next]);
  };
  const makeFirst = (i) =>
    onChange([photos[i], ...photos.filter((_, j) => j !== i)]);
  const remove = (i) => onChange(photos.filter((_, j) => j !== i));
  const editing = editIndex !== null ? photos[editIndex] : null;
  return (
    <div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          add(e.target.files);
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
          add(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => (
          <PhotoTile
            key={p.key}
            photo={p}
            first={i === 0}
            onMakeFirst={() => makeFirst(i)}
            onRemove={() => remove(i)}
            onEdit={() => setEditIndex(i)}
          />
        ))}
        {photos.length < max && (
          <>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-brand-dark/60 bg-mist text-brand-dark transition hover:border-brand-dark hover:text-brand-dark"
            >
              <ImagePlus className="h-6 w-6" strokeWidth={1.6} />
              <span className="text-xs font-semibold">
                {photos.length ? "Add more" : "Add photo"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => cam.current?.click()}
              className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-brand-dark/60 bg-mist text-brand-dark transition hover:border-brand-dark hover:text-brand-dark"
            >
              <Camera className="h-6 w-6" strokeWidth={1.6} />
              <span className="text-xs font-semibold">Take photo</span>
            </button>
          </>
        )}
      </div>
      <p className="mt-3 text-[13px] text-ink/75">
        <b>
          {photos.length} of {max} photos
        </b>{" "}
        · The main photo shows first.
      </p>
      {editing && (
        <PhotoEditor
          src={editing.file || editing.url}
          onCancel={() => setEditIndex(null)}
          onDone={(f) => {
            onChange(
              photos.map((p, j) =>
                j === editIndex ? { key: p.key, file: f, url: "" } : p,
              ),
            );
            setEditIndex(null);
          }}
        />
      )}
    </div>
  );
}

export function Spinner({ className = "h-5 w-5" }) {
  return <Loader2 className={`${className} animate-spin`} />;
}

export function Loading() {
  return (
    <div className="mt-16 flex justify-center text-brand-dark">
      <Spinner className="h-7 w-7" />
    </div>
  );
}

/** Grey placeholder shapes while a list loads. kind: "list" | "grid" */
export function Skeleton({ kind = "list" }) {
  if (kind === "grid") {
    return (
      <div className="photo-grid" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded-xl bg-ink/10"
          />
        ))}
      </div>
    );
  }
  return (
    <ul className="space-y-2" aria-busy="true" aria-label="Loading">
      {Array.from({ length: 5 }).map((_, i) => (
        <li key={i} className="card flex items-center gap-3 p-2.5">
          <div className="h-16 w-16 shrink-0 animate-pulse rounded-lg bg-ink/10" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-ink/10" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-ink/10" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Progress bar for photo uploads. percent: 0 to 100 */
export function UploadBar({ percent }) {
  return (
    <div
      role="progressbar"
      aria-label="Uploading photos"
      aria-valuenow={percent}
    >
      <div className="mb-2 flex justify-between text-sm font-semibold text-ink/70">
        <span>Uploading photos…</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-brand-dark transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/** Small message box. kind: "info" | "error" */
export function Notice({ kind = "info", children }) {
  return (
    <div
      className={`rounded-xl px-4 py-3 text-sm ${
        kind === "error"
          ? "bg-[#b4141a] font-semibold text-white"
          : "bg-mist text-ink/80"
      }`}
    >
      {children}
    </div>
  );
}

/** Shown when a list has nothing yet. */
export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="card mt-6 px-6 py-14 text-center">
      {Icon && (
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mist text-brand-dark">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h3 className="text-lg">{title}</h3>
      <p className="mx-auto mt-1 max-w-xs text-sm text-ink/65">{children}</p>
    </div>
  );
}

// Keep actions above navigation without covering the scrolling list.
export const ShellContext = createContext({});
export function ActionDock({ children }) {
  const { target } = useContext(ShellContext);
  return target && createPortal(children, target);
}

/** The main "Add" button, floating above the bottom bar. */
export function Fab({ onClick, icon: Icon = Plus, disabled, children }) {
  return (
    <ActionDock>
      <button
        onClick={onClick}
        disabled={disabled}
        className="mx-auto flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-brand-dark px-5 text-[15px] font-semibold text-white shadow-[0_5px_18px_#064a5050] ring-4 ring-white transition active:scale-95 disabled:opacity-90"
      >
        <Icon className="h-5 w-5" strokeWidth={2.4} />
        {children}
      </button>
    </ActionDock>
  );
}

/**
 * Message at the top of the screen (always visible, even over a form).
 * notify(text, kind = "ok", action)  where action = { label: "Undo", onClick }
 */
export function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const notify = useCallback((text, kind = "ok", action = null) => {
    clearTimeout(timer.current);
    setToast({ text, kind, action });
    buzz(kind === "error" ? [40, 60, 40] : 12);
    timer.current = setTimeout(() => setToast(null), action ? 7000 : 3500);
  }, []);
  const node = toast ? (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] flex justify-center px-4"
      style={{ paddingTop: "calc(env(safe-area-inset-top) + 10px)" }}
    >
      <div
        role="status"
        className={`anim-toast flex max-w-md items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
          toast.action ? "pointer-events-auto" : ""
        } ${toast.kind === "error" ? "bg-[#b4141a]" : "bg-ink"}`}
      >
        {toast.kind !== "error" && <Check className="h-5 w-5 shrink-0" />}
        <span>{toast.text}</span>
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              clearTimeout(timer.current);
              setToast(null);
              toast.action.onClick();
            }}
            className="ml-1 min-h-10 shrink-0 rounded-lg bg-white text-brand-dark px-3 py-1.5 text-sm font-bold"
          >
            {toast.action.label}
          </button>
        )}
      </div>
    </div>
  ) : null;
  return [node, notify];
}

/** "Are you sure?" box. Use:  const [confirmNode, ask] = useConfirm();  if (await ask("...")) { ... } */
export function useConfirm() {
  const [state, setState] = useState(null);
  const ask = useCallback(
    (
      message,
      { yes = "Yes, delete", no = "No, keep it", danger = true } = {},
    ) =>
      new Promise((resolve) => setState({ message, yes, no, danger, resolve })),
    [],
  );
  const done = (v) => {
    state.resolve(v);
    setState(null);
  };
  const node = state ? (
    <ModalFrame
      className="anim-fade fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-5"
      role="alertdialog"
      aria-label={state.message}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
        <p className="text-base font-semibold leading-snug">{state.message}</p>
        <div className="mt-5 space-y-2">
          <button
            onClick={() => done(true)}
            className={
              state.danger
                ? "btn w-full bg-[#b4141a] text-white"
                : "btn-primary w-full"
            }
          >
            {state.yes}
          </button>
          <button onClick={() => done(false)} className="btn-ghost w-full">
            {state.no}
          </button>
        </div>
      </div>
    </ModalFrame>
  ) : null;
  return [node, ask];
}

export function friendlyError(e) {
  const code = e?.code || "";
  if (code.includes("permission-denied"))
    return "Not allowed. Your login may not be linked to this website.";
  if (code.includes("network") || e?.message === "Failed to fetch")
    return "No internet connection. Please try again.";
  return e?.message || "Something went wrong. Please try again.";
}
