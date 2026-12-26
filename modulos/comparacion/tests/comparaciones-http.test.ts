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
  {
    cruce: seleccion,
    tipo: "oficial",
    datos: {
      partidoId: "demo-norte-sur",
      fecha: "2027-01-15T21:00:00.000Z",
      calendarios: { local: expect.any(Array), visitante: expect.any(Array) },
    },
  },
  {
    cruce: { ...seleccion, local: "sur", visitante: "norte" },
    tipo: "hipotetico",
    datos: {},
  },
])("200 resuelve el cruce $tipo según el calendario", async ({
  cruce, tipo, datos,
}) => {
  const respuesta = await enviar(JSON.stringify({
    ...cruce, tipo: "oficial", partidoId: "1", fecha: null, error: true,
    calendarios: { local: ["intruso"] },
  }));
  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual({ ...cruce, tipo, ...datos });
});

test("los calendarios se calculan desde el partido solicitado", async () => {
  const cruce = { ...seleccion, local: "sierra", visitante: "sur" };
  const respuesta = await enviar(JSON.stringify(cruce));
  expect(respuesta.status).toBe(200);
  expect((await respuesta.json()).calendarios).toEqual({
    local: [{
      partidoId: "demo-sierra-norte",
      fecha: "2027-02-13T21:00:00.000Z",
      rival: {
        id: "norte", nombre: "Atlético Norte", escudo: "/atletico-norte.svg",
      },
    }],
    visitante: [{
      partidoId: "demo-sur-puerto",
      fecha: "2027-02-13T21:00:00.000Z",
      rival: {
        id: "puerto", nombre: "Puerto Azul", escudo: "/puerto-azul.svg",
      },
    }],
  });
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
