import { fracture } from "./fracture.js";
import { frameBudget } from "./performance.js";
import * as T from "three";
import assert from "node:assert/strict";
const create = (batch) =>
  fracture(
    new T.Group(),
    new T.MeshPhysicalMaterial(),
    [() => 0, () => 0],
    true,
    batch,
  );
const plain = create(false),
  packed = create(true),
  matrix = new T.Matrix4();
assert.equal(packed.pieces.length, 101);
for (const value of [0, 0.5, 1, 0.65, 0]) {
  plain.set(value, 0);
  packed.set(value, 0);
  plain.pieces.forEach(({ obj }, i) => {
    obj.updateWorldMatrix(true, false);
    packed.batch.getMatrixAt(i, matrix);
    assert.ok(
      matrix.elements.every(
        (v, k) => Math.abs(v - obj.matrixWorld.elements[k]) < 1e-6,
      ),
    );
  });
}
global.location = { search: "" };
global.innerWidth = 390;
global.devicePixelRatio = 2;
let ratio;
const budget = frameBudget(
  {
    setDrawingBufferSize(w, h, r) {
      ratio = r;
    },
  },
  null,
  false,
);
budget.resize(390, 844);
const initial = ratio;
let now = 0;
for (let i = 0; i < 10; i++) budget.sample((now += 25));
const low = ratio;
assert.equal(low, 1.35);
for (let i = 0; i < 160; i++) budget.sample((now += 16));
assert.equal(ratio, initial);
console.log("505 matrices OK. Fixed quality OK", initial, low, ratio);
// Confirm a single draw at rest, including the no-multi-draw path.
for(const shell of [plain,packed]){
  const root=shell.intact.parent
  const meshCount=()=>{
    let n=0
    root.traverseVisible(o=>{if(o.isMesh)n++})
    return n
  }
  assert.equal(meshCount(),1)
  assert.equal(shell.intact.geometry.index.count,plain.pieces.reduce((n,{obj})=>n+obj.geometry.index.count,0))
  const pos=shell.intact.geometry.attributes.position
  let offset=0
  const a=new T.Vector3(), b=new T.Vector3()
  for(const {obj} of plain.pieces){
    const src=obj.geometry.attributes.position
    for(let i=0;i<src.count;i++){
      a.fromBufferAttribute(src,i).applyMatrix4(obj.matrixWorld)
      b.fromBufferAttribute(pos,offset++)
      assert.ok(a.distanceTo(b)<1e-6)
    }
  }
  shell.set(.4,0)
  assert.equal(meshCount(),shell.batch?1:101)
  assert.equal(shell.intact.visible,false)
  shell.set(0,0)
  assert.equal(meshCount(),1)
  console.log(offset,"vertices match, restored in one mesh")
}
