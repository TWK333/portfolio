import "server-only";
import sharp from "sharp";

export async function optimizeImage(buffer: Buffer, filename: string) {
  const image = sharp(buffer, {
    limitInputPixels: 50_000_000,
    failOn: "error",
  });
  const metadata = await image.metadata();
  if ((metadata.pages ?? 1) > 1)
    throw new Error("Animated images are unsupported");
  // Keep smaller, metadata-free WebP inputs after validating the full decode.
  const webpReady =
    metadata.format === "webp" &&
    Math.max(metadata.width, metadata.height) <= 2560 &&
    !metadata.exif &&
    !metadata.xmp &&
    !metadata.icc &&
    !metadata.iptc;
  const output = await image
    .rotate()
    .resize({
      width: 2560,
      height: 2560,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 86, alphaQuality: 100 })
    .toBuffer();
  return {
    buffer: webpReady && buffer.length <= output.length ? buffer : output,
    filename:
      (filename.replace(/\.[^.]*$/, "").slice(0, 110) || "image") + ".webp",
    contentType: "image/webp",
  };
}
