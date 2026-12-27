import { useSelectorEquipo } from "../../hooks/use-selector-equipo";
import type { Club } from "../../tipos/club";
import { IdentidadClub } from "../compartidos/identidad-club";

type SelectorEquipoProps = {
  rol: "local" | "visitante";
  clubes: Club[];
  elegido?: Club;
  onSeleccionar: (club: Club) => void;
};

export function SelectorEquipo({
  rol,
  clubes,
  elegido,
  onSeleccionar,
}: SelectorEquipoProps) {
  const {
    abierto,
    clubActivo,
    alternarLista,
    cerrar,
    manejarTecla,
    mantenerFoco,
    resaltar,
    seleccionar,
  } = useSelectorEquipo(clubes, elegido, onSeleccionar);
  const etiqueta = `etiqueta-${rol}`;
  const lista = `clubes-${rol}`;

  return (
    <div className="relative">
      <label id={etiqueta} htmlFor={rol}>Equipo {rol}</label>
      <button
        id={rol}
        type="button"
        disabled={clubes.length === 0}
        className="campo flex items-center gap-3 pl-4"
        role="combobox"
        aria-expanded={abierto}
        aria-controls={lista}
        aria-labelledby={etiqueta}
        aria-activedescendant={
          clubActivo ? `${rol}-${clubActivo.id}` : undefined
        }
        onClick={alternarLista}
        onKeyDown={manejarTecla}
        onBlur={cerrar}
      >
        {elegido ? (
          <IdentidadClub club={elegido} />
        ) : (
          <>
            <svg
              width="26" height="26" viewBox="0 0 26 26" fill="none"
              stroke="#8794aa" strokeWidth="1.8" strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M13 2 4 5v6q0 8 9 13 9-5 9-13V5Z" />
            </svg>
            <span className="text-slate-500">Elige el equipo {rol}</span>
          </>
        )}
      </button>
      <ul
        hidden={!abierto}
        id={lista}
        role="listbox"
        aria-labelledby={etiqueta}
        className={`opciones absolute w-full rounded-2xl bg-white p-1.5
          ${rol === "visitante" ? "bottom-full mb-2" : "mt-2"}`}
        onMouseDown={mantenerFoco}
      >
        {clubes.map((club, indice) => (
          <li
            key={club.id}
            id={`${rol}-${club.id}`}
            role="option"
            aria-selected={club.id === elegido?.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl p-3"
            data-activo={clubActivo?.id === club.id}
            onMouseMove={() => resaltar(indice)}
            onClick={() => seleccionar(club)}
          >
            <IdentidadClub club={club} />
            {club.id === elegido?.id && (
              <span aria-hidden="true" className="ml-auto text-blue-600">
                ✓
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
