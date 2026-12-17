import { startRange, advance, haunt } from "./encounters.js";
import { createHighway, length } from "./highway.js";
import { finds } from "./night.js";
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
      g.fillStyle = "#151715";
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
function park(base, rand) {
  block(base, 0, 0.12, 0, 35, 0.08, 35, "#163337");
  for (let d of [0, 1]) {
    let path = group(base, 0, 0, 0, (d * Math.PI) / 2);
    block(path, 0, 0.17, 0, 3.7, 0.02, 35, "#645265");
    for (let i of [-14, -7, 7, 14]) {
      if (!d && i < 10) continue;
      let side = sign(i) * 2.25;
      block(path, side, 1.52, i, 0.12, 3, 0.12, "#16142b");
      block(path, side, 3, i, 0.42, 0.6, 0.42, "#ffe7a7");
      block(path, side, 3.35, i, 0.56, 0.1, 0.56, "#110f24");
      glow(path, side, 3, i, "#ff9e40", 5);
      block(path, -side, 0.52, i, 0.65, 0.16, 2.6, "#b67455");
      for (let j of [-1, 1])
        block(path, -side, 0.3, i + j, 0.5, 0.55, 0.15, "#231a31");
    }
    for (let s of [1, -1]) {
      let gate = group(path, 0, 0, 16 * s, s === 1 ? 0 : Math.PI);
      for (let u of [-2.2, 2.2]) block(gate, u, 2, 0, 0.2, 4, 0.2, "#231d32");
      signboard(gate, 0, 3.85, 0, 5, 1, "LANTERN PARK", "#40e9ae");
    }
  }
  for (let i of [-15, -10, -5, 5, 10, 15])
    for (let j of [-15, -10, -5, 5, 10, 15]) {
      let h = 4 + rand() * 6,
        x = i + rand() - 0.5,
        z = j + rand() - 0.5;
      if (abs(i) <= 5 || (i === -10 && j === 5)) continue;
      block(base, x, h * 0.3, z, 0.54, h * 0.6, 0.54, "#342035");
      for (let n = 0; n < 3; n++) {
        let width = 4.2 - n * 0.94;
        let crown = block(
          base,
          x,
          h * (0.55 + 0.18 * n),
          z,
          width,
          h * 0.34,
          width,
          ["#123c42", "#175653", "#247260"][n],
        );
        crown.rotation.y = rand();
      }
      for (let j = 0; j < 6; j++)
        block(
          base,
          x + rand() * 4 - 2,
          0.26,
          z + rand() * 4 - 2,
          0.15,
          0.26 + rand() * 0.31,
          0.14,
          j === 1 ? "#ffaa72" : "#287568",
        );
    }
  for (let side of [-1, 1]) {
    block(base, side * 3.3, 0.64, 8.5, 5.3, 0.9, 0.45, "#593929");
    block(base, side * 3.3, 1.08, 8.5, 5.4, 0.08, 0.56, "#d69456");
    block(base, side * 6, 1.9, 8.5, 0.14, 3.7, 0.16, "#151918");
    glow(base, side * 6, 3.9, 8.5, "#ff9856", 5);
    block(base, side * 6, 3.9, 8.5, 0.5, 0.29, 0.48, "#ffdf90");
  }
  signboard(base, 3.2, 1.8, 12.4, 4.9, 0.96, "RANGE  12", "#ffb860");
  // Beacon, backstop and illuminated lane markers.
  for (let side of [-1, 1]) {
    for (let z = -13; z < 8; z += 4) {
      block(base, side * 7, 0.93, z, 0.19, 1.68, 0.18, "#3d3027");
      block(base, side * 7, 1.8, z, 0.34, 0.28, 0.34, "#ffc077");
      glow(base, side * 7, 1.85, z, "#ff942e", 3);
    }
    for (let i = 0; i < 2; i++)
      block(base, side * 7, 0.65 + i * 0.6, -3, 0.14, 0.25, 21, "#594738");
    block(base, side * 2.4, 0.182, -4, 0.11, 0.01, 22, "#8b684f");
    block(base, side * 1.24, 7, -16, 0.17, 14, 0.17, "#211d1d").rotation.z =
      side * 0.14;
  }
  for (let j = 0; j < 8; j++) {
    const width = 4.25 - j * 0.41;
    block(base, 0, 1.75 * j, -16, width, 0.1, 0.15, "#171d1c");
    block(
      base,
      0,
      1.75 * j + 0.86,
      -16,
      Math.hypot(width, 1.75),
      0.1,
      0.15,
      "#171d1c",
    ).rotation.z = Math.atan2(1.75, width) * (j % 2 ? 1 : -1);
  }
  glow(base, 0, 13.9, -16, "#ff3a18", 5);
  block(base, 0, 13.9, -16, 0.42, 0.4, 0.4, "#ff4724");
  signboard(base, 0, 4.5, -15, 7, 1.5, "CHANNEL 12", "#d68038");
  // Tony and his flute
  base = group(base, -9, 0, 1);
  block(base, 0, 1.25, -1, 0.65, 1, 0.4, "#317d85");
  block(base, 0, 2, -1, 0.55, 0.58, 0.51, "#b16a48");
  block(base, 0, 2.27, -1, 0.58, 0.24, 0.56, "#201522");
  block(base, 0, 1.82, -1.23, 0.62, 0.85, 0.15, "#201522");
  for (let s of [-1, 1]) {
    block(base, s * 0.17, 0.52, -1, 0.27, 0.8, 0.32, "#272343");
    block(base, s * 0.39, 1.4, -0.8, 0.17, 0.56, 0.24, "#b16a48");
    block(base, s * 0.12, 2, -0.731, 0.06, 0.06, 0.03, "#150e22");
  }
  block(base, 0.41, 1.88, -0.62, 1.14, 0.09, 0.09, "#e6a756").rotation.z =
    -0.22;
}
function zombie(scene, i) {
  let g = group(scene);
  let cloth = ["#704466", "#45507a", "#52314a"][i % 3];
  block(g, 0, 1, 0, 0.65, 0.86, 0.36, cloth);
  block(g, 0, 1.7, 0, 0.55, 0.59, 0.53, "#79a389");
  block(g, 0, 1.97, 0, 0.59, 0.17, 0.54, "#24243b");
  block(g, 0, 1.57, 0.27, 0.29, 0.12, 0.05, "#19112a");
  for (let s of [-1, 1]) {
    block(g, s * 0.15, 1.8, 0.28, 0.09, 0.07, 0.06, "#ff583b");
    block(g, s * 0.36, 1.27, 0.34, 0.2, 0.23, 0.85, "#79a389");
    block(g, s * 0.19, 0.35, s * 0.12, 0.23, 0.72, 0.32, "#29243c");
  }
  batch(g);
  return g;
}
function loot(scene, [x, z], i) {
  let g = group(scene),
    c = ["#ffa847", "#6dffc6", "#9ecbea", "#f9f9fa", "#c56aff"][i];
  block(g, 0, 0, 0, 0.68, 0.43, 0.12, c);
  block(g, 0, 0, 0.07, 0.43, 0.2, 0.03, "#170f2c");
  glow(g, 0, 0, 0, c, 2);
  batch(g);
  g.position.set(x, 1, z);
  return g;
}
function city(scene) {
  let blocks = [];
  let seed = 88;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  let pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const pink = "#b85439",
    cyan = "#4c726c",
    amber = "#ff9647",
    purple = "#524641",
    dark = "#101716";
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
      if (x === -24 && z === -72) {
        park(base, rand);
        continue;
      }
      block(base, 0, 0.06, 0, 35, 0.12, 35, "#343638");
      for (let a = 0; a < 4; a++) {
        let side = group(base, 0, 0, 0, (a * Math.PI) / 2);
        block(side, 0, 0.14, 17.45, 35, 0.08, 0.13, "#71607d");
        for (let j = -16; j < 17; j += 2)
          block(side, j, 0.124, 16, 0.045, 0.008, 2.8, "#18172d");
        for (let j of [-12, 12]) {
          block(side, j, 2.9, 16.9, 0.14, 5.8, 0.14, dark);
          block(side, j, 5.8, 17.6, 0.13, 0.14, 1.55, dark);
          block(side, j, 5.72, 18.34, 0.54, 0.14, 0.6, "#ffe4a1");
          glow(side, j, 5.55, 18.34, amber, 6);
          glow(side, j, 2.6, 18.34, "#9c622a", 8);
          // Overgrown curbside planters beneath the lamps.
          block(side, j + 1.35, 0.45, 16.6, 1.38, 0.69, 0.86, "#453126");
          for (let idx = -2; idx <= 2; idx++) {
            const stem = j + 1.35 + idx * 0.24;
            block(side, stem, 0.98, 16.6, 0.14, 0.52, 0.15, "#324338");
            block(
              side,
              stem,
              1.22 + 0.09 * Math.sin(idx * 17),
              16.6,
              0.22,
              0.22,
              0.23,
              idx % 2 ? "#af5f2c" : "#934333",
            );
          }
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
          if (special) {
            for (let e = -9; e <= 9; e++)
              block(
                side,
                e * 0.48,
                2.96,
                15.95,
                0.48,
                0.37,
                0.32,
                e % 2 ? "#ff526c" : "#ffcd88",
              );
          }
          if (!j && a === 3 && x === 24 && z === -24) {
            label = "OLIVE APTS";
            for (let n = 0; n < 11; n++)
              block(
                side,
                -2.7,
                0.24 + n * 0.145,
                15.6,
                1.14,
                0.13,
                1.12,
                n % 2 ? "#d59754" : "#b76846",
              );
          }
          if (!j && a === 1 && x === 24 && z === -72) label = "CLUB 12";
          if (!j && a === 3 && x === -24 && z === -24) label = "THE KEEP";
          if (!j && a === 3 && x === 24 && z === 72) {
            label = "HOME";
            color = "#ffc165";
          }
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
              : pick(["#302a21", "#b9834d", "#172121", "#182323", "#594232"]),
          );
          if (special || label === "HOME" || label === "DINER") {
            for (let u of [-3.5, -1.5, 1.5, 3.5]) {
              block(store, u, 2.55, 0.28, 0.05, 0.81, 0.05, dark);
              block(store, u, 2.25, 0.3, 0.53, 0.2, 0.12, "#753a26");
              glow(store, u, 2.1, 0.39, "#ff8838", 3);
              block(store, u, 0.86, 0.35, 0.93, 0.63, 0.16, "#664132");
            }
          }
          for (let k = -4; k <= 4; k++)
            block(store, k, 1.65, 0.2, 0.08, 2.9, 0.1, dark);
          for (let k of [0.4, 2.55])
            block(store, 0, k, 0.2, 9, 0.12, 0.1, dark);
          block(store, 0, 1.45, 0.25, 1.8, 2.8, 0.1, "#192021");
          block(store, 0, 1.78, 0.35, 1.4, 1.76, 0.1, "#393933");
          block(store, 0.62, 1.43, 0.46, 0.08, 0.45, 0.05, "#ffdb9b");
          block(store, 0, 3.15, 0.55, 9.6, 0.22, 1.2, "#251c19");
          block(store, 0, 3.1, 1.18, 9.55, 0.09, 0.07, color);
          if (!j || special || label === "MOI BOI")
            signboard(store, 0, 4, 0.22, 8.5, 1.4, label, color);
          if (!j) glow(store, 0, 3.85, 0.6, color, 5);
          if (j === 0) {
            for (let k = 0; k < 5; k++) {
              block(store, -3, 5.7 + 3 * k, 0.8, 4, 0.15, 1.6, dark);
              block(store, -3, 6.6 + 3 * k, 1.55, 4, 0.08, 0.08, dark);
              for (let b = -5; b <= -1; b += 0.5)
                block(store, b, 6.17 + 3 * k, 1.55, 0.05, 1, 0.05, dark);
            }
            if ((x + z + a) % 3) continue;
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
            pick(["#302020", "#141c1f", "#212420", "#322521"]),
          );
          block(b, 0, h * 3, 0, 9.9, 0.43, 9.9, dark);
          if (rand() > 0.6)
            block(b, 0, h * 3 + 0.35, 0, 9.88, 0.1, 9.88, pick(colors));
          for (let a = 0; a < 4; a++) {
            if (![v === 1, u === 1, v === -1, u === -1][a]) continue;
            let f = group(b, 0, 0, 0, (a * Math.PI) / 2);
            for (let row = 2; row < h; row++) {
              for (let col = -3.55; col < 4; col += 2.35) {
                let lit = rand() > 0.78;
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
                        "#c68549",
                        "#6e817a",
                        "#987854",
                      ])
                    : "#0a1113",
                );
                block(f, col, row * 3 + 0.25, 4.9, 1.4, 0.105, 0.05, dark);
              }
              block(f, 0, row * 3 - 1.1, 4.85, 9.6, 0.18, 0.32, "#10191b");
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
  const turbo = group(body),
    kit = group(body),
    neon = group(body),
    scan = group(body);
  for (let side of [-1, 1]) {
    block(turbo, 0.72 * side, 0.39, 2.44, 0.26, 0.18, 0.23, "#8b9bbc");
    block(turbo, 0.72 * side, 0.39, 2.57, 0.19, 0.12, 0.03, "#ff9f58");
    block(kit, side, 0.51, 0, 0.22, 0.16, 4.1, "#292740");
    block(kit, 0.73 * side, 2.29, 2.03, 0.09, 0.21, 0.1, trim);
    glow(neon, side, 0.18, 1.8, "#00ffff", 3);
    block(neon, side, 0.32, 0, 0.18, 0.08, 4.2, "#3bfff2");
  }
  block(neon, 0, 2.22, 2.25, 1.99, 0.065, 0.05, "#57fffc");
  block(kit, 0, 2.41, 2.12, 2.21, 0.1, 0.47, trim);
  block(scan, 0.78, 2.74, 1.4, 0.05, 1.1, 0.05, trim);
  glow(scan, 0.78, 3.3, 1.4, "#ffbd43", 0.7);
  g.userData.mods = [turbo, kit, neon, scan];
  g.userData.mods.forEach((m) => {
    batch(m);
    m.visible = false;
  });

  if (id === 1) body.scale.set(0.94, 0.88, 0.9);
  return g;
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
 float d=length(world.xz-cameraPosition.xz);
 vec3 col=vec3(.006,.009,.010)+refl*(.12+wet*.39)*(.45+.8*n);
 col+=vec3(.062,.047,.028)*(1.-smoothstep(2.,18.,d))*(.4+n*.6);
 col=mix(col,vec3(.017,.033,.041),smoothstep(6.,47.,d));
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
  scene.background = new T.Color("#213136");
  scene.fog = new T.FogExp2("#233339", 0.045);
  for (const side of [-1, 1])
    block(scene, side * 5.6, 3, -99, 0.2, 6, 0.2, "#17152d");
  signboard(scene, 0, 6, -99, 11.5, 2.2, "MOONRISE HWY  ↑", "#ffb861");
  let highwayView;
  const blocks = city(scene);
  let drawRoad = pavement(scene),
    cars = [0, 1, 2].map((i) => vehicle(scene, i));
  let marker = group(scene);
  mesh(
    marker,
    new T.ConeGeometry(0.48, 0.76, 4),
    new T.MeshBasicMaterial({ color: "#ffc25a" }),
    0,
    0,
    0,
  ).rotation.z = Math.PI;
  glow(marker, 0, 0, 0, "#ff9028", 3);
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
  const items = finds.map((f) => loot(scene, f, finds.indexOf(f)));
  const horde = Array.from({ length: 5 }, (_, i) => ({
    model: zombie(scene, i),
    x: 0,
    z: 0,
    down: false,
  }));
  let lull = 0,
    cooldown = 0;
  const wave = mesh(
    scene,
    new T.RingGeometry(0.96, 1, 48),
    new T.MeshBasicMaterial({
      color: "#7bfff3",
      side: T.DoubleSide,
      transparent: true,
    }),
    0,
    0.33,
    0,
  );
  wave.rotation.x = -Math.PI / 2;
  let pulse = 0,
    shot = 0;
  const visitor = group(scene);
  const ink = "#07090a";
  for (let side of [-1, 1]) {
    block(visitor, side * 0.118, 0.78, 0, 0.135, 1.56, 0.16, ink);
    block(visitor, side * 0.33, 1.68, 0, 0.096, 1.85, 0.14, ink).rotation.z =
      side * 0.055;
    block(visitor, side * 0.075, 3.03, 0.16, 0.085, 0.086, 0.027, ink);
  }
  block(visitor, 0, 2, 0, 0.55, 1.35, 0.24, ink);
  block(visitor, 0, 2.79, 0, 0.16, 0.55, 0.17, ink);
  block(visitor, 0, 3, 0, 0.32, 0.48, 0.31, "#161818");
  const head = mesh(
    visitor,
    new T.SphereGeometry(0.22, 10, 10),
    new T.MeshBasicMaterial({ color: "#a5a69d" }),
    0,
    3,
    0.04,
  );
  head.scale.set(0.83, 1.34, 0.56);
  for (let side of [-1, 1])
    block(visitor, side * 0.078, 3.032, 0.179, 0.016, 0.04, 0.008, "#dcddd4");
  block(visitor, 0, 2.88, 0.16, 0.15, 0.019, 0.01, ink);
  batch(visitor);
  function spawn() {
    Object.assign(state, {
      range: null,
      visitor: null,
      seen: 0,
      wait: 4,
      resolved: false,
      look: 0,
    });
    lull = cooldown = pulse = shot = 0;
  }
  function fire(type, aim) {
    if (cooldown > 0) return null;
    const r = state.range;
    let hits = 0,
      nearest = null,
      range = type === 4 ? 36 : 11;
    const p = state.player;
    const list = r ? r.targets : state.visitor ? [state.visitor] : [];
    for (const m of list) {
      if (m.down) continue;
      const dx = m.x - p.x,
        dz = m.z - p.z,
        d = Math.hypot(dx, dz);
      if (d > range) continue;
      if (type === 5) {
        m.down = true;
        hits++;
        continue;
      }
      const projected = new T.Vector3(m.x, r ? 1.28 : 1.9, m.z).project(camera);
      const size = 1 / (d * Math.tan((camera.fov * Math.PI) / 360));
      if (projected.z > 1 || projected.z < 0) continue;
      if (
        Math.abs(projected.x - aim.x) <
          Math.max(0.04, (0.72 * size) / camera.aspect) &&
        Math.abs(projected.y - aim.y) < Math.max(0.07, (r ? 1.28 : 1.75) * size)
      ) {
        nearest = m;
        range = d;
      }
    }
    if (nearest) {
      nearest.down = true;
      hits++;
    }
    if (type === 5) {
      wave.position.set(p.x, 0.43, p.z);
      pulse = 0.7;
    }
    if (r) r.kills += hits;
    if (state.visitor?.down) state.visitor = null;
    cooldown = type === 5 ? 1.7 : state.parts.includes(4) ? 0.18 : 0.36;
    shot = 0.14;
    return hits;
  }
  function shuffle(dt) {
    cooldown = Math.max(0, cooldown - dt);
    lull -= dt;
    pulse -= dt;
    shot -= dt;
    if (state.range) advance(state.range, dt, lull);
    haunt(state, dt, valid);
  }
  function beginRange() {
    state.range = startRange();
    state.player = { x: -24, z: -62, a: 0 };
    state.driving = false;
    state.look = 0;
    state.visitor = null;
    speed = 0;
    cooldown = 0;
  }
  function returnCity() {
    state.highway = null;
    Object.assign(state.car, { x: -3, z: -93, a: Math.PI });
    speed = 0;
  }
  function reset(i) {
    state.highway = null;
    spawn();
    id = i;
    speed = 0;
    sprint = null;
    state.car = state.player = { x: 3, z: 31, a: 0 };
    state.driving = true;
    state.carry = false;
    cars[0].visible = !id;
    cars[1].visible = !!id;
  }
  function toggle() {
    state.look = 0;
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
      if (!valid(state.player, 8.95))
        state.player = {
          x: c.x - s * 1.9 * cos(c.a),
          z: c.z - s * 1.9 * sin(c.a),
          a: c.a - (s * Math.PI) / 2,
        };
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
    if (r > 6 && abs(p.x + 24) < 18 && abs(p.z + 72) < 18) return true;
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
    shuffle(dt);
    if (state.range) return;
    const boost = state.parts.includes(0),
      kit = state.parts.includes(1);
    let gas =
      Number(!!(k.KeyW || k.ArrowUp)) - Number(!!(k.KeyS || k.ArrowDown));
    let turn =
      Number(!!(k.KeyD || k.ArrowRight)) - Number(!!(k.KeyA || k.ArrowLeft));
    if (state.highway) {
      const h = state.highway;
      if (k.Space || gas < 0) h.cruise = false;
      const target = k.Space
        ? 0
        : gas > 0
          ? boost
            ? 33
            : 26
          : gas < 0
            ? -9
            : h.cruise
              ? 18
              : 0;
      speed += clamp(target - speed, -dt * (k.Space ? 34 : 13), dt * 8);
      h.lane = clamp(h.lane + turn * dt * 5, -4.8, 4.8);
      h.s += speed * dt;
      if (h.s >= length || h.s < 0) returnCity();
      return;
    }
    speed = drive
      ? speed +
        clamp(
          (k.Space ? 0 : gas > 0 ? (boost ? 24 : 17) : gas * 8) - speed,
          -dt * (k.Space ? (kit ? 55 : 35) : 14),
          dt * (speed < 0 ? 16 : boost ? 13 : 8),
        )
      : gas * 4.6;
    p.a += turn * dt * (drive ? (kit ? 2.05 : 1.64) : 2.6);
    let v = dt * speed,
      r = drive ? 5.45 : 9;
    let x = p.x + v * sin(p.a),
      z = p.z - v * cos(p.a);
    const clear = (x, z) => {
      if (!valid({ x, z }, r)) return false;
      if (drive) return true;
      const dx = x - state.car.x,
        dz = z - state.car.z,
        a = state.car.a;
      return (
        abs(dx * cos(a) + dz * sin(a)) > 1.16 ||
        abs(-dx * sin(a) + dz * cos(a)) > 2.4
      );
    };
    if (clear(x, p.z)) p.x = x;
    if (clear(p.x, z)) p.z = z;
    if (drive && p.z < -100 && abs(p.x) < 5.5) {
      state.highway = { s: 1, lane: p.x, cruise: true };
      speed = Math.max(8, abs(speed));
    }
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
    if (state.highway) {
      highwayView ??= createHighway({
        block,
        group,
        glow,
        signboard,
        batch,
        vehicle,
      });
      highwayView(renderer, state.highway, id, state.parts);
      return;
    }
    let { car: c, player: p, driving, carry } = state;
    let car = cars[id];
    items.forEach((o, i) => {
      o.visible = !state.found.has(i);
      o.rotation.y = time * 2;
      o.position.y = 1.32 + sin(time * 3) * 0.16;
    });
    const r = state.range,
      v = state.visitor;
    visitor.visible = !!v;
    if (v) {
      visitor.position.set(v.x, 0.12, v.z);
      visitor.rotation.y = Math.atan2(p.x - v.x, p.z - v.z);
      visitor.rotation.z = 0.03 * sin(time * 2);
      visitor.scale.set(1, v.kind === 1 ? 1.22 : v.kind === 2 ? 0.82 : 1, 1);
    }
    horde.forEach(({ model: m }, i) => {
      const target = r?.targets[i];
      m.visible = !!target && !target.down;
      if (!m.visible) return;
      const { x, z } = target;
      m.position.set(x, 0.19 + 0.055 * sin(time * 6 + i), z);
      m.rotation.y = Math.atan2(p.x - x, p.z - z);
      m.rotation.z = sin(time * 4 + i) * 0.09;
    });
    wave.visible = pulse > 0;
    wave.scale.setScalar(11 * (1 - pulse / 0.7));
    wave.material.opacity = pulse / 0.7;
    car.userData.mods.forEach(
      (mod, i) => (mod.visible = state.parts.includes(i)),
    );
    shadow.position.set(c.x, 0.04, c.z);
    shadow.rotation.z = -c.a;
    if (!r && t?.[2] === "Tyler" && p.z < 1 && sprint === null) sprint = time;
    let progress = time - sprint;
    runner.root.visible = sprint !== null && progress < 2.5;
    runner.root.position.set(-9 + progress * 7.2, 0.15, -22);
    runner.root.rotation.y = 1.12;
    runner.legs.forEach(
      (l, i) => (l.rotation.x = sin(progress * 17 + i * Math.PI)),
    );
    intruder.root.visible =
      !state.resolved &&
      t?.[2] === "Kelton" &&
      Math.hypot(p.x + 55, p.z + 24) > 6;
    intruder.root.position.set(-55, 0.12, -24);
    intruder.root.rotation.y = Math.PI / 2;
    car.position.set(c.x, 0.04, c.z);
    car.rotation.y = -c.a;
    car.visible = !driving;
    shadow.visible = !driving;
    cars[2].position.set(50 - ((time * 7) % 148), 0, -50.6);
    cars[2].rotation.y = Math.PI / 2;
    marker.visible = !!t && !r && Math.hypot(p.x - t[0], p.z - t[1]) > 3;
    if (t) marker.position.set(t[0], 2.75 + 0.22 * sin(time * 3), t[1]);
    camera.position.set(
      p.x,
      driving ? 1.72 : 1.78 + (r ? 0 : sin(walk) * 0.025),
      p.z,
    );
    camera.rotation.set(
      r ? -0.045 : driving ? -0.055 : state.look - 0.075,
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
    lullaby() {
      lull = 10;
    },
    beginRange,
    get speed() {
      return speed;
    },
    fire,
    returnCity,
    moving: () =>
      state.range || state.visitor || speed !== 0 || pulse > 0 || shot > 0,
    reset,
    toggle,
    recover,
    move,
    draw,
  };
}
