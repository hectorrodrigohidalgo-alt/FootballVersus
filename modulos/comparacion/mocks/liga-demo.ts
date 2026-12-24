import type { Club } from "../tipos/club";
import type { Calendario } from "../tipos/comparacion";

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

export const calendarioDemo: Calendario = {
  async clubesHabilitados(liga, temporada) {
    if (liga !== ligaDemo.id || temporada !== ligaDemo.temporada) return [];
    return ligaDemo.clubes.map((club) => club.id);
  },
};
