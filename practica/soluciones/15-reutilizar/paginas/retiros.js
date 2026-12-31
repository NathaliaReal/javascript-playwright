export class PaginaRetiros {
  constructor(page) {
    this.page = page;
    this.exito = page.getByRole('status');
    this.error = page.getByRole('alert');
  }

  async abrir() {
    await this.page.goto('/retiros');
  }

  async retirar(codigo, valor) {
    await this.page.getByLabel('Código de un solo uso').fill(codigo);
    await this.page.getByLabel('Valor a retirar').fill(String(valor));
    await this.page.getByRole('button', { name: 'Entregar efectivo' }).click();
  }
}
