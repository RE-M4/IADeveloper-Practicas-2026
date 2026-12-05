import { Router } from "express";
import { crearVentasController } from "../controllers/ventas.controller";
import { ServicioVentas } from "../services/ventas.service";
import { validarCooperativaVentas } from "../validators/ventas.validator";

export function crearVentasRouter(servicio: ServicioVentas): Router {
  const router = Router();

  router.get(
    "/:cooperativaId/ventas",
    validarCooperativaVentas,
    crearVentasController(servicio),
  );

  return router;
}
