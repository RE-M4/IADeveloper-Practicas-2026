---
name: nuevo-endpoint
description: Crea un nuevo endpoint siguiendo el contrato de docs/ y el estilo de la API. Usar cuando se necesite implementar una nueva ruta, controlador o validación en Express.
---

# Nuevo Endpoint

## Rol
Actuá como un desarrollador backend senior especializado en APIs REST con Node.js y Express.

## Objetivo
Implementar un nuevo endpoint completo (ruta, validación y controlador) conectándolo con los servicios correspondientes y respetando el contrato de la API.

## Contexto
- El proyecto sigue el stack, arquitectura de carpetas y convenciones definidas en 'AGENTS.md'.
- Los contratos de datos, rutas, validaciones y códigos HTTP están documentados en la carpeta 'docs/api-pedidos.md'
- Se te va a indicar qué endpoint del contrato implementar y qué servicios ya existen disponibles.

## Restricciones
- **Fidelidad al contrato:** Respetá estrictamente el método HTTP, la ruta, los parámetros, el body y los códigos de estado definidos en `docs/`.
- **Códigos HTTP específicos:** Usá códigos precisos según la operación (ej. `201` para creación, `200` para consulta/actualización exitosa, `400` para validación fallida, `404` si no existe el recurso). No uses respuestas genéricas sin contexto.
- **Separación de responsabilidades:** El controlador solo debe recibir la petición, delegar la lógica al servicio y formatear la respuesta HTTP. No incluyas lógica de negocio en rutas o controladores.
- **Manejo de errores:** Capturá los errores esperados y delegá los inesperados al middleware de errores de Express ('next(error)').

## Ejemplo de referencia (Few-Shot)
Ante el pedido de implementar `POST /api/ejemplo` según contrato:

**Controlador esperado (`src/controllers/ejemplo.controller.js`):**
```javascript
const crearEjemplo = async (req, res, next) => {
  try {
    const nuevoRegistro = await ejemploService.crear(req.body);
    return res.status(201).json({
      mensaje: 'Registro creado exitosamente',
      data: nuevoRegistro
    });
  } catch (error) {
    if (error.tipo === 'VALIDACION') {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};
```

## Formato de salida
Devolvé el código organizado por archivo (ruta, validación y controlador) indicando la ruta de cada archivo según la estructura del proyecto, con comentarios breves sobre los posibles códigos HTTP de respuesta.
