export type Club = {
  id: string;
  nombre: string;
  escudo?: string;
};

export const ligaDemo = {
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
