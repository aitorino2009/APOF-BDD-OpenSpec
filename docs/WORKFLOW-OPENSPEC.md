# Flujo de trabajo OpenSpec

Este repositorio organiza la práctica en dos cambios independientes con el esquema `spec-driven`.

## Ciclo 1 · Local-first
1. **explore:** delimitar el problema, el modelo de comanda y la frontera entre almacenamiento local y red.
2. **propose:** documentar el alcance, fuera de alcance y criterios de aceptación en `openspec/changes/01-local-first-comandas/proposal.md`.
3. **revisión manual:** aclarar en `design.md` que el JSON solo es una semilla y que localStorage es la fuente normal. Añadir `syncAction` para futuras operaciones HTTP.
4. **spec:** convertir comportamiento esperado en requisitos y escenarios comprobables bajo `specs/comandas/spec.md`.
5. **tasks:** separar UI, inicialización, escrituras, indicadores, simulación y caché offline.
6. **apply controlado:** implementar una tarea cada vez, probar en navegador y marcar la tarea correspondiente solo después de comprobarla.

## Ciclo 2 · HTTP sync
1. **explore:** evolucionar la sincronización simulada sin modificar el principio local-first.
2. **propose:** crear `openspec/changes/02-http-sync/proposal.md`.
3. **revisión manual:** mantener `API_URL` en un único módulo; usar POST para altas y PUT para modificaciones; persistir cada confirmación por separado.
4. **spec:** definir lectura local prioritaria, envío HTTP y recuperación ante errores.
5. **tasks:** dividir API, configuración, sincronización, validación y despliegue.
6. **apply controlado:** verificar los métodos HTTP y comprobar que la pérdida de red no borra los cambios locales.

## Trazabilidad
- PR #1: ejercicio 1, interfaz, localStorage, JSON mock y caché offline.
- PR #2: ejercicio 2, API REST, sincronización HTTP, pruebas y configuración de despliegue.

## Validación del CLI
Los archivos son artefactos de especificación del repositorio. La validación del binario OpenSpec se debe ejecutar en el entorno donde se haya instalado:
```bash
openspec status --all
openspec validate --all
```
No se debe afirmar que el CLI se ha ejecutado hasta observar el resultado real de esos comandos.