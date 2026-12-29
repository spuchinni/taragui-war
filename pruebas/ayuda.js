// Funciones comunes de las pruebas: abrir el juego sin conexión, juntar errores y llegar al menú.
const { expect } = require('@playwright/test');

// Abre el juego con una partida guardada vacía (jugador nuevo). Todo lo que no sea el propio juego se corta
// (Firebase, PeerJS, fuentes): así la prueba no depende de internet y el juego juega solo, con bots.
// Devuelve la lista de errores que va juntando: errores de JavaScript y archivos del juego que no cargan.
async function abrir(page, params = '') {
  const errores = [];
  page.on('pageerror', e => errores.push('JS: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => {
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errores.push('consola: ' + m.text().slice(0, 300));
  });
  page.on('response', r => {
    if (r.status() >= 400 && r.url().startsWith('http://localhost')) errores.push(`no carga (${r.status()}): ${r.url()}`);
  });
  await page.route(u => !/^http:\/\/localhost[:/]/.test(u.href), r => r.abort());
  await page.goto('./?lang=es' + params);
  // la intro sale cada vez que se abre el juego: se saltea
  await page.waitForFunction(() => typeof state !== 'undefined' && (state === 'intro' || state === 'menu'), null, { timeout: 90_000 });
  await page.evaluate(() => { if (state === 'intro') introEnd(); });
  await page.waitForFunction(() => state === 'menu');
  return errores;
}

// Deja correr la batalla unos segundos y comprueba que el juego avanza (el reloj de la partida sube y hay tanques vivos).
async function jugar(page, segundos) {
  const t0 = await page.evaluate(() => now);
  await page.waitForTimeout(segundos * 1000);
  // sin placa de video un cuadro puede tardar 0,7 s y el reloj avanza 0,05 por cuadro: se le da hasta 45 s más para juntar 1 s (si está colgado, falla igual)
  await page.waitForFunction(t => now > t + 1, t0, { timeout: 45_000 }).catch(() => {});
  const s = await page.evaluate(() => ({ state, now, vivos: tanks.filter(t => !t.dead).length, total: tanks.length }));
  expect(s.now, 'el reloj de la partida no avanza').toBeGreaterThan(t0 + 1);
  expect(s.total, 'no hay tanques en el mapa').toBeGreaterThan(1);
  expect(s.vivos, 'no quedó ningún tanque vivo').toBeGreaterThan(0);
  return s;
}

const sinErrores = errores => expect(errores, 'errores en el juego:\n' + errores.join('\n')).toEqual([]);

module.exports = { abrir, jugar, sinErrores };
