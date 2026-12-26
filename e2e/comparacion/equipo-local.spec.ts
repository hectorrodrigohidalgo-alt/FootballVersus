import { expect, test, type Locator } from "playwright/test";
import { clubes, verificarClub } from "./helpers/clubes";

for (const club of clubes) {
  test(`elegir a ${club.nombre} como local`, async ({ page, isMobile }) => {
    const pulsar = (fila: Locator) => isMobile ? fila.tap() : fila.click();
    await page.goto("/");
    const titulo = page.getByRole("heading", { name: "Comparar equipos" });
    await expect(titulo).toBeVisible();
    const liga = page.getByRole("combobox", { name: "Liga" });
    const local = page.getByRole("combobox", { name: "Equipo local" });
    await expect(liga).toHaveValue("Liga de demostración");
    await expect(liga.locator("option")).toHaveCount(1);
    await expect(local).toHaveText("Elige el equipo local");
    await expect(local).toHaveAttribute("aria-expanded", "false");

    await pulsar(local);
    const lista = page.getByRole("listbox");
    await expect(lista).toBeInViewport({ ratio: 1 });
    const opciones = lista.getByRole("option");
    await expect(opciones).toHaveCount(clubes.length);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    for (const opcion of clubes) {
      await verificarClub(opciones.filter({ hasText: opcion.nombre }), opcion);
    }

    await pulsar(opciones.filter({ hasText: club.nombre }));
    await expect(lista).toBeHidden();
    await expect(local).toHaveAttribute("aria-expanded", "false");
    await verificarClub(local, club);
  });
}

test("cambiar el local con teclado y cancelar con Escape", async ({ page }) => {
  await page.goto("/");
  const local = page.getByRole("combobox", { name: "Equipo local" });
  await local.press("Enter");
  await local.press("ArrowDown");
  await local.press("Enter");
  await verificarClub(local, clubes[1]);

  await local.press("Enter");
  await local.press("ArrowUp");
  await local.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await verificarClub(local, clubes[1]);

  await local.press("Enter");
  await local.press("ArrowUp");
  await local.press("Enter");
  await verificarClub(local, clubes[0]);
});

test("recorrer los extremos y elegir con espacio", async ({ page }) => {
  await page.goto("/");
  const local = page.getByRole("combobox", { name: "Equipo local" });
  const ultimo = clubes[clubes.length - 1];

  await local.press("Space");
  await expect(local).toHaveAttribute("aria-expanded", "true");
  await local.press("End");
  await expect(local).toHaveAttribute(
    "aria-activedescendant", `local-${ultimo.id}`,
  );
  await local.press("Home");
  await expect(local).toHaveAttribute(
    "aria-activedescendant", `local-${clubes[0].id}`,
  );
  await local.press("Space");
  await expect(page.getByRole("listbox")).toBeHidden();
  await verificarClub(local, clubes[0]);
});

test("conservar el equipo al perder el foco", async ({ page }) => {
  await page.goto("/");
  const local = page.getByRole("combobox", { name: "Equipo local" });
  const visitante = page.getByRole("combobox", { name: "Equipo visitante" });

  await local.press("Enter");
  await local.press("Enter");
  await local.press("End");
  await expect(local).toHaveAttribute("aria-expanded", "true");
  await local.press("Tab");
  await expect(visitante).toBeFocused();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(local).not.toHaveAttribute("aria-activedescendant");
  await verificarClub(local, clubes[0]);
});
