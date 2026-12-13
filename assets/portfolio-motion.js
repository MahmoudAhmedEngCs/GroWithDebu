(() => {
  const portfolio = document.querySelector('.portfolio');
  if (!portfolio) return;

  const track = portfolio.querySelector('.moving-track');
  const band = portfolio.querySelector('.moving-band');
  const group = track.firstElementChild;
  const letters = [...portfolio.querySelectorAll('.opening-phrase .wordmark-letter')];
  const motionButton = portfolio.querySelector('.motion-toggle');
  let typing = [];
  let scrollFrame;

  function sizeMarquee() {
    const width = group.getBoundingClientRect().width;
    if (!width) return;
    track.style.setProperty('--marquee-distance', -width + 'px');
    track.style.setProperty('--marquee-duration', width / 95 + 's');
  }

  function typeAndErase() {
    const step = 72;
    const fade = 35;
    const write = 100;
    const span = (letters.length - 1) * step + fade;
    const erase = write + span + 1900;
    const duration = erase + span + 440;

    return letters.map((letter, index) => {
      const show = write + index * step;
      const hide = erase + (letters.length - 1 - index) * step;
      const frames = [[0, 0], [show, 0], [show + fade, 1], [hide, 1], [hide + fade, 0], [duration, 0]];
      return letter.animate(
        frames.map(([time, opacity]) => ({ offset: time / duration, opacity })),
        { duration, iterations: Infinity },
      );
    });
  }

  function applyMotion(playing) {
    portfolio.dataset.portfolioMotion = playing ? 'running' : 'paused';
    motionButton.textContent = playing ? 'Pause animations' : 'Play animations';
    for (const animation of typing) animation.cancel();
    typing = playing ? typeAndErase() : [];
  }

  function scrollToSection(link, target) {
    cancelAnimationFrame(scrollFrame);
    const hash = link.getAttribute('href');
    const start = window.scrollY;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    const end = hash === '#top' ? 0 : Math.max(0, Math.min(limit, start + target.getBoundingClientRect().top - margin));

    if (location.hash !== hash) history.pushState(null, '', hash);
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (portfolio.dataset.portfolioMotion === 'paused' || Math.abs(end - start) < 2) {
      window.scrollTo({ top: end, behavior: 'instant' });
      return;
    }

    const startedAt = performance.now();
    const duration = Math.min(680, 240 + Math.abs(end - start) * .36);
    function frame(now) {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo({ top: start + (end - start) * eased, behavior: 'instant' });
      if (progress < 1) scrollFrame = requestAnimationFrame(frame);
    }
    scrollFrame = requestAnimationFrame(frame);
  }

  sizeMarquee();
  const observer = new ResizeObserver(sizeMarquee);
  observer.observe(band);
  observer.observe(group);
  applyMotion(true);
  motionButton.hidden = false;

  motionButton.addEventListener('click', () => applyMotion(portfolio.dataset.portfolioMotion !== 'running'));
  for (const event of ['wheel', 'touchstart', 'keydown']) {
    window.addEventListener(event, () => cancelAnimationFrame(scrollFrame), { passive: true });
  }

  portfolio.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    scrollToSection(link, target);
  });
})();
