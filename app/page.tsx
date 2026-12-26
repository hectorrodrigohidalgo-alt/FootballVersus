import {
  FormularioEquipos,
} from "../modulos/comparacion/componentes/formulario-equipos";
import { ligaDemo } from "../modulos/comparacion/mocks/liga-demo";

export default function Home() {
  return <FormularioEquipos liga={ligaDemo} />;
}
