import { useState, type KeyboardEvent } from "react";
import type { Club } from "../tipos/club";

function IdentidadClub({ club }: { club: Club }) {
  return (
    <>
      <img
        src={club.escudo ?? "/club.svg"}
        width="26"
        height="26"
        alt=""
      />
      <span>{club.nombre}</span>
    </>
  );
}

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
  const [indiceActivo, setIndiceActivo] = useState<number | null>(null);
  const abierto = indiceActivo !== null;
  const etiqueta = `etiqueta-${rol}`;
  const lista = `clubes-${rol}`;

  function abrir() {
    const indice = clubes.findIndex((club) => club.id === elegido?.id);
    setIndiceActivo(Math.max(0, indice));
  }

  function seleccionar(club: Club) {
    onSeleccionar(club);
    setIndiceActivo(null);
  }

  function manejarTecla(evento: KeyboardEvent<HTMLButtonElement>) {
    const ultima = clubes.length - 1;
    switch (evento.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (!abierto) abrir();
        else {
          const paso = evento.key === "ArrowDown" ? 1 : -1;
          setIndiceActivo(Math.max(0, Math.min(indiceActivo + paso, ultima)));
        }
        break;
      case "Home":
        setIndiceActivo(0);
        break;
      case "End":
        setIndiceActivo(ultima);
        break;
      case "Enter":
      case " ":
        if (abierto) seleccionar(clubes[indiceActivo]);
        else abrir();
        break;
      case "Escape":
        setIndiceActivo(null);
        break;
      default:
        return;
    }
    evento.preventDefault();
  }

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
          abierto ? `${rol}-${clubes[indiceActivo].id}` : undefined
        }
        onClick={(evento) => {
          evento.currentTarget.focus();
          if (abierto) setIndiceActivo(null);
          else abrir();
        }}
        onKeyDown={manejarTecla}
        onBlur={() => setIndiceActivo(null)}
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
        className="opciones absolute mt-2 w-full rounded-2xl bg-white p-1.5"
        onMouseDown={(evento) => evento.preventDefault()}
      >
        {clubes.map((club, indice) => (
          <li
            key={club.id}
            id={`${rol}-${club.id}`}
            role="option"
            aria-selected={club.id === elegido?.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl p-3"
            data-activo={indiceActivo === indice}
            onMouseMove={() => setIndiceActivo(indice)}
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
