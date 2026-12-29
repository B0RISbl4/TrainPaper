// Геометрия пролётов общая для обеих моделей контактной сети.
// В узлах струн координаты берём прямо с полилиний, включая короткий первый пролёт.
export function suspension(lines, masts, x, zig, { contact, system, sag = 1.1, back }) {
  if (!masts.length) return;
  const supports = back > 0 ? [{ i: -1, z: masts[0].z + back }, ...masts] : masts;
  const upper = [], lower = [];
  for (let k = 1; k < supports.length; k++) {
    const a = supports[k - 1], b = supports[k];
    const count = Math.max(2, Math.ceil(Math.abs(a.z - b.z) / 6.5));
    for (let j = k === 1 ? 0 : 1; j <= count; j++) {
      const t = j / count, z = a.z + (b.z - a.z) * t;
      const u = [x, contact + system - sag * 4 * t * (1 - t), z];
      const l = [x + zig(a.i) * (1 - t) + zig(b.i) * t, contact, z];
      upper.push(u);
      lower.push(l);
      if (j > 0 && j < count) lines.add(u, l, .007, "wire");
    }
  }
  lines.line(upper, .015, "wire");
  lines.line(lower, .014, "wire");
}
