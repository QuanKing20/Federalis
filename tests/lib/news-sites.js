"use strict";
// Every place in the game that prints a news report: the source text of the headline and of the report. Used by tests/press-desk.test.js and tools/press-examples.js.
const fs = require("fs"), path = require("path");
// splits the arguments of the call that opens at s[i] === "("; understands strings, templates and nesting
function args(s, i) {
  const out = []; let depth = 0, start = i + 1, stack = [];
  for (let j = i; j < s.length; j++) {
    const c = s[j], top = stack[stack.length - 1];
    if (top === '"' || top === "'") { if (c === "\\") j++; else if (c === top) stack.pop(); continue; }
    if (top === "`") { if (c === "\\") j++; else if (c === "`") stack.pop(); else if (c === "$" && s[j + 1] === "{") { stack.push("{"); j++; } continue; }
    if (c === '"' || c === "'" || c === "`") stack.push(c);
    else if (c === "(" || c === "[" || c === "{") stack.push(c), depth++;
    else if (c === ")" || c === "]" || c === "}") { stack.pop(); if (!stack.length) { out.push(s.slice(start, j).trim()); return out; } }
    else if (c === "," && stack.length === 1) { out.push(s.slice(start, j).trim()); start = j + 1; }
  }
  return out;
}
function sites(dir) {
  const L = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js") && !/^pressdesk/.test(f)).sort()) {
    const s = fs.readFileSync(path.join(dir, f), "utf8"), re = /(?<![\w$.=>"'`-])(news|sxCover)\(/g; let m;
    while ((m = re.exec(s))) { const a = args(s, m.index + m[1].length), cov = m[1] === "sxCover"; if (cov) a.shift(); if (a.length < 2 || a[0] === "h" && /^function sxCover/m.test(s) || /^function/.test(s.slice(m.index - 9, m.index))) continue; L.push({ file: f, line: s.slice(0, m.index).split("\n").length, h: a[0], b: a[1], own: cov && !!a[2] && !!a[3] }); }
  }
  return L;
}

// ---- Turns the source of a headline into sample headlines, one for every branch, by standing in ordinary values for the parts only the running game knows.
const skip = (s, j) => { const q = s[j]; for (j++; j < s.length; j++) { if (s[j] === "\\") j++; else if (s[j] === q) return j; else if (q === "`" && s[j] === "$" && s[j + 1] === "{") j = close(s, j + 1); } return j; };
const close = (s, j) => { let d = 0; for (; j < s.length; j++) { if (/["'`]/.test(s[j])) j = skip(s, j); else if (/[([{]/.test(s[j])) d++; else if (/[)\]}]/.test(s[j]) && !--d) return j; } return j; };
// positions of an operator outside brackets and strings
function split(s, op) { const out = []; let a = 0; for (let j = 0; j < s.length; j++) { if (/["'`]/.test(s[j])) j = skip(s, j); else if (/[([{]/.test(s[j])) j = close(s, j); else if (s.startsWith(op, j)) { out.push(s.slice(a, j)); a = j + op.length; j = a - 1; } } out.push(s.slice(a)); return out.map(t => t.trim()); }
function ternary(s) { const q = split(s.replace(/\?\./g, "\u0001."), "?"); if (q.length < 2) return null; const rest = s.slice(q[0].length).replace(/^\s*\?/, ""); let d = 0; for (let j = 0; j < rest.length; j++) { if (/["'`]/.test(rest[j])) j = skip(rest, j); else if (/[([{]/.test(rest[j])) j = close(rest, j); else if (rest[j] === "?" && rest[j + 1] !== ".") d++; else if (rest[j] === ":") { if (!d) return [rest.slice(0, j).trim(), rest.slice(j + 1).trim()]; d--; } } return null; }
const cross = L => L.reduce((a, v) => a.flatMap((x, i) => v.slice(0, i ? 2 : v.length).map(y => x + y)), [""]).slice(0, 60);
const WORDS = [[/^siteWd\(/, ["plant", "distribution center", "office", "medical center", "service center"]], [/^STN|^\(STN/, ["Ohio"]], [/^ENN\[|^sr/, ["natural gas"]], [/\.D$/, ["18"]], [/\.R$/, ["15"]], [/^Math\.round|^f1\(|^sh\b/, ["41"]], [/^PN\(/, ["Democratic"]], [/^PN2\(|^nm\(P\)$/, ["Democrats"]], [/^\w+\.p$|^\w+\.\w+\.p$/, ["D"]], [/^sxM\(|usd|mnyF|moneyM/i, ["$40 million"]], [/^aAn\(k\) k|^aAn\(/, ["a"]], [/^s\.st$|^c\.nm formed/, ["Ohio"]], [/^sn\(G\.home\)/, ["Ohio"]], [/^(?:chN|hoT)\(|^Tt$/, ["Governor", "President"]], [/^upN\(|^Sn$/, ["Senate"]], [/^CTN\(/, ["Ohio Supreme Court", "Supreme Court"]], [/^CHN[\[.]/, ["State Senate", "House"]], [/^(?:kn\(|kindN)/, ["governor"]], [/^CATS\[/, ["housing"]], [/^lvN\(/, ["state"]], [/^AGT\[/, ["Health Director"]], [/^agNm\(/, ["Department of Health"]], [/^gbWhere\(/, ["the State House"]],
  [/^(?:sn|snm)\(|^G\.home$|^d\.st$|^sn_$|^STN|^place$/, ["Ohio"]], [/^lastr\(/, ["Insurance"]], [/off\[0\]|\.off$/, ["wage theft at a chain of warehouses", "dumping by a manufacturer"]], [/^(?:yr|y|G\.yr)$|^gbYr|\.yr$/, ["2030"]], [/kind\.toLowerCase|^d\.kind/, ["flood"]], [/^dk$/, ["Flood"]], [/^b\.nm$/, ["Meridian Hospitality"]], [/^j\.nm$/, ["Red Bluff Gas Plant"]], [/^r\.nm$/, null], [/(?:^|\.)(?:t|ttl|title)$|^(?:T|tt)$/, null],
  [/^(?:nm|nm2|nmOf2?|lab|win|w|w\.nm|old|cName)\b|\.nm\b|\.nm$|nmOf2?\(/, ["Maria Alvarez"]], [/^nm\(P\)/, ["Democrats"]], [/^(?:side|opp)$/, ["Democrats"]], [/^line$/, ["52–48"]], [/^g$/, ["AA"]], [/^R\[0\]$/, ["Clean air standards"]], [/^nLab\(/, ["Health Director"]], [/^st$/, ["Ohio"]], [/^pl\[0\]$/, ["the library cuts"]]];
// null means the source does not say what will be printed (a bare variable): that place needs an example
function samples(src) {
  src = src.trim(); while (src[0] === "(" && close(src, 0) === src.length - 1) src = src.slice(1, -1).trim();
  const T = ternary(src); if (T) { const a = samples(T[0]), b = samples(T[1]); return a && b ? [...a, ...b] : null; }
  const plus = split(src, "+"); if (plus.length > 1 && /["'`]/.test(src)) { const L = plus.map(part); return cross(L); }
  if (/^["']/.test(src) && skip(src, 0) === src.length - 1) return [src.slice(1, -1).replace(/\\(.)/g, "$1")];
  if (src[0] === "`" && skip(src, 0) === src.length - 1) { const L = []; let a = 1; for (let j = 1; j < src.length - 1; j++) if (src[j] === "$" && src[j + 1] === "{") { const e = close(src, j + 1); L.push([src.slice(a, j)], part(src.slice(j + 2, e))); j = e; a = e + 1; } L.push([src.slice(a, -1)]); return cross(L); }
  if (src[0] === "[") { const e = close(src, 0); if (src[e + 1] === "[" || src.slice(e + 1) === "") { const L = split(src.slice(1, e), ",").map(samples); return L.every(Boolean) ? L.flat() : null; } }
  return null;
}
// Titles of laws and orders can hold any words, so the tests can swap in titles that look like another kind of story.
let TITLE = "Clean Water Act"; const withTitle = (t, f) => { const o = TITLE; TITLE = t; try { return f(); } finally { TITLE = o; } };
const NAMES = ["Maria Alvarez", "Hugo Murphy", "Beth Nakamura", "Silas Keane"], who = s => NAMES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 4];
function part(src) { if (/\.toLowerCase\(\)$/.test(src)) return part(src.slice(0, -14)).map(s => s.toLowerCase()); if (/nm\b/.test(src) && !/^(?:sn|j\.nm|b\.nm|r\.nm)/.test(src) && !samples(src)) return [who(src)]; const S = samples(src); if (S) return S; const w = WORDS.find(w => w[0].test(src.trim())) || [0, [/nm\b/.test(src) ? "Maria Alvarez" : "12"]]; return w[1] || [TITLE]; }
module.exports = { withTitle, sites, samples, part };
