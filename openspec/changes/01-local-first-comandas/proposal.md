# Propuesta: comandas local-first con JSON mock

## Problema
La experiencia online-first obliga a esperar a la red para confirmar acciones. En un restaurante con cobertura irregular, una comanda no debería bloquearse por latencia o falta de conexión.

## Cambio propuesto
Crear una aplicación individual en HTML, CSS y JavaScript vanilla. La primera apertura carga data/comandas.json y guarda el resultado en localStorage. Las siguientes aperturas leen desde localStorage. Las altas y los cambios de estado se guardan de forma inmediata y se marcan como pendientes de sincronización.

El botón de sincronización simula la confirmación local mientras API_URL esté vacío. El Service Worker mantiene el shell de la aplicación disponible después de la primera visita.

## Alcance
- Formulario de alta, listado y cambio de estado.
- Carga inicial desde JSON solo si no existe una copia local.
- Persistencia local en cada operación.
- Etiqueta y contador de pendientes.
- Simulación de sincronización.
- Caché del shell para reapertura offline.

## Fuera de alcance
- Multiusuario, autenticación y permisos.
- Resolución distribuida de conflictos.
- Reservas reales de mesas o inventario.
- Sincronización automática en segundo plano.

## Criterios de aceptación
1. El JSON solo se consulta cuando localStorage no contiene datos válidos.
2. Crear o modificar una comanda no depende de la red.
3. Los cambios sobreviven a una recarga.
4. Los cambios locales se muestran como pendientes.
5. La simulación elimina el contador de pendientes sin usar HTTP.