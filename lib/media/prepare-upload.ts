// Leave room for multipart headers on hosts with a 4.5 MB request cap.
// Smaller images go straight to the server to avoid an extra lossy encode.
export async function prepareUpload(file: File) {
  if (!file.type.startsWith("image/") || file.size <= 4_000_000) return file;
  if (file.size > 8 * 1024 * 1024)
    throw new Error("Choose an image under 8 MiB.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Cannot resize this image.");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.94, 0.82, 0.7]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (blob && blob.size <= 4_000_000 && blob.type === "image/webp")
        return new File([blob], file.name, { type: blob.type });
    }
    throw new Error("Please resize this image to under 4 MB before uploading.");
  } finally {
    bitmap.close();
  }
}
