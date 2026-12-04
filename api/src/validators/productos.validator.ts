import { NextFunction, Request, RequestHandler, Response } from "express";
import { ParsedQs } from "qs";
import { ParamsDictionary } from "express-serve-static-core";
import { ConsultaProductos } from "../services/productos.service";

interface ProductosLocals {
  consultaProductos: ConsultaProductos;
}

type ProductosRequestHandler = RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  ProductosLocals
>;

interface ErrorValidacion {
  campo: string;
  mensaje: string;
}

function enteroPositivo(
  valor: unknown,
  campo: string,
  errores: ErrorValidacion[],
): number | undefined {
  if (typeof valor !== "string" || !/^\d+$/.test(valor)) {
    errores.push({ campo, mensaje: "Debe ser un entero positivo." });
    return undefined;
  }

  const numero = Number(valor);
  if (!Number.isSafeInteger(numero) || numero <= 0) {
    errores.push({ campo, mensaje: "Debe ser un entero positivo válido." });
    return undefined;
  }

  return numero;
}

function responderValidacionInvalida(
  res: Response,
  errores: ErrorValidacion[],
): void {
  res.status(400).json({
    error: {
      codigo: "VALIDACION_INVALIDA",
      mensaje: "La solicitud contiene datos inválidos.",
      detalles: errores,
    },
  });
}

export const validarConsultaProductos: ProductosRequestHandler = (
  req: Request<ParamsDictionary, unknown, unknown, ParsedQs>,
  res: Response<unknown, ProductosLocals>,
  next: NextFunction,
) => {
  const errores: ErrorValidacion[] = [];
  const cooperativaId = req.query.cooperativaId;
  let cooperativaIdValidado: string | undefined;

  if (
    typeof cooperativaId === "string" &&
    /^\d+$/.test(cooperativaId) &&
    BigInt(cooperativaId) > 0n &&
    BigInt(cooperativaId) <= 9223372036854775807n
  ) {
    cooperativaIdValidado = cooperativaId;
  } else {
    errores.push({
      campo: "cooperativaId",
      mensaje: "Debe ser un entero positivo válido.",
    });
  }

  const page =
    req.query.page === undefined
      ? 1
      : enteroPositivo(req.query.page, "page", errores);
  const requestedPageSize =
    req.query.pageSize === undefined
      ? 20
      : enteroPositivo(req.query.pageSize, "pageSize", errores);
  const pageSize =
    requestedPageSize === undefined
      ? undefined
      : Math.min(requestedPageSize, 20);

  if (
    page !== undefined &&
    pageSize !== undefined &&
    !Number.isSafeInteger((page - 1) * pageSize)
  ) {
    errores.push({
      campo: "page",
      mensaje: "El valor genera un desplazamiento fuera del rango permitido.",
    });
  }

  if (
    errores.length > 0 ||
    cooperativaIdValidado === undefined ||
    page === undefined ||
    pageSize === undefined
  ) {
    responderValidacionInvalida(res, errores);
    return;
  }

  res.locals.consultaProductos = {
    cooperativaId: cooperativaIdValidado,
    page,
    pageSize,
  };
  next();
};
