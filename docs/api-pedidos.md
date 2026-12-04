# Modelo de datos para pedidos

## Alcance

Este documento define un modelo relacional PostgreSQL para publicar productos de distintas cooperativas, recibir pedidos y marcarlos como preparados. Cada cooperativa administra sus propios productos y pedidos; un pedido corresponde a una única cooperativa.

Al registrar un pedido válido se valida y descuenta el stock en la misma transacción. Se guarda el nombre y un dato de contacto de quien compra. No se incluyen pagos, envíos ni cancelaciones.

## Diagrama de tablas

```mermaid
erDiagram
    COOPERATIVA ||--o{ PRODUCTO : administra
    COOPERATIVA ||--o{ PEDIDO : recibe
    PEDIDO ||--|{ DETALLE_PEDIDO : contiene
    PRODUCTO ||--o{ DETALLE_PEDIDO : solicitado_en

    COOPERATIVA {
        bigint id PK
        text nombre
        text localidad
        timestamptz created_at
    }
    PRODUCTO {
        bigint id PK
        bigint cooperativa_id FK
        text nombre
        text descripcion
        numeric precio
        integer cantidad_disponible
        boolean activo
        timestamptz created_at
        timestamptz updated_at
    }
    PEDIDO {
        bigint id PK
        bigint cooperativa_id FK
        text nombre_comprador
        text contacto_comprador
        text estado
        timestamptz created_at
        timestamptz updated_at
    }
    DETALLE_PEDIDO {
        bigint pedido_id PK, FK
        bigint producto_id PK, FK
        integer cantidad
        numeric precio_unitario
    }
```

## Tablas y atributos

### `cooperativa`

| Atributo | Tipo PostgreSQL | Restricciones y propósito |
|---|---|---|
| `id` | `bigint GENERATED ALWAYS AS IDENTITY` | Clave primaria. |
| `nombre` | `text` | Obligatorio; nombre público de la cooperativa. |
| `localidad` | `text` | Obligatorio; localidad donde opera. |
| `created_at` | `timestamptz` | Obligatorio; por defecto, fecha y hora actuales. |

### `producto`

| Atributo | Tipo PostgreSQL | Restricciones y propósito |
|---|---|---|
| `id` | `bigint GENERATED ALWAYS AS IDENTITY` | Clave primaria. |
| `cooperativa_id` | `bigint` | Obligatorio; FK a `cooperativa.id`. Identifica quién administra el producto. |
| `nombre` | `text` | Obligatorio. |
| `descripcion` | `text` | Opcional. |
| `precio` | `numeric(12,2)` | Obligatorio; debe ser mayor o igual a cero. |
| `cantidad_disponible` | `integer` | Obligatorio; inicia en cero y no puede ser negativa. |
| `activo` | `boolean` | Obligatorio; por defecto `true`. Permite dejar de publicar un producto sin borrar su historial. |
| `created_at` | `timestamptz` | Obligatorio; por defecto, fecha y hora actuales. |
| `updated_at` | `timestamptz` | Obligatorio; fecha y hora de la última modificación. |

### `pedido`

| Atributo | Tipo PostgreSQL | Restricciones y propósito |
|---|---|---|
| `id` | `bigint GENERATED ALWAYS AS IDENTITY` | Clave primaria. |
| `cooperativa_id` | `bigint` | Obligatorio; FK a `cooperativa.id`. Cada pedido corresponde a una sola cooperativa. |
| `nombre_comprador` | `text` | Obligatorio; nombre de quien realiza el pedido. |
| `contacto_comprador` | `text` | Obligatorio; dato para contactar a quien compra. El formato (por ejemplo, teléfono o correo) queda por definir. |
| `estado` | `text` | Obligatorio; por defecto `recibido`. Valores permitidos: `recibido`, `preparado`. |
| `created_at` | `timestamptz` | Obligatorio; fecha y hora de recepción, por defecto la actual. |
| `updated_at` | `timestamptz` | Obligatorio; fecha y hora de la última modificación. |

### `detalle_pedido`

Tabla asociativa que registra los productos y cantidades solicitados en cada pedido. Su clave primaria compuesta evita repetir un producto en el mismo pedido.

| Atributo | Tipo PostgreSQL | Restricciones y propósito |
|---|---|---|
| `pedido_id` | `bigint` | Parte de la PK; FK a `pedido.id`. |
| `producto_id` | `bigint` | Parte de la PK; FK a `producto.id`. |
| `cantidad` | `integer` | Obligatorio; debe ser mayor que cero. |
| `precio_unitario` | `numeric(12,2)` | Obligatorio; precio vigente copiado al crear el pedido, debe ser mayor o igual a cero. |

El subtotal de una línea se obtiene de `cantidad * precio_unitario`; no hace falta almacenarlo. El total del pedido se obtiene sumando los subtotales.

## Relaciones y reglas de integridad

- Una `cooperativa` puede administrar cero o muchos `producto`; cada `producto` pertenece a exactamente una `cooperativa`.
- Una `cooperativa` puede recibir cero o muchos `pedido`; cada `pedido` pertenece a exactamente una `cooperativa`.
- Un `pedido` contiene uno o más `detalle_pedido`; cada detalle pertenece a exactamente un pedido.
- Un `producto` puede aparecer en cero o muchos detalles; cada detalle referencia exactamente un producto.
- Cada producto de un pedido debe pertenecer a la misma cooperativa que ese pedido. Esta regla se valida al registrar el pedido dentro de la transacción.
- No borrar físicamente productos que ya estén referenciados por pedidos; usar `activo = false`. Las claves foráneas deben impedir que se eliminen cooperativas, productos o pedidos con historial relacionado.
- Añadir índices para `producto.cooperativa_id`, `pedido.cooperativa_id` y `detalle_pedido.producto_id`. La PK compuesta de `detalle_pedido` también indexa sus columnas en el orden `(pedido_id, producto_id)`.
- Usar restricciones `CHECK` para `precio >= 0`, `cantidad_disponible >= 0`, `cantidad > 0`, `precio_unitario >= 0` y los estados permitidos.

## Registro y preparación de un pedido

1. Recibir la cooperativa, los productos solicitados, las cantidades y el nombre/contacto de quien compra.
2. Verificar que la cooperativa exista, que cada producto esté activo y que todos los productos pertenezcan a esa cooperativa.
3. En una única transacción, validar disponibilidad para todas las líneas, guardar el pedido en estado `recibido`, crear sus detalles con el precio vigente y descontar las cantidades del inventario.
4. Si falta stock para cualquier producto, rechazar el pedido completo y no guardar detalles ni descontar parcialmente. La comprobación y el descuento deben ser atómicos para que pedidos simultáneos no sobrevendan unidades.
5. Al preparar el pedido, actualizar su estado a `preparado`. El cambio de estado no vuelve a descontar stock.

## Decisiones pendientes antes de implementar

- El brief no define si `contacto_comprador` será teléfono, correo u otro medio, ni sus reglas de validación.
- El brief no especifica la moneda de los precios; definirla antes de implementar cobros o exponer precios a otras regiones.
- La reversión del stock por cancelación queda fuera del alcance actual, ya que el flujo de cancelación no está definido.

## Contrato de API

Las rutas usan JSON (`Content-Type: application/json`). Los ejemplos de éxito envuelven el recurso en `data`; los errores usan el formato común `error` con un `codigo` estable y un mensaje legible. Los identificadores de ruta son enteros positivos.

### Listar productos de una cooperativa

**`GET /productos`**

Devuelve los productos activos de una cooperativa en orden ascendente por ID. No recibe body.

Parámetros de consulta:

| Parámetro | Requerido | Validación | Predeterminado |
|---|---|---|---|
| `cooperativaId` | Sí | Entero positivo dentro del rango de `bigint` de PostgreSQL. | — |
| `page` | No | Entero positivo. | `1` |
| `pageSize` | No | Entero positivo; valores mayores a `20` se limitan a `20`. | `20` |

**`200 OK`**

```json
{
  "data": [
    {
      "id": "34",
      "cooperativa_id": "12",
      "nombre": "Miel",
      "descripcion": "Miel de monte",
      "precio": "1500.00",
      "cantidad_disponible": 8,
      "activo": true,
      "created_at": "2026-12-02T18:00:00.000Z",
      "updated_at": "2026-12-02T18:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

Si no hay productos activos para la cooperativa o la página solicitada no contiene resultados, se responde `200` con `data: []` y `total` igual al total de coincidencias de la cooperativa.

Errores:

- `400 Bad Request`, `VALIDACION_INVALIDA`: `cooperativaId`, `page` o `pageSize` ausente o inválido.
- `500 Internal Server Error`, `ERROR_INTERNO`: error no esperado; no incluir detalles internos en la respuesta.

### Crear un pedido

**`POST /api/pedidos`**

Crea un pedido para una cooperativa. El servidor obtiene el precio vigente de cada producto y asigna el estado inicial `recibido`; esos valores no se aceptan desde el body.

Body:

```json
{
  "cooperativa_id": 12,
  "nombre_comprador": "Ana Pérez",
  "contacto_comprador": "ana@example.com",
  "detalles": [
    {
      "producto_id": 34,
      "cantidad": 2
    },
    {
      "producto_id": 35,
      "cantidad": 1
    }
  ]
}
```

Validaciones: `cooperativa_id` y `producto_id` deben ser enteros positivos; comprador y contacto, textos no vacíos; `detalles` debe contener al menos una línea, sin repetir productos; cada `cantidad` debe ser un entero mayor que cero. No se envían `estado`, `precio_unitario` ni subtotales.

**`201 Created`**

```json
{
  "data": {
    "id": 501,
    "cooperativa_id": 12,
    "nombre_comprador": "Ana Pérez",
    "contacto_comprador": "ana@example.com",
    "estado": "recibido",
    "created_at": "2026-12-02T18:00:00Z",
    "updated_at": "2026-12-02T18:00:00Z",
    "detalles": [
      {
        "producto_id": 34,
        "cantidad": 2,
        "precio_unitario": "1500.00",
        "subtotal": "3000.00"
      },
      {
        "producto_id": 35,
        "cantidad": 1,
        "precio_unitario": "800.00",
        "subtotal": "800.00"
      }
    ],
    "total": "3800.00"
  }
}
```

`precio_unitario`, `subtotal` y `total` se serializan como cadenas decimales para preservar la precisión. La moneda debe definirse antes de implementar el contrato en producción.

Errores:

- `400 Bad Request`, `VALIDACION_INVALIDA`: body ausente/mal formado, campo requerido inválido, cantidades no positivas o líneas vacías/repetidas.
- `404 Not Found`, `RECURSO_NO_ENCONTRADO`: la cooperativa o alguno de los productos no existe.
- `409 Conflict`, `PEDIDO_NO_CONFIRMABLE`: un producto está inactivo o pertenece a otra cooperativa.
- `409 Conflict`, `STOCK_INSUFICIENTE`: no alcanza el stock para al menos una línea. No se crea el pedido ni se descuenta parcialmente el inventario.
- `500 Internal Server Error`, `ERROR_INTERNO`: error no esperado; no incluir detalles internos en la respuesta.

Ejemplo de error por falta de stock (`409`):

```json
{
  "error": {
    "codigo": "STOCK_INSUFICIENTE",
    "mensaje": "No hay stock suficiente para uno o más productos.",
    "detalles": [
      {
        "producto_id": 34,
        "solicitada": 5,
        "disponible": 2
      }
    ]
  }
}
```

La validación de disponibilidad, la creación del pedido y de sus detalles, y el descuento de inventario deben ser una única operación atómica para evitar sobreventa ante pedidos simultáneos.

### Consultar un pedido

**`GET /api/pedidos/{pedidoId}`**

No recibe body. `pedidoId` identifica el pedido y debe ser un entero positivo.

**`200 OK`**

```json
{
  "data": {
    "id": 501,
    "cooperativa_id": 12,
    "nombre_comprador": "Ana Pérez",
    "contacto_comprador": "ana@example.com",
    "estado": "recibido",
    "created_at": "2026-12-02T18:00:00Z",
    "updated_at": "2026-12-02T18:00:00Z",
    "detalles": [
      {
        "producto_id": 34,
        "cantidad": 2,
        "precio_unitario": "1500.00",
        "subtotal": "3000.00"
      },
      {
        "producto_id": 35,
        "cantidad": 1,
        "precio_unitario": "800.00",
        "subtotal": "800.00"
      }
    ],
    "total": "3800.00"
  }
}
```

Errores:

- `400 Bad Request`, `IDENTIFICADOR_INVALIDO`: `pedidoId` no es un entero positivo.
- `404 Not Found`, `PEDIDO_NO_ENCONTRADO`: no existe un pedido con ese ID.
- `500 Internal Server Error`, `ERROR_INTERNO`: error no esperado.

Ejemplo de pedido inexistente (`404`):

```json
{
  "error": {
    "codigo": "PEDIDO_NO_ENCONTRADO",
    "mensaje": "No existe un pedido con el ID solicitado."
  }
}
```

### Cambiar el estado de un pedido

**`PATCH /api/pedidos/{pedidoId}/estado`**

Permite marcar como preparado un pedido recibido. Solo se admite la transición `recibido` → `preparado`; el cambio de estado no vuelve a descontar stock.

Body:

```json
{
  "estado": "preparado"
}
```

**`200 OK`**

```json
{
  "data": {
    "id": 501,
    "cooperativa_id": 12,
    "nombre_comprador": "Ana Pérez",
    "contacto_comprador": "ana@example.com",
    "estado": "preparado",
    "created_at": "2026-12-02T18:00:00Z",
    "updated_at": "2026-12-02T18:15:00Z",
    "detalles": [
      {
        "producto_id": 34,
        "cantidad": 2,
        "precio_unitario": "1500.00",
        "subtotal": "3000.00"
      },
      {
        "producto_id": 35,
        "cantidad": 1,
        "precio_unitario": "800.00",
        "subtotal": "800.00"
      }
    ],
    "total": "3800.00"
  }
}
```

Errores:

- `400 Bad Request`, `IDENTIFICADOR_INVALIDO`: `pedidoId` no es un entero positivo.
- `400 Bad Request`, `ESTADO_INVALIDO`: body ausente/mal formado o estado distinto de `preparado`.
- `404 Not Found`, `PEDIDO_NO_ENCONTRADO`: no existe un pedido con ese ID.
- `409 Conflict`, `TRANSICION_NO_PERMITIDA`: el pedido no está en estado `recibido`, por lo que no se puede preparar.
- `500 Internal Server Error`, `ERROR_INTERNO`: error no esperado.

Ejemplo de transición no permitida (`409`):

```json
{
  "error": {
    "codigo": "TRANSICION_NO_PERMITIDA",
    "mensaje": "Solo se pueden preparar pedidos en estado recibido."
  }
}
```

### Formato común de errores

Las respuestas de error usan JSON. `detalles` es opcional y contiene información de campo o de negocio que ayude a corregir la solicitud, sin exponer información interna.

```json
{
  "error": {
    "codigo": "VALIDACION_INVALIDA",
    "mensaje": "La solicitud contiene datos inválidos.",
    "detalles": [
      {
        "campo": "detalles[0].cantidad",
        "mensaje": "Debe ser un entero mayor que cero."
      }
    ]
  }
}
```

## Estructura sugerida para Express

El repositorio todavía no contiene la carpeta `api/`. Este árbol es una propuesta para organizar una futura implementación; no representa archivos existentes ni implica crearlos ahora.

```text
api/
└── src/
    ├── app.ts
    ├── server.ts
    ├── routes/
    │   └── pedido.routes.ts
    ├── validators/
    │   └── pedido.validator.ts
    ├── controllers/
    │   └── pedido.controller.ts
    ├── services/
    │   └── pedido.service.ts
    ├── repositories/
    │   └── pedido.repository.ts
    ├── db/
    │   └── pool.ts
    └── middlewares/
        └── error-handler.middleware.ts
```

| Carpeta/archivo | Responsabilidad |
|---|---|
| `routes/pedido.routes.ts` | Declarar `POST /api/pedidos`, `GET /api/pedidos/:pedidoId` y `PATCH /api/pedidos/:pedidoId/estado`; encadenar validaciones y controladores, sin lógica de negocio. |
| `validators/pedido.validator.ts` | Validar parámetros, body y tipos antes de llamar al controlador, siguiendo las restricciones del contrato. |
| `controllers/pedido.controller.ts` | Adaptar `req` a la llamada del servicio y convertir el resultado en respuestas HTTP (`201` al crear, `200` al consultar/actualizar). Delegar errores inesperados mediante `next(error)`. |
| `services/pedido.service.ts` | Aplicar reglas del negocio: pertenencia a la cooperativa, disponibilidad, transición de estado y creación/actualización transaccional del pedido. |
| `repositories/pedido.repository.ts` | Encapsular consultas PostgreSQL para cooperativas, productos, pedidos y detalles; participar en la transacción solicitada por el servicio. |
| `db/pool.ts` | Configurar y exponer el pool/conexión PostgreSQL y las herramientas de transacción para los repositorios. |
| `middlewares/error-handler.middleware.ts` | Traducir errores de validación y negocio al formato JSON documentado y responder errores inesperados sin filtrar detalles internos. |
| `app.ts` | Crear la aplicación Express, configurar middleware común, montar las rutas y registrar el manejador central de errores. |
| `server.ts` | Iniciar el servidor HTTP usando la aplicación configurada en `app.ts`. |

Flujo recomendado: **ruta → validador → controlador → servicio → repositorio/base de datos**. Las respuestas HTTP viven en el controlador; las decisiones de negocio y la coordinación de transacciones, en el servicio; las consultas SQL, en el repositorio. Mantener TypeScript estricto y evitar `any`, según `AGENTS.md`. Esta propuesta no agrega dependencias ni modifica la estructura actual del repositorio.
