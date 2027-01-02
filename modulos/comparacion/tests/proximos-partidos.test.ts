import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { CalendarioEquipo } from "../componentes/calendarios/calendario-equipo";
import { CalendarioLiga } from "../componentes/calendarios/calendario-liga";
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
  { ...primero, id: "jugado", estado: "finalizado" as const },
  { ...primero, id: "otra-liga", liga: "otra" },
  { ...primero, id: "otra-temporada", temporada: "2025/26" },
];

afterEach(() => {
  vi.useRealTimers();
});

test("ordena pendientes con fecha por instante e identificador", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(primero.fecha));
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

test("actualiza el corte y deja al final las fechas pendientes", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-15T18:00:00-03:00"));
  const sinFecha = { ...primero, fecha: null };
  const calendario = crearCalendarioDemo([
    { ...sinFecha, id: "b", jornada: 3 },
    { ...sinFecha, id: "c", jornada: 2 },
    { ...sinFecha, id: "a", jornada: 3 },
    { ...sinFecha, id: "sin-jornada" },
    { ...primero, id: "ayer", fecha: "2027-01-14T21:00:00Z" },
    { ...primero, id: "antes", fecha: "2027-01-15T20:59:59Z" },
    { ...primero, id: "despues", fecha: "2027-01-15T21:00:01Z" },
    { ...primero, id: "ahora", fecha: "2027-01-15T21:00:00Z" },
    { ...primero, id: "otro-dia", fecha: "2027-01-22T20:00:00Z" },
    ...fuera.map((p) => ({ ...p, fecha: null })),
  ]);
  const partidos = await calendario.partidosProgramados(edicionDemo);
  expect(partidos.map((p) => p.id)).toEqual([
    "ahora", "despues", "otro-dia", "c", "a", "b", "sin-jornada",
  ]);
  vi.setSystemTime(new Date("2027-01-22T20:00:00.001Z"));
  const restantes = await calendario.partidosProgramados(edicionDemo);
  expect(restantes.map((p) => p.id)).toEqual(["c", "a", "b", "sin-jornada"]);
  const ficha = await consultarPartido(edicionDemo, "ahora", calendario);
  expect(ficha?.comparacion).toMatchObject({ partidoId: "ahora" });
});

test("muestra el fin de temporada cuando la liga queda vacía", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-02-01T20:00:00Z"));
  const calendario = crearCalendarioDemo([primero, ...fuera]);
  const partidos = await calendario.partidosProgramados(edicionDemo);
  expect(partidos).toEqual([]);
  const html = renderToStaticMarkup(createElement(CalendarioLiga, {
    liga: ligaDemo, partidos,
  }));
  expect(html).toContain("Sin más partidos de liga programados");
});

test("solo abre por identificador los pendientes de la edición", async () => {
  const calendario = crearCalendarioDemo([primero, ...fuera]);
  for (const id of [...fuera.map((p) => p.id), "desconocido"]) {
    const ficha = await consultarPartido(edicionDemo, id, calendario);
    expect(ficha).toBeUndefined();
  }
});

test("una ficha sin fecha usa la jornada incluso para rivales con fecha",
  async () => {
    const elegido = { ...primero, fecha: null, jornada: 3 };
    const calendario = crearCalendarioDemo([
      elegido,
      { ...segundo, jornada: 2 },
      { ...elegido, id: "misma" },
      { ...primero, id: "posterior", jornada: 4, visitante: puerto.id },
      { ...elegido, id: "ultimo", jornada: 5, local: sierra.id },
      { ...primero, id: "sin-jornada", local: puerto.id },
    ]);
    const ficha = await consultarPartido(edicionDemo, elegido.id, calendario);
    expect(ficha?.comparacion.calendarios).toEqual({
      local: [{ partidoId: "posterior", fecha: primero.fecha, rival: puerto }],
      visitante: [
        {
          partidoId: "sin-jornada", fecha: primero.fecha,
          rival: puerto, ordenPendiente: true,
        },
        { partidoId: "ultimo", fecha: null, rival: sierra },
      ],
    });
    const html = renderToStaticMarkup(createElement(CalendarioEquipo, {
      equipo: sur.nombre,
      partidos: ficha!.comparacion.calendarios.visitante,
    }));
    expect(html).toContain("Pendientes de programación");
  },
);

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
      formaReciente: { local: [], visitante: [] },
      formaPorLocalia: { local: [], visitante: [] },
      procedencia: {
        formaReciente: { local: [], visitante: [] },
        formaPorLocalia: { local: [], visitante: [] },
      },
      calendarios: {
        local: [{ partidoId: "despues", fecha, rival: sierra }],
        visitante: [{ partidoId: "otro", fecha, rival: puerto }],
      },
    },
  });
});
