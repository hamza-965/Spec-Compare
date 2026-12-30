(() => {
  'use strict';
  // ISO 3166-1 country codes. The selector is a preference, not a shipping guarantee.
  const codes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
  const regionNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], {type:'region'}) : null;
  const regions = codes.map(code => [code, regionNames?.of(code) || code]).sort((a,b) => a[1].localeCompare(b[1], 'en'));
  const config = window.SpecCompareRevenueConfig || {};
  let market = 'WW';
  try { const code = new Intl.Locale(navigator.language).region; if (codes.includes(code)) market = code; } catch (_) {}
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  function affiliateAvailable() {
    return !Array.isArray(config.excludedAffiliateRegions) || !config.excludedAffiliateRegions.includes(market);
  }
  const accessories = [['Cases','case'], ['Screen protectors','screen protector'], ['Chargers','charger'], ['Power banks','power bank']];
  function accessoryUrl(device, term) {
    const destination = 'https://www.aliexpress.com/wholesale?SearchText=' + encodeURIComponent(device.name + ' ' + term);
    const base = config.affiliateSearchBase;
    const paid = affiliateAvailable() && typeof base === 'string' && /^https:\/\/rzekl\.com\/g\/[a-z0-9]+\/$/.test(base);
    return {url: paid ? base + '?ulp=' + encodeURIComponent(destination) : destination, paid};
  }
  function phoneUrl(device) {
    if (/^iPhone\b/i.test(device.name)) return ['Apple iPhone store','https://www.apple.com/shop/buy-iphone'];
    const source = device.sourceUrl || device.source;
    try { if (new URL(source).protocol === 'https:') return ['Product information',source]; } catch (_) {}
    return ['Find official stores','https://www.google.com/search?q=' + encodeURIComponent(device.name + ' official store')];
  }
  function link(label, url, paid, context) {
    const a = make('a', label + ' ↗', 'shop-link');
    a.href = url; a.target = '_blank'; a.rel = paid ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer';
    a.setAttribute('aria-label', label + (context ? ' for ' + context : '') + ' (opens in a new tab)');
    return a;
  }
  function mount(root, devices) {
    if (!root) return;
    if (devices.length !== 2 || devices.some(d => !d || !d.id || !d.name)) { root.hidden = true; return; }
    root.hidden = false;
    const key = devices.map(d => d.id).join('|');
    if (root.dataset.shopPair === key) return;
    root.dataset.shopPair = key; root.replaceChildren(); root.classList.add('shop-panel');
    const header = make('div', '', 'shop-header'), copy = make('div');
    copy.append(make('div', 'BUYING TOOLS', 'shop-kicker'), make('h2', 'Phones & accessories'), make('p', 'Explore phones and useful extras for each model.', 'shop-intro'));
    const label = make('label', '', 'shop-market'), select = make('select');
    label.append(make('span', 'Shopping region'));
    for (const [code, name] of [['WW','Worldwide / other'], ...regions]) {
      const option = make('option', name); option.value = code; select.append(option);
    }
    select.value = market; label.append(select); header.append(copy, label); root.append(header);
    const disclosure = make('p', '', 'shop-disclosure'), cards = make('div', '', 'shop-cards');
    function draw() {
      cards.replaceChildren();
      let paid = false;
      for (const device of devices) {
        const card = make('article', '', 'shop-card'); card.append(make('h3', device.name));
        const [label, url] = phoneUrl(device);
        card.append(link(label, url, false), make('div','ACCESSORIES ON ALIEXPRESS','shop-accessory-label'));
        const choices = make('div','','shop-accessories');
        for (const [name, term] of accessories) {
          const result = accessoryUrl(device, term); paid ||= result.paid;
          choices.append(link(name, result.url, result.paid, device.name));
        }
        card.append(choices);
        cards.append(card);
      }
      disclosure.textContent = (paid ? 'Accessory links may earn SpecCompare a commission. ' : '') + 'Check model fit, charging standards and delivery before buying.';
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
    renderAll = function () { previous(); mount(document.getElementById('shopPlacement'), [byId(state.a), byId(state.b)]); };
    renderAll();
  }
})();
