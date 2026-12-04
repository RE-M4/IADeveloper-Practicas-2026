import express, { Express } from "express";
import { manejarErrores } from "./middlewares/error-handler.middleware";
import { crearProductosRouter } from "./routes/productos.routes";
import {
  productosService,
  ServicioProductos,
} from "./services/productos.service";

export function crearApp(
  servicio: ServicioProductos = productosService,
): Express {
  const app = express();

  app.use(express.json());
  app.use("/productos", crearProductosRouter(servicio));
  app.use(manejarErrores);

  return app;
}
