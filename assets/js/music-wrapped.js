(() => {
  const year = document.querySelector('.music-year');
  const root = new URL(year.dataset.root, location.href);
  const wrapped = year.querySelector('.full-year').href;
  const writing = year.querySelector('.writing');
  writing.previousElementSibling.querySelector('span').textContent = writing.children.length;
  const photos = new Map();
  for (const item of year.querySelector('template').content.querySelectorAll('[data-file]')) {
    const path = item.dataset.file.slice(1);
    const name = path.split('/').pop().replace(/\.(jpe?g|png|webp)$/i,'');
    photos.set(name.toLowerCase(),path);
  }
  function list(selector, events) {
    const ul = year.querySelector(selector);
    ul.parentElement.hidden = !events.length;
    ul.previousElementSibling.querySelector('span').textContent = events.length;
    for (const event of events) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = wrapped + '#event-' + event.photoKey;
      const photo = event.photo || photos.get(event.photoKey);
      if (photo) {
        const img = new Image();
        img.loading = 'lazy';
        img.alt = '';
        img.src = new URL(photo,root).href;
        link.append(img);
      }
      const copy = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = event.name;
      const info = document.createElement('span');
      info.textContent = event.dates + ' · ' + event.place;
      copy.append(name,info);
      link.append(copy);
      li.append(link);
      ul.append(li);
    }
  }
  fetch(new URL('assets/data/2026-bbzl-wrapped.json',root))
    .then(response => {
      if (!response.ok) throw new Error('Wrapped data unavailable');
      return response.json();
    })
    .then(events => {
      events.reverse();
      list('.gigs',events.filter(event => event.dj));
      list('.shows',events.filter(event => event.activities.includes('Music & festivals') && !event.dj));
      year.querySelector('.music-events').hidden = false;
    }).catch(error => console.warn('Music events could not load',error));
})();
