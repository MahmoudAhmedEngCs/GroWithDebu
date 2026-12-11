(() => {
  const filters = [...document.querySelectorAll('[data-kind]')];
  const products = [...document.querySelectorAll('[data-group]')];
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      const kind = filter.dataset.kind;
      for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
      for (const product of products) product.hidden = kind !== 'all' && product.dataset.group !== kind;
    });
  }
  for (const button of document.querySelectorAll('[data-alt-view]')) {
    const image = button.querySelector('img');
    const original = image.getAttribute('src');
    button.addEventListener('click', () => {
      const useAlternate = button.getAttribute('aria-pressed') === 'false';
      button.setAttribute('aria-pressed', String(useAlternate));
      image.src = useAlternate ? button.dataset.altView : original;
      if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        image.animate([{opacity:.45,transform:'translateX(8px)'},{opacity:1,transform:'translateX(0)'}], {duration:270,easing:'ease-out'});
      }
    });
  }
})();
