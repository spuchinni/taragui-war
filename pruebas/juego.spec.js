// Pruebas de humo: el juego abre, un jugador nuevo entra a una batalla y cada época arma su mapa y juega sin errores.
const { test, expect } = require('@playwright/test');
const { abrir, jugar, sinErrores } = require('./ayuda');

test('abre y llega al menú (español)', async ({ page }) => {
  const errores = await abrir(page);
  await expect(page.locator('#playB')).toBeVisible();
  sinErrores(errores);
});

test('abre y llega al menú (inglés)', async ({ page }) => {
  const errores = await abrir(page, '&lang=en');
  await expect(page.locator('#playB')).toBeVisible();
  sinErrores(errores);
});

test('jugador nuevo: Jugar ahora → elige tanque → batalla', async ({ page }) => {
  const errores = await abrir(page);
  await page.click('#playB');
  await page.locator('#tkPick .c').first().click();       // "Elegí tu tanque": el primero
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 90_000 });
  await jugar(page, 20);   // el entrenamiento puede frenar en una lección (state 'lesson'): igual cuenta
  sinErrores(errores);
});

// Una batalla de bots (modo espectador) en el primer mapa de cada época. ?evento=1 abre las épocas que son eventos con fecha.
for (const era of [1, 2, 3, 5]) {
  test(`época ${era}: arma el mapa y juega una batalla de bots`, async ({ page }) => {
    const errores = await abrir(page, '&evento=1');
    const mapa = await page.evaluate(e => {
      const m = eraMaps(e)[0];
      startBattle(true, m);
      return m;
    }, era);
    expect(mapa, `la época ${era} no tiene mapas`).toBeTruthy();
    await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
    await page.click('#briefGo');
    await page.waitForFunction(() => state === 'spectate');
    await jugar(page, 15);
    sinErrores(errores);
  });
}
