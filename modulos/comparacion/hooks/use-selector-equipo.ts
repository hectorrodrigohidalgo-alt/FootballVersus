import { useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Club } from "../tipos/club";

export function useSelectorEquipo(
  clubes: Club[],
  elegido: Club | undefined,
  onSeleccionar: (club: Club) => void,
) {
  const [indiceActivo, setIndiceActivo] = useState<number | null>(null);
  const abierto = indiceActivo !== null;
  const clubActivo = abierto ? clubes[indiceActivo] : undefined;

  function abrir() {
    const indice = clubes.findIndex((club) => club.id === elegido?.id);
    setIndiceActivo(Math.max(0, indice));
  }

  function cerrar() {
    setIndiceActivo(null);
  }

  function alternarLista(evento: MouseEvent<HTMLButtonElement>) {
    evento.currentTarget.focus();
    if (abierto) cerrar();
    else abrir();
  }

  function mantenerFoco(evento: MouseEvent<HTMLUListElement>) {
    evento.preventDefault();
  }

  function resaltar(indice: number) {
    const ultima = clubes.length - 1;
    setIndiceActivo(Math.max(0, Math.min(indice, ultima)));
  }

  function seleccionar(club: Club) {
    onSeleccionar(club);
    cerrar();
  }

  function manejarTecla(evento: KeyboardEvent<HTMLButtonElement>) {
    switch (evento.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (!abierto) abrir();
        else resaltar(indiceActivo + (evento.key === "ArrowDown" ? 1 : -1));
        break;
      case "Home":
        resaltar(0);
        break;
      case "End":
        resaltar(clubes.length - 1);
        break;
      case "Enter":
      case " ":
        if (clubActivo) seleccionar(clubActivo);
        else abrir();
        break;
      case "Escape":
        cerrar();
        break;
      default:
        return;
    }
    evento.preventDefault();
  }

  return {
    abierto,
    clubActivo,
    alternarLista,
    cerrar,
    manejarTecla,
    mantenerFoco,
    resaltar,
    seleccionar,
  };
}
