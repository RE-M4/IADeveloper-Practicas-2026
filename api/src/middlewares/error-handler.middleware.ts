import { ErrorRequestHandler } from "express";

function esJsonMalformado(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}

export const manejarErrores: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  if (esJsonMalformado(error)) {
    res.status(400).json({
      error: {
        codigo: "VALIDACION_INVALIDA",
        mensaje: "La solicitud contiene JSON inválido.",
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      codigo: "ERROR_INTERNO",
      mensaje: "Ocurrió un error interno.",
    },
  });
};
