(()=>{
  const main=document.querySelector('main.wrap');
  if(!main)return;
  const reset=document.createElement('a');reset.className='reset-start';reset.href=location.pathname;reset.textContent='← Start a new comparison';
  main.prepend(reset);
  const hub=document.createElement('section');hub.className='start-hub';
  hub.innerHTML='<div class="eyebrow">SPECCompare / DEVICE FINDER</div><h1>Choose what to compare</h1><p>Search for two phones or tablets to start your side-by-side comparison.</p><div class="start-grid"></div><button class="start-action" type="button" disabled>Compare devices →</button><div class="start-links"><a href="upgrade-studio.html">Upgrade Studio ↗</a><a href="compare/iphone-16-pro-vs-iphone-15-pro.html">Explore a comparison ↗</a></div>';
  main.prepend(hub);
  const selected=[null,null],grid=hub.querySelector('.start-grid'),action=hub.querySelector('.start-action');
  function update(){action.disabled=!selected[0]||!selected[1]||selected[0].id===selected[1].id;}
  for(let side=0;side<2;side++){
    const card=document.createElement('div');card.className='start-card';
    const label=document.createElement('strong');label.textContent='DEVICE '+(side?'B':'A');
    const input=document.createElement('input');input.type='search';input.placeholder='Search model or brand';input.setAttribute('aria-label','Search device '+(side?'B':'A'));
    const list=document.createElement('div');list.className='start-results';
    function fill(){
      list.replaceChildren();
      const term=input.value.toLowerCase().trim();
      if(!term)return;
      for(const d of DEVICES.filter(d=>(d.name+' '+d.brand).toLowerCase().includes(term))){
        const b=document.createElement('button');b.type='button';b.textContent=d.name;
        b.addEventListener('click',()=>{selected[side]=d;input.value=d.name;list.replaceChildren();update();});
        list.append(b);
      }
      if(!list.children.length){const p=document.createElement('p');p.textContent='No matching devices.';list.append(p);}
    }
    input.addEventListener('input',()=>{selected[side]=null;update();fill();});
    card.append(label,input,list);grid.append(card);
  }
  action.addEventListener('click',()=>{
    if(action.disabled)return;
    const url=new URL(location.href);url.search='';url.hash='';
    url.searchParams.set('a',selected[0].id);url.searchParams.set('b',selected[1].id);
    location.href=url.href;
  });
})();
