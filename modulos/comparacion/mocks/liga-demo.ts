import { desdeConsulta, ordenarPartidos } from "../servicios/calendario";
import type { Club } from "../tipos/club";
import type {
  Calendario, Edicion, MarcadorReglamentario, Partido, Seleccion,
} from "../tipos/comparacion";

export const ligaDemo = {
  id: "demo",
  nombre: "Liga de demostración",
  temporada: "2026/27",
  clubes: [
    {
      id: "norte",
      nombre: "Atlético Norte",
      escudo: "/atletico-norte.svg",
    },
    { id: "sur", nombre: "Deportivo Sur" },
    { id: "puerto", nombre: "Puerto Azul", escudo: "/puerto-azul.svg" },
    { id: "sierra", nombre: "Unión Sierra", escudo: "/union-sierra.svg" },
  ] satisfies Club[],
};

export const edicionDemo = { liga: ligaDemo.id, temporada: ligaDemo.temporada };

const primera = { ...edicionDemo, division: "Primera División" };
const primeraAnterior = { ...primera, temporada: "2025/26" };
const segundaAnterior = {
  liga: "demo-segunda", temporada: "2025/26", division: "Segunda División",
};
const anteriorPorClub: Record<string, typeof primera | undefined> = {
  norte: primeraAnterior, sur: segundaAnterior,
  puerto: primeraAnterior, sierra: primeraAnterior,
};

type PartidoDemo = Seleccion & Partido & {
  competicion?: "liga" | "copa" | "amistoso";
  estado: "pendiente" | "aplazado" | "finalizado";
  marcadorReglamentario?: MarcadorReglamentario;
};

function obtenerClub(id: string) {
  const club = ligaDemo.clubes.find((club) => club.id === id);
  if (!club) throw new Error(`Club desconocido en el calendario: ${id}`);
  return club;
}

function conClubes({ id, fecha, jornada, local, visitante }: PartidoDemo) {
  return {
    id, fecha, jornada,
    local: obtenerClub(local),
    visitante: obtenerClub(visitante),
  };
}

export function crearCalendarioDemo(partidos: PartidoDemo[]): Calendario {
  function habilitada({ liga, temporada }: Edicion) {
    return liga === ligaDemo.id && temporada === ligaDemo.temporada;
  }

  function deLiga({ liga, temporada }: Edicion) {
    return partidos.filter((p) =>
      p.liga === liga && p.temporada === temporada &&
      (p.competicion ?? "liga") === "liga"
    );
  }

  function pendientes(edicion: Edicion) {
    if (!habilitada(edicion)) return [];
    return deLiga(edicion).filter((p) => p.estado === "pendiente");
  }

  function resultadosDelClub(club: string) {
    const anterior = anteriorPorClub[club];
    const ediciones = anterior ? [primera, anterior] : [primera];
    return ediciones.flatMap((edicion) => deLiga(edicion).flatMap((partido) => {
      const { id, fecha, local, visitante, marcadorReglamentario } = partido;
      if ((local !== club && visitante !== club) ||
        partido.estado !== "finalizado" || !fecha || !marcadorReglamentario) {
        return [];
      }
      return [{
        ...edicion, id, fecha, local, visitante, marcadorReglamentario,
      }];
    }));
  }

  return {
    async clubesHabilitados(liga, temporada) {
      if (!habilitada({ liga, temporada })) return [];
      return ligaDemo.clubes.map((club) => club.id);
    },
    async proximoPendiente(seleccion) {
      const { local, visitante } = seleccion;
      const [partido] = pendientes(seleccion).filter((p) =>
        p.local === local && p.visitante === visitante
      ).sort(ordenarPartidos);
      if (partido) {
        const { id, fecha, jornada } = partido;
        return { id, fecha, jornada };
      }
    },
    async partidosProgramados(edicion) {
      const consulta = Date.now();
      return pendientes(edicion)
        .filter((p) => desdeConsulta(p, consulta))
        .sort(ordenarPartidos)
        .map(conClubes);
    },
    async partidoPorId(edicion, id) {
      const partido = pendientes(edicion).find((p) => p.id === id);
      if (partido) return conClubes(partido);
    },
    async partidosDeEquipos(seleccion) {
      const clubes = [seleccion.local, seleccion.visitante];
      return pendientes(seleccion)
        .filter((p) => clubes.includes(p.local) || clubes.includes(p.visitante))
        .sort(ordenarPartidos)
        .map(conClubes);
    },
    async resultadosDeEquipos(seleccion) {
      if (!habilitada(seleccion)) return { local: [], visitante: [] };
      return {
        local: resultadosDelClub(seleccion.local),
        visitante: resultadosDelClub(seleccion.visitante),
      };
    },
  };
}

function programar(
  jornada: number, local: string, visitante: string, fecha: string | null,
): PartidoDemo {
  return {
    id: `demo-${local}-${visitante}`,
    ...edicionDemo,
    jornada, local, visitante, fecha,
    competicion: "liga",
    estado: "pendiente",
  };
}

function finalizado(
  dia: string, local: string, visitante: string,
  golesLocal: number, golesVisitante: number,
  { diaRecepcion = dia, edicion = edicionDemo }: {
    diaRecepcion?: string; edicion?: Edicion;
  } = {},
): PartidoDemo {
  return {
    ...edicion,
    id: `demo-${dia}-${local}-${visitante}`,
    local, visitante, fecha: `${dia}T16:00:00Z`,
    competicion: "liga", estado: "finalizado",
    marcadorReglamentario: {
      local: golesLocal, visitante: golesVisitante,
      conocidoEn: `${diaRecepcion}T18:00:00Z`,
    },
  };
}

const enSegunda = { edicion: segundaAnterior };
export const calendarioDemo = crearCalendarioDemo([
  finalizado("2026-03-07", "sur", "rio", 0, 1, enSegunda),
  finalizado("2026-03-14", "valle", "sur", 2, 0, enSegunda),
  finalizado("2026-03-21", "sur", "bahia", 1, 1, enSegunda),
  finalizado("2026-03-28", "costa", "sur", 0, 1, enSegunda),
  finalizado("2026-04-04", "sur", "valle", 0, 2, enSegunda),
  finalizado("2026-04-11", "bahia", "sur", 2, 1, enSegunda),
  finalizado("2026-04-18", "sur", "costa", 3, 1, enSegunda),
  finalizado("2026-04-25", "rio", "sur", 1, 1, enSegunda),
  finalizado("2026-05-02", "sur", "lago", 2, 0, enSegunda),
  finalizado("2026-05-09", "lago", "sur", 0, 1, enSegunda),
  finalizado("2026-05-10", "norte", "central", 1, 0, {
    edicion: primeraAnterior,
  }),
  finalizado("2026-10-03", "norte", "sur", 0, 2),
  finalizado("2026-10-06", "sur", "norte", 2, 1),
  finalizado("2026-10-10", "puerto", "norte", 1, 2),
  finalizado("2026-10-11", "sur", "sierra", 2, 1),
  finalizado("2026-10-17", "norte", "sur", 1, 3),
  finalizado("2026-10-24", "sur", "norte", 2, 0, {
    diaRecepcion: "2026-10-25",
  }),
  finalizado("2026-10-31", "norte", "puerto", 1, 1),
  finalizado("2026-10-31", "sierra", "sur", 3, 1),
  finalizado("2026-11-07", "puerto", "norte", 0, 1),
  finalizado("2026-11-08", "sur", "puerto", 0, 0),
  finalizado("2027-01-20", "sur", "puerto", 1, 2, {
    diaRecepcion: "2027-01-23",
  }),
  programar(1, "norte", "sur", "2027-01-15T21:00:00.000Z"),
  programar(2, "puerto", "norte", "2027-01-22T20:00:00.000Z"),
  programar(2, "sur", "sierra", "2027-01-23T18:00:00.000Z"),
  programar(3, "norte", "sierra", "2027-01-30T21:00:00.000Z"),
  programar(3, "puerto", "sur", "2027-01-31T20:00:00.000Z"),
  programar(4, "norte", "puerto", "2027-02-06T18:00:00.000Z"),
  programar(4, "sierra", "sur", "2027-02-06T21:00:00.000Z"),
  programar(5, "sierra", "norte", "2027-02-13T21:00:00.000Z"),
  programar(5, "sur", "puerto", "2027-02-13T21:00:00.000Z"),
  programar(6, "puerto", "sierra", null),
]);
