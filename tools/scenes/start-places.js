"use strict";
// The places of the opening (start.css): one picture a player sees before anything else. Same rules as wide.js: flat planes, one light, no photo, no generated art.
const { R, C, EL, P, L, N, G } = require("./draw.js");
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
// stone turned to the light: t 0 away from it, 1 toward it
const tone = v => { const t = Math.max(0, Math.min(1, v)); return t < .5 ? mix("#45587a", "#b59a88", t * 2) : mix("#b59a88", "#ffe9c0", (t - .5) * 2); };
module.exports = ({ S, op, grad, glow, U, rn }) => {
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
};
