import { NextFunction, Request, RequestHandler, Response } from "express";
import { ParamsDictionary } from "express-serve-static-core";
import { ParsedQs } from "qs";

interface VentasLocals {
  cooperativaId: string;
}

function esBigintPositivo(valor: string): boolean {
  if (!/^[1-9]\d*$/.test(valor)) {
    return false;
  }

  try {
    return BigInt(valor) <= 9223372036854775807n;
  } catch {
    return false;
  }
}

export const validarCooperativaVentas: RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  VentasLocals
> = (
  req: Request<ParamsDictionary, unknown, unknown, ParsedQs>,
  res: Response<unknown, VentasLocals>,
  next: NextFunction,
) => {
  const { cooperativaId } = req.params;

  if (
    typeof cooperativaId !== "string" ||
    !esBigintPositivo(cooperativaId)
  ) {
    res.status(400).json({
      error: {
        codigo: "IDENTIFICADOR_INVALIDO",
        mensaje: "cooperativaId debe ser un entero positivo.",
      },
    });
    return;
  }

  res.locals.cooperativaId = cooperativaId;
  next();
};
