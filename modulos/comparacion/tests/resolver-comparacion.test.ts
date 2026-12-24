import { expect, test } from "vitest";
import { crearCalendarioDemo } from "../mocks/liga-demo";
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

test("elige la fecha más próxima y desempata por identificador", async () => {
  const calendario = crearCalendarioDemo([
    { ...pendiente, id: "b", fecha: null },
    { ...pendiente, id: "c", fecha: "2027-01-10T15:00:00-03:00" },
    { ...pendiente, id: "d" },
    pendiente,
  ]);
  expect(await resolverComparacion(seleccion, calendario)).toEqual({
    ...seleccion, tipo: "oficial", partidoId: "a", fecha: pendiente.fecha,
  });
});

test("un partido sin fecha sigue siendo oficial", async () => {
  const calendario = crearCalendarioDemo([{ ...pendiente, fecha: null }]);
  expect(await resolverComparacion(seleccion, calendario)).toEqual({
    ...seleccion, tipo: "oficial", partidoId: "a", fecha: null,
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
