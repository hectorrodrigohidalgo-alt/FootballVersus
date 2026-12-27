import { connection } from "next/server";
import {
  CalendarioLiga,
} from "../../modulos/comparacion/componentes/calendarios/calendario-liga";
import {
  calendarioDemo, edicionDemo, ligaDemo,
} from "../../modulos/comparacion/mocks/liga-demo";

export const metadata = { title: "Próximos partidos | FootballVersus" };

export default async function ProximosPartidos() {
  await connection();
  const partidos = await calendarioDemo.partidosProgramados(edicionDemo);
  return <CalendarioLiga liga={ligaDemo} partidos={partidos} />;
}
