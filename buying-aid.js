(() => {
  const section = document.createElement('section');
  section.className = 'section buying-aid';
  section.setAttribute('aria-labelledby', 'aid-title');
  section.innerHTML = `
    <div class="aid-kicker">INTERACTIVE BUYING GUIDE</div>
    <h2 id="aid-title">Which fits your priorities?</h2>
    <p class="aid-intro">Explore the listed differences for your selected devices. Figures may vary by region.</p>
    <div class="aid-options" role="group" aria-label="Buying priority"></div>
    <div class="aid-visual" aria-hidden="true"></div>
    <div class="aid-result" aria-live="polite"></div>
    <details class="aid-cost"><summary>Compare your actual prices</summary>
      <p>Enter the prices you can buy these devices for, in the same currency. Prices stay in this page.</p>
      <div class="aid-inputs"><label><span class="aid-label-a"></span><input class="aid-price-a" type="number" min="0" step="any" placeholder="Price"></label>
      <label><span class="aid-label-b"></span><input class="aid-price-b" type="number" min="0" step="any" placeholder="Price"></label></div>
      <p class="aid-cost-result" aria-live="polite"></p>
    </details>`;
  document.getElementById('verdictSection').before(section);
  const priorities = [['size','Screen size'],['weight','Portability'],['battery','Battery capacity'],['camera','Camera']];
  let priority = 'size', pair = '';
  const q = s => section.querySelector(s);
  const el = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
  const num = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
  function prices() {
    const a = q('.aid-price-a'), b = q('.aid-price-b'), out = q('.aid-cost-result');
    if (!a.value || !b.value || !a.validity.valid || !b.validity.valid) { out.textContent = 'Enter both prices to see the difference.'; return; }
    const delta = Math.abs(Number(a.value) - Number(b.value));
    out.textContent = delta === 0 ? 'Both prices are equal.' : (Number(a.value) < Number(b.value) ? q('.aid-label-a').textContent : q('.aid-label-b').textContent) + ' costs ' + delta.toLocaleString(undefined,{maximumFractionDigits:2}) + ' less in your entered currency.';
  }
  function draw(a,b) {
    const visual = q('.aid-visual'), result = q('.aid-result');
    visual.replaceChildren(); result.replaceChildren();
    const field = priority === 'size' ? 'screen' : priority === 'weight' ? 'weight' : priority === 'battery' ? 'battery' : null;
    const unit = priority === 'size' ? 'in' : priority === 'weight' ? 'g' : 'mAh';
    if (field) {
      const max = Math.max(num(a[field]) ? a[field] : 0, num(b[field]) ? b[field] : 0);
      for (const [d, cls] of [[a,'a'],[b,'b']]) {
        const item = document.createElement('div'); item.className = 'aid-meter ' + cls;
        item.append(el('strong',d.name));
        const track = document.createElement('div'); track.className = 'aid-track';
        const fill = document.createElement('div'); fill.className = 'aid-fill';
        fill.style.width = (max && num(d[field]) ? d[field] / max * 100 : 0) + '%';
        track.append(fill); item.append(track,el('span',num(d[field]) ? d[field] + ' ' + unit : 'Not listed')); visual.append(item);
      }
      let note = 'A larger screen can help with reading and video. Diagonal size does not describe the full device dimensions.';
      if (priority === 'weight') note = 'Lower weight can make carrying a device easier. Width, thickness and case weight also matter.';
      if (priority === 'battery') note = 'Capacity in mAh does not predict runtime on its own. Display, chipset, signal and workload affect battery life.';
      result.append(el('p',note));
    } else {
      for (const d of [a,b]) {
        const item = el('p',d.name + ' · ' + (d.camMain || 'Camera details not listed'));
        visual.append(item);
      }
      result.append(el('p','Camera specifications describe hardware. Image processing, lighting and stabilization also affect the result. Compare samples at the focal lengths you use.'));
    }
  }
  function renderAid() {
    const a = byId(state.a), b = byId(state.b);
    if (!a || !b) return;
    const key = state.a + '|' + state.b;
    if (pair !== key) { pair = key; q('.aid-price-a').value = ''; q('.aid-price-b').value = ''; }
    q('.aid-label-a').textContent = a.name; q('.aid-label-b').textContent = b.name;
    draw(a,b); prices();
  }
  for (const [id,label] of priorities) {
    const button = el('button',label); button.type = 'button'; button.setAttribute('aria-pressed',String(id === priority));
    button.addEventListener('click',() => {
      priority = id;
      for (const btn of q('.aid-options').children) btn.setAttribute('aria-pressed',String(btn === button));
      renderAid();
    });
    q('.aid-options').append(button);
  }
  q('.aid-cost').addEventListener('input',prices);
  const previousRender = renderAll;
  renderAll = function() { previousRender(); renderAid(); };
  renderAid();
})();
