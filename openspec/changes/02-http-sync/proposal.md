# Propuesta: sincronización HTTP de comandas

## Problema
La versión local-first responde inmediatamente y conserva datos offline, pero la simulación no permite compartir comandas entre dispositivos. Se necesita un backend real sin convertir las escrituras locales en operaciones online-first.

## Cambio propuesto
Centralizar la URL del backend en config.js mediante API_URL. La aplicación seguirá leyendo y escribiendo primero en localStorage. Solo hará GET remoto si no existe una copia local válida, y enviará los cambios pendientes al pulsar Sincronizar: POST para altas y PUT para modificaciones.

Se añade una API Node.js con GET, POST y PUT, almacenamiento JSON para desarrollo y persistencia de archivo configurable. La API confirma cada operación por separado; los errores no borran ni marcan como sincronizados los cambios que no fueron aceptados.

## Alcance
- Punto único de configuración API_URL.
- GET /api/comandas, POST /api/comandas y PUT /api/comandas/:id.
- Sincronización secuencial con persistencia local tras cada confirmación.
- Idempotencia básica para reintentos de altas mediante ID de cliente.
- Manejo de errores, CORS y endpoint /health.
- Pruebas automáticas de las rutas HTTP.

## Fuera de alcance
- Autenticación y autorización.
- Conflictos multiusuario y control transaccional de inventario real.
- Persistencia productiva garantizada mediante disco local efímero.
- Despliegue automático con credenciales del proveedor.

## Criterios de aceptación
1. Las operaciones de escritura siguen respondiendo desde localStorage sin esperar a HTTP.
2. Una alta pendiente utiliza POST y una modificación de una comanda existente utiliza PUT.
3. Solo las respuestas satisfactorias marcan la comanda correspondiente como sincronizada.
4. Si falla la red, los cambios siguen disponibles localmente.
5. Cambiar de backend requiere editar únicamente API_URL en config.js.