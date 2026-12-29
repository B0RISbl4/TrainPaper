import test from "node:test";
import assert from "node:assert/strict";
import { suspension } from "./wires.js";

test("Контактная сеть — крайние опоры, зигзаг и струны короткого пролёта", () => {
  const paths = [], drops = [];
  const lines = { line: pts => paths.push(pts), add: (a,b) => drops.push([a,b]) };
  const masts = [{i:0,z:0},{i:1,z:-60}];
  suspension(lines, masts, 0, i => i%2 ? .3 : -.3, {contact:6,system:1.8,back:54});
  const [top, bottom] = paths;
  assert.deepEqual(bottom[0], [.3,6,54]);
  assert.deepEqual(bottom.at(-1), [.3,6,-60]);
  assert.ok(bottom.some(([x,y,z]) => x === -.3 && z === 0));
  assert.ok(bottom.every((p,i) => !i || p[2] < bottom[i-1][2]));
  for (const [a,b] of drops) {
    assert.ok(top.includes(a) && bottom.includes(b));
    assert.equal(a[2], b[2]);
    assert.ok(a[1]>b[1]);
  }
});
