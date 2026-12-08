// Starts downloading and decoding photos early (when a visitor hovers or touches a piece),
// so the viewer opens with the picture already ready.
const seen = new Set();

export function preloadImages(list = []) {
  list.forEach((src) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    img.decode?.().catch(() => {});
  });
}
