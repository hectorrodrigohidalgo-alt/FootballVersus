import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  FichaComparacion,
} from "../../../modulos/comparacion/componentes/ficha/ficha-comparacion";
import {
  calendarioDemo, edicionDemo, ligaDemo,
} from "../../../modulos/comparacion/mocks/liga-demo";
import {
  consultarPartido,
} from "../../../modulos/comparacion/servicios/resolver-comparacion";

export const metadata = { title: "Partido oficial | FootballVersus" };

export default async function PartidoOficial({ params }: {
  params: Promise<{ partidoId: string }>;
}) {
  await connection();
  const { partidoId } = await params;
  const ficha = await consultarPartido(edicionDemo, partidoId, calendarioDemo);
  if (!ficha) notFound();
  return <FichaComparacion liga={ligaDemo.nombre} {...ficha} />;
}
