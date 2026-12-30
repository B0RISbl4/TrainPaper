// @ts-check
import { city } from "./names.js";

/** Один тестовый рейс у выбранной станции. Состав задан явно, даже если для него ещё нет правил. */
export function mockBoard(catalog, id, station, filter, now = Date.now()) {
  if (!Object.hasOwn(catalog.types, id)) throw new Error(`Неизвестный состав «${id}»`);
  const { name, mock } = catalog.types[id];
  const here = station.name || "Станция";
  const other = city(here) === "Тверь" ? "Москва Октябрьская" : "Тверь";
  const departure = filter === "departures";
  const kind = departure ? "departure" : "arrival";
  const time = Math.floor(now / 60000) * 60 + (departure ? 300 : 0);
  const event = { plan: time, expected: time, actual: departure ? null : time };
  return {
    mockName: name || id,
    trains: [{
      id: `mock:${id}:${station.id}:${kind}`, mockType: id, kind,
      number: mock?.number || "0001", type: mock?.type || "other",
      from: departure ? here : other, to: departure ? other : here,
      arrival: departure ? null : event, departure: departure ? event : null,
      status: "IN", platform: "1", track: "1", delay: 0,
    }],
  };
}
