import assert from "node:assert/strict";
import test from "node:test";
import {
  formatCatalogCode,
  formatExifTokens,
  formatFileSize,
  getOrientation,
  slugifyTitle,
  validateCreateWing,
  validateImageFile,
  validateUpdateArtwork,
} from "../src/lib/validation.ts";

test("slugifyTitle normalizes Indonesian titles and strips punctuation", () => {
  assert.equal(slugifyTitle("Lanskap & Cahaya Pagi!"), "lanskap-cahaya-pagi");
  assert.equal(slugifyTitle("   "), "ruang-pameran");
});

test("formatCatalogCode pads wing and artwork indices", () => {
  assert.equal(formatCatalogCode(1, 3), "PC-01-03");
  assert.equal(formatCatalogCode(12, 45), "PC-12-45");
});

test("getOrientation classifies landscape, portrait, and square", () => {
  assert.equal(getOrientation(1600, 1000), "landscape");
  assert.equal(getOrientation(1000, 1500), "portrait");
  assert.equal(getOrientation(1200, 1200), "square");
});

test("validateImageFile enforces MIME allowlist and 15MB cap", () => {
  assert.equal(validateImageFile({ type: "image/jpeg", size: 500_000, name: "a.jpg" }), null);
  assert.match(
    validateImageFile({ type: "application/pdf", size: 1000, name: "doc.pdf" }) ?? "",
    /tidak didukung/
  );
  assert.match(
    validateImageFile({ type: "image/png", size: 20 * 1024 * 1024, name: "big.png" }) ?? "",
    /melebihi batas/
  );
});

test("validateCreateWing rejects invalid layout and short title", () => {
  assert.equal(
    validateCreateWing({ title: "A", layoutStyle: "editorial", visibility: "public" }).ok,
    false
  );
  assert.equal(
    validateCreateWing({ title: "Alam", layoutStyle: "bento", visibility: "public" }).ok,
    false
  );
  assert.equal(
    validateCreateWing({
      title: "Senja Kota",
      subtitle: "Catatan sore",
      layoutStyle: "corridor",
      visibility: "private",
    }).ok,
    true
  );
});

test("validateUpdateArtwork checks date format and non-empty title", () => {
  assert.equal(validateUpdateArtwork({ title: "" }).ok, false);
  assert.equal(validateUpdateArtwork({ capturedAt: "17-12-2026" }).ok, false);
  assert.equal(validateUpdateArtwork({ title: "Jembatan Lama", capturedAt: "2026-12-17" }).ok, true);
});

test("formatExifTokens and formatFileSize omit missing values cleanly", () => {
  assert.deepEqual(
    formatExifTokens({
      camera: "Fujifilm X-T5",
      lens: null,
      focalLength: "35mm",
      aperture: "f/2",
      shutter: "1/500s",
      iso: 160,
    }),
    ["35mm", "f/2", "1/500s", "ISO 160"]
  );
  assert.equal(formatFileSize(0), "");
  assert.equal(formatFileSize(2 * 1024 * 1024), "2.00 MB");
});
