import { expect, type Locator, type Page } from "playwright/test";

export const clubes = [
  { id: "norte", nombre: "Atlético Norte", imagen: "/atletico-norte.svg" },
  { id: "sur", nombre: "Deportivo Sur", imagen: "/club.svg" },
  { id: "puerto", nombre: "Puerto Azul", imagen: "/puerto-azul.svg" },
  { id: "sierra", nombre: "Unión Sierra", imagen: "/union-sierra.svg" },
];

type ClubEsperado = (typeof clubes)[number];

export async function verificarForma(
  ficha: Locator, rol: "Local" | "Visitante", resultados: string[],
  titulo = "Forma reciente",
) {
  const equipo = ficha.getByRole("group", { name: rol, exact: true });
  const muestra = equipo.getByRole("group", { name: titulo, exact: true });
  await expect(muestra.getByText(titulo, { exact: true })).toBeVisible();
  if (resultados.length === 0) {
    await expect(muestra.getByText("Sin resultados de liga disponibles"))
      .toBeVisible();
    await expect(muestra.getByRole("list")).toHaveCount(0);
    return;
  }
  const lista = muestra.getByRole("list", { name: titulo, exact: true });
  const filas = lista.getByRole("listitem");
  await expect(filas).toHaveText(resultados);
  await expect(filas.last()).toHaveAttribute("aria-current", "true");
  await expect(muestra.getByText("Más reciente")).toBeVisible();
}

export async function verificarEquiposFicha(
  ficha: Locator, local: ClubEsperado, visitante: ClubEsperado,
) {
  const equipos = [["Local", local], ["Visitante", visitante]] as const;
  for (const [rol, club] of equipos) {
    const equipo = ficha.getByRole("group", { name: rol });
    await expect(equipo.getByText(rol)).toBeVisible();
    await expect(equipo.getByText(club.nombre)).toBeVisible();
    await expect(equipo.locator("img")).toHaveAttribute("src", club.imagen);
    await expect(equipo.locator("img")).toBeInViewport({ ratio: 1 });
  }
}

export async function elegirEquipos(
  page: Page, nombreLocal: string, nombreVisitante: string,
) {
  await page.getByRole("combobox", { name: "Equipo local" }).click();
  await page.getByRole("option", { name: nombreLocal }).click();
  await page.getByRole("combobox", { name: "Equipo visitante" }).click();
  await page.getByRole("option", { name: nombreVisitante }).click();
}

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
