import { fracture } from "./fracture.js";
import { Group, MeshPhysicalMaterial } from "three";
import assert from "node:assert/strict";
for (const compact of [true, false]) {
  const group = new Group();
  const H = (x, y) => 0.01 * Math.sin(10 * x) * Math.cos(14 * y);
  const { pieces, set } = fracture(
    group,
    new MeshPhysicalMaterial(),
    [H, H],
    compact,
  );
  assert.equal(pieces.length, 101);
  function state() {
    group.updateMatrixWorld(true);
    return pieces.flatMap(({ obj }) => obj.matrixWorld.toArray());
  }
  const start = state();
  let area = 0;
  for (const { obj } of pieces) {
    const {
      attributes: { position: p, normal: n },
      index,
    } = obj.geometry;
    assert(p.array.every(Number.isFinite) && n.array.every(Number.isFinite));
    for (let j = 0; j < index.count; j += 3) {
      const a = index.getX(j),
        b = index.getX(j + 1),
        c = index.getX(j + 2);
      if (n.getZ(a) > 0)
        area +=
          ((p.getX(b) - p.getX(a)) * (p.getY(c) - p.getY(a)) -
            (p.getY(b) - p.getY(a)) * (p.getX(c) - p.getX(a))) /
          2;
    }
  }
  assert(Math.abs(area - (8 + 2 * 0.564 * (2 + 1.824))) < 0.00001);
  set(0.55, 0);
  const mid = state();
  set(1, 0);
  assert(pieces.every(({ obj, home }) => obj.position.distanceTo(home) > 0.4));
  set(0.55, 0);
  assert.deepEqual(state(), mid);
  set(0, 0);
  assert.deepEqual(state(), start);
  console.log({
    compact,
    area,
    fragments: pieces.length,
    triangles: pieces.reduce((v, k) => v + k.obj.geometry.index.count / 3, 0),
  });
}
