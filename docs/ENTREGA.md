# Entrega · Preguntas de evaluación

## 1. Arquitectura Local-First
Al crear una comanda en modo Offline, la aplicación la añade al estado local y la guarda en localStorage en el mismo evento. No espera ninguna petición al servidor. Al recargar, la inicialización detecta que ya existe una lista local válida y la utiliza en lugar de volver a descargar data/comandas.json. El Service Worker permite servir la interfaz desde la caché después de la primera visita. Por eso las comandas siguen apareciendo sin conexión.

## 2. Control con OpenSpec
La revisión manual principal está en design.md y tasks.md del cambio 01-local-first-comandas. Se aclaró que data/comandas.json es una semilla de inicialización y no la fuente normal de lectura. También se añadió syncAction (create/update) para que el ejercicio HTTP pueda distinguir altas y modificaciones, y se agregó un Service Worker para cachear el shell de la aplicación. La tarea de prueba visual con Chrome se mantiene identificada como verificación manual.

## 3. Límites del modelo Local-First
Con cuatro camareros trabajando offline pueden aparecer conflictos: dos dispositivos pueden asignar una misma mesa libre, o registrar simultáneamente la última ración disponible. Cada dispositivo tiene una copia local válida, pero ninguna conoce las operaciones aún no sincronizadas de los demás.

La solución no es confiar la decisión crítica al navegador. El servidor debe validar de forma atómica la disponibilidad de la mesa y del inventario al recibir las operaciones, mediante transacciones y restricciones de unicidad o actualización condicional de stock. La API debe devolver un conflicto (por ejemplo, HTTP 409) si la operación ya no es válida. El cliente conserva el cambio local, informa del conflicto y solicita una resolución explícita; no debe sobrescribir silenciosamente el estado central.