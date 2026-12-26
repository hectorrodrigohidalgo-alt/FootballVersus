export type Seleccion = {
  liga: string;
  temporada: string;
  local: string;
  visitante: string;
};

export type Partido = { id: string; fecha: string | null };

export type Comparacion = Seleccion & (
  | { tipo: "oficial"; partidoId: string; fecha: string | null }
  | { tipo: "hipotetico" }
);

export interface Calendario {
  clubesHabilitados(liga: string, temporada: string): Promise<string[]>;
  proximoPendiente(seleccion: Seleccion): Promise<Partido | undefined>;
}
