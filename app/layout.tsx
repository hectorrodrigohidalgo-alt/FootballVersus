import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Comparar equipos | FootballVersus",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
