import { expect, test } from "vitest";
import { validarComparacion } from "../servicios/validar-comparacion";
import type { Calendario } from "../tipos/comparacion";

const seleccion = {
  liga: "primera",
  temporada: "2026/27",
  local: "norte",
  visitante: "sur",
};

const calendario: Pick<Calendario, "clubesHabilitados"> = {
  async clubesHabilitados(liga, temporada) {
    if (liga === "segunda") return ["sur", "centro"];
    if (temporada === "2025/26") return ["norte", "centro"];
    return ["norte", "sur"];
  },
};

test("acepta dos clubes inscritos en la misma edición", async () => {
  const resultado = await validarComparacion(seleccion, calendario);
  expect(resultado).toEqual(seleccion);
});

test("rechaza al mismo club en ambos roles", async () => {
  const cruce = { ...seleccion, local: "sur" };
  expect(await validarComparacion(cruce, calendario)).toEqual({
    error: "El local y el visitante deben ser distintos.",
  });
});

test.each([
  { liga: "segunda" },
  { temporada: "2025/26" },
])("comprueba las inscripciones de la edición %j", async (cambios) => {
  const cruce = { ...seleccion, ...cambios };
  expect(await validarComparacion(cruce, calendario)).toEqual({
    error: "Selecciona clubes de la liga y temporada habilitadas.",
  });
});
