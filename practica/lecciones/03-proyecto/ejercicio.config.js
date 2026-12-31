// Lección 3. Un proyecto por dentro
// Prueba:    npx playwright test -c lecciones/03-proyecto/ejercicio.config.js --list
// Comprueba: npm run comprobar 3
import { defineConfig } from '@playwright/test';

export default defineConfig({
  // 1. La ruta se calcula desde ESTE archivo. Haz que apunte a la carpeta tests del proyecto.
  testDir: './tests',

  // 2. Un reintento si existe process.env.CI; ninguno en local.

  use: {
    // 3. Dirección base: http://localhost:3123

    // 4. Traza solo de las pruebas que fallan.
  },
});
