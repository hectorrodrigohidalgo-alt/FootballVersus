import { calendarioDemo } from "../../../modulos/comparacion/mocks/liga-demo";
import {
  validarComparacion,
} from "../../../modulos/comparacion/servicios/validar-comparacion";
import {
  leerSeleccion,
} from "../../../modulos/comparacion/validaciones/leer-seleccion";

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    const error = "El cuerpo debe ser JSON válido.";
    return Response.json({ error }, { status: 400 });
  }

  const seleccion = leerSeleccion(cuerpo);
  if (!seleccion) {
    const error = "Se requieren liga, temporada, local y visitante.";
    return Response.json({ error }, { status: 400 });
  }

  const resultado = await validarComparacion(seleccion, calendarioDemo);
  const status = "error" in resultado ? 422 : 200;
  return Response.json(resultado, { status });
}
