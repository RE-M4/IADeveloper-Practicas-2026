# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Proposed version for these changes: **1.0.1**.

## [Unreleased]

### Added

- Documentación del proyecto, incluyendo instalación, ejecución, pruebas y estructura.
- Endpoint `GET /api/cooperativas/{cooperativaId}/ventas` para consultar ventas agrupadas por producto y por mes.
- Especificación OpenAPI para los endpoints implementados de productos y pedidos.
- Workflow de CI para instalar dependencias, ejecutar lint disponible, typecheck y pruebas en PRs hacia `main`.
- Script `check` en la API para ejecutar lint y pruebas.
