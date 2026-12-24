export type Seleccion = {
  liga: string;
  temporada: string;
  local: string;
  visitante: string;
};

export interface Calendario {
  clubesHabilitados(liga: string, temporada: string): Promise<string[]>;
}
