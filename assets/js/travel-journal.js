(async function () {
  const journal = document.getElementById("travel-journal");
  const find = selector => journal.querySelector(selector);
  const root = new URL(journal.dataset.root, location.href);
  const status = find(".journal-status");
  let stops;
  try {
    const response = await fetch(new URL("assets/data/travel-journal.json", root));
    if (!response.ok) throw new Error("Could not load stops");
    stops = await response.json();
  } catch {
    status.textContent = "The journal could not load. Please refresh to try again.";
    return;
  }
  const map = window.L && L.map("journal-map", {scrollWheelZoom:false, zoomControl:false});
  if (map) {
    L.control.zoom({position:"bottomleft"}).addTo(map);
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    tiles.on("tileerror", () => { status.textContent = "Some map tiles could not load. You can still explore every stop below."; });
  } else {
    status.textContent = "The map could not load. Choose a stop below to explore the postcards.";
    find(".atlas").hidden = true;
    find(".journal-spread").style.gridTemplateColumns = "1fr";
  }
  const markers = new Map();
  const strip = find(".stop-strip");
  const tripButtons = [...journal.querySelectorAll(".trips button")];
  const image = find(".photo-mount img");
  const placeholder = find(".photo-mount span");
  image.onerror = () => { image.hidden = true; placeholder.hidden = false; };
  let visible = [];
  let current = 0;

  function select(index, moveMap) {
    current = index;
    const stop = visible[index];
    find("h2").textContent = stop.name;
    find("time").textContent = stop.dates;
    find(".place").textContent = stop.place === stop.name ? stop.trip : stop.place;
    find(".caption").textContent = stop.caption;
    image.hidden = !stop.photo;
    placeholder.hidden = !!stop.photo;
    if (stop.photo) {
      image.alt = stop.alt || stop.place;
      image.src = new URL(stop.photo, root).href;
    } else {
      image.removeAttribute("src");
    }
    [...strip.children].forEach((button, i) => button.setAttribute("aria-pressed", i === index));
    find("#prev").disabled = index === 0;
    find("#next").disabled = index === visible.length - 1;
    for (const [item, marker] of markers) {
      const active = item === stop;
      marker.setStyle({fillColor:active ? "#b64134" : "#126c72", weight:active ? 4 : 2});
      marker.setRadius(active ? 11 : 7);
      if (active) marker.bringToFront();
    }
    if (moveMap && map) map.setView(stop.position, Math.max(map.getZoom(), 9));
  }

  function showTrip(trip, initialName) {
    visible = trip === "All trips" ? stops : stops.filter(stop => stop.trip === trip);
    tripButtons.forEach(button => button.setAttribute("aria-pressed", button.textContent === trip));
    for (const marker of markers.values()) marker.remove();
    markers.clear();
    strip.replaceChildren();
    visible.forEach((stop, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = stop.name;
      button.onclick = () => select(index, true);
      strip.append(button);
      if (map) {
        const marker = L.circleMarker(stop.position, {color:"#fff8e8", fillOpacity:1}).addTo(map);
        marker.bindTooltip(stop.name);
        marker.on("click", () => select(index, true));
        markers.set(stop, marker);
      }
    });
    if (map) map.fitBounds(visible.map(stop => stop.position), {padding:[28,28], maxZoom:12});
    select(Math.max(0, visible.findIndex(stop => stop.name === initialName)), false);
  }
  tripButtons.forEach(button => { button.onclick = () => showTrip(button.textContent); });
  find("#prev").onclick = () => select(current - 1, true);
  find("#next").onclick = () => select(current + 1, true);
  showTrip("Philippines", "Siquijor");
})();
