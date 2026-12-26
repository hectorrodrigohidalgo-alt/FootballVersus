import { expect, test } from "playwright/test";
import { clubes, verificarClub, verificarEquiposFicha } from "./helpers/clubes";

const [norte, sur, puerto, sierra] = clubes;
const encuentros = [
  ["15-ene", "18:00", norte, sur],
  ["22-ene", "17:00", puerto, norte],
  ["23-ene", "15:00", sur, sierra],
  ["30-ene", "18:00", norte, sierra],
  ["31-ene", "17:00", puerto, sur],
  ["06-feb", "15:00", norte, puerto],
  ["06-feb", "18:00", sierra, sur],
  ["13-feb", "18:00", sierra, norte],
  ["13-feb", "18:00", sur, puerto],
] as const;

test("ver el calendario sin elegir clubes y abrir un partido", async ({
  page, isMobile,
}) => {
  await page.goto("/");
  const barra = page.getByRole("navigation");
  const principal = page.getByRole("main");
  const titulo = principal.getByRole("heading", { name: "Próximos partidos" });
  await barra.getByRole("link", { name: "Próximos partidos" }).click();
  await expect(titulo).toBeVisible();
  await expect(principal.getByRole("combobox")).toHaveCount(0);
  await expect(principal.getByText("Liga de demostración")).toBeVisible();
  await expect(principal.getByText("Temporada 2026/27")).toBeVisible();
  await expect(principal.getByText("Hora de Santiago")).toBeVisible();
  const filas = principal.getByRole("link");
  await expect(filas).toHaveCount(encuentros.length);
  if (!isMobile) {
    const cabecera = principal.locator('[aria-hidden="true"]').first();
    await expect(cabecera.getByText("Local")).toBeVisible();
    await expect(cabecera.getByText("Visitante")).toBeVisible();
  }
  for (const [i, [fecha, hora, local, visita]] of encuentros.entries()) {
    const fila = filas.nth(i);
    await expect(fila).toHaveAttribute(
      "href", `/proximos-partidos/demo-${local.id}-${visita.id}`,
    );
    await expect(fila.locator("time")).toHaveText(fecha + hora);
    const equipos = fila.locator(":scope > span");
    await verificarClub(equipos.nth(0), local);
    await verificarClub(equipos.nth(1), visita);
    if (isMobile) {
      await expect(equipos.nth(0).getByText("Local")).toBeVisible();
      await expect(equipos.nth(1).getByText("Visitante")).toBeVisible();
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(page.viewportSize()!.width);

  await filas.nth(6).click();
  await expect(principal.getByRole("heading", { name: "Partido oficial" }))
    .toBeVisible();
  await verificarEquiposFicha(principal, sierra, sur);
  await expect(principal.getByText("6 de febrero de 2027")).toBeVisible();
  await expect(principal.getByText("18:00")).toBeVisible();
  const calendarios = principal.getByRole("region");
  await expect(calendarios).toHaveCount(2);
  await verificarClub(calendarios.nth(0).getByRole("listitem"), norte);
  await verificarClub(calendarios.nth(1).getByRole("listitem"), puerto);

  await principal.getByRole("link", { name: "Volver" }).click();
  await expect(titulo).toBeVisible();
  await expect(filas).toHaveCount(encuentros.length);
  await barra.getByRole("link", { name: "Comparar equipos" }).click();
  await expect(principal.getByRole("heading", { name: "Comparar equipos" }))
    .toBeVisible();
});
