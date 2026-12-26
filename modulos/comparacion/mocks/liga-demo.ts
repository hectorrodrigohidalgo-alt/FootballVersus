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
type PartidoConFecha = PartidoDemo & { fecha: string };

function obtenerClub(id: string) {
  const club = ligaDemo.clubes.find((club) => club.id === id);
  if (!club) throw new Error(`Club desconocido en el calendario: ${id}`);
  return club;
}

function ordenarPartidos(a: Partido, b: Partido) {
  if (a.fecha === null && b.fecha !== null) return 1;
  if (b.fecha === null && a.fecha !== null) return -1;
  if (a.fecha && b.fecha) {
    const diferencia = Date.parse(a.fecha) - Date.parse(b.fecha);
    if (diferencia) return diferencia;
  }
  return a.id.localeCompare(b.id);
}

function conClubes({ id, fecha, local, visitante }: PartidoConFecha) {
  return {
    id, fecha,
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

  function programados(edicion: Edicion) {
    return pendientes(edicion).filter(
      (p): p is PartidoConFecha => p.fecha !== null,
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
      if (partido) return { id: partido.id, fecha: partido.fecha };
    },
    async partidosProgramados(edicion) {
      return programados(edicion).sort(ordenarPartidos).map(conClubes);
    },
    async partidoPorId(edicion, id) {
      const partido = programados(edicion).find((p) => p.id === id);
      if (partido) return conClubes(partido);
    },
    async partidosDeEquipos(seleccion, corte) {
      const clubes = [seleccion.local, seleccion.visitante];
      return programados(seleccion)
        .filter((p) => clubes.includes(p.local) || clubes.includes(p.visitante))
        .filter((p) => {
          const inicio = Date.parse(p.fecha);
          return "desde" in corte
            ? inicio >= corte.desde
            : inicio > corte.despuesDe;
        })
        .sort(ordenarPartidos)
        .map(conClubes);
    },
  };
}

function programar(
  local: string, visitante: string, fecha: string,
): PartidoDemo {
  return {
    id: `demo-${local}-${visitante}`,
    ...edicionDemo,
    local, visitante, fecha,
    estado: "pendiente",
  };
}

export const calendarioDemo = crearCalendarioDemo([
  programar("norte", "sur", "2027-01-15T21:00:00.000Z"),
  programar("puerto", "norte", "2027-01-22T20:00:00.000Z"),
  programar("sur", "sierra", "2027-01-23T18:00:00.000Z"),
  programar("norte", "sierra", "2027-01-30T21:00:00.000Z"),
  programar("puerto", "sur", "2027-01-31T20:00:00.000Z"),
  programar("norte", "puerto", "2027-02-06T18:00:00.000Z"),
  programar("sierra", "sur", "2027-02-06T21:00:00.000Z"),
  programar("sierra", "norte", "2027-02-13T21:00:00.000Z"),
  programar("sur", "puerto", "2027-02-13T21:00:00.000Z"),
]);
