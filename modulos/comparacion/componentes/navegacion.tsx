"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

export function Navegacion() {
  const seccion = useSelectedLayoutSegment();
  return (
    <nav aria-label="Principal" className="navegacion flex font-semibold">
      <Link href="/" aria-current={seccion === null ? "page" : undefined}>
        Comparar equipos
      </Link>
      <Link
        href="/proximos-partidos"
        aria-current={seccion === "proximos-partidos" ? "page" : undefined}
      >
        Próximos partidos
      </Link>
    </nav>
  );
}
