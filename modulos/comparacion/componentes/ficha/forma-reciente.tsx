import type { ResultadoClub } from "../../tipos/comparacion";

const estilos = {
  V: "bg-emerald-100 text-emerald-900",
  E: "bg-slate-100 text-slate-700",
  D: "bg-rose-100 text-rose-900",
};

export function FormaReciente({ titulo, resultados }: {
  titulo: string; resultados: ResultadoClub[];
}) {
  return (
    <div role="group" aria-label={titulo} className="mt-1 text-xs">
      <p className="mb-1.5 font-semibold">{titulo}</p>
      {resultados.length === 0 ? (
        <p className="font-normal text-slate-600">
          Sin resultados de liga disponibles
        </p>
      ) : (
        <div className="mx-auto w-fit">
          <ol aria-label={titulo} className="flex justify-end gap-0.5">
            {resultados.map((resultado, indice) => (
              <li
                key={indice}
                aria-current={indice === resultados.length - 1 || undefined}
                className={`grid size-4.5 place-items-center rounded
                  sm:size-5 ${estilos[resultado]}`}
              >
                {resultado}
              </li>
            ))}
          </ol>
          <p className="mt-1 text-right font-normal text-slate-600">
            Más reciente <span aria-hidden="true">↑</span>
          </p>
        </div>
      )}
    </div>
  );
}
