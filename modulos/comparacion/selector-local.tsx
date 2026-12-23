"use client";

import { useState, type KeyboardEvent } from "react";
import type { Club } from "./liga-demo";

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

export function SelectorLocal({ clubes }: { clubes: Club[] }) {
  const [local, elegir] = useState<Club>();
  const [activo, activar] = useState<number | null>(null);
  const abierto = activo !== null;

  function abrir() {
    activar(local ? clubes.indexOf(local) : 0);
  }

  function seleccionar(club: Club) {
    elegir(club);
    activar(null);
  }

  function manejarTecla(evento: KeyboardEvent<HTMLButtonElement>) {
    const ultima = clubes.length - 1;
    switch (evento.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (!abierto) abrir();
        else {
          const paso = evento.key === "ArrowDown" ? 1 : -1;
          activar(Math.max(0, Math.min(activo + paso, ultima)));
        }
        break;
      case "Home":
        activar(0);
        break;
      case "End":
        activar(ultima);
        break;
      case "Enter":
      case " ":
        if (abierto) seleccionar(clubes[activo]);
        else abrir();
        break;
      case "Escape":
        activar(null);
        break;
      default:
        return;
    }
    evento.preventDefault();
  }

  return (
    <div className="relative">
      <label id="etiqueta-local" htmlFor="local">Equipo local</label>
      <button
        id="local"
        type="button"
        className="campo flex items-center gap-3 pl-4"
        role="combobox"
        aria-expanded={abierto}
        aria-controls="clubes"
        aria-labelledby="etiqueta-local"
        aria-activedescendant={abierto ? clubes[activo].id : undefined}
        onClick={(evento) => {
          evento.currentTarget.focus();
          if (abierto) activar(null);
          else abrir();
        }}
        onKeyDown={manejarTecla}
        onBlur={() => activar(null)}
      >
        {local ? (
          <IdentidadClub club={local} />
        ) : (
          <>
            <svg
              width="26" height="26" viewBox="0 0 26 26" fill="none"
              stroke="#8794aa" strokeWidth="1.8" strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M13 2 4 5v6q0 8 9 13 9-5 9-13V5Z" />
            </svg>
            <span className="text-slate-500">Elige el equipo local</span>
          </>
        )}
      </button>
      <ul
        hidden={!abierto}
        id="clubes"
        role="listbox"
        aria-labelledby="etiqueta-local"
        className="opciones absolute mt-2 w-full rounded-2xl bg-white p-1.5"
        onMouseDown={(evento) => evento.preventDefault()}
      >
        {clubes.map((club, indice) => (
          <li
            key={club.id}
            id={club.id}
            role="option"
            aria-selected={club === local}
            className="flex cursor-pointer items-center gap-3 rounded-xl p-3"
            data-activo={activo === indice}
            onMouseMove={() => activar(indice)}
            onClick={() => seleccionar(club)}
          >
            <IdentidadClub club={club} />
            {local === club && (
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
