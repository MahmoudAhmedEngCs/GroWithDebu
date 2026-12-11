(() => {
  'use strict';
  const key = document.body.dataset.store;
  const studies = {
    night: { name: 'Night Circuit', source: 'Trapstar London',
      browse: 'The drop', journal: 'After dark', lead: 'Out after<br>hours.', copy: 'Cold-weather streetwear for the city after closing.',
      short: 'A study in London drop culture and quick decisions. Start with a coat, find your size and see how a small release can feel like an event.',
      label: 'Night release', alt: 'Two models in black outerwear under red light in a concrete car park', featured: 4 },
    kerb: { name: 'Kerb Radio', source: 'Palace Skateboards',
      browse: 'The rack', journal: 'Zine', lead: 'Take it<br>outside.', copy: 'Fleece, shells and denim from the UK skate rack.',
      short: 'The rack moves between the skate spot and the corner shop. Phone-sized cards give each jacket a frame, while the ticker gives the page the rhythm of a zine.',
      label: 'The outerwear issue', alt: 'A skater in cobalt blue riding a concrete ramp in late-afternoon sunlight', featured: 4 },
    field: { name: 'Field Study', source: 'Maharishi',
      browse: 'The collection', journal: 'Field notes', lead: 'Utility in<br><em>the open.</em>', copy: 'An edit of field jackets, loose trousers and textured layers.',
      short: 'Clothes built around layering, movement and the way a fabric wears. Look through the alternate frames to see the cut and construction up close.',
      label: 'The utility edit', alt: 'A model in an olive field jacket standing in a windswept field of dry reeds', featured: 3 },
  };
  const productNotes = {
    'irongate-puffer-jacket': 'A hooded puffer with broad quilted sections and a structured silhouette.',
    'irongate-translucent-puffer-jacket': 'A hooded puffer with a translucent outer shell and visible quilting.',
    'irongate-diamond-puffer-jacket': 'Diamond-shaped quilting gives this hooded puffer its raised surface.',
    'irongate-panel-puffer-jacket': 'Panel construction breaks up the shape of this hooded puffer.',
    'irongate-t-puffer-gilet': 'A sleeveless insulated layer to wear over a sweatshirt or base layer.',
    'marvel-trapstar-spider-man-box-t-shirt': 'A crew-neck graphic tee from the Spider-Man collaboration.',
    'marvel-trapstar-spider-man-football': 'A football top with collaborative Spider-Man graphics.',
    'marvel-trapstar-punisher-box-t-shirt': 'A graphic tee built around the Punisher artwork.',
    'trispeed-3000-x-the-punisher-trainer': 'A black and white Trispeed 3000 trainer from the Punisher collaboration.',
    'iot2u1phqdvk': 'A blue cycling jacket from the On Ya Bike range. The alternate views show the back and graphic details.',
    'k7fo3kfm9ql4': 'A dark green reversible fleece with two wearable faces. Compare both sides in the gallery.',
    'sw6zm5r3wjlz': 'A black Recon jacket. Look through the alternate frames for its pocket and panel placement.',
    'fwkg0hxiwrl8': 'An army-olive ripstop jacket with a roomy silhouette.',
    '9kj1wfokai0x': 'Mid-indigo denim with contrasting stitchwork.',
    'h6tkur1gly9u': 'A white denim jacket with Biko Biro artwork.',
    'klwdxq5ro1cq': 'A bright green Polartec fleece jacket from the Legacy range.',
    'fb8dp0jb7pis': 'A dark brown Transport jacket, shown flat and on-body.',
    't5uv1lgh9f4u': 'A Polartec Force jacket with an all-over digital camouflage pattern.',
    '7714-travis-m65-field-jacket-and-liner-olive': 'A Japanese satin M65 with a removable camouflage fleece lining.',
    '7715-upcycled-asym-n2b-parka-navy': 'An asymmetric hooded parka assembled from repurposed military surplus.',
    '7728-world-tour-map-sukajan-jacket-black': 'A reversible black tour jacket with embroidered details across the chest and sleeves.',
    '7181-m-a-f-dragon-loose-snopants-black': 'Loose black Snopants with dragon embroidery and an adjustable silhouette.',
    '7691-a2-monk-flight-jacket-black-red': 'A wrap-front interpretation of the A-2 deck jacket.',
    '7697-kimono-sleeve-hemp-hooded-sweat-black': 'A roomy hooded sweatshirt with dropped shoulders and layered sleeves.',
    '7727-original-dragon-7-pocket-jeans-black': 'Loose, straight-cut seven-pocket jeans in Japanese hemp-cotton denim.',
    '7725-upcycled-m60-camo-cargo-pants-navy': 'Loose cargo trousers with upcycled surplus panels and textured fabric.',
    '7713-thai-elephant-long-m65-olive': 'An elongated M65 in olive Japanese slub satin.',
  };
  const config = studies[key];
  const products = window.STREETWEAR_CATALOG[key];
  const productById = new Map(products.map(product => [product.id, product]));
  const currency = new Intl.NumberFormat('en-GB', {style:'currency',currency:'GBP',maximumFractionDigits:2});
  const format = value => currency.format(value).replace(/\.00$/, '');
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const home = `${key}.html`;
  const catalog = `${home}?view=shop`;
  const productURL = product => `${home}?product=${encodeURIComponent(product.id)}`;
  const img = (src, alt, attrs = '') => `<img src="${escape(src)}" alt="${escape(alt)}" ${attrs}>`;
  const heroImage = `assets/${key}.webp`;
  const link = (destination, label, cls = '') => `<a class="${cls}" href="${escape(destination)}">${label}</a>`;
  const storageKey = `streetwear-bag-${key}-1`;
  let bag = readBag();
  const params = new URLSearchParams(location.search);
  const product = productById.get(params.get('product'));
  const shop = params.get('view') === 'shop';
  const hasMissingProduct = params.has('product') && !product;

  function readBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(saved) ? saved.filter(line => line && productById.has(line.id) && typeof line.size === 'string' && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 20) : [];
    } catch {
      return [];
    }
  }

  function storeBag() {
    try { localStorage.setItem(storageKey, JSON.stringify(bag)); } catch { /* Allow the session bag when storage is unavailable. */ }
  }

  function header() {
    return `
    <a href="#main" class="skip">Skip to content</a>
    <header class="site-header">
      <a class="logotype" href="${home}"><i aria-hidden="true"></i>${config.name}</a>
      <nav aria-label="Main navigation"><a href="../index.html">Portfolio</a>
        ${link(catalog,config.browse)}${link(home + '#journal',config.journal)}${link(catalog + '#find','Search')}
      </nav>
      <button type="button" class="bag-trigger" data-open-bag>Bag <span id="bag-count">0</span></button>
    </header>`;
  }

  function footer() {
    return `<footer class="footer wrap">
      <p>A GROW WITH DEBU portfolio project. Product photography and reference listings from ${config.source}.</p>
      <a href="../index.html">GROW WITH DEBU</a>
    </footer>`;
  }

  function card(p) {
    const href = productURL(p);
    return `<article class="card">
      <a href="${href}" class="card-photo" aria-label="View ${escape(p.name)}">
        ${img(p.images[0],p.name,'loading="lazy" decoding="async"')}
        ${p.images[1] ? img(p.images[1],'','class="alternate" loading="lazy" decoding="async"') : ''}
      </a>
      <div class="card-body"><h3>${link(href,escape(p.name))}</h3><span class="cost">${format(p.price)}</span><span class="type">${escape(p.category)}</span></div>
    </article>`;
  }

  function hero() {
    const content = `<div class="hero-content">
      <p class="mono ${key === 'kerb' ? 'issue' : ''}">${config.label}</p>
      <h1 class="hero-title">${config.lead}</h1>
      <p class="hero-copy">${config.copy}</p>
      ${link(catalog, config.browse + ' <span aria-hidden="true">↗</span>', 'button')}
    </div>`;
    const image = img(heroImage, config.alt, 'width="1536" height="1024" fetchpriority="high"');
    if (key === 'night') return `<section class="night-hero">${content}
      <figure class="night-stage">${image}
        <figcaption><span class="mono" id="scene-count">Campaign 1 / 2</span><button type="button" class="scene-button" data-scene aria-label="Next campaign image">→</button></figcaption>
      </figure></section>`;
    if (key === 'kerb') {
      const tape = '<span>KERB RADIO / THE OUTERWEAR ISSUE</span><span>FLEECE / SHELLS / DENIM</span>';
      return `<section class="kerb-hero">${content}<figure class="k-picture">${image}<figcaption class="mono">Kerb Radio / On location</figcaption></figure></section>
        <div class="crawl"><div><p aria-hidden="true">${tape.repeat(4)}</p></div><button type="button" data-tape aria-label="Pause ticker" aria-pressed="false">Ⅱ</button></div>`;
    }
    return `<section class="field-hero">${content}<figure class="field-take">${image}<figcaption class="mono">Field study / Coastal grassland</figcaption></figure></section>
      <div class="folio wrap mono">${['Outerwear','Trousers','Layers'].map(group => link(catalog + '&category=' + encodeURIComponent(group),group + ' ↗')).join('')}</div>`;
  }

  function journal() {
    if (key === 'night') {
      return `<section class="notebook wrap" id="journal"><section>
        <p class="mono underline">After-hours editorial</p><h2 class="section-title">After dark.</h2><p>${config.short}</p>
        ${link(catalog,'See the full drop','text-link')}
      </section><figure>${img(heroImage,config.alt,'loading="lazy"')}</figure></section>`;
    }
    if (key === 'kerb') {
      return `<section class="notebook wrap" id="journal"><figure>${img(heroImage,config.alt,'loading="lazy"')}</figure><section>
        <p class="mono">Kerb Radio / Zine</p><h2 class="section-title">Off the rack.</h2><p>${config.short}</p>
        ${link(catalog + '&category=Fleece','Browse fleece','text-link')}
      </section></section>`;
    }
    return `<section class="notebook wrap" id="journal"><figure>${img(heroImage,config.alt,'loading="lazy"')}</figure>
      <section><p class="mono">Field notes</p><h2 class="section-title">A closer look.</h2><p>${config.short}</p>
        <details><summary>Outer layers</summary><p>Explore the parka and field-jacket silhouettes in the collection.</p>${link(catalog + '&category=Outerwear','Browse outerwear','text-link')}</details>
        <details><summary>Room to move</summary><p>Loose trousers and cargos shown in multiple views where available.</p>${link(catalog + '&category=Trousers','Browse trousers','text-link')}</details>
      </section></section>`;
  }

  function homePage() {
    const headlines = {night:'On release',kerb:'Fresh on the rack',field:'The utility edit'};
    return `<main id="main">${hero()}<section class="wrap section" aria-labelledby="featured">
      <div class="shelf-head"><h2 class="section-title" id="featured">${headlines[key]}</h2>${link(catalog,'View all','text-link')}</div>
      <div class="grid">${products.slice(0, config.featured).map(card).join('')}</div>
    </section>${journal()}</main>`;
  }

  function catalogPage() {
    const categories = [...new Set(products.map(p => p.category))];
    return `<main class="wrap catalog-page" id="main">
      <div class="crumbs">${link(home,config.name)} / ${config.browse}</div>
      <div class="catalog-intro"><h1 class="section-title">${config.browse}</h1><p>${config.copy}</p></div>
      <div class="catalog-tools">
        <div class="filters" aria-label="Filter by category">${['All',...categories].map(cat => `<button type="button" data-category="${escape(cat)}" aria-pressed="false">${escape(cat)}</button>`).join('')}</div>
        <div class="tools-right">
          <input class="control" id="find" type="search" autocomplete="off" aria-label="Search products" placeholder="Search the collection">
          <select class="control" id="sort" aria-label="Sort products"><option value="featured">Featured</option><option value="ascending">Price: low to high</option><option value="descending">Price: high to low</option></select>
        </div>
      </div>
      <p class="result-count mono" id="result-count" aria-live="polite"></p>
      <div class="grid" id="results"></div>
      <p class="empty" id="no-results" hidden>No products match. Try changing the search or category.</p>
    </main>`;
  }

  function detailPage(p) {
    const sampleSizes = p.category === 'Footwear' ? ['UK 7','UK 8','UK 9','UK 10','UK 11'] : ['S','M','L','XL'];
    const sizes = p.sizes.length ? p.sizes : sampleSizes;
    return `<main class="wrap product-page" id="main">
      <div class="crumbs">${link(home,config.name)} / ${link(catalog,config.browse)} / ${escape(p.name)}</div>
      <div class="product-layout">
        <figure class="gallery">
          ${img(p.images[0],p.name,'id="gallery-image" fetchpriority="high"')}
          ${p.images.length > 1 ? `<div class="gallery-nav" aria-label="Product images"><button type="button" class="icon-button" data-gallery-step="-1" aria-label="Previous product image">←</button>
            ${p.images.map((src,i) => `<button type="button" class="gallery-thumb" data-gallery-index="${i}" aria-label="Product image ${i+1}" aria-pressed="${i===0}">${img(src,'','loading="lazy"')}</button>`).join('')}
            <button type="button" class="icon-button" data-gallery-step="1" aria-label="Next product image">→</button>
          </div>` : ''}
        </figure>
        <section class="product-info">
          <p class="category mono">${escape(p.category)} / ${config.source}</p>
          <h1 class="section-title">${escape(p.name)}</h1>
          <p class="ref-price" aria-label="Reference price">${format(p.price)}</p>
          <p>${escape(productNotes[p.id] || p.category + " from the " + config.source + " edit.")}</p>
          <form id="add-form" class="add-form">
            <fieldset class="variants"><legend>${p.sizes.length ? 'Choose a size' : 'Choose a size'}</legend>
              ${sizes.map(size => `<label class="size-choice"><input type="radio" required name="size" value="${escape(size)}"><span>${escape(size)}</span></label>`).join('')}
            </fieldset>
            <button type="submit" class="button">Add to bag</button>
          </form>
          <details><summary>About this listing</summary><p>Photography and reference information from ${config.source}.</p></details>
        </section>
      </div></main>`;
  }

  function bagMarkup() {
    return `<dialog class="bag" aria-labelledby="bag-heading">
      <div class="bag-head"><h2 id="bag-heading">Your bag</h2><button type="button" class="icon-button" data-close-bag aria-label="Close bag">×</button></div>
      <div class="bag-items"></div>
      <div class="bag-tail"><div class="total"><span>Subtotal</span><strong id="subtotal"></strong></div><p>Your bag is saved for this portfolio visit.</p></div>
    </dialog>`;
  }

  function renderBag() {
    document.getElementById('bag-count').textContent = bag.reduce((sum, line) => sum + line.quantity, 0);
    const content = document.querySelector('.bag-items');
    content.innerHTML = bag.length ? bag.map((line,i) => {
      const p = productById.get(line.id);
      return `<article class="bag-entry">${img(p.images[0],'','loading="lazy"')}
      <div><h3>${link(productURL(p),escape(p.name))}</h3><p>Size ${escape(line.size)}</p>
        <div class="quantity"><button type="button" data-line="${i}" data-delta="-1" aria-label="Decrease quantity of ${escape(p.name)}">−</button><span>${line.quantity}</span><button type="button" data-line="${i}" data-delta="1" aria-label="Increase quantity of ${escape(p.name)}" ${line.quantity>=20?'disabled':''}>+</button></div>
      </div><strong>${format(line.quantity*p.price)}</strong></article>`;
    }).join('') : '<p class="bag-empty">Your bag is empty.</p>';
    document.getElementById('subtotal').textContent = format(bag.reduce((sum, line) => sum + line.quantity * productById.get(line.id).price, 0));
  }

  const page = hasMissingProduct ? `<main id="main" class="wrap section"><h1 class="section-title">Product unavailable</h1>${link(catalog,'Browse the collection','text-link')}</main>`
    : product ? detailPage(product) : shop ? catalogPage() : homePage();
  document.getElementById('site').innerHTML = header() + page + footer() + bagMarkup();
  if (product) document.title = `${product.name} | ${config.name}`;
  else if (shop) document.title = `${config.browse} | ${config.name}`;
  if (!product && !shop && location.hash === '#journal') document.getElementById('journal')?.scrollIntoView();

  function wireBag() {
    const dialog = document.querySelector('.bag');
    const trigger = document.querySelector('[data-open-bag]');
    const close = dialog.querySelector('[data-close-bag]');
    let priorFocus;
    const open = () => {
      priorFocus = document.activeElement;
      dialog.showModal();
      close.focus();
    };
    trigger.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (priorFocus instanceof HTMLElement && priorFocus.isConnected) priorFocus.focus();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right) dialog.close();
      }
      const adjuster = event.target.closest('[data-delta]');
      if (!adjuster) return;
      const index = Number(adjuster.dataset.line);
      const line = bag[index];
      if (!line) return;
      line.quantity = Math.min(20,line.quantity + Number(adjuster.dataset.delta));
      if (line.quantity < 1) bag.splice(index,1);
      storeBag();
      renderBag();
      const replacement = [...dialog.querySelectorAll('[data-delta]:enabled')].find(
        btn => btn.dataset.line === adjuster.dataset.line && btn.dataset.delta === adjuster.dataset.delta);
      (replacement || close).focus();
    });
    document.getElementById('add-form')?.addEventListener('submit', event => {
      event.preventDefault();
      const size = new FormData(event.target).get('size');
      if (!size) return;
      const line = bag.find(row => row.id === product.id && row.size === size);
      if (line) line.quantity = Math.min(20,line.quantity + 1);
      else bag.push({id:product.id,size,quantity:1});
      storeBag();
      renderBag();
      open();
    });
    renderBag();
  }

  function wireCatalog() {
    const filters = [...document.querySelectorAll('[data-category]')];
    const search = document.getElementById('find');
    const sort = document.getElementById('sort');
    let active = filters.some(btn => btn.dataset.category === params.get('category')) ? params.get('category') : 'All';
    function render() {
      const query = search.value.trim().toLowerCase();
      const rows = products.filter(p => (active === 'All' || p.category === active) && `${p.name} ${p.category}`.toLowerCase().includes(query));
      if (sort.value !== 'featured') rows.sort((a,b) => (a.price-b.price) * (sort.value === 'ascending' ? 1 : -1));
      filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.category === active)));
      document.getElementById('results').innerHTML = rows.map(card).join('');
      document.getElementById('result-count').textContent = `${rows.length} product${rows.length===1?'':'s'}`;
      document.getElementById('no-results').hidden = rows.length !== 0;
    }
    filters.forEach(btn => btn.addEventListener('click', () => {
      active = btn.dataset.category;
      const url = new URL(location.href);
      if (active === 'All') url.searchParams.delete('category');
      else url.searchParams.set('category',active);
      try { history.replaceState(null,'',url); } catch { /* Filtering works in local-file previews. */ }
      render();
    }));
    search.addEventListener('input',render);
    sort.addEventListener('change',render);
    render();
    if (location.hash === '#find') search.focus();
  }

  function wireGallery() {
    const image = document.getElementById('gallery-image');
    const thumbs = [...document.querySelectorAll('[data-gallery-index]')];
    let active = 0;
    const show = index => {
      active = (index + product.images.length) % product.images.length;
      image.src = product.images[active];
      image.alt = `${product.name}, view ${active+1} of ${product.images.length}`;
      image.classList.remove('swap');
      requestAnimationFrame(() => requestAnimationFrame(() => image.classList.add('swap')));
      thumbs.forEach((button,i) => button.setAttribute('aria-pressed', String(i===active)));
    };
    thumbs.forEach((btn,i) => btn.addEventListener('click',() => show(i)));
    document.querySelectorAll('[data-gallery-step]').forEach(btn => btn.addEventListener('click', () => show(active + Number(btn.dataset.galleryStep))));
  }

  function wireCampaign() {
    const scene = document.querySelector('[data-scene]');
    if (scene) {
      const photo = document.querySelector('.night-stage img');
      photo.classList.add('swap');
      photo.addEventListener('animationend', () => photo.classList.remove('swap'));
      let alternate = false;
      scene.addEventListener('click', () => {
        alternate = !alternate;
        photo.src = alternate ? products[0].images[0] : heroImage;
        photo.alt = alternate ? products[0].name : config.alt;
        document.getElementById('scene-count').textContent = alternate ? 'Campaign 2 / 2' : 'Campaign 1 / 2';
        photo.classList.add('swap');
      });
    }
    const ticker = document.querySelector('[data-tape]');
    if (ticker) {
      const tape = document.querySelector('.crawl p');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ticker.hidden = true;
        return;
      }
      ticker.addEventListener('click',() => {
        const paused = tape.classList.toggle('paused');
        ticker.textContent = paused ? '▶' : 'Ⅱ';
        ticker.setAttribute('aria-label',paused ? 'Play ticker' : 'Pause ticker');
        ticker.setAttribute('aria-pressed',String(paused));
      });
    }
  }

  wireBag();
  if (shop) wireCatalog();
  if (product) wireGallery();
  if (!product && !shop) wireCampaign();
})();
