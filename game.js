import { sound, weather } from "./sound.js";
const $ = (s) => document.querySelector(s),
  ui = $("#screen"),
  cover = $("#cover"),
  pause = $("#pause");
const names = ["Malcolm", "Josh", "Chase", "Tyler", "Big Mike", "Kelton"];
const face = (i) =>
  '<i class="face" style="background-position:' +
  (i % 3) * 50 +
  "% " +
  (i > 2 ? 100 : 0) +
  '%"></i>';
let mode,
  driver = 0,
  engine,
  muted = false,
  wet = 1,
  clock = 0,
  keys = {},
  step = 0;
const audio = $("#audio");
function icon() {
  audio.innerHTML =
    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="' +
    (muted ? "M16 9l6 6m0-6-6 6" : "M15 8q4 4 0 8m3-11q7 7 0 14") +
    '"/></svg>';
}
icon();
audio.onclick = () => {
  muted = !muted;
  icon();
  sound(!muted);
};
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
function logo() {
  const letters = {
    P: [62, 63, 51, 63, 62, 48, 48],
    I: [15, 15, 6, 6, 6, 15, 15],
    Z: [63, 63, 6, 12, 24, 63, 63],
    A: [30, 63, 51, 63, 63, 51, 51],
    W: [195, 195, 195, 219, 255, 255, 102],
    V: [51, 51, 51, 51, 51, 30, 12],
    E: [63, 63, 48, 62, 48, 63, 63],
  };
  let c = $(".logo"),
    g = c.getContext("2d");
  g.transform(1, -0.065, -0.2, 1, 103, 64);
  for (let row = 0; row < 2; row++) {
    let y = row * 205,
      scale = row ? 28 : 24;
    for (let layer = 28; layer >= 0; layer -= 2) {
      let x = 0;
      for (let l of ["PIZZA", "WAVE"][row]) {
        let w = l === "I" ? 4 : l === "W" ? 8 : 6;
        letters[l].forEach((line, j) => {
          g.fillStyle =
            layer > 18
              ? "#471142"
              : layer > 0
                ? row
                  ? "#b21568"
                  : "#ec6352"
                : row
                  ? [
                      "#ff8dbd",
                      "#ff75b1",
                      "#ff5ba2",
                      "#ff4999",
                      "#ff328a",
                      "#ff2984",
                      "#ff197a",
                    ][j]
                  : j > 4
                    ? "#ffdc96"
                    : "#fff1c9";
          for (let k = 0; k < w; k++)
            if (line & (1 << (w - k - 1)))
              g.fillRect(x + k * scale, y + j * 25 + layer, scale + 0.6, 25.6);
        });
        x += (w + 1) * scale;
      }
    }
  }
  g.fillStyle = "#fff5ce";
  for (let [x, y, r] of [
    [-45, 94, 30],
    [819, -8, 38],
    [847, 47, 14],
    [846, 320, 28],
    [-30, 346, 16],
  ]) {
    for (let i = -3; i <= 3; i++) {
      let a = ([2, 1, 0.5, 0.5][Math.abs(i)] * r) / 4;
      g.fillRect(x - a, y + (i * r) / 4, a * 2, r / 4);
    }
  }
}
function menu() {
  mode = "menu";
  cover.hidden = false;
  pause.hidden = true;
  wet = 1;
  ui.innerHTML =
    '<main class="home"><canvas width="990" height="510" aria-label="Pizza Wave" class="logo"></canvas><button class="action" id="start"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3v18l15-9z"/></svg>Start Shift</button><button class="secondary" id="controls"><svg viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="2"/><path stroke-dasharray="2 2" d="M5 9h15M5 12h15"/><path d="M8 15h8"/></svg>Controls</button></main><div class="radio"><div>' +
    [8, 18, 25, 15, 22, 10]
      .map(
        (v, i) =>
          '<i style="height:' +
          v +
          "px;animation-delay:-" +
          i * 0.3 +
          's"></i>',
      )
      .join("") +
    "</div>Wave FM &nbsp;·&nbsp; 98.6</div>";
  logo();
  $("#start").onclick = choose;
  $("#controls").onclick = () => help(false);
}
function panel(title, body) {
  ui.innerHTML =
    '<div class="shade"><div class="panel"><h1>' +
    title +
    "</h1>" +
    body +
    "</div></div>";
}
function choose() {
  mode = "choose";
  sound(!muted);
  panel(
    "Choose your driver",
    '<div class="row">' +
      [0, 1]
        .map(
          (i) =>
            '<button class="choice">' +
            face(i) +
            "<b>" +
            names[i] +
            "</b><small>" +
            ["Inferno Red 4Runner", "Silver Nissan Rogue"][i] +
            "</small></button>",
        )
        .join("") +
      '</div><button class="secondary">← Back</button>',
  );
  $(".secondary").onclick = menu;
  document.querySelectorAll(".choice").forEach(
    (el, i) =>
      (el.onclick = async () => {
        mode = "loading";
        driver = i;
        step = 0;
        clock = 0;
        panel("Pizza Wave", "Loading the city…");
        try {
          engine ??= (await import("./city.js")).create($("#world"));
          engine.reset(i);
          cover.hidden = true;
          conversation(0);
        } catch (e) {
          console.error(e);
          panel(
            "City unavailable",
            "Check that WebGL 2 is enabled and reload.",
          );
        }
      }),
  );
}
function help(play) {
  mode = play ? "paused" : "controls";
  pause.hidden = true;
  panel(
    play ? "Shift paused" : "Controls",
    '<div class="keys"><kbd>W S / ↑ ↓</kbd> Drive or walk<br><kbd>A D / ← →</kbd> Turn<br><kbd>Space</kbd> Brake<br><kbd>F</kbd> Exit / enter car<br><kbd>E</kbd> Take pizza / deliver<br><kbd>Enter</kbd> Next line<br><kbd>R</kbd> Reset to street<br><kbd>Esc</kbd> Pause / resume</div><button class="secondary">' +
      (play ? "Resume" : "← Back") +
      "</button>" +
      (play ? '<button class="secondary" id="quit">End shift</button>' : ""),
  );
  $(".secondary").onclick = play ? run : menu;
  if (play) $("#quit").onclick = menu;
}
pause.onclick = () => help(true);
menu();
const route = [
  [8.6, -24, "Tyler", "Mount Olive Special"],
  [39.4, -72, "Big Mike", "Double pepperoni"],
  [-39.4, -24, "Kelton", "Garlic & mushroom"],
  [8.6, 24, "Pizza Wave", "Return to Chase"],
];
let late = false;
function conversation(id) {
  mode = "talk";
  pause.hidden = true;
  keys = {};
  let d = driver;
  let lines = [
    [
      [
        2,
        "Hey, " +
          names[d] +
          ". Three pies in the back. Tyler gets the first one. Watch for MOI BOI. Best chicken sandwiches in town, worst delivery drivers.",
      ],
      [
        d,
        d
          ? "Chase. Why’s there a garden gnome in my passenger seat?"
          : "Three pizzas. Four receipts. Who’s the last one for?",
      ],
      [2, "Funny you should ask. If anyone orders a fourth, call me first."],
    ],
    [
      [
        3,
        "Set her right there on the stack. Easy now. That one on the bottom’s older than my prom picture.",
      ],
      [
        d,
        d
          ? "Eleven cold pizzas. You expecting company?"
          : "Is that you with the Pickle Queen?",
      ],
      [
        3,
        "Took her to prom back in Mount Olive. Still see her every year at the Great Pickle Festival. She said I’d need a dozen.",
      ],
      [
        3,
        "Well, that’s crazy as hell. There goes Delgado again. Haul ass, sea bass!",
      ],
      [3, "Tell Mike the Twelve are coming."],
    ],
    [
      [4, "Brother! You made it! Hang on, let me turn the bass down."],
      [
        d,
        d
          ? "Who are you looking for? Tyler said the Twelve are coming."
          : "Tyler told me about the Twelve. How does Delgado fit in?",
      ],
      [
        4,
        "Saw him sprint past Buc-ee’s back home in South Carolina. Man breathes like a busted accordion. Stole a MOI BOI uniform. Still wearing my Gamecocks jersey underneath.",
      ],
      [
        4,
        "Tonight he slipped a recording into my festival mix. Listen. Twelve knocks. Then a voice asking for garlic butter.",
      ],
      [
        d,
        d
          ? "Lock your door, Mike. I know that voice."
          : "Kelton. That explains the extra receipt.",
      ],
    ],
    [
      [5, "Well met, good courier. Hast thou brought the garlic butter?"],
      [
        d,
        d
          ? "It’s in the box. Why’s there a hooded man across the street?"
          : "Twelve knocks, twelve pies. Who’s the fourth order for?",
      ],
      [
        5,
        "The Intruder. He hath no hearth of his own. Deliver unto him but once, and he shall know thy door.",
      ],
      [
        5,
        "Bid thy master ring the bell twelve times. And take this coin for thy trouble.",
      ],
    ],
    [
      [
        2,
        late
          ? "You took your sweet time. I was so mad I put every gnome on payroll."
          : "Right on time! You got a coin there? My frog’s been looking for that.",
      ],
      [d, "Kelton says ring the bell twelve times. Now."],
      [2, "Eleven… twelve. Huh. Look at that. The fourth order just vanished."],
      [
        d,
        d
          ? "Locking up. Clementine’s waiting for me."
          : "Twelve rings. Twelve pies. I’ll sleep on it. Winston needs a walk.",
      ],
      [
        2,
        "Take a slice for the road. And if you hear a thirteenth knock… let it ring.",
      ],
    ],
  ][id];
  function next() {
    if (!lines.length) {
      step = id;
      run();
      return;
    }
    let [i, s] = lines.shift();
    ui.innerHTML =
      '<div class="shade" style="background:#06051b42"></div><button class="talk">' +
      face(i) +
      "<span><b>" +
      names[i] +
      "</b>" +
      s +
      "<small>Enter &nbsp; ▸</small></span></button>";
    $(".talk").onclick = next;
  }
  next();
}
function run() {
  mode = "play";
  pause.hidden = false;
  ui.innerHTML =
    '<div class="hud"></div><canvas id="map" width="210" height="210"></canvas><div id="hint"></div>';
  updateHUD();
}
const dist = (a, b) => Math.hypot(a.x - b[0], a.z - b[1]);
function updateHUD() {
  const { player: p, car, carry, driving } = engine.state,
    t = route[step],
    near = dist(p, [car.x, car.z]) < 5;
  let goal =
    t && (step === 3 || carry || driving || near)
      ? t
      : [car.x, car.z, "Your car", "Collect your pizza"];
  $(".hud").innerHTML = goal
    ? "<b>" +
      goal[2] +
      " · " +
      Math.ceil(dist(p, goal)) +
      " m</b>" +
      goal[3] +
      " · " +
      Math.min(step + 1, 3) +
      "/3"
    : "<b>Shift complete</b>3/3 delivered · Free drive";
  $("#hint").innerHTML = driving
    ? "<kbd>WASD</kbd> Drive &nbsp; <kbd>F</kbd> Exit"
    : t && dist(p, t) < 3.6 && (step === 3 || carry)
      ? "<kbd>E</kbd> " + (step === 3 ? "Talk to Chase" : "Deliver pizza")
      : near
        ? (!carry && step < 3 ? "<kbd>E</kbd> Take pizza &nbsp; " : "") +
          "<kbd>F</kbd> Enter car"
        : "<kbd>WASD</kbd> Walk";
  let g = $("#map").getContext("2d");
  g.fillStyle = "#090822dd";
  g.fillRect(0, 0, 210, 210);
  g.fillStyle = "#423959";
  for (let i = 9; i <= 201; i += 48) {
    g.fillRect(0, i - 6, 210, 12);
    g.fillRect(i - 6, 0, 12, 210);
  }
  function dot(x, z, c, r) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x + 105, z + 105, r, 0, 7);
    g.fill();
  }
  if (!driving) dot(car.x, car.z, "white", 4);
  if (goal) dot(...goal.slice(0, 2), "#ff4896", 6);
  g.save();
  g.translate(p.x + 105, p.z + 105);
  g.rotate(p.a);
  g.fillStyle = "#58ffff";
  g.beginPath();
  g.moveTo(0, -9);
  g.lineTo(6, 6);
  g.lineTo(0, 4);
  g.lineTo(-6, 6);
  g.fill();
  g.restore();
}
function interact() {
  let s = engine.state,
    p = s.player;
  if (s.driving || step === 4) return;
  if (dist(p, route[step]) < 3.6 && (s.carry || step === 3)) {
    s.carry = false;
    late = clock > 300;
    conversation(step + 1);
  } else if (dist(p, [s.car.x, s.car.z]) < 5 && step < 3) s.carry = true;
}
window.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  let k = e.code;
  keys[k] = true;
  if (e.repeat) return;
  if (k === "Escape") {
    if (mode === "play") help(true);
    else if (mode === "paused") run();
    else if (["controls", "choose"].includes(mode)) menu();
  }
  if (k === "Enter" && mode === "talk") {
    e.preventDefault();
    $(".talk").click();
  } else if (mode === "play") {
    if (k === "KeyF") {
      engine.toggle();
      view = "";
    }
    if (k === "KeyE") {
      interact();
      view = "";
    }
    if (k === "KeyR") {
      engine.recover();
      view = "";
    }
    if (k === "Space") e.preventDefault();
  }
};
window.onkeyup = (e) => delete keys[e.code];
window.onblur = () => {
  keys = {};
  if (mode === "play") help(true);
};
const rain = $("#rain"),
  g = rain.getContext("2d");
let drops = Array.from({ length: 480 }, () => [
  Math.random(),
  Math.random(),
  0.3 + Math.random(),
]);
let last = performance.now(),
  view = "";
function frame(now) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (mode === "play") {
    clock += dt;
    wet = Math.max(0, Math.min(1, Math.cos(clock / 17) * 3));
    engine.move(dt, keys);
    updateHUD();
  }
  if (cover.hidden && mode !== "paused") {
    let key = [
      innerWidth,
      innerHeight,
      driver,
      step,
      Math.floor(clock * 4),
    ].join();
    if (key !== view || Object.keys(keys).length || engine.moving()) {
      engine.draw(route[step], wet, clock);
      view = key;
    }
  }
  if (rain.width !== innerWidth || rain.height !== innerHeight) {
    rain.width = innerWidth;
    rain.height = innerHeight;
  }
  g.clearRect(0, 0, innerWidth, innerHeight);
  weather(wet);
  g.strokeStyle = "rgba(178,204,255," + wet * 0.27 + ")";
  g.beginPath();
  for (let d of drops) {
    d[1] = (d[1] + dt * 0.82 * d[2]) % 1;
    d[0] = (d[0] + 1 - dt * 0.095 * d[2]) % 1;
    let x = d[0] * innerWidth,
      y = d[1] * innerHeight;
    g.moveTo(x, y);
    g.lineTo(x - 2 * d[2], y + 12 * d[2]);
  }
  g.stroke();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
