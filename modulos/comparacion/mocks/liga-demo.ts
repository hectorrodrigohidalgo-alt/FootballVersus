import { desdeConsulta, ordenarPartidos } from "../servicios/calendario";
import type { Club } from "../tipos/club";
import type {
  Calendario, Edicion, Partido, Seleccion,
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

type PartidoDemo = Seleccion & Partido & {
  estado: "pendiente" | "finalizado";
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
  function pendientes({ liga, temporada }: Edicion) {
    if (liga !== ligaDemo.id || temporada !== ligaDemo.temporada) return [];
    return partidos.filter((p) =>
      p.estado === "pendiente" && p.liga === liga && p.temporada === temporada
    );
  }

  return {
    async clubesHabilitados(liga, temporada) {
      if (liga !== ligaDemo.id || temporada !== ligaDemo.temporada) return [];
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
  };
}

function programar(
  jornada: number, local: string, visitante: string, fecha: string | null,
): PartidoDemo {
  return {
    id: `demo-${local}-${visitante}`,
    ...edicionDemo,
    jornada, local, visitante, fecha,
    estado: "pendiente",
  };
}

export const calendarioDemo = crearCalendarioDemo([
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
