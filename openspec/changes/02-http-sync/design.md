# Diseño técnico: sincronización HTTP

## Configuración
config.js expone window.APP_CONFIG.API_URL. La URL se consume únicamente desde app.js. El valor inicial apunta a localhost:3000 para el backend local. Para otro proveedor se modifica únicamente esa constante.

## Contrato REST

| Método | Ruta | Uso |
|---|---|---|
| GET | /api/comandas | Semilla remota si el dispositivo aún no tiene copia local |
| POST | /api/comandas | Alta nueva con ID generado en el cliente |
| PUT | /api/comandas/:id | Modificación de una comanda ya existente |
| GET | /health | Diagnóstico del backend |

## Modelo de sincronización
syncAction=create identifica un alta pendiente. syncAction=update identifica una modificación de una comanda previamente existente. Las comandas nuevas conservan create aunque cambie su estado antes del envío.

## Algoritmo
1. Leer y mostrar siempre localStorage.
2. Si no existe copia local, intentar GET API_URL y usar el JSON local como fallback si la API no está disponible.
3. Obtener una instantánea de elementos con sincronizado=false.
4. Enviar los elementos secuencialmente con POST o PUT según syncAction.
5. Tras cada HTTP 2xx, marcar solo ese elemento como sincronizado, eliminar syncAction y persistir localStorage.
6. Si una petición falla, detener el lote y conservar el elemento y los siguientes como pendientes.

## Backend
server.js utiliza node:http y el almacenamiento JSON en data/server-comandas.json. El POST hace upsert por ID para que un reintento tras un timeout no duplique la comanda. El PUT devuelve 404 si no existe el identificador. Se permite CORS para la práctica; una aplicación real debe limitar orígenes y añadir autenticación.

## Riesgos y límites
- El fichero JSON es adecuado para una demostración individual, no para escrituras concurrentes de producción.
- Los servicios gratuitos pueden dormir o utilizar almacenamiento efímero.
- La disponibilidad de mesa o stock debe validarse con transacciones en un servidor central, no con copias locales desconectadas.

## Revisión manual
Se añade fallback al JSON local cuando GET remoto falla durante el primer inicio. Esto evita que una API dormida o inaccesible impida abrir la aplicación; una copia ya inicializada nunca espera al servidor para renderizar.