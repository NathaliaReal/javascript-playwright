// Reloj virtual: el tiempo solo avanza cuando la prueba está esperando algo.
// Así las calificaciones son rápidas y siempre dan el mismo resultado.
window.Reloj = class {
  constructor(ritmo) { this.ritmo = ritmo || 0; this.ahora = 0; this.cola = []; this.esperas = 0; this.ocupado = 0; this.vivo = true; this.n = 0; this.andando = false; this.libre = false; }
  poner(fn, ms) { const t = { id: ++this.n, cuando: this.ahora + Math.max(0, ms || 0), fn }; this.cola.push(t); this.andar(); return t.id; }
  quitar(id) { this.cola = this.cola.filter((t) => t.id !== id); }
  esperar(ms) { this.esperas++; return new Promise((si) => { this.poner(() => { this.esperas--; si(); }, ms); }); }
  puede() { return this.vivo && this.cola.length && (this.libre || (this.esperas > 0 && this.ocupado === 0)); }
  async andar() {
    if (this.andando) return;
    this.andando = true;
    await Reloj.ceder();
    while (this.puede()) {
      this.cola.sort((a, b) => a.cuando - b.cuando || a.id - b.id);
      const falta = this.cola[0].cuando - this.ahora;
      if (this.ritmo && falta > 0) await new Promise((r) => setTimeout(r, falta * this.ritmo));
      if (!this.puede()) break;
      const t = this.cola.shift();
      if (!t) break;
      this.ahora = Math.max(this.ahora, t.cuando);
      try { t.fn(); } catch (e) { console.error(e); }
      await Reloj.ceder();
    }
    this.andando = false;
  }
  detener() { this.vivo = false; this.cola = []; }
  static ceder() { return new Promise((si) => { Reloj.pend.push(si); Reloj.canal.port2.postMessage(0); }); }
};
Reloj.pend = []; Reloj.canal = new MessageChannel(); Reloj.canal.port1.onmessage = () => Reloj.pend.shift()();
