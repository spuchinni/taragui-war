// Pruebas automáticas de TaraWar (ver LEEME.md). Sirve la carpeta del juego en http://localhost:8123 y la abre en Chromium.
const { defineConfig } = require('@playwright/test');
const fs = require('fs');

// En la nube de Claude el Chromium ya está instalado en /opt/pw-browsers; en GitHub Actions se instala con "npx playwright install".
const CHROME = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;

module.exports = defineConfig({
  testDir: '.',
  testMatch: '*.spec.js',
  timeout: 180_000,              // sin placa de video (WebGL por software) armar un mapa tarda
  expect: { timeout: 60_000 },
  workers: 1,                    // de a una: el WebGL por software usa todo el procesador
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:8123/',
    viewport: { width: 1280, height: 720 },
    trace: 'off',
    screenshot: 'only-on-failure',
    launchOptions: {
      executablePath: CHROME,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
    },
  },
  webServer: {
    command: 'python3 -m http.server 8123 --bind 127.0.0.1 --directory ..',
    url: 'http://localhost:8123/version.json',
    reuseExistingServer: !process.env.CI,
    stderr: 'ignore',            // python anota cada pedido: no hace falta verlo
  },
});
