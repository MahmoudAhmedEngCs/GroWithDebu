
(() => {
  const products = window.previewProducts;
  const cart = new Map();
  const store = document.body.dataset.store;
  const money = cents => 'LE ' + (cents / 100).toLocaleString('en-EG', {maximumFractionDigits: 2});
  const quantity = value => Number.isSafeInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 99 ? Number(value) : 0;
  const keyOf = (id, variant) => id + '~' + variant;
  const allowed = (id, variant) => products[id]?.variants.includes(variant);
  const currentUrl = new URL(location.href);
  const savedHash = new URLSearchParams(currentUrl.hash.slice(1)).get('bag-state');
  const initial = savedHash ?? currentUrl.searchParams.get('cart') ?? '';
  for (const entry of initial.split(',').slice(0, 40)) {
    const [id, variant, raw] = entry.split('~');
    const count = quantity(raw);
    if (count && allowed(id, variant)) cart.set(keyOf(id, variant), {id, variant, count});
  }

  const entries = () => [...cart.values()];
  const storeEntries = () => entries().filter(row => products[row.id].store === store);

  function updateLinks() {
    const packed = entries().map(({id, variant, count}) => [id, variant, count].join('~')).join(',');
    document.querySelectorAll('a[data-route]').forEach(anchor => {
      const address = new URL(anchor.dataset.route || anchor.getAttribute('href'), location.href);
      if (!anchor.dataset.route) anchor.dataset.route = anchor.getAttribute('href');
      if (packed) address.searchParams.set('cart', packed);
      else address.searchParams.delete('cart');
      anchor.href = address.href;
    });
    document.querySelectorAll('[data-cart-count]').forEach(label => {
      label.textContent = String(storeEntries().reduce((sum, row) => sum + row.count, 0));
    });
    return packed;
  }

  function samePage() {
    const url = new URL(location.href);
    const state = updateLinks();
    if (state) url.searchParams.set('cart', state);
    else url.searchParams.delete('cart');
    if (url.hash.startsWith('#bag-state=')) url.hash = '';
    try { history.replaceState(null, '', url); }
    catch {
      const fileUrl = new URL(location.href);
      fileUrl.hash = new URLSearchParams({'bag-state': state}).toString();
      history.replaceState(null, '', fileUrl);
    }
  }

  function element(tag, props = {}, text) {
    const node = document.createElement(tag);
    Object.assign(node, props);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const productForm = document.querySelector('[data-buy-form]');
  if (productForm) productForm.addEventListener('submit', event => {
    event.preventDefault();
    const id = productForm.dataset.buyForm;
    const form = new FormData(productForm);
    const variant = String(form.get('variant'));
    const amount = quantity(form.get('quantity'));
    if (!amount || !allowed(id, variant)) return;
    const key = keyOf(id, variant);
    const existing = cart.get(key)?.count || 0;
    const next = Math.min(99, existing + amount);
    cart.set(key, {id, variant, count: next});
    samePage();
    const status = productForm.querySelector('[role=status]');
    status.textContent = next === existing ? 'Your bag already has 99 of this item.' :
      'Added ' + String(next - existing) + ' to your bag.';
    productForm.querySelector('[data-cart-jump]').hidden = false;
    if (next > existing) {
      const item = products[id];
      document.dispatchEvent(new CustomEvent('storefront:bag-added', {detail:{
        imagePath: '../assets/' + id + '.jpg',
        alt: item.alt,
        title: item.name,
        quantity: next - existing,
        choice: variant === 'standard' ? '' : 'Size ' + variant,
        price: money(item.cents * (next - existing)),
        bagLink: productForm.querySelector('[data-cart-jump]').href
      }}));
    }
  });

  const category = document.querySelector('[data-category]');
  if (category) {
    function filter(event) {
      let shown = 0;
      document.querySelectorAll('[data-item-category]').forEach(card => {
        card.hidden = Boolean(category.value && category.value !== card.dataset.itemCategory);
        if (!card.hidden) {
          shown++;
          const choice = document.documentElement.dataset.motionChoice;
          const animated = choice === 'on' || (choice !== 'off' && matchMedia('(prefers-reduced-motion: no-preference)').matches);
          if (event && animated && card.animate) {
            card.animate([{opacity:.5,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:210});
          }
        }
      });
      document.querySelector('[data-results]').textContent = shown + (shown === 1 ? ' product' : ' products');
    }
    category.addEventListener('change', filter);
    category.closest('[data-filter-controls]').hidden = false;
    filter();
  }

  const lines = document.querySelector('[data-cart-lines]');
  function renderCart(focusIndex) {
    if (!lines) return;
    lines.replaceChildren();
    const rows = storeEntries();
    let subtotal = 0;
    for (const [index, row] of rows.entries()) {
      const item = products[row.id];
      const line = element('li', {className: 'cart-row'});
      const image = element('img', {src: '../assets/' + row.id + '.jpg', alt: item.alt, width: item.width, height: item.height});
      const description = element('div');
      const title = element('h2');
      const link = element('a', {href: row.id + '.html'}, item.name);
      link.dataset.route = '';
      title.append(link);
      description.append(title);
      if (row.variant !== 'standard') description.append(element('p', {className: 'small'}, 'Size ' + row.variant));
      const price = item.cents * row.count;
      subtotal += price;
      description.append(element('p', {className: 'money'}, money(price)));
      const actions = element('div', {className: 'controls'});
      const field = element('div');
      const inputId = 'bag-quantity-' + index;
      field.append(element('label', {htmlFor: inputId}, 'Quantity'));
      const input = element('input', {id: inputId, type: 'number', min: '1', max: '99', required: true, value: String(row.count)});
      input.setAttribute('aria-label', 'Quantity for ' + item.name + (row.variant === 'standard' ? '' : ', size ' + row.variant));
      input.addEventListener('change', () => {
        const count = quantity(input.value);
        if (!count) {
          input.reportValidity();
          input.value = String(row.count);
          return;
        }
        row.count = count;
        samePage();
        renderCart(index);
      });
      field.append(input);
      const remove = element('button', {type: 'button', className: 'text-action'}, 'Remove');
      remove.setAttribute('aria-label', 'Remove ' + item.name + (row.variant === 'standard' ? '' : ', size ' + row.variant));
      remove.addEventListener('click', () => {
        cart.delete(keyOf(row.id, row.variant));
        samePage();
        renderCart(Math.min(index, storeEntries().length - 1));
      });
      actions.append(field, remove);
      line.append(image, description, actions);
      lines.append(line);
    }
    document.querySelector('[data-empty]').hidden = rows.length > 0;
    document.querySelector('[data-cart-summary]').hidden = rows.length === 0;
    document.querySelector('[data-subtotal]').textContent = money(subtotal);
    if (focusIndex !== undefined) {
      if (focusIndex >= 0) lines.querySelector('#bag-quantity-' + focusIndex)?.focus();
      else document.querySelector('[data-empty] a').focus();
    }
    updateLinks();
  }

  updateLinks();
  renderCart();
})();

