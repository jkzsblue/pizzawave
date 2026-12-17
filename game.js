import { exit, overlooks, length } from "./highway.js";
import { lateOrders, route, home, finds, mods, script, tune } from "./night.js";
import { mountainMusic, sound, weather, chime } from "./sound.js";
const $ = (s) => document.querySelector(s),
  ui = $("#screen"),
  cover = $("#cover"),
  pause = $("#pause");
const names = [
  "Malcolm",
  "Josh",
  "Chase",
  "Tyler",
  "Big Mike",
  "Kelton",
  "Tony Duncan",
  "CH 12  ▸ PLAY",
  "Lost & found",
];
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
  let choice = 0;
  sound(!muted);
  panel(
    "Choose your driver",
    '<div class="shifts"><button aria-pressed="true">Story</button><button aria-pressed="false">Late orders</button><button aria-pressed="false">Highway</button></div><div class="row">' +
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
  const buttons = document.querySelectorAll(".shifts button");
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        choice = i;
        buttons.forEach((t, j) => t.setAttribute("aria-pressed", i === j));
      }),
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
          startNight();
          cover.hidden = true;
          if (!choice) conversation(0);
          else {
            step = 6;
            if (choice === 2) {
              engine.state.highway = { s: 1, lane: 2.8, cruise: true };
              wet = 0;
            } else flash("Park by Pizza Wave · F to exit · E to load");
            run();
          }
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
    '<div class="keys"><kbd>W S / ↑ ↓</kbd> Drive or walk<br><kbd>A D / ← →</kbd> Turn<br><kbd>Space</kbd> Brake<br><kbd>F</kbd> Exit / enter car<br><kbd>E</kbd> Take pizza / deliver<br><kbd>Enter</kbd> Next line<br><kbd>J / K</kbd> Launcher / cannon<br><kbd>G / H</kbd> Garage / home route<br><kbd>M</kbd> Highway route / return<br><kbd>C</kbd> Highway cruise<br><kbd>R</kbd> Reset to street<br><kbd>Esc</kbd> Pause / resume</div><button class="secondary">' +
      (play ? "Resume" : "← Back") +
      "</button>" +
      (play ? '<button class="secondary" id="quit">End shift</button>' : ""),
  );
  $(".secondary").onclick = play ? run : menu;
  if (play) $("#quit").onclick = menu;
}
pause.onclick = () => help(true);
menu();
let fluteReady = 0,
  wallet,
  wayHome = false,
  buzz = 0,
  found = new Set(),
  message = "",
  notice = 0;
function save() {
  try {
    localStorage.setItem("wave.v2." + driver, JSON.stringify(wallet));
  } catch {}
}
let wayRidge = false,
  loaded = false;
function dispatch() {
  const [who, place, pie, tip, line] =
    lateOrders[(wallet.jobs || 0) % lateOrders.length];
  const target = loaded
    ? [place[0], place[1], place[2], pie + " · $" + tip]
    : [8.6, 24, "Pizza Wave", "Pick up for " + names[who] + " · $" + tip];
  return { who, pie, tip, line, target };
}
function loadOrder() {
  const job = dispatch();
  wayHome = wayRidge = false;
  loaded = true;
  talk(
    [
      [
        2,
        job.pie +
          " for " +
          names[job.who] +
          ". I put it in the car. " +
          [
            "No rush. The road’s yours.",
            "My frog says take the scenic route.",
            "You didn’t see me give you extra ranch.",
          ][wallet.jobs % 3 || 0],
      ],
    ],
    run,
  );
}
function finishOrder() {
  const job = dispatch();
  wallet.cash += job.tip;
  wallet.jobs = (wallet.jobs || 0) + 1;
  save();
  wayHome = wayRidge = loaded = false;
  talk([[job.who, job.line]], () => {
    flash("+$" + job.tip + " · Next pickup at Pizza Wave");
    run();
  });
}
function roadHUD(h) {
  $(".hud").innerHTML =
    "<b>" +
    overlooks[Math.floor(h.s / 900)] +
    "</b>Moonrise Hwy · " +
    ((length - h.s) / 1000).toFixed(1) +
    ' km to city<div class="status">♫ Ridge FM · Slow Orbit</div>';
  $("#map").hidden = true;
  if (!$("#cruise"))
    $("#tools").innerHTML =
      '<button id="cruise">C · Cruise ' +
      (h.cruise ? "on" : "off") +
      '</button><button id="return">M · Return to city</button>';
  $("#cruise").textContent = "C · Cruise " + (h.cruise ? "on" : "off");
  $("#cruise").onclick = () => (h.cruise = !h.cruise);
  $("#return").onclick = () => {
    engine.returnCity();
    run();
  };
  $("#toast").textContent = "";
  $("#hint").innerHTML =
    "<kbd>A D</kbd> Steer &nbsp; <kbd>W S</kbd> Speed &nbsp; <kbd>Space</kbd> Brake";
}
function startNight() {
  wayRidge = loaded = false;
  wallet = { cash: 20, parts: [] };
  try {
    wallet = JSON.parse(localStorage.getItem("wave.v2." + driver)) || wallet;
  } catch {}
  wayHome = false;
  fluteReady = 0;
  buzz = 0;
  found.clear();
  notice = 0;
  engine.state.parts = wallet.parts;
  engine.state.found = found;
  engine.state.quiet = false;
}
function flash(text) {
  notice = clock + 5;
  message = text;
}
function garage() {
  mode = "garage";
  keys = {};
  pause.hidden = true;
  panel(
    "Garage · $" + wallet.cash,
    "<small>" +
      names[driver] +
      " · $25 per delivery · " +
      found.size +
      "/5 curios</small>" +
      (wallet.flute ? "<br><kbd>L · Tony’s lullaby</kbd>" : "") +
      mods
        .map(([name, price, info], i) => {
          const owned = wallet.parts.includes(i);
          return (
            '<button class="part" ' +
            (owned || wallet.cash < price ? "disabled" : "") +
            "><span>" +
            name +
            "<small>" +
            info +
            "</small></span><kbd>" +
            (owned ? "Fitted" : "$" + price) +
            "</kbd></button>"
          );
        })
        .join("") +
      '<button class="secondary">Back to street</button>',
  );
  document.querySelectorAll(".part").forEach(
    (b, i) =>
      (b.onclick = () => {
        wallet.cash -= mods[i][1];
        wallet.parts.push(i);
        save();
        chime(3);
        view = "";
        garage();
      }),
  );
  $(".secondary").onclick = run;
}
function room() {
  mode = "room";
  keys = {};
  pause.hidden = true;
  let end = step === 5;
  if (end) {
    wayRidge = false;
    step++;
    wayHome = false;
  }
  let pet = driver ? "Clem" : "Winston";
  panel(
    "Home with " + pet,
    '<div class="room" style="background-position:center ' +
      (driver ? "bottom" : "top") +
      '"></div><p>' +
      (end ? "Late orders unlocked! Pick up at Pizza Wave. " : "") +
      (driver
        ? "Clem has stolen a drumstick and is soundchecking the radiator."
        : "Winston has brought you both slippers. Neither one is yours.") +
      '</p><div class="row"><button class="choice" id="pet">' +
      (driver ? "Whistle" : "Pet Winston") +
      '</button><button class="choice" id="leave">Head out</button></div>',
  );
  $("#pet").onclick = () => {
    chime(1);
    chime(3, 0.3);
    $(".panel p").textContent = driver
      ? "Clem whistles back four perfect notes. Then, very softly, “No more chicken.”"
      : "Winston rolls over for belly rubs. Under his paw is the missing remote. The batteries are gone.";
  };
  $("#leave").onclick = run;
}
function flute() {
  mode = "flute";
  let index = 0;
  panel(
    "The missing bar",
    '<small>Tony Duncan · Native American flutist</small><p>Echo Tony’s melody to lull the zombies to sleep.</p><b id="notes"></b><div class="row">' +
      ["1 · A", "2 · C", "3 · E"]
        .map((n) => '<button class="choice tone">' + n + "</button>")
        .join("") +
      '</div><button class="secondary">Hear again</button>',
  );
  function update() {
    $("#notes").innerHTML = tune
      .map((n, i) => (i < index ? "<kbd>✓</kbd>" : n))
      .join(" · ");
  }
  function replay() {
    tune.forEach((n, i) => chime(n, i * 0.5));
  }
  $(".secondary").onclick = replay;
  replay();
  update();
  document.querySelectorAll(".tone").forEach(
    (b, i) =>
      (b.onclick = () => {
        chime(i + 1);
        if (tune[index] === i + 1) index++;
        else {
          index = 0;
          $(".panel p").textContent =
            "The dead shuffle back into position. Try again.";
        }
        update();
        if (index === tune.length) {
          engine.state.quiet = true;
          step = 4;
          wallet.flute = true;
          wallet.cash += 30;
          save();
          flash("Tony’s reward · +$30");
          talk(
            [
              [
                6,
                "There. Twelve sleeping dancers and one very confused pigeon. I’ve covered your gas for the night. Keep this flute. Press L on future shifts to put them to sleep for ten seconds.",
              ],
            ],
            run,
          );
        }
      }),
  );
}
function talk(lines, done) {
  mode = "talk";
  pause.hidden = true;
  keys = {};
  function next() {
    if (!lines.length) {
      done();
      return;
    }
    let [i, s] = lines.shift(),
      tape = i === 7;
    if (tape) chime(0);
    ui.innerHTML =
      '<div class="shade ' +
      (tape ? "vhs" : "dim") +
      '"></div><button class="talk ' +
      (tape ? "tape" : "") +
      '">' +
      (i < 6 ? face(i) : "") +
      "<span><b>" +
      names[i] +
      "</b>" +
      s +
      "<small>Enter &nbsp; ▸</small></span></button>";
    $(".talk").onclick = next;
  }
  next();
}
function conversation(id) {
  talk(script(id, driver, clock > 300), () => {
    if (id === 4) {
      flute();
      return;
    }
    if (id > 0 && id <= 3) {
      wallet.cash += 25;
      save();
      flash("+$25 tip · G to upgrade");
    }
    step = id;
    if (id === 3) flash("Zombies ahead · G for gear or meet Tony");
    run();
  });
}
function run() {
  mode = "play";
  pause.hidden = false;
  view = "";
  keys = {};
  ui.innerHTML =
    '<div class="hud"></div><canvas id="map" width="210" height="210"></canvas><div id="hint"></div><div id="tools"><button id="garage">G · Garage & gear</button><button id="home"></button><button id="ridge"></button></div><div id="toast"></div>';
  $("#garage").onclick = garage;
  $("#ridge").onclick = () => {
    wayHome = false;
    wayRidge = !wayRidge;
    view = "";
    updateHUD();
  };
  $("#home").onclick = () => {
    wayRidge = false;
    wayHome = !wayHome;
    view = "";
    updateHUD();
  };
  updateHUD();
}
const dist = (a, b) => Math.hypot(a.x - b[0], a.z - b[1]);
function nearby(p) {
  return finds.findIndex((f, i) => !found.has(i) && dist(p, f) < 3);
}
function objective() {
  let s = engine.state;
  if (wayHome) return home;
  if (wayRidge) return exit;
  if (
    !s.driving &&
    !s.carry &&
    (step < 3 || loaded) &&
    dist(s.player, [s.car.x, s.car.z]) >= 5
  )
    return [s.car.x, s.car.z, "Your car", "Collect your pizza"];
  return step === 6 ? dispatch().target : route[step];
}
function action() {
  let { player: p, car, driving, carry } = engine.state,
    t = step === 6 ? dispatch().target : route[step];
  if (driving) return "";
  if (dist(p, home) < 3.6) return "Enter home";
  if (step === 6 && !loaded && dist(p, t) < 3.6) return "Load order";
  if (t && dist(p, t) < 3.6 && ((step >= 3 && !loaded) || carry))
    return step === 3
      ? "Meet Tony"
      : step === 4
        ? "Talk to Chase"
        : "Deliver pizza";
  if (nearby(p) >= 0) return "Inspect";
  if (!carry && (step < 3 || loaded) && dist(p, [car.x, car.z]) < 5)
    return "Take pizza";
  return "";
}
function updateHUD() {
  if (engine.state.highway) return roadHUD(engine.state.highway);
  $("#ridge").textContent = wayRidge
    ? "M · Resume route"
    : "M · Mountain route";
  let { player: p, car, driving } = engine.state,
    goal = objective(),
    act = action();
  $(".hud").innerHTML =
    (goal
      ? "<b>" + goal[2] + " · " + Math.ceil(dist(p, goal)) + " m</b>" + goal[3]
      : "<b>Shift complete</b>Free drive") +
    '<div class="status">$' +
    wallet.cash +
    " · " +
    (step === 6
      ? (wallet.jobs || 0) + " late orders"
      : Math.min(step, 3) + "/3 pies") +
    " · " +
    found.size +
    "/5 curios</div>";
  $("#home").textContent = wayHome ? "H · Resume route" : "H · Home";
  $("#toast").textContent =
    clock < notice
      ? message
      : buzz > clock
        ? "Nugblood · " + Math.ceil(buzz - clock) + "s"
        : "";
  $("#hint").innerHTML = driving
    ? "<kbd>WASD</kbd> Drive &nbsp; <kbd>F</kbd> Exit"
    : (act ? "<kbd>E</kbd> " + act + " &nbsp; " : "") +
      (dist(p, [car.x, car.z]) < 5
        ? "<kbd>F</kbd> Enter car"
        : act
          ? ""
          : "<kbd>WASD</kbd> Walk");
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
  g.fillStyle = "#257765";
  g.fillRect(64, 16, 34, 34);
  g.fillStyle = "#ffc46a";
  g.font = "bold 14px monospace";
  g.fillText("H", 109, 182);
  g.fillStyle = "#6bffdd";
  g.fillText("M", 100, 14);
  finds.forEach(([x, z], i) => {
    if (!found.has(i) && (wallet.parts.includes(3) || dist(p, [x, z]) < 15))
      dot(x, z, "#fadc76", 3);
  });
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
  const s = engine.state;
  switch (action()) {
    case "Load order":
      loadOrder();
      break;
    case "Take pizza":
      s.carry = true;
      chime(2);
      break;
    case "Enter home":
      wayHome = false;
      room();
      break;
    case "Inspect": {
      let i = nearby(s.player);
      found.add(i);
      if (i === 4) buzz = clock + 35;
      talk([[8, finds[i][2] + " · " + found.size + "/5\n" + finds[i][3]]], run);
      break;
    }
    case "Deliver pizza":
    case "Meet Tony":
    case "Talk to Chase":
      s.carry = false;
      wayHome = false;
      if (step === 6) finishOrder();
      else conversation(step + 1);
      break;
  }
}
function fire(type) {
  if (!wallet.parts.includes(type)) {
    flash("Press G to buy " + mods[type][0]);
    return;
  }
  let hits = engine.fire(type);
  if (hits === null) return;
  view = "";
  chime(type === 4 ? 2 : 0);
  if (hits) {
    wallet.cash += hits * 5;
    save();
    flash("Park bounty · +$" + hits * 5);
  } else flash(type === 4 ? "Aim toward the zombies" : "No zombies in range");
}
window.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  let k = e.code;
  keys[k] = true;
  if (e.repeat) return;
  if (mode === "flute" && /^Digit[123]$/.test(k))
    document.querySelectorAll(".tone")[Number(k.at(-1)) - 1].click();
  if (mode === "garage" && k === "KeyG") {
    run();
    return;
  }
  if (k === "Escape") {
    if (mode === "play") help(true);
    else if (["paused", "room", "garage"].includes(mode)) run();
    else if (["controls", "choose"].includes(mode)) menu();
  }
  if (k === "Enter" && mode === "talk") {
    e.preventDefault();
    $(".talk").click();
  } else if (mode === "play") {
    if (engine.state.highway) {
      if (k === "KeyM") $("#return").click();
      if (k === "KeyC") $("#cruise").click();
      if (k === "Space") e.preventDefault();
      return;
    }
    if (k === "KeyM") $("#ridge").click();
    if (k === "KeyL" && wallet.flute) {
      if (clock < fluteReady)
        flash("Flute ready in " + Math.ceil(fluteReady - clock) + "s");
      else {
        engine.lullaby();
        fluteReady = clock + 16;
        tune.forEach((n, i) => chime(n, i * 0.38));
        flash("Tony’s lullaby · 10 seconds of peace");
      }
    }
    if (k === "KeyJ") fire(4);
    if (k === "KeyK") fire(5);
    if (k === "KeyG") garage();
    if (k === "KeyH") $("#home").click();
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
    let was = engine.state.highway;
    engine.move(dt, keys);
    if (was && !engine.state.highway) run();
    if (engine.state.highway) {
      wayRidge = false;
      wet = 0;
    }

    updateHUD();
  }
  document.body.classList.toggle(
    "haze",
    cover.hidden && buzz > clock && mode === "play",
  );
  if (cover.hidden && mode !== "paused") {
    let key = [
      innerWidth,
      innerHeight,
      driver,
      step,
      Math.floor(clock * 4),
    ].join();
    if (key !== view || Object.keys(keys).length || engine.moving()) {
      engine.draw(objective(), wet, clock);
      view = key;
    }
  }
  if (rain.width !== innerWidth || rain.height !== innerHeight) {
    rain.width = innerWidth;
    rain.height = innerHeight;
  }
  g.clearRect(0, 0, innerWidth, innerHeight);
  mountainMusic(cover.hidden && !!engine?.state.highway);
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
