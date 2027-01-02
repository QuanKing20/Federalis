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
      + cloud(560, 250, 1.1, "#5b6f92", "#7f8aa6") + cloud(930, 120, 1, "#a58f9c", "#eab88e") + cloud(300, 430, 1.5, "#566a8c", "#8a88a0")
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
      + tree(1800, 590, 1.15, "#59504f", "#a77b56") + tree(1900, 600, 1.35, "#4a4549", "#93694b")
      + R(0, 760, 1920, 274, U("lawn")) + P(`M${cx - 330} 760h660l420 274H${cx - 760}z`, "#5d5a68") + P(`M${cx} 760h330l420 274H${cx}z`, "#8a7468")
      + R(0, 0, 1920, 1034, U("lf")); } };

  // People at a distance: shoulders, neck, a face in two planes and hair
  const SK = [["#e8b98f", "#b98060"], ["#c98a5e", "#945c3c"], ["#8f5a3b", "#643a27"], ["#dba67a", "#a8714e"], ["#5f3b2a", "#40261c"]], HR = ["#2a1d1a", "#4a3022", "#7a4a2a", "#8f8a86", "#c9c3ba", "#1b1718"], JK = [["#24405f", "#172b43"], ["#4a2b33", "#321c24"], ["#3a3f48", "#272b33"], ["#2f5a50", "#1f3f38"], ["#6b4a32", "#4a3222"], ["#8a3b34", "#632822"], ["#b08a4a", "#80622f"]];
  // t: where the face turns (-1 left, 0 to you, 1 right); g: what the arms do. They stand in the distance, so the far rows have no features and the near ones only eyes, brows and a mouth; people near you are portraits (startart.js).
  const HAIR = [t => P("M-21-2q-6-36 20-37 27 0 23 36l-5-13-7-8-22 1-5 9z"), t => P("M-25 26q-7-66 25-66t25 66l-9 3-2-36-9-13-17 1-7 12-1 33z"), t => P("M-20-6q-3-28 20-29 23 1 20 29l-4-11-8-4H-10l-5 5z"), t => P("M-30 4q-5-48 30-48t30 48l-9 12-3-27-9-9-19 0-9 9-3 27z"), t => P("M-22 2q-5-40 22-41 27 1 22 41l-4-17q-14-2-24-12-4 10-13 13z") + P("M10-36q16-10 18 4-4 10-14 6z"), t => P("M-20-3q-2-10 2-16l2 12zM20-3q2-10-2-16l-2 12z")];
  const ARM = { up: (j, sk) => P("M20 50l16 30 12-14 9-64-16-5-10 42z", j[1]) + P("M42-3l14 5 4-15-12-4z", "#efe5cf") + P("M45-16l13 3 5-14-1-11-4 4-1-9-4 1-1 8-3-8-4 1 1 11-4-4-3 3z", sk[0]), wave: (j, sk) => P("M-20 50l-16 30-13-14-13-58 15-6 12 40z", j[0]) + P("M-49 0l-14 7-5-14 12-5z", "#efe5cf") + P("M-53-12l-13 4-6-14 0-11 4 4 1-9 4 0 1 8 3-8 4 1-1 11 4-4 3 3z", sk[0]), clap: (j, sk) => P("M-50 122l8-22 24-20 11 9-19 31z", mix(j[0], "#ffffff", .12)) + P("M50 122l-8-22-20-24-11 9 15 35z", mix(j[1], "#ffffff", .1)) + P("M-17 92l-6-9 2-14 5-10 5-2 1 8 6-9 4 1-1 9 3 2-6 19-6 7z", sk[0]) + P("M22 88l7-10-3-13-7-8-4 0 0 8-7-7-4 2 3 10-2 3 8 16 4 5z", sk[1]), chin: (j, sk) => P("M42 96l6-30-26-24-10 8 14 24-4 22z", j[1]) + P("M10 52l12-9 0-15-10-6-10 6 0 10z", sk[1]), none: () => "" };
  const person = (x, y, k, dim, acts = ["none"], low, far = .62) => { const q = a => a[rn() * a.length | 0], sk = q(SK).map(c => mix(c, "#2a2230", far)), h = mix(q(HR), "#1a1626", far), j = q(JK).map(c => mix(c, "#1d2036", far * .8)), v = rn() * HAIR.length | 0, tie = mix(q(["#a8392f", "#e6b45a", "#4d7ba8"]), "#241f33", far * .8), t = (rn() * 3 | 0) - 1, act = q(acts), open = act === "wave" || act === "clap" ? 1 : rn() < .22, d = t * 5, dk = mix(sk[1], "#2a1410", .45), cl = mix("#efe5cf", "#241f33", Math.min(.92, far * .78)), hi = .1 * (1 - far), body = low ? rn() * 3 | 0 : rn() < .3 ? 1 : rn() < .5 ? 3 : 0;
    const head = P(`M-18-12L-15-27 0-32 15-27 18-12 16 9 ${f(8 + d)} 25H${f(-8 + d)}L-16 9z`, sk[0])
      + (t < 0 ? P(`M4-31L15-27 18-12 16 9 ${f(8 + d)} 25H${f(d + 1)}L5 12 9-6z`, sk[1]) : t > 0 ? P(`M-4-31L-15-27-18-12-16 9 ${f(-8 + d)} 25H${f(d - 1)}L-5 12-9-6z`, sk[1]) : P("M5-31L15-27 18-12 16 9 8 25H2L5 12 9-4z", sk[1]))
      + (t <= 0 ? P("M17-7l6 1-2 11-5 3z", sk[1]) : "") + (t >= 0 ? P("M-17-7l-6 1 2 11 5 3z", sk[0]) : "")
      
      + (k > 9 ? [-7, 7].map(e => EL(f(d + e), -2.4, 2.3, 1.7, dk) + L(`M${f(d + e - 4)}-7.4q4-2.6 8 0`, mix(h, sk[1], .25), 1.7)).join("") + L(`M${f(d - 5)} 13.4q5 ${act === "none" ? 2.4 : 5} 10 0`, dk, 1.9) : "")
      + HAIR[v](t).replace(/<path /g, `<path fill="${h}" `).replace(/fill="undefined"/g, "");
    const B = low ? 52 : 130; return G(f(x), f(y), f(k), `<g style="filter:brightness(${f(1 - dim)}) saturate(${f(1 - dim * .6)})">` + (v === 1 || v === 3 ? P("M-24-4h48l2 34-52 0z", mix(h, "#000000", .35)) : "") + P(`M-54 98l6-38 30-16 18-6 18 6 30 16 6 38v${B}H-54z`, j[0]) + P(`M4 40l14 4 30 16 6 38v${B}H4z`, j[1])
      + (body && body < 3 ? P("M-15 40L0 72 15 40 8 28H-8z", body === 2 ? cl : mix(j[0], cl, .5)) + P("M-17 40l-9 6 6 14 20 24L0 72z", mix(j[0], "#ffffff", hi + .03)) + P("M17 40l9 6-6 14L0 84V72z", mix(j[1], "#000000", .22)) : P("M-13 38L0 52 13 38 8 26H-8z", sk[1])) + (body === 3 ? P("M-15 40L-10 98v72H10V98l5-58L0 52z", mix(j[0], cl, .55)) + P("M0 52l15-12-5 58v72H0z", mix(j[1], cl, .4)) + L("M0 60v100", mix(j[1], "#000000", .3), 1.6) + P("M-15 40l-12 5 3 20 14 33z", mix(j[0], "#ffffff", hi + .03)) + P("M15 40l12 5-3 20-14 33z", mix(j[1], "#000000", .2)) : "") + (body === 2 && (v === 0 || v === 2 || v === 5) ? P("M-4 46h8l3 26-7 10-7-10z", tie) : "")
      + P("M-9 14H9V36L0 46-9 36z", mix(sk[1], "#2a1410", .18)) + G(0, 0, 1, `<g transform="rotate(${f(t * 4 + (rn() - .5) * 8)} 0 24)">${head}</g>`) + ARM[act](j, sk) + "</g>"); };
  const faces = (rows, seed, far) => { rn(seed); return rows.map(([y, k, step, n, bow, dim, cx, front, acts]) => N(n, i => { const u = i - (n - 1) / 2; return Math.abs(u) < .6 && front === "aisle" ? "" : person(cx + u * step + (rn() - .5) * 10, y - bow * u * u + (rn() - .5) * 6, k * (.95 + rn() * .1), dim, acts, front, far); }) + (front ? N(n, i => { const u = i - (n - 1) / 2; if (Math.abs(u) < .6 && front === "aisle") return ""; const x = cx + u * step, yy = y - bow * u * u + 78 * k, w = step * .47; return op(.4, EL(x, yy + 118 * k, w * 1.25, 11 * k, "#0b0f1c")) + P(`M${f(x - w * .84)} ${f(yy + 78 * k)}h${f(w * 1.68)}v${f(38 * k)}H${f(x - w * .84)}z`, "#4a2a1b") + P(`M${f(x + w * .2)} ${f(yy + 78 * k)}h${f(w * .64)}v${f(38 * k)}h${f(-w * .64)}z`, "#331c13") + P(`M${f(x - w)} ${f(yy)}h${f(w * 2)}v${f(13 * k)}H${f(x - w)}z`, "#c98a55") + P(`M${f(x - w * .94)} ${f(yy + 13 * k)}h${f(w * 1.88)}v${f(66 * k)}H${f(x - w * .94)}z`, "#7c4a2e") + P(`M${f(x + w * .2)} ${f(yy + 13 * k)}h${f(w * .74)}v${f(66 * k)}h${f(-w * .74)}z`, "#5c3421") + P(`M${f(x - w * .5)} ${f(yy)}l${f(6 * k)}-${f(9 * k)}h${f(30 * k)}l${f(5 * k)} ${f(9 * k)}z`, "#efe5cf"); }) : "")).join(""); };
  const darkLeft = `<linearGradient id="lf"><stop offset="0" stop-color="#0c1526" stop-opacity=".8"/><stop offset=".26" stop-color="#0c1526" stop-opacity=".62"/><stop offset=".52" stop-color="#0c1526" stop-opacity="0"/></linearGradient>`;

  // A state house on the first morning, seen from the front of the room: members at their desks under the gallery
  S["start-chamber"] = { w: 1920, h: 1034, d: () => grad("wl", ["#37587a"], ["#1f3854"]) + grad("fl", ["#5a2f33"], ["#2a1620"]) + glow("lg", "#ffe2a4", .9) + darkLeft,
    s: () => { const cx = 1060; return R(0, 0, 1920, 1034, U("wl"))
      + P("M0 0h1920v54H0z", "#d9b98c") + R(0, 54, 1920, 8, "#8f6a4c") + N(24, i => R(i * 80 + 20, 14, 46, 26, "#b08a62") + R(i * 80 + 44, 14, 22, 26, "#8f6a4c"))
      + N(9, i => { const x = 60 + i * 215, lit = i > 3; return P(`M${x} 300V150a66 66 0 0 1 132 0v150z`, lit ? "#f7dca6" : "#a9b3ba") + P(`M${x + 66} 84a66 66 0 0 1 66 66v150h-66z`, lit ? "#e9be7e" : "#8796a3") + R(x + 62, 84, 8, 216, "#efe0c0") + R(x, 190, 132, 6, "#efe0c0") + R(x - 52, 62, 30, 250, "#f0ddb8") + R(x - 37, 62, 15, 250, "#b9946c") + R(x - 60, 62, 46, 14, "#ffeec8"); })
      + N(5, i => op(.1, P(`M${900 + i * 215} 90h132l-420 900h-190z`, "#ffe2a4")))
      + R(0, 312, 1920, 16, "#e6c593") + R(0, 328, 1920, 62, "#6e4229") + N(30, i => R(i * 66 + 10, 338, 44, 42, "#57311f") + R(i * 66 + 10, 338, 44, 4, "#a0673d")) + R(0, 390, 1920, 10, "#3a2015")
      + R(0, 400, 1920, 634, U("fl")) + P(`M${cx - 46} 400h92l190 634H${cx - 240}z`, "#8d4a45") + P(`M${cx + 6} 400h40l190 634H${cx + 30}z`, "#743a3a")
      + R(cx - 54, 404, 108, -0, "#000") + R(cx - 62, 318, 124, 82, "#d9b98c") + R(cx - 54, 326, 108, 74, "#5a3320") + R(cx - 54, 326, 108, 14, "#ffe2a4") + R(cx, 340, 54, 60, "#472617") + [cx - 46, cx + 8].map(x => R(x, 346, 38, 20, "#7b4a2e") + R(x, 372, 38, 24, "#7b4a2e") + R(x, 346, 38, 3, "#a0673d") + R(x, 372, 38, 3, "#a0673d")).join("") + C(cx - 4, 370, 2.6, "#e6b45a") + C(cx + 4, 370, 2.6, "#e6b45a")
      + EL(cx + 330, 420, 620, 300, U("lg")) + faces([[440, .62, 92, 21, .9, .46, cx, "aisle", ["none"]], [548, .86, 128, 17, 1.6, .26, cx, "aisle", ["none"]], [694, 1.2, 178, 13, 3, .06, cx, "aisle", ["none"]]], 11)
      + R(0, 0, 1920, 1034, U("lf")); } };

  // A church hall in the evening, seen from where you stand: everybody came
  const HA = ["none"];
  S["start-hall"] = { w: 1920, h: 1034, d: () => grad("wl", ["#8a5a3a"], ["#4a2c1e"]) + grad("fl", ["#5a3a28"], ["#22140e"]) + glow("lg", "#ffd992", .95) + darkLeft,
    s: () => R(0, 0, 1920, 1034, U("wl")) + N(7, i => op(.06, P(`M${i * 300 - 40} 0h150l-260 1034H${i * 300 - 300}z`, "#ffd992")))
      + N(6, i => P(`M${i * 380 - 190} 0L${i * 380} 150 ${i * 380 + 190} 0h-22L${i * 380} 124 ${i * 380 - 168} 0z`, "#3a2117")) + R(0, 150, 1920, 12, "#3a2117")
      + [560, 820, 1420, 1680].map(x => P(`M${x} 330V216q0-40 50-40t50 40v114z`, "#efe0c0") + P(`M${x + 9} 322V218q0-32 41-32t41 32v104z`, "#16294a") + R(x + 47, 186, 6, 136, "#efe0c0") + R(x + 9, 250, 82, 5, "#efe0c0") + C(x + 30, 222, 2.4, "#fff4d9") + C(x + 74, 236, 1.9, "#fff4d9")).join("")
      + R(1060, 196, 230, 204, "#efe0c0") + R(1072, 208, 100, 192, "#2f5a50") + R(1178, 208, 100, 192, "#264a42") + C(1166, 312, 5, "#e6b45a") + C(1184, 312, 5, "#e6b45a") + R(1126, 160, 98, 30, "#7c2821") + R(1130, 164, 90, 22, "#a8392f") + P("M1144 168h12v3h-8v2h6v3h-6v3h8v3h-12zM1162 168h4l4 5 4-5h4l-6 7 6 7h-4l-4-5-4 5h-4l6-7zM1184 168h4v14h-4zM1194 168h14v3h-5v11h-4v-11h-5z", "#fff0c4")
      + N(5, i => { const x = 480 + i * 330; return L(`M${x} 0V92`, "#241510", 4) + P(`M${x - 40} 116l18-26h44l18 26z`, "#2f5a50") + EL(x, 120, 30, 9, "#fff0c4") + EL(x, 150, 210, 170, U("lg")); })
      + R(0, 400, 1920, 634, U("fl")) + EL(1250, 560, 900, 360, U("lg"))
      // the lamps throw their light down the back wall; the crowd stands dark in front of it
      + `<linearGradient id="bm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".34"/><stop offset=".55" stop-color="#ffd48e" stop-opacity=".13"/><stop offset="1" stop-color="#ffd48e" stop-opacity="0"/></linearGradient>`
      + N(5, i => P(`M${480 + i * 330 - 34} 124h68l150 480h-368z`, "url(#bm)"))
      + faces([[404, .66, 64, 32, .2, .56, 1060, 0, HA], [462, .82, 80, 26, .3, .46, 1075, 0, HA], [540, 1.02, 100, 21, .5, .3, 1060, 0, HA], [640, 1.28, 128, 17, .7, .24, 1080, 0, HA], [770, 1.6, 164, 13, 1, .16, 1060, 0, HA]], 29, .88)
      + R(0, 0, 1920, 1034, U("lf")) };
  // The campaign's first room, a rented storefront after hours: the setup pages hang on its wall and stand on its desk. Kept dark and quiet, because it is always read over.
  // Two row houses after work, close enough to knock: the windows are open, and the two neighbors in them are portraits laid in by startart.js (ST_WIN)
  S["start-street"] = { w: 1920, h: 1034, d: () => grad("sk", ["#1f3a5c"], ["#c98a6a"]) + glow("lg", "#ffdf9a", .9) + `<linearGradient id="nx"><stop offset="0" stop-color="#22334f" stop-opacity=".8"/><stop offset=".45" stop-color="#22334f" stop-opacity=".5"/><stop offset="1" stop-color="#1b2b46" stop-opacity="0"/></linearGradient><linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#0a1222" stop-opacity="0"/><stop offset="1" stop-color="#0a1222" stop-opacity=".6"/></linearGradient>`,
    s: () => { rn(77); const wallA = ["#8a4a3a", "#93513f", "#7e4134", "#9a5a46", "#86463a"], cream = "#eadcc0", shade = "#b9a688";
      const bricks = (x0, x1, y0, y1) => { let o = R(x0, y0, x1 - x0, y1 - y0, "#6d3a2f"); for (let r = 0, y = y0; y < y1; y += 24, r++) for (let x = x0 - (r % 2) * 34; x < x1; x += 68) { const a = Math.max(x0, x + 2), b = Math.min(x1, x + 66), c = wallA[rn() * 5 | 0]; if (b > a) o += R(f(a), y + 2, f(b - a), 20, rn() > .86 ? mix(c, "#d08a66", .3) : c); } return o; };
      const boards = (x0, x1, y0, y1) => N(Math.ceil((y1 - y0) / 34), i => R(x0, y0 + i * 34, x1 - x0, 34, i % 3 ? "#4d6f6c" : "#527572") + R(x0, y0 + i * 34 + 29, x1 - x0, 5, "#35524f"));
      const win = (x, y, w, h, lit, stone) => R(x - 20, y - 20, w + 40, h + 36, stone ? "#d9c7a6" : cream) + R(x + w, y - 20, 20, h + 36, shade) + P(`M${x - 34} ${y - 20}h${w + 68}l-10-26H${x - 24}z`, cream) + R(x - 34, y + h + 12, w + 68, 18, cream) + R(x - 34, y + h + 26, w + 68, 7, "#8f7d62") + R(x, y, w, h, lit ? "#f0b765" : "#1c2f4a")
        + (lit ? P(`M${x} ${y}h${w}v${h * .42}L${x} ${y + h * .7}z`, "#ffd592") : P(`M${x} ${y + h}V${y + h * .4}L${x + w * .7} ${y}h${w * .3}z`, "#2c4767"))
        + (lit ? "" : R(x + w / 2 - 4, y, 8, h, cream) + R(x, y + h / 2 - 5, w, 10, cream));
      // somebody at home, seen against the light of the room: a shape, a lit edge, and curtains in front
      const home = (x, y, w, h, kind) => { const cx = x + w * (kind ? .42 : .6), by = y + h - 8, k = h / 284;
        // kind 0: the cat on the sill, a lamp and a shelf; kind 1: a plant in a pot and a picture
        const pot = (leaf, leaf2) => P("M-26-44h52l-7 44h-38z", "#a8553a") + P("M6-44h20l-7 44H4z", "#7f3c29") + P("M-30-54h60v12h-60z", "#bf6a49") + [[-58, 62], [-34, 104], [-8, 128], [20, 116], [46, 84], [64, 46]].map(([a, l], i) => P(`M0-50Q${f(a * .3 - 10)} ${f(-50 - l * .7)} ${a} ${-50 - l}Q${f(a * .55 + 12)} ${f(-50 - l * .5)} 0-50z`, i % 2 ? leaf2 : leaf)).join("");
        const cat = P("M30 0q50 5 56-24 2-20-12-24-9 1-6 11 5 15-9 20-13 5-29 2z", "#2a1a14") + P("M-40 0q-8-48 12-78l8-20h40l8 20q20 30 12 78z", "#38231a") + P("M6-98h14l8 20q20 30 12 78H14q10-50-8-98z", "#241510") + P("M-24-96q-6-14-2-42l15 13q11-5 22 0l15-13q4 28-2 42-8 14-24 14t-24-14z", "#38231a") + P("M4-127l7 2 15-13q4 28-2 42-6 10-16 13 6-24-4-44z", "#241510");
        const fig = kind ? pot("#35604b", "#264838") : cat;
        const extra = kind ? R(x + w * .68, y + h * .24, w * .17, h * .2, "#8a5a34") + R(x + w * .7, y + h * .26, w * .13, h * .16, "#e9c27a") : R(x + w * .2, y + h * .97 - 92, 6, 92, "#6d4428") + P(`M${f(x + w * .2 - 24)} ${f(y + h * .97 - 88)}l12-46h30l12 46z`, "#fff3cf") + P(`M${f(x + w * .2 + 6)} ${f(y + h * .97 - 134)}h12l12 46h-20z`, "#f0cf8c");
        const fold = (a, b, d) => P(`M${x + a * w} ${y}h${w * b}q${d * w * .03} ${h * .5} ${-d * w * .05} ${h}h${-w * b + d * w * .05}z`, d > 0 ? "#f0dfba" : "#dcc698");
        return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">` + EL(cx - 20, y + h * .3, w * .5, h * .5, U("lg")) + extra + (kind === 2 ? "" : G(cx, by, kind ? k : k * 1.12, fig)) + fold(0, .17, 1) + fold(.05, .06, -1) + fold(.83, .17, 1) + fold(.9, .05, -1) + R(x, y, w, h * .07, "#e3cfa2") + N(7, i => R(x + i * w / 7, y, w / 14, h * .07, "#f3e3bf")) + "</svg>" + R(x, y + h - 9, w, 9, cream); };
      const box = (x, y, w) => P(`M${x} ${y}h${w}l-10 40H${x + 10}z`, "#5c3a28") + P(`M${x + w * .6} ${y}h${w * .4}l-10 40H${x + w * .6}z`, "#41281b") + N(Math.round(w / 21), i => { const q = x + 10 + i * 21, u = rn(); return P(`M${f(q - 15)} ${y + 4}l6-22 10-10 11 12 5 20z`, u > .5 ? "#3f6b4e" : "#2f5540") + (u > .28 ? C(f(q), f(y - 15 - u * 11), 7.5, u > .62 ? "#e3a04f" : "#c9574a") + C(f(q + 2), f(y - 16 - u * 11), 3, "#ffe0a8") : ""); });
      return R(0, 0, 1920, 1034, U("sk")) + cloud(40, 120, 1.2, "#3c5578", "#8f7f8e")
        // a far street end, then the tree at the corner
        + P("M0 560l60-40h70l40 40h60v-70l60-40h90l60 50v420H0z", "#26374f") + R(70, 590, 34, 50, "#f3c878") + R(260, 540, 30, 50, "#f3c878") + R(330, 640, 30, 50, "#31455f")
        + R(196, 560, 26, 330, "#1a2436") + P("M210 250L110 300 60 400 90 520 180 590 290 580 360 500 370 380 310 290z", "#22405a") + P("M210 250l100 40 60 90-10 120-70 80-60-120 30-110z", "#335a66")
        // the neighbors across the gap, already dark for the night: readable houses, no light behind the words
        + R(0, 330, 236, 560, "#2a3f5e") + P("M-20 340L96 236h60l100 104z", "#1a2a42") + R(0, 340, 236, 9, "#3b506d") + N(2, i => R(30 + i * 104, 420, 66, 110, "#3b506d") + R(36 + i * 104, 426, 54, 98, "#182840") + R(60 + i * 104, 426, 5, 98, "#3b506d") + R(36 + i * 104, 472, 54, 5, "#3b506d"))
        + R(236, 60, 374, 830, "#34496a") + N(24, i => R(236, 70 + i * 34, 374, 4, "#2c4060")) + R(222, 40, 388, 26, "#526987") + R(222, 62, 388, 7, "#1c2d46") + R(236, 60, 16, 830, "#3b506d") + [[286, 84], [452, 84], [286, 420], [452, 420]].map(([x, y]) => R(x - 12, y - 12, 124, 196, "#465c7e") + R(x, y, 100, 172, "#182840") + P(`M${x} ${y + 172}V${y + 90}L${x + 70} ${y}h30z`, "#20344f") + R(x + 47, y, 6, 172, "#465c7e") + R(x, y + 82, 100, 6, "#465c7e") + R(x - 20, y + 184, 140, 12, "#465c7e")).join("") + P("M610 66v824H540q40-420 70-824z", "#c98a5a").replace("<path", '<path opacity=".13"') + R(440, 690, 130, 200, "#465c7e") + R(454, 704, 102, 186, "#1b2c45") + R(470, 720, 70, 60, "#2a3f5e") + R(236, 850, 374, 40, "#384c68")
        + `<g transform="translate(170)">` + bricks(440, 1086, 0, 820) + R(440, 0, 20, 820, "#5b2f27") + P("M860 0h226v820H700z", "#2a1218").replace("<path", '<path opacity=".2"')
        + R(430, 820, 660, 60, "#a89a84") + N(6, i => R(430 + i * 110, 820, 106, 56, i % 2 ? "#b3a58e" : "#9d8f7a")) + R(430, 818, 660, 8, "#d6c8ab")
        + win(768, 404, 256, 284, 1, 1) + home(768, 404, 256, 284, 0) + win(770, 40, 210, 220, 0, 1) + win(520, 40, 130, 220, 0, 1)
        // its door, two steps up
        + R(486, 350, 200, 500, cream) + R(664, 350, 22, 500, shade) + P("M470 350h232l-14-34H484z", cream) + P("M470 350h232v10H470z", "#8f7d62") + R(510, 384, 150, 54, "#f4c676") + R(510, 452, 150, 398, "#7c2821") + R(585, 452, 75, 398, "#651f1b") + N(2, i => R(528 + i * 66, 480, 48, 130, "#8f332a") + R(528 + i * 66, 640, 48, 170, "#8f332a") + R(528 + i * 66, 480, 48, 6, "#4d1613") + R(528 + i * 66, 640, 48, 6, "#4d1613")) + C(646, 640, 8, "#e6b45a")
        + EL(714, 440, 110, 130, U("lg")) + P("M704 410h20l8 34h-36z", "#2a2f3a") + R(700, 444, 28, 34, "#fff0c0") + R(698, 478, 32, 7, "#2a2f3a")
        + R(470, 846, 232, 22, "#c9bb9f") + R(452, 866, 268, 26, "#b0a189") + R(470, 846, 232, 5, "#e8dcc0") + R(452, 866, 268, 5, "#d6c8ab")
        // the painted house next to it
        + boards(1086, 1920, 0, 850) + R(1080, 0, 26, 850, cream) + R(1098, 0, 8, 850, shade) + op(.16, P("M1500 0h420v850h-620z", "#ffd9a0"))
        + win(1146, 52, 172, 232, 1) + home(1146, 52, 172, 232, 2) + win(1420, 52, 172, 232, 0) + win(1690, 52, 172, 232, 1) + win(1690, 420, 172, 250, 0) + R(1150, 400, 170, 450, cream) + R(1172, 424, 126, 426, "#24466b") + R(1235, 424, 63, 426, "#1b3654") + R(1192, 452, 86, 130, "#f4c676") + L("M1235 452v130M1192 517h86", cream, 5)
        + box(756, 712, 282) + EL(900, 560, 330, 280, U("lg")).replace("<ellipse", '<ellipse opacity=".34"') + "</g>"
        // the rain pipe where the two houses meet
        + R(594, 62, 15, 826, "#3a5070") + R(594, 62, 5, 826, "#58708f") + N(5, i => R(590, 130 + i * 170, 23, 8, "#26374f"))
        // the last of the dark of the next house lies over the edge of the brick
        + R(609, 0, 290, 886, "url(#nx)")
        // pavement
        + R(0, 886, 1920, 148, "#6f7480") + N(12, i => P(`M${i * 170 - 40} 886h4l-60 148h-6z`, "#565b68")) + R(0, 886, 1920, 6, "#9a9a98") + P("M730 892h320l90 142H640z", "#e9b46a").replace("<path", '<path opacity=".28"')
        + R(0, 0, 1920, 1034, U("dk")); } };

  S["start-office"] = { w: 1920, h: 1034, d: () => `<linearGradient id="wl" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#14223c"/><stop offset=".55" stop-color="#1d3354"/><stop offset="1" stop-color="#28405f"/></linearGradient>` + grad("nt", ["#1b3a62"], ["#8a6a76"]) + grad("dk", ["#4c2e1f"], ["#1c110c"]) + glow("lg", "#ffcf86", .85) + `<linearGradient id="up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1426" stop-opacity=".94"/><stop offset=".05" stop-color="#0b1426" stop-opacity=".8"/><stop offset=".2" stop-color="#0b1426" stop-opacity=".1"/></linearGradient>`,
    s: () => { const wx = 1450, wy = -40, ww = 400, wh = 630; return R(0, 0, 1920, 1034, U("wl"))
      + P("M0 0H900L380 900H0z", "#101c33").replace("<path", '<path opacity=".5"') + op(.34, P("M1000 0h260L900 900H640z", "#2a466b")) + op(.24, P("M1420 0h120l-420 900h-120z", "#35557d"))
      // boards to shoulder height
      + R(0, 600, 1920, 300, "#15233c") + op(.5, R(900, 600, 1020, 300, "#1c2f4d")) + R(0, 590, 1920, 12, "#3b5474") + R(0, 602, 1920, 5, "#0c1628") + N(17, i => R(i * 120 + 14, 626, 92, 236, i > 8 ? "#213758" : "#182844") + R(i * 120 + 14, 626, 92, 4, "#0c1628") + R(i * 120 + 14, 858, 92, 4, i > 8 ? "#3b5474" : "#26395a"))
      // the window, and the town that will vote
      + EL(wx + 200, 250, 560, 420, U("lg")).replace("<ellipse", '<ellipse opacity=".34"') + R(wx - 26, wy - 26, ww + 52, wh + 44, "#4b3a35") + R(wx - 26, wy - 26, ww + 52, 9, "#a5805c") + R(wx - 12, wy - 12, ww + 24, wh + 24, "#2c2428") + R(wx, wy, ww, wh, U("nt"))
      + N(5, i => op(.1, P(`M${wx + i * 90} ${wy}h40l-60 ${wh}h-40z`, "#ffe2a4")))
      + P(`M${wx} 236l46-18 40 10 54-26 60 22 58-10 62 20 80-16v400h-${ww}z`, "#4d5573")
      + G(wx + 262, 164, .46, P("M-64 0q0-92 64-92t64 92z", "#e5b265") + P("M8-92q56 4 56 92H30Q28-52 8-92z", "#ffe0a0") + R(-10, -120, 20, 30, "#e5b265") + R(-2, -146, 4, 28, "#ffe0a0") + R(-72, 0, 144, 12, "#cfa06a") + N(7, i => R(-64 + i * 20, 12, 9, 46, i > 3 ? "#ffd89a" : "#b98b62")) + R(-84, 58, 168, 120, "#8a6a66") + R(0, 58, 84, 120, "#b08366"))
      + N(9, i => { const x = wx + i * 46 - 6, h = [92, 130, 74, 58, 48, 84, 120, 96, 140][i], y = 372 - h * .9; return R(x, y, 44, 260, i % 2 ? "#26344f" : "#1e2b45") + R(x + 26, y, 18, 260, i % 2 ? "#1b2740" : "#162138") + N(6, j => (i * 7 + j * 5) % 3 ? "" : R(x + 7 + (j % 2) * 18, y + 14 + (j >> 1) * 26, 9, 13, j % 2 ? "#ffcf7e" : "#ffe3a8")); })
      + R(wx, 430, ww, 200, "#141f35") + R(wx + ww / 2 - 5, wy, 10, wh, "#4b3a35") + R(wx + ww / 2 + 1, wy, 4, wh, "#8d6a4e") + R(wx, 300, ww, 9, "#4b3a35") + op(.14, P(`M${wx + 20} ${wy}h120l-120 300v-180z`, "#ffffff"))
      // the desk everything stands on
      + R(0, 888, 1920, 146, U("dk")) + P("M0 888h1920v7H0z", "#b57a4a") + P("M0 895h1920v9H0z", "#6d432b") + op(.35, L("M60 938q600-14 1200 0t620-6M0 984q500 12 1000-4t920 8M300 1014q400-10 800 2", "#7c4d31", 2)) + op(.3, P("M1500 888h420v146h-700z", "#c98b52"))
      + R(0, 0, 1920, 1034, U("up")); } };
};
