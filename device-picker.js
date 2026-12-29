(() => {
  const normalize = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
  function closeAll(except) {
    document.querySelectorAll('.inline-picker').forEach(panel => {
      if (panel === except) return;
      panel.hidden = true;
      panel.closest('.picker-card')?.querySelector('.change-device')?.setAttribute('aria-expanded','false');
    });
  }
  function mount(side) {
    const card = document.getElementById(side === 'a' ? 'pickA' : 'pickB');
    const old = card.querySelector('.picker-change');
    if (!old) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'change-device';
    toggle.innerHTML = '<span class="change-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/></svg></span><span class="change-label">Change device</span>';
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls','inlinePicker'+side);
    old.replaceWith(toggle);
    const panel = document.createElement('div');
    panel.className = 'inline-picker';
    panel.id = 'inlinePicker'+side;
      panel.hidden = true;
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Search model, brand or year';
    input.setAttribute('aria-label','Search device '+side.toUpperCase());
    input.setAttribute('role','combobox');
    input.setAttribute('aria-autocomplete','list');
    input.setAttribute('aria-expanded','false');
    input.setAttribute('aria-controls','inlineResults'+side);
    const list = document.createElement('div');
    list.id = 'inlineResults'+side;
    list.className = 'inline-results';
    list.setAttribute('role','listbox');
    const filters = document.createElement('div');
    filters.className = 'catalog-filters';
    const category = document.createElement('select');
    category.setAttribute('aria-label','Device category');
    [['all','All devices'],['phone','Phones'],['tablet','Tablets']].forEach(([v,t])=>category.add(new Option(t,v)));
    const brand = document.createElement('select');
    brand.setAttribute('aria-label','Device brand');
    brand.add(new Option('All brands','all'));
    [...new Set(DEVICES.map(d=>d.brand))].sort().forEach(b=>brand.add(new Option(b,b)));
    filters.append(category,brand);
    const count = document.createElement('p');
    count.className = 'catalog-count';
    count.setAttribute('aria-live','polite');
    const quick = document.createElement('div');
    quick.className = 'brand-quick';
    quick.setAttribute('role','group');
    quick.setAttribute('aria-label','Quick brand filters');
    const quickButtons = [];
    ['All','Apple','Samsung','Huawei','Google','OnePlus','Xiaomi'].forEach(label=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.className = 'brand-chip';
      btn.setAttribute('aria-pressed',String(label==='All'));
      btn.addEventListener('click',()=>{
        brand.value = label==='All' ? 'all' : label;
        search();
      });
      quickButtons.push([label,btn]);
      quick.append(btn);
    });
    panel.append(input,quick,filters,count,list);
    card.append(panel);
    let results = [], active = -1;
    function select(device) {
      state[side] = device.id;
      renderAll();
      document.getElementById(side === 'a' ? 'pickA' : 'pickB').querySelector('.change-device')?.focus({preventScroll:true});
    }
    function highlight() {
      [...list.children].forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
      if(active>=0) {
        input.setAttribute('aria-activedescendant',list.children[active].id);
        list.children[active].scrollIntoView({block:'nearest'});
      } else input.removeAttribute('aria-activedescendant');
    }
    function search() {
      const words = normalize(input.value).split(' ').filter(Boolean);
      results = DEVICES.filter(d =>
        (category.value === 'all' || d.cat === category.value) &&
        (brand.value === 'all' || d.brand === brand.value) &&
        words.every(w=>normalize([d.name,d.brand,d.chip,d.year].join(' ')).includes(w))
      );
      count.textContent = results.length + ' matching devices';
      quickButtons.forEach(([label,btn])=>btn.setAttribute('aria-pressed',String((label==='All'?'all':label)===brand.value)));
      active = -1;
      list.replaceChildren();
      input.removeAttribute('aria-activedescendant');
      input.setAttribute('aria-expanded','true');
      if (!results.length) {
        const empty = document.createElement('p');
        empty.className = 'inline-empty';
        empty.textContent = 'No matching devices. Try another search.';
        list.append(empty);
      }
      results.forEach((d,i)=>{
        const option = document.createElement('button');
        option.type = 'button';
        option.id = 'inlineOption'+side+i;
        option.className = 'inline-option';
        option.setAttribute('role','option');
        option.setAttribute('aria-selected','false');
        const name = document.createElement('strong');
        name.textContent = d.name;
        const meta = document.createElement('span');
        meta.textContent = d.brand+' · '+d.year+(d.id===state[side]?' · Current':'');
        option.append(name,meta);
        option.addEventListener('click',()=>select(d));
        list.append(option);
      });
    }
    toggle.addEventListener('click',()=>{
      const opening = panel.hidden;
      closeAll();
      if (opening) {
        panel.hidden = false;
        toggle.setAttribute('aria-expanded','true');
        input.value = '';
        category.value = 'all'; brand.value = 'all';
        search();
        input.focus();
      }
    });
    input.addEventListener('input',search);
    category.addEventListener('change',search);
    brand.addEventListener('change',search);
    input.addEventListener('keydown',e=>{
      if(e.key==='Escape') {closeAll();toggle.focus();return;}
      if((e.key==='ArrowDown'||e.key==='ArrowUp') && results.length) {
        e.preventDefault();
        active=Math.max(0,Math.min(results.length-1,active+(e.key==='ArrowDown'?1:-1)));
        highlight();
      }
      if(e.key==='Enter') {
        e.preventDefault();
        const exact=results.find(d=>normalize(d.name)===normalize(input.value));
        const d=results[active]||exact||(results.length===1?results[0]:null);
        if(d) select(d);
      }
    });
  }
  window.mountDevicePickers = () => {mount('a');mount('b');};
  document.addEventListener('click',e=>{
    if(!e.target.closest('.picker-card')) closeAll();
  });
  window.mountDevicePickers();
})();
