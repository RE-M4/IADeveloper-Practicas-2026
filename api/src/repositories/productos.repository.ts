import { pool } from "../db/pool";

export interface Producto {
  id: string;
  cooperativa_id: string;
  nombre: string;
  descripcion: string | null;
  precio: string;
  cantidad_disponible: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ResultadoRepositorioProductos {
  productos: Producto[];
  total: number;
}

export async function listarProductosPorCooperativa(
  cooperativaId: string,
  limit: number,
  offset: number,
): Promise<ResultadoRepositorioProductos> {
  const [productosResult, totalResult] = await Promise.all([
    pool.query<Producto>(
      `SELECT id, cooperativa_id, nombre, descripcion, precio,
              cantidad_disponible, activo, created_at, updated_at
       FROM producto
       WHERE cooperativa_id = $1 AND activo = TRUE
       ORDER BY id ASC
       LIMIT $2 OFFSET $3`,
      [cooperativaId, limit, offset],
    ),
    pool.query<{ total: string }>(
      `SELECT COUNT(*) AS total
       FROM producto
       WHERE cooperativa_id = $1 AND activo = TRUE`,
      [cooperativaId],
    ),
  ]);

  return {
    productos: productosResult.rows,
    total: Number(totalResult.rows[0].total),
  };
}
