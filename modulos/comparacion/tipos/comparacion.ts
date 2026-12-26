import type { Club } from "./club";

export type Seleccion = {
  liga: string;
  temporada: string;
  local: string;
  visitante: string;
};

export type Partido = { id: string; fecha: string | null };

export type PartidoPosterior = {
  id: string;
  fecha: string;
  local: Club;
  visitante: Club;
};

export type ProximoRival = {
  partidoId: string;
  fecha: string;
  rival: Club;
};

export type Comparacion = Seleccion & (
  | {
      tipo: "oficial";
      partidoId: string;
      fecha: string | null;
      calendarios: { local: ProximoRival[]; visitante: ProximoRival[] };
    }
  | { tipo: "hipotetico" }
);

export interface Calendario {
  clubesHabilitados(liga: string, temporada: string): Promise<string[]>;
  proximoPendiente(seleccion: Seleccion): Promise<Partido | undefined>;
  partidosPosteriores(
    seleccion: Seleccion, fecha: string,
  ): Promise<PartidoPosterior[]>;
}
