import { NextFunction, Request, RequestHandler, Response } from "express";
import { ParamsDictionary } from "express-serve-static-core";
import { ParsedQs } from "qs";
import { ServicioVentas, VentaError } from "../services/ventas.service";

interface VentasLocals {
  cooperativaId: string;
}

export function crearVentasController(
  servicio: ServicioVentas,
): RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  VentasLocals
> {
  return async (
    _req: Request<ParamsDictionary, unknown, unknown, ParsedQs>,
    res: Response<unknown, VentasLocals>,
    next: NextFunction,
  ) => {
    try {
      const resultado = await servicio.listar(res.locals.cooperativaId);
      res.status(200).json(resultado);
    } catch (error) {
      if (error instanceof VentaError) {
        res.status(error.status).json({
          error: {
            codigo: error.codigo,
            mensaje: error.message,
          },
        });
        return;
      }
      next(error);
    }
  };
}
