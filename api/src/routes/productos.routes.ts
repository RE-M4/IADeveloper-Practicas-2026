import { Router } from "express";
import { crearProductosController } from "../controllers/productos.controller";
import { ServicioProductos } from "../services/productos.service";
import { validarConsultaProductos } from "../validators/productos.validator";

export function crearProductosRouter(servicio: ServicioProductos): Router {
  const router = Router();

  router.get("/", validarConsultaProductos, crearProductosController(servicio));

  return router;
}
