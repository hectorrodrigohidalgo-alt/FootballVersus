import { expect, test, type Locator } from "playwright/test";
import { clubes, verificarClub } from "./helpers/clubes";

test("elegir visitante e invertir la localía", async ({ page, isMobile }) => {
  const pulsar = (fila: Locator) => isMobile ? fila.tap() : fila.click();
  await page.goto("/");
  const local = page.getByRole("combobox", { name: "Equipo local" });
  const visitante = page.getByRole("combobox", { name: "Equipo visitante" });
  const comparar = page.getByRole("button", { name: "Comparar" });
  const lista = page.getByRole("listbox", { name: "Equipo visitante" });
  const opciones = lista.getByRole("option");

  await expect(visitante).toHaveText("Elige el equipo visitante");
  await expect(visitante).toBeDisabled();
  await expect(comparar).toBeDisabled();

  const [norte, sur] = clubes;
  for (const [casa, visita] of [[norte, sur], [sur, norte]]) {
    await pulsar(local);
    await pulsar(page.getByRole("option", { name: casa.nombre }));
    await verificarClub(local, casa);
    await expect(visitante).toBeEnabled();
    await expect(visitante).toHaveText("Elige el equipo visitante");
    await expect(comparar).toBeDisabled();

    await pulsar(visitante);
    await expect(lista).toBeInViewport({ ratio: 1 });
    await expect(opciones).toHaveCount(clubes.length - 1);
    await expect(opciones.filter({ hasText: casa.nombre })).toHaveCount(0);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    for (const club of clubes.filter((club) => club.id !== casa.id)) {
      await verificarClub(opciones.filter({ hasText: club.nombre }), club);
    }
    await expect(comparar).toBeDisabled();
    await pulsar(opciones.filter({ hasText: visita.nombre }));
    await expect(lista).toBeHidden();
    await expect(visitante).toHaveAttribute("aria-expanded", "false");
    await verificarClub(visitante, visita);
    await expect(comparar).toBeEnabled();
  }
});

test("conservar el visitante al confirmar el mismo local", async ({ page }) => {
  await page.goto("/");
  const local = page.getByRole("combobox", { name: "Equipo local" });
  const visitante = page.getByRole("combobox", { name: "Equipo visitante" });
  await local.press("Enter");
  await local.press("Enter");
  await visitante.press("ArrowDown");
  await visitante.press("Enter");
  await verificarClub(visitante, clubes[1]);

  await local.press("Enter");
  await local.press("Enter");
  await verificarClub(visitante, clubes[1]);
  await expect(page.getByRole("button", { name: "Comparar" })).toBeEnabled();
});
