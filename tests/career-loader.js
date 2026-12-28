"use strict";
const {runtime, ROOT} = require("./desktop-runtime");
function load() {
  const run = runtime(ROOT);
  run("render0=()=>{};render=()=>{}");
  return {run};
}
module.exports = {load};
