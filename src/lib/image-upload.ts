import { saveReportageImage } from "./storage.functions";

async function compressImage(file: File) {
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Impossible de préparer cette image");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
    if (!blob) throw new Error("Impossible de préparer cette image");
    return blob;
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function uploadReportageImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    throw new Error("Choisissez une image JPEG, PNG, WebP ou AVIF.");
  }
  if (file.size > 8 * 1024 * 1024) throw new Error("Cette image dépasse 8 Mo.");
  const blob = await compressImage(file);
  if (blob.size > 350000) throw new Error("Choisissez une image moins détaillée : sa version optimisée dépasse 350 Ko.");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Image illisible"));
    reader.onerror = () => reject(new Error("Image illisible"));
    reader.readAsDataURL(blob);
  });
  const upload = await saveReportageImage({ data: { dataUrl } });
  return { path: upload.path, preview: URL.createObjectURL(blob) };
}
