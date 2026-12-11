(() => {
  const controls = document.querySelector('.preview-controls');
  const gallery = document.getElementById('project-previews');
  const buttons = [...controls.querySelectorAll('button')];

  for (const button of buttons) {
    button.addEventListener('click', () => {
      gallery.dataset.previewView = button.dataset.previewMode;
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
    });
  }
  controls.hidden = false;
})();
