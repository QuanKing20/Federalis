"use strict";

const {runtime, ROOT} = require("../desktop-runtime");

function desktop(config = {}) {
  const run = runtime(ROOT);
  const options = {st:"OH", pt:"D", ix:-40, nm:"Test Player", sd:42, se:"comp",
    start:"office", pri:["edu","hlt"], ...config};
  run("render=()=>{}; startFresh(); newGame(__qaData); MN.on=0; G.intro=0",options);
  return {run};
}

module.exports = {desktop};
