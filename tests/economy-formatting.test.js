"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs"),
  path = require("node:path");
test("cached economy formatter preserves every legacy representation", () => {
  const ctx = vm.createContext({});
  vm.runInContext(
    fs.readFileSync(
      path.join(__dirname, "../desktop-preview/src/economy.js"),
      "utf8",
    ),
    ctx,
  );
  const result = vm.runInContext(
    `(()=>{
    const values=[0,-0,NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,.49,.5,-.49,-.5,-.51,1e30,-1e30,"1234.5","not a number",null,undefined];
    for(let i=-5000;i<=5000;i++)values.push(i*987.321);
    for(const value of values){
      const prior=Math.round(value).toLocaleString("en-US");
      if(pdl(value)!==prior)return {value:String(value),expected:prior,actual:pdl(value)};
    }
    return null;
  })()`,
    ctx,
  );
  assert.equal(result, null);
});
