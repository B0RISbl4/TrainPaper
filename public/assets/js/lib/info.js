// @ts-check
// Общая панель основного 2D-вида и классической SVG-сцены.
import { localTime } from "./app.js";
import { city } from "./names.js";
import { delayInfo, eventWord, numberText } from "./trains.js";

const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @param {any} item @param {any} station */
export function updateInfo(item, station) {
  const info = $("info");
  if (!info) return;
  info.classList.toggle("empty", !item || !station);
  if (!item || !station) return;
  const t = item.train;
  const time = (/** @type {any} */ e) => localTime((e.expected ?? e.plan) * 1000, station.utcOffset);
  const both = t.arrival && t.departure;
  const txt = (/** @type {string} */ id, /** @type {string} */ value) => {
    if ($(id).textContent !== value) $(id).textContent = value;
  };
  txt("number", `№ ${numberText(t)}`);
  txt("category", t.type === "suburban" ? "Приг" : t.type === "long" ? "ПДС" : "Поезд");
  txt("from", city(t.from) || "—");
  txt("to", city(t.to) || "—");
  txt("kTime", both ? "Приб. / отпр." : eventWord(item));
  txt("vTime", both ? `${time(t.arrival)} / ${time(t.departure)}` : time(t.arrival || t.departure));
  const delay = delayInfo(item);
  txt("vDelay", delay.text);
  $("vDelay").className = delay.level;
  txt("vPlace", `${t.platform || "—"} / ${t.track || "—"}`);
}

/** Плавно сменить содержимое панели: гаснет, меняется, проявляется (CSS: #info.swap). @param {() => void} change */
export function swapInfo(change) {
  const info = $("info");
  if (!info) { change(); return; }
  info.classList.add("swap");
  change();
  requestAnimationFrame(() => info.classList.remove("swap"));
}
