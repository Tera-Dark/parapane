import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCastShadowOffset,
  computeHeroFloatShadow,
  computeIdleTilt,
  computeLayerParallaxXY,
  computeLayerZDepths,
  computeLivingMotionOffset,
  computePointerTilt,
  dampAngle,
} from './parallaxMath';

test('computePointerTilt centers at zero rotation when pointer is at card center', () => {
  const res = computePointerTilt(
    500,
    400,
    { left: 340, top: 150, width: 320, height: 500 },
    false
  );
  assert.equal(res.rotX, 0);
  assert.equal(res.rotY, 0);
  assert.equal(res.pointerX, 50);
  assert.equal(res.pointerY, 50);
});

test('computePointerTilt clamps extremes and applies exploded isometric base angle', () => {
  const standard = computePointerTilt(
    9999,
    -9999,
    { left: 100, top: 100, width: 300, height: 450 },
    false
  );
  assert.equal(standard.rotY, 22);
  assert.equal(standard.rotX, 22);
  assert.equal(standard.pointerX, 100);
  assert.equal(standard.pointerY, 0);

  const exploded = computePointerTilt(
    250,
    325,
    { left: 100, top: 100, width: 300, height: 450 },
    true
  );
  assert.equal(exploded.rotY, -30);
  assert.equal(exploded.rotX, 14);
});

test('computeLayerZDepths maintains sleek 3mm 5-layer acrylic sandwich in normal mode and fans wider when exploded', () => {
  const normal = computeLayerZDepths(1.0, false);
  assert.deepEqual(normal, { l1: -12, l2: -4, l3: 4, l4: 10, l5: 14 });
  assert.ok(normal.l1 < normal.l2 && normal.l2 < normal.l3 && normal.l3 < normal.l4 && normal.l4 < normal.l5);
  assert.ok(normal.l5 - normal.l1 <= 30, 'Normal 3mm card Z-span stays sleek and never looks brick-thick');

  const exploded = computeLayerZDepths(1.0, true);
  assert.ok(exploded.l1 < exploded.l2);
  assert.ok(exploded.l2 < exploded.l3);
  assert.ok(exploded.l3 < exploded.l4);
  assert.ok(exploded.l4 < exploded.l5);
  assert.ok(exploded.l5 - exploded.l1 > normal.l5 - normal.l1);

  const custom = computeLayerZDepths(1.0, false, { l3: 8 });
  assert.equal(custom.l3, 7.6);
});

test('computeLayerParallaxXY applies opposing Atropos counter-parallax across depth planes', () => {
  const xy = computeLayerParallaxXY(-10, 15, 1.2, false);
  assert.ok(xy.l1.x < 0, 'L1 background shifts opposite to positive rotY');
  assert.ok(xy.l2.x < 0 && xy.l2.x > xy.l1.x, 'L2 mid-back shifts moderately opposite');
  assert.ok(xy.l3.x > 0, 'L3 hero shifts forward with tilt');
  assert.ok(xy.l4.x > xy.l3.x, 'L4 foreground accents shift most dramatically inside window');
  assert.ok(xy.l4.x - xy.l1.x > 30, 'Total parallax spread across planes should exceed 30px');
});

test('computeLivingMotionOffset breathes in normal mode and zeroes out when disabled or exploded', () => {
  const active = computeLivingMotionOffset(1.0, true, false);
  assert.ok(Math.abs(active.l2.bobY) > 0);
  assert.ok(Math.abs(active.l4.bobY) > 0);

  const disabled = computeLivingMotionOffset(1.0, false, false);
  assert.equal(disabled.l2.bobY, 0);
  assert.equal(disabled.l3.bobY, 0);
  assert.equal(disabled.l4.bobY, 0);

  const exploded = computeLivingMotionOffset(1.0, true, true);
  assert.equal(exploded.l4.rotDeg, 0);
});

test('dampAngle approaches target monotonically and cast/hero shadows oppose tilt', () => {
  const next = dampAngle(0, 10, 0.1);
  assert.equal(next, 1);

  const shadow = computeCastShadowOffset(10, -10);
  assert.ok(shadow.x > 0);
  assert.ok(shadow.y > 24);

  const heroShadow = computeHeroFloatShadow(10, -10);
  assert.ok(heroShadow.x > 0);
  assert.ok(heroShadow.y > 12);

  const idle = computeIdleTilt(0, false);
  assert.ok(Math.abs(idle.rotY) <= 11);
  assert.ok(Math.abs(idle.rotX) <= 7);
});
