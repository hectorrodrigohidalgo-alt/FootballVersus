import { expect, test } from "playwright/test";
import { clubes, elegirEquipos } from "./helpers/clubes";

const ruta = "**/api/comparaciones";

test("mostrar el rechazo del servidor y permitir reintentar", async ({
  page,
}) => {
  await page.goto("/");
  await elegirEquipos(page, clubes[0].nombre, clubes[1].nombre);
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
  await expect(page.getByRole("heading", { name: "Partido oficial" }))
    .toBeVisible();
  await expect(alerta).toBeHidden();
});
