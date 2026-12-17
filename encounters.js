// Lantern Park's firing line faces north. Each breach costs one barricade plank.
export const line = [-24, -62, "Lantern Range", "Defend the barricade"];
export function startRange() {
  return {
    wave: 1,
    hp: 4,
    kills: 0,
    elapsed: 0,
    spawned: 0,
    rest: 0,
    targets: [],
    damage: 0,
  };
}
export function advance(r, dt, sleep) {
  if (r.result) return;
  r.damage = Math.max(0, r.damage - dt);
  if (r.rest > 0) {
    r.rest -= dt;
    if (r.rest <= 0) {
      r.wave++;
      r.elapsed = r.spawned = 0;
    }
    return;
  }
  const count = 2 + r.wave;
  r.elapsed += dt;
  if (r.spawned < count && r.elapsed > 0.75 + r.spawned * (2 - 0.27 * r.wave)) {
    const i = r.spawned++;
    r.targets.push({
      x: -24 + (i % 2 ? -1 : 1) * (1.8 + Math.random() * 4),
      z: -86 + Math.random() * 2,
      pace: 1.1 + r.wave * 0.56 + Math.random() * 0.55,
    });
  }
  for (const m of r.targets) {
    if (m.down || sleep > 0) continue;
    m.z += dt * m.pace;
    m.x += (-24 - m.x) * dt * m.pace * 0.045;
    if (m.z > -64) {
      m.down = true;
      r.hp = Math.max(0, r.hp - 1);
      r.damage = 0.5;
    }
  }
  if (r.hp <= 0) r.result = "lost";
  else if (r.spawned === count && r.targets.every((m) => m.down)) {
    if (r.wave === 3) r.result = "won";
    else r.rest = 2.5;
  }
}
// Leave enough time for quiet drives between encounters. The figures never announce intent.
export function haunt(s, dt, valid) {
  if (s.resolved || s.highway || s.range) {
    s.visitor = null;
    return;
  }
  const p = s.player;
  if (s.visitor) {
    const m = s.visitor,
      d = Math.hypot(p.x - m.x, p.z - m.z);
    m.age += dt;
    if (m.age > 16 || d > 36 || d < 1.1) {
      s.visitor = null;
      return;
    }
    if (m.age > 3 && m.kind !== 0) {
      const v = ((m.kind === 1 ? 1.1 : -0.55) * dt) / d;
      let x = m.x + (p.x - m.x) * v,
        z = m.z + (p.z - m.z) * v;
      if (valid({ x, z }, 8.6)) {
        m.x = x;
        m.z = z;
      }
    }
    return;
  }
  s.wait -= dt;
  if (s.wait > 0 || Math.hypot(p.x + 24, p.z + 72) < 21) return;
  for (let distance of [16, 12, 8]) {
    let a = p.a + (Math.random() - 0.5) * 0.38;
    let x = p.x + Math.sin(a) * distance,
      z = p.z - Math.cos(a) * distance;
    if (
      !valid({ x, z }, 8.4) ||
      !valid({ x: (p.x + x) / 2, z: (p.z + z) / 2 }, 8.4)
    )
      continue;
    s.visitor = { x, z, age: 0, kind: s.seen++ % 3 };
    s.wait = 28 + Math.random() * 38;
    return;
  }
}
