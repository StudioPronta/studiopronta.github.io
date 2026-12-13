(async()=>{
 const $=s=>document.querySelector(s)
 const cities={Tokyo:['Japanese','ramen'],Madrid:['Spanish','cocido madrileño'],Seoul:['Korean','Pyongyang naengmyeon'],Kyiv:['Ukrainian','borscht']}
 const tools={codex:'Codex',claude_code:'Claude Code'}
 const el=(tag,txt='')=>{let e=document.createElement(tag);e.textContent=txt;return e}
 const hit=(a,b,k)=>a[k].some(v=>b[k].includes(v))
 const same=arr=>arr.reduce((s,a,i)=>s+arr.slice(0,i).filter(b=>hit(a,b,'urls')).length,0)
 let city='Tokyo',tool='codex',rows
 try{
  const res=await fetch('citations.jsonl')
  if(!res.ok)throw Error()
  rows=(await res.text()).trim().split('\n').map(l=>JSON.parse(l))
  if(rows.length!==80)throw Error()
 }catch{
  const a=el('a','See all comparisons on GitHub')
  a.href='https://github.com/StudioPronta/dot-research/blob/research/dot-007/studies/DOT-007/overlap.csv'
  a.className='line';$('#explorer').replaceWith(a);return
 }
 function choices(target,options,fn){
  for(const [key,name] of Object.entries(options)){
   const b=el('button',name);b.value=key;b.onclick=()=>{fn(key);render()}
   $(target).append(b)
  }
 }
 choices('#cities',Object.fromEntries(Object.keys(cities).map(k=>[k,k])),v=>city=v)
 choices('#tools',tools,v=>tool=v)
 function render(){
  const [language,dish]=cities[city]
  document.querySelectorAll('.controls button').forEach(b=>b.setAttribute('aria-pressed',String([city,tool].includes(b.value))))
  const list=rows.filter(r=>r.tool===tool&&r.city===city).sort((a,b)=>a.run-b.run)
  const local=list.filter(r=>r.lang!=='en'),english=list.filter(r=>r.lang==='en')
  $('#sample').textContent=city+' · '+dish+'  /  '+language+' and English · '+tools[tool]
  $('#baseline').textContent='Within the same language, '+same(local)+' of 10 '+language+' pairs and '+same(english)+' of 10 English pairs shared an exact link.'
  $('#grids').replaceChildren()
  function pick(a,b,open){
   document.querySelectorAll('.cell').forEach(c=>c.setAttribute('aria-pressed',String(c.value===a.run+'-'+b.run)))
   $('#pairTitle').textContent='Inspect '+language+' '+a.run+' and English '+b.run+' · '+(hit(a,b,'urls')?'Exact link in common':hit(a,b,'hosts')?'Shared host only':'No shared host')
   $('#links').replaceChildren()
   for(const r of [a,b]){
    const col=el('div');col.append(el('strong',r===a?language:'English'))
    for(const url of r.urls){
     const u=el('code',url);if(a.urls.includes(url)&&b.urls.includes(url))u.className='shared'
     col.append(u)
    }
    $('#links').append(col)
   }
   $('#pair').open=open
  }
  for(const [field,title] of [['hosts','Same host'],['urls','Exact URL']]){
   const graph=el('div'), label=el('div'), matrix=el('div')
   graph.className='graph';matrix.className='matrix'
   let count=0
   for(const a of local)for(const b of english){
    const yes=hit(a,b,field);if(yes)count++
    const cell=el('button');cell.className=yes?'cell hit':'cell'
    cell.value=a.run+'-'+b.run
    const text=language+' '+a.run+' and English '+b.run+' · '+title+' · '+(yes?'Match':'No match')
    cell.setAttribute('aria-label',text);cell.title=text;cell.onclick=()=>pick(a,b,true);matrix.append(cell)
   }
   label.append(el('b',title),el('strong',count+'/25'),el('small','pairs match'))
   graph.append(label,matrix);$('#grids').append(graph)
  }
  pick(local[1],english[1],false)
 }
 $('#explorer').hidden=false
 render()
})()
