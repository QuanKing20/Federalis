"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");

test("energy templates respect deadlines, filing authority and existing drafts", () => {
  const run = runtime(ROOT);
  run('render=()=>{};newGame({st:"AL",pt:"D",nm:"Energy QA",sd:45123,se:"safe"});G.intro=0;MN.on=0;var state=G.S[G.home]');
  assert.equal(run('enPolicyProgress({yr:2040,fromQ:32},32)'),0);
  assert.equal(run('enPolicyProgress({yr:2040,fromQ:32},42)'),.5);
  assert.equal(run('enPolicyProgress({yr:2040,fromQ:32},52)'),1);
  assert.equal(run('enPolicyProgress({yr:2030,fromQ:32},32)'),1);
  const pure=run('(()=>{delete state.en;delete G.nrg;const before=JSON.stringify(G);const preview=enPreviewGrid(state);return !!preview.en&&before===JSON.stringify(G)})()');assert.equal(pure,true);
  assert.equal(run('enTemplateBlock(3,"USH")'),"State authority only");
  assert.equal(run('enTemplateBlock(7,"USS")'),"State authority only");
  assert.equal(run('enTemplateBlock(3,"SH")'),"");
  const late=run('G.n.q=(2045-2027)*4;enTpl(state)[0][2]');assert.match(late,/2060/);
  assert.equal(run('G.n.q=(2060-2027)*4;enTemplateBlock(0,"SH")'),"No future target year in the supported range");
  run('G.n.q=0;G.off=0;ICH="SH";TTL="Existing work";TXT="Existing text";window.confirm=()=>false;eDraft(0)');
  assert.equal(run('TXT'),"Existing text");
  run('window.confirm=()=>true;eDraft(0)');assert.match(run('TTL'),/Clean Energy Standard Act/);assert.equal(run('DR'),null);
  const view=run('enLawH(state)');assert.match(view,/energy-policy-grid/);assert.match(view,/State drafting jurisdiction/);
});
