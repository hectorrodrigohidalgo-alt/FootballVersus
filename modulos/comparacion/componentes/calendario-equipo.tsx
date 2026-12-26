import type { ProximoRival } from "../tipos/comparacion";
import { IdentidadClub } from "./identidad-club";

type CalendarioEquipoProps = {
  equipo: string;
  partidos: ProximoRival[];
};

const fechaCorta = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago", day: "2-digit", month: "short",
});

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
      <ol className="divide-y divide-slate-100 px-4">
        {partidos.map(({ partidoId, fecha, rival }) => (
          <li
            key={partidoId}
            className="flex items-center gap-3 py-4 text-sm font-semibold"
          >
            <time
              dateTime={fecha}
              className="w-14 shrink-0 font-medium text-slate-600 tabular-nums"
            >
              {fechaCorta.format(new Date(fecha))}
            </time>
            <IdentidadClub club={rival} />
          </li>
        ))}
      </ol>
    </section>
  );
}
