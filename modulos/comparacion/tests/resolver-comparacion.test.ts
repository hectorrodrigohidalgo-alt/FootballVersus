import { expect, test } from "vitest";
import { crearCalendarioDemo, ligaDemo } from "../mocks/liga-demo";
import { resolverComparacion } from "../servicios/resolver-comparacion";

const seleccion = {
  liga: "demo",
  temporada: "2026/27",
  local: "norte",
  visitante: "sur",
};
const pendiente = {
  ...seleccion,
  id: "a",
  fecha: "2027-01-10T16:00:00Z",
  estado: "pendiente" as const,
};
const [norte, sur, puerto, sierra] = ligaDemo.clubes;

test("elige la fecha más próxima y desempata por identificador", async () => {
  const calendario = crearCalendarioDemo([
    { ...pendiente, id: "b", fecha: null },
    { ...pendiente, id: "c", fecha: "2027-01-10T15:00:00-03:00" },
    { ...pendiente, id: "d" },
    pendiente,
  ]);
  expect(await resolverComparacion(seleccion, calendario)).toEqual({
    ...seleccion, tipo: "oficial", partidoId: "a", fecha: pendiente.fecha,
    calendarios: {
      local: [
        { partidoId: "c", fecha: "2027-01-10T15:00:00-03:00", rival: sur },
      ],
      visitante: [
        { partidoId: "c", fecha: "2027-01-10T15:00:00-03:00", rival: norte },
      ],
    },
  });
});

test("ordena los rivales en casa y fuera solo después del cruce", async () => {
  const fecha = "2027-05-30T19:00:00Z";
  const posterior = { ...pendiente, fecha };
  const siguiente = "2027-01-10T13:01:00-03:00";
  const calendario = crearCalendarioDemo([
    { ...posterior, id: "b", visitante: "sierra" },
    { ...posterior, id: "c", local: "puerto" },
    { ...pendiente, id: "d", local: "puerto", visitante: "norte",
      fecha: siguiente },
    { ...pendiente, id: "e", local: "sur", visitante: "sierra",
      fecha: siguiente },
    pendiente,
    { ...pendiente, id: "antes", local: "sierra", fecha: "2027-01-09" },
    { ...pendiente, id: "simultaneo", visitante: "puerto" },
    { ...posterior, id: "otra-liga", liga: "otra" },
    { ...posterior, id: "otra-temporada", temporada: "2027/28" },
    { ...posterior, id: "jugado", estado: "finalizado" },
    { ...posterior, id: "ajeno", local: "puerto", visitante: "sierra" },
  ]);
  expect(await resolverComparacion(seleccion, calendario)).toEqual({
    ...seleccion, tipo: "oficial", partidoId: "a", fecha: pendiente.fecha,
    calendarios: {
      local: [
        { partidoId: "d", fecha: siguiente, rival: puerto },
        { partidoId: "b", fecha, rival: sierra },
      ],
      visitante: [
        { partidoId: "e", fecha: siguiente, rival: sierra },
        { partidoId: "c", fecha, rival: puerto },
      ],
    },
  });
});

test("un partido sin fecha sigue siendo oficial", async () => {
  const calendario = crearCalendarioDemo([{ ...pendiente, fecha: null }]);
  expect(await resolverComparacion(seleccion, calendario)).toEqual({
    ...seleccion, tipo: "oficial", partidoId: "a", fecha: null,
    calendarios: { local: [], visitante: [] },
  });
});

test("descarta finalizados, otras ediciones y otros cruces", async () => {
  const calendario = crearCalendarioDemo([
    { ...pendiente, estado: "finalizado" },
    { ...pendiente, liga: "otra" },
    { ...pendiente, temporada: "2025/26" },
    { ...pendiente, local: "centro" },
    { ...pendiente, visitante: "centro" },
    { ...pendiente, local: "sur", visitante: "norte" },
  ]);
  expect(await resolverComparacion(seleccion, calendario)).toEqual({
    ...seleccion, tipo: "hipotetico",
  });
});

test("valida antes de buscar y propaga los fallos del calendario", async () => {
  const calendario = {
    ...crearCalendarioDemo([]),
    async proximoPendiente(): Promise<never> {
      throw new Error("Calendario no disponible");
    },
  };
  const invalida = { ...seleccion, liga: "otra" };
  expect(await resolverComparacion(invalida, calendario)).toEqual({
    error: expect.any(String),
  });
  await expect(resolverComparacion(seleccion, calendario))
    .rejects.toThrow("Calendario no disponible");
});
