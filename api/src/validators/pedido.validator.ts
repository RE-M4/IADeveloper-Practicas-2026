import { NextFunction, Request, RequestHandler, Response } from "express";
import { ParsedQs } from "qs";
import { ParamsDictionary } from "express-serve-static-core";
import { CrearPedidoInput } from "../services/pedidos.service";

interface PedidoLocals {
  pedido: CrearPedidoInput;
}

type PedidoRequestHandler = RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  PedidoLocals
>;

interface ErrorValidacion {
  campo: string;
  mensaje: string;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function identificadorPositivo(
  valor: unknown,
  campo: string,
  errores: ErrorValidacion[],
): string | undefined {
  if (
    typeof valor !== "number" ||
    !Number.isSafeInteger(valor) ||
    valor <= 0
  ) {
    errores.push({ campo, mensaje: "Debe ser un entero positivo." });
    return undefined;
  }
  return String(valor);
}

function textoNoVacio(
  valor: unknown,
  campo: string,
  errores: ErrorValidacion[],
): string | undefined {
  if (typeof valor !== "string" || valor.trim().length === 0) {
    errores.push({ campo, mensaje: "Debe ser un texto no vacío." });
    return undefined;
  }
  return valor.trim();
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

export const validarCrearPedido: PedidoRequestHandler = (
  req: Request<ParamsDictionary, unknown, unknown, ParsedQs>,
  res: Response<unknown, PedidoLocals>,
  next: NextFunction,
) => {
  const errores: ErrorValidacion[] = [];
  const body = req.body;

  if (!esObjeto(body)) {
    responderValidacionInvalida(res, [
      { campo: "body", mensaje: "Debe ser un objeto JSON." },
    ]);
    return;
  }

  const cooperativaId = identificadorPositivo(
    body.cooperativa_id,
    "cooperativa_id",
    errores,
  );
  const nombreComprador = textoNoVacio(
    body.nombre_comprador,
    "nombre_comprador",
    errores,
  );
  const contactoComprador = textoNoVacio(
    body.contacto_comprador,
    "contacto_comprador",
    errores,
  );

  const detalles: CrearPedidoInput["detalles"] = [];
  if (!Array.isArray(body.detalles) || body.detalles.length === 0) {
    errores.push({
      campo: "detalles",
      mensaje: "Debe contener al menos una línea.",
    });
  } else {
    const productosVistos = new Set<string>();
    const lineas: unknown[] = body.detalles;
    lineas.forEach((detalle, indice) => {
      const campo = `detalles[${indice}]`;
      if (!esObjeto(detalle)) {
        errores.push({ campo, mensaje: "Debe ser un objeto." });
        return;
      }

      const productoId = identificadorPositivo(
        detalle.producto_id,
        `${campo}.producto_id`,
        errores,
      );
      let cantidad: number | undefined;
      if (
        typeof detalle.cantidad !== "number" ||
        !Number.isSafeInteger(detalle.cantidad) ||
        detalle.cantidad <= 0
      ) {
        errores.push({
          campo: `${campo}.cantidad`,
          mensaje: "Debe ser un entero mayor que cero.",
        });
      } else {
        cantidad = detalle.cantidad;
      }

      if (productoId !== undefined) {
        if (productosVistos.has(productoId)) {
          errores.push({
            campo: `${campo}.producto_id`,
            mensaje: "No se puede repetir un producto.",
          });
        } else {
          productosVistos.add(productoId);
        }
      }

      if (
        productoId !== undefined &&
        cantidad !== undefined
      ) {
        detalles.push({ producto_id: productoId, cantidad });
      }
    });
  }

  if (
    errores.length > 0 ||
    cooperativaId === undefined ||
    nombreComprador === undefined ||
    contactoComprador === undefined ||
    detalles.length === 0
  ) {
    responderValidacionInvalida(res, errores);
    return;
  }

  res.locals.pedido = {
    cooperativa_id: cooperativaId,
    nombre_comprador: nombreComprador,
    contacto_comprador: contactoComprador,
    detalles,
  };
  next();
};
