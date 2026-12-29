import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { readFile } from "node:fs/promises";
import { Materials } from "./materials.js";
import { Batch } from "./geometry.js";
import { Palette } from "./palette.js";

// FileLoader сообщает прогресс даже для встроенного data: URI.
globalThis.ProgressEvent ??= class extends Event {};
const materials = () => new Materials({}, {}, new Palette());

test("glTF скамейки сохраняет авторские нормали и индексы", async () => {
  const file = new URL("../../assets/models/bench.gltf", import.meta.url);
  const { scene } = await new GLTFLoader().parseAsync(await readFile(file, "utf8"), "");
  const before = scene.children.map(mesh => mesh.geometry);
  materials().stylize(scene);
  for (const [i, mesh] of scene.children.entries()) {
    assert.equal(mesh.geometry, before[i]);
    assert.ok(mesh.geometry.attributes.normal);
    assert.ok(mesh.geometry.index);
    assert.equal(mesh.material.side, THREE.DoubleSide);
    assert.equal(mesh.material.depthWrite, true);
  }
});

test("нет NORMAL — плоские нормали для индексированных и обычных треугольников", () => {
  for (const indexed of [true, false]) {
    const geometry = new THREE.BoxGeometry();
    const mesh = new THREE.Mesh(indexed ? geometry : geometry.toNonIndexed());
    mesh.geometry.deleteAttribute("normal");
    materials().stylize(mesh);
    assert.equal(mesh.geometry.index, null);
    assert.equal(mesh.geometry.attributes.normal.count, 36);
    assert.equal(mesh.geometry.attributes.normal.getX(0), 1);
  }
});

test("glTF OPAQUE игнорирует альфу, MASK вырезает, BLEND стекла не пишет глубину", () => {
  const m = materials();
  for (const [props, mode] of [[{ opacity: .3 }, "OPAQUE_MAP"], [{ alphaTest: .4, opacity: .6 }, "MASK_MAP"],
    [{ transparent: true, name: "glass", opacity: .3 }, "GLASS"]]) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshStandardMaterial(props));
    m.stylize(mesh);
    assert.ok(mode in mesh.material.defines);
    assert.equal(mesh.material.transparent, mode === "GLASS");
    assert.equal(mesh.material.depthWrite, mode !== "GLASS");
    if (mode === "MASK_MAP") assert.equal(mesh.material.uniforms.uCutoff.value, .4);
  }
});

test("смешанный BLEND-атлас пишет глубину только в плотных пикселях", () => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(),
    new THREE.MeshStandardMaterial({ map: new THREE.Texture(), transparent: true }));
  materials().stylize(mesh);
  const [solid] = mesh.children;
  assert.equal(solid.geometry, mesh.geometry);
  assert.equal(solid.material.depthWrite, true);
  assert.equal(solid.material.uniforms.uCutoff.value, .999);
  assert.equal(mesh.material.depthWrite, false);
  assert.ok("TRANSLUCENT_ONLY" in mesh.material.defines);
});

test("повторное использование материала не теряет слоты и учитывает цвета вершин", () => {
  const src = new THREE.MeshStandardMaterial({ name: "slot:plate" });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(), src);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(), src);
  b.geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(16), 4));
  materials().stylize(new THREE.Group().add(a,b));
  assert.equal(a.userData.slot, "plate");
  assert.equal(b.userData.slot, "plate");
  assert.equal(a.material.vertexColors, false);
  assert.equal(b.material.vertexColors, true);
});

test("зеркальная деталь Batch сохраняет ориентацию граней относительно нормалей", () => {
  const mesh = new Batch().add(new THREE.PlaneGeometry(), "#ffffff", new THREE.Matrix4().makeScale(-1,2,1)).geometry();
  const vertex = i => new THREE.Vector3().fromBufferAttribute(mesh.attributes.position, i);
  const n = new THREE.Triangle(vertex(0), vertex(1), vertex(2)).getNormal(new THREE.Vector3());
  assert.equal(n.z, mesh.attributes.normal.getZ(0));
});
