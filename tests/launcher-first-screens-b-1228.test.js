"use strict";
// The second half of the playwright checks in launcher-first-screens-1228.test.js, so that neither half nears the runner's ten-minute limit.
process.env.FIRST_SCREENS_PART = "b"; require("./launcher-first-screens-1228.test.js");
