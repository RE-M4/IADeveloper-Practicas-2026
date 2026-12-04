import { PoolClient } from "pg";
import { pool } from "../db/pool";

export interface CrearPedidoDatos {
  cooperativa_id: string;
  nombre_comprador: string;
  contacto_comprador: string;
}

export interface ProductoPedido {
  id: string;
  cooperativa_id: string;
  precio: string;
  cantidad_disponible: number;
  activo: boolean;
}

export interface PedidoGuardado {
  id: string;
  cooperativa_id: string;
  nombre_comprador: string;
  contacto_comprador: string;
  estado: "recibido";
  created_at: Date;
  updated_at: Date;
}

export interface RepositorioPedidosTransaccional {
  existeCooperativa(cooperativaId: string): Promise<boolean>;
  obtenerProductos(productoIds: string[]): Promise<ProductoPedido[]>;
  insertarPedido(datos: CrearPedidoDatos): Promise<PedidoGuardado>;
  insertarDetalle(
    pedidoId: string,
    productoId: string,
    cantidad: number,
    precioUnitario: string,
  ): Promise<void>;
  descontarStock(productoId: string, cantidad: number): Promise<void>;
}

export interface RepositorioPedidos {
  enTransaccion<T>(
    operacion: (
      repositorio: RepositorioPedidosTransaccional,
    ) => Promise<T>,
  ): Promise<T>;
}

function crearRepositorioTransaccional(
  cliente: PoolClient,
): RepositorioPedidosTransaccional {
  return {
    async existeCooperativa(cooperativaId) {
      const resultado = await cliente.query(
        "SELECT 1 FROM cooperativa WHERE id = $1",
        [cooperativaId],
      );
      return resultado.rowCount !== 0;
    },

    async obtenerProductos(productoIds) {
      const resultado = await cliente.query<ProductoPedido>(
        `SELECT id, cooperativa_id, precio, cantidad_disponible, activo
         FROM producto
         WHERE id = ANY($1::bigint[])
         ORDER BY id
         FOR UPDATE`,
        [productoIds],
      );
      return resultado.rows;
    },

    async insertarPedido(datos) {
      const resultado = await cliente.query<PedidoGuardado>(
        `INSERT INTO pedido (
           cooperativa_id, nombre_comprador, contacto_comprador, estado
         )
         VALUES ($1, $2, $3, 'recibido')
         RETURNING id, cooperativa_id, nombre_comprador,
                   contacto_comprador, estado, created_at, updated_at`,
        [
          datos.cooperativa_id,
          datos.nombre_comprador,
          datos.contacto_comprador,
        ],
      );
      const pedido = resultado.rows[0];
      if (pedido === undefined) {
        throw new Error("No se pudo recuperar el pedido recién creado.");
      }
      return pedido;
    },

    async insertarDetalle(pedidoId, productoId, cantidad, precioUnitario) {
      await cliente.query(
        `INSERT INTO detalle_pedido (
           pedido_id, producto_id, cantidad, precio_unitario
         )
         VALUES ($1, $2, $3, $4)`,
        [pedidoId, productoId, cantidad, precioUnitario],
      );
    },

    async descontarStock(productoId, cantidad) {
      const resultado = await cliente.query(
        `UPDATE producto
         SET cantidad_disponible = cantidad_disponible - $2,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [productoId, cantidad],
      );
      if (resultado.rowCount !== 1) {
        throw new Error("No se pudo descontar el stock del producto.");
      }
    },
  };
}

export const pedidosRepository: RepositorioPedidos = {
  async enTransaccion(operacion) {
    const cliente = await pool.connect();
    try {
      await cliente.query("BEGIN");
      const resultado = await operacion(crearRepositorioTransaccional(cliente));
      await cliente.query("COMMIT");
      return resultado;
    } catch (error) {
      try {
        await cliente.query("ROLLBACK");
      } catch (errorRollback) {
        throw new AggregateError(
          [error, errorRollback],
          "Falló la operación y también la reversión de la transacción.",
        );
      }
      throw error;
    } finally {
      cliente.release();
    }
  },
};
