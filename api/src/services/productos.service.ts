import {
  listarProductosPorCooperativa,
  Producto,
} from "../repositories/productos.repository";

export interface ConsultaProductos {
  cooperativaId: string;
  page: number;
  pageSize: number;
}

export interface ResultadoProductos {
  data: Producto[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface ServicioProductos {
  listar(consulta: ConsultaProductos): Promise<ResultadoProductos>;
}

export const productosService: ServicioProductos = {
  async listar({ cooperativaId, page, pageSize }) {
    if (!Number.isInteger(page) || page <= 0) {
      throw new RangeError("page debe ser un entero positivo.");
    }

    const { productos, total } = await listarProductosPorCooperativa(
      cooperativaId,
      pageSize,
      (page - 1) * pageSize,
    );

    return {
      data: productos,
      pagination: { page, pageSize, total },
    };
  },
};
