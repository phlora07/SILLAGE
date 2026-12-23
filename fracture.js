import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
// Intersect a convex polygon with a half-plane. The same bisectors define
// adjacent fragments, so the two sides always share their resting edges.
function clip(poly, a, b, c) {
  const out = [];
  let prev = poly.at(-1),
    d = prev && a * prev[0] + b * prev[1] - c;
  for (const point of poly) {
    const e = a * point[0] + b * point[1] - c;
    if (e > 0 != d > 0) {
      const t = d / (d - e);
      out.push([
        prev[0] + t * (point[0] - prev[0]),
        prev[1] + t * (point[1] - prev[1]),
      ]);
    }
    if (e <= 0) out.push(point);
    prev = point;
    d = e;
  }
  return out;
}
function cells(w, h, n, m, rand) {
  const sites = [];
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++)
      sites.push([
        w * ((i + 0.09 + 0.82 * rand()) / n - 0.5),
        h * ((j + 0.09 + 0.82 * rand()) / m - 0.5),
      ]);
  return sites.map(([x, y]) => {
    let p = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];
    for (const [u, v] of sites)
      if (x !== u || y !== v)
        p = clip(p, u - x, v - y, (u * u + v * v - x * x - y * y) / 2);
    return { x, y, p };
  });
}
function strips(poly, k, step, visit) {
  const bounds = poly.map((p) => p[k]);
  for (
    let i = Math.floor(Math.min(...bounds) / step);
    i < Math.ceil(Math.max(...bounds) / step);
    i++
  ) {
    const part = clip(
      clip(poly, k - 1, -k, -i * step),
      1 - k,
      k,
      (i + 1) * step,
    );
    if (part.length >= 3) visit(part);
  }
}
// A raised outer surface with a planar inner wall and individually closed cuts.
function shell(poly, x, y, depth, step, H, front) {
  const pos = [],
    norm = [],
    uv = [],
    ids = [],
    lookup = new Map();
  function point(a, b, z, nx, ny, nz, outer = false) {
    const id = pos.length / 3,
      l = Math.hypot(nx, ny, nz);
    pos.push(a - x, b - y, z);
    norm.push(nx / l, ny / l, nz / l);
    uv.push(
      outer && front ? a / 1.26 + 0.5 : -1,
      outer && front ? (b + 0.455) / 0.313 + 0.5 : -1,
    );
    return id;
  }
  function vertex([a, b]) {
    const k = Math.round(a * 1e6) * 3000000 + Math.round(b * 1e6);
    if (!lookup.has(k)) {
      const d = 0.0035;
      lookup.set(
        k,
        point(
          a,
          b,
          H(a, b),
          H(a - d, b) - H(a + d, b),
          H(a, b - d) - H(a, b + d),
          2 * d,
          true,
        ),
      );
    }
    return lookup.get(k);
  }
  function fan(q) {
    for (let j = 2; j < q.length; j++) ids.push(q[0], q[j - 1], q[j]);
  }
  strips(poly, 1, step, (row) =>
    strips(row, 0, step, (col) => fan(col.map(vertex))),
  );
  fan(poly.map(([u, v]) => point(u, v, -depth, 0, 0, -1)).reverse());
  for (let i = 0; i < poly.length; i++) {
    const [a, b] = poly[i],
      [c, d] = poly[(i + 1) % poly.length],
      dx = c - a,
      dy = d - b;
    let prev;
    const ts = [0, 1];
    for (const [v, w] of [
      [a, c],
      [b, d],
    ])
      for (
        let k = Math.floor(Math.min(v, w) / step) + 1;
        k * step < Math.max(v, w);
        k++
      )
        ts.push((k * step - v) / (w - v));
    for (let t of ts.sort((a, b) => a - b)) {
      const u = a + t * dx,
        v = b + t * dy;
      const id = point(u, v, H(u, v), dy, -dx, 0);
      point(u, v, -depth, dy, -dx, 0);
      if (prev !== undefined)
        ids.push(prev, prev + 1, id, id, prev + 1, id + 1);
      prev = id;
    }
  }
  const g = new T.BufferGeometry();
  for (const [name, arr, size] of [
    ["position", pos, 3],
    ["normal", norm, 3],
    ["uv", uv, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(arr, size));
  g.setIndex(ids);
  return g;
}
export function fracture(root, material, heights, small, batchEnabled = false) {
  let seed = 814;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pieces = [],
    cracks = [];
  // Each panel meets the adjoining panels at its inner shoulder.
  for (const [w, h, z, depth, n, m, rx, ry] of [
    [2, 2, 0.36, 0.078, 6, 6, 0, 0],
    [2, 2, 0.36, 0.078, 5, 5, 0, Math.PI],
    ...[-1, 1].flatMap((sign) => [
      [0.564, 2, 1, 0.088, 2, 5, 0, (sign * Math.PI) / 2],
      [1.824, 0.564, 1, 0.13, 5, 2, (sign * Math.PI) / 2, 0],
    ]),
  ]) {
    const frame = new T.Group();
    frame.rotation.set(rx, ry, 0);
    root.add(frame);
    const front = ry === 0 && rx === 0;
    const H = front ? heights[0] : ry === Math.PI ? heights[1] : () => 0;
    const step = front
      ? 1 / (small ? 125 : 176)
      : ry === Math.PI
        ? 1 / 88
        : 0.15;
    for (const { x, y, p } of cells(w, h, n, m, rand)) {
      const g = shell(p, x, y, depth, step, H, front);
      const obj = new T.Mesh(g, material);
      frame.add(obj);
      const home = new T.Vector3(x, y, z),
        s = Math.hypot(x, y);
      const mid = front && s < 0.32;
      const path = new T.Vector3(
        (x + 0.08) * (1.2 + rand()) + (mid ? 0.35 : 0),
        y * (1 + rand()) + 0.25 * (rand() - 0.5),
        0.44 + rand() * 1.74,
      );
      const spin = new T.Vector3(
        rand() - 0.5,
        rand() - 0.5,
        rand() - 0.5,
      ).multiplyScalar(2.5);
      pieces.push({ obj, home, path, spin, lag: rand() * 0.16 });
      if (front)
        p.forEach(([a, b], i) => {
          const [u, v] = p[(i + 1) % p.length];
          if ((a === u && Math.abs(a) === 1) || (b === v && Math.abs(b) === 1))
            return;
          for (let j = 0; j < 20; j++) {
            const pair = [j, j + 1].map((k) => [
              a + ((u - a) * k) / 20,
              b + ((v - b) * k) / 20,
            ]);
            cracks.push({
              dist: Math.hypot(pair[0][0] + 0.26, pair[0][1] - 0.14),
              points: pair.flatMap(([x, y]) => [x, y, z + H(x, y) + 0.003]),
            });
          }
        });
    }
  }
  const lines = new T.BufferGeometry();
  lines.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      cracks.sort((a, b) => a.dist - b.dist).flatMap((c) => c.points),
      3,
    ),
  );
  const fractures = new T.LineSegments(
    lines,
    new T.LineBasicMaterial({ color: 0xc9e3ec }),
  );
  root.add(fractures);
  // Bake the identical triangles, normals and UVs into bottle space at rest.
  // This avoids per-vertex transform texture lookups and works without multi-draw.
  const intact = new T.Mesh(
    mergeGeometries(
      pieces.map(({ obj, home }) => {
        obj.parent.updateMatrix();
        return obj.geometry
          .clone()
          .translate(home.x, home.y, home.z)
          .applyMatrix4(obj.parent.matrix);
      }),
    ),
    material,
  );
  root.add(intact);
  let batch;
  if (batchEnabled) {
    const vertices = pieces.reduce(
      (n, { obj }) => n + obj.geometry.attributes.position.count,
      0,
    );
    const indices = pieces.reduce(
      (n, { obj }) => n + obj.geometry.index.count,
      0,
    );
    batch = new T.BatchedMesh(pieces.length, vertices, indices, material);
    batch.frustumCulled = false;
    batch.sortObjects = false;
    for (const piece of pieces) {
      const { obj } = piece;
      piece.slot = batch.addInstance(batch.addGeometry(obj.geometry));
      piece.frame = obj.parent;
      piece.frame.updateMatrix();
      obj.removeFromParent();
      obj.geometry.dispose();
      obj.geometry = null;
    }
    root.add(batch);
  }
  const combined = new T.Matrix4();
  let previous = -1;
  function set(amount, progress) {
    lines.setDrawRange(0, Math.floor(progress * cracks.length) * 2);
    fractures.visible = progress > 0;
    if (previous === amount) return;
    previous = amount;
    intact.visible = amount === 0;
    if (batch) batch.visible = !intact.visible;
    for (const { obj, home, path, spin, lag, frame, slot } of pieces) {
      if (!batch) obj.visible = !intact.visible;
      const u = Math.max(0, (amount - lag) / (1 - lag));
      obj.position.copy(home).addScaledVector(path, u);
      obj.rotation.set(spin.x * u, spin.y * u, spin.z * u);
      if (batch) {
        obj.updateMatrix();
        batch.setMatrixAt(
          slot,
          combined.multiplyMatrices(frame.matrix, obj.matrix),
        );
      }
    }
  }
  set(0, 0);
  return { set, pieces, batch, intact };
}
