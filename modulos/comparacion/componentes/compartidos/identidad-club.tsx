import type { Club } from "../../tipos/club";

type IdentidadClubProps = { club: Club; tamano?: number };

export function IdentidadClub({ club, tamano = 26 }: IdentidadClubProps) {
  return (
    <>
      <img
        src={club.escudo ?? "/club.svg"}
        width={tamano}
        height={tamano}
        alt=""
      />
      <span>{club.nombre}</span>
    </>
  );
}
