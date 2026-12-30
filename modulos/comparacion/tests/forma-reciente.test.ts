import { afterEach, expect, test, vi } from "vitest";
import { crearCalendarioDemo, edicionDemo } from "../mocks/liga-demo";
import {
  consultarPartido, resolverComparacion,
} from "../servicios/resolver-comparacion";

const seleccion = { ...edicionDemo, local: "norte", visitante: "sur" };
const oficial = {
  ...seleccion, id: "oficial", fecha: "2027-01-10T16:00:00Z",
  estado: "pendiente" as const, competicion: "liga" as const,
};
const jugado = {
  ...oficial, id: "jugado", visitante: "puerto", estado: "finalizado" as const,
  fecha: "2027-01-05T16:00:00Z",
  marcadorReglamentario: {
    local: 2, visitante: 0, conocidoEn: "2027-01-08T12:00:00Z",
  },
};

afterEach(() => vi.useRealTimers());

test.each([
  ["2027-01-08T11:59:59.999Z", []],
  ["2027-01-08T12:00:00Z", ["V"]],
  ["2027-01-10T16:00:00Z", ["V", "E"]],
  ["2027-01-11T00:00:00Z", ["V", "E"]],
] as const)("ambas entradas a la ficha oficial al abrir a %s", async (
  consulta, local,
) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(consulta));
  const calendario = crearCalendarioDemo([
    oficial, jugado,
    { ...jugado, id: "antes", fecha: "2027-01-07T16:00:00Z",
      marcadorReglamentario: {
        local: 1, visitante: 1, conocidoEn: "2027-01-10T12:59:59.999-03:00",
      } },
    { ...jugado, id: "al-inicio", marcadorReglamentario: {
      local: 0, visitante: 1, conocidoEn: oficial.fecha,
    } },
    { ...jugado, id: "después", marcadorReglamentario: {
      local: 0, visitante: 2, conocidoEn: "2027-01-10T16:00:00.001Z",
    } },
  ]);
  const desdeSelector = await resolverComparacion(seleccion, calendario);
  const desdeLiga = await consultarPartido(edicionDemo, oficial.id, calendario);
  expect(desdeSelector).toMatchObject({
    tipo: "oficial", formaReciente: { local, visitante: [] },
  });
  expect(desdeLiga?.comparacion).toEqual(desdeSelector);
});

test.each(["hipotetico", "oficial"])(
  "en el cruce %s sin fecha la recepción tardía respeta el orden de juego",
  async (tipo) => {
    vi.useFakeTimers();
    const calendario = crearCalendarioDemo([
      ...(tipo === "oficial" ? [{ ...oficial, fecha: null }] : []),
      { ...jugado, id: "segundo", local: "sur", visitante: "norte",
        fecha: "2027-01-07T16:00:00Z", marcadorReglamentario: {
          local: 0, visitante: 0, conocidoEn: "2027-01-07T18:00:00Z",
        } },
      jugado,
    ]);
    vi.setSystemTime(new Date("2027-01-08T11:59:59.999Z"));
    expect(await resolverComparacion(seleccion, calendario)).toMatchObject({
      tipo, formaReciente: { local: ["E"], visitante: ["E"] },
    });
    vi.setSystemTime(new Date(jugado.marcadorReglamentario.conocidoEn));
    expect(await resolverComparacion(seleccion, calendario)).toMatchObject({
      tipo, formaReciente: { local: ["V", "E"], visitante: ["E"] },
    });
  },
);

test("solo cuenta el marcador reglamentario de partidos de liga disputados",
  async () => {
    const calendario = crearCalendarioDemo([
      { ...jugado, competicion: "copa" },
      { ...jugado, competicion: "amistoso" },
      { ...jugado, liga: "otra" },
      { ...jugado, temporada: "2025/26" },
      { ...jugado, local: "sierra" },
      { ...jugado, estado: "pendiente" },
      { ...jugado, estado: "aplazado" },
      { ...jugado, marcadorReglamentario: undefined },
      { ...jugado, fecha: null },
      { ...jugado, fecha: "2027-01-09T16:00:00Z" },
      jugado,
    ]);
    const consulta = Date.parse(jugado.marcadorReglamentario.conocidoEn);
    expect(await resolverComparacion(seleccion, calendario, consulta))
      .toMatchObject({ formaReciente: { local: ["V"], visitante: [] } });
  },
);
