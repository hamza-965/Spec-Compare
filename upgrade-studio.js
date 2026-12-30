const STUDIO_GOALS = [
  ['screen','Larger screen'],['weight','Lighter device'],['hz','Higher refresh rate'],
  ['telephoto','Dedicated telephoto'],['playback','Longer video playback']
];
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
  return {status:x===y?'tie':(higher?y>x:y<x)?'gain':'loss',detail:'Current: '+x+unit+' · Replacement: '+y+unit};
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
  for(const [id,label] of STUDIO_GOALS){
    const wrapper=node('label'),input=node('input');input.type='checkbox';input.checked=goals.has(id);
    input.addEventListener('change',()=>{if(input.checked)goals.add(id);else goals.delete(id);renderReport();});
    wrapper.append(input,node('span',label));$('priorities').append(wrapper);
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
