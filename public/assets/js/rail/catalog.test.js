import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { parseJsonc } from "../../../engine/core/data.js";
import { TrainCatalog } from "./catalog.js";
import { demoBoard } from "../lib/demo.js";
import { city } from "../lib/names.js";

const data = async file => parseJsonc(await readFile(new URL("../../"+file,import.meta.url), "utf8"));
test("Каталог выбирает спрайты по номеру, типу и порядку правил", async () => {
  const catalog = Object.assign(new TrainCatalog(), await data("data/trains.jsonc"));
  assert.equal(catalog.typeFor({number:"005"}), "fpk-double");
  assert.equal(catalog.typeFor({number:"104А"}), "fpk-double");
  assert.equal(catalog.typeFor({number:"751А"}), "emu-fast");
  assert.equal(catalog.typeFor({number:"7511", type:"long"}), "fpk-long");
  assert.equal(catalog.typeFor({number:"6001", type:"suburban"}), "emu-fast");
  assert.equal(catalog.typeFor({number:"751А"}, [{number:"^751А$", use:"special"}]), "special");
  assert.equal(catalog.typeFor({number:"6507"}), "emu-fast");
  assert.equal(catalog.typeFor({number:"6713А"}), "emu-ep2d");
  assert.equal(catalog.typeFor({number:"7511", type:"suburban"}), "emu-ep2d");
  const scene = await data("scenes/flat.jsonc");
  const train = scene.objects.find(o => o.components.some(c => c.type === "FlatTrain"));
  const sizes = await data("img/sprites/sprites.json");
  for (const type of Object.values(catalog.types)) {
    for (const [role, file] of Object.entries(type.sprites || {})) {
      const layer = train.children.find(o => o.tags?.includes("sprite:"+role));
      const sprite = layer.components.find(c => c.type === "Sprite");
      assert.deepEqual(sizes[file.split("/").pop().replace(".svg", "")].size, sprite.size);
      assert.match(await readFile(new URL("../../"+file,import.meta.url), "utf8"), /^<svg/);
    }
  }
});

test("Демо не подставляет один город на обоих концах маршрута", () => {
  for (const name of ["Москва Октябрьская", "Санкт-Петербург-Главный"]) {
    for (const t of demoBoard({name}, 1800000000000).trains) assert.notEqual(city(t.from), city(t.to));
  }
});
