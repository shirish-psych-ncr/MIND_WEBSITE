document.addEventListener("DOMContentLoaded", () => {
  const target = document.getElementById("leaflet-map");
  if (!target || !window.L) return;
  const point = [28.4910152, 77.5132324];
  target.hidden = false;
  const map = L.map(target, { scrollWheelZoom: false }).setView(point, 14);
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 16,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  });
  // If the map provider is blocked or offline, leave the directions link visible.
  const timeout = setTimeout(() => {
    map.remove();
    target.hidden = true;
  }, 4500);
  tiles.once("tileload", () => clearTimeout(timeout));
  tiles.addTo(map);
  L.marker(point).addTo(map).bindPopup(
    document.querySelector("#map-details-title")?.closest("section")?.querySelector("address")?.textContent.trim()
    || "Mind Grace Neuropsychiatric Clinic, Gamma II",
  );
});
