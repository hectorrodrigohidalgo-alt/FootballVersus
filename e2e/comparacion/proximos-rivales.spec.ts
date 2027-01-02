import { expect, test, type Locator, type Page } from "playwright/test";
import { calendarioDemo } from "../../modulos/comparacion/mocks/liga-demo";
import {
  resolverComparacion,
} from "../../modulos/comparacion/servicios/resolver-comparacion";
import {
  clubes, elegirEquipos, verificarClub, verificarForma,
} from "./helpers/clubes";

const [norte, sur, puerto, sierra] = clubes;
type Club = (typeof clubes)[number];
const rivalesNorte: [string, Club][] = [
  ["22-ene", puerto], ["30-ene", sierra],
  ["06-feb", puerto], ["13-feb", sierra],
];
const rivalesSur: [string, Club][] = [
  ["23-ene", sierra], ["31-ene", puerto],
  ["06-feb", sierra], ["13-feb", puerto],
];

async function verificarCalendario(
  calendario: Locator, club: Club, partidos: [string, Club][],
) {
  await expect(calendario.getByRole("heading")).toHaveText(club.nombre);
  const filas = calendario.getByRole("listitem");
  await expect(filas).toHaveCount(partidos.length);
  for (const [indice, [fecha, rival]] of partidos.entries()) {
    const fila = filas.nth(indice);
    await verificarClub(fila, rival);
    if (fecha === "Por confirmar") {
      await expect(fila.locator("time")).toHaveCount(0);
    } else {
      await expect(fila.locator("time")).toHaveText(fecha);
    }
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
  await verificarCalendario(calendarios.nth(0), norte, rivalesNorte);
  await verificarCalendario(calendarios.nth(1), sur, rivalesSur);
  await verificarDistribucion(page, calendarios, isMobile);
});

async function simularCruce(
  page: Page, local: Club, visitante: Club, instante: string,
) {
  const consulta = Date.parse(instante);
  await page.route("**/api/comparaciones", async (route, request) => {
    const json = await resolverComparacion(
      request.postDataJSON(), calendarioDemo, consulta,
    );
    await route.fulfill({ json });
  });
  await page.goto("/");
  await elegirEquipos(page, local.nombre, visitante.nombre);
  await page.getByRole("button", { name: "Comparar" }).click();
  await expect(page.getByRole("heading", { name: "Cruce hipotético" }))
    .toBeVisible();
  await expect(page.locator(".enfrentamiento time")).toHaveCount(0);
  const calendarios = page.getByRole("region", { name: /Próximos rivales/ });
  await expect(calendarios).toHaveCount(2);
  return calendarios;
}

test("simular Sur–Norte antes del partido oficial del 15 de enero", async ({
  page, isMobile,
}) => {
  const calendarios = await simularCruce(
    page, sur, norte, "2027-01-14T18:00:00Z",
  );
  await verificarCalendario(calendarios.nth(0), sur, [
    ["15-ene", norte], ...rivalesSur,
  ]);
  await verificarCalendario(calendarios.nth(1), norte, [
    ["15-ene", sur], ...rivalesNorte,
  ]);
  await verificarDistribucion(page, calendarios, isMobile);
});

test("la simulación conserva al final el partido sin fecha", async ({
  page, isMobile,
}) => {
  const calendarios = await simularCruce(
    page, sierra, puerto, "2027-02-13T21:00:00Z",
  );
  await verificarCalendario(calendarios.nth(0), sierra, [
    ["13-feb", norte], ["Por confirmar", puerto],
  ]);
  await verificarCalendario(calendarios.nth(1), puerto, [
    ["13-feb", sur], ["Por confirmar", sierra],
  ]);
  await verificarDistribucion(page, calendarios, isMobile);
});

test("un equipo sin resultados conserva su calendario y la forma del rival",
  async ({ page }) => {
    const calendarios = await simularCruce(
      page, sierra, puerto, "2026-10-10T18:00:00Z",
    );
    const ficha = page.getByRole("main");
    await verificarForma(ficha, "Local", []);
    await verificarForma(ficha, "Visitante", ["D"]);
    await verificarForma(ficha, "Local", [], "En casa");
    await verificarForma(ficha, "Visitante", [], "Fuera");
    for (const calendario of await calendarios.all()) {
      await expect(calendario.getByRole("listitem").first()).toBeVisible();
    }
  },
);

async function verificarDistribucion(
  page: Page, calendarios: Locator, isMobile: boolean,
) {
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
    expect(visita.y + visita.height).toBeLessThan(izquierda.y);
    expect(izquierda.y + izquierda.height).toBeLessThan(derecha.y);
    expect(izquierda.x).toBe(derecha.x);
  } else {
    expect(izquierda.y).toBe(derecha.y);
    expect(izquierda.x + izquierda.width).toBeLessThan(local.x);
    expect(local.x + local.width).toBeLessThan(ancho / 2);
    expect(visita.x).toBeGreaterThan(ancho / 2);
    expect(visita.x + visita.width).toBeLessThan(derecha.x);
  }
}
