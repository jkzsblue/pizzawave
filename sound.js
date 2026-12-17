let ridge = false,
  cityBus,
  ridgeBus;
let ctx,
  out,
  hiss,
  beat = 0,
  next = 0;
export function sound(on) {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
    cityBus = ctx.createGain();
    ridgeBus = ctx.createGain();
    cityBus.connect(out);
    ridgeBus.connect(out);
    ridgeBus.gain.value = 0;
    let buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    let data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    let source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    let filter = ctx.createBiquadFilter();
    filter.frequency.value = 1400;
    hiss = ctx.createGain();
    hiss.gain.value = 0.07;
    source.connect(filter).connect(hiss).connect(out);
    source.start();
    next = ctx.currentTime + 0.1;
    setInterval(schedule, 80);
  }
  ctx.resume();
  out.gain.setTargetAtTime(on ? 0.65 : 0, ctx.currentTime, 0.05);
}
export function weather(w) {
  if (hiss) hiss.gain.setTargetAtTime(w * 0.07, ctx.currentTime, 0.5);
}
function note(n, t, d, v, type = "sine", bus = out) {
  let a = ctx.createOscillator(),
    g = ctx.createGain();
  a.type = type;
  a.frequency.value = 440 * 2 ** ((n - 69) / 12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(d * 0.2, 0.34));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(g).connect(bus);
  a.start(t);
  a.stop(t + d);
}
function schedule() {
  if (next < ctx.currentTime) next = ctx.currentTime;
  while (next < ctx.currentTime + 0.3) {
    if (ridge) {
      const chord = [
        [45, 52, 59, 61],
        [42, 49, 56, 57],
        [38, 45, 52, 54],
        [40, 47, 54, 59],
      ][Math.floor(beat / 12) % 4];
      const i = beat % 12;
      if (i === 0)
        for (const pitch of chord)
          note(pitch, next, 9, 0.062, "sine", ridgeBus);
      // A swaying six-eight melody with a quiet answering echo.
      const phrase = [1, 2, 3, -1, 2, -1, 0, 1, 3, 2, -1, 1];
      if (phrase[i] >= 0) {
        const pitch = chord[phrase[i]] + 12 + (beat % 48 === 32 ? 12 : 0);
        note(pitch, next, 2.6, 0.065, "triangle", ridgeBus);
        note(pitch, next + 0.8, 2.8, 0.026, "sine", ridgeBus);
        note(pitch + 12, next, 1.7, 0.009, "sine", ridgeBus);
      }
      next += 60 / 62 / 2;
      beat++;
      continue;
    }
    // Sparse felt-piano chords, slowly drifting tape harmonics and rain.
    const chord = [
      [45, 52, 60, 64],
      [41, 48, 57, 60],
      [38, 45, 53, 64],
      [40, 47, 55, 62],
    ][Math.floor(beat / 16) % 4];
    const i = beat % 16;
    if (!i)
      chord.forEach((n, j) =>
        note(n + j * 0.028, next + j * 0.075, 9, 0.048, "sine", cityBus),
      );
    if (i === 4 || i === 7 || i === 12) {
      const n = chord[i === 4 ? 3 : i === 7 ? 2 : 1] + 12;
      note(n, next, 3.5, 0.038, "triangle", cityBus);
      note(n - 0.08, next + 0.64, 4, 0.017, "sine", cityBus);
    }
    if (beat % 64 === 56) note(35, next, 5, 0.05, "sine", cityBus);
    next += 60 / 64 / 2;
    beat++;
  }
}
export function chime(n, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  if (!n) {
    note(34, t, 2, 0.17, "triangle");
    note(35, t, 2, 0.15);
    return;
  }
  const pitch = [0, 69, 72, 76][n];
  note(pitch, t, 0.85, 0.16);
  note(pitch + 12, t, 0.55, 0.028);
}

export function mountainMusic(enabled) {
  if (!ctx || enabled === ridge) return;
  ridge = enabled;
  beat = 0;
  next = ctx.currentTime + 0.03;
  cityBus.gain.setTargetAtTime(enabled ? 0 : 1, ctx.currentTime, 0.65);
  ridgeBus.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.65);
}
export function report(hit) {
  if (!ctx) return;
  note(48, ctx.currentTime, 0.14, 0.23, "triangle");
  note(31, ctx.currentTime, 0.38, 0.31);
  if (hit) note(82, ctx.currentTime + 0.06, 0.26, 0.05);
}
