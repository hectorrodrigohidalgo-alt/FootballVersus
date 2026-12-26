import { expect, test, type Locator } from "playwright/test";
import { clubes, elegirEquipos, verificarClub } from "./helpers/clubes";

const [norte, sur, puerto, sierra] = clubes;
type Club = (typeof clubes)[number];

async function verificarCalendario(
  calendario: Locator, club: Club, partidos: [string, Club][],
) {
  await expect(calendario.getByRole("heading")).toHaveText(club.nombre);
  const filas = calendario.getByRole("listitem");
  await expect(filas).toHaveCount(partidos.length);
  for (const [indice, [fecha, rival]] of partidos.entries()) {
    const fila = filas.nth(indice);
    await verificarClub(fila, rival);
    await expect(fila.locator("time")).toHaveText(fecha);
    await expect(fila).toHaveText(fecha + rival.nombre);
  }
}

test("consultar los próximos rivales en la ficha oficial", async ({
  page, isMobile,
}) => {
  await page.goto("/");
  await elegirEquipos(page, norte.nombre, sur.nombre);
  await page.getByRole("button", { name: "Comparar" }).click();
  const calendarios = page.getByRole("region", { name: /Próximos rivales/ });
  await expect(calendarios).toHaveCount(2);
  await verificarCalendario(calendarios.nth(0), norte, [
    ["22-ene", puerto], ["30-ene", sierra],
    ["06-feb", puerto], ["13-feb", sierra],
  ]);
  await verificarCalendario(calendarios.nth(1), sur, [
    ["23-ene", sierra], ["31-ene", puerto],
    ["06-feb", sierra], ["13-feb", puerto],
  ]);

  const izquierda = (await calendarios.nth(0).boundingBox())!;
  const derecha = (await calendarios.nth(1).boundingBox())!;
  const local = (await page.getByRole("group", { name: "Local" })
    .boundingBox())!;
  const visita = (await page.getByRole("group", { name: "Visitante" })
    .boundingBox())!;
  const ancho = page.viewportSize()!.width;
  expect(izquierda.x).toBeGreaterThanOrEqual(0);
  expect(derecha.x + derecha.width).toBeLessThanOrEqual(ancho);
  if (isMobile) {
    expect(local.y + local.height).toBeLessThan(izquierda.y);
    expect(izquierda.y + izquierda.height).toBeLessThan(derecha.y);
    expect(izquierda.x).toBe(derecha.x);
  } else {
    expect(izquierda.y).toBe(derecha.y);
    expect(izquierda.x + izquierda.width).toBeLessThan(local.x);
    expect(local.x + local.width).toBeLessThan(ancho / 2);
    expect(visita.x).toBeGreaterThan(ancho / 2);
    expect(visita.x + visita.width).toBeLessThan(derecha.x);
  }
});
