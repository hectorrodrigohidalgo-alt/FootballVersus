import Link from "next/link";
import type { Club } from "../../tipos/club";
import type { PartidoProgramado } from "../../tipos/comparacion";
import type { Liga } from "../../tipos/liga";
import { FinTemporada } from "./fin-temporada";
import { fechaCorta, hora } from "../compartidos/formatos-fecha";
import { IdentidadClub } from "../compartidos/identidad-club";

type CalendarioLigaProps = {
  liga: Liga;
  partidos: PartidoProgramado[];
};

function Equipo({ rol, club }: { rol: "Local" | "Visitante"; club: Club }) {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <span className="w-14 text-xs font-medium text-slate-600 sm:sr-only">
        {rol}
      </span>
      <IdentidadClub club={club} />
    </span>
  );
}

function FechaEncuentro({ fecha }: { fecha: string | null }) {
  if (fecha === null) {
    return <div className="text-sm text-slate-600">Por confirmar</div>;
  }
  const inicio = new Date(fecha);
  return (
    <time dateTime={fecha} className="tabular-nums">
      {fechaCorta.format(inicio)}
      <span className="block font-bold text-blue-700">
        {hora.format(inicio)}
      </span>
    </time>
  );
}

export function CalendarioLiga({ liga, partidos }: CalendarioLigaProps) {
  return (
    <div className="calendario-liga">
      <h1 className="portada flex items-center rounded-t-3xl text-white">
        Próximos <br />partidos
      </h1>
      <div className="flex flex-wrap items-center justify-between gap-2 p-5">
        <div>
          <p className="text-lg font-bold">{liga.nombre}</p>
          <p className="text-sm text-slate-600">Temporada {liga.temporada}</p>
        </div>
        {partidos.some((p) => p.fecha !== null) && (
          <p className="text-sm text-slate-600">Hora de Santiago</p>
        )}
      </div>
      {partidos.length === 0 ? <FinTemporada /> : (
        <ListaPartidos partidos={partidos} />
      )}
    </div>
  );
}

function ListaPartidos({ partidos }: { partidos: PartidoProgramado[] }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="fila-partido hidden bg-slate-50 py-3 text-xs font-bold
          tracking-wide text-slate-600 uppercase sm:grid"
      >
        <span>Fecha y hora</span>
        <span>Local</span>
        <span>Visitante</span>
      </div>
      <ol className="divide-y divide-slate-100 border-t border-slate-100">
        {partidos.map(({ id, fecha, local, visitante }) => (
          <li key={id} className="last:rounded-b-3xl hover:bg-blue-50">
            <Link
              prefetch={false}
              href={`/proximos-partidos/${encodeURIComponent(id)}`}
              className="fila-partido grid items-center py-4 text-sm
                font-semibold focus-visible:outline-2
                focus-visible:outline-blue-600 sm:text-base"
            >
              <FechaEncuentro fecha={fecha} />
              <Equipo rol="Local" club={local} />
              <Equipo rol="Visitante" club={visitante} />
              <svg
                width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true"
                className="text-blue-600"
              >
                <path d="m9 5 7 7-7 7" />
              </svg>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
