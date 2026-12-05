import { pool } from "../db/pool";

export interface VentaPorProducto {
  producto_id: string;
  nombre: string;
  cantidad_vendida: number;
  total: string;
}

export interface VentaPorMes {
  mes: string;
  cantidad_vendida: number;
  total: string;
}

export interface RepositorioVentas {
  existeCooperativa(cooperativaId: string): Promise<boolean>;
  obtenerPorProducto(cooperativaId: string): Promise<VentaPorProducto[]>;
  obtenerPorMes(cooperativaId: string): Promise<VentaPorMes[]>;
}

export const ventasRepository: RepositorioVentas = {
  async existeCooperativa(cooperativaId) {
    const resultado = await pool.query(
      "SELECT 1 FROM cooperativa WHERE id = $1",
      [cooperativaId],
    );
    return resultado.rowCount !== 0;
  },

  async obtenerPorProducto(cooperativaId) {
    const resultado = await pool.query<VentaPorProducto>(
      `SELECT
         p.id::text AS producto_id,
         p.nombre,
         SUM(dp.cantidad)::integer AS cantidad_vendida,
         SUM(dp.cantidad * dp.precio_unitario)::text AS total
       FROM pedido pe
       JOIN detalle_pedido dp ON dp.pedido_id = pe.id
       JOIN producto p ON p.id = dp.producto_id
       WHERE pe.cooperativa_id = $1
       GROUP BY p.id, p.nombre
       ORDER BY p.nombre ASC, p.id ASC`,
      [cooperativaId],
    );
    return resultado.rows;
  },

  async obtenerPorMes(cooperativaId) {
    const resultado = await pool.query<VentaPorMes>(
      `SELECT
         to_char(date_trunc('month', pe.created_at), 'YYYY-MM') AS mes,
         SUM(dp.cantidad)::integer AS cantidad_vendida,
         SUM(dp.cantidad * dp.precio_unitario)::text AS total
       FROM pedido pe
       JOIN detalle_pedido dp ON dp.pedido_id = pe.id
       WHERE pe.cooperativa_id = $1
       GROUP BY date_trunc('month', pe.created_at)
       ORDER BY date_trunc('month', pe.created_at) ASC`,
      [cooperativaId],
    );
    return resultado.rows;
  },
};
