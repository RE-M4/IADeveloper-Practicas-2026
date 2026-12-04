# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
GitHub Copilot

## Decisiones sobre el código de la IA
### 1. [Utilizar page y pageSize para la paginación de los resultados en el servicio]
- Decisión: 🟡 ajustar
- Por qué: No se realiza controles para que la variable "page" sea obligatoriamente positivo.
- Qué cambié: Agregar un control para que "page" sea positivo.

### 2. [Renombrar "limit" a "pageSize" en el repositorio]
- Decisión: 🟡 ajustar
- Por qué: Respetar la semántica en funciones del repositorio.
- Qué cambié: Cambiar la nomeclatura.

## Prueba de los tests
Rompí los tests de id inválido y de devolución de productos con id válido.

## Lo que sumaría al AGENTS.md
Hacer que el agente respete nomeclaturas de variables en código según cada capa.
