import { expect, test } from "playwright/test";
import {
  clubes, verificarClub, verificarEquiposFicha, verificarForma,
} from "./helpers/clubes";

const [norte, sur, puerto, sierra] = clubes;
const encuentros = [
  ["2027-01-15T21:00Z", "15-ene18:00", norte, sur],
  ["2027-01-22T20:00Z", "22-ene17:00", puerto, norte],
  ["2027-01-23T18:00Z", "23-ene15:00", sur, sierra],
  ["2027-01-30T21:00Z", "30-ene18:00", norte, sierra],
  ["2027-01-31T20:00Z", "31-ene17:00", puerto, sur],
  ["2027-02-06T18:00Z", "06-feb15:00", norte, puerto],
  ["2027-02-06T21:00Z", "06-feb18:00", sierra, sur],
  ["2027-02-13T21:00Z", "13-feb18:00", sierra, norte],
  ["2027-02-13T21:00Z", "13-feb18:00", sur, puerto],
  [null, "Por confirmar", puerto, sierra],
] as const;
const fin = "Sin más partidos de liga programados";

function proximos() {
  const consulta = Date.now();
  return encuentros.filter(([iso]) =>
    iso === null || Date.parse(iso) >= consulta
  );
}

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
  const pendientes = proximos();
  if (pendientes.length > 1) {
    await expect(principal.getByText("Hora de Santiago")).toBeVisible();
  }
  const filas = principal.getByRole("link");
  await expect(filas).toHaveCount(pendientes.length);
  if (!isMobile) {
    const cabecera = principal.locator('[aria-hidden="true"]').first();
    await expect(cabecera.getByText("Local")).toBeVisible();
    await expect(cabecera.getByText("Visitante")).toBeVisible();
  }
  for (const [i, [iso, fecha, local, visita]] of pendientes.entries()) {
    const fila = filas.nth(i);
    await expect(fila).toHaveAttribute(
      "href", `/proximos-partidos/demo-${local.id}-${visita.id}`,
    );
    if (iso === null) {
      await expect(fila.getByText(fecha)).toBeVisible();
      await expect(fila.locator("time")).toHaveCount(0);
    } else {
      await expect(fila.locator("time")).toHaveText(fecha);
    }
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

  await filas.last().click();
  await expect(principal.getByRole("heading", { name: "Partido oficial" }))
    .toBeVisible();
  await verificarEquiposFicha(principal, puerto, sierra);
  const formaPuerto = ["D", "E", "D", "E"];
  if (Date.now() >= Date.parse("2027-01-23T18:00:00Z")) formaPuerto.push("V");
  await verificarForma(principal, "Local", formaPuerto);
  await verificarForma(principal, "Visitante", ["D", "V"]);
  await verificarForma(principal, "Local", ["D", "D"], "En casa");
  await verificarForma(principal, "Visitante", ["D"], "Fuera");
  await expect(principal.getByText("Por confirmar")).toBeVisible();
  await expect(principal.locator("time")).toHaveCount(0);
  const calendarios = principal.getByRole("region");
  await expect(calendarios).toHaveCount(2);
  await expect(calendarios.nth(0).getByText(fin)).toBeVisible();
  await expect(calendarios.nth(1).getByText(fin)).toBeVisible();

  await principal.getByRole("link", { name: "Volver" }).click();
  await expect(titulo).toBeVisible();
  await expect(filas).toHaveCount(proximos().length);
  await barra.getByRole("link", { name: "Comparar equipos" }).click();
  await expect(principal.getByRole("heading", { name: "Comparar equipos" }))
    .toBeVisible();
});

test("la ficha deja al final los rivales sin fecha", async ({ page }) => {
  const ruta = "/proximos-partidos/demo-sierra-sur";
  if (Date.now() < Date.parse("2027-02-06T21:00Z")) {
    await page.goto("/proximos-partidos");
    await page.locator(`a[href="${ruta}"]`).click();
  } else {
    await page.goto(ruta);
  }
  const principal = page.getByRole("main");
  await verificarEquiposFicha(principal, sierra, sur);
  await expect(principal.getByText("6 de febrero de 2027")).toBeVisible();
  await expect(principal.getByText("18:00")).toBeVisible();
  const calendarios = principal.getByRole("region");
  const local = calendarios.nth(0).getByRole("listitem");
  await expect(local).toHaveCount(2);
  await verificarClub(local.first(), norte);
  await verificarClub(local.last(), puerto);
  await expect(local.last().getByText("Por confirmar")).toBeVisible();
  await verificarClub(calendarios.nth(1).getByRole("listitem"), puerto);
});

test("el fin de temporada es independiente por equipo", async ({ page }) => {
  await page.goto("/proximos-partidos/demo-sierra-norte");
  const local = page.getByRole("region", { name: /Unión Sierra/ });
  const visita = page.getByRole("region", { name: /Atlético Norte/ });
  await verificarClub(local.getByRole("listitem"), puerto);
  await expect(local.getByText("Por confirmar")).toBeVisible();
  await expect(local.getByText(fin)).toHaveCount(0);
  await expect(visita.getByText(fin)).toBeVisible();
  await expect(visita.getByRole("listitem")).toHaveCount(0);
});
