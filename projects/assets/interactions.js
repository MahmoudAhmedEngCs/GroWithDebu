(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const supportsDialog = typeof HTMLDialogElement !== 'undefined' && 'showModal' in HTMLDialogElement.prototype;
  const node = (tag, className, content) => {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (content !== undefined) item.textContent = content;
    return item;
  };
  const control = (text, label) => {
    const button = node('button', 'dialog-control', text);
    button.type = 'button';
    if (label) button.setAttribute('aria-label', label);
    return button;
  };

  function buildDialog(className, title, closeLabel) {
    const dialog = node('dialog', 'store-dialog ' + className);
    const heading = node('h2', '', title);
    const header = node('div', 'dialog-head');
    const actions = node('div', 'dialog-controls');
    const close = control(closeLabel);
    heading.id = className + '-heading';
    dialog.setAttribute('aria-labelledby', heading.id);
    close.autofocus = true;
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    actions.append(close);
    header.append(heading, actions);
    dialog.append(header);
    document.body.append(dialog);
    return {dialog, heading, actions, close};
  }

  document.querySelectorAll('[data-product-gallery]').forEach(gallery => {
    const viewer = gallery.querySelector('.photo-viewer');
    const image = viewer.querySelector('img');
    const trigger = viewer.querySelector('[data-photo-open]');
    if (!image || !trigger) return;
    const buttons = [...gallery.querySelectorAll('[data-image-view]')];
    const original = ['src', 'srcset', 'sizes', 'alt', 'width', 'height']
      .map(attribute => [attribute, image.getAttribute(attribute)]);
    buttons.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      if (button.dataset.viewSrc) {
        image.removeAttribute('srcset');
        image.removeAttribute('sizes');
        image.src = button.dataset.viewSrc;
        image.alt = button.dataset.viewAlt;
      } else {
        original.forEach(([name, value]) => {
          if (value === null) image.removeAttribute(name);
          else image.setAttribute(name, value);
        });
      }
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const choice = document.documentElement.dataset.motionChoice;
      if ((choice === 'on' || (choice !== 'off' && motion.matches)) && image.animate) image.animate([{opacity:.56},{opacity:1}], {duration:260});
    }));
    if (buttons.length) gallery.querySelector('.photo-views').hidden = false;
    if (!supportsDialog) return;
    const {dialog, heading, actions, close} = buildDialog('photo-dialog', image.alt, gallery.dataset.closeLabel);
    const stage = node('div', 'photo-stage');
    const enlarged = node('img');
    const minus = control('−', gallery.dataset.zoomOut);
    const plus = control('+', gallery.dataset.zoomIn);
    let zoom = 1;
    function scalePhoto(next) {
      zoom = next;
      stage.style.setProperty('--photo-scale', zoom);
      minus.disabled = zoom <= 1;
      plus.disabled = zoom >= 2;
      // Preserve the center of the visible image when the user changes zoom.
      stage.scrollLeft = Math.max(0, (stage.scrollWidth - stage.clientWidth) / 2);
      stage.scrollTop = Math.max(0, (stage.scrollHeight - stage.clientHeight) / 2);
    }
    minus.addEventListener('click', () => scalePhoto(Math.max(1, zoom - .5)));
    plus.addEventListener('click', () => scalePhoto(Math.min(2, zoom + .5)));
    dialog.addEventListener('close', () => trigger.focus({preventScroll:true}));
    actions.prepend(minus, plus);
    stage.append(enlarged);
    dialog.append(stage);
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      enlarged.src = image.currentSrc || image.src;
      enlarged.alt = image.alt;
      heading.textContent = gallery.dataset.photoTitle;
      dialog.showModal();
      scalePhoto(1);
      close.focus();
    });
  });

  document.querySelectorAll('[data-quantity-stepper]').forEach(stepper => {
    const input = stepper.querySelector('input[type="number"]');
    const buttons = [...stepper.querySelectorAll('[data-step]')];
    if (!input || buttons.length !== 2) return;
    const refresh = () => {
      buttons[0].disabled = input.value !== '' && Number(input.value) <= Number(input.min);
      buttons[1].disabled = input.max !== '' && Number(input.value) >= Number(input.max);
    };
    buttons.forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        if (Number(button.dataset.step) > 0) input.stepUp();
        else input.stepDown();
        input.dispatchEvent(new Event('input', {bubbles:true}));
        input.dispatchEvent(new Event('change', {bubbles:true}));
      });
    });
    input.addEventListener('input', refresh);
    refresh();
  });

  document.querySelectorAll('[data-sleeve]').forEach(sleeve => {
    const buttons = [...sleeve.querySelectorAll('[data-side]')];
    const note = sleeve.querySelector('[data-side-note]');
    const disc = sleeve.querySelector('.sleeve-disc');
    sleeve.querySelector('.sleeve-sides').hidden = false;
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(side => side.setAttribute('aria-pressed', String(button === side)));
      note.textContent = button.dataset.sideNote;
      disc.style.setProperty('--side-turn', button.dataset.side === 'b' ? '180deg' : '0deg');
    }));
  });

  if (!supportsDialog || !document.querySelector('[data-buy-form]')) return;
  let tray;
  document.addEventListener('storefront:bag-added', event => {
    const {imagePath, alt, title, quantity, choice, price, bagLink} = event.detail;
    if (!tray) {
      tray = buildDialog('bag-dialog', 'Added to your bag', 'Close');
      tray.panel = node('div', 'bag-panel');
      tray.dialog.append(tray.panel);
    }
    const item = node('div', 'bag-confirmed-item');
    const image = node('img');
    image.src = imagePath;
    image.alt = alt;
    const copy = node('div');
    copy.append(node('strong', '', title));
    if (choice) copy.append(node('p', '', choice));
    copy.append(node('p', '', 'Quantity ' + quantity + ' · ' + price));
    item.append(image, copy);
    const actions = node('div', 'bag-actions');
    const openBag = node('a', 'pill', 'View bag');
    openBag.href = bagLink;
    const resume = node('button', 'text-action', 'Keep browsing');
    resume.type = 'button';
    resume.addEventListener('click', () => tray.dialog.close());
    actions.append(openBag, resume);
    tray.panel.replaceChildren(item, actions);
    tray.dialog.showModal();
    tray.close.focus();
  });
})();
