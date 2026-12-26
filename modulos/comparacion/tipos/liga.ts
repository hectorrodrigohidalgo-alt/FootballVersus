import type { Club } from "./club";

export type Liga = {
  id: string;
  nombre: string;
  temporada: string;
  clubes: Club[];
};
