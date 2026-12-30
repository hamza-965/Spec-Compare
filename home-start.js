(()=>{
  const main=document.querySelector('main.wrap');
  if(!main)return;
  const reset=document.createElement('a');reset.className='reset-start';reset.href=location.pathname;reset.textContent='← Start a new comparison';
  main.prepend(reset);
  const hub=document.createElement('section');hub.className='start-hub';
  hub.innerHTML="<div class=\"intro-hero\">\n  <div class=\"intro-copy\">\n    <div class=\"eyebrow\">SpecCompare / PHONE &amp; TABLET COMPARISONS</div>\n    <h1>Know your next phone before you buy.</h1>\n    <p>Compare phones and tablets side by side. Explore cameras, displays, battery information and performance, then decide which trade-offs matter to you.</p>\n    <a class=\"intro-jump\" href=\"#choose-devices\">Find two devices ↓</a>\n  </div>\n  <div class=\"intro-example\">\n    <div class=\"example-label\">EXAMPLE COMPARISON</div>\n    <div class=\"example-title\">iPhone 16 Pro <span>vs</span> iPhone 15 Pro</div>\n    <div class=\"example-row\"><span>Display</span><b>6.3 in</b><b>6.1 in</b></div>\n    <div class=\"example-row\"><span>Telephoto</span><b>5×</b><b>3×</b></div>\n    <a href=\"compare/iphone-16-pro-vs-iphone-15-pro.html\">Explore this example ↗</a>\n  </div>\n</div>\n<div id=\"choose-devices\" class=\"choose-heading\">\n  <div class=\"eyebrow\">DEVICE FINDER</div>\n  <h2>Choose what to compare</h2>\n  <p>Search any two models from the catalog to open your comparison.</p>\n</div>\n<div class=\"start-grid\"></div>\n<button class=\"start-action\" type=\"button\" disabled>Compare devices →</button>\n<div class=\"intro-features\">\n  <h2>Explore what matters</h2>\n  <div class=\"feature-grid\">\n    <article><span class=\"feature-icon\" aria-hidden=\"true\">⇄</span><h3>Side-by-side specs</h3><p>Review display, camera and hardware details in one place.</p></article>\n    <article><span class=\"feature-icon\" aria-hidden=\"true\">▱</span><h3>Battery guidance</h3><p>Understand capacity and playback ratings when available.</p><a href=\"guides/battery-life-guide.html\">Read the guide ↗</a></article>\n    <article><span class=\"feature-icon\" aria-hidden=\"true\">↗</span><h3>Upgrade Studio</h3><p>Check potential gains, trade-offs and your own budget.</p><a href=\"upgrade-studio.html\">Plan an upgrade ↗</a></article>\n  </div>\n</div>\n";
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
