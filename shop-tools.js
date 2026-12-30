(() => {
  'use strict';
  const markets = {
    US: { name: 'United States', retailer: 'Amazon', search: 'https://www.amazon.com/s?k=' },
    GB: { name: 'United Kingdom', retailer: 'Amazon UK', search: 'https://www.amazon.co.uk/s?k=' },
    CA: { name: 'Canada', retailer: 'Amazon Canada', search: 'https://www.amazon.ca/s?k=' },
    AU: { name: 'Australia', retailer: 'Amazon Australia', search: 'https://www.amazon.com.au/s?k=' },
    IN: { name: 'India', retailer: 'Amazon India', search: 'https://www.amazon.in/s?k=' },
    AE: { name: 'United Arab Emirates', retailer: 'Amazon UAE', search: 'https://www.amazon.ae/s?k=' },
    PK: { name: 'Pakistan', retailer: 'Daraz', search: 'https://www.daraz.pk/catalog/?q=' }
  };
  const config = window.SpecCompareRevenueConfig || {};
  let market = '';
  try { market = new Intl.Locale(navigator.language).region || ''; } catch (_) {}
  if (!markets[market]) market = '';
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  function partnerLinks(id) {
    const list = config.affiliateLinks?.[market]?.[id];
    return Array.isArray(list) ? list.filter(item => {
      try { return typeof item.retailer === 'string' && item.retailer.trim() && new URL(item.url).protocol === 'https:'; }
      catch (_) { return false; }
    }).slice(0, 3) : [];
  }
  function retailerLink(label, url, paid) {
    const a = make('a', label + ' ↗', 'shop-link');
    a.href = url; a.target = '_blank';
    a.rel = paid ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer';
    a.setAttribute('aria-label', label + ' (opens in a new tab)');
    return a;
  }
  function mount(root, devices) {
    if (!root) return;
    if (devices.length !== 2 || devices.some(d => !d || !d.id || !d.name)) { root.hidden = true; return; }
    root.hidden = false;
    const key = devices.map(d => d.id).join('|');
    if (root.dataset.shopPair === key) return;
    root.dataset.shopPair = key;
    root.replaceChildren();
    root.classList.add('shop-panel');
    const header = make('div', '', 'shop-header');
    const copy = make('div');
    copy.append(make('div', 'BUYING TOOLS', 'shop-kicker'), make('h2', 'Where to buy'));
    copy.append(make('p', 'Check availability and prices directly with retailers.', 'shop-intro'));
    const label = make('label', '', 'shop-market');
    label.append(make('span', 'Shopping region'));
    const select = make('select');
    const choose = make('option', 'Select a region'); choose.value = ''; select.append(choose);
    for (const [code, entry] of Object.entries(markets)) {
      const option = make('option', entry.name); option.value = code; select.append(option);
    }
    select.value = market; label.append(select); header.append(copy, label); root.append(header);
    const cards = make('div', '', 'shop-cards');
    const disclosure = make('p', '', 'shop-disclosure');
    function draw() {
      cards.replaceChildren();
      let paid = false;
      for (const device of devices) {
        const card = make('article', '', 'shop-card');
        card.append(make('h3', device.name));
        if (!market) card.append(make('p', 'Select a region to see retailer links.'));
        else {
          const partners = partnerLinks(device.id);
          if (partners.length) {
            paid = true;
            for (const p of partners) card.append(retailerLink('Check at ' + p.retailer, p.url, true));
          } else {
            const store = markets[market];
            card.append(retailerLink('Search ' + store.retailer, store.search + encodeURIComponent(device.name), false));
            card.append(make('p', 'Search results may include accessories or other variants.'));
          }
        }
        cards.append(card);
      }
      disclosure.textContent = paid
        ? 'Some links are affiliate links. SpecCompare may earn a commission if you buy through them. Retailers set prices and availability.'
        : 'Retailer searches open in a new tab. Prices and availability are set by the retailer.';
    }
    select.addEventListener('change', () => { market = select.value; draw(); });
    root.append(disclosure, cards); draw();
  }
  window.SpecCompareShopping = { mount };
  for (const root of document.querySelectorAll('[data-shop-devices]')) {
    try { mount(root, JSON.parse(root.dataset.shopDevices)); } catch (_) { root.hidden = true; }
  }
  if (typeof renderAll === 'function' && typeof byId === 'function' && typeof state !== 'undefined') {
    const previous = renderAll;
    renderAll = function () {
      previous();
      mount(document.getElementById('shopPlacement'), [byId(state.a), byId(state.b)]);
    };
    renderAll();
  }
})();
