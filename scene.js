import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { frameBudget } from "./performance.js";
import { fracture } from "./fracture";
import * as T from "three";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function film(el) {
  const canvas = el.querySelector("canvas"),
    small = innerWidth < 750,
    reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (
    !canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    })
  ) {
    el.classList.add("static");
    return;
  }
  const r = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    }),
    s = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 1, 0.008, 60),
    b = new T.Group(),
    cap = new T.Group();
  // A software GL implementation cannot keep up with queued interpolation frames.
  const gl = r.getContext(),
    info = gl.getExtension("WEBGL_debug_renderer_info");
  const cpuRaster =
    info &&
    /swiftshader|llvmpipe|software/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    );
  s.add(b);
  b.add(cap);
  const budget = frameBudget(r, canvas, cpuRaster);
  const copies = [...el.querySelectorAll(".copy")];
  const visibility = copies.map(() => -1);
  let studio = -1;
  const hasMultiDraw = r.extensions.has("WEBGL_multi_draw");
  r.transmissionResolutionScale = 0.45;
  const pm = new T.PMREMGenerator(r),
    room = new T.Scene();
  room.background = new T.Color(0x18202d);
  for (const [x, y, z, w, h, a] of [
    [-4, 1, 3, 1.65, 8, 4],
    [-2.7, 0, 4, 0.14, 6, 8],
    [1, 3, 4, 3, 0.18, 3],
    [4, -1, -1, 0.84, 5, 2],
    [4, 1, 2, 0.48, 7, 9],
    [0, 5, 0, 6, 2, 3],
    [-3, 1, -4, 2, 7, 6],
    [3, -1, -4, 0.4, 7, 12],
    [0, -4, 2, 5, 0.45, 2],
    [-1, 1, 5, 0.25, 6, 2],
  ]) {
    let panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(a * 0.8, a * 0.94, a) }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const env = pm.fromScene(room, 0.015, 0.1, 20, { size: small ? 64 : 128 });
  s.environment = env.texture;
  room.children.forEach((o) => {
    o.geometry.dispose();
    o.material.dispose();
  });
  pm.dispose();
  const mat = (color, metalness, roughness, extra = {}) =>
    new T.MeshPhysicalMaterial({ color, metalness, roughness, ...extra });
  const gold = mat(0xf3cb8b, 0.94, 0.19),
    blue = mat(0x00536c, 0.78, 0.22, { clearcoat: 1 }),
    glass = mat(0x007382, 0.32, 0.113, {
      clearcoat: 1,
      ior: 1.52,
      transmission: 0.46,
      attenuationColor: new T.Color(0x008c9b),
      attenuationDistance: 1.5,
      thickness: 0.32,
    }),
    rim = mat(0x003448, 0.63, 0.1, { clearcoat: 1 });
  function mesh(g, m, x, y, z, parent = b) {
    let o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }

  const essence = mat(0x74c9ca, 0.02, 0.1, {
    ior: 1.36,
    transmission: 0.83,
    thickness: 0.45,
    clearcoat: 1,
  });
  const liquid = mesh(new T.SphereGeometry(1, 88, 60), essence, 0, 0, 0);
  const suspension = { value: 0 };
  essence.onBeforeCompile = (shader) => {
    shader.uniforms.suspension = suspension;
    shader.fragmentShader =
      "uniform float suspension;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    vec3 fluidNormal=normalize(normal);
    float edge=pow(1.-clamp(dot(fluidNormal,normalize(vViewPosition)),0.,1.),1.8);
    vec3 bend=refract(-normalize(vViewPosition),fluidNormal,.735);
    vec3 refracted=mix(vec3(.067,.25,.32),vec3(.76,.91,.92),smoothstep(-.22,.16,bend.y+.27*bend.x));
    float lobe=exp(-abs(bend.x+.21)*36.);
    outgoingLight=mix(outgoingLight,.42*outgoingLight+refracted*(.74-edge*.55)+vec3(lobe*.4),suspension);
    material.transmissionAlpha=mix(material.transmissionAlpha,1.,suspension);
    #include <opaque_fragment>`,
      );
  };
  const original = liquid.geometry.attributes.position.array.slice();
  const fluidRest = original.map((v, i) => {
    const start = i - (i % 3);
    return (
      v /
      Math.pow(
        Math.pow(original[start] / 0.905, 14) +
          Math.pow(original[start + 1] / 0.844, 14) +
          Math.pow(original[start + 2] / 0.27, 14),
        1 / 14,
      )
    );
  });
  // Store phase coefficients once instead of evaluating three trig functions per vertex per frame.
  const waves = new Float32Array((original.length / 3) * 4);
  for (let i = 0, j = 0; i < original.length; i += 3, j += 4) {
    const a = 5 * original[i],
      b = 4 * original[i + 2] + 6 * original[i + 1],
      c = 0.065 * Math.cos(5 * original[i + 1]);
    waves[j] = c * Math.sin(a);
    waves[j + 1] = c * Math.cos(a);
    waves[j + 2] = 0.045 * Math.sin(b);
    waves[j + 3] = 0.045 * Math.cos(b);
  }
  let lastAmount = -1,
    lastDrift = -1;
  const nozzle = new T.Group();
  b.add(nozzle);
  let shell;
  function cyl(rad, h, y, m, parent = b) {
    return mesh(new T.CylinderGeometry(rad, rad, h, 80), m, 0, y, 0, parent);
  }
  cyl(0.345, 0.1, 1.035, gold);
  cyl(0.23, 0.18, 1.14, gold);
  cyl(0.086, 0.17, 1.27, rim);
  const pump = cyl(0.156, 0.24, 1.42, gold);
  const black = mat(0x0b1726, 0.35, 0.32);
  for (const [rad, depth, z, finish] of [
    [0.043, 0.014, 0.156, rim],
    [0.035, 0.013, 0.162, gold],
    [0.015, 0.007, 0.169, black],
  ]) {
    const insert = cyl(rad, depth, 0, finish, pump);
    insert.rotation.x = Math.PI / 2;
    insert.position.z = z;
  }
  for (const y of [1.075, 1.105, 1.198, 1.222])
    mesh(
      new T.TorusGeometry(y < 1.09 ? 0.344 : 0.231, 0.006, 8, 64),
      gold,
      0,
      y,
      0,
    ).rotation.x = Math.PI / 2;
  cyl(0.152, 0.008, 0.12, gold, pump);
  for (const part of [...b.children])
    if (part !== liquid && part !== cap && part !== nozzle) nozzle.add(part);
  const profile = [
    [0.372, 1.125],
    [0.377, 1.1],
    [0.395, 1.088],
    [0.411, 1.091],
    [0.421, 1.109],
    [0.422, 1.848],
    [0.419, 1.867],
    [0.411, 1.875],
    [0.375, 1.875],
    [0.372, 1.125],
  ];
  mesh(
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      96,
    ),
    blue,
    0,
    0,
    0,
    cap,
  );
  for (let [y, rad, h] of [
    [1.89, 0.42, 0.052],
    [1.1, 0.414, 0.021],
    [1.92, 0.32, 0.014],
  ])
    cyl(rad, h, y, gold, cap);
  mesh(new T.SphereGeometry(0.27, 48, 20), gold, 0, 1.92, 0, cap).scale.y =
    0.29;
  // Meander relief on both faces
  let strokes = [];
  function line(x, y, X, Y, w, z) {
    strokes.push([
      (x + X) / 2,
      (y + Y) / 2,
      z,
      Math.abs(X - x) + w,
      Math.abs(Y - y) + w,
      w,
    ]);
  }
  for (let side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      let P = (x, y) =>
          [
            [x, y],
            [y, -x],
            [-x, -y],
            [-y, x],
          ][j],
        z = 0.362 * side;
      for (let d of [0.935, 0.67, 0.642])
        line(...P(-d, d), ...P(d, d), 0.019, z);
      for (let i = 0; i < 4; i++) {
        let path = [
          [-0.06, 0],
          [0.32, 0],
          [0.32, 0.132],
          [0.09, 0.132],
          [0.09, 0.09],
          [0.26, 0.09],
          [0.26, 0.048],
          [0.03, 0.048],
          [0.03, 0.182],
          [0.43, 0.182],
        ].map(([x, y]) => P(x - 0.86 + i * 0.405, y + 0.706));
        path.slice(1).forEach((p, k) => line(...path[k], ...p, 0.038, z));
      }
    }
  // Fine stepped engraving around the central shield
  for (let j = 0; j < 4; j++) {
    const turn = (x, y) =>
      [
        [x, y],
        [y, -x],
        [-x, -y],
        [-y, x],
      ][j];
    for (let i = 0; i < 5; i++) {
      const d = 0.624 - i * 0.018;
      line(...turn(-d, d), ...turn(-0.37, d), 0.009, 0.361);
      line(...turn(-0.37, d), ...turn(-0.37, 0.49), 0.009, 0.361);
      line(...turn(0.37, d), ...turn(d, d), 0.009, 0.361);
    }
  }
  const face = new T.PlaneGeometry(
    1.04,
    0.856,
    small ? 52 : 78,
    small ? 52 : 78,
  );
  let img = new Image();
  img.onload = () => {
    let c = document.createElement("canvas"),
      ctx = c.getContext("2d"),
      p = face.attributes.position;
    c.width = c.height = Math.sqrt(p.count);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    let a = ctx.getImageData(0, 0, c.width, c.height).data;
    if (dead) return;
    for (let i = 0; i < p.count; i++) {
      const h = a[4 * i] / 255,
        radial = p.getX(i) ** 2 + p.getY(i) ** 2;
      p.setZ(i, h * (0.226 - 0.23 * radial));
    }
    face.computeVertexNormals();
    const res = 768;
    c.width = c.height = res;
    ctx.drawImage(img, 0, 0, res, res);
    const head = ctx.getImageData(0, 0, res, res).data;
    ctx.clearRect(0, 0, res, res);
    ctx.fillStyle = "white";
    for (const [x, y, z, w, h] of strokes)
      if (z > 0)
        ctx.fillRect(
          ((1 + x - w / 2) * res) / 2,
          ((1 - y - h / 2) * res) / 2,
          (w * res) / 2,
          (h * res) / 2,
        );
    ctx.filter = "blur(3px)";
    const copy = document.createElement("canvas");
    copy.width = copy.height = res;
    copy.getContext("2d").drawImage(c, 0, 0);
    ctx.clearRect(0, 0, res, res);
    ctx.drawImage(copy, 0, 0);
    const keys = ctx.getImageData(0, 0, res, res).data;
    const height = (front) => (x, y) => {
      const r = Math.max(Math.abs(x), Math.abs(y));
      const ornament =
        keys[
          4 *
            (Math.floor(((1 - y) * res) / 2) * res +
              Math.floor(((1 + x) * res) / 2)) +
            3
        ] || 0;
      const u = x / 1.055 + 0.5,
        v = 0.5 - (y - 0.149) / 0.85;
      let h = 0;
      if (front && u > 0 && u < 1 && v > 0 && v < 1)
        h = head[4 * (Math.floor(v * res) * res + Math.floor(u * res))] / 255;
      return (
        (0.031 * ornament) / 255 +
        h * (0.218 - 0.23 * (x * x + (y - 0.15) ** 2)) -
        0.03 * Math.pow(Math.max(0, (r - 0.948) / 0.052), 2)
      );
    };
    shell = fracture(
      b,
      glass,
      [height(true), height(false)],
      small || cpuRaster,
      hasMultiDraw,
    );
    el.dataset.fragments = shell.pieces.length;
    el.dataset.batch = String(!!shell.batch);
    const crest = mesh(face, gold, 0, 1.927, 0, cap);
    crest.rotation.x = -Math.PI / 2;
    crest.scale.set(0.52, 0.52, 0.45);
    // Keep independently moving pieces separate. Fuse only rigid siblings.
    for (const group of [cap, nozzle, pump]) {
      const parts = group.children.filter(
        (o) =>
          o.isMesh && o.material === gold && !o.children.length && o !== pump,
      );
      if (parts.length < 2) continue;
      const merged = mergeGeometries(
        parts.map((o) => {
          o.updateMatrix();
          return o.geometry.applyMatrix4(o.matrix);
        }),
      );
      group.add(new T.Mesh(merged, gold));
      for (const o of parts) {
        group.remove(o);
        o.geometry.dispose();
      }
    }
    draw();
  };
  img.src = "./head.webp";
  let label = document.createElement("canvas");
  label.width = 1024;
  label.height = 340;
  let ctx = label.getContext("2d");
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe2a2";
  ["VERSACE", "EROS", "EAU DE PARFUM"].forEach((t, i) => {
    ctx.font = ["142px Georgia", "86px Georgia", "67px Arial"][i];
    ctx.letterSpacing = "10px";
    ctx.fillText(t, 512, [121, 218, 310][i]);
  });
  let map = new T.CanvasTexture(label);

  map.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.foil = { value: map };
    shader.vertexShader =
      "varying vec2 engraving;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
   engraving=uv;`,
      );
    shader.fragmentShader =
      "uniform sampler2D foil;varying vec2 engraving;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
   float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
   float beam=pow(abs(sin(vViewPosition.x*2.+vViewPosition.y*.74+normal.y*2.)),4.);
   outgoingLight*=vec3(.62,.85,.85);
   outgoingLight+=vec3(.001,.08,.092)*beam+vec3(.025,.16,.17)*f;
   vec3 bent=refract(-normalize(vViewPosition),normal,.658);
   float glint=pow(abs(sin(8.*bent.x+2.6*bent.y)),9.);
   outgoingLight+=glint*vec3(.22,.37,.45)*(.23+.77*f)*smoothstep(.05,.72,abs(normal.y)+.4*abs(normal.x));
   float mask=texture2D(foil,engraving).a;
   if(engraving.x>0.&&engraving.y>0.&&engraving.x<1.&&engraving.y<1.)
    outgoingLight=mix(outgoingLight,vec3(1.,.72,.31)*(.70+.49*beam),mask);
   #include <opaque_fragment>`,
      );
  };
  // Diffuse contact shadow and long softbox shadow cast onto the studio floor.
  const floor = new T.Group();
  s.add(floor);
  function shadow(w, h, x, z, alpha) {
    const sh = mesh(
      new T.PlaneGeometry(w, h),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { density: { value: alpha } },
        vertexShader: `varying vec2 pixel;void main(){pixel=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 pixel;uniform float density;void main(){vec2 q=abs(pixel);float a=exp(-5.*(pow(q.x,4.)+q.y*q.y));gl_FragColor=vec4(.032,.086,.14,density*a);}`,
      }),
      x,
      -1.002,
      z,
      floor,
    );
    sh.rotation.x = -Math.PI / 2;
    sh.userData.alpha = alpha;
  }
  shadow(3.2, 1.86, 0, 0, 0.52);
  shadow(6, 4, 0.86, -0.46, 0.17);
  let light = new T.PointLight(0x9edaff, 8);
  s.add(light);
  const water = mat(0xbcd8dd, 0.07, 0.03, {
    transmission: 0.96,
    ior: 1.335,
    thickness: 0.3,
    clearcoat: 1,
  });
  water.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   vec3 V=normalize(vViewPosition),ray=refract(-V,normal,.749);
   float rim=1.-clamp(dot(normal,V),0.,1.);
   float band=smoothstep(-.14,.11,ray.y+.42*ray.x);
   vec3 caustic=mix(vec3(.045,.093,.13),diffuse*.76,band);
   outgoingLight=mix(caustic,outgoingLight,.28+rim*.58)+.6*pow(rim,4.);
   outgoingLight+=vec3(.76,.88,1.)*exp(-abs(rim-.52)*38.);
   material.transmissionAlpha=1.;
   #include <opaque_fragment>`,
    );
  };
  let drops = [0, 1, 2].map((_, i) =>
    mesh(
      new T.SphereGeometry(1, 64, 48),
      i ? water.clone() : water,
      0,
      0,
      0,
      s,
    ),
  );
  drops.forEach((o) => (o.material.onBeforeCompile = water.onBeforeCompile));
  drops[1].material.color.set(0x728c9e);
  drops[2].material.color.set(0xc9bda8);
  let seed = 814;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let count = small || navigator.hardwareConcurrency <= 4 ? 1400 : 3900,
    geo = new T.BufferGeometry(),
    arr = [];
  for (let i = 0; i < count; i++) {
    let a = random() * 6.28,
      d = Math.sqrt(random()) * 0.26;
    arr.push(d * Math.cos(a), d * Math.sin(a), random());
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(arr, 3));
  const u = { t: { value: 0 }, alpha: { value: 0 } };
  let spray = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      vertexShader: `
uniform float t;
void main(){
float seed=fract(position.z*451.);
float age=max(0.,t-.11*seed);
float drag=3.6+1.4*seed;
float d=(.38+position.z*2.85)*(1.-exp(-drag*age));
vec4 p=modelViewMatrix*vec4(position.x*d,position.y*d-.125*age*age*(.5+seed),d,1.);
gl_Position=projectionMatrix*p;
gl_PointSize=step(.0001,age)*clamp((.85+seed*seed*3.)/max(.01,-p.z),1.,45.);
}`,
      fragmentShader: `
uniform float alpha;
void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.) discard;
float l=pow(max(0.,dot(vec3(q,sqrt(1.-d*d)),normalize(vec3(-.4,-.6,.6)))),16.);
gl_FragColor=vec4(.09,.18,.27,alpha*(.27+.54*d*d+l)*(1.-smoothstep(.85,1.,d)));}`,
    }),
  );
  spray.frustumCulled = false;
  s.add(spray);
  let p = 0,
    dead = false;

  const ease = (a, h) => T.MathUtils.smoothstep(p, a, h),
    windowed = (a, h, c, d) => ease(a, h) - ease(c, d);
  let inView = true;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) draw();
  });
  observer.observe(canvas);
  let pending = 0;
  function draw() {
    if (!pending && !dead && shell) {
      pending = true;
      // Run after GSAP updates the playhead, in the same display tick.
      gsap.ticker.add(flush);
    }
  }
  function flush() {
    gsap.ticker.remove(flush);
    paint(performance.now());
  }
  function paint(now) {
    pending = 0;
    if (dead || !shell || document.hidden || !inView) return;
    budget.sample(now);
    const ar = cam.aspect,
      mobile = ar < 0.92;
    const intro = 1 - ease(0, 8),
      out = ease(97, 100),
      orb = ease(8, 23);
    const separated = windowed(26, 36, 45, 59),
      drift = ease(32, 49),
      inside = windowed(34, 40, 43, 54);
    const top = windowed(59, 64, 83, 86),
      macro = windowed(69, 71, 82, 85);
    const portrait = windowed(85, 88, 93, 97);
    const a = orb * 2 * Math.PI;
    const orbitWeight = Math.sin(orb * Math.PI);
    const angle =
      (reduced ? 0 : a) +
      0.31 * intro +
      0.28 * windowed(25, 34, 48, 57) +
      inside * (0.8 * drift - 0.53) +
      top * (1.14 + 0.26 * macro) +
      portrait * (ease(86, 94) - 0.5) * 0.37;
    const base = mobile ? Math.max(7, 4.27 / ar) : 6.65;
    let radius =
      base + ((mobile ? 12.4 : Math.max(7.85, 9.5 / ar)) - base) * intro;
    radius +=
      orbitWeight * (0.52 * Math.cos(2 * a) - 0.28) +
      separated * (mobile ? 3.5 : 1.65);
    radius = T.MathUtils.lerp(radius, 2.52 - 0.76 * drift, inside);
    radius = T.MathUtils.lerp(radius, mobile ? 2.45 : 2.08, top);
    radius = T.MathUtils.lerp(radius, mobile ? 0.59 : 0.43, macro);
    radius = T.MathUtils.lerp(radius, mobile ? 4.65 : 2.73, portrait);
    radius += 1.2 * ease(94, 98);
    const focus = new T.Vector3(
      (drift - 0.5) * 0.86 * inside,
      0.47 + 0.91 * top - 0.321 * portrait - 0.27 * inside,
      inside * 0.68 +
        top * (mobile ? 0.26 : 0.67) +
        macro * ((mobile ? 1.06 : 0.65) + 1.2 * ease(69, 83)),
    );
    cam.position.set(
      focus.x + Math.sin(angle) * radius,
      focus.y +
        0.56 * intro +
        orbitWeight * (0.84 * Math.sin(a) - 0.22) +
        inside * 0.48,
      focus.z + Math.cos(angle) * radius,
    );
    cam.lookAt(focus);
    const offset = mobile
      ? 0
      : 0.179 * intro +
        0.206 * portrait +
        (0.19 - 0.38 * windowed(73, 75, 78, 80)) * macro;
    cam.setViewOffset(
      ar * 1000,
      1000,
      -offset * ar * 1000,
      mobile ? -64 * intro + 157 * (portrait + macro) : intro * 13,
      ar * 1000,
      1000,
    );
    b.position.y = out * 5;
    const spread = separated * (1 + 0.064 * drift);
    shell.set(spread, windowed(23, 26, 26, 27));
    cap.position.set(
      -1.22 * separated,
      1.27 * separated + 3.1 * windowed(60, 64, 94, 97),
      separated * 0.5,
    );
    cap.rotation.z = 0.68 * separated;
    nozzle.position.set(0.9 * separated, 0.62 * separated, 0.18 * separated);
    nozzle.rotation.z = -0.21 * separated;
    pump.position.y = 1.42 - 0.076 * windowed(64, 65.6, 67, 69);
    suspension.value = separated;
    if (lastAmount !== separated || lastDrift !== drift) {
      lastAmount = separated;
      lastDrift = drift;
      const attr = liquid.geometry.attributes.position;
      const c4 = Math.cos(drift * 4),
        s4 = Math.sin(drift * 4),
        c2 = Math.cos(drift * 2),
        s2 = Math.sin(drift * 2);
      for (let i = 0; i < attr.count; i++) {
        const j = 3 * i,
          x = original[j],
          y = original[j + 1],
          z = original[j + 2],
          k = separated;
        const q = 4 * i;
        const rr =
          0.58 +
          waves[q] * c4 +
          waves[q + 1] * s4 +
          waves[q + 2] * c2 +
          waves[q + 3] * s2;
        attr.setXYZ(
          i,
          fluidRest[j] * (1 - k) + k * (x * rr + 0.12 * y * y),
          fluidRest[j + 1] * (1 - k) + k * (y * rr * 1.35 + 0.13),
          fluidRest[j + 2] * (1 - k) + k * z * rr,
        );
      }
      attr.needsUpdate = true;
      liquid.geometry.computeVertexNormals();
    }
    floor.visible = separated < 0.99 && top < 0.8;
    floor.children.forEach(
      (o) =>
        (o.material.uniforms.density.value =
          o.userData.alpha * (1 - separated) * (1 - out)),
    );
    light.position.set(-2 + 3.4 * Math.sin(p * 0.139), 3.12, 3.8);
    spray.position.set(0, pump.position.y, 0.173);
    u.t.value = 0.78 * ease(65, 69) + 0.22 * ease(69, 83);
    u.alpha.value = windowed(65, 65.7, 82, 84);
    spray.visible = u.alpha.value > 0;
    drops.forEach((o, i) => {
      const start = 69 + i * 4.55,
        f = windowed(start, start + 1.6, start + 3.65, start + 4.8);
      o.position.copy(focus);
      o.position.y += 0.012 * Math.sin(p + i);
      o.scale.setScalar(0.002 + (mobile ? 0.041 : 0.068) * f);
      o.scale.y *= 1 + 0.07 * i + 0.025 * Math.cos(p);
      o.rotation.z = 0.4 * Math.cos(p);
      o.visible = f > 0;
    });
    if (studio !== out) {
      studio = out;
      el.style.setProperty("--studio", 1 - out);
    }
    el.classList.toggle("history", portrait > 0.48);
    el.classList.toggle("returning", p >= 97);
    const opacity = [
      1 - ease(0, 5),
      windowed(69.7, 71, 72.8, 73.6),
      windowed(74, 75, 77, 78),
      windowed(78.8, 80, 81.7, 82.6),
      windowed(86, 88, 92, 94),
    ];
    copies.forEach((o, i) => {
      const v = opacity[i];
      if (visibility[i] === v) return;
      visibility[i] = v;
      o.style.opacity = v;
      o.style.visibility = v ? "visible" : "hidden";
    });
    r.render(s, cam);
  }
  let previousWidth = canvas.clientWidth;
  function resize() {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w !== previousWidth && p > 0 && p < 100) {
      const fraction = p / 100;
      ScrollTrigger.refresh();
      scrollTo(0, (el.offsetHeight - h) * fraction);
      p = fraction * 100;
    }
    previousWidth = w;
    cam.aspect = w / h;
    budget.resize(w, h);
    draw();
  }
  resize();
  document.addEventListener("visibilitychange", draw);
  window.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextrestored", resize);
  const playhead = { frame: 0 };
  const track = gsap.to(playhead, {
    frame: 100,
    paused: true,
    duration: 1,
    ease: "none",
    onUpdate() {
      p = playhead.frame;
      draw();
    },
  });
  if (small) ScrollTrigger.config({ ignoreMobileResize: true });
  let st = ScrollTrigger.create({
    animation: track,
    scrub: reduced || cpuRaster ? true : 0.18,
    trigger: el,
    start: "top top",
    end: "bottom bottom",
  });
  return () => {
    dead = true;
    observer.disconnect();
    gsap.ticker.remove(flush);
    budget.dispose();
    shell?.batch?.dispose();
    st.kill();
    track.kill();
    canvas.removeEventListener("webglcontextrestored", resize);

    document.removeEventListener("visibilitychange", draw);
    removeEventListener("resize", resize);
    s.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });

    env.dispose();
    map.dispose();
    r.dispose();
  };
}
