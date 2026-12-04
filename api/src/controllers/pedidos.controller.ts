import { NextFunction, Request, RequestHandler, Response } from "express";
import { ParsedQs } from "qs";
import { ParamsDictionary } from "express-serve-static-core";
import { PedidoError, ServicioPedidos } from "../services/pedidos.service";

interface PedidoLocals {
  pedido: {
    cooperativa_id: string;
    nombre_comprador: string;
    contacto_comprador: string;
    detalles: Array<{ producto_id: string; cantidad: number }>;
  };
}

export function crearPedidosController(
  servicio: ServicioPedidos,
): RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  PedidoLocals
> {
  return async (
    _req: Request<ParamsDictionary, unknown, unknown, ParsedQs>,
    res: Response<unknown, PedidoLocals>,
    next: NextFunction,
  ) => {
    try {
      const pedido = await servicio.crear(res.locals.pedido);
      res.status(201).json({ data: pedido });
    } catch (error) {
      if (error instanceof PedidoError) {
        res.status(error.status).json({
          error: {
            codigo: error.codigo,
            mensaje: error.message,
            ...(error.detalles === undefined
              ? {}
              : { detalles: error.detalles }),
          },
        });
        return;
      }
      next(error);
    }
  };
}
