document.addEventListener("DOMContentLoaded", () => {
  const target = document.getElementById("leaflet-map");
  const button = document.getElementById("clinic-map-load");
  const errorMessage = document.querySelector("#clinic-map-status span");
  if (!target || !button || !errorMessage) return;

  const base = "https://unpkg.com/leaflet@1.9.4/dist/";
  const load = (element, integrity) => new Promise((resolve, reject) => {
    element.crossOrigin = "anonymous";
    element.integrity = integrity;
    element.onload = resolve;
    element.onerror = () => {
      element.remove();
      reject(new Error("Map resources could not be loaded"));
    };
    document.head.append(element);
  });
  let resources;
  const loadLeaflet = () => {
    if (resources) return resources;
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = base + "leaflet.css";
    const script = document.createElement("script");
    script.src = base + "leaflet.js";
    resources = Promise.all([
      load(stylesheet, "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="),
      load(script, "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="),
    ]).catch(error => {
      stylesheet.remove();
      script.remove();
      resources = undefined;
      throw error;
    });
    return resources;
  };

  let map;
  let timeout;
  const hide = () => {
    clearTimeout(timeout);
    map?.remove();
    map = undefined;
    target.hidden = true;
    button.setAttribute("aria-expanded", "false");
  };
  button.hidden = false;
  button.addEventListener("click", async () => {
    if (map) {
      hide();
      return;
    }
    button.disabled = true;
    errorMessage.hidden = true;
    try {
      await loadLeaflet();
      const point = [28.4910152, 77.5132324];
      target.hidden = false;
      map = window.L.map(target, { scrollWheelZoom: false }).setView(point, 14);
      button.setAttribute("aria-expanded", "true");
      const tiles = window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 16,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      });
      timeout = setTimeout(() => {
        hide();
        errorMessage.hidden = false;
      }, 4500);
      tiles.once("tileload", () => clearTimeout(timeout));
      tiles.addTo(map);
      const address = document.querySelector("#map-details-title")?.closest("section")?.querySelector("address");
      const popup = document.createElement("span");
      popup.textContent = address?.textContent.trim() || "Mind Grace Neuropsychiatric Clinic, Gamma II";
      window.L.marker(point).addTo(map).bindPopup(popup);
    } catch {
      hide();
      errorMessage.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
});
