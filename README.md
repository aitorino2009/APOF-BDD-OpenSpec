# APOF BDD OpenSpec · Comandas Local-First

Aplicación educativa de comandas de restaurante que demuestra la diferencia entre Online-first, UI optimista y Local-first / Offline-first.

## Ejercicio 1 · Local-first
- HTML, CSS y JavaScript vanilla.
- Datos iniciales en data/comandas.json.
- La primera apertura inicializa localStorage; las siguientes lecturas son locales.
- Altas y cambios de estado inmediatos, con marca Pendiente de sincronizar.
- Simulación de sincronización cuando API_URL está vacío.
- Service Worker para reabrir el shell de la aplicación offline tras la primera visita.

## Ejercicio 2 · Sincronización HTTP
- API_URL está centralizada en config.js.
- La aplicación conserva localStorage como fuente normal de lectura y escritura.
- GET remoto solo cuando no existe una copia local; si el backend falla, se utiliza el JSON mock.
- Las altas se envían con POST y las modificaciones con PUT.
- Cada confirmación se persiste inmediatamente; un error deja el resto como pendiente.
- Backend Node.js nativo en server.js, sin framework.

## Requisitos
- Visual Studio Code + Live Server para la interfaz.
- Node.js 20 o superior para la API y las pruebas.

## Ejecutar localmente
Terminal 1 (API):
```bash
npm start
```
API: http://localhost:3000
- Salud: http://localhost:3000/health
- Comandas: http://localhost:3000/api/comandas

Terminal 2: abre index.html con Live Server. config.js apunta por defecto a la API local.

Para probar solo el ejercicio 1, deja API_URL como cadena vacía en config.js y recarga la página.

## Pruebas
```bash
npm test
npm run check
```

## Prueba offline
1. Carga la aplicación una vez con conexión para instalar el Service Worker.
2. En F12 > Application > Local Storage comprueba comandas-local-first:v1.
3. En F12 > Network selecciona Offline.
4. Crea y modifica comandas, recarga la página y comprueba que persisten.
5. Vuelve a poner Online y pulsa Sincronizar con servidor.

## Despliegue de demostración
Despliega server.js como servicio Node.js en Railway, Render u otro proveedor compatible. Define PORT si el proveedor lo requiere y cambia únicamente API_URL en config.js por la URL pública terminada en /api/comandas. Configura los orígenes permitidos en CORS antes de exponer la API públicamente.

**Persistencia:** este ejercicio utiliza un fichero JSON local en el backend para que el contrato HTTP sea fácil de inspeccionar. En servicios con disco efímero, los datos pueden perderse al reiniciar o desplegar. Para un restaurante real utiliza una base de datos gestionada, autenticación, transacciones y validación centralizada de mesas e inventario.

## Estructura OpenSpec
Cada cambio contiene proposal.md, design.md, specs/ y tasks.md:
- openspec/changes/01-local-first-comandas/: JSON mock y almacenamiento local.
- openspec/changes/02-http-sync/: API REST y sincronización pendiente.

Los artefactos documentan el flujo spec-driven y la revisión manual. Valida el esquema y el CLI en tu equipo con `openspec validate --all`. La prueba visual con Chrome DevTools debe ejecutarse en navegador real.