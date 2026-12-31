// @ts-check
import { defineConfig, devices } from '@playwright/test';

const puerto = process.env.PUERTO ?? '3123';
const baseURL = process.env.BASE_URL ?? `http://localhost:${puerto}`;

// Clave de juguete para el servicio local inventado. Una clave real nunca se
// escribe aquí: llega desde fuera, en la variable de entorno TOKEN_COMERCIO.
process.env.TOKEN_COMERCIO ??= 'solo-para-practicar';

export default defineConfig({
  testDir: '.',
  outputDir: './test-results',
  // Un solo trabajador: todas las pruebas comparten el mismo servicio local
  // y el mismo saldo. En la lección 14 se explica por qué importa.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL,
    actionTimeout: 5_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node servidor/index.js',
    url: `${baseURL}/api/salud`,
    reuseExistingServer: !process.env.CI,
  },
});
