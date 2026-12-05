import {
  RepositorioVentas,
  VentaPorMes,
  VentaPorProducto,
  ventasRepository,
} from "../repositories/ventas.repository";

export interface ResultadoVentas {
  por_producto: VentaPorProducto[];
  por_mes: VentaPorMes[];
}

export interface ServicioVentas {
  listar(cooperativaId: string): Promise<ResultadoVentas>;
}

export class VentaError extends Error {
  constructor(
    readonly status: 404,
    readonly codigo: "RECURSO_NO_ENCONTRADO",
    message: string,
  ) {
    super(message);
    this.name = "VentaError";
  }
}

export function crearServicioVentas(
  repositorio: RepositorioVentas = ventasRepository,
): ServicioVentas {
  return {
    async listar(cooperativaId) {
      if (!(await repositorio.existeCooperativa(cooperativaId))) {
        throw new VentaError(
          404,
          "RECURSO_NO_ENCONTRADO",
          "No existe la cooperativa con el ID solicitado.",
        );
      }

      const [porProducto, porMes] = await Promise.all([
        repositorio.obtenerPorProducto(cooperativaId),
        repositorio.obtenerPorMes(cooperativaId),
      ]);

      return {
        por_producto: porProducto,
        por_mes: porMes,
      };
    },
  };
}

export const ventasService = crearServicioVentas();
