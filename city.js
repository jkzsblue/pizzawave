import * as T from "./three.module.min.js";
const { sin, cos, abs, round, sign } = Math;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function group(parent, x = 0, y = 0, z = 0, a = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = a;
  parent.add(g);
  return g;
}
const cube = new T.BoxGeometry(),
  white = new T.MeshBasicMaterial();
function mesh(parent, geo, mat, x, y, z) {
  let m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function block(parent, x, y, z, w, h, l, c) {
  let m = mesh(parent, cube, white, x, y, z);
  m.scale.set(w, h, l);
  m.userData.color = c;
  return m;
}
// Bake stationary details into a single draw call.
function batch(root) {
  root.updateMatrixWorld(true);
  let all = [];
  root.traverse((m) => {
    if (m.material === white && !m.isInstancedMesh) all.push(m);
  });
  let inst = new T.InstancedMesh(cube, white, all.length);
  all.forEach((m, i) => {
    inst.setMatrixAt(
      i,
      m.matrixWorld.clone().premultiply(root.matrixWorld.clone().invert()),
    );
    inst.setColorAt(i, new T.Color(m.userData.color));
    m.removeFromParent();
  });
  root.add(inst);
}
function texture(w, h, paint) {
  let el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  paint(el.getContext("2d"));
  let t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const plane = new T.PlaneGeometry();
let signs = {};
function signboard(parent, x, y, z, w, h, label, color) {
  let key = label + color;
  signs[key] ??= new T.MeshBasicMaterial({
    map: texture(512, 96, (g) => {
      g.fillStyle = "#120d25";
      g.fillRect(0, 0, 512, 96);
      g.strokeStyle = g.shadowColor = color;
      g.shadowBlur = 14;
      g.lineWidth = 4;
      g.strokeRect(5, 5, 502, 86);
      g.textAlign = "center";
      g.font = "bold 68px monospace";
      g.fillStyle = color;
      for (let i = 0; i < 3; i++) g.fillText(label, 256, 71, 470);
      g.fillStyle = "#fff6df";
      g.fillText(label, 256, 71, 470);
    }),
  });
  let m = mesh(parent, plane, signs[key], x, y, z);
  m.scale.set(w, h, 1);
  return m;
}
const lightMap = texture(128, 128, (g) => {
  let gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.16, "#ffffff77");
  gradient.addColorStop(0.5, "#ffffff18");
  gradient.addColorStop(1, "#ffffff00");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
});
let glows = {};
function glow(parent, x, y, z, c, size) {
  glows[c] ??= new T.SpriteMaterial({
    map: lightMap,
    color: c,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  let s = new T.Sprite(glows[c]);
  parent.add(s);
  s.position.set(x, y, z);
  s.scale.setScalar(size);
}
function city(scene) {
  let blocks = [];
  let seed = 88;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  let pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const pink = "#ff247a",
    cyan = "#29e4ff",
    amber = "#ff9647",
    purple = "#a666ff",
    dark = "#0e1023";
  const colors = [pink, cyan, amber, purple];
  const shop = [
    "VINYL",
    "ARCADE",
    "OPEN 24H",
    "NOODLES",
    "MARKET",
    "LAUNDRY",
    "JAZZ",
    "BOOKS",
    "DINER",
    "HOTEL",
    "COFFEE",
  ];
  for (let i = -96; i <= 96; i += 48) {
    for (let r = 0; r < 2; r++) {
      let lane = group(scene, r ? 0 : i, 0, r ? i : 0, r ? Math.PI / 2 : 0);
      for (let j = -96; j < 96; j += 48) {
        for (let s of [-1, 1]) {
          block(lane, s * 0.115, 0.016, j + 24, 0.075, 0.01, 28, "#f6aa54");
          block(lane, s * 5.9, 0.016, j + 24, 0.12, 0.01, 30, "#af9dbb");
          for (let m = 0; m < 10; m++)
            block(
              lane,
              m * 1.17 - 5.3,
              0.02,
              j + s * 8,
              0.57,
              0.01,
              2,
              "#938ca8",
            );
        }
      }
    }
  }
  for (let x of [-72, -24, 24, 72])
    for (let z of [-72, -24, 24, 72]) {
      let base = group(scene, x, 0, z);
      blocks.push(base);
      block(base, 0, 0.06, 0, 35, 0.12, 35, "#34304b");
      for (let a = 0; a < 4; a++) {
        let side = group(base, 0, 0, 0, (a * Math.PI) / 2);
        block(side, 0, 0.14, 17.45, 35, 0.08, 0.13, "#71607d");
        for (let j = -16; j < 17; j += 2)
          block(side, j, 0.124, 16, 0.045, 0.008, 2.8, "#18172d");
        for (let j of [-12, 12]) {
          block(side, j, 2.9, 16.9, 0.14, 5.8, 0.14, dark);
          block(side, j, 5.8, 17.6, 0.13, 0.14, 1.55, dark);
          block(side, j, 5.72, 18.34, 0.54, 0.14, 0.6, "#ffe4a1");
          glow(side, j, 5.55, 18.34, amber, 4);
          block(side, j, 0.51, 16.9, 0.33, 1, 0.33, dark);
        }
        for (let j of [-9.65, 0, 9.65]) {
          let special = a === 3 && x === 24 && j === 0 && z === 24;
          let color = special ? pink : pick(colors),
            label = special ? "PIZZA WAVE" : pick(shop);
          if (
            (!j && a === 1 && x === -24 && z === 24) ||
            (j === -9.65 && a === 1 && x === -24 && z === -24)
          ) {
            label = "MOI BOI";
            color = "#ffb020";
          }
          if (!j && a === 3 && x === 24 && z === -24) label = "OLIVE APTS";
          if (!j && a === 1 && x === 24 && z === -72) label = "CLUB 12";
          if (!j && a === 3 && x === -24 && z === -24) label = "THE KEEP";
          let store = group(side, j, 0, 14.56);
          if (label === "MOI BOI")
            signboard(store, 0, 5.2, 0.22, 8, 0.9, "CHICKEN SANDWICHES", color);
          block(store, 0, 2, 0, 9.6, 4, 0.2, dark);
          block(
            store,
            0,
            1.65,
            0.13,
            8.9,
            2.85,
            0.1,
            special
              ? "#ffbc62"
              : pick(["#91455e", "#ff975c", "#377daa", "#51296d", "#c26145"]),
          );
          for (let k = -4; k <= 4; k++)
            block(store, k, 1.65, 0.2, 0.08, 2.9, 0.1, dark);
          for (let k of [0.4, 2.55])
            block(store, 0, k, 0.2, 9, 0.12, 0.1, dark);
          block(store, 0, 1.45, 0.25, 1.8, 2.8, 0.1, "#181830");
          block(store, 0, 1.78, 0.35, 1.4, 1.76, 0.1, "#423554");
          block(store, 0.62, 1.43, 0.46, 0.08, 0.45, 0.05, "#ffdb9b");
          block(store, 0, 3.15, 0.55, 9.6, 0.22, 1.2, "#2b1837");
          block(store, 0, 3.1, 1.18, 9.55, 0.09, 0.07, color);
          signboard(store, 0, 4, 0.22, 8.5, 1.4, label, color);
          glow(store, 0, 3.85, 0.6, color, 7);
          if (j === 0) {
            for (let k = 0; k < 5; k++) {
              block(store, -3, 5.7 + 3 * k, 0.8, 4, 0.15, 1.6, dark);
              block(store, -3, 6.6 + 3 * k, 1.55, 4, 0.08, 0.08, dark);
              for (let b = -5; b <= -1; b += 0.5)
                block(store, b, 6.17 + 3 * k, 1.55, 0.05, 1, 0.05, dark);
            }
            let flag = signboard(store, 4.5, 7.3, 1.8, 4.8, 1.1, label, color);
            flag.rotation.set(0, Math.PI / 2, -Math.PI / 2, "YXZ");
            flag.material.side = T.DoubleSide;
          }
        }
      }
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          let h = 6 + Math.floor(rand() * 10),
            b = group(base, u * 9.68, 0, v * 9.68);
          block(
            b,
            0,
            h * 1.5,
            0,
            9.66,
            h * 3,
            9.66,
            pick(["#281933", "#171931", "#221630", "#301c34"]),
          );
          block(b, 0, h * 3, 0, 9.9, 0.43, 9.9, dark);
          if (rand() > 0.6)
            block(b, 0, h * 3 + 0.35, 0, 9.88, 0.1, 9.88, pick(colors));
          for (let a = 0; a < 4; a++) {
            if (![v === 1, u === 1, v === -1, u === -1][a]) continue;
            let f = group(b, 0, 0, 0, (a * Math.PI) / 2);
            for (let row = 2; row < h; row++) {
              for (let col = -3.55; col < 4; col += 2.35) {
                let lit = rand() > 0.56;
                block(
                  f,
                  col,
                  row * 3,
                  4.85,
                  1.34,
                  1.86,
                  0.06,
                  lit
                    ? pick([
                        "#ffa76b",
                        "#ffda98",
                        "#8261bf",
                        "#418cb3",
                        "#ef7999",
                      ])
                    : "#0b1128",
                );
                block(f, col, row * 3 + 0.25, 4.9, 1.4, 0.105, 0.05, dark);
              }
              block(f, 0, row * 3 - 1.1, 4.85, 9.6, 0.18, 0.32, "#171328");
            }
          }
        }
    }
  for (let k = 0; k < 4; k++)
    for (let i = -125; i <= 125; i += 10) {
      let tower = group(scene, 0, 0, 0, (k * Math.PI) / 2);
      let h = 25 + rand() * 58;
      block(tower, i, h / 2, -122, 10, h, 15, "#100e2c");
      for (let y = 3; y < h; y += 3)
        for (let j = -4; j < 5; j += 2)
          if (rand() < 0.5)
            block(tower, i + j, y, -114.4, 1, 1.6, 0.2, pick(colors));
      block(tower, i, h, -122, 10, 0.4, 15, pick(colors));
    }
  blocks.forEach(batch);
  batch(scene);
  return blocks;
}
function vehicle(scene, id) {
  const g = group(scene),
    c = ["#ed401e", "#bcc7de", "#ffb426"][id],
    trim = "#14132a",
    glass = "#1c2449";
  let body = group(g);
  block(body, 0, 0.84, 0, 2.12, 0.97, 4.45, c);
  block(body, 0, 1.72, 0.43, 1.94, 0.87, 3.26, c);
  block(body, 0, 1.73, 0.4, 1.99, 0.73, 3.1, glass);
  block(body, 0, 1.75, 2.07, 1.73, 0.68, 0.04, glass);
  block(body, 0, 2.17, 2.14, 2.02, 0.09, 0.19, trim);
  block(body, 0, 1.45, 2.12, 1.78, 0.06, 0.04, trim);
  block(body, 0, 1.51, 2.15, 0.87, 0.042, 0.04, trim);
  block(body, 0, 0.72, 2.35, 2.16, 0.08, 0.04, trim);
  block(body, 0, 0.45, 2.32, 1.68, 0.1, 0.08, "#59506a");
  for (let s of [-1, 1]) {
    block(body, s * 0.82, 2.25, 0.44, 0.07, 0.09, 3.25, trim);
    block(body, s * 0.99, 1.3, 2.25, 0.08, 0.6, 0.02, "#ff7088");
    block(body, s * 0.79, 0.86, 2.28, 0.3, 0.045, 0.08, "#ffbd70");
  }
  block(body, 0, 1.88, 2.1, 1.67, 0.025, 0.02, "#655693");
  block(body, 0, 2.18, 0.45, 2, 0.09, 3.38, c);
  block(body, 0, 0.59, 2.25, 2.16, 0.27, 0.22, trim);
  block(body, 0, 0.75, 2.35, 1.82, 0.055, 0.05, "#fa8195");
  block(body, 0, 1.19, 2.25, 1.6, 0.12, 0.06, trim);
  block(body, 0, 1.22, 2.3, 0.22, 0.09, 0.05, "#dad4ff");
  for (let s of [-1, 1]) {
    for (let z of [-1.42, 1.42]) {
      block(body, s * 0.93, 0.46, z, 0.39, 0.91, 0.9, "#09091a");
      block(body, s * 1.14, 0.46, z, 0.06, 0.52, 0.53, "#494463");
    }
    for (let z of [-1.07, 0.3, 1.69])
      block(body, s, 1.74, z, 0.06, 0.78, 0.1, trim);
    block(body, s * 1.13, 1.42, -0.97, 0.28, 0.19, 0.23, c);
    block(body, s * 0.84, 1.1, 2.26, 0.4, 0.46, 0.09, "#ff183d");
    block(body, s * 0.84, 1.13, 2.32, 0.35, 0.13, 0.05, "#ffddd4");
    block(body, s * 0.74, 1, -2.24, 0.52, 0.36, 0.08, "#fffcd9");
    glow(body, s * 0.84, 1.1, 2.4, "#ff002e", 2);
    glow(body, s * 0.74, 1, -2.5, "#ffcc89", 2);
  }
  block(body, 0, 2.43, 0.3, 1.55, 0.44, 0.58, "#ffc264");
  signboard(
    body,
    0,
    2.43,
    0.6,
    1.53,
    0.39,
    id === 2 ? "MOI BOI" : "PIZZA WAVE",
    id === 2 ? "#ffb700" : "#ff1255",
  );
  signboard(
    body,
    0,
    0.95,
    2.28,
    0.68,
    0.21,
    ["WINSTON", "CLEM", "CHKN"][id],
    "#35cfff",
  );
  batch(body);
  if (id === 1) body.scale.set(0.94, 0.88, 0.9);
  return g;
}
function walker(scene, id) {
  let g = group(scene),
    c = id ? "#101022" : "#f84a20";
  block(g, 0, 1.09, 0, 0.66, 0.75, 0.38, c);
  block(g, 0, 1.68, 0, 0.47, 0.49, 0.46, "#c77a5a");
  block(g, 0, 1.78, 0.13, 0.49, 0.42, 0.26, "#392433");
  block(g, 0, 1.92, 0, 0.51, 0.23, 0.5, id ? "#291c27" : "#817d98");
  block(g, 0, 1.82, 0, 0.52, 0.13, 0.53, id ? "#3089ef" : "#aaa8be");
  let legs = [];
  for (let s of [-1, 1]) {
    block(g, s * 0.4, 1.1, 0, 0.17, 0.64, 0.3, c);
    let leg = group(g, s * 0.18, 0.75, 0);
    legs.push(leg);
    block(leg, 0, -0.34, 0, 0.26, 0.7, 0.3, id ? "#8ab1df" : "#39253d");
    block(leg, 0, -0.65, -0.07, 0.28, 0.17, 0.46, "#fff2e9");
  }
  let pie = group(g, 0, 1, -0.5);
  block(pie, 0, 0, 0, 0.94, 0.14, 0.86, "#fff1bb");
  signboard(pie, 0, 0.075, 0, 0.82, 0.3, "PIZZA WAVE", "#fe235a").rotation.x =
    -Math.PI / 2;
  g.traverse((m) => {
    if (m.material === white && !m.isInstancedMesh)
      m.material = new T.MeshBasicMaterial({ color: m.userData.color });
  });
  return { g, legs, pie };
}
function stranger(scene, hood) {
  let root = group(scene),
    legs = [];
  let dark = "#070718";
  block(root, 0, 1.16, 0, 0.67, 0.95, 0.42, hood ? dark : "#ffb426");
  block(root, 0, 1.94, 0, 0.58, 0.68, 0.54, hood ? dark : "#bfb9c9");
  if (hood) block(root, 0, 2.29, 0, 0.38, 0.16, 0.39, dark);
  block(root, 0, 1.9, 0.28, 0.39, 0.42, 0.04, "#d5c8cd");
  for (let s of [-1, 1]) {
    block(root, 0.11 * s, 1.97, 0.31, 0.13, 0.13, 0.04, dark);
    if (!hood) block(root, 0.11 * s, 1.97, 0.35, 0.05, 0.05, 0.03, "white");
    block(root, 0.4 * s, 1.16, 0, 0.16, 0.88, 0.29, dark);
    let l = group(root, 0.18 * s, 0.8, 0);
    legs.push(l);
    block(l, 0, -0.39, 0, 0.29, 0.85, 0.35, dark);
  }
  root.traverse((m) => {
    if (m.material === white)
      m.material = new T.MeshBasicMaterial({ color: m.userData.color });
  });
  return { root, legs };
}
function pavement(scene) {
  let target = new T.WebGLRenderTarget(384, 216);
  let mat = new T.ShaderMaterial({
    uniforms: { mirror: { value: target.texture }, wet: { value: 1 } },
    vertexShader: `
 varying vec4 clip; varying vec3 world;
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=clip;}
 `,
    fragmentShader: `
 uniform sampler2D mirror; uniform float wet;
 varying vec4 clip; varying vec3 world;
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 void main(){
 vec2 uv=clip.xy/clip.w*.5+.5;
 float n=hash(floor(world.xz*31.));
 float ripple=hash(floor(world.xz*vec2(6.,23.)));
 uv.y=1.-uv.y+(n-.5)*.027+(ripple-.5)*.047;
 vec3 refl=texture2D(mirror,uv).rgb;
 vec3 col=vec3(.007,.008,.025)+refl*(.13+wet*.47)*(.45+.8*n);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  });
  let road = mesh(scene, plane, mat, 0, 0, 0);
  road.rotation.x = -Math.PI / 2;
  road.scale.setScalar(350);
  let mirror = new T.PerspectiveCamera();
  return (renderer, camera, wet) => {
    mirror.copy(camera);
    mirror.position.y *= -1;
    mirror.rotation.x *= -1;
    mat.uniforms.wet.value = wet;
    road.visible = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    road.visible = true;
    renderer.render(scene, camera);
  };
}
export function create(container) {
  const renderer = new T.WebGLRenderer({ antialias: false }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(66, 1, 0.08, 220);
  container.append(renderer.domElement);
  camera.rotation.order = "YXZ";
  scene.background = new T.Color("#391955");
  scene.fog = new T.FogExp2("#412469", 0.012);
  const blocks = city(scene);
  let drawRoad = pavement(scene),
    cars = [0, 1, 2].map((i) => vehicle(scene, i)),
    people = [0, 1].map((i) => walker(scene, i));
  let marker = group(scene);
  mesh(
    marker,
    new T.ConeGeometry(0.48, 0.76, 4),
    new T.MeshBasicMaterial({ color: "#ff54aa" }),
    0,
    0,
    0,
  ).rotation.z = Math.PI;
  glow(marker, 0, 0, 0, "#ff2288", 3);
  const state = {};
  let id,
    speed = 0,
    walk = 0;
  let intruder = stranger(scene, true),
    runner = stranger(scene, false),
    sprint = null;
  let shadow = mesh(
    scene,
    plane,
    new T.MeshBasicMaterial({
      color: 0x08051b,
      transparent: true,
      opacity: 0.7,
    }),
    0,
    0.04,
    0,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(2.35, 4.75, 1);
  function reset(i) {
    id = i;
    speed = 0;
    sprint = null;
    state.car = state.player = { x: 3, z: 31, a: 0 };
    state.driving = true;
    state.carry = false;
    cars[0].visible = !id;
    cars[1].visible = !!id;
    people.forEach((p) => (p.g.visible = false));
  }
  function toggle() {
    let p = state.player,
      c = state.car;
    if (state.driving) {
      speed = 0;
      state.driving = false;
      let s = c.x - round(c.x / 48) * 48 >= 0 ? 1 : -1;
      state.player = {
        x: c.x + s * 1.9 * cos(c.a),
        z: c.z + s * 1.9 * sin(c.a),
        a: c.a + (s * Math.PI) / 2,
      };
      if (!valid(state.player, 8.95)) state.player = { ...c, z: c.z + 2 };
    } else if (Math.hypot(c.x - p.x, c.z - p.z) < 5) {
      state.driving = true;
      state.player = c;
    }
  }
  function recover() {
    let c = state.car;
    c.x = clamp(round(c.x / 48) * 48, -96, 96);
    c.a = 0;
    speed = 0;
    state.player = c;
    state.driving = true;
  }
  function valid(p, r) {
    return (
      abs(p.x) < 102 &&
      abs(p.z) < 102 &&
      Math.min(
        abs(p.x - round(p.x / 48) * 48),
        abs(p.z - round(p.z / 48) * 48),
      ) < r
    );
  }
  function move(dt, k) {
    let p = state.player,
      drive = state.driving;
    let gas =
      Number(!!(k.KeyW || k.ArrowUp)) - Number(!!(k.KeyS || k.ArrowDown));
    let turn =
      Number(!!(k.KeyD || k.ArrowRight)) - Number(!!(k.KeyA || k.ArrowLeft));
    speed = drive
      ? speed +
        clamp(
          (k.Space ? 0 : gas > 0 ? 17 : gas * 8) - speed,
          -dt * (k.Space ? 35 : 14),
          dt * (speed < 0 ? 16 : 8),
        )
      : gas * 4.6;
    p.a += turn * dt * (drive ? 1.64 : 2.6);
    let v = dt * speed,
      r = drive ? 5.45 : 9;
    let x = p.x + v * sin(p.a),
      z = p.z - v * cos(p.a);
    if (valid({ x, z: p.z }, r)) p.x = x;
    if (valid({ x: p.x, z }, r)) p.z = z;
    walk = gas ? walk + dt * 11 : 0;
  }
  function draw(t, wet, time) {
    if (
      renderer.domElement.clientWidth !== innerWidth ||
      renderer.domElement.clientHeight !== innerHeight
    ) {
      renderer.setPixelRatio(Math.min(1, 960 / innerWidth));
      renderer.setSize(innerWidth, innerHeight);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    }
    let { car: c, player: p, driving, carry } = state;
    let car = cars[id],
      human = people[id];
    shadow.position.set(c.x, 0.04, c.z);
    shadow.rotation.z = -c.a;
    if (t?.[2] === "Tyler" && p.z < 1 && sprint === null) sprint = time;
    let progress = time - sprint;
    runner.root.visible = sprint !== null && progress < 2.5;
    runner.root.position.set(-9 + progress * 7.2, 0.15, -22);
    runner.root.rotation.y = 1.12;
    runner.legs.forEach(
      (l, i) => (l.rotation.x = sin(progress * 17 + i * Math.PI)),
    );
    intruder.root.visible =
      t?.[2] === "Kelton" && Math.hypot(p.x + 55, p.z + 24) > 6;
    intruder.root.position.set(-55, 0.12, -24);
    intruder.root.rotation.y = Math.PI / 2;
    car.position.set(c.x, 0.04, c.z);
    car.rotation.y = -c.a;
    human.g.visible = !driving;
    human.g.position.set(p.x, 0.13, p.z);
    human.g.rotation.y = -p.a;
    human.pie.visible = carry;
    human.legs.forEach(
      (leg, i) => (leg.rotation.x = sin(walk + i * Math.PI) * 0.6),
    );
    cars[2].position.set(50 - ((time * 7) % 148), 0, -50.6);
    cars[2].rotation.y = Math.PI / 2;
    marker.visible = !!t;
    if (t) marker.position.set(t[0], 2.75 + 0.22 * sin(time * 3), t[1]);
    let distance = driving ? 7.8 : 4.6;
    for (let b = 0.5; b <= distance; b += 0.25)
      if (!valid({ x: p.x - b * sin(p.a), z: p.z + b * cos(p.a) }, 9.1)) {
        distance = b - 0.35;
        break;
      }
    let overCar = !driving && Math.hypot(p.x - c.x, p.z - c.z) < 4;
    camera.position.set(
      p.x - distance * sin(p.a),
      driving ? 3.65 : overCar ? 5.35 : 2.62,
      p.z + distance * cos(p.a),
    );
    camera.rotation.set(
      driving ? -0.18 : overCar ? -0.72 : -0.24,
      -p.a,
      0,
      "YXZ",
    );
    for (let block of blocks) {
      let dx = block.position.x - camera.position.x,
        dz = block.position.z - camera.position.z;
      block.visible =
        Math.hypot(dx, dz) < 93 && dx * sin(p.a) - dz * cos(p.a) > -23;
    }
    drawRoad(renderer, camera, wet);
  }
  return {
    state,
    moving: () => speed !== 0,
    reset,
    toggle,
    recover,
    move,
    draw,
  };
}
