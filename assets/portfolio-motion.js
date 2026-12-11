(() => {
  const control = document.querySelector('.ticker-window');
  const track = control.querySelector('.ticker-track');
  const firstItem = track.firstElementChild;
  const wordmark = [...document.querySelectorAll('.wordmark-letter')];
  const root = document.documentElement;
  let typingAnimations = [];
  let choice;

  function fillTicker() {
    const stride = firstItem.getBoundingClientRect().width;
    if (!stride) return;
    track.style.setProperty('--ticker-distance', stride + 'px');
    const count = Math.ceil(control.clientWidth / stride) + 1;
    while (track.children.length < count) track.append(firstItem.cloneNode(true));
    while (track.children.length > count) track.lastElementChild.remove();
  }

  function typeAndErase(letters, step, hold, idle) {
    const fade = 45;
    const span = (letters.length - 1) * step + fade;
    const write = 130;
    const erase = write + span + hold;
    const duration = erase + span + idle;
    return letters.map((letter, index) => {
      const show = write + index * step;
      const hide = erase + (letters.length - 1 - index) * step;
      const frames = [
        [0, 0], [show, 0], [show + fade, 1],
        [hide, 1], [hide + fade, 0], [duration, 0]
      ];
      return letter.animate(
        frames.map(([time, opacity]) => ({offset: time / duration, opacity})),
        {duration, iterations: Infinity}
      );
    });
  }

  function applyMotion() {
    const playing = choice !== 'paused';
    root.dataset.portfolioMotion = playing ? 'running' : 'paused';
    control.setAttribute('aria-label', playing ? 'Pause page animations' : 'Play page animations');
    for (const animation of typingAnimations) animation.cancel();
    typingAnimations = playing ? typeAndErase(wordmark, 105, 1450, 410) : [];
  }

  control.disabled = false;
  fillTicker();
  const observer = new ResizeObserver(fillTicker);
  observer.observe(control);
  observer.observe(firstItem);
  applyMotion();
  control.addEventListener('click', () => {
    choice = root.dataset.portfolioMotion === 'running' ? 'paused' : 'running';
    applyMotion();
  });
})();
