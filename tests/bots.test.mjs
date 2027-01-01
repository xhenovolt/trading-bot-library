import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { files } from "../scripts/build-bots.mjs";

for (const [name, make] of Object.entries(files)) {
  test(`${name} is up to date and well formed`, () => {
    const xml = make();
    assert.equal(readFileSync(new URL(`../bots/${name}`, import.meta.url), "utf8"), xml, "run npm run build:bots");
    const ids = [...xml.matchAll(/<block [^>]*id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const tag of ["block", "value", "statement", "next", "field"]) {
      assert.equal(xml.split(`<${tag} `).length + xml.split(`<${tag}>`).length, xml.split(`</${tag}>`).length + 1, tag);
    }
    for (const type of ["trade_definition", "before_purchase", "after_purchase"]) {
      assert.equal(xml.split(`type="${type}"`).length, 2, type);
    }
  });
}
