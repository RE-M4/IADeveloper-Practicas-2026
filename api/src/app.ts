import express, { Express } from "express";
import { manejarErrores } from "./middlewares/error-handler.middleware";
import { crearProductosRouter } from "./routes/productos.routes";
import { crearPedidosRouter } from "./routes/pedidos.routes";
import {
  pedidosService,
  ServicioPedidos,
} from "./services/pedidos.service";
import {
  productosService,
  ServicioProductos,
} from "./services/productos.service";

export function crearApp(
  servicio: ServicioProductos = productosService,
  servicioPedidos: ServicioPedidos = pedidosService,
): Express {
  const app = express();

  app.use(express.json());
  app.use("/productos", crearProductosRouter(servicio));
  const pedidosRouter = crearPedidosRouter(servicioPedidos);
  app.use("/pedidos", pedidosRouter);
  app.use("/api/pedidos", pedidosRouter);
  app.use(manejarErrores);

  return app;
}
