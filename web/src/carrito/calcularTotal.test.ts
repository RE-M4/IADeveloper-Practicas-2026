import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve 0 para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("calcula el total de un producto con descuento redondeado a 2 decimales", () => {
    expect(
      calcularTotal([{ precio: 99.99, cantidad: 2, descuento: 0.15 }]),
    ).toBe(169.98);
  });

  it("calcula el total combinando productos con y sin descuento", () => {
    expect(
      calcularTotal([
        { precio: 150, cantidad: 2 },
        { precio: 200, cantidad: 1, descuento: 0.25 },
      ]),
    ).toBe(450);
  });

  it("lanza un error cuando alguna cantidad es negativa", () => {
    expect(() =>
      calcularTotal([
        { precio: 100, cantidad: 1 },
        { precio: 50, cantidad: -2 },
      ]),
    ).toThrowError(new Error("Cantidad inválida"));
  });
});
