import { NextFunction, Request, RequestHandler, Response } from "express";
import { ParsedQs } from "qs";
import { ParamsDictionary } from "express-serve-static-core";
import { ServicioProductos } from "../services/productos.service";

interface ProductosLocals {
  consultaProductos: {
    cooperativaId: string;
    page: number;
    pageSize: number;
  };
}

export function crearProductosController(
  servicio: ServicioProductos,
): RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  ProductosLocals
> {
  return async (
    _req: Request<ParamsDictionary, unknown, unknown, ParsedQs>,
    res: Response<unknown, ProductosLocals>,
    next: NextFunction,
  ) => {
    try {
      const resultado = await servicio.listar(
        res.locals.consultaProductos,
      );
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };
}
