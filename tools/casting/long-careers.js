"use strict";
// The fixed set of 48 long careers (docs/research/portrait-casting.md): how many run out of portraits for a leader or chair.
// node tools/casting/long-careers.js [part/parts]   for example 1/4, so that four copies can run side by side. About 20 seconds a career.
const { career } = require("./scan.js");
const SET = "GA1D GA2R TX3D OH4R FL5D PA6R CA7D TX8R MI9D NC10R VA11D AZ12R WI21D TX22D NY23R GA24D CO25D OH26D CA27R FL28R MN29D TN30R WA31D TX32R GA41R TX42D OH43D FL44R PA45D CA46R MI47R NC48D VA49R AZ50D WI51R NY52D CO53R MN54R TN55D WA56R IL57D NJ58R IL59R NJ60D MO61R IN62D MA63D SC64R".split(" ");
const [part, parts] = (process.argv[2] || "1/1").split("/").map(Number), T = { careers: 0, short68: 0, short60: 0, gaps68: 0, metWithout: 0 };
SET.forEach((c, i) => {
  if (i % parts !== part - 1) return;
  const m = /^([A-Z]{2})(\d+)([DR])$/.exec(c), o = career({ st: m[1], seed: +m[2], pt: m[3], mode: "cong", quarters: 72 }), g = o.frontMissing.filter(x => x[0] <= 68);
  T.careers++; T.short68 += g.length > 0; T.short60 += g.some(x => x[0] <= 60); T.gaps68 += g.length; T.metWithout += o.missing.length; if (g.length) console.log(c, "first in quarter", g[0][0], "missing", g.length);
});
console.log(JSON.stringify(T));
