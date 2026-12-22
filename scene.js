import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function film(el) {
  const canvas = el.querySelector("canvas"),
    small = innerWidth < 750,
    reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) {
    el.classList.add("static");
    return;
  }
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }),
    s = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 1, 0.008, 60),
    b = new T.Group(),
    cap = new T.Group();
  s.add(b);
  b.add(cap);
  r.transmissionResolutionScale = 0.45;
  const pm = new T.PMREMGenerator(r),
    room = new T.Scene();
  room.background = new T.Color(0x081324);
  for (const [x, y, z, w, h, a] of [
    [-4, 1, 3, 1.4, 8, 5],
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
  const env = pm.fromScene(room, 0.015, 0.1, 20, { size: 64 });
  s.environment = env.texture;
  room.children.forEach((o) => {
    o.geometry.dispose();
    o.material.dispose();
  });
  pm.dispose();
  const mat = (color, metalness, roughness, extra = {}) =>
    new T.MeshPhysicalMaterial({ color, metalness, roughness, ...extra });
  const gold = mat(0xffce81, 0.88, 0.16),
    blue = mat(0x005671, 0.86, 0.17, { clearcoat: 1 }),
    glass = mat(0x00829a, 0.51, 0.105, {
      clearcoat: 1,
      ior: 1.52,
      transmission: 0.36,
      thickness: 0.32,
    }),
    rim = mat(0x003448, 0.63, 0.1, { clearcoat: 1 });
  // Light concentrated along the thick beveled edges of the glass
  glass.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 modelPoint;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
#include <project_vertex>
#ifdef USE_INSTANCING
modelPoint=(instanceMatrix*vec4(position,1.)).xyz;
#else
modelPoint=position;
#endif`,
      );
    shader.fragmentShader =
      "varying vec3 modelPoint;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
float edge=max(abs(modelPoint.x),abs(modelPoint.y));
float stripe=exp(-pow(abs(edge-.92)*35.,2.));
float caustic=pow(max(0.,cos(4.*modelPoint.x-2.*modelPoint.y+vViewPosition.x)),3.);
float glow=(.22+caustic)*(.05+.18*stripe+.08*smoothstep(.35,.65,edge));
outgoingLight+=glow*vec3(.005,.63,.84);
#include <opaque_fragment>`,
      );
  };
  function mesh(g, m, x, y, z, parent = b) {
    let o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function box(w, h, d, m, z) {
    return mesh(new RoundedBoxGeometry(w, h, d, 5, 0.085), m, 0, 0, z);
  }
  box(2, 2, 0.72, glass, 0);
  box(
    1.86,
    1.82,
    0.56,
    mat(0x004c60, 0.55, 0.18, {
      ior: 1.36,
      transmission: 0.15,
      thickness: 0.4,
    }),
    0,
  );
  function cyl(rad, h, y, m, parent = b) {
    return mesh(new T.CylinderGeometry(rad, rad, h, 80), m, 0, y, 0, parent);
  }
  cyl(0.345, 0.1, 1.035, gold);
  cyl(0.23, 0.18, 1.14, gold);
  cyl(0.086, 0.17, 1.27, rim);
  const pump = cyl(0.156, 0.24, 1.42, gold);
  mesh(new T.SphereGeometry(0.032), rim, 0, 0, 0.15, pump);
  cyl(0.418, 0.78, 1.49, blue, cap);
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
        z = 0.359 * side;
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
        path.slice(1).forEach((p, k) => line(...path[k], ...p, 0.032, z));
      }
    }
  const keys = new T.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 2, 0.19),
    glass,
    strokes.length,
  );
  strokes.forEach(([x, y, z, w, h, d], i) =>
    keys.setMatrixAt(
      i,
      new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
    ),
  );
  b.add(keys);
  const face = new T.PlaneGeometry(
    1.06,
    0.88,
    small ? 96 : 160,
    small ? 96 : 160,
  );
  let img = new Image();
  img.onload = () => {
    let c = document.createElement("canvas"),
      ctx = c.getContext("2d"),
      p = face.attributes.position;
    c.width = c.height = Math.sqrt(p.count);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    let a = ctx.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < p.count; i++) p.setZ(i, a[4 * i] / 1280);
    face.computeVertexNormals();
    mesh(face, glass, 0, 0.182, 0.358);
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
  mesh(
    new T.PlaneGeometry(1.22, 0.355),
    new T.MeshBasicMaterial({ map, transparent: true }),
    0,
    -0.445,
    0.382,
  ).renderOrder = 3;
  let light = new T.PointLight(0x9edaff, 8);
  s.add(light);
  const water = mat(0xdde3ea, 0.07, 0.03, {
    transmission: 0.96,
    ior: 1.335,
    thickness: 0.3,
    clearcoat: 1,
  });
  const backdrop = new T.TextureLoader().load("./sea.webp", () => draw());
  backdrop.colorSpace = T.SRGBColorSpace;
  water.onBeforeCompile = (sh) => {
    sh.uniforms.backdrop = { value: backdrop };
    sh.fragmentShader =
      "uniform sampler2D backdrop;\n" +
      sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
vec3 ray=refract(-normalize(vViewPosition),normal,0.749);
vec2 coord=clamp(vec2(.69,.54)+ray.xy*1.08,.002,.998);
float fresnel=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
vec3 refracted=texture2D(backdrop,coord).rgb*diffuse*1.55;
outgoingLight=mix(refracted,outgoingLight,.16+fresnel*.75)+vec3(.32,.44,.52)*pow(fresnel,3.);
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
  drops[1].material.color.set(0x5d768f);
  drops[2].material.color.set(0xc9bda8);
  let count = small || navigator.hardwareConcurrency <= 4 ? 1400 : 3900,
    geo = new T.BufferGeometry(),
    arr = [];
  for (let i = 0; i < count; i++) {
    let a = Math.random() * 6.28,
      d = Math.sqrt(Math.random()) * 0.26;
    arr.push(d * Math.cos(a), d * Math.sin(a), Math.random());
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
float d=t*(.28+position.z*2.7);
vec4 p=modelViewMatrix*vec4(position.x*d,position.y*d-.032*d*d,d,1.);
gl_Position=projectionMatrix*p;
gl_PointSize=clamp((.5+fract(position.z*451.)*2.)/-p.z,1.,40.);
}`,
      fragmentShader: `
uniform float alpha;
void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.) discard;
float l=pow(max(0.,dot(vec3(q,sqrt(1.-d*d)),normalize(vec3(-.4,-.6,.6)))),16.);
gl_FragColor=vec4(.76,.89,1.,alpha*(.18+.46*d*d+l));}`,
    }),
  );
  spray.frustumCulled = false;
  s.add(spray);
  let p = 0,
    dead = false;
  const orbitEase = gsap.parseEase("power1.inOut");
  const ease = (a, h) => T.MathUtils.smoothstep(p, a, h),
    windowed = (a, h, c, d) => ease(a, h) - ease(c, d);
  function draw() {
    if (dead) return;
    let mobile = cam.aspect < 0.94,
      intro = 1 - ease(0, 12) + ease(90, 95),
      orbit = orbitEase(T.MathUtils.clamp((p - 12) / 18, 0, 1)) * Math.PI * 2,
      zoom = windowed(30, 38, 68, 78),
      macro = windowed(42, 47, 68, 76),
      logo = windowed(78, 82, 89, 94),
      end = ease(97, 100);
    let angle =
      (reduced ? 0 : orbit) +
      0.35 * intro +
      zoom * (1.18 + (0.22 + 0.1 * Math.sin(p * 0.45)) * macro) +
      logo * (ease(80, 90) - 0.5) * 0.36;
    let radius =
      (mobile ? 6.2 : 5.88) +
      (mobile ? 5.8 : 1.78) * intro -
      zoom * (mobile ? 3.8 : 3.91) -
      macro * (mobile ? 1.91 : 1.59) -
      logo * (mobile ? 1.5 : 3.26);
    if (mobile)
      radius +=
        Math.max(0, 4.4 / cam.aspect - 6.2) *
        (1 - intro) *
        (1 - zoom) *
        (1 - logo);
    let z =
      zoom *
      ((mobile ? 0.29 : 0.69) +
        macro * ((mobile ? 1.01 : 0.61) + 1.28 * ease(45, 69)));
    let y = 0.46 + 0.92 * zoom - 0.32 * logo;
    cam.position.set(
      Math.sin(angle) * radius,
      y + 0.29 * intro,
      z + Math.cos(angle) * radius,
    );
    cam.lookAt(0, y, z);
    cam.setViewOffset(
      1000,
      1000,
      mobile
        ? 0
        : -215 * intro -
            210 * logo -
            (190 - 380 * windowed(51, 55, 59, 63)) * macro,
      mobile ? -166 * intro + 196 * (logo + macro) : -28 * intro,
      1000,
      1000,
    );
    cam.aspect = canvas.clientWidth / canvas.clientHeight;
    cam.updateProjectionMatrix();
    b.rotation.z = -0.155 * intro;
    b.position.y = -5 * end;
    cap.position.y = 3 * windowed(32, 37, 90, 95);
    pump.position.y = 1.42 - 0.075 * windowed(37, 39, 42, 45);
    light.position.set(-2 + 4 * Math.sin(p * 0.2), 2.7, 3);
    spray.position.set(0, pump.position.y, 0.18);
    u.t.value = 1 - Math.pow(1 - ease(38, 48), 4);
    u.alpha.value = windowed(38, 39, 68, 76);
    drops.forEach((o, i) => {
      let f = windowed(43 + i * 7.9, 47 + i * 7.9, 51 + i * 7.9, 54 + i * 7.9);
      o.position.set(0.01 * Math.sin(p), 1.38, z + 0.01 + (i - 1) * 0.014);
      o.scale.setScalar(0.003 + (mobile ? 0.035 : 0.058) * f);
      o.scale.y *= 1 + i * 0.09;
      o.rotation.z = Math.sin(p * 0.3) * 0.32;
      o.visible = macro > 0 && f > 0;
    });
    el.style.setProperty("--out", ease(98, 100));
    el.classList.toggle("heritage", logo > 0.5);
    el.classList.toggle("playing", p > 8 && p < 92);
    let n = [12, 30, 43, 68, 78, 90].filter((v) => p >= v).length;
    el.querySelectorAll(".rail button").forEach((a, i) =>
      a.classList.toggle("active", n === i),
    );
    el.querySelectorAll(".copy").forEach((a, i) => {
      let v = [
        1 - ease(0, 8),
        windowed(44, 47, 51, 53),
        windowed(53, 55, 59, 61),
        windowed(61, 63, 67, 69),
        windowed(79, 82, 89, 91),
        windowed(91, 95, 97, 100),
      ][i];
      a.style.opacity = v;
      a.style.visibility = v ? "visible" : "hidden";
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
    r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.35 : 1.6));
    r.setSize(w, h, false);
    draw();
  }
  resize();
  window.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextrestored", resize);
  let st = ScrollTrigger.create({
    trigger: el,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => {
      p = self.progress * 100;
      draw();
    },
  });
  return () => {
    dead = true;
    st.kill();
    removeEventListener("resize", resize);
    s.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    backdrop.dispose();
    env.dispose();
    map.dispose();
    r.dispose();
  };
}
