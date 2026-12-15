import ModalFrame from "./ModalFrame";
import { useEffect, useRef, useState } from "react";
import { RotateCcw, RotateCw, Loader2 } from "lucide-react";

const MIN = 0.1;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

function rotateCanvas(source, deg) {
  const swap = deg % 180 !== 0;
  const c = document.createElement("canvas");
  c.width = swap ? source.height : source.width;
  c.height = swap ? source.width : source.height;
  const ctx = c.getContext("2d");
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return c;
}

/**
 * Crop and rotate a photo.
 * src: a File, or a photo web address. onDone(newFile), onCancel()
 */
export default function PhotoEditor({ src, onDone, onCancel }) {
  const baseRef = useRef(null);
  const rotRef = useRef(null);
  const wrapRef = useRef(null);
  const drag = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [rot, setRot] = useState(0);
  const [viewUrl, setViewUrl] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 1, h: 1 });
  const [busy, setBusy] = useState(false);

  // Load the photo once
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const blob =
          src instanceof Blob ? src : await (await fetch(src)).blob();
        const bmp = await createImageBitmap(blob);
        const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
        const c = document.createElement("canvas");
        c.width = Math.round(bmp.width * scale);
        c.height = Math.round(bmp.height * scale);
        c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
        if (dead) return;
        baseRef.current = c;
        setReady(true);
      } catch {
        if (!dead) setFailed(true);
      }
    })();
    return () => {
      dead = true;
    };
  }, [src]);

  // Draw the rotated picture whenever the rotation changes
  useEffect(() => {
    if (!ready) return;
    const c = rotateCanvas(baseRef.current, rot);
    rotRef.current = c;
    let url = null;
    let dead = false;
    setViewUrl(null);
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
    c.toBlob(
      (b) => {
        if (dead || !b) return;
        url = URL.createObjectURL(b);
        setViewUrl(url);
      },
      "image/jpeg",
      0.9,
    );
    return () => {
      dead = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ready, rot]);

  const down = (mode) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = wrapRef.current.getBoundingClientRect();
    drag.current = {
      mode,
      px: e.clientX,
      py: e.clientY,
      rect: { ...crop },
      w: r.width,
      h: r.height,
    };
  };
  const move = (e) => {
    const s = drag.current;
    if (!s) return;
    const dx = (e.clientX - s.px) / s.w;
    const dy = (e.clientY - s.py) / s.h;
    let { x, y, w, h } = s.rect;
    if (s.mode === "move") {
      x = clamp(x + dx, 0, 1 - w);
      y = clamp(y + dy, 0, 1 - h);
    } else {
      let x1 = x;
      let y1 = y;
      let x2 = x + w;
      let y2 = y + h;
      if (s.mode.includes("w")) x1 = clamp(x + dx, 0, x2 - MIN);
      if (s.mode.includes("e")) x2 = clamp(x + w + dx, x1 + MIN, 1);
      if (s.mode.includes("n")) y1 = clamp(y + dy, 0, y2 - MIN);
      if (s.mode.includes("s")) y2 = clamp(y + h + dy, y1 + MIN, 1);
      x = x1;
      y = y1;
      w = x2 - x1;
      h = y2 - y1;
    }
    setCrop({ x, y, w, h });
  };
  const up = () => {
    drag.current = null;
  };
  const handlers = (mode) => ({
    onPointerDown: down(mode),
    onPointerMove: move,
    onPointerUp: up,
    onPointerCancel: up,
  });

  const apply = () => {
    const c = rotRef.current;
    if (!c) return;
    setBusy(true);
    const sx = Math.round(crop.x * c.width);
    const sy = Math.round(crop.y * c.height);
    const sw = Math.max(1, Math.round(crop.w * c.width));
    const sh = Math.max(1, Math.round(crop.h * c.height));
    const out = document.createElement("canvas");
    out.width = sw;
    out.height = sh;
    out.getContext("2d").drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
    const isPng =
      src instanceof Blob
        ? src.type === "image/png"
        : /\.png(\?|$)/i.test(String(src));
    const type = isPng ? "image/png" : "image/jpeg";
    out.toBlob(
      (b) => {
        if (!b) return setBusy(false);
        onDone(
          new File([b], `photo-${Date.now()}.${isPng ? "png" : "jpg"}`, {
            type,
          }),
        );
      },
      type,
      0.92,
    );
  };

  const corner = "absolute flex h-10 w-10 items-center justify-center";
  const dot = "block h-4 w-4 rounded-sm border-2 border-ink bg-white";

  return (
    <ModalFrame
      className="fixed inset-0 z-[90] flex flex-col overflow-hidden bg-ink text-white"
      aria-label="Crop and rotate photo"
    >
      <div className="safe-top relative z-10 bg-ink">
        <div className="flex items-center justify-between px-3 py-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-lg px-3 text-sm font-semibold"
          >
            Cancel
          </button>
          <p className="text-sm font-semibold">Crop and rotate</p>
          <button
            type="button"
            onClick={apply}
            disabled={!ready || busy}
            className="h-10 rounded-lg bg-mist px-2 sm:px-4 text-sm font-semibold text-ink disabled:opacity-50"
          >
            {busy ? "Wait…" : "Done"}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center p-6">
        {failed ? (
          <p className="max-w-xs text-center text-sm">
            This photo could not be opened for editing. Remove it and add it
            again.
          </p>
        ) : !viewUrl ? (
          <Loader2 className="h-8 w-8 animate-spin" />
        ) : (
          <div
            ref={wrapRef}
            className="relative inline-block max-h-full max-w-full select-none"
            style={{ touchAction: "none" }}
          >
            <img
              src={viewUrl}
              alt=""
              draggable={false}
              className="block max-h-[60dvh] max-w-full"
            />
            <div
              {...handlers("move")}
              className="absolute cursor-move border-2 border-white"
              style={{
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.w * 100}%`,
                height: `${crop.h * 100}%`,
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.6)",
                touchAction: "none",
              }}
            >
              <span
                {...handlers("nw")}
                className={`${corner} -left-5 -top-5`}
                style={{ touchAction: "none" }}
              >
                <span className={dot} />
              </span>
              <span
                {...handlers("ne")}
                className={`${corner} -right-5 -top-5`}
                style={{ touchAction: "none" }}
              >
                <span className={dot} />
              </span>
              <span
                {...handlers("sw")}
                className={`${corner} -bottom-5 -left-5`}
                style={{ touchAction: "none" }}
              >
                <span className={dot} />
              </span>
              <span
                {...handlers("se")}
                className={`${corner} -bottom-5 -right-5`}
                style={{ touchAction: "none" }}
              >
                <span className={dot} />
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="safe-bottom relative z-10 bg-ink">
        <p className="px-4 pt-2 text-center text-xs text-white/70">
          Drag the corners to crop. Drag inside the box to move it.
        </p>
        <div className="flex justify-center gap-2 px-4 pb-3 pt-2">
          <button
            type="button"
            disabled={!ready}
            onClick={() => setRot((r) => (r + 270) % 360)}
            className="flex h-12 items-center gap-2 rounded-xl border border-white/40 bg-white/10 hover:bg-white/20 px-2 sm:px-4 text-sm font-semibold"
          >
            <RotateCcw className="h-4 w-4" /> Left
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => setRot((r) => (r + 90) % 360)}
            className="flex h-12 items-center gap-2 rounded-xl border border-white/40 bg-white/10 hover:bg-white/20 px-2 sm:px-4 text-sm font-semibold"
          >
            <RotateCw className="h-4 w-4" /> Right
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => setCrop({ x: 0, y: 0, w: 1, h: 1 })}
            className="flex h-12 items-center rounded-xl border border-white/40 bg-white/10 hover:bg-white/20 px-2 sm:px-4 text-sm font-semibold"
          >
            Reset crop
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
