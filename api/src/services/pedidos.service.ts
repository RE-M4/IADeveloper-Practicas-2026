import {
  PedidoGuardado,
  pedidosRepository,
  RepositorioPedidos,
} from "../repositories/pedidos.repository";

export interface CrearPedidoInput {
  cooperativa_id: string;
  nombre_comprador: string;
  contacto_comprador: string;
  detalles: Array<{ producto_id: string; cantidad: number }>;
}

export interface DetallePedidoCreado {
  producto_id: number | string;
  cantidad: number;
  precio_unitario: string;
  subtotal: string;
}

export type PedidoCreado = Omit<
  PedidoGuardado,
  "id" | "cooperativa_id"
> & {
  id: number | string;
  cooperativa_id: number | string;
  detalles: DetallePedidoCreado[];
  total: string;
};

export interface ServicioPedidos {
  crear(input: CrearPedidoInput): Promise<PedidoCreado>;
}

interface DetalleErrorStock {
  producto_id: number | string;
  solicitada: number;
  disponible: number;
}

export class PedidoError extends Error {
  constructor(
    readonly status: 404 | 409,
    readonly codigo: string,
    message: string,
    readonly detalles?: DetalleErrorStock[],
  ) {
    super(message);
    this.name = "PedidoError";
  }
}

function identificar(id: string): number | string {
  const numero = Number(id);
  return Number.isSafeInteger(numero) ? numero : id;
}

function aCentavos(precio: string): bigint {
  const coincidencia = /^(\d+)(?:\.(\d{1,2}))?$/.exec(precio);
  if (coincidencia === null) {
    throw new Error("La base de datos devolvió un precio inválido.");
  }
  const enteros = BigInt(coincidencia[1]);
  const decimales = BigInt((coincidencia[2] ?? "").padEnd(2, "0"));
  return enteros * 100n + decimales;
}

function desdeCentavos(centavos: bigint): string {
  const enteros = centavos / 100n;
  const decimales = String(centavos % 100n).padStart(2, "0");
  return `${enteros}.${decimales}`;
}

export function crearServicioPedidos(
  repositorio: RepositorioPedidos = pedidosRepository,
): ServicioPedidos {
  return {
    async crear(input) {
      return repositorio.enTransaccion(async (transaccion) => {
        if (!(await transaccion.existeCooperativa(input.cooperativa_id))) {
          throw new PedidoError(
            404,
            "RECURSO_NO_ENCONTRADO",
            "No existe la cooperativa con el ID solicitado.",
          );
        }

        const productos = await transaccion.obtenerProductos(
          input.detalles.map(({ producto_id }) => producto_id),
        );
        const productosPorId = new Map(
          productos.map((producto) => [producto.id, producto]),
        );
        const productosNoEncontrados = input.detalles.filter(
          ({ producto_id }) => !productosPorId.has(producto_id),
        );
        if (productosNoEncontrados.length > 0) {
          throw new PedidoError(
            404,
            "RECURSO_NO_ENCONTRADO",
            "No existe uno o más productos solicitados.",
          );
        }

        const productosNoConfirmables = input.detalles.some(({ producto_id }) => {
          const producto = productosPorId.get(producto_id);
          return (
            producto === undefined ||
            !producto.activo ||
            producto.cooperativa_id !== input.cooperativa_id
          );
        });
        if (productosNoConfirmables) {
          throw new PedidoError(
            409,
            "PEDIDO_NO_CONFIRMABLE",
            "Uno o más productos están inactivos o pertenecen a otra cooperativa.",
          );
        }

        const faltantes: DetalleErrorStock[] = [];
        for (const detalle of input.detalles) {
          const producto = productosPorId.get(detalle.producto_id);
          if (
            producto !== undefined &&
            producto.cantidad_disponible < detalle.cantidad
          ) {
            faltantes.push({
              producto_id: identificar(producto.id),
              solicitada: detalle.cantidad,
              disponible: producto.cantidad_disponible,
            });
          }
        }
        if (faltantes.length > 0) {
          throw new PedidoError(
            409,
            "STOCK_INSUFICIENTE",
            "No hay stock suficiente para uno o más productos.",
            faltantes,
          );
        }

        const pedido = await transaccion.insertarPedido({
          cooperativa_id: input.cooperativa_id,
          nombre_comprador: input.nombre_comprador,
          contacto_comprador: input.contacto_comprador,
        });
        const detalles: DetallePedidoCreado[] = [];
        let totalCentavos = 0n;

        for (const detalle of input.detalles) {
          const producto = productosPorId.get(detalle.producto_id);
          if (producto === undefined) {
            throw new Error("No se pudo recuperar un producto bloqueado.");
          }
          const precioCentavos = aCentavos(producto.precio);
          const subtotalCentavos = precioCentavos * BigInt(detalle.cantidad);
          await transaccion.insertarDetalle(
            pedido.id,
            producto.id,
            detalle.cantidad,
            producto.precio,
          );
          await transaccion.descontarStock(producto.id, detalle.cantidad);
          detalles.push({
            producto_id: identificar(producto.id),
            cantidad: detalle.cantidad,
            precio_unitario: producto.precio,
            subtotal: desdeCentavos(subtotalCentavos),
          });
          totalCentavos += subtotalCentavos;
        }

        return {
          ...pedido,
          id: identificar(pedido.id),
          cooperativa_id: identificar(pedido.cooperativa_id),
          detalles,
          total: desdeCentavos(totalCentavos),
        };
      });
    },
  };
}

export const pedidosService = crearServicioPedidos();
