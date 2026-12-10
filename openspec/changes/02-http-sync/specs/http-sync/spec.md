# Especificación: sincronización HTTP

## Requisito: Lectura local prioritaria
La aplicación DEBE utilizar localStorage como fuente normal de lectura y solo consultar el backend si aún no existe una copia local válida.

### Escenario: Inicio con datos locales
- DADO que localStorage contiene comandas válidas
- CUANDO se inicia la aplicación
- ENTONCES se muestran los datos locales sin esperar a GET.

### Escenario: Primer inicio con API no disponible
- DADO que no existe copia local y el backend no responde
- CUANDO se inicia la aplicación
- ENTONCES se cargan los datos de data/comandas.json como fallback.

## Requisito: Envío HTTP de cambios pendientes
La aplicación DEBE utilizar POST para altas nuevas y PUT para modificaciones.

### Escenario: Alta pendiente
- DADO que una comanda nueva tiene syncAction=create
- CUANDO se pulsa Sincronizar
- ENTONCES se envía POST /api/comandas.

### Escenario: Modificación pendiente
- DADO que una comanda existente tiene syncAction=update
- CUANDO se pulsa Sincronizar
- ENTONCES se envía PUT /api/comandas/{id}.

## Requisito: Confirmación individual y recuperación
La aplicación DEBE marcar como sincronizado únicamente un elemento confirmado por la API.

### Escenario: Fallo de red
- DADO que una comanda está pendiente
- CUANDO la API no está disponible
- ENTONCES la comanda permanece en localStorage como pendiente y se informa al usuario.

### Escenario: Lote parcialmente aceptado
- DADO que una API acepta una primera comanda y rechaza la siguiente
- CUANDO se procesa el lote
- ENTONCES se conserva la confirmación de la primera y las no confirmadas siguen pendientes.