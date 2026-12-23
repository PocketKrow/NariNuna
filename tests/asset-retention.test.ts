// Exact hashes protect relocated masters and retired artwork. These tests intentionally reject deleting or silently recompressing preserved sources.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import inventory from "../src/assets/source/delivery/inventory.json";
import botanical from "../src/assets/source/botanical/inventory.json";
import generated from "@/data/responsive-artwork.json";

describe("source and retired artwork preservation", () => {
  it("retains every relocated byte outside public delivery with traceable provenance", () => {
    expect(new Set(inventory.assets.map(({ previousUrl }) => previousUrl)).size).toBe(inventory.assets.length);
    for (const asset of inventory.assets) {
      const bytes = readFileSync(asset.sourceFile);
      expect(bytes.length).toBe(asset.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
      expect(existsSync(`public${asset.previousUrl}`)).toBe(false);
    }
  });

  it("preserves the botanical masters and binds each new key once", () => {
    const keys = botanical.assets.flatMap(({ keys }) => keys);
    expect(keys).toHaveLength(12);
    expect(new Set(keys).size).toBe(keys.length);
    for (const asset of botanical.assets) {
      const bytes = readFileSync(asset.sourceFile);
      expect(bytes.length).toBe(asset.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
      for (const key of asset.keys) expect(generated.artworks).toHaveProperty([key]);
    }
  });

  it("records each responsive source independently of its logical runtime lookup key", () => {
    expect(generated._generated).toContain("npm run artwork:prepare");
    for (const [key, artwork] of Object.entries(generated.artworks)) {
      const source = botanical.assets.find(({ keys }) => keys.includes(key)) ?? inventory.assets.find(({ previousUrl }) => previousUrl === key);
      expect(source?.sourceFile).toBe(artwork.sourceFile);
      expect(source?.sha256).toBe(artwork.sourceSha256);
      expect(artwork.candidates.every(({ src }) => src.startsWith("/media/responsive/"))).toBe(true);
    }
  });
});
