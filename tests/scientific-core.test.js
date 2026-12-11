'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../scientific-core.cjs');

test('water density interpolates at tabulated temperatures',()=>{
  assert.equal(core.waterDensity(20),0.99820);
  assert.equal(core.waterDensity(0),0.99984);
  assert.equal(core.waterDensity(40),0.99221);
  assert.ok(Math.abs(core.waterDensity(22.5)-((0.99820+0.99704)/2))<1e-10);
});
test('invalid temperature is rejected rather than clamped',()=>{
  for (const t of [-0.1,40.1,NaN,Infinity]) assert.equal(core.waterDensity(t),null);
});
test('known synthetic example returns expected SG near 2.65',()=>{
  const sg=core.sgFromWeights(10,6.23,0,20);
  assert.ok(Math.abs(sg-2.65)<0.01, 'SG should be close to 2.65');
});
test('thread correction is subtracted from apparent water mass',()=>{
  const corrected=core.sgFromWeights(10,6.25,0.02,20);
  const noCorrection=core.sgFromWeights(10,6.25,0,20);
  assert.ok(corrected<noCorrection);
});
test('rejects zero, negative, impossible, and non-finite readings',()=>{
  const bad=[[0,1,0,20],[-1,1,0,20],[10,10,0,20],[10,0,0.1,20],[10,1,-0.1,20],[10,1,0,41],[10,NaN,0,20],[10,1,0,Infinity]];
  for (const args of bad) assert.equal(core.sgFromWeights(...args),null,JSON.stringify(args));
});
test('same units are required; scale invariance is preserved for same-unit weights',()=>{
  const a=core.sgFromWeights(10,6.25,0.02,20);
  const b=core.sgFromWeights(10000,6250,20,20);
  assert.ok(Math.abs(a-b)<1e-12);
});

test('jewelry composition separates crystal and metal mass in grams',()=>{
  const r=core.jewelryComposition(10,8,0,20,1,2.65,'g');
  assert.ok(r);
  assert.equal(r.crystalMassG,1);
  assert.equal(r.metalMassG,9);
  assert.ok(r.totalVolume>0 && r.crystalVolume>0 && r.metalVolume>0);
  assert.ok(r.metalSG>0);
});
test('jewelry composition converts carats to grams',()=>{
  const r=core.jewelryComposition(10,8,0,20,5,2.65,'ct');
  assert.ok(r);
  assert.equal(r.crystalMassG,1);
  assert.equal(r.metalMassG,9);
});
test('jewelry composition rejects impossible crystal mass and volume',()=>{
  assert.equal(core.jewelryComposition(10,8,0,20,60,2.65,'ct'),null);
  assert.equal(core.jewelryComposition(10,9.9,0,20,2,2.65,'g'),null);
  assert.equal(core.jewelryComposition(10,8,0,20,1,0,'g'),null);
});
