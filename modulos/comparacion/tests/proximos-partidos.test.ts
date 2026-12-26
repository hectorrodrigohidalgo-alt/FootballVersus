import { expect, test } from "vitest";
import {
  crearCalendarioDemo, edicionDemo, ligaDemo,
} from "../mocks/liga-demo";
import { consultarPartido } from "../servicios/resolver-comparacion";

const [norte, sur, puerto, sierra] = ligaDemo.clubes;
const primero = {
  ...edicionDemo,
  id: "primero",
  local: norte.id,
  visitante: sur.id,
  fecha: "2027-01-15T16:00:00Z",
  estado: "pendiente" as const,
};
const segundo = {
  ...primero, id: "segundo", fecha: "2027-01-15T14:00:00-03:00",
};
const fuera = [
  { ...primero, id: "sin-fecha", fecha: null },
  { ...primero, id: "jugado", estado: "finalizado" as const },
  { ...primero, id: "otra-liga", liga: "otra" },
  { ...primero, id: "otra-temporada", temporada: "2025/26" },
];

test("ordena pendientes con fecha por instante e identificador", async () => {
  const simultaneo = {
    ...primero, id: "otro", local: puerto.id, visitante: sierra.id,
  };
  const calendario = crearCalendarioDemo([
    segundo, primero, ...fuera, simultaneo,
  ]);
  expect(await calendario.partidosProgramados(edicionDemo)).toEqual([
    { id: "otro", fecha: primero.fecha, local: puerto, visitante: sierra },
    { id: "primero", fecha: primero.fecha, local: norte, visitante: sur },
    { id: "segundo", fecha: segundo.fecha, local: norte, visitante: sur },
  ]);
  const otra = { ...edicionDemo, liga: "otra" };
  expect(await calendario.partidosProgramados(otra)).toEqual([]);
});

test("un identificador fuera del listado no abre una ficha", async () => {
  const calendario = crearCalendarioDemo([primero, ...fuera]);
  for (const id of [...fuera.map((p) => p.id), "desconocido"]) {
    const ficha = await consultarPartido(edicionDemo, id, calendario);
    expect(ficha).toBeUndefined();
  }
});

test("abre el segundo cruce con la misma localía y usa su corte", async () => {
  const fecha = "2027-02-01T20:00:00Z";
  const calendario = crearCalendarioDemo([
    primero, segundo,
    { ...primero, id: "antes", visitante: puerto.id },
    { ...primero, id: "despues", fecha, visitante: sierra.id },
    { ...primero, id: "otro", fecha, local: puerto.id },
  ]);
  const ficha = await consultarPartido(edicionDemo, segundo.id, calendario);
  expect(ficha).toEqual({
    local: norte, visitante: sur,
    comparacion: {
      ...edicionDemo, local: norte.id, visitante: sur.id, tipo: "oficial",
      partidoId: segundo.id, fecha: segundo.fecha,
      calendarios: {
        local: [{ partidoId: "despues", fecha, rival: sierra }],
        visitante: [{ partidoId: "otro", fecha, rival: puerto }],
      },
    },
  });
});
