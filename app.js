(() => {
  "use strict";

  const STORAGE_KEY = "comandas-local-first:v1";
  const form = document.querySelector("#orderForm");
  const tableInput = document.querySelector("#tableInput");
  const dishInput = document.querySelector("#dishInput");
  const list = document.querySelector("#ordersList");
  const emptyState = document.querySelector("#emptyState");
  const feedback = document.querySelector("#feedback");
  const syncButton = document.querySelector("#syncButton");
  const API_URL = window.APP_CONFIG?.API_URL?.trim().replace(/\/+$/, "") || "";

  let orders = [];

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      console.error("No se pudo leer localStorage:", error);
      return null;
    }
  }

  function saveLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
      return true;
    } catch (error) {
      console.error("No se pudo guardar localStorage:", error);
      showFeedback("No se pudo guardar en el almacenamiento local.", true);
      return false;
    }
  }

  function showFeedback(message, isError = false) {
    feedback.textContent = message;
    feedback.classList.toggle("error", isError);
  }

  function setConnection() {
    const online = navigator.onLine;
    document.querySelector("#connectionDot").className = online ? "dot online" : "dot offline";
    document.querySelector("#connectionText").textContent = online ? "Con conexión" : "Modo sin conexión";
  }

  async function loadInitialOrders() {
    if (API_URL) {
      try {
        const response = await fetch(API_URL, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("La API respondió " + response.status);
        const remote = await response.json();
        if (!Array.isArray(remote)) throw new Error("La API no devolvió una lista de comandas");
        return remote;
      } catch (error) {
        console.warn("API inicial no disponible; se utilizará el JSON local:", error);
      }
    }

    const response = await fetch("./data/comandas.json", { cache: "no-store" });
    if (!response.ok) throw new Error("No se pudo cargar data/comandas.json");
    return response.json();
  }

  async function initialise() {
    // Si existe una copia local válida, no se hace ningún GET remoto.
    const cached = readLocal();
    if (cached) {
      orders = cached;
    } else {
      const initial = await loadInitialOrders();
      orders = initial.map((order) => ({
        ...order,
        id: String(order.id),
        sincronizado: true
      }));
      saveLocal();
    }
    render();
  }

  function pendingCount() {
    return orders.filter((order) => !order.sincronizado).length;
  }

  function render() {
    const pending = pendingCount();
    const served = orders.filter((order) => order.estado === "Servida").length;
    document.querySelector("#totalCount").textContent = orders.length;
    document.querySelector("#pendingCount").textContent = pending;
    document.querySelector("#servedCount").textContent = served;
    document.querySelector("#listCount").textContent = orders.length;
    document.querySelector("#syncSummary").textContent = pending
      ? pending + " cambio(s) pendiente(s) de sincronizar"
      : "Todo sincronizado";
    document.querySelector("#syncHint").textContent = API_URL
      ? "La sincronización enviará los cambios a la API."
      : "Los cambios se conservan en este dispositivo.";
    syncButton.textContent = API_URL ? "Sincronizar con servidor" : "Simular sincronización";
    emptyState.hidden = orders.length > 0;
    list.innerHTML = orders.map((order) => {
      const pendingLabel = order.sincronizado
        ? '<span class="sync-badge synced">Sincronizada</span>'
        : '<span class="sync-badge pending">Pendiente de sincronizar</span>';
      return `
        <article class="order-card">
          <div>
            <div class="order-title">${escapeHtml(order.plato)}</div>
            <div class="order-meta">${escapeHtml(order.mesa)} · #${escapeHtml(order.id)}</div>
          </div>
          <div class="order-side">
            <select aria-label="Estado de ${escapeHtml(order.plato)}" data-state-id="${escapeHtml(order.id)}">
              <option value="Pendiente" ${order.estado === "Pendiente" ? "selected" : ""}>Pendiente</option>
              <option value="En preparación" ${order.estado === "En preparación" ? "selected" : ""}>En preparación</option>
              <option value="Servida" ${order.estado === "Servida" ? "selected" : ""}>Servida</option>
            </select>
            ${pendingLabel}
          </div>
        </article>`;
    }).join("");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const mesa = tableInput.value.trim();
    const plato = dishInput.value.trim();
    if (!mesa || !plato) return;
    const id = globalThis.crypto?.randomUUID?.() || "local-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    orders.unshift({
      id,
      mesa,
      plato,
      estado: "Pendiente",
      sincronizado: false,
      syncAction: "create"
    });
    if (saveLocal()) {
      form.reset();
      render();
      showFeedback("Comanda guardada localmente. No ha sido necesario contactar con el servidor.");
    }
  });

  list.addEventListener("change", (event) => {
    const id = event.target.dataset.stateId;
    if (!id) return;
    const order = orders.find((item) => item.id === id);
    if (!order) return;
    order.estado = event.target.value;
    order.sincronizado = false;
    if (order.syncAction !== "create") order.syncAction = "update";
    saveLocal();
    render();
    showFeedback("Estado actualizado y guardado en este dispositivo.");
  });

  async function syncWithServer() {
    const pending = orders.filter((order) => !order.sincronizado);
    if (!pending.length) {
      showFeedback("No hay cambios pendientes.");
      return;
    }
    syncButton.disabled = true;
    let confirmed = 0;
    try {
      for (const snapshot of pending) {
        const method = snapshot.syncAction === "create" ? "POST" : "PUT";
        const url = method === "POST" ? API_URL : API_URL + "/" + encodeURIComponent(snapshot.id);
        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(snapshot)
        });
        if (!response.ok) throw new Error("La API respondió " + response.status);
        const current = orders.find((item) => item.id === snapshot.id);
        if (current) {
          current.sincronizado = true;
          delete current.syncAction;
          saveLocal();
          confirmed += 1;
        }
      }
      showFeedback("Sincronización completada: " + confirmed + " comanda(s) confirmada(s).");
    } catch (error) {
      console.error(error);
      showFeedback("Sincronización parcial (" + confirmed + " confirmada[s]). El resto sigue guardado localmente y pendiente.", true);
    } finally {
      syncButton.disabled = false;
      render();
    }
  }

  function simulateSync() {
    orders = orders.map((order) => ({ ...order, sincronizado: true }));
    orders.forEach((order) => delete order.syncAction);
    saveLocal();
    render();
    showFeedback("Simulación completada: todas las comandas aparecen sincronizadas. No se ha realizado ninguna petición HTTP.");
  }

  syncButton.addEventListener("click", () => {
    if (API_URL) syncWithServer();
    else simulateSync();
  });

  window.addEventListener("online", setConnection);
  window.addEventListener("offline", setConnection);
  setConnection();

  initialise().catch((error) => {
    console.error(error);
    showFeedback("No se pudieron inicializar las comandas. Abre la app mediante Live Server y vuelve a intentarlo.", true);
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.warn("No se pudo registrar el Service Worker:", error);
      });
    });
  }
})();