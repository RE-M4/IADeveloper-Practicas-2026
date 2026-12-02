# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
GitHub Copilot

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt:

Actuá como un arquitecto de software senior.


Creá un modelo de datos para las entidades "Cooperativa", "Producto" y "Pedido" en donde se detallen las tablas con sus atributos y las relaciones entre estas entidades.


La descripción de las entidades y el contexto se encuentra en el archivo "brief.md" en la raíz del proyecto.


No crees código, creá un plan de proyecto respetando las necesidades del cliente y creá un diagrama de las tablas ya mencionadas.


Una vez que autorice el plan que crees, vas a crear un archivo en "docs/api-pedidos.md" en donde vas a guardar toda la documentación creada.
- Qué revisé: Que cumpla con los requisitos especificados por el cliente (Entidades, atributos y relaciones entre estos).
- Qué corregí y por qué: Agregué atributos mínimos para entidades que no estaban especificados para que el modelo de datos sea coherente.

### Paso 2 · 
- Prompt:

Basado en el plan creado, creá un endpoint en donde describas el método, ruta, body, respuestas y errores para crear un pedido, consultarlo y cambiar su estado.

- Qué revisé: Que los endpoints creados utilicen los mismos nombres sugeridos en el modelo de datos y que devuelvan códigos HTTP específicos.
- Qué corregí y por qué: Algo que se pasó por alto fue el especificar que el agente utilice la skill creada en "nuevo-endpoint" (esto no está corregido).

### Paso 3 · 
- Prompt:

Sugerí la estructura del proyecto Express, describiendo carpetas de rutas, controladores, servicios y validaciones.

- Qué revisé: Que respete la estructura de carpetas especificada en AGENTS.md y que cumpla con la estructura de la arquitectura en capas.
- Qué corregí y por qué: No hubo correcciones.

## Una decisión que tomó el equipo (y no la IA)
Agregar atributos y tablas no espeficadas para mejorar la escalabilidad a futuro.

## Qué skill usaría más y por qué
La skill de debug-error me parece muy útil para entender los errores y poder corregirlos más rápido.
