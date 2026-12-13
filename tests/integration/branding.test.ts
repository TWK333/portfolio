import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { MongoMemoryServer } from "mongodb-memory-server";

import { optimizeImage } from "@/lib/media/optimize";
import {
  getMediaBucket,
  uploadMediaAsset,
  listMediaAssets,
} from "@/lib/media/repository";
import { missingBrandImages, mediaReferences } from "@/lib/media/references";
import { defaultSiteSettings } from "@/lib/settings/defaults";
import { getSiteSettings, saveSiteSettings } from "@/lib/settings/repository";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

test("uploads produce bounded WebP images with transparency and reject corrupt bytes", async () => {
  const input = await sharp({
    create: {
      width: 3200,
      height: 400,
      channels: 4,
      background: { r: 255, g: 0, b: 0, alpha: 0.5 },
    },
  })
    .png()
    .toBuffer();
  const image = await optimizeImage(input, "brand.png");
  assert.equal(image.filename, "brand.webp");
  const info = await sharp(image.buffer).metadata();
  assert.equal(info.format, "webp");
  assert.equal(info.width, 2560);
  assert.equal(info.height, 320);
  assert.ok(info.hasAlpha);
  await assert.rejects(optimizeImage(Buffer.from("invalid"), "bad.png"));
});

test("media usage spans content and branding, missing assets fall back independently", async () => {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = "media_test";
  try {
    const input = await sharp({
      create: { width: 24, height: 24, channels: 3, background: "blue" },
    })
      .png()
      .toBuffer();
    const image = await optimizeImage(input, "brand.png");
    const asset = await uploadMediaAsset({
      ...image,
      kind: "image",
      size: image.buffer.length,
    });
    const db = await getDatabase();
    await db
      .collection("content")
      .insertOne({
        key: "projects",
        data: [{ images: ["https://example.org" + asset.url + "?v=1"] }],
      });
    const settings = {
      ...defaultSiteSettings,
      logoUrl: asset.url,
      skyBackgroundUrl: asset.url,
      faviconUrl: "/api/media/" + new ObjectId(),
    };
    assert.deepEqual(await missingBrandImages(settings), ["faviconUrl"]);
    await saveSiteSettings(settings);
    const saved = await getSiteSettings();
    assert.equal(saved.logoUrl, asset.url);
    assert.equal(saved.faviconUrl, "");
    assert.deepEqual((await listMediaAssets())[0].usedBy?.sort(), [
      "Content / projects",
      "Settings / logoUrl",
      "Settings / skyBackgroundUrl",
    ]);
    await saveSiteSettings(defaultSiteSettings);
    assert.ok((await mediaReferences()).has(asset.id));
    await db.collection("content").deleteOne({ key: "projects" });
    assert.ok(!(await mediaReferences()).has(asset.id));
    await (await getMediaBucket()).delete(new ObjectId(asset.id));
    await saveSiteSettings(settings);
    assert.equal((await getSiteSettings()).logoUrl, "");
  } finally {
    await (await global.portfolioMongoClient)?.close();
    await mongo.stop();
  }
});
