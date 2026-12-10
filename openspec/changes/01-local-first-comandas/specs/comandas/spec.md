# Especificación: comandas locales

## Requisito: Inicialización local
La aplicación DEBE cargar data/comandas.json únicamente cuando no exista una copia válida en localStorage.

### Escenario: Primer inicio
- DADO que localStorage no contiene comandas
- CUANDO se inicia la aplicación con acceso al JSON local
- ENTONCES se cargan las comandas de ejemplo y se persisten localmente.

### Escenario: Inicio posterior
- DADO que localStorage contiene una lista válida
- CUANDO se inicia la aplicación
- ENTONCES se utiliza esa lista sin volver a consultar el JSON.

## Requisito: Escritura local inmediata
La aplicación DEBE guardar altas y cambios de estado en localStorage antes de cualquier sincronización.

### Escenario: Alta sin conexión
- DADO que la aplicación ya se cargó al menos una vez
- CUANDO el usuario crea una comanda sin conexión
- ENTONCES la comanda aparece inmediatamente y queda pendiente de sincronización.

### Escenario: Cambio de estado
- DADO que existe una comanda local
- CUANDO el usuario cambia su estado
- ENTONCES se persiste el nuevo estado y se marca como pendiente.

## Requisito: Indicador de pendientes
La aplicación DEBE mostrar el número de cambios pendientes y su estado por comanda.

### Escenario: Simulación
- DADO que hay comandas pendientes
- CUANDO se pulsa Simular sincronización con API_URL vacío
- ENTONCES las comandas quedan marcadas como sincronizadas sin peticiones HTTP.