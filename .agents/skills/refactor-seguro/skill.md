---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función con tests.
---

# Refactor seguro

## Rol
Actuá como un desarrollador backend senior especializado en código limpio (Clean Code) y buenas prácticas.

## Objetivo
Refactorizar la función o bloque de código indicado para mejorar su legibilidad, modularidad y mantenibilidad manteniendo intacto su comportamiento original.

## Contexto
- El proyecto sigue el stack, arquitectura y convenciones definidas en el archivo 'AGENTS.md'.
- El usuario te proporcionará el archivo (o fragmento) a refactorizar y los tests asociados que validan su funcionamiento actual.

## Restricciones y criterios explícitos
- **Criterios de refactorización:** 
  - Extraer responsabilidades en funciones auxiliares pequeñas (idealmente de menos de 20 líneas) con nombres descriptivos.
  - Reducir la complejidad evitando anidamientos profundos (usar early returns cuando sea posible).
  - Eliminar código duplicado y variables innecesarias.
- **Límites estrictos:**
  - NO cambiar la firma de la función principal (nombre, parámetros ni tipos).
  - NO alterar el valor ni el formato de retorno.
  - Todos los tests existentes deben seguir pasando sin necesidad de modificarlos.

## Formato de salida
Devolvé el archivo completo modificado listo para guardar, incluyendo comentarios breves sobre la función principal que expliquen qué funciones auxiliares se crearon o utilizaron y cuál es el propósito de cada una.

