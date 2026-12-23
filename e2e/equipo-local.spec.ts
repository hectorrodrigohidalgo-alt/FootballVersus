import { expect, test, type Locator } from "playwright/test";

const clubes = [
  { nombre: "Atlético Norte", imagen: "/atletico-norte.svg" },
  { nombre: "Deportivo Sur", imagen: "/club.svg" },
];

async function verificarClub(fila: Locator, club: (typeof clubes)[number]) {
  const imagen = fila.locator("img");
  const nombre = fila.getByText(club.nombre, { exact: true });
  await expect(nombre).toBeVisible();
  await expect(imagen).toHaveAttribute("src", club.imagen);
  await expect(imagen).toBeVisible();
  await expect(imagen).toHaveJSProperty("complete", true);
  expect(await imagen.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  const escudo = await imagen.boundingBox();
  const texto = await nombre.boundingBox();
  expect(escudo!.x + escudo!.width).toBeLessThan(texto!.x);
}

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
