// Lección 11. Solución
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('cierra el turno desde la vitrina', async ({ page }) => {
  await page.goto('/vitrina');
  await page.getByLabel('Correo para el comprobante').fill('marta@ejemplo.test');

  const acueducto = page.getByRole('listitem').filter({ hasText: 'Acueducto Río Claro' });
  await expect(acueducto).toContainText('$ 85.000');
  await expect(acueducto).toContainText('Pendiente');

  await page.getByRole('button', { name: 'Cerrar turno' }).click();
  await expect(page.getByRole('status')).toHaveText('Turno cerrado');
});

test('reversa solo la recarga de 7.000', async ({ page, request }) => {
  await request.post('/api/reinicio');
  for (const valor of [5000, 7000, 9000]) {
    await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor } });
  }

  await page.goto('/movimientos');
  const deSiete = page.getByRole('row').filter({ hasText: '$ 7.000' });
  const deNueve = page.getByRole('row').filter({ hasText: '$ 9.000' });
  await deSiete.getByRole('button', { name: 'Reversar' }).click();
  await expect(deSiete).toContainText('REVERSADA');
  await expect(deNueve).toContainText('APROBADA');
});
