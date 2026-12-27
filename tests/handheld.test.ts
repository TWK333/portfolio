import assert from "node:assert/strict";
import test from "node:test";
import {
  changeDisplay,
  hasTencentAlbum,
  type AlbumPhoto,
  type Display,
} from "@/components/sky/handheldAlbum";
import { defaultPortfolioContent } from "@/lib/cms/defaults";
import { buildSkyProfile } from "@/lib/sky/data";

const initial: Display = { phase: "city", attempts: 0 };
const press = (state: Display, direction: -1 | 1 = 1, roll = 0.99) =>
  changeDisplay(state, { type: "press", direction, roll });
const album = Array.from({ length: 3 }, () => ({}) as AlbumPhoto);

test("the Tencent album belongs to its experience, independent of timeline order", () => {
  const { stations } = buildSkyProfile(defaultPortfolioContent);
  const tencent = stations.find(
    (station) => station.organization === "Tencent",
  )!;
  assert.deepEqual(stations.reverse().filter(hasTencentAlbum), [tencent]);
  assert.equal(hasTencentAlbum(undefined), false);
  assert.equal(
    hasTencentAlbum({ ...tencent, organization: "New employer" }),
    false,
  );
  assert.equal(hasTencentAlbum({ ...tencent, kind: "education" }), false);
  assert.equal(
    hasTencentAlbum({ ...tencent, organization: "Tencent · Kuala Lumpur" }),
    true,
  );
});

test("either face button can trigger the mystery, guaranteed by press five", () => {
  for (const direction of [-1, 1] as const)
    assert.equal(press(initial, direction, 0.12).phase, "loading");
  let state: Display = initial;
  for (let i = 0; i < 4; i++) {
    state = press(state, i % 2 ? 1 : -1);
    assert.equal(state.phase, "city");
  }
  assert.equal(press(state).phase, "loading");
});

test("input cannot skip the reveal and photo navigation wraps in both directions", () => {
  const loading = press(initial, 1, 0);
  assert.equal(press(loading), loading);
  const glitch = changeDisplay(loading, { type: "loaded", album, roll: 0.01 });
  assert.equal(glitch.phase, "glitch");
  assert.equal(press(glitch, -1), glitch);
  const first = changeDisplay(glitch, { type: "revealed" });
  const last = press(first, -1);
  assert.deepEqual(last, { phase: "photos", album, index: 2 });
  assert.deepEqual(press(last), first);
  assert.deepEqual(press(press(press(first))), first);
  assert.equal(changeDisplay(last, { type: "revealed" }), last);
});

test("empty albums release the lock and retry on the next press", () => {
  const failed = changeDisplay(press(initial, 1, 0), {
    type: "loaded",
    album: [],
    roll: 0,
  });
  assert.equal(failed.phase, "city");
  const retry = press(failed);
  assert.equal(retry.phase, "loading");
  const glitch = changeDisplay(retry, {
    type: "loaded",
    album: album.slice(0, 1),
    roll: 0.93,
  });
  const photo = changeDisplay(glitch, { type: "revealed" });
  assert.deepEqual(press(photo, -1), photo);
});
