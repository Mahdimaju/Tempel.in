import assert from "node:assert/strict";
import test from "node:test";
import {
  buildContributorElements,
  checkCreateKeepsakeQuota,
  clampElementBounds,
  slugifyTitle,
  validatePinFormat,
} from "./keepsake-utils.ts";

test("slugifyTitle normalizes spaces, accents, and punctuation", () => {
  assert.equal(slugifyTitle("Untuk Nadia, 25 Tahun!"), "untuk-nadia-25-tahun");
  assert.equal(slugifyTitle("  Senja di Sanur  "), "senja-di-sanur");
});

test("validatePinFormat accepts only 4 to 6 numeric digits", () => {
  assert.equal(validatePinFormat("2512"), true);
  assert.equal(validatePinFormat("123456"), true);
  assert.equal(validatePinFormat("123"), false);
  assert.equal(validatePinFormat("12a4"), false);
  assert.equal(validatePinFormat("1234567"), false);
});

test("clampElementBounds keeps canvas percentages inside stage limits", () => {
  const clamped = clampElementBounds({
    id: "el-1",
    type: "STICKER",
    x: 95,
    y: -30,
    width: 120,
    height: 1,
    rotation: 240,
    zIndex: 1,
    isApproved: true,
    content: { assetId: "wax-seal", label: "Segel" },
  });
  assert.equal(clamped.width, 96);
  assert.equal(clamped.height, 4);
  assert.equal(clamped.rotation, 180);
  assert.ok(clamped.y >= -4);
});

test("checkCreateKeepsakeQuota enforces the Free tier 3-project cap", () => {
  assert.ok(checkCreateKeepsakeQuota(3));
  assert.equal(checkCreateKeepsakeQuota(2), null);
});

test("buildContributorElements places photo, optional sticker, and voice note", () => {
  const items = buildContributorElements(1, {
    contributorName: "Rina",
    imageUrl: "/demo/morning-coffee.svg",
    backMessage: "Selamat menempuh hari baru.",
    stickerAssetId: "botanical-leaf",
    audioUrl: "data:audio/webm;base64,AA==",
    audioDurationSec: 45,
    isApproved: false,
  });
  assert.equal(items.length, 3);
  assert.equal(items[0].type, "PHOTO_FLIP");
  assert.equal(items[0].isApproved, false);
  assert.equal(items[2].type, "VOICE_NOTE");
  assert.equal((items[2].content as { durationSec: number }).durationSec, 30);
});
