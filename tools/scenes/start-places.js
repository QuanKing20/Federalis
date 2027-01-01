"use strict";
// The places of the opening (start.css): one picture a player sees before anything else. Same rules as wide.js: flat planes, one light, no photo, no generated art.
const { R, C, EL, P, L, N, G } = require("./draw.js");
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
// stone turned to the light: t 0 away from it, 1 toward it
const tone = v => { const t = Math.max(0, Math.min(1, v)); return t < .5 ? mix("#45587a", "#b59a88", t * 2) : mix("#b59a88", "#ffe9c0", (t - .5) * 2); };
module.exports = ({ S, op, grad, glow, U }) => {
  let sd = 1; const rn = n => (sd = n || sd * 16807 % 2147483647, sd / 2147483647); // the same people every time
  const f = x => x.toFixed(1);
  // a round wall seen from the front, cut into flat faces; the sun stands low on the right
  const drum = (cx, w, y, h, n, k = 1) => N(n, i => { const a = -Math.PI / 2 + i * Math.PI / n, b = a + Math.PI / n, x1 = cx + w * Math.sin(a), x2 = cx + w * Math.sin(b), m = (a + b) / 2; return P(`M${f(x1)} ${y}H${f(x2 + .6)}V${y + h}H${f(x1)}z`, tone(k * (.5 + .5 * Math.sin(m * .96 + .12)))); });
  const ring = (cx, w, y, h) => drum(cx, w, y, h, 14) + P(`M${cx - w} ${y + h}h${2 * w}v4h-${2 * w}z`, "#2b3a58");
  const columns = (cx, w, y, h, n) => drum(cx, w * .9, y, h, 14, .5) + N(n, i => { const a = -Math.PI / 2 + (i + .5) * Math.PI / n, x = cx + w * .97 * Math.sin(a), b = Math.max(3, 11 * Math.cos(a) * w / 150), t = .5 + .5 * Math.sin(a + .1); return R(f(x - b / 2), y, f(b), h, tone(Math.max(0, t - .22))) + R(f(x + b * .04), y, f(b * .46), h, tone(Math.min(1, t + .14))) + R(f(x - b * .7), y, f(b * 1.4), 6, tone(t)) + R(f(x - b * .7), y + h - 6, f(b * 1.4), 6, tone(t)); });
  const shell = (cx, w, y, h, n) => { const X = (a, t) => cx + w * Math.sin(a) * Math.pow(Math.cos(t * Math.PI / 2 * .93), .82), Y = t => y - h * Math.sin(t * Math.PI / 2); return N(n, i => { const a = -Math.PI / 2 + i * Math.PI / n, b = a + Math.PI / n, T = Array.from({ length: 13 }, (_, j) => j / 12), t = .5 + .5 * Math.sin((a + b) / 2 * .96 + .16);
    const ln = (q, r) => T.map(j => `${f(X(q, j))} ${f(Y(j))}`).join("L"); const back = T.slice().reverse().map(j => `${f(X(b, j) + .5)} ${f(Y(j))}`).join("L"); const gold = t < .5 ? mix("#5b4a4c", "#c2853c", t * 2) : mix("#c2853c", "#ffe3a0", (t - .5) * 2); return P(`M${ln(a)}L${back}z`, gold) + L(`M${ln(a)}`, mix(gold, "#3b2a24", .35), 1.6); }); };
  const cloud = (x, y, s, a, b) => G(x, y, s, P("M0 34L26 10 64 14 88-14 138-20 170 6 216 2 250 26 236 40H14z", a) + P("M88-14L138-20 170 6 150 20 110 12zM216 2l34 24-14 14h-60l18-22z", b));
  const tree = (x, y, s, a, b) => G(x, y, s, P("M-6 90h12v60h-12z", "#20202c") + P("M-62 96L-70 40-44-6-10-36 34-28 62 4 74 54 58 96z", a) + P("M-10-36L34-28 62 4 74 54 58 96 30 80 42 40 14 10z", b));

  // A state capitol at first light, seen from its lawn
  S["start-dawn"] = { w: 1920, h: 1034, d: () => `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14233f"/><stop offset=".3" stop-color="#34547f"/><stop offset=".5" stop-color="#8d87a0"/><stop offset=".64" stop-color="#e9a873"/><stop offset=".74" stop-color="#ffd596"/></linearGradient>` + glow("sun", "#ffe2a4", 1) + grad("lawn", ["#3c4a5e"], ["#121b2c"]) + `<linearGradient id="lf"><stop offset="0" stop-color="#0c1526"/><stop offset=".32" stop-color="#0c1526" stop-opacity=".55"/><stop offset=".56" stop-color="#0c1526" stop-opacity="0"/></linearGradient>`,
    s: () => { const cx = 1275, hy = 660; return R(0, 0, 1920, 1034, U("sky"))
      // light in flat planes, as behind the people in the portraits
      + N(15, i => { const a = (-172 + i * 12.2) * Math.PI / 180, b = a + 6.1 * Math.PI / 180, r = 2200; return op(i % 2 ? .1 : .055, P(`M1640 640L${f(1640 + r * Math.cos(a))} ${f(640 + r * Math.sin(a))}L${f(1640 + r * Math.cos(b))} ${f(640 + r * Math.sin(b))}z`, "#ffe6b8")); })
      + op(.24, P("M0 0H760L0 860z", "#0b1529")) + op(.16, P("M0 0H1180L300 1034H0z", "#0b1529"))
      + EL(1640, 620, 700, 430, U("sun"))
      + cloud(560, 250, 1.1, "#5b6f92", "#7f8aa6") + cloud(1560, 190, 1.25, "#a58f9c", "#eab88e") + cloud(300, 430, 1.5, "#566a8c", "#8a88a0") + cloud(1660, 420, 1, "#e0a583", "#ffd7a0")
      // the town behind
      + P(`M0 ${hy}v-52l70-14 40-26 90 22 60-40 110 34 80-18 120 30 90-20 140 26v58z`, "#5a6480") + P(`M1920 ${hy}v-70l-60-20-60 24-70-34-90 40-80-14v74z`, "#c08a73")
      // the building: wings, then the middle
      + `<g transform="translate(${cx * .09} ${hy * .09}) scale(.91)">` + [[-560, 470, .32], [110, 450, .86]].map(([dx, w, t], s) => { const x = cx + dx; return R(x, 470, w, 190, tone(t * .8)) + R(x - 8, 452, w + 16, 20, tone(Math.min(1, t + .1))) + R(x - 8, 470, w + 16, 5, "#2f3d5a") + R(x, 562, w, 7, tone(t * .55)) + N(9, i => { const q = x + 22 + i * (w - 44) / 9, lit = (i * 5 + s) % 4 === 1; return R(f(q + 8), 490, 24, 56, lit ? "#ffdc92" : s ? "#8a6f70" : "#31415f") + R(f(q + 20), 490, 12, 56, lit ? "#f5c26c" : s ? "#6f5a66" : "#283651") + R(f(q + 8), 586, 24, 58, (i * 7 + s) % 5 === 2 ? "#ffdc92" : s ? "#8a6f70" : "#31415f") + R(f(q + 36), 476, 7, 184, tone(Math.min(1, t + .05))) + R(f(q + 40), 476, 3.5, 184, tone(Math.min(1, t + .22))); }); }).join("")
      + R(cx - 178, 430, 356, 230, tone(.5)) + R(cx, 430, 178, 230, tone(.66)) + R(cx - 190, 408, 380, 24, tone(.72)) + R(cx, 408, 190, 24, tone(.92)) + R(cx - 190, 430, 380, 5, "#4b4a5e")
      // dome
      + ring(cx, 158, 384, 22) + columns(cx, 140, 296, 88, 13) + ring(cx, 152, 276, 20) + drum(cx, 136, 244, 32, 14) + ring(cx, 142, 236, 8) + shell(cx, 134, 238, 156, 15)
      + ring(cx, 34, 78, 9) + columns(cx, 27, 48, 30, 5) + ring(cx, 31, 42, 6) + shell(cx, 26, 43, 26, 7) + R(cx - 1.5, -6, 3, 26, "#ffe3a0")
      // portico
      + R(cx - 150, 500, 300, 160, "#3a4562") + P(`M${cx - 40} 660v-86q0-38 40-38t40 38v86z`, "#ffdc92") + P(`M${cx} 536q40 0 40 38v86h-40z`, "#f5c26c") + R(cx - 2, 540, 4, 120, "#6b4a3a")
      + N(6, i => { const x = cx - 146 + i * 53.6; return R(f(x), 506, 24, 154, tone(.34 + i * .07)) + R(f(x + 12), 506, 12, 154, tone(.66 + i * .07)) + R(f(x - 5), 498, 34, 10, tone(.8)) + R(f(x - 5), 652, 34, 10, tone(.8)); })
      + R(cx - 168, 478, 336, 22, tone(.7)) + P(`M${cx - 176} 478L${cx} 410L${cx + 176} 478z`, tone(.86)) + P(`M${cx - 132} 470L${cx} 420L${cx + 132} 470z`, tone(.36)) + P(`M${cx} 420L${cx + 132} 470H${cx}z`, tone(.52)) + C(cx, 452, 11, "#e6b45a") + "</g>"
      + N(7, i => R(cx - 173 - i * 24, 660 + i * 15, 346 + i * 48, 16, i % 2 ? "#b88e78" : "#e2b891") + R(cx - 173 - i * 24, 660 + i * 15, 190 + i * 22, 16, i % 2 ? "#73677a" : "#a08a88"))
      + P(`M0 ${hy}H${cx - 173}L${cx - 330} 765H0z`, "#3d5060") + P(`M1920 ${hy}H${cx + 173}L${cx + 330} 765H1920z`, "#7d6f62")
      + tree(640, 590, 1.05, "#22344a", "#3a5060") + tree(520, 600, 1.3, "#1b2b41", "#2f4658") + tree(1800, 590, 1.15, "#59504f", "#a77b56") + tree(1900, 600, 1.35, "#4a4549", "#93694b")
      + R(0, 760, 1920, 274, U("lawn")) + P(`M${cx - 330} 760h660l420 274H${cx - 760}z`, "#5d5a68") + P(`M${cx} 760h330l420 274H${cx}z`, "#8a7468")
      + R(0, 0, 1920, 1034, U("lf")); } };

  // People who look at you: shoulders, neck, a face in two planes and hair; small enough that a face needs no more
  const SK = [["#e8b98f", "#b98060"], ["#c98a5e", "#945c3c"], ["#8f5a3b", "#643a27"], ["#dba67a", "#a8714e"], ["#5f3b2a", "#40261c"]], HR = ["#2a1d1a", "#4a3022", "#7a4a2a", "#8f8a86", "#c9c3ba", "#1b1718"], JK = [["#24405f", "#172b43"], ["#4a2b33", "#321c24"], ["#3a3f48", "#272b33"], ["#2f5a50", "#1f3f38"], ["#6b4a32", "#4a3222"], ["#8a3b34", "#632822"], ["#b08a4a", "#80622f"]];
  const person = (x, y, k, dim) => { const q = a => a[rn() * a.length | 0], sk = q(SK), h = q(HR), j = q(JK), v = rn() * 4 | 0, tie = q(["#a8392f", "#e6b45a", "#4d7ba8"]); return G(f(x), f(y), f(k), P("M-52 96q2-46 34-56l18-6 18 6q32 10 34 56z", j[0]) + P("M0 34l18 6q32 10 34 56H0z", j[1]) + P("M-13 38L0 62 13 38 8 26H-8z", v % 2 ? "#efe5cf" : sk[1]) + (v === 1 ? P("M-4 44h8l4 30-8 10-8-10z", tie) : "") + P("M-9 14H9V34L0 44-9 34z", sk[1]) + P("M-18-10q0-20 18-20t18 20l-3 20-9 12H-6l-9-12z", sk[0]) + P("M2-30q16 2 16 20l-3 20-9 12H0z", sk[1]) + (k > 1 ? P("M-12-9h8v3h-8zM4-9h8v3H4z", h) + P("M-10-4h5v3h-5zM5-4h5v3H5z", "#1a1416") + P("M-5 12h10l-3 3h-4z", "#7c3a30") : "") + [P("M-21-4q-4-34 21-34t21 34l-5-12-16-6-16 6z", h), P("M-24 22q-6-62 24-62t24 62l-8 4-1-34-15-10-15 10-1 34z", h), P("M-20-8q-2-28 20-28 24 0 20 28l-6-12-26 2z", h), P("M-28 0q-4-44 28-44t28 44l-8 14-4-30-16-8-16 8-4 30z", h)][v] + (dim ? op(dim, P("M-54 98q0-50 30-60-10-80 24-82t24 82q30 10 30 60z", "#0d1729")) : "")); };
  const faces = (rows, seed) => { rn(seed); return rows.map(([y, k, step, n, bow, dim, cx, front]) => N(n, i => { const u = i - (n - 1) / 2; return Math.abs(u) < .6 && front === "aisle" ? "" : person(cx + u * step + (rn() - .5) * 10, y - bow * u * u + (rn() - .5) * 6, k * (.95 + rn() * .1), dim); }) + (front ? N(n, i => { const u = i - (n - 1) / 2; if (Math.abs(u) < .6 && front === "aisle") return ""; const x = cx + u * step, yy = y - bow * u * u + 78 * k, w = step * .47; return P(`M${f(x - w)} ${f(yy)}h${f(w * 2)}v${f(13 * k)}H${f(x - w)}z`, "#c98a55") + P(`M${f(x - w * .94)} ${f(yy + 13 * k)}h${f(w * 1.88)}v${f(66 * k)}H${f(x - w * .94)}z`, "#7c4a2e") + P(`M${f(x + w * .2)} ${f(yy + 13 * k)}h${f(w * .74)}v${f(66 * k)}h${f(-w * .74)}z`, "#5c3421") + P(`M${f(x - w * .5)} ${f(yy)}l${f(6 * k)}-${f(9 * k)}h${f(30 * k)}l${f(5 * k)} ${f(9 * k)}z`, "#efe5cf"); }) : "")).join(""); };
  const darkLeft = `<linearGradient id="lf"><stop offset="0" stop-color="#0c1526"/><stop offset=".26" stop-color="#0c1526" stop-opacity=".86"/><stop offset=".52" stop-color="#0c1526" stop-opacity="0"/></linearGradient>`;

  // A state house on the first morning, seen from the front of the room: members at their desks under the gallery
  S["start-chamber"] = { w: 1920, h: 1034, d: () => grad("wl", ["#37587a"], ["#1f3854"]) + grad("fl", ["#5a2f33"], ["#2a1620"]) + glow("lg", "#ffe2a4", .9) + darkLeft,
    s: () => { const cx = 1060; return R(0, 0, 1920, 1034, U("wl"))
      + P("M0 0h1920v54H0z", "#d9b98c") + R(0, 54, 1920, 8, "#8f6a4c") + N(24, i => R(i * 80 + 20, 14, 46, 26, "#b08a62") + R(i * 80 + 44, 14, 22, 26, "#8f6a4c"))
      + N(9, i => { const x = 60 + i * 215, lit = i > 3; return P(`M${x} 300V150a66 66 0 0 1 132 0v150z`, lit ? "#f7dca6" : "#a9b3ba") + P(`M${x + 66} 84a66 66 0 0 1 66 66v150h-66z`, lit ? "#e9be7e" : "#8796a3") + R(x + 62, 84, 8, 216, "#efe0c0") + R(x, 190, 132, 6, "#efe0c0") + R(x - 52, 62, 30, 250, "#f0ddb8") + R(x - 37, 62, 15, 250, "#b9946c") + R(x - 60, 62, 46, 14, "#ffeec8"); })
      + N(5, i => op(.1, P(`M${900 + i * 215} 90h132l-420 900h-190z`, "#ffe2a4")))
      + R(0, 312, 1920, 16, "#e6c593") + R(0, 328, 1920, 62, "#6e4229") + N(30, i => R(i * 66 + 10, 338, 44, 42, "#57311f") + R(i * 66 + 10, 338, 44, 4, "#a0673d")) + R(0, 390, 1920, 10, "#3a2015")
      + R(0, 400, 1920, 634, U("fl")) + P(`M${cx - 46} 400h92l190 634H${cx - 240}z`, "#8d4a45") + P(`M${cx + 6} 400h40l190 634H${cx + 30}z`, "#743a3a")
      + R(cx - 54, 404, 108, -0, "#000") + P(`M${cx - 52} 400v-60h104v60z`, "#ffe9bd") + P(`M${cx} 340h52v60h-52z`, "#f3c987")
      + EL(cx + 330, 420, 620, 300, U("lg")) + faces([[440, .62, 92, 21, .9, .2, cx, "aisle"], [548, .86, 128, 17, 1.6, .08, cx, "aisle"], [694, 1.2, 178, 13, 3, 0, cx, "aisle"]], 11)
      + R(0, 0, 1920, 1034, U("lf")); } };

  // A church hall in the evening, seen from where you stand: everybody came
  S["start-hall"] = { w: 1920, h: 1034, d: () => grad("wl", ["#8a5a3a"], ["#4a2c1e"]) + grad("fl", ["#5a3a28"], ["#22140e"]) + glow("lg", "#ffd992", .95) + darkLeft,
    s: () => R(0, 0, 1920, 1034, U("wl")) + N(7, i => op(.16, P(`M${i * 300 - 40} 0h150l-260 1034H${i * 300 - 300}z`, "#ffd992")))
      + N(6, i => P(`M${i * 380 - 190} 0L${i * 380} 150 ${i * 380 + 190} 0h-22L${i * 380} 124 ${i * 380 - 168} 0z`, "#3a2117")) + R(0, 150, 1920, 12, "#3a2117")
      + [560, 820, 1420, 1680].map(x => P(`M${x} 330V216q0-40 50-40t50 40v114z`, "#efe0c0") + P(`M${x + 9} 322V218q0-32 41-32t41 32v104z`, "#16294a") + R(x + 47, 186, 6, 136, "#efe0c0") + R(x + 9, 250, 82, 5, "#efe0c0") + C(x + 30, 222, 2.4, "#fff4d9") + C(x + 74, 236, 1.9, "#fff4d9")).join("")
      + R(1060, 196, 230, 204, "#efe0c0") + R(1072, 208, 100, 192, "#2f5a50") + R(1178, 208, 100, 192, "#264a42") + C(1166, 312, 5, "#e6b45a") + C(1184, 312, 5, "#e6b45a") + R(1110, 166, 130, 24, "#a8392f")
      + N(5, i => { const x = 480 + i * 330; return L(`M${x} 0V92`, "#241510", 4) + P(`M${x - 40} 116l18-26h44l18 26z`, "#2f5a50") + EL(x, 120, 30, 9, "#fff0c4") + EL(x, 150, 210, 170, U("lg")); })
      + R(0, 400, 1920, 634, U("fl")) + EL(1250, 560, 900, 360, U("lg"))
      + faces([[410, .66, 92, 22, .3, .22, 1060, 0], [492, .84, 112, 19, .5, .1, 1075, 0], [596, 1.06, 142, 15, .8, 0, 1060, 0], [730, 1.36, 184, 12, 1.2, 0, 1080, 0]], 29)
      + R(0, 0, 1920, 1034, U("lf")) };
};
