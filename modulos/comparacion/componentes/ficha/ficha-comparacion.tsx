import Link from "next/link";
import type { Club } from "../../tipos/club";
import type { Comparacion } from "../../tipos/comparacion";
import { CalendarioEquipo } from "../calendarios/calendario-equipo";
import { dia, hora } from "../compartidos/formatos-fecha";
import { IdentidadClub } from "../compartidos/identidad-club";
import { FormaReciente } from "./forma-reciente";

type FichaComparacionProps = {
  liga: string;
  comparacion: Comparacion;
  local: Club;
  visitante: Club;
  onVolver?: () => void;
};

function Volver() {
  return (
    <>
      <svg
        width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        strokeLinejoin="round" aria-hidden="true"
      >
        <path d="M20 12H4m7-7-7 7 7 7" />
      </svg>
      Volver
    </>
  );
}

function Equipo({ club, rol, comparacion }: {
  club: Club; rol: "local" | "visitante"; comparacion: Comparacion;
}) {
  const { temporada, formaReciente, formaPorLocalia, procedencia } =
    comparacion;
  const etiqueta = rol === "local" ? "Local" : "Visitante";
  return (
    <div role="group" aria-label={etiqueta} className="equipo-ficha">
      <IdentidadClub club={club} tamano={72} />
      <span className="text-sm font-medium text-slate-600">{etiqueta}</span>
      <FormaReciente
        titulo="Forma reciente" resultados={formaReciente[rol]}
        procedencia={procedencia.formaReciente[rol]} temporada={temporada}
      />
      <FormaReciente
        titulo={rol === "local" ? "En casa" : "Fuera"}
        resultados={formaPorLocalia[rol]}
        procedencia={procedencia.formaPorLocalia[rol]} temporada={temporada}
      />
    </div>
  );
}

function FechaPartido({ fecha }: { fecha: string | null }) {
  const inicio = fecha === null ? null : new Date(fecha);
  return (
    <div className="rounded-2xl bg-blue-50 p-4 text-lg font-semibold">
      {inicio ? (
        <time dateTime={inicio.toISOString()}>
          {dia.format(inicio)}
          <span className="block text-3xl font-bold text-blue-700">
            {hora.format(inicio)}
          </span>
          <span className="text-sm font-normal text-slate-600">
            Hora de Santiago
          </span>
        </time>
      ) : "Por confirmar"}
    </div>
  );
}

export function FichaComparacion({
  liga, comparacion, local, visitante, onVolver,
}: FichaComparacionProps) {
  const esOficial = comparacion.tipo === "oficial";
  const hayDivisionOrigen = Object.values(comparacion.procedencia)
    .some(({ local, visitante }) =>
      [...local, ...visitante].some((p) => p.esDivisionOrigen)
    );
  return (
    <>
      <div className="portada cabecera-ficha rounded-t-3xl text-white">
        {onVolver ? (
          <button type="button" autoFocus onClick={onVolver}>
            <Volver />
          </button>
        ) : (
          <Link href="/proximos-partidos"><Volver /></Link>
        )}
        <h1>{esOficial ? "Partido oficial" : "Cruce hipotético"}</h1>
      </div>
      <div
        className="ficha-comparacion grid items-start gap-6 px-4 py-7 sm:p-8"
      >
        <div className="enfrentamiento grid gap-7 text-center">
          <div>
            <p className="text-lg font-bold">{liga}</p>
            <p className="text-sm text-slate-600">
              Temporada {comparacion.temporada}
            </p>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] gap-2">
            <Equipo club={local} rol="local" comparacion={comparacion} />
            <span className="mt-6 font-bold italic text-blue-600">VS</span>
            <Equipo
              club={visitante} rol="visitante" comparacion={comparacion}
            />
          </div>
          <div className="space-y-1 text-xs text-slate-600">
            <p><b>V</b> Victoria · <b>E</b> Empate · <b>D</b> Derrota</p>
            {hayDivisionOrigen && (
              <p>
                <span aria-hidden="true" className="mr-1 inline-block size-3
                  rounded border-2 border-violet-700 align-middle" />
                Borde violeta · Partido en la división de origen
              </p>
            )}
          </div>
          {esOficial && <FechaPartido fecha={comparacion.fecha} />}
        </div>
        <CalendarioEquipo
          equipo={local.nombre}
          partidos={comparacion.calendarios.local}
        />
        <CalendarioEquipo
          equipo={visitante.nombre}
          partidos={comparacion.calendarios.visitante}
        />
      </div>
    </>
  );
}
