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
  }
  const eventPhotos = new Map();
  for (const entry of find("#event-photo-files").content.querySelectorAll("[data-file]")) {
    const path = entry.dataset.file.replace(/^\//, "");
    const match = path.split("/").pop().match(/^(.+)\.(?:jpe?g|png|webp)$/i);
    if (match) eventPhotos.set(match[1].toLowerCase(), path);
  }
  const writing = find(".festival-writing");
  const articles = [...journal.querySelectorAll(".overview a[data-festival]")];
  const player = find(".set-player");
  const markerStyle = {color:"#fffaf3", fillColor:"#482519", fillOpacity:1, weight:2, radius:8};
  const selectedStyle = {...markerStyle, fillColor:"#a53c13", weight:3, radius:11};
  const postcard = find(".postcard");
  postcard.addEventListener("close", () => {
    player.replaceChildren();
    strip.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    for (const marker of markers.values()) {
      marker.setStyle(markerStyle);
    }
  });
  const extraPhotos = document.createElement("div");
  find(".photo-mount").after(extraPhotos);
  const markers = new Map();
  const strip = find(".stop-strip");
  const tripButtons = [...journal.querySelectorAll(".trips button")];
  const image = find(".photo-mount img");
  const placeholder = find(".photo-mount span");
  image.onerror = () => { image.hidden = true; placeholder.hidden = false; };
  let visible = [];
  let current = -1;

  function select(index) {
    current = index;
    const stop = visible[index];
    find(".postcard h2").textContent = stop.name;
    find(".postcard time").textContent = stop.dates;
    find(".place").textContent = [stop.place === stop.name ? stop.event : stop.place, ...stop.activities].filter(Boolean).join(" · ");
    find(".caption").textContent = stop.caption;
    const related = articles.filter(link => link.dataset.festival === stop.photoKey);
    writing.hidden = related.length === 0;
    const list = writing.querySelector("ul");
    list.replaceChildren();
    if (related.length) {
      writing.querySelector("strong").textContent = related.length === 1
        ? "I wrote this for The Daily Frequency"
        : "I wrote these for The Daily Frequency";
      for (const article of related) {
        const item = document.createElement("li");
        const link = article.cloneNode(true);
        link.target = "_blank";
        link.rel = "noopener";
        item.append(link);
        list.append(item);
      }
    }
    player.replaceChildren();
    if (stop.soundcloud === "trappybbzl-set") {
      player.append(find("#trappybbzl-set").content.cloneNode(true));
    }
    extraPhotos.replaceChildren();
    for (const [key, path] of eventPhotos) {
      if (key.replace(/[-_]\d+$/, "") !== stop.photoKey || key === stop.photoKey) continue;
      const mount = document.createElement("div");
      mount.className = "photo-mount";
      const extra = document.createElement("img");
      extra.alt = stop.name + " (additional photo)";
      extra.src = new URL(path, root).href;
      mount.append(extra);
      extraPhotos.append(mount);
    }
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
      marker.setStyle(active ? selectedStyle : markerStyle);
      if (active) marker.bringToFront();
    }
    if (!postcard.open) postcard.showModal();
    postcard.scrollTop = 0;
    if (map && stop.position) map.setView(stop.position, Math.max(map.getZoom(), 9));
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
    current = -1;
    find(".event-count").textContent = visible.length ? visible.length + (visible.length === 1 ? " event" : " events") : "No events match these filters.";
    const groups = new Map();
    visible.forEach((stop, index) => {
      const button = document.createElement("button");
      button.type = "button";
      const photo = stop.photo || eventPhotos.get(stop.photoKey);
      if (photo) {
        const thumbnail = document.createElement("img");
        thumbnail.loading = "lazy";
        thumbnail.decoding = "async";
        thumbnail.alt = "";
        thumbnail.onerror = () => thumbnail.remove();
        thumbnail.src = new URL(photo, root).href;
        button.append(thumbnail);
      }
      const label = document.createElement("span");
      label.textContent = stop.name;
      button.append(label);
      button.setAttribute("aria-haspopup", "dialog");
      button.title = stop.dates;
      button.setAttribute("aria-label", stop.name + ", " + stop.dates);
      button.onclick = () => select(index);
      strip.append(button);
      if (stop.position) {
        const key = stop.position.join(",");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(stop);
      }
    });
    find(".atlas").hidden = !map || !groups.size;
    if (map && groups.size) {
      map.invalidateSize();
      for (const group of groups.values()) {
        const marker = L.circleMarker(group[0].position, markerStyle).addTo(map);
        marker.bindTooltip(group.length === 1 ? group[0].name : group.length + " events · click to cycle");
        marker.on("click", () => {
          const next = (group.indexOf(visible[current]) + 1) % group.length;
          select(visible.indexOf(group[next]));
        });
        markers.set(group, marker);
      }
      map.fitBounds([...groups.values()].map(group => group[0].position), {padding:[28,28], maxZoom:12});
    }

  }
  tripButtons.forEach(button => { button.onclick = () => { country = button.textContent; render(); }; });
  activity.onchange = render;
  month.onchange = render;
  find("#prev").onclick = () => select(current - 1);
  find("#next").onclick = () => select(current + 1);
  function switchView(explore) {
    find(".overview").hidden = explore;
    find(".explorer").hidden = !explore;
    find("#overview-tab").setAttribute("aria-pressed", !explore);
    find("#map-tab").setAttribute("aria-pressed", explore);
    if (explore) render();
    else player.replaceChildren();
  }
  find("#overview-tab").onclick = () => switchView(false);
  find("#map-tab").onclick = () => switchView(true);
  function openExplorer(selectedCountry, index = 0) {
    country = selectedCountry;
    activity.value = "All activities";
    month.value = "";
    switchView(true);
    if (selectedCountry === "All countries") {
      select(index);
      find(".atlas").scrollIntoView({block:"start"});
    } else {
      find(".explorer").scrollIntoView({block:"start"});
    }
  }
  journal.querySelectorAll("[data-country]").forEach(button => {
    button.onclick = () => openExplorer(button.dataset.country);
  });
  journal.querySelectorAll('a[href^="#event-"]').forEach(link => {
    const index = stops.findIndex(stop => "#event-" + stop.photoKey === link.hash);
    if (index < 0) return;
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openExplorer("All countries", index);
    };

  });
  // Links from Music can point to any postcard, including concerts.
  const linkedStop = stops.findIndex(stop => location.hash === "#event-" + stop.photoKey);
  if (linkedStop >= 0) openExplorer("All countries", linkedStop);
})();
