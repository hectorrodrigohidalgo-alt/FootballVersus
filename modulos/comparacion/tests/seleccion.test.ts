import { expect, test } from "vitest";
import { cambiarLocal } from "../servicios/seleccion";

const local = { id: "norte", nombre: "Atlético Norte" };
const visitante = { id: "sur", nombre: "Deportivo Sur" };

test("cambiar el local por un tercer club conserva el visitante", () => {
  const nuevo = { id: "centro", nombre: "Unión Central" };
  expect(cambiarLocal({ local, visitante }, nuevo)).toEqual({
    local: nuevo,
    visitante,
  });
});

test("limpiar el visitante si el nuevo local tiene su identificador", () => {
  expect(cambiarLocal({ local, visitante }, { ...visitante })).toEqual({
    local: visitante,
    visitante: undefined,
  });
});
