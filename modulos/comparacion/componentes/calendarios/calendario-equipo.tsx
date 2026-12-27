import type { ProximoRival } from "../../tipos/comparacion";
import { FinTemporada } from "./fin-temporada";
import { fechaCorta } from "../compartidos/formatos-fecha";
import { IdentidadClub } from "../compartidos/identidad-club";

type CalendarioEquipoProps = {
  equipo: string;
  partidos: ProximoRival[];
};

export function CalendarioEquipo({ equipo, partidos }: CalendarioEquipoProps) {
  return (
    <section
      aria-label={`Próximos rivales de ${equipo}`}
      className="calendario rounded-2xl border border-slate-200 text-left"
    >
      <div className="rounded-t-2xl border-b border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-bold tracking-wide text-blue-700 uppercase">
          Próximos rivales
        </p>
        <h2 className="mt-1 text-lg font-bold">{equipo}</h2>
      </div>
      {partidos.length === 0 ? <FinTemporada /> : (
        <ol className="divide-y divide-slate-100 px-4">
          {partidos.map(({ partidoId, fecha, rival, ordenPendiente }) => (
            <li key={partidoId} className="py-4 text-sm font-semibold">
              {ordenPendiente && (
                <p className="mb-2 text-xs text-blue-700">
                  Pendientes de programación
                </p>
              )}
              <div className="flex items-center gap-3">
                <span className="w-16 shrink-0 font-medium text-slate-600">
                  {fecha === null ? "Por confirmar" : (
                    <time dateTime={fecha} className="tabular-nums">
                      {fechaCorta.format(new Date(fecha))}
                    </time>
                  )}
                </span>
                <IdentidadClub club={rival} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
