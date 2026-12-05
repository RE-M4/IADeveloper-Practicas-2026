# Feria Andina

## Qué es

Feria Andina es una aplicación formada por una interfaz web y una API:

- Frontend desarrollado con React, TypeScript y Redux Toolkit.
- Backend desarrollado con Node.js, Express y PostgreSQL.

## Requisitos

- Node.js 20 o superior.
- npm.
- PostgreSQL.
- Variables de entorno:
  - `⚠️ COMPLETAR`: no hay un archivo `.env.example` en el proyecto.

## Instalación

Desde la raíz del proyecto, instalá las dependencias de cada aplicación:

```bash
cd api
npm install
cd ../web
npm install
```

## Cómo correrlo

API:

```bash
cd api
npm run dev
```

Web:

```bash
cd web
npm run dev
```

Para producción o compilación, los scripts disponibles son:

```bash
cd api
npm run build
npm start
```

```bash
cd web
npm run build
```

`⚠️ COMPLETAR`: URL o puerto de ejecución no disponible.

## Tests

API:

```bash
cd api
npm test
```

Web:

```bash
cd web
npm test
```

## Estructura

```text
.
├── api/
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   └── validators/
│   └── test/
├── web/
│   └── src/
│       ├── app/
│       ├── features/
│       └── test/
├── docs/
├── .agents/
├── .github/
└── AGENTS.md
```
