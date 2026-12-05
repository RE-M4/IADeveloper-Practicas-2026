# Bitácora M4 · Calidad antes del deploy

## Tests
- Regla elegida: Stock de un producto
- Casos borde de la IA (✅ validados / ❌ descartados):
- **Cero disponible:** el producto existe y está activo, pero no puede añadirse a un pedido.✅
- **Stock exacto:** una solicitud igual a la cantidad disponible debe aceptarse y dejar `cantidad_disponible` en cero.✅
- **Stock insuficiente:** si solicita más unidades de las disponibles, responder `409 STOCK_INSUFICIENTE` sin crear el pedido ni modificar el inventario.✅
- **Valor negativo:** rechazar porque `cantidad_disponible >= 0` debe cumplirse mediante `CHECK`.✅
- **Atributo ausente o nulo:** rechazar, ya que `cantidad_disponible` es obligatorio e inicia en cero.❌
- **Tipo inválido o decimal:** rechazar, porque la columna debe ser `integer`.✅
- **Producto inactivo:** rechazar el pedido con `409 PEDIDO_NO_CONFIRMABLE`, aunque exista stock.✅
- **Producto de otra cooperativa:** rechazar el pedido por incompatibilidad de cooperativa.❌
- **Varias líneas:** si falta stock en una sola línea, rechazar todo el pedido y no descontar ninguna línea.❌
- **Pedidos simultáneos:** la validación y el descuento deben ser atómicos para evitar sobreventa.❌
- **Stock agotado:** aceptar pedidos posteriores solo si existe reposición; como el flujo de cancelación no está definido, el stock no debe restaurarse automáticamente.❌
- **Cambio a preparado:** no modificar nuevamente `cantidad_disponible`; el descuento ocurre al crear el pedido.✅
- Qué mostró la cobertura: Cobertura total: **82,69 %** de sentencias y líneas, **87,8 %** de ramas y **90,9 %** de funciones.

## Code review (PR: https://github.com/RE-M4/IADeveloper-Practicas-2026/pull/5)
|Comentario de la IA|Veredicto|Motivo|
|---|---|---|
|**`api/src/validators/pedido.validator.ts:32-35` — Bloqueante.** Solo acepta `number` con `Number.isSafeInteger`. Los IDs PostgreSQL son `bigint` y pueden superar `9007199254740991`, por lo que productos o cooperativas válidos pueden ser rechazados o perder precisión al serializarse desde JSON. **Verificación:** enviar IDs como cadenas decimales mayores que `9007199254740991` y comprobar que el pedido se crea; incluir además IDs inválidos, como `-1`, `1.5` y texto no numérico. |Discutible|Se debe revisar el modelo de datos para determinar el tipo de dato para el ID 0|
- Mi observación: -

## Seguridad
- npm audit: found 0 vulnerabilities
- Vulnerabilidad corregida: - (categoría OWASP: -)
- Test que lo demuestra: -
