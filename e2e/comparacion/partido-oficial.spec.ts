import { expect, test } from "playwright/test";
import { clubes, elegirEquipos, verificarClub } from "./helpers/clubes";

const ruta = "**/api/comparaciones";
const [norte, sur] = clubes;

test("abrir la ficha oficial y volver a la selección", async ({ page }) => {
  await page.goto("/");
  const inicio = page.url();
  const comparar = page.getByRole("button", { name: "Comparar" });
  const titulo = page.getByRole("heading", { name: "Partido oficial" });
  await elegirEquipos(page, norte.nombre);
  const pendiente = page.waitForResponse(ruta);
  await comparar.click();
  const respuesta = await pendiente;
  expect(respuesta.status()).toBe(200);
  expect(await respuesta.json()).toEqual({
    liga: "demo", temporada: "2026/27", local: norte.id, visitante: sur.id,
    tipo: "oficial", partidoId: "demo-norte-sur",
    fecha: "2027-01-15T21:00:00.000Z",
  });
  await expect(titulo).toBeVisible();
  expect(page.url()).toBe(inicio);
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(comparar).toBeHidden();
  const ficha = page.getByRole("main");
  await expect(ficha.getByText("Liga de demostración")).toBeVisible();
  await expect(ficha.getByText("Temporada 2026/27")).toBeVisible();
  for (const [rol, club] of [["Local", norte], ["Visitante", sur]] as const) {
    const equipo = ficha.getByRole("group", { name: rol });
    await expect(equipo.getByText(rol)).toBeVisible();
    await expect(equipo.getByText(club.nombre)).toBeVisible();
    await expect(equipo.locator("img")).toHaveAttribute("src", club.imagen);
    await expect(equipo.locator("img")).toBeInViewport({ ratio: 1 });
  }
  await expect(ficha.getByText("15 de enero de 2027")).toBeVisible();
  await expect(ficha.getByText("18:00")).toBeVisible();
  await expect(ficha.getByText("Hora de Santiago")).toBeVisible();
  await page.getByRole("button", { name: "Volver" }).click();
  await expect(titulo).toBeHidden();
  expect(page.url()).toBe(inicio);
  const local = page.getByRole("combobox", { name: "Equipo local" });
  const visita = page.getByRole("combobox", { name: "Equipo visitante" });
  await verificarClub(local, norte);
  await verificarClub(visita, sur);
  await expect(comparar).toBeEnabled();
  await elegirEquipos(page, sur.nombre);
  await expect(page.getByRole("status")).toBeHidden();
  await comparar.click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(titulo).toBeHidden();
});

test("sin fecha se conserva la ficha oficial", async ({ page }) => {
  await page.route(ruta, (route, request) => route.fulfill({
    json: {
      ...request.postDataJSON(),
      tipo: "oficial", partidoId: "demo-norte-sur", fecha: null,
    },
  }));
  await page.goto("/");
  await elegirEquipos(page, norte.nombre);
  await page.getByRole("button", { name: "Comparar" }).click();
  await expect(page.getByRole("heading", { name: "Partido oficial" }))
    .toBeVisible();
  await expect(page.getByText("Por confirmar")).toBeVisible();
  await expect(page.locator("time")).toHaveCount(0);
});
