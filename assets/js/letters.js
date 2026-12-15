(() => {
  const form = document.querySelector('#letters-form');
  const url = form.dataset.endpoint;
  const preview = !url && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (!preview && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) return;
  const status = document.querySelector('#letter-result');
  const fallback = document.querySelector('#letter-fallback');
  const button = form.querySelector('button');
  const all = form.querySelector('#letter-all');
  const topics = Array.from(form.querySelectorAll('[name=topic]'));
  const first = form.elements.first;
  const email = form.elements.email;
  function validate() {
    const n = topics.filter(t => t.checked).length;
    all.checked = n === topics.length;
    all.indeterminate = n > 0 && !all.checked;
    all.setCustomValidity(n ? '' : 'Pick at least one topic, please!');
    first.setCustomValidity(first.value && !first.value.trim() ? 'Please enter your name.' : '');
    email.setCustomValidity(email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? 'Please enter a valid email address.' : '');
  }
  all.addEventListener('change', () => {
    topics.forEach(t => { t.checked = all.checked; });
    validate();
  });
  form.addEventListener('input', e => { if (e.target !== all) validate(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    validate();
    if (button.disabled || !form.reportValidity()) return;
    if (preview) {
      status.textContent = 'Yay! Your preview worked. Nothing was sent or saved. ♡';
      return;
    }
    button.disabled = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    status.textContent = 'Saving your signup…';
    try {
      const response = await fetch(url, {
        method: 'POST', body: new URLSearchParams(new FormData(form)),
        credentials: 'omit', signal: controller.signal
      });
      if (!response.ok || (await response.json()).ok !== true) throw Error();
      form.reset();
      form.hidden = true;
      status.textContent = 'Yay! You’re on the list. Thanks for being here, friend. ♡';
    } catch {
      status.textContent = 'I couldn’t confirm your signup. Please try again or use the Google Form below.';
      fallback.hidden = false;
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
  if (preview) {
    document.querySelector('#letter-note').textContent = 'Local preview only · No information will be sent or saved.';
    button.textContent = 'Preview signup ♡';
  }
  fallback.hidden = true;
  form.hidden = false;
})();
