"use strict";
// Pressing Advance with decisions open first shows what will happen; these browser tests mean to advance, so they press "Advance anyway" too.
async function advClick(p, o) {
  await p.click("#bar button.big", o);
  await p.waitForTimeout(80);
  const t = await p.locator("#bar button.big").first().textContent().catch(() => "");
  if (/Advance anyway/.test(t || "")) await p.click("#bar button.big", o);
}
module.exports = { advClick };
