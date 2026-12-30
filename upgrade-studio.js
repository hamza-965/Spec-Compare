const STUDIO_GOALS = [
  ['screen','Larger screen'],['weight','Lighter device'],['hz','Higher refresh rate'],
  ['telephoto','Dedicated telephoto'],['playback','Longer video playback'],
  ['gaming','Gaming performance'],['ram','Multitasking and memory'],['charging','Faster wired charging'],
  ['software','Software support'],['capacity','Battery capacity']
];
const GOAL_GROUPS = [
  ['Gaming & speed',['gaming','hz','ram']],
  ['Camera & display',['telephoto','screen']],
  ['Battery & charging',['playback','capacity','charging']],
  ['Everyday use',['weight','software']]
];
const GOAL_HINTS = {
  gaming:'Chip and display context for gaming',
  hz:'Listed maximum refresh rate',
  ram:'Listed memory capacity',
  telephoto:'Dedicated optical camera availability',
  screen:'Screen diagonal',
  playback:'Manufacturer video rating',
  capacity:'Listed mAh, not runtime',
  charging:'Listed maximum wired wattage',
  weight:'Listed device weight',
  software:'Check remaining support dates'
};
const PRESETS = {
  Gaming:['gaming','hz','ram'],
  Camera:['telephoto','screen'],
  'Battery & travel':['playback','capacity','charging','weight'],
  Everyday:['screen','weight','ram','software'],
  'For Grandpa':['screen','weight','playback','charging']
};
const positive = x => typeof x === 'number' && Number.isFinite(x) && x > 0;
function telephoto(d) {
  const label = d.zoomLabel || '';
  if (/no (?:dedicated )?telephoto|no optical|none/i.test(label)) return 0;
  if (/telephoto/i.test(label) || /[2-9](?:\.\d+)?\s*[×x]\s*optical/i.test(label)) return 1;
  return null;
}
function evaluateGoal(key,a,b) {
  let x,y,unit='',higher=true;
  if(key==='screen'){x=a.screen;y=b.screen;unit=' in';}
  else if(key==='weight'){x=a.weight;y=b.weight;unit=' g';higher=false;}
  else if(key==='hz'){x=a.hz;y=b.hz;unit=' Hz';}
  else if(key==='ram'){
    if(a.ramNote||b.ramNote)return {status:'unknown',detail:'Memory configurations vary. Check the exact storage and RAM version you plan to buy.'};
    x=a.ram;y=b.ram;unit=' GB';
  }
  else if(key==='charging'){
    x=a.chargeW;y=b.chargeW;unit=' W';
    if(!positive(x)||!positive(y))return {status:'unknown',detail:'Comparable wired charging ratings are unavailable. Check the manufacturer and charger requirements.'};
  }
  else if(key==='capacity'){x=a.battery;y=b.battery;unit=' mAh';}
  else if(key==='gaming'){
    const describe=d=>(d.chip||'Chip not listed')+(positive(d.hz)?' · up to '+d.hz+' Hz':'');
    return {status:'unknown',detail:'Current: '+describe(a)+' | Replacement: '+describe(b)+'. Compare sustained game FPS and heat in matched tests.'};
  }
  else if(key==='software'){
    return {status:'unknown',detail:'Current: '+(a.os||'Not listed')+' | Replacement: '+(b.os||'Not listed')+'. Check official support end dates for both models.'};
  }
  else if(key==='telephoto'){
    x=telephoto(a);y=telephoto(b);
    if(x===null||y===null)return {status:'unknown',detail:'Dedicated telephoto information is incomplete.'};
    return {status:x===y?'tie':y>x?'gain':'loss',detail:'Current: '+(x?'listed':'none')+' · Replacement: '+(y?'listed':'none')};
  } else if(key==='playback'){
    if(a.brand!==b.brand || !positive(a.playback?.hours) || !positive(b.playback?.hours))
      return {status:'unknown',detail:'Comparable manufacturer playback ratings are unavailable.'};
    x=a.playback.hours;y=b.playback.hours;unit=' h';
  } else return {status:'unknown',detail:'No comparable figure.'};
  if(!positive(x)||!positive(y))return {status:'unknown',detail:'A listed figure is missing.'};
  let detail='Current: '+x+unit+' · Replacement: '+y+unit;
  if(key==='capacity')detail+='. Capacity alone does not predict runtime.';
  if(key==='charging')detail+='. Actual charging depends on the charger and charging curve.';
  if(key==='ram')detail+='. More RAM alone does not guarantee faster apps.';
  return {status:x===y?'tie':(higher?y>x:y<x)?'gain':'loss',detail};
}
function calculateCost(price,trade,budget) {
  if(price===''||price==null)return null;
  const p=Number(price),t=Number(trade||0),b=budget===''||budget==null?null:Number(budget);
  if(!Number.isFinite(p)||!Number.isFinite(t)||p<0||t<0||(b!==null&&(!Number.isFinite(b)||b<0)))return {invalid:true};
  const net=p-t;
  return {net,within:b===null?null:Math.max(0,net)<=b};
}
if(typeof module!=='undefined'&&module.exports)module.exports={STUDIO_GOALS,evaluateGoal,calculateCost,telephoto};
if(typeof document!=='undefined') (()=>{
  const $=id=>document.getElementById(id);
  const catalog=STUDIO_CATALOG.filter(d=>d.category==='phone');
  const byId=id=>catalog.find(d=>d.id===id);
  const params=new URLSearchParams(location.search);
  let current=byId(params.get('a'))||byId('ip15p')||catalog[0];
  let candidate=byId(params.get('b'))||byId('ip16p')||catalog[1];
  const allowed=STUDIO_GOALS.map(([id])=>id);
  const requested=(params.get('goals')||'').split(',').filter(id=>allowed.includes(id));
  const goals=new Set(params.has('goals')?requested:['weight','telephoto']);
  const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  function card(id,label,which){
    const box=$(id);box.replaceChildren();
    const d=which==='current'?current:candidate;
    box.append(node('div',label,'label'),node('h3',d.name));
    const details=node('details'),summary=node('summary','Change device');
    const input=node('input');input.type='search';input.placeholder='Search model or brand';input.setAttribute('aria-label','Search '+label.toLowerCase()+' devices');
    const list=node('div',null,'choices');
    function fill(){
      const term=input.value.trim().toLowerCase();list.replaceChildren();
      const matches=catalog.filter(x=>(x.name+' '+x.brand).toLowerCase().includes(term));
      if(!matches.length){list.append(node('p','No matching devices.'));return;}
      for(const x of matches){
        const button=node('button',x.name);button.type='button';
        button.addEventListener('click',()=>{if(which==='current')current=x;else {candidate=x;$('price').value='';$('trade').value='';}renderCards();renderReport();});
        list.append(button);
      }
    }
    input.addEventListener('input',fill);
    details.addEventListener('toggle',()=>{if(details.open){fill();input.focus();}});
    details.append(summary,input,list);box.append(details);
  }
  function renderCards(){card('current-card','CURRENT DEVICE','current');card('candidate-card','POSSIBLE REPLACEMENT','candidate');}
  const statusText={gain:'Potential gain',loss:'Trade-off',tie:'Same listed value',unknown:'Needs research'};
  function renderReport(){
    const results=STUDIO_GOALS.filter(([id])=>goals.has(id)).map(([id,label])=>({label,...evaluateGoal(id,current,candidate)}));
    const counts={gain:0,loss:0,tie:0,unknown:0};results.forEach(r=>counts[r.status]++);
    const cost=calculateCost($('price').value,$('trade').value,$('budget').value);
    const summary=$('summary');summary.replaceChildren();
    let headline='Choose at least one priority';
    if(results.length){
      if(cost?.invalid)headline='Check the budget entries';
      else if(current.id===candidate.id)headline='Both selections are the same device';
      else if(cost?.within===false)headline='Outside your spending limit';
      else if(counts.loss)headline='Review the trade-offs';
      else if(counts.unknown)headline='Check the missing information';
      else if(counts.gain)headline='Promising on your selected priorities';
      else headline='No listed improvement on these priorities';
    }
    summary.append(node('strong',headline),node('p',counts.gain+' potential gains · '+counts.loss+' trade-offs · '+counts.tie+' equal · '+counts.unknown+' unknown'));
    const rows=$('report-rows');rows.replaceChildren();
    for(const r of results){
      const row=node('article',null,'report-row '+r.status);
      row.append(node('div',statusText[r.status],'tag'),node('h3',r.label),node('p',r.detail));rows.append(row);
    }
    const out=$('cost-result');out.replaceChildren();
    if(cost?.invalid)out.append(node('p','Enter valid non-negative amounts.'));
    else if(cost){
      const currency=$('currency').value;
      const amount=n=>currency+' '+Math.abs(n).toLocaleString(undefined,{maximumFractionDigits:2});
      out.append(node('strong',cost.net<0?'Possible surplus · '+amount(cost.net):'Net upgrade cost · '+amount(cost.net)));
      if(cost.within!==null)out.append(node('p',cost.within?'Within your spending limit.':'Exceeds your spending limit.'));
    } else out.append(node('p','Add a replacement price to calculate your net upgrade cost.'));
    const sources=$('source-links');sources.replaceChildren();
    for(const d of [current,candidate]){
      if(!d.source||!/^https:\/\//.test(d.source))continue;
      const link=node('a',d.name+' source ↗');link.href=d.source;link.target='_blank';link.rel='noopener';sources.append(link);
    }
  }
  const inputs=new Map();
  const presetBar=node('div',null,'preset-bar');
  for(const [label,ids] of Object.entries({...PRESETS,Clear:[]})){
    const button=node('button',label);button.type='button';
    button.addEventListener('click',()=>{
      goals.clear();ids.forEach(id=>goals.add(id));
      for(const [id,input] of inputs)input.checked=goals.has(id);
      renderReport();
    });
    presetBar.append(button);
  }
  $('priorities').before(presetBar);
  for(const [group,ids] of GOAL_GROUPS){
    const groupBox=node('fieldset',null,'goal-group');groupBox.append(node('legend',group));
    const grid=node('div',null,'goal-grid');
    for(const id of ids){
      const label=STUDIO_GOALS.find(([key])=>key===id)[1];
      const wrapper=node('label'),input=node('input');input.type='checkbox';input.checked=goals.has(id);inputs.set(id,input);
      input.addEventListener('change',()=>{if(input.checked)goals.add(id);else goals.delete(id);renderReport();});
      const text=node('span');text.append(node('strong',label),node('small',GOAL_HINTS[id]));
      wrapper.append(input,text);grid.append(wrapper);
    }
    groupBox.append(grid);$('priorities').append(groupBox);
  }
  $('swap').addEventListener('click',()=>{[current,candidate]=[candidate,current];$('price').value='';$('trade').value='';renderCards();renderReport();});
  for(const id of ['price','trade','budget','currency'])$(id).addEventListener('input',renderReport);
  $('share').addEventListener('click',async()=>{
    const base=location.protocol==='file:'?'https://spec-compare.pages.dev/upgrade-studio':new URL('upgrade-studio',location.href).href;
    const url=new URL(base);url.search='';url.hash='';
    url.searchParams.set('a',current.id);url.searchParams.set('b',candidate.id);
    url.searchParams.set('goals',[...goals].join(','));
    try{await navigator.clipboard.writeText(url.href);$('share-status').textContent='Comparison link copied. Prices are excluded.';}
    catch{$('share-fallback').hidden=false;$('share-url').value=url.href;$('share-url').select();$('share-status').textContent='Copy the link above. Prices are excluded.';}
  });
  renderCards();renderReport();
})();
