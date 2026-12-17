import * as T from "./three.module.min.js";

export const length = 5400;
export const exit = [0, -100, "Moonrise Hwy", "Drive north under the sign"];
export const overlooks = [
  "Pine Hollow",
  "Mirror Lake",
  "Violet Pass",
  "Juniper Lodge",
  "Starfall Ridge",
  "City descent",
];
const { sin, cos } = Math;
// Long bends and rolling grades. All roadside geometry uses the same centerline.
const x = (s) => 46 * sin(s / 109) + 14 * sin(s / 47);
const y = (s) => 8 * sin(s / 157) + 2.2 * cos(s / 53);
const heading = (s) => Math.atan((x(s + 1) - x(s - 1)) / 2);
const grade = (s) => Math.atan((y(s + 1) - y(s - 1)) / 2);
const dark = "#171730";
export function createHighway({
  block,
  group,
  glow,
  signboard,
  batch,
  vehicle,
}) {
  const scene = new T.Scene();
  const sky = new T.TextureLoader().load("./ridge.png");
  sky.colorSpace = T.SRGBColorSpace;
  scene.background = sky;
  scene.fog = new T.Fog("#643d85", 35, 215);
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 245);
  const cars = [vehicle(scene, 0), vehicle(scene, 1)];
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2.45, 4.85),
    new T.MeshBasicMaterial({ color: "#17122f" }),
  );
  scene.add(shadow);
  const sectors = [];
  let seed = 53;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cone = new T.ConeGeometry(1, 1, 7);
  const crownMaterial = new T.MeshBasicMaterial();
  let trees = [];
  function pine(root, u, s, h) {
    const tree = group(root, x(s) + u, y(s) - 2, -s);
    block(tree, 0, h * 0.3, 0, 0.46, h * 0.6, 0.46, "#20182f");
    for (let i = 0; i < 4; i++) {
      const w = h * (0.24 - i * 0.043);
      const m = new T.Object3D();
      m.position.set(x(s) + u, y(s) - 2 + h * (0.35 + i * 0.17), -s);
      m.scale.set(w, h * 0.47, w);
      m.rotation.y = rand() * 3;
      m.updateMatrix();
      trees.push([m.matrix, ["#0a0d24", "#0e1530", "#121b3b", "#202449"][i]]);
    }
  }
  function ribbon(root, start, offset, width, level, color, rise = 0) {
    let pos = [],
      idx = [];
    for (let j = 0; j <= 30; j++) {
      const s = start + 4 * j;
      for (const k of [0, 1])
        pos.push(x(s) + offset + width * k, y(s) + level + rise * k, -s);
      let n = j * 2;
      if (j) idx.push(n - 2, n - 1, n, n, n - 1, n + 1);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    root.add(
      new T.Mesh(geo, new T.MeshBasicMaterial({ color, side: T.DoubleSide })),
    );
  }
  for (let start = -120; start <= length + 240; start += 120) {
    const root = group(scene);
    sectors.push({ root, start });
    ribbon(root, start, -7, 14, 0, "#30294b");
    for (let side of [-1, 1]) {
      ribbon(root, start, side * 6, side * 6, -0.04, "#181931", -4);
      ribbon(root, start, side * 12, side * 64, -4.04, "#100f29", -56);
      for (let j = 0; j < 120; j += 9) {
        const s = start + j;
        if (s > 900 && s < 1800) continue;
        let bank = block(
          root,
          x(s) + side * (10 + rand() * 3),
          y(s) - 4.3,
          -s,
          6,
          5 + rand() * 4,
          8,
          "#151430",
        );
        bank.rotation.z = side * rand() * 0.42;
      }
      ribbon(root, start, side * 5.72, 0.13, 0.024, "#b8abdc");
      ribbon(root, start, side * 0.105, 0.07, 0.025, "#ffc36f");
      ribbon(root, start, side * 6.25, 0, 0.55, "#69567b", 0.17);
      ribbon(root, start, side * 6.25, 0.11, 0.73, "#c09bbb");
      for (let s = start; s < start + 120; s += 6) {
        let edge = x(s) + side * 6.25;
        block(root, edge, y(s) + 0.36, -s, 0.12, 0.78, 0.16, dark);
        block(root, edge, y(s) + 0.81, -s, 0.14, 0.1, 0.14, "#ffcc79");
        if (
          ((side < 0 ? cos(s / 245) : sin(s / 211)) > 0.18 && rand() > 0.18) ||
          rand() < 0.04
        )
          pine(root, side * (9 + rand() * 6), s, 5 + rand() * 8);
        if (s % 60 === 0) {
          block(root, edge, y(s) + 2.65, -s, 0.12, 5.3, 0.13, dark);
          block(
            root,
            edge - side * 0.65,
            y(s) + 5.3,
            -s,
            1.44,
            0.12,
            0.15,
            dark,
          );
          block(
            root,
            edge - side * 1.22,
            y(s) + 5.17,
            -s,
            0.65,
            0.14,
            0.42,
            "#ffe4a4",
          );
          glow(root, edge - side * 1.22, y(s) + 5, -s, "#ff965c", 5);
        }
      }
    }
    if (start >= 0 && start % 480 === 0) {
      let s = start + 52;
      const post = group(root, x(s) + 7.8, y(s), -s, -heading(s) - 0.25);
      block(post, 0, 1.4, 0, 0.14, 3.6, 0.15, dark);
      signboard(
        post,
        0,
        3.1,
        0.15,
        5.8,
        1.25,
        s > 5100 ? "CITY LIMITS" : overlooks[Math.floor(s / 900)].toUpperCase(),
        "#53ffde",
      );
    }
    if (start % 600 === 240) {
      const s = start + 25;
      const hut = group(root, x(s) - 12, y(s) - 1.5, -s, 0.7);
      block(hut, 0, 1, 0, 7, 5, 5, "#482940");
      block(hut, 0, 3.7, 0, 8, 0.6, 6, dark);
      block(hut, 2, 4, 0, 0.7, 2, 0.8, "#31192f");
      for (let u of [-2, 0, 2]) {
        block(hut, u, 2, 2.52, 1.2, 1.5, 0.1, "#ffba68");
        block(hut, u, 2, 2.6, 0.09, 1.5, 0.05, dark);
        glow(hut, u, 2, 2.7, "#ff9544", 4);
      }
    }
    batch(root);
    if (trees.length) {
      const forest = new T.InstancedMesh(cone, crownMaterial, trees.length);
      trees.forEach(([m, c], i) => {
        forest.setMatrixAt(i, m);
        forest.setColorAt(i, new T.Color(c));
      });
      root.add(forest);
      trees = [];
    }
  }
  return (renderer, h, id, parts) => {
    const s = h.s,
      a = heading(s),
      b = grade(s);
    const car = cars[id];
    cars[1 - id].visible = false;
    car.visible = true;
    car.userData.mods.forEach((m, i) => (m.visible = parts.includes(i)));
    shadow.position.set(x(s) + h.lane, y(s) + 0.022, -s);
    shadow.rotation.set(b - Math.PI / 2, -a, 0, "YXZ");
    car.position.set(x(s) + h.lane, y(s) + 0.04, -s);
    car.rotation.set(b, -a, 0, "YXZ");
    for (const sector of sectors)
      sector.root.visible =
        sector.start < s + 248 && sector.start + 120 > s - 12;
    camera.position.set(x(s - 8) + h.lane * 0.8, y(s - 8) + 4.6, 8 - s);
    camera.rotation.set(-0.245 + b, -a, 0, "YXZ");
    camera.aspect = renderer.domElement.width / renderer.domElement.height;
    camera.updateProjectionMatrix();
    const scale = Math.min(0.8, (camera.aspect / 2.33) * 0.84);
    sky.repeat.set(scale, (scale * 2.33) / camera.aspect);
    sky.offset.set((1 - scale) * 0.5 + a * 0.145, (1 - sky.repeat.y) * 0.08);
    renderer.render(scene, camera);
  };
}
