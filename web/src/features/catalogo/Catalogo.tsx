import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { obtenerProductos } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import styles from "./Catalogo.module.css";

interface CatalogoProps {
  cooperativaId: string;
}

export function Catalogo({ cooperativaId }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector(
    (state) => state.catalogo,
  );

  useEffect(() => {
    void dispatch(obtenerProductos({ cooperativaId }));
  }, [cooperativaId, dispatch]);

  return (
    <main className={styles.catalogo}>
      <h1>Productos</h1>
      {estado === "loading" && <p role="status">Cargando productos...</p>}
      {estado === "failed" && <p role="alert">{error}</p>}
      {estado === "succeeded" && productos.length === 0 && (
        <p>No hay productos disponibles.</p>
      )}
      {productos.length > 0 && (
        <ul className={styles.productos}>
          {productos.map((producto) => (
            <li key={producto.id}>
              <TarjetaProducto producto={producto} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
