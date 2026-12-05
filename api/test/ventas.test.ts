import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { crearApp } from "../src/app";
import { ServicioPedidos } from "../src/services/pedidos.service";
import {
  ResultadoProductos,
  ServicioProductos,
} from "../src/services/productos.service";
import {
  ServicioVentas,
  VentaError,
} from "../src/services/ventas.service";

const servicioProductosVacio: ServicioProductos = {
  async listar(): Promise<ResultadoProductos> {
    return {
      data: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    };
  },
};

const servicioPedidosVacio: ServicioPedidos = {
  async crear() {
    throw new Error("No usado en estas pruebas.");
  },
};

function crearTestApp(servicioVentas: ServicioVentas) {
  return crearApp(
    servicioProductosVacio,
    servicioPedidosVacio,
    servicioVentas,
  );
}

describe("GET /api/cooperativas/:cooperativaId/ventas", () => {
  it("devuelve ventas por producto y por mes", async () => {
    const app = crearTestApp({
      async listar(cooperativaId) {
        assert.equal(cooperativaId, "12");
        return {
          por_producto: [
            {
              producto_id: "34",
              nombre: "Miel",
              cantidad_vendida: 12,
              total: "18000.00",
            },
          ],
          por_mes: [
            {
              mes: "2026-12",
              cantidad_vendida: 12,
              total: "18000.00",
            },
          ],
        };
      },
    });

    const response = await request(app)
      .get("/api/cooperativas/12/ventas")
      .expect(200);

    assert.deepEqual(response.body, {
      por_producto: [
        {
          producto_id: "34",
          nombre: "Miel",
          cantidad_vendida: 12,
          total: "18000.00",
        },
      ],
      por_mes: [
        {
          mes: "2026-12",
          cantidad_vendida: 12,
          total: "18000.00",
        },
      ],
    });
  });

  it("rechaza un cooperativaId inválido", async () => {
    const app = crearTestApp({
      async listar() {
        throw new Error("No debe llamarse.");
      },
    });

    const response = await request(app)
      .get("/api/cooperativas/0/ventas")
      .expect(400);

    assert.equal(response.body.error.codigo, "IDENTIFICADOR_INVALIDO");
  });

  it("devuelve listas vacías si no hay ventas", async () => {
    const app = crearTestApp({
      async listar() {
        return {
          por_producto: [],
          por_mes: [],
        };
      },
    });

    const response = await request(app)
      .get("/api/cooperativas/12/ventas")
      .expect(200);

    assert.deepEqual(response.body, {
      por_producto: [],
      por_mes: [],
    });
  });

  it("devuelve 404 cuando la cooperativa no existe", async () => {
    const app = crearTestApp({
      async listar() {
        throw new VentaError(
          404,
          "RECURSO_NO_ENCONTRADO",
          "No existe la cooperativa con el ID solicitado.",
        );
      },
    });

    const response = await request(app)
      .get("/api/cooperativas/12/ventas")
      .expect(404);

    assert.equal(response.body.error.codigo, "RECURSO_NO_ENCONTRADO");
  });
});
