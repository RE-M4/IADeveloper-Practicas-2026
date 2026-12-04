import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { crearApp } from "../src/app";
import {
  PedidoGuardado,
  ProductoPedido,
  RepositorioPedidos,
  RepositorioPedidosTransaccional,
} from "../src/repositories/pedidos.repository";
import { crearServicioPedidos } from "../src/services/pedidos.service";
import {
  ResultadoProductos,
  ServicioProductos,
} from "../src/services/productos.service";

interface EstadoMemoria {
  cooperativas: Set<string>;
  productos: ProductoPedido[];
  pedidos: PedidoGuardado[];
  detalles: Array<{
    pedido_id: string;
    producto_id: string;
    cantidad: number;
    precio_unitario: string;
  }>;
}

function crearRepositorioMemoria(
  estadoInicial: Partial<EstadoMemoria> = {},
): { repositorio: RepositorioPedidos; estado: EstadoMemoria } {
  const estado: EstadoMemoria = {
    cooperativas: estadoInicial.cooperativas ?? new Set(["12"]),
    productos: estadoInicial.productos ?? [
      {
        id: "34",
        cooperativa_id: "12",
        precio: "1500.00",
        cantidad_disponible: 8,
        activo: true,
      },
    ],
    pedidos: estadoInicial.pedidos ?? [],
    detalles: estadoInicial.detalles ?? [],
  };
  let siguienteId = 501;

  const repositorio: RepositorioPedidos = {
    async enTransaccion(operacion) {
      const borrador: EstadoMemoria = {
        cooperativas: new Set(estado.cooperativas),
        productos: estado.productos.map((producto) => ({ ...producto })),
        pedidos: [...estado.pedidos],
        detalles: [...estado.detalles],
      };
      const transaccion: RepositorioPedidosTransaccional = {
        async existeCooperativa(id) {
          return borrador.cooperativas.has(id);
        },
        async obtenerProductos(ids) {
          return borrador.productos.filter((producto) => ids.includes(producto.id));
        },
        async insertarPedido(datos) {
          const ahora = new Date("2026-12-02T18:00:00.000Z");
          const pedido: PedidoGuardado = {
            id: String(siguienteId++),
            ...datos,
            estado: "recibido",
            created_at: ahora,
            updated_at: ahora,
          };
          borrador.pedidos.push(pedido);
          return pedido;
        },
        async insertarDetalle(pedidoId, productoId, cantidad, precioUnitario) {
          borrador.detalles.push({
            pedido_id: pedidoId,
            producto_id: productoId,
            cantidad,
            precio_unitario: precioUnitario,
          });
        },
        async descontarStock(productoId, cantidad) {
          const producto = borrador.productos.find(
            ({ id }) => id === productoId,
          );
          if (producto === undefined) {
            throw new Error("Producto no encontrado.");
          }
          producto.cantidad_disponible -= cantidad;
        },
      };

      const resultado = await operacion(transaccion);
      estado.productos = borrador.productos;
      estado.pedidos = borrador.pedidos;
      estado.detalles = borrador.detalles;
      return resultado;
    },
  };

  return { repositorio, estado };
}

function servicioProductosVacio(): ServicioProductos {
  return {
    async listar(): Promise<ResultadoProductos> {
      return { data: [], pagination: { page: 1, pageSize: 20, total: 0 } };
    },
  };
}

const cuerpoPedido = {
  cooperativa_id: 12,
  nombre_comprador: "Ana Pérez",
  contacto_comprador: "ana@example.com",
  detalles: [{ producto_id: 34, cantidad: 2 }],
};

function crearTestApp(estadoInicial: Partial<EstadoMemoria> = {}) {
  const { repositorio, estado } = crearRepositorioMemoria(estadoInicial);
  return {
    app: crearApp(servicioProductosVacio(), crearServicioPedidos(repositorio)),
    estado,
  };
}

describe("POST /pedidos", () => {
  it("crea el pedido, guarda el precio vigente y descuenta stock", async () => {
    const { app, estado } = crearTestApp();
    const response = await request(app)
      .post("/pedidos")
      .send(cuerpoPedido)
      .expect(201);

    assert.deepEqual(response.body, {
      data: {
        id: 501,
        cooperativa_id: 12,
        nombre_comprador: "Ana Pérez",
        contacto_comprador: "ana@example.com",
        estado: "recibido",
        created_at: "2026-12-02T18:00:00.000Z",
        updated_at: "2026-12-02T18:00:00.000Z",
        detalles: [
          {
            producto_id: 34,
            cantidad: 2,
            precio_unitario: "1500.00",
            subtotal: "3000.00",
          },
        ],
        total: "3000.00",
      },
    });
    assert.equal(estado.productos[0].cantidad_disponible, 6);
    assert.equal(estado.pedidos.length, 1);
    assert.equal(estado.detalles.length, 1);
  });

  it("mantiene disponible la ruta del contrato /api/pedidos", async () => {
    const { app } = crearTestApp();
    await request(app).post("/api/pedidos").send(cuerpoPedido).expect(201);
  });

  it("rechaza el pedido completo cuando el stock es insuficiente", async () => {
    const { app, estado } = crearTestApp({
      productos: [
        {
          id: "34",
          cooperativa_id: "12",
          precio: "1500.00",
          cantidad_disponible: 1,
          activo: true,
        },
      ],
    });
    const response = await request(app)
      .post("/pedidos")
      .send(cuerpoPedido)
      .expect(409);

    assert.equal(response.body.error.codigo, "STOCK_INSUFICIENTE");
    assert.deepEqual(response.body.error.detalles, [
      { producto_id: 34, solicitada: 2, disponible: 1 },
    ]);
    assert.equal(estado.productos[0].cantidad_disponible, 1);
    assert.equal(estado.pedidos.length, 0);
    assert.equal(estado.detalles.length, 0);
  });

  it("responde 404 cuando la cooperativa no existe", async () => {
    const { app, estado } = crearTestApp({ cooperativas: new Set() });
    const response = await request(app)
      .post("/pedidos")
      .send(cuerpoPedido)
      .expect(404);

    assert.equal(response.body.error.codigo, "RECURSO_NO_ENCONTRADO");
    assert.equal(estado.pedidos.length, 0);
  });

  it("responde 404 cuando un producto no existe", async () => {
    const { app, estado } = crearTestApp();
    const response = await request(app)
      .post("/pedidos")
      .send({
        ...cuerpoPedido,
        detalles: [{ producto_id: 999, cantidad: 1 }],
      })
      .expect(404);

    assert.equal(response.body.error.codigo, "RECURSO_NO_ENCONTRADO");
    assert.equal(estado.pedidos.length, 0);
    assert.equal(estado.productos[0].cantidad_disponible, 8);
  });
});
