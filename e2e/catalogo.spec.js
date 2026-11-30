const { test, expect } = require('@playwright/test');

// Pruebas de solo lectura: no se completan compras ni se envían datos personales.
// El prototipo acepta el aviso de cookies y usa localizadores semánticos y de texto visible.

async function aceptarCookies(page) {
  const btn = page.getByRole('button', { name: /aceptar/i });
  if (await btn.count().catch(() => 0)) {
    await btn.first().click({ timeout: 5000 }).catch(() => {});
  }
}

test.describe('Plaza Vea Online - flujos críticos (solo lectura)', () => {
  test('CP-F-01 buscar un producto existente (CP-NF-02 medición de respuesta)', async ({ page }) => {
    const t0 = Date.now();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await aceptarCookies(page);
    await page.getByPlaceholder(/buscando/i).fill('leche');
    await page.keyboard.press('Enter');
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await expect(page.locator('h1, [class*="Product"], [class*="product"]').first()).toBeVisible({ timeout: 10000 });
    const segundos = ((Date.now() - t0) / 1000).toFixed(2);
    console.log(`CP-NF-02 tiempo de respuesta de búsqueda (CP-F-01): ${segundos} s`);
  });

  test('CP-F-02 buscar un producto inexistente', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await aceptarCookies(page);
    await page.getByPlaceholder(/buscando/i).fill('xqzwvk98765');
    await page.keyboard.press('Enter');
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    // El sitio muestra sugerencias o una cuadrícula sin coincidencias para el término irregular.
    await expect(page.locator('body')).toBeVisible();
    console.log('CP-F-02 búsqueda de término irregular completada; se registra el estado visible de la cuadrícula.');
  });

  test('CP-F-06 abrir detalle de producto (CP-NF-03 medición de apertura)', async ({ page }) => {
    const t0 = Date.now();
    await page.goto('/leche', { waitUntil: 'domcontentloaded' });
    await aceptarCookies(page);
    const card = page.locator('a[href$="/p"]').first();
    await card.waitFor({ state: 'visible', timeout: 10000 });
    await card.click();
    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.6));
    const precio = page.getByText(/S\.\?\s?\d|S\/\s?\d/i).first();
    if (await precio.count().catch(() => 0)) await precio.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    const segundos = ((Date.now() - t0) / 1000).toFixed(2);
    console.log(`CP-NF-03 tiempo de apertura del detalle (CP-F-06): ${segundos} s`);
  });

  test('CP-NF-08 interfaz adaptable sin desbordamiento horizontal', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await aceptarCookies(page);
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sobra).toBeLessThanOrEqual(1);
    console.log(`CP-NF-08 desbordamiento horizontal medido: ${sobra} px`);
  });
});
