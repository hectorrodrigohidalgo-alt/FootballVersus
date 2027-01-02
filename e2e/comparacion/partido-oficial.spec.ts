import { expect, test } from "playwright/test";
import {
  clubes, elegirEquipos, verificarClub, verificarEquiposFicha, verificarForma,
} from "./helpers/clubes";

const ruta = "**/api/comparaciones";
const [norte, sur] = clubes;

test("abrir la ficha oficial y volver a la selección", async ({ page }) => {
  await page.goto("/");
  const inicio = page.url();
  const comparar = page.getByRole("button", { name: "Comparar" });
  const titulo = page.getByRole("heading", { name: "Partido oficial" });
  await elegirEquipos(page, norte.nombre, sur.nombre);
  const pendiente = page.waitForResponse(ruta);
  await comparar.click();
  const respuesta = await pendiente;
  expect(respuesta.status()).toBe(200);
  expect(await respuesta.json()).toEqual({
    liga: "demo", temporada: "2026/27", local: norte.id, visitante: sur.id,
    tipo: "oficial", partidoId: "demo-norte-sur",
    fecha: "2027-01-15T21:00:00.000Z",
    formaReciente: { local: expect.any(Array), visitante: expect.any(Array) },
    formaPorLocalia: {
      local: ["V", "D", "D", "E"], visitante: ["E", "V", "V", "V", "D"],
    },
    procedencia: {
      formaReciente: { local: expect.any(Array), visitante: expect.any(Array) },
      formaPorLocalia: {
        local: expect.any(Array), visitante: expect.any(Array),
      },
    },
    calendarios: { local: expect.any(Array), visitante: expect.any(Array) },
  });
  await expect(titulo).toBeVisible();
  expect(page.url()).toBe(inicio);
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(comparar).toBeHidden();
  const ficha = page.getByRole("main");
  await expect(ficha.getByText("Liga de demostración")).toBeVisible();
  await expect(ficha.getByText("Temporada 2026/27")).toBeVisible();
  await verificarEquiposFicha(ficha, norte, sur);
  const formaNorte = ["V", "D", "D", "E", "V"];
  const formaSur = ["V", "V", "V", "D", "E"];
  await verificarForma(ficha, "Local", formaNorte);
  await verificarForma(ficha, "Visitante", formaSur);
  await verificarForma(ficha, "Local", ["V", "D", "D", "E"], "En casa");
  await verificarForma(ficha, "Visitante", ["E", "V", "V", "V", "D"], "Fuera");
  const enCasa = ficha.getByRole("group", { name: "En casa", exact: true });
  await expect(enCasa.getByText(
    "3 de 2026/27 en Primera División y 1 de 2025/26 en Primera División",
  )).toBeVisible();
  await expect(enCasa.getByRole("listitem").first()).toHaveAccessibleName(
    "Victoria, Primera División, temporada 2025/26",
  );
  for (const casilla of await enCasa.getByRole("listitem").all()) {
    await expect(casilla).toHaveCSS("border-top-width", "0px");
  }
  await expect(ficha.getByText("V Victoria · E Empate · D Derrota"))
    .toBeVisible();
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
  await elegirEquipos(page, sur.nombre, norte.nombre);
  await comparar.click();
  await expect(ficha.getByRole("heading", { name: "Cruce hipotético" }))
    .toBeVisible();
  await verificarEquiposFicha(ficha, sur, norte);
  const quinto = Date.now() >= Date.parse("2027-01-23T18:00:00Z");
  await verificarForma(ficha, "Local", quinto ? ["V", "V", "D", "E", "D"]
    : formaSur);
  await verificarForma(ficha, "Visitante", formaNorte);
  const casaSur = quinto
    ? ["V", "V", "V", "E", "D"] : ["V", "V", "V", "V", "E"];
  await verificarForma(ficha, "Local", casaSur, "En casa");
  await verificarForma(ficha, "Visitante", ["D", "V", "D", "V"], "Fuera");
  await expect(ficha.locator(".enfrentamiento time")).toHaveCount(0);
  await expect(titulo).toBeHidden();
});

test("sin fecha se conserva la ficha oficial", async ({ page }) => {
  await page.route(ruta, (route, request) => route.fulfill({
    json: {
      ...request.postDataJSON(),
      tipo: "oficial", partidoId: "demo-norte-sur", fecha: null,
      formaReciente: { local: [], visitante: [] },
      formaPorLocalia: { local: [], visitante: [] },
      procedencia: {
        formaReciente: { local: [], visitante: [] },
        formaPorLocalia: { local: [], visitante: [] },
      },
      calendarios: { local: [], visitante: [] },
    },
  }));
  await page.goto("/");
  await elegirEquipos(page, norte.nombre, sur.nombre);
  await page.getByRole("button", { name: "Comparar" }).click();
  await expect(page.getByRole("heading", { name: "Partido oficial" }))
    .toBeVisible();
  await expect(page.getByText("Por confirmar")).toBeVisible();
  await expect(page.locator("time")).toHaveCount(0);
});
