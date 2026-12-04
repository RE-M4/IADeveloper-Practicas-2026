import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Producto } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";

const producto: Producto = {
  id: "34",
  nombre: "Miel",
  precio: "1500.00",
  cantidad_disponible: 8,
};

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock disponible", () => {
    render(<TarjetaProducto producto={producto} />);

    expect(screen.getByRole("article", { name: "Miel" })).toBeInTheDocument();
    expect(screen.getByText(/1\.500,00/)).toBeInTheDocument();
    expect(screen.getByText("Stock disponible: 8")).toBeInTheDocument();
  });

  it("muestra Sin stock cuando no quedan unidades", () => {
    render(
      <TarjetaProducto producto={{ ...producto, cantidad_disponible: 0 }} />,
    );

    expect(screen.getByText("Sin stock")).toBeInTheDocument();
  });
});
