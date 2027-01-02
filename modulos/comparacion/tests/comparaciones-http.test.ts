import { afterEach, expect, test, vi } from "vitest";
import { POST } from "../../../app/api/comparaciones/route";

const seleccion = {
  liga: "demo",
  temporada: "2026/27",
  local: "norte",
  visitante: "sur",
};
const norte = ["V", "D", "D", "E", "V"];
const sur = ["V", "V", "V", "D", "E"];
const surEnCasa = ["V", "V", "V", "V", "E"];
const norteFuera = ["D", "V", "D", "V"];
const porEquipo = { local: expect.any(Array), visitante: expect.any(Array) };
const procedencia = { formaReciente: porEquipo, formaPorLocalia: porEquipo };

function enviar(body: string) {
  return POST(new Request("http://localhost/api/comparaciones", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  }));
}

afterEach(() => {
  vi.useRealTimers();
});

test("cada casilla conserva su procedencia al conocerse el quinto en casa",
  async () => {
    vi.useFakeTimers();
    const corte = Date.parse("2027-01-23T18:00:00Z");
    const primera = {
      temporada: "2026/27", division: "Primera División",
      esDivisionOrigen: false,
    };
    const segunda = {
      temporada: "2025/26", division: "Segunda División",
      esDivisionOrigen: true,
    };
    async function enCasa(visitante: string) {
      const cruce = { ...seleccion, local: "sur", visitante };
      const respuesta = await enviar(JSON.stringify(cruce));
      expect(respuesta.status).toBe(200);
      const ficha = await respuesta.json();
      return {
        resultados: ficha.formaPorLocalia.local,
        procedencia: ficha.procedencia.formaPorLocalia.local,
      };
    }
    const mixta = {
      resultados: ["V", "V", "V", "V", "E"],
      procedencia: [segunda, primera, primera, primera, primera],
    };
    vi.setSystemTime(corte - 1);
    expect(await enCasa("norte")).toEqual(mixta);
    expect(await enCasa("sierra")).toEqual(mixta);
    vi.setSystemTime(corte);
    expect(await enCasa("norte")).toEqual({
      resultados: ["V", "V", "V", "E", "D"],
      procedencia: Array(5).fill(primera),
    });
    // Sur–Sierra empieza justo cuando se recibe el quinto marcador.
    expect(await enCasa("sierra")).toEqual(mixta);
  },
);

test.each([
  {
    cruce: seleccion,
    tipo: "oficial",
    datos: {
      formaReciente: { local: norte, visitante: sur },
      formaPorLocalia: {
        local: ["V", "D", "D", "E"], visitante: ["E", "V", "V", "V", "D"],
      },
      partidoId: "demo-norte-sur",
      fecha: "2027-01-15T21:00:00.000Z",
    },
  },
  {
    cruce: { ...seleccion, local: "sur", visitante: "norte" },
    tipo: "hipotetico",
    datos: {
      formaReciente: { local: sur, visitante: norte },
      formaPorLocalia: { local: surEnCasa, visitante: norteFuera },
    },
  },
])("200 resuelve el cruce $tipo según el calendario", async ({
  cruce, tipo, datos,
}) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-28T12:00:00Z"));
  const respuesta = await enviar(JSON.stringify({
    ...cruce, tipo: "oficial", partidoId: "1", fecha: null, error: true,
    calendarios: { local: ["intruso"] },
    formaReciente: { local: ["D"] },
    formaPorLocalia: { local: ["V"] },
    procedencia: { formaReciente: "intruso" },
  }));
  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual({
    ...cruce, tipo, ...datos, procedencia,
    calendarios: { local: expect.any(Array), visitante: expect.any(Array) },
  });
});

test("la simulación usa el reloj del servidor en cada consulta", async () => {
  vi.useFakeTimers();
  const fecha = "2027-02-13T21:00:00.000Z";
  const cruce = {
    ...seleccion, local: "sur", visitante: "norte", tipo: "hipotetico",
  };
  const cuerpo = JSON.stringify({ ...cruce, consulta: "2027-01-01" });
  vi.setSystemTime(new Date(fecha));
  const respuesta = await enviar(cuerpo);
  expect(respuesta.status).toBe(200);
  const formas = {
    procedencia,
    formaReciente: { local: ["V", "V", "D", "E", "D"], visitante: norte },
    formaPorLocalia: {
      local: ["V", "V", "V", "E", "D"], visitante: norteFuera,
    },
  };
  expect(await respuesta.json()).toEqual({
    ...cruce, ...formas,
    calendarios: {
      local: [{
        partidoId: "demo-sur-puerto", fecha,
        rival: {
          id: "puerto", nombre: "Puerto Azul", escudo: "/puerto-azul.svg",
        },
      }],
      visitante: [{
        partidoId: "demo-sierra-norte", fecha,
        rival: {
          id: "sierra", nombre: "Unión Sierra", escudo: "/union-sierra.svg",
        },
      }],
    },
  });

  vi.setSystemTime(new Date(Date.parse(fecha) + 1));
  const posterior = await enviar(cuerpo);
  expect(await posterior.json()).toEqual({
    ...cruce, ...formas, calendarios: { local: [], visitante: [] },
  });
});

test("abre el último cruce sin fecha como oficial", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-28T12:00:00Z"));
  const cruce = { ...seleccion, local: "puerto", visitante: "sierra" };
  const respuesta = await enviar(JSON.stringify(cruce));
  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual({
    ...cruce, tipo: "oficial", partidoId: "demo-puerto-sierra", fecha: null,
    procedencia,
    formaReciente: { local: ["D", "E", "D", "E"], visitante: ["D", "V"] },
    formaPorLocalia: { local: ["D", "D"], visitante: ["D"] },
    calendarios: { local: [], visitante: [] },
  });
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
    }, {
      partidoId: "demo-puerto-sierra",
      fecha: null,
      rival: {
        id: "puerto", nombre: "Puerto Azul", escudo: "/puerto-azul.svg",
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
