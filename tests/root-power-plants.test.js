"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

test("Power plants has a labelled keyboard scroll region and four column headers", () => {
  const game = newGame("OH", "D", 21);
  const html = game.run("vEnergy()");
  const heading = html.match(/<h3 id="([^"]+)">[^]*?Power plants<\/h3>/);
  assert.ok(heading);
  const region = html.match(/<div class="power-plants"([^>]*)>(<table[^]*?<\/table>)<\/div>/);
  assert.ok(region);
  const [, attributes, table] = region;
  assert.match(attributes, /role="region"/);
  assert.match(attributes, /tabindex="0"/);
  for (const element of [attributes, table]) {
    assert.ok(element.includes('aria-labelledby="' + heading[1] + '"'));
  }
  assert.deepEqual(
    Array.from(table.matchAll(/<th scope="col">([^<]+)<\/th>/g), m => m[1]),
    ["Source", "Capacity", "Share of output", "Running"]
  );
  const rows = table.match(/<tbody>([^]*?)<\/tbody>/)[1].match(/<tr>.*?<\/tr>/g);
  assert.ok(rows.length > 0);
  for (const row of rows) assert.equal(row.match(/<td>/g).length, 4);
});
