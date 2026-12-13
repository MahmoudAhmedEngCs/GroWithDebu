(() => {
  const form = document.querySelector('.project-brief');
  if (!form) return;

  const service = form.elements.namedItem('service');
  const requestedService = new URLSearchParams(location.search).get('service');
  if ([...service.options].some(option => option.value === requestedService)) {
    service.value = requestedService;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();

    const fields = [...form.querySelectorAll('[data-brief-label]')];
    const getValue = field => (field.selectedOptions?.[0]?.textContent || field.value).trim();
    const lines = fields.filter(field => field.value.trim()).map(field => {
      return field.dataset.briefLabel + ': ' + getValue(field);
    });
    const whatsapp = new URL(form.dataset.whatsapp);
    whatsapp.searchParams.set('text', [form.dataset.greeting, '', ...lines].join('\n'));
    location.assign(whatsapp.href);
  });
  form.querySelector('button[type="submit"]').disabled = false;
})();
