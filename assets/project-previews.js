(() => {
  const picker = document.querySelector('.view-picker');
  const gallery = document.getElementById('project-previews');
  if (!picker || !gallery) return;

  const buttons = [...picker.querySelectorAll('[data-preview-mode]')];
  function showPreview(view) {
    gallery.dataset.previewView = view;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.previewMode === view));
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => showPreview(button.dataset.previewMode));
  }
  picker.hidden = false;

  let drag;
  gallery.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || !event.target.closest('.project-image')) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  window.addEventListener('pointercancel', (event) => {
    if (drag?.id === event.pointerId) drag = undefined;
  });
  window.addEventListener('pointerup', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = undefined;
    if (Math.abs(dx) >= 37 && Math.abs(dx) > Math.abs(dy)) showPreview(dx < 0 ? 'product' : 'home');
  });
})();
