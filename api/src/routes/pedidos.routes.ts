import { Router } from "express";
import { crearPedidosController } from "../controllers/pedidos.controller";
import { ServicioPedidos } from "../services/pedidos.service";
import { validarCrearPedido } from "../validators/pedido.validator";

export function crearPedidosRouter(servicio: ServicioPedidos): Router {
  const router = Router();

  router.post("/", validarCrearPedido, crearPedidosController(servicio));

  return router;
}
