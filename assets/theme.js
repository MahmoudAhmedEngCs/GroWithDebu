(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'debu-theme';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const current = () => ['dark', 'light'].includes(choice) ? choice : system.matches ? 'dark' : 'light';
  const apply = () => {
    const theme = current();
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#181b18' : '#efeee8');
    document.querySelector('.theme-switch')?.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  };
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    const button = document.querySelector('.theme-switch');
    let switching = false;
    button.addEventListener('click', async () => {
      if (switching) return;
      choice = current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch {}
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
      switching = true;
      const box = button.getBoundingClientRect();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(apply);
      try {
        await transition.ready;
        root.animate({clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]}, {duration: 560, easing: 'cubic-bezier(.2,.75,.25,1)', pseudoElement: '::view-transition-new(root)'});
        await transition.finished;
      } catch { apply(); }
      finally { switching = false; }
    });
  });
})();
