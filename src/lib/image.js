/*
  Turn an image File (from the gallery) or a data URL (from the camera, Phase 3)
  into a resized JPEG Base64 string ready for the API.

  Phone photos can be 5-10 MB; shrinking to max 1024px keeps the upload fast
  and well under the API's size limit.
*/

const MAX_SIDE = 1024;
const QUALITY = 0.85;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file couldn't be read as an image."));
    img.src = src;
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("That file couldn't be read."));
    reader.readAsDataURL(file);
  });
}

// Returns { base64, dataUrl } — base64 for the API, dataUrl for showing a preview
export async function prepareImage(source) {
  const dataUrlIn = typeof source === "string" ? source : await fileToDataUrl(source);
  const img = await loadImage(dataUrlIn);

  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL("image/jpeg", QUALITY);
  const base64 = dataUrl.split(",")[1]; // strip "data:image/jpeg;base64,"
  return { base64, dataUrl };
}

export function isImageFile(file) {
  return file && file.type.startsWith("image/");
}