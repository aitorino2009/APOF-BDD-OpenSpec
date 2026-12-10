# APOF BDD OpenSpec · Comandas Local-First

Aplicación educativa de comandas de restaurante para entender la diferencia entre Online-first, UI optimista y Local-first / Offline-first.

## Ejercicio 1 · Local-first
- HTML, CSS y JavaScript vanilla.
- Datos iniciales en data/comandas.json.
- La primera apertura inicializa localStorage; las siguientes lecturas son locales.
- Altas y cambios de estado inmediatos, con marca Pendiente de sincronizar.
- Simulación de sincronización mientras config.js mantiene API_URL vacío.
- Service Worker para poder reabrir el shell de la aplicación offline tras la primera visita.

## Ejecutar
Abre el repositorio en Visual Studio Code y utiliza Live Server sobre index.html. No abras el HTML con file:// porque el navegador no permite fetch del JSON local con el mismo comportamiento.

## Verificación offline
1. Carga la aplicación una vez con conexión.
2. Abre F12 > Application > Local Storage y comprueba la clave comandas-local-first:v1.
3. En F12 > Network selecciona Offline.
4. Crea y modifica comandas, recarga la página y comprueba que los cambios siguen visibles.
5. En el ejercicio 1 pulsa Simular sincronización.

## Estructura
- openspec/changes/01-local-first-comandas/: propuesta, diseño, requisitos y tareas del ejercicio 1.
- El ejercicio 2 añade API REST y sincronización HTTP en una rama separada.

## Nota
Los artefactos OpenSpec se mantienen como documentación del proceso spec-driven. La ejecución del CLI `openspec` debe validarse localmente con `openspec validate --all`.