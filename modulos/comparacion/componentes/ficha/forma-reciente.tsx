import type {
  ProcedenciaPartido, ResultadoClub,
} from "../../tipos/comparacion";

const estilos = {
  V: "bg-emerald-100 text-emerald-900",
  E: "bg-slate-100 text-slate-700",
  D: "bg-rose-100 text-rose-900",
};

const nombres = { V: "Victoria", E: "Empate", D: "Derrota" };

function desglose(procedencia: ProcedenciaPartido[], temporada: string) {
  const anteriores = procedencia.filter((p) => p.temporada !== temporada);
  if (!anteriores.length) return;
  const actuales = procedencia.filter((p) => p.temporada === temporada);
  return [actuales, anteriores].filter((grupo) => grupo.length)
    .map((grupo) => {
      const { temporada, division } = grupo[0];
      return `${grupo.length} de ${temporada} en ${division}`;
    }).join(" y ");
}

export function FormaReciente({ titulo, resultados, procedencia, temporada }: {
  titulo: string; resultados: ResultadoClub[];
  procedencia: ProcedenciaPartido[]; temporada: string;
}) {
  const resumen = desglose(procedencia, temporada);
  return (
    <div role="group" aria-label={titulo} className="mt-1 text-xs">
      <p className="mb-1.5 font-semibold">{titulo}</p>
      {resultados.length === 0 ? (
        <p className="font-normal text-slate-600">
          Sin resultados de liga disponibles
        </p>
      ) : (
        <>
          <div className="mx-auto w-fit">
            <ol aria-label={titulo} className="flex justify-end gap-0.5">
              {resultados.map((resultado, indice) => {
                const origen = procedencia[indice];
                const etiqueta = `${nombres[resultado]}, ${origen.division}, ` +
                  `temporada ${origen.temporada}`;
                const borde = origen.esDivisionOrigen
                  ? "border-2 border-violet-700" : "";
                return (
                  <li
                    key={indice}
                    aria-label={etiqueta}
                    aria-current={indice === resultados.length - 1 || undefined}
                    className={`grid size-4.5 place-items-center rounded
                      sm:size-5 ${estilos[resultado]} ${borde}`}
                  >
                    <span aria-hidden="true">{resultado}</span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-1 text-right font-normal text-slate-600">
              Más reciente <span aria-hidden="true">↑</span>
            </p>
          </div>
          {resumen && <p className="mt-1 font-normal">{resumen}</p>}
        </>
      )}
    </div>
  );
}
