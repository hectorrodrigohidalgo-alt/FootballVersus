import {
  FormularioEquipos,
} from "../modulos/comparacion/componentes/formulario-equipos";
import { ligaDemo } from "../modulos/comparacion/mocks/liga-demo";

export default function Home() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="barra mx-auto flex items-center justify-between">
          <div className="marca flex items-center font-bold">
            <svg viewBox="0 0 36 40" aria-hidden="true">
              <path fill="#1854ed" d="M0 0h36v13q0 17-18 27Q0 30 0 13Z" />
              <path fill="white" d="M5 7h26l-3 5H13l2 4h11l-3 5h-5l2 4-3 5Z" />
            </svg>
            Football<span className="text-blue-600">Versus</span>
          </div>
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <svg
              width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 3v4m10-4v4M3 10h18" />
            </svg>
            <span>
              <span className="max-sm:sr-only">Temporada </span>
              {ligaDemo.temporada}
            </span>
          </p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[640px] px-4">
        <section className="tarjeta rounded-3xl bg-white">
          <h1 className="portada flex items-center rounded-t-3xl text-white">
            Comparar <br />equipos
          </h1>
          <form className="grid gap-5 p-6 sm:px-10 sm:py-8">
            <div>
              <label htmlFor="liga">Liga</label>
              <div className="relative">
                <svg
                  className="trofeo absolute text-blue-600"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"
                >
                  <path d="M6 3h12v5a6 6 0 0 1-12 0ZM12 14v5M7 21h10" />
                  <path d="M6 5H2v1q0 5 5 5m11-6h4v1q0 5-5 5M9 19h6v2H9Z" />
                </svg>
                <select id="liga" className="campo appearance-none pl-14">
                  <option>{ligaDemo.nombre}</option>
                </select>
              </div>
            </div>
            <FormularioEquipos
              liga={ligaDemo.id}
              temporada={ligaDemo.temporada}
              clubes={ligaDemo.clubes}
            />
          </form>
        </section>
      </main>
    </>
  );
}
