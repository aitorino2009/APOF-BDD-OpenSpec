# Diseño técnico: comandas local-first

## Arquitectura
- index.html: estructura semántica y controles.
- styles.css: interfaz responsive sin dependencias externas.
- config.js: constante API_URL; vacía durante el ejercicio 1.
- app.js: inicialización, eventos, renderizado y almacenamiento local.
- data/comandas.json: datos de demostración para el primer inicio.
- sw.js: caché de la aplicación y del JSON de ejemplo.

## Modelo de datos
Cada comanda contiene id, mesa, plato, estado y sincronizado. Las comandas nuevas y editadas añaden syncAction con valores create o update para que el ejercicio HTTP pueda seleccionar POST o PUT.

## Inicialización
1. Leer la clave comandas-local-first:v1.
2. Si contiene una lista válida, utilizarla y no hacer fetch.
3. Si no existe copia, cargar ./data/comandas.json.
4. Guardar la lista normalizada en localStorage.
5. Renderizar a partir del estado local.

## Escrituras
El alta y el cambio de estado actualizan el array en memoria y escriben localStorage en el mismo evento. No existe rollback porque el servidor no participa en el ejercicio 1.

## Revisión manual de OpenSpec
Se concreta que el JSON es una semilla de inicialización, no la fuente normal de lectura. Se añade syncAction para distinguir altas de modificaciones futuras y se incorpora un Service Worker para cachear el shell estático.