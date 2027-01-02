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

export type MarcadorReglamentario = {
  local: number;
  visitante: number;
  conocidoEn: string;
};

export type ResultadoLiga = Edicion & {
  id: string;
  division: string;
  fecha: string;
  local: string;
  visitante: string;
  marcadorReglamentario: MarcadorReglamentario;
};

export type ResultadoClub = "V" | "E" | "D";

export type PorEquipo<T> = { local: T; visitante: T };

export type ProcedenciaPartido = {
  temporada: string;
  division: string;
  esDivisionOrigen: boolean;
};

export type Comparacion = Seleccion & {
  calendarios: { local: ProximoRival[]; visitante: ProximoRival[] };
  formaReciente: PorEquipo<ResultadoClub[]>;
  formaPorLocalia: PorEquipo<ResultadoClub[]>;
  procedencia: {
    formaReciente: PorEquipo<ProcedenciaPartido[]>;
    formaPorLocalia: PorEquipo<ProcedenciaPartido[]>;
  };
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
  resultadosDeEquipos(
    seleccion: Seleccion,
  ): Promise<PorEquipo<ResultadoLiga[]>>;
}
