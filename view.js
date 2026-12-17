// Paint the near-field cockpit in screen space over the perspective scene.
const canvas = document.createElement("canvas");
canvas.id = "foreground";
document.querySelector("#rain").after(canvas);
const g = canvas.getContext("2d");
let angle = 0;
function rect(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function ring(x, y, r, c, w = 0) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (w) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke();
  } else {
    g.fillStyle = c;
    g.fill();
  }
}
function gauge(x, y, n) {
  ring(x, y, 59, "#32302c");
  ring(x, y, 56, "#090e0f");
  g.save();
  g.translate(x, y);
  g.rotate(-2.25);
  for (let i = 0; i <= 40; i++) {
    rect(-1, -51, 2, i % 5 ? 4 : 10, i > 35 ? "#e34523" : "#df9a4a");
    g.rotate(4.5 / 40);
  }
  g.restore();
  g.save();
  g.translate(x, y);
  g.rotate(n * 4.5 - 2.25);
  rect(-1, -43, 3, 52, "#ff662c");
  ring(0, 0, 6, "#614430");
  g.restore();
}
export function foreground(engine, driver, keys, aim, spark, hit, clock) {
  if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  const w = canvas.width,
    h = canvas.height,
    s = engine.state;
  g.clearRect(0, 0, w, h);
  const edge = g.createRadialGradient(
    w * 0.5,
    h * 0.46,
    h * 0.25,
    w * 0.5,
    h * 0.46,
    w * 0.74,
  );
  edge.addColorStop(0, "transparent");
  edge.addColorStop(1, "#010707c9");
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
  g.save();
  if (s.driving) {
    g.scale(w / 1440, h / 810);
    const amber = "#ffb665";
    for (let side of [0, 1]) {
      g.save();
      g.translate(side * 1440, 0);
      g.scale(side ? -1 : 1, 1);
      g.fillStyle = "#0a1011";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(123, 0);
      g.lineTo(0, 540);
      g.fill();
      g.restore();
    }
    rect(0, 0, 1440, 11, "#0e1112");
    rect(0, 642, 1440, 35, driver ? "#687178" : "#832f1c");
    rect(0, 653, 1440, 157, "#080f10");
    rect(0, 663, 1440, 5, "#3e3631");
    rect(850, 685, 255, 110, "#1f2221");
    rect(864, 698, 227, 45, "#0c1312");
    g.font = "18px Mono";
    g.fillStyle = amber;
    g.fillText(
      s.highway
        ? "RIDGE FM   88.3"
        : s.visitor
          ? "CH 12  REWIND"
          : "WAVE AM    1210",
      881,
      727,
    );
    for (let i = 0; i < 6; i++) rect(865 + i * 39, 756, 30, 19, "#42403a");
    for (let x of [290, 1120])
      for (let i = 0; i < 7; i++) rect(x, 701 + i * 10, 130, 4, "#282b29");
    // A takeout cup on the dash, with curls of steam in the windshield.
    ring(1128, 623, 16, "#74503a", 6);
    rect(1064, 587, 62, 75, "#ae5734");
    rect(1064, 610, 62, 27, "#efca94");
    rect(1058, 584, 74, 8, "#e4d1b7");
    rect(1065, 592, 9, 67, "#37251d40");
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 17; i++) {
        const phase = clock * 1.4 + j * 2.1;
        rect(
          1078 + j * 15 + Math.sin(phase + i * 0.38) * (2 + 0.45 * i),
          580 - i * 3,
          3,
          3,
          "rgba(255,242,213," + (0.19 - i * 0.011) + ")",
        );
      }
    gauge(549, 745, Math.abs(engine.speed) / 36);
    gauge(686, 745, 0.13 + Math.abs(engine.speed) / 46);
    g.fillStyle = amber;
    g.fillText(Math.round(Math.abs(engine.speed) * 2.237) + " MPH", 586, 793);
    angle +=
      ((Number(!!(keys.KeyD || keys.ArrowRight)) -
        Number(!!(keys.KeyA || keys.ArrowLeft))) *
        0.54 -
        angle) *
      0.16;
    g.translate(615, 840);
    g.rotate(angle);
    ring(0, 0, 211, "#060a0a", 43);
    ring(0, 0, 224, "#544537", 3);
    ring(0, 0, 195, "#342f2d", 2);
    rect(-205, -4, 410, 66, "#141818");
    rect(-79, -36, 158, 110, "#242727");
  } else {
    const x = ((aim.x + 1) * w) / 2,
      y = ((1 - aim.y) * h) / 2;
    if (s.carry && !s.range) {
      g.translate(w * 0.53, h * 0.81);
      g.scale(h / 800, h / 800);
      g.transform(1, 0, -0.35, 1, 0, 0);
      rect(-215, 0, 430, 175, "#af7854");
      rect(-208, 6, 416, 140, "#d9a469");
      g.fillStyle = "#8c311c";
      g.font = "54px Pixel";
      g.fillText("PIZZA WAVE", -151, 89);
    } else if (s.range || spark > 0) {
      g.save();
      g.translate(w * 0.61 + aim.x * 60, h + spark * 150);
      g.scale(h / 800, h / 800);
      g.transform(1, 0.12, 0.32, 1, 0, 0);
      rect(-37, -185, 74, 175, "#151c1d");
      rect(-27, -194, 54, 45, "#4c5150");
      rect(-51, -154, 102, 148, "#783420");
      rect(-44, -145, 88, 136, "#b4562f");
      rect(-33, -144, 66, 120, "#202322");
      rect(-6, -194, 12, 17, "#ffc46e");
      for (let i = 0; i < 4; i++) rect(-22, -118 + i * 14, 44, 6, "#664735");
      if (spark > 0.06) ring(0, -218, 28, "#fff199cc");
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (s.range || s.visitor || spark > 0) {
      ring(x, y, 9, "#0009", 3);
      ring(x, y, 9, spark && hit ? "#ff5a31" : "#ffecc1", 1.5);
      ring(x, y, 2, "#ffcc88");
    }
    if (s.range?.damage > 0) rect(0, 0, w, h, "#a4292133");
  }
  g.restore();
}

export function tracking(visitor, clock) {
  if (!visitor) return;
  const w = canvas.width,
    h = canvas.height;
  const y = ((visitor.age * 0.35) % 1) * h;
  for (let i = 0; i < 70; i++) {
    const at = Math.random() * w;
    rect(at, y + Math.random() * 14, Math.random() * w * 0.08, 1, "#eeeedc42");
  }
  const frame = Math.floor((17 - visitor.age) * 24);
  g.font = "16px Mono";
  g.textAlign = "center";
  g.fillStyle = "#dedfcecc";
  g.fillText(
    "◀◀  SP   00:00:" +
      String(Math.floor(frame / 24)).padStart(2, "0") +
      ":" +
      String(frame % 24).padStart(2, "0"),
    w * 0.5,
    h * 0.115,
  );
  g.textAlign = "left";
}
