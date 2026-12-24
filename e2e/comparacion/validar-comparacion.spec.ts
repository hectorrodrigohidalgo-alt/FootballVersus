import { expect, test, type Page } from "playwright/test";
import { clubes } from "./helpers/clubes";

const ruta = "**/api/comparaciones";

async function elegirEquipos(page: Page, nombreLocal: string) {
  await page.getByRole("combobox", { name: "Equipo local" }).click();
  await page.getByRole("option", { name: nombreLocal }).click();
  await page.getByRole("combobox", { name: "Equipo visitante" }).click();
  await page.getByRole("listbox").getByRole("option").click();
}

test("comparar conserva la localía en ambos sentidos", async ({ page }) => {
  await page.goto("/");
  const [norte, sur] = clubes;
  const estado = page.getByRole("status");
  for (const [casa, visita] of [[norte, sur], [sur, norte]]) {
    await elegirEquipos(page, casa.nombre);
    await expect(estado).toBeHidden();
    const pendiente = page.waitForResponse(ruta);
    await page.getByRole("button", { name: "Comparar" }).click();
    const respuesta = await pendiente;
    expect(respuesta.status()).toBe(200);
    expect(await respuesta.json()).toEqual({
      liga: "demo",
      temporada: "2026/27",
      local: casa.id,
      visitante: visita.id,
    });
    await expect(estado).toHaveText(
      `Selección válida. ${casa.nombre} recibe a ${visita.nombre}.`,
    );
  }
});

test("mostrar el rechazo del servidor y permitir reintentar", async ({
  page,
}) => {
  await page.goto("/");
  await elegirEquipos(page, clubes[0].nombre);
  const comparar = page.getByRole("button", { name: "Comparar" });
  await page.route(ruta, (route, request) => {
    const datos = request.postDataJSON();
    return route.continue({ postData: { ...datos, visitante: datos.local } });
  }, { times: 1 });

  await comparar.click();
  const alerta = page.getByRole("main").getByRole("alert");
  await expect(alerta).toHaveText(
    "El local y el visitante deben ser distintos.",
  );
  await comparar.click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(alerta).toBeHidden();
});
