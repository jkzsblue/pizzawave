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
    let chord = [
      [50, 57, 61, 64],
      [49, 56, 59, 64],
      [47, 54, 57, 61],
      [45, 52, 56, 59],
    ][Math.floor(beat / 16) % 4];
    let i = beat % 16;
    if (!i) chord.forEach((n) => note(n, next, 7, 0.047, "triangle", cityBus));
    if (i % 4 === 0) {
      note(chord[0] - 12, next, 1.55, 0.105, "sine", cityBus);
      note(35, next, 0.24, 0.08, "sine", cityBus);
    }
    let n = chord[[2, 1, 3, 1, 2, 0, 1, 3][i % 8]] + 12;
    if (i % 3 !== 2) {
      note(n, next, 1.4, 0.042, "sine", cityBus);
      note(n, next + 0.58, 1, 0.018, "sine", cityBus);
    }
    if (beat % 32 === 14) note(n + 12, next, 2, 0.025, "sine", cityBus);
    next += 60 / 76 / 2;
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
