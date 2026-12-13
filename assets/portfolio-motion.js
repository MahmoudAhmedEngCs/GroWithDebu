(() => {
  const portfolio = document.querySelector('.portfolio');
  if (!portfolio) return;

  const track = portfolio.querySelector('.moving-track');
  const band = portfolio.querySelector('.moving-band');
  const group = track?.firstElementChild;
  const letters = [...portfolio.querySelectorAll('#main-title .wordmark-letter')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scrollFrame;

  function sizeMarquee() {
    const width = group.getBoundingClientRect().width;
    if (!width) return;
    track.style.setProperty('--marquee-distance', -width + 'px');
    track.style.setProperty('--marquee-duration', width / 95 + 's');
  }

  function typeAndErase() {
    const step = 72;
    const fade = reducedMotion.matches ? 145 : 65;
    const write = 100;
    const span = (letters.length - 1) * step + fade;
    const erase = write + span + 1900;
    const duration = erase + span + 440;

    letters.forEach((letter, index) => {
      const show = write + index * step;
      const hide = erase + (letters.length - 1 - index) * step;
      const frames = [[0, 0], [show, 0], [show + fade, 1], [hide, 1], [hide + fade, 0], [duration, 0]];
      letter.animate(
        frames.map(([time, opacity]) => ({ offset: time / duration, opacity })),
        { duration, iterations: Infinity },
      );
    });
  }

  function animateQuestions() {
    if (!Element.prototype.animate) return;
    for (const item of portfolio.querySelectorAll('.faq-list details')) {
      const summary = item.querySelector('summary');
      let motion;
      let expanding = item.open;
      summary.addEventListener('click', event => {
        event.preventDefault();
        expanding = motion ? !expanding : !item.open;
        const start = item.getBoundingClientRect().height;
        motion?.cancel();
        item.open = expanding;
        const end = item.getBoundingClientRect().height;
        // Keep the answer rendered until the closing animation finishes.
        item.open = true;
        item.style.overflow = 'hidden';
        motion = item.animate([{ height: start + 'px' }, { height: end + 'px' }], {
          duration: reducedMotion.matches ? 220 : expanding ? 520 : 400,
          easing: 'cubic-bezier(.25,.8,.25,1)',
        });
        motion.onfinish = () => {
          item.open = expanding;
          item.style.removeProperty('overflow');
          motion = null;
        };
      });
    }
  }

  function scrollToSection(link, target, replace = false) {
    cancelAnimationFrame(scrollFrame);
    const hash = link.getAttribute('href');
    const start = window.scrollY;
    if (replace) history.replaceState(null, '', hash);
    else if (location.hash !== hash) history.pushState(null, '', hash);
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (link.matches('.step-arrow')) {
      const next = target.getBoundingClientRect();
      const headerBottom = portfolio.querySelector('.portfolio-header').getBoundingClientRect().bottom;
      if (next.top >= headerBottom && next.bottom <= window.innerHeight) return;
    }
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const limit = document.documentElement.scrollHeight - innerHeight;
    const end = hash === '#top' ? 0 : Math.max(0, Math.min(limit, start + target.getBoundingClientRect().top - margin));
    const distance = end - start;
    if (Math.abs(distance) < 2) {
      window.scrollTo({ top: end, behavior: 'instant' });
      return;
    }

    const startedAt = performance.now();
    const duration = reducedMotion.matches
      ? 420
      : Math.min(1650, 500 + Math.abs(distance) * .38);
    function frame(now) {
      const progress = Math.max(0, Math.min(1, (now - startedAt) / duration));
      const eased = progress * progress * (3 - 2 * progress);
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      if (progress < 1) scrollFrame = requestAnimationFrame(frame);
    }
    scrollFrame = requestAnimationFrame(frame);
  }

  if (band && group) {
    sizeMarquee();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(sizeMarquee);
      observer.observe(band);
      observer.observe(group);
    }
  }
  portfolio.dataset.portfolioMotion = 'running';
  if (letters.length) typeAndErase();
  animateQuestions();

  const arrival = new URL(location.href);
  const section = arrival.searchParams.get('section');
  if (section === 'work' && !arrival.hash) {
    const link = portfolio.querySelector('.navigation-links a[href="#' + section + '"]');
    const target = document.getElementById(section);
    if (link && target) {
      arrival.searchParams.delete('section');
      arrival.hash = '';
      history.replaceState(null, '', arrival);
      // Wait until the browser has finished its initial fragment navigation.
      window.addEventListener('load', () => {
        scrollFrame = requestAnimationFrame(() => scrollToSection(link, target, true));
      }, { once: true });
    }
  }

  for (const event of ['wheel', 'touchstart', 'keydown']) {
    window.addEventListener(event, () => cancelAnimationFrame(scrollFrame), { passive: true });
  }

  portfolio.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Avoid a native fragment jump before the home page has rendered.
    const nav = event.target.closest('.navigation-links a');
    if (nav && !nav.getAttribute('href').startsWith('#')) {
      const url = new URL(nav.href);
      if (url.origin === location.origin && url.hash === '#work') {
        event.preventDefault();
        url.searchParams.set('section', url.hash.slice(1));
        url.hash = '';
        location.assign(url);
        return;
      }
    }
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    scrollToSection(link, target);
  });
})();
