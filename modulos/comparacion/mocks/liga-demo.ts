import type { Club } from "../tipos/club";
import type { Calendario, Partido, Seleccion } from "../tipos/comparacion";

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
  ] satisfies Club[],
};

type PartidoDemo = Seleccion & Partido & {
  estado: "pendiente" | "finalizado";
};

function ordenarPartidos(a: Partido, b: Partido) {
  if (a.fecha === null && b.fecha !== null) return 1;
  if (b.fecha === null && a.fecha !== null) return -1;
  if (a.fecha && b.fecha) {
    const diferencia = Date.parse(a.fecha) - Date.parse(b.fecha);
    if (diferencia) return diferencia;
  }
  return a.id.localeCompare(b.id);
}

export function crearCalendarioDemo(partidos: PartidoDemo[]): Calendario {
  return {
    async clubesHabilitados(liga, temporada) {
      if (liga !== ligaDemo.id || temporada !== ligaDemo.temporada) return [];
      return ligaDemo.clubes.map((club) => club.id);
    },
    async proximoPendiente({ liga, temporada, local, visitante }) {
      const [partido] = partidos.filter((p) =>
        p.estado === "pendiente" &&
        p.liga === liga && p.temporada === temporada &&
        p.local === local && p.visitante === visitante
      ).sort(ordenarPartidos);
      if (partido) return { id: partido.id, fecha: partido.fecha };
    },
  };
}

export const calendarioDemo = crearCalendarioDemo([{
  id: "demo-norte-sur",
  liga: ligaDemo.id,
  temporada: ligaDemo.temporada,
  local: "norte",
  visitante: "sur",
  estado: "pendiente",
  fecha: "2027-01-15T21:00:00.000Z",
}]);
