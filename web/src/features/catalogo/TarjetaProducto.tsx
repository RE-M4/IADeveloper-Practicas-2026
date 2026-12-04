import type { Producto } from "./catalogoSlice";
import styles from "./TarjetaProducto.module.css";

interface TarjetaProductoProps {
  producto: Producto;
}

const formatoPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  return (
    <article
      aria-labelledby={`producto-${producto.id}`}
      className={styles.tarjeta}
    >
      <h2 id={`producto-${producto.id}`}>{producto.nombre}</h2>
      <p className={styles.precio}>
        {formatoPrecio.format(Number(producto.precio))}
      </p>
      <p>
        {producto.cantidad_disponible === 0
          ? "Sin stock"
          : `Stock disponible: ${producto.cantidad_disponible}`}
      </p>
    </article>
  );
}
