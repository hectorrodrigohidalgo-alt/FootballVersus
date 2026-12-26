import { expect, test } from "playwright/test";
import {
  clubes, elegirEquipos, verificarClub, verificarEquiposFicha,
} from "./helpers/clubes";

test("abrir el cruce hipotético, volver e invertir la localía", async ({
  page,
}) => {
  await page.goto("/");
  const inicio = page.url();
  const carga = await page.evaluate(() => performance.timeOrigin);
  const [norte, sur] = clubes;
  const comparar = page.getByRole("button", { name: "Comparar" });
  const ficha = page.getByRole("main");
  const titulo = ficha.getByRole("heading", { name: "Cruce hipotético" });

  await elegirEquipos(page, sur.nombre, norte.nombre);
  await comparar.click();
  await expect(titulo).toBeVisible();
  expect(page.url()).toBe(inicio);
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(comparar).toBeHidden();
  await expect(ficha.getByText("Liga de demostración")).toBeVisible();
  await expect(ficha.getByText("Temporada 2026/27")).toBeVisible();
  await verificarEquiposFicha(ficha, sur, norte);
  await expect(ficha.locator(".enfrentamiento time")).toHaveCount(0);
  await expect(ficha.getByRole("region", { name: /Próximos rivales/ }))
    .toHaveCount(2);
  await expect(ficha.locator(".enfrentamiento").getByText("Por confirmar"))
    .toHaveCount(0);
  await expect(ficha.getByText("Hora de Santiago")).toHaveCount(0);

  await page.getByRole("button", { name: "Volver" }).click();
  await expect(titulo).toBeHidden();
  expect(page.url()).toBe(inicio);
  const local = page.getByRole("combobox", { name: "Equipo local" });
  const visita = page.getByRole("combobox", { name: "Equipo visitante" });
  await verificarClub(local, sur);
  await verificarClub(visita, norte);
  await expect(comparar).toBeEnabled();

  await elegirEquipos(page, norte.nombre, sur.nombre);
  await comparar.click();
  await expect(ficha.getByRole("heading", { name: "Partido oficial" }))
    .toBeVisible();
  await verificarEquiposFicha(ficha, norte, sur);
  await expect(ficha.locator("time").filter({ hasText: "Hora de Santiago" }))
    .toBeVisible();
  expect(page.url()).toBe(inicio);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(carga);
});
