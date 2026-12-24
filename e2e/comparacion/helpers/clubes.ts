import { expect, type Locator } from "playwright/test";

export const clubes = [
  { id: "norte", nombre: "Atlético Norte", imagen: "/atletico-norte.svg" },
  { id: "sur", nombre: "Deportivo Sur", imagen: "/club.svg" },
];

type ClubEsperado = (typeof clubes)[number];

export async function verificarClub(fila: Locator, club: ClubEsperado) {
  const imagen = fila.locator("img");
  const nombre = fila.getByText(club.nombre, { exact: true });
  await expect(nombre).toBeVisible();
  await expect(imagen).toHaveAttribute("src", club.imagen);
  await expect(imagen).toBeVisible();
  await expect(imagen).toHaveJSProperty("complete", true);
  expect(await imagen.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  const escudo = await imagen.boundingBox();
  const texto = await nombre.boundingBox();
  expect(escudo!.x + escudo!.width).toBeLessThan(texto!.x);
}
