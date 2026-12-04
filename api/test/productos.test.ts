import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { crearApp } from "../src/app";
import {
  ConsultaProductos,
  productosService,
  ResultadoProductos,
  ServicioProductos,
} from "../src/services/productos.service";

const producto = {
  id: "34",
  cooperativa_id: "12",
  nombre: "Miel",
  descripcion: "Miel de monte",
  precio: "1500.00",
  cantidad_disponible: 8,
  activo: true,
  created_at: new Date("2026-12-02T18:00:00.000Z"),
  updated_at: new Date("2026-12-02T18:00:00.000Z"),
};

function crearServicio(resultado: ResultadoProductos): {
  servicio: ServicioProductos;
  consultas: ConsultaProductos[];
} {
  const consultas: ConsultaProductos[] = [];
  return {
    consultas,
    servicio: {
      async listar(consulta) {
        consultas.push(consulta);
        return resultado;
      },
    },
  };
}

describe("GET /productos", () => {
  it("rechaza páginas no positivas en el servicio", async () => {
    await assert.rejects(
      () =>
        productosService.listar({
          cooperativaId: "12",
          page: 0,
          pageSize: 20,
        }),
      RangeError,
    );
    await assert.rejects(
      () =>
        productosService.listar({
          cooperativaId: "12",
          page: -1,
          pageSize: 20,
        }),
      RangeError,
    );
  });

  it("rechaza tamaños de página inválidos en el servicio", async () => {
    for (const pageSize of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      await assert.rejects(
        () =>
          productosService.listar({
            cooperativaId: "12",
            page: 1,
            pageSize,
          }),
        RangeError,
      );
    }
  });

  it("rechaza desplazamientos fuera del rango seguro en el servicio", async () => {
    await assert.rejects(
      () =>
        productosService.listar({
          cooperativaId: "12",
          page: Number.MAX_SAFE_INTEGER,
          pageSize: 20,
        }),
      RangeError,
    );
  });

  it("devuelve productos paginados para la cooperativa", async () => {
    const resultado: ResultadoProductos = {
      data: [producto],
      pagination: { page: 1, pageSize: 20, total: 1 },
    };
    const { servicio, consultas } = crearServicio(resultado);
    const response = await request(crearApp(servicio))
      .get("/productos")
      .query({ cooperativaId: "12" })
      .expect(200);

    assert.deepEqual(response.body, {
      data: [
        {
          ...producto,
          created_at: producto.created_at.toISOString(),
          updated_at: producto.updated_at.toISOString(),
        },
      ],
      pagination: { page: 1, pageSize: 20, total: 1 },
    });
    assert.deepEqual(consultas, [
      { cooperativaId: "12", page: 1, pageSize: 20 },
    ]);
  });

  it("responde 400 si cooperativaId no es válido", async () => {
    const { servicio, consultas } = crearServicio({
      data: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    });

    const response = await request(crearApp(servicio))
      .get("/productos")
      .query({ cooperativaId: "abc" })
      .expect(400);

    assert.equal(response.body.error.codigo, "VALIDACION_INVALIDA");
    assert.equal(consultas.length, 0);
  });

  it("devuelve una lista vacía si la cooperativa no tiene productos", async () => {
    const { servicio } = crearServicio({
      data: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    });

    const response = await request(crearApp(servicio))
      .get("/productos")
      .query({ cooperativaId: "12" })
      .expect(200);

    assert.deepEqual(response.body, {
      data: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    });
  });

  it("valida page y limita pageSize a 20", async () => {
    const { servicio, consultas } = crearServicio({
      data: [],
      pagination: { page: 2, pageSize: 20, total: 0 },
    });

    const response = await request(crearApp(servicio))
      .get("/productos")
      .query({ cooperativaId: "12", page: "2", pageSize: "50" })
      .expect(200);

    assert.equal(response.body.pagination.page, 2);
    assert.equal(response.body.pagination.pageSize, 20);
    assert.deepEqual(consultas, [
      { cooperativaId: "12", page: 2, pageSize: 20 },
    ]);

    await request(crearApp(servicio))
      .get("/productos")
      .query({ cooperativaId: "12", page: "0" })
      .expect(400);
  });

  it("responde 400 si el JSON de entrada está mal formado", async () => {
    const { servicio, consultas } = crearServicio({
      data: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    });

    const response = await request(crearApp(servicio))
      .get("/productos")
      .set("Content-Type", "application/json")
      .send("{")
      .expect(400);

    assert.equal(response.body.error.codigo, "VALIDACION_INVALIDA");
    assert.equal(consultas.length, 0);
  });
});
