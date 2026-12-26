import {
  CalendarioLiga,
} from "../../modulos/comparacion/componentes/calendario-liga";
import {
  calendarioDemo, edicionDemo, ligaDemo,
} from "../../modulos/comparacion/mocks/liga-demo";

export const metadata = { title: "Próximos partidos | FootballVersus" };

export default async function ProximosPartidos() {
  const partidos = await calendarioDemo.partidosProgramados(edicionDemo);
  return <CalendarioLiga liga={ligaDemo} partidos={partidos} />;
}
