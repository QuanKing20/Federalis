"use strict";
// Pressing Advance with decisions open first shows what will happen; these browser tests mean to advance, so they press "Advance anyway" too.
async function advClick(p, o) {
  await p.click("#bar button.big", o);
  await p.waitForTimeout(80);
  const t = await p.locator("#bar button.big").first().textContent().catch(() => "");
  if (/Advance anyway/.test(t || "")) await p.click("#bar button.big", o);
}
module.exports = { advClick };
// Same for the labelled button: press "Advance a quarter", then "Advance anyway" when the bar asks first.
async function advQ(p, label = "text=Advance a quarter") {
  await p.click(label);
  await p.waitForTimeout(80);
  const b = p.getByRole("button", { name: "Advance anyway" });
  if (await b.isVisible().catch(() => false)) await b.click();
}
module.exports.advQ = advQ;
