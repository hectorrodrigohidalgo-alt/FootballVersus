import type { Club } from "./club";

export type Edicion = {
  liga: string;
  temporada: string;
};

export type Seleccion = Edicion & {
  local: string;
  visitante: string;
};

export type Partido = {
  id: string;
  fecha: string | null;
  jornada?: number | null;
};

export type PartidoProgramado = Partido & {
  local: Club;
  visitante: Club;
};

export type ProximoRival = {
  partidoId: string;
  fecha: string | null;
  rival: Club;
  ordenPendiente?: true;
};

export type Comparacion = Seleccion & {
  calendarios: { local: ProximoRival[]; visitante: ProximoRival[] };
} & (
  | { tipo: "oficial"; partidoId: string; fecha: string | null }
  | { tipo: "hipotetico" }
);

export interface Calendario {
  clubesHabilitados(liga: string, temporada: string): Promise<string[]>;
  proximoPendiente(seleccion: Seleccion): Promise<Partido | undefined>;
  partidosProgramados(edicion: Edicion): Promise<PartidoProgramado[]>;
  partidoPorId(
    edicion: Edicion, id: string,
  ): Promise<PartidoProgramado | undefined>;
  partidosDeEquipos(seleccion: Seleccion): Promise<PartidoProgramado[]>;
}
