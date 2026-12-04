(async function () {
  const journal = document.getElementById("travel-journal");
  const find = selector => journal.querySelector(selector);
  const root = new URL(journal.dataset.root, location.href);
  const status = find(".journal-status");
  let stops;
  try {
    const response = await fetch(new URL("assets/data/2026-bbzl-wrapped.json", root));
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
  const eventPhotos = new Map();
  for (const entry of find("#event-photo-files").content.querySelectorAll("[data-file]")) {
    const path = entry.dataset.file.replace(/^\//, "");
    const match = path.split("/").pop().match(/^(.+)\.(?:jpe?g|png|webp)$/i);
    if (match) eventPhotos.set(match[1].toLowerCase(), path);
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
    find(".postcard h2").textContent = stop.name;
    find(".postcard time").textContent = stop.dates;
    find(".place").textContent = [stop.place === stop.name ? stop.event : stop.place, ...stop.activities].filter(Boolean).join(" · ");
    find(".caption").textContent = stop.caption;
    const photo = stop.photo || eventPhotos.get(stop.photoKey);
    image.hidden = !photo;
    placeholder.hidden = !!photo;
    if (photo) {
      image.alt = stop.alt || stop.place;
      image.src = new URL(photo, root).href;
    } else {
      image.removeAttribute("src");
    }
    [...strip.children].forEach((button, i) => button.setAttribute("aria-pressed", i === index));
    find("#prev").disabled = index === 0;
    find("#next").disabled = index === visible.length - 1;
    for (const [item, marker] of markers) {
      const active = item.includes(stop);
      marker.setStyle({fillColor:active ? "#9e2762" : "#67416e", weight:active ? 4 : 2});
      marker.setRadius(active ? 11 : 7);
      if (active) marker.bringToFront();
    }
    if (moveMap && map && stop.position) map.setView(stop.position, Math.max(map.getZoom(), 9));
  }

  let country = "All countries";
  const activity = find(".activity");
  const month = find(".month");
  function matchesMonth(dates) {
    if (!month.value) return true;
    const bounds = dates.split(/\s*[-–]\s*/).map(date => Number(date.split("/")[0]));
    const selected = Number(month.value);
    return selected >= bounds[0] && selected <= bounds[bounds.length - 1];
  }
  function render() {
    visible = stops.filter(stop =>
      (country === "All countries" || stop.country === country) &&
      (activity.value === "All activities" || stop.activities.includes(activity.value)) &&
      matchesMonth(stop.dates)
    );
    tripButtons.forEach(button => button.setAttribute("aria-pressed", button.textContent === country));
    for (const marker of markers.values()) marker.remove();
    markers.clear();
    strip.replaceChildren();
    find(".postcard").hidden = !visible.length;
    find(".event-count").textContent = visible.length ? visible.length + (visible.length === 1 ? " event" : " events") : "No events match these filters.";
    const groups = new Map();
    visible.forEach((stop, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = stop.name;
      button.title = stop.dates;
      button.setAttribute("aria-label", stop.name + ", " + stop.dates);
      button.onclick = () => select(index, true);
      strip.append(button);
      if (stop.position) {
        const key = stop.position.join(",");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(stop);
      }
    });
    find(".atlas").hidden = !map || !groups.size;
    find(".journal-spread").style.gridTemplateColumns = find(".atlas").hidden ? "1fr" : "";
    if (map && groups.size) {
      map.invalidateSize();
      for (const group of groups.values()) {
        const marker = L.circleMarker(group[0].position, {color:"#fff8e8", fillOpacity:1}).addTo(map);
        marker.bindTooltip(group.length === 1 ? group[0].name : group.length + " events · click to cycle");
        marker.on("click", () => {
          const next = (group.indexOf(visible[current]) + 1) % group.length;
          select(visible.indexOf(group[next]), true);
        });
        markers.set(group, marker);
      }
      map.fitBounds([...groups.values()].map(group => group[0].position), {padding:[28,28], maxZoom:12});
    }
    if (visible.length) select(0, false);
  }
  tripButtons.forEach(button => { button.onclick = () => { country = button.textContent; render(); }; });
  activity.onchange = render;
  month.onchange = render;
  find("#prev").onclick = () => select(current - 1, true);
  find("#next").onclick = () => select(current + 1, true);
  function switchView(explore) {
    find(".overview").hidden = explore;
    find(".explorer").hidden = !explore;
    find("#overview-tab").setAttribute("aria-pressed", !explore);
    find("#map-tab").setAttribute("aria-pressed", explore);
    if (explore) render();
  }
  find("#overview-tab").onclick = () => switchView(false);
  find("#map-tab").onclick = () => switchView(true);
  journal.querySelectorAll("[data-country]").forEach(button => {
    button.onclick = () => {
      country = button.dataset.country;
      activity.value = "All activities";
      month.value = "";
      switchView(true);
      find(".explorer").scrollIntoView({block:"start"});
    };
  });
})();
