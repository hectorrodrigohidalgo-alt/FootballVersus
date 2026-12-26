import type { ReactNode } from "react";
import { Navegacion } from "../modulos/comparacion/componentes/navegacion";
import { ligaDemo } from "../modulos/comparacion/mocks/liga-demo";
import "./globals.css";

export const metadata = {
  title: "Comparar equipos | FootballVersus",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="barra mx-auto flex items-center justify-between">
            <div className="marca flex items-center font-bold">
              <svg viewBox="0 0 36 40" aria-hidden="true">
                <path fill="#1854ed" d="M0 0h36v13q0 17-18 27Q0 30 0 13Z" />
                <path
                  fill="white" d="M5 7h26l-3 5H13l2 4h11l-3 5h-5l2 4-3 5Z"
                />
              </svg>
              Football<span className="text-blue-600">Versus</span>
            </div>
            <Navegacion />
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
        <main className="mx-auto w-full px-4">
          <section className="tarjeta rounded-3xl bg-white">
            {children}
          </section>
        </main>
      </body>
    </html>
  );
}
