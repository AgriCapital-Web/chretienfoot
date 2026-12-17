import { supabase } from "@/integrations/supabase/client";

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
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    if (!blob) throw new Error("Impossible de préparer cette image");
    return blob;
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function uploadReportageImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) throw new Error("Choisissez une image JPEG, PNG, WebP ou AVIF.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Cette image dépasse 8 Mo.");
  const { data, error: authError } = await supabase.auth.getUser();
  if (authError || !data.user) throw new Error("Votre session a expiré. Reconnectez-vous.");
  const blob = await compressImage(file);
  const path = `${data.user.id}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from("reportages").upload(path, blob, { contentType: "image/webp", upsert: false });
  if (error) throw new Error("L’image n’a pas pu être envoyée. Réessayez.");
  return { path, preview: URL.createObjectURL(blob) };
}
