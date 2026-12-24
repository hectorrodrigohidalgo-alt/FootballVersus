import { expect, test } from "vitest";
import { POST } from "../../../app/api/comparaciones/route";

const seleccion = {
  liga: "demo",
  temporada: "2026/27",
  local: "norte",
  visitante: "sur",
};

function enviar(body: string) {
  return POST(new Request("http://localhost/api/comparaciones", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  }));
}

test.each([
  seleccion,
  { ...seleccion, local: "sur", visitante: "norte" },
])("200 conserva $local de local y descarta campos ajenos", async (cruce) => {
  const cuerpo = { ...cruce, tipo: "oficial", partidoId: "1", error: true };
  const respuesta = await enviar(JSON.stringify(cuerpo));
  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual(cruce);
});

test.each([
  { visitante: "norte" },
  { liga: "otra", habilitada: true },
  { temporada: "2025/26" },
  { local: "centro" },
  { visitante: "centro" },
])("422 rechaza la selección con %j", async (cambios) => {
  const respuesta = await enviar(JSON.stringify({ ...seleccion, ...cambios }));
  expect(respuesta.status).toBe(422);
  expect(await respuesta.json()).toEqual({ error: expect.any(String) });
});

test.each([
  "{",
  "null",
  "[]",
  JSON.stringify({ ...seleccion, visitante: undefined }),
  JSON.stringify({ ...seleccion, local: 1 }),
  JSON.stringify({ ...seleccion, liga: "" }),
  JSON.stringify({ ...seleccion, temporada: "  " }),
])("400 rechaza un cuerpo incorrecto %s", async (cuerpo) => {
  const respuesta = await enviar(cuerpo);
  expect(respuesta.status).toBe(400);
  expect(await respuesta.json()).toEqual({ error: expect.any(String) });
});
