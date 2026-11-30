export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Calcula el total de los productos del carrito aplicando descuentos opcionales
 * (entre 0 y 1) y redondeando el resultado a 2 decimales.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    const descuento = item.descuento ?? 0;
    const subtotalProducto = item.precio * item.cantidad * (1 - descuento);
    total += subtotalProducto;
  }

  return Math.round((Number(total.toFixed(10)) + Number.EPSILON) * 100) / 100;
}
