// Photos are shrunk on the phone first (so uploads are quick and the website stays fast),
// then uploaded to Cloudinary using an unsigned upload preset.

export async function compressImage(file, maxSize = 1600) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
  // PNGs may have a transparent background (nice for product shots), keep those as PNG
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, type, 0.84),
  );
  return blob || file;
}

// Sends the photo and reports progress (0 to 1) while it goes up.
function postToCloudinary(url, body, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // ignore
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
        resolve(data.secure_url);
      } else {
        reject(new Error(data?.error?.message || "Photo upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Failed to fetch"));
    xhr.send(body);
  });
}

export async function uploadImage(
  file,
  { maxSize = 1600, folder = "natusz", onProgress } = {},
) {
  const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset)
    throw new Error("Cloudinary is not set up yet (see README).");

  const blob = await compressImage(file, maxSize);
  const body = new FormData();
  body.append("file", blob);
  body.append("upload_preset", preset);
  body.append("folder", folder);

  return postToCloudinary(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    body,
    onProgress,
  );
}

/** Uploads several photos one after another. onPercent gets 0 to 100 for the whole set. */
export async function uploadImages(
  files,
  { maxSize = 1600, folder = "natusz" } = {},
  onPercent,
) {
  const urls = [];
  if (onPercent) onPercent(0);
  for (let i = 0; i < files.length; i++) {
    const url = await uploadImage(files[i], {
      maxSize,
      folder,
      onProgress: (f) =>
        onPercent && onPercent(Math.round(((i + f) / files.length) * 100)),
    });
    urls.push(url);
  }
  if (onPercent) onPercent(100);
  return urls;
}
