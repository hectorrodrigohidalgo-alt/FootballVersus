import { expect, test } from "playwright/test";
import { calendarioDemo } from "../../modulos/comparacion/mocks/liga-demo";
import {
  resolverComparacion,
} from "../../modulos/comparacion/servicios/resolver-comparacion";
import { clubes, elegirEquipos } from "./helpers/clubes";

const [norte, sur, , sierra] = clubes;
const leyenda = "Borde violeta · Partido en la división de origen";
const reparto = "4 de 2026/27 en Primera División y 1 de 2025/26 " +
  "en Segunda División";

for (const [tipo, rival] of [
  ["Partido oficial", sierra], ["Cruce hipotético", norte],
] as const) {
  test(`${tipo} con cuatro en casa y uno de Segunda`, async ({ page }) => {
    const recepcion = Date.parse("2027-01-23T18:00:00Z");
    let consulta = recepcion - 1;
    await page.route("**/api/comparaciones", async (route) => {
      const ficha = await resolverComparacion(
        route.request().postDataJSON(), calendarioDemo, consulta,
      );
      await route.fulfill({ json: ficha });
    });
    await page.goto("/");
    await elegirEquipos(page, sur.nombre, rival.nombre);
    const comparar = page.getByRole("button", { name: "Comparar" });
    await comparar.click();
    await expect(page.getByRole("heading", { name: tipo })).toBeVisible();
    const casa = page.getByRole("group", { name: "En casa", exact: true });
    const casillas = casa.getByRole("listitem");
    await expect(casillas).toHaveText(["V", "V", "V", "V", "E"]);
    await expect(casa.getByText(reparto)).toBeVisible();
    await expect(page.getByText(leyenda)).toBeVisible();
    await expect(casillas.first()).toHaveAccessibleName(
      "Victoria, Segunda División, temporada 2025/26",
    );
    await expect(casillas.nth(1)).toHaveAccessibleName(
      "Victoria, Primera División, temporada 2026/27",
    );
    await expect(casillas.first()).toHaveCSS("border-top-width", "2px");
    await expect(casillas.first()).toHaveCSS("border-top-color",
      await page.getByText(leyenda).locator("span").evaluate((marca) =>
        getComputedStyle(marca).borderTopColor
      ));
    await expect(casillas.first()).toHaveCSS("background-color",
      await casillas.nth(1).evaluate((casilla) =>
        getComputedStyle(casilla).backgroundColor
      ));
    for (const actual of (await casillas.all()).slice(1)) {
      await expect(actual).toHaveCSS("border-top-width", "0px");
    }

    consulta = recepcion;
    await page.getByRole("button", { name: "Volver" }).click();
    await comparar.click();
    await expect(page.getByRole("heading", { name: tipo })).toBeVisible();
    if (tipo === "Partido oficial") {
      await expect(casa.getByText(reparto)).toBeVisible();
    } else {
      await expect(casillas).toHaveText(["V", "V", "V", "E", "D"]);
      await expect(casa.getByText(reparto)).toHaveCount(0);
      await expect(page.getByText(leyenda)).toHaveCount(0);
      for (const actual of await casillas.all()) {
        await expect(actual).toHaveCSS("border-top-width", "0px");
      }
    }
  });
}

test("tras el debut fuera cada muestra identifica su propio historial",
  async ({ page }) => {
    await page.route("**/api/comparaciones", async (route) => {
      const ficha = await resolverComparacion(route.request().postDataJSON(),
        calendarioDemo, Date.parse("2026-10-03T18:00:00Z"));
      await route.fulfill({ json: ficha });
    });
    await page.goto("/");
    await elegirEquipos(page, sur.nombre, norte.nombre);
    const comparar = page.getByRole("button", { name: "Comparar" });
    await comparar.click();
    const casa = page.getByRole("group", { name: "En casa", exact: true });
    await expect(casa.getByText("5 de 2025/26 en Segunda División"))
      .toBeVisible();
    await expect(casa.getByRole("listitem")).toHaveCount(5);
    for (const anterior of await casa.getByRole("listitem").all()) {
      await expect(anterior).toHaveCSS("border-top-width", "2px");
      await expect(anterior).toHaveAccessibleName(/Segunda División/);
    }
    const mixto = "1 de 2026/27 en Primera División y 4 de 2025/26 " +
      "en Segunda División";
    await expect(page.getByText(mixto, { exact: true })).toHaveCount(1);
    await expect(page.getByText(leyenda)).toBeVisible();

    await page.getByRole("button", { name: "Volver" }).click();
    await elegirEquipos(page, norte.nombre, sur.nombre);
    await comparar.click();
    const fuera = page.getByRole("group", { name: "Fuera", exact: true });
    await expect(fuera.getByText(mixto)).toBeVisible();
    const salidas = fuera.getByRole("listitem");
    await expect(salidas).toHaveText(["V", "D", "E", "V", "V"]);
    await expect(page.getByText(leyenda)).toBeVisible();
  },
);
