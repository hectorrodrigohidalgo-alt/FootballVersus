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
    formaPorLocalia: { local, visitante: [] },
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
      formaPorLocalia: { local: [], visitante: [] },
    });
    vi.setSystemTime(new Date(jugado.marcadorReglamentario.conocidoEn));
    expect(await resolverComparacion(seleccion, calendario)).toMatchObject({
      tipo, formaReciente: { local: ["V", "E"], visitante: ["E"] },
      formaPorLocalia: { local: ["V"], visitante: [] },
    });
  },
);

test("una derrota fuera actualiza la forma general y conserva las localías",
  async () => {
    function partido(
      dia: string, local: string, visitante: string,
      golesLocal: number, golesVisitante: number,
    ) {
      return {
        ...jugado, id: dia, fecha: `${dia}T16:00:00Z`, local, visitante,
        marcadorReglamentario: {
          local: golesLocal, visitante: golesVisitante,
          conocidoEn: `${dia}T18:00:00Z`,
        },
      };
    }

    const derrotaFuera = partido("2027-01-08", "sur", "norte", 2, 0);
    const calendario = crearCalendarioDemo([
      derrotaFuera,
      partido("2027-01-01", "norte", "sur", 0, 1),
      partido("2027-01-02", "norte", "sur", 2, 0),
      partido("2027-01-03", "norte", "sur", 0, 0),
      partido("2027-01-04", "norte", "sur", 1, 0),
      partido("2027-01-05", "sur", "norte", 0, 1),
      partido("2027-01-06", "norte", "sur", 0, 2),
      partido("2027-01-07", "norte", "sur", 1, 1),
    ]);
    const formaPorLocalia = {
      local: ["V", "E", "V", "D", "E"],
      visitante: ["D", "E", "D", "V", "E"],
    };
    const corte = Date.parse(derrotaFuera.marcadorReglamentario.conocidoEn);
    expect(await resolverComparacion(seleccion, calendario, corte - 1))
      .toMatchObject({
        tipo: "hipotetico", formaPorLocalia,
        formaReciente: { local: ["E", "V", "V", "D", "E"] },
      });
    expect(await resolverComparacion(seleccion, calendario, corte))
      .toMatchObject({
        tipo: "hipotetico", formaPorLocalia,
        formaReciente: { local: ["V", "V", "D", "E", "D"] },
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
