'use strict';
const { redondear } = require('./pricing');

/** Modelo del carrito usado para contrastar el comportamiento observado en la plataforma. */
class Cart {
  constructor(maxPorProducto = 24) {
    this.items = new Map();
    this.maxPorProducto = maxPorProducto;
  }
  add(producto, cantidad = 1) {
    if (!producto || !producto.id) throw new Error('Producto inválido');
    if (!Number.isInteger(cantidad) || cantidad < 1) throw new RangeError('Cantidad inválida');
    if (producto.stock <= 0) throw new Error('Producto sin stock');
    const actual = this.items.has(producto.id) ? this.items.get(producto.id).cantidad : 0;
    const limite = Math.min(producto.stock, this.maxPorProducto);
    const nueva = Math.min(actual + cantidad, limite);
    this.items.set(producto.id, { producto, cantidad: nueva });
    return nueva;
  }
  update(id, cantidad) {
    if (!this.items.has(id)) throw new Error('El producto no está en el carrito');
    if (cantidad === 0) return this.remove(id);
    if (!Number.isInteger(cantidad) || cantidad < 0) throw new RangeError('Cantidad inválida');
    const it = this.items.get(id);
    const limite = Math.min(it.producto.stock, this.maxPorProducto);
    it.cantidad = Math.min(cantidad, limite);
    return it.cantidad;
  }
  remove(id) { return this.items.delete(id); }
  subtotal(id) {
    const it = this.items.get(id);
    return it ? redondear(it.producto.precio * it.cantidad) : 0;
  }
  total() {
    let t = 0;
    for (const id of this.items.keys()) t += this.subtotal(id);
    return redondear(t);
  }
  isEmpty() { return this.items.size === 0; }
  count() { let n = 0; for (const it of this.items.values()) n += it.cantidad; return n; }
}
module.exports = { Cart };
