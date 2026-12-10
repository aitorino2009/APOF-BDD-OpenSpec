# Guía de pruebas

## Requisitos
- Visual Studio Code.
- Extensión Live Server.
- Navegador basado en Chromium.

## Ejercicio 1: datos locales
1. Inicia Live Server desde index.html.
2. Abre DevTools (F12) y entra en Application > Local Storage.
3. Confirma la clave `comandas-local-first:v1` con las dos comandas de ejemplo.
4. Crea una comanda. Debe aparecer de inmediato con la etiqueta Pendiente de sincronizar.
5. Cambia el estado de una comanda. Debe persistir y seguir pendiente.
6. Recarga la página y comprueba que las comandas se conservan.

## Prueba offline
1. Visita la aplicación una vez con conexión para instalar el Service Worker y almacenar el shell.
2. En DevTools > Network, selecciona Offline.
3. Recarga la página. El HTML, CSS y JavaScript deben servirse desde la caché.
4. Crea y modifica comandas; revisa Local Storage.
5. Recarga otra vez. Los cambios deben seguir ahí.
6. Pulsa Simular sincronización con API_URL vacío. El contador debe pasar a cero.

## Ejercicio 2: API remota
1. Configura API_URL en config.js.
2. Ejecuta `npm start` o `npm run api` desde la carpeta del proyecto.
3. Comprueba `GET http://localhost:3000/api/comandas`.
4. Crea una comanda y sincroniza: debe usar POST.
5. Cambia una comanda existente y sincroniza: debe usar PUT.
6. Detén el servidor y sincroniza otra comanda. Debe seguir pendiente y permanecer en localStorage.

## Consola
La pestaña Console no debe mostrar errores durante el flujo normal. Los errores HTTP y de red se registran y se muestran como aviso, pero nunca borran la copia local.