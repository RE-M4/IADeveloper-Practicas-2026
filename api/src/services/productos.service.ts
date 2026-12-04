import {
  listarProductosPorCooperativa,
  Producto,
} from "../repositories/productos.repository";

const TAMANIO_MAXIMO_PAGINA = 20;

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

function validarEnteroPositivo(valor: number, campo: string): void {
  if (!Number.isSafeInteger(valor) || valor <= 0) {
    throw new RangeError(`${campo} debe ser un entero positivo válido.`);
  }
}

function calcularDesplazamiento(page: number, pageSize: number): number {
  const desplazamiento = (page - 1) * pageSize;
  if (!Number.isSafeInteger(desplazamiento)) {
    throw new RangeError(
      "El valor genera un desplazamiento fuera del rango permitido.",
    );
  }
  return desplazamiento;
}

export const productosService: ServicioProductos = {
  async listar({ cooperativaId, page, pageSize }) {
    // Los auxiliares validan ambos enteros, acotan pageSize y protegen el offset.
    validarEnteroPositivo(page, "page");
    validarEnteroPositivo(pageSize, "pageSize");
    const tamanioPagina = Math.min(pageSize, TAMANIO_MAXIMO_PAGINA);
    const desplazamiento = calcularDesplazamiento(page, tamanioPagina);

    const { productos, total } = await listarProductosPorCooperativa(
      cooperativaId,
      tamanioPagina,
      desplazamiento,
    );

    return {
      data: productos,
      pagination: { page, pageSize: tamanioPagina, total },
    };
  },
};
