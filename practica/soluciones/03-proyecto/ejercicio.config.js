// Lección 3. Solución
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../../tests',
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:3123',
    trace: 'retain-on-failure',
  },
});
