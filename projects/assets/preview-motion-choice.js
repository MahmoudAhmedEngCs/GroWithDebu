(() => {
  const rail = document.querySelector('.switcher, .preview-tools');
  const preference = matchMedia('(prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  const button = document.createElement('button');
  const state = document.createElement('span');
  const key = 'storefront-preview-motion';
  let choice = '';
  try { choice = sessionStorage.getItem(key) || ''; } catch {}

  function active() {
    return choice === 'on' || (choice !== 'off' && preference.matches);
  }

  function update() {
    if (choice) root.dataset.motionChoice = choice;
    else delete root.dataset.motionChoice;
    button.setAttribute('aria-pressed', String(active()));
    state.textContent = active() ? 'On' : 'Off';
  }

  button.type = 'button';
  button.className = 'motion-preference';
  button.setAttribute('aria-label', 'Motion');
  state.setAttribute('aria-hidden', 'true');
  button.append('Motion ', state);
  rail.append(button);
  button.addEventListener('click', () => {
    choice = active() ? 'off' : 'on';
    try { sessionStorage.setItem(key, choice); } catch {}
    update();
  });
  preference.addEventListener('change', update);
  update();
})();
