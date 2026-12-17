const labState=()=>S.tab===0?S.lab:S.exp;
const cleanSearch=()=>Object.assign(S,{page:0,gid:null,detail:null,time:0,gap:''});
const resetSearch=()=>{cleanSearch();Object.assign(S,{q:'',filter:{},advanced:false,table:false})};
const save=(file,data,type)=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));
 a.href=url;a.download='GeneGuard_'+file;root.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
};
function download(key){
 const csv=(file,rows)=>save(file+'.csv','\ufeff'+rows.map(r=>r.map(v=>{
  const text=plain(String(v??'')).replaceAll('&amp;','&');
  return '"'+(/^[\s]*[=+@-]/.test(text)?"'":'')+text.replaceAll('"','""')+'"';
 }).join(',')).join('\r\n'),'text/csv;charset=utf-8');
 const {gs,vs,rs}=scope(),total=t('Total','মোট'),value=t('Count','সংখ্যা'),name=t('Measure','পরিমাপ'),organ=t('Organization','প্রতিষ্ঠান'),reason=t('Excluded','বাদ'),date=t('Evaluation date','মূল্যায়নের তারিখ');
 if(key==='lab'||key==='groups'){
  const groups=S.tab===0?C:gs,L=labState(),active=groups.filter(g=>!L.strict||g.keep);
  const before=stats(groups),after=stats(active);
  if(key==='groups')return csv('groups',[['Gene','ID','MedGen',exNames()[1],exNames()[5],exNames()[4],organ,'SCV',reason],...groups.filter(g=>L.show===1?!active.includes(g):active.includes(g)).map(g=>[g.v.gene,g.id,g.cui,g.condition,mode(g),cats()[g.c],g.rows.length,g.members.join(' '),active.includes(g)?'':mode(g)])]);
  return csv('experiment',[['Gene',name,t('Original','মূল'),L.strict?t('Restricted','শর্ত দিয়ে'):t('Current','বর্তমান'),reason],...before.map((n,i)=>[uniq(groups.map(g=>g.v.gene)).join(' '),labels()[i],n,after[i],n-after[i]])]);
 }
 if(key==='dashboard'){
  let a;
  if(!S.section)a=measures(scope()).map(([n,l])=>[l,n]);
  if(S.section===1)a=[...stats(gs).slice(2).map((n,i)=>[cats()[i],n,gs.length,pct(n,gs.length)]),['VUS',count(gs,g=>g.anyV),gs.length],[t('All VUS','সব VUS'),count(gs,g=>g.allV),count(gs,g=>g.c===0)]];
  if(S.section===2)a=docs(vs,rs).map((n,i)=>{let z=i===4?vs.length:rs.length;let k=S.missing?z-n:n;return [fieldNames()[i]+' · '+(S.missing?t('Missing','নেই'):t('Recorded','আছে')),k,z,pct(k,z)]});
  if(S.section===4)a=dist(scope());
  return csv('results',[['Gene',S.section===4?distNames()[S.distribution]:name,value,total,'%'],...a.map(r=>[uniq(vs.map(v=>v.gene)).join(' '),r[0],r[1],r[2]??'',r[3]??(r[2]?pct(r[1],r[2]):'')])]);
 }
 const {v,rows,gs:keys}=find().find(h=>h.v.id===S.detail),g=keys.find(x=>x.i===S.gid)||keys[0],list=g?g.rows:rows;
 const generated=new Date().toISOString().slice(0,10);
 const context=g?g.condition+' · '+g.cui+' · '+plain(mode(g)):plain(t('No comparison','তুলনা নেই'));
 const dataset=key==='gaps'?list.filter(x=>!S.gap||!x[S.gap]):list;
 if(key!=='html')return csv(v.id+'_'+key,[['Gene','Variation ID','VCV',exNames()[2],t('Selected context','প্রেক্ষাপট'),exNames()[9],exNames()[4],'SCV',organ,exNames()[1],exNames()[3],exNames()[5],exNames()[6],date,...fieldNames().slice(1),reason,'URL',t('Snapshot','সংগ্রহ'),t('Generated UTC','তৈরি UTC')],...dataset.map(s=>[v.gene,v.id,v.vcv,v.aggregate,context,g?.rows.length||0,g?cats()[g.c]:'—',s.scv,s.submitter,s.condition,s.raw_label,s.inheritance,s.review,s.evaluated,s.method,s.pmids,s.comment?t('Recorded','আছে'):blank(),v.frequency,exclusion(s.reason),v.url,'2026-12-16',generated])]);
 const reports=list.map(s=>report(s,true)).join('');
 const summary=g?badge(g)+' · '+N(list.length)+' '+t('eligible organizations','যোগ্য প্রতিষ্ঠান'):ruleDesc(null);
 save(v.id+'.html',`<!doctype html><html lang="${S.lang===1?'bn':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GeneGuard · ${v.id}</title><style>@font-face{font-family:BN;src:url(data:font/ttf;base64,${D.font});unicode-range:U+0980-09FF}body{max-width:800px;margin:auto;padding:25px;color:#10243e;font:16px/1.6 BN,Arial;overflow-wrap:anywhere}.bn{display:block}.listrow{break-inside:avoid;padding:12px;border-top:1px solid #bbcdd9}h1,h2,a{color:#006869}</style><h1>GeneGuard · ${v.gene} ${v.id}</h1>${e(v.name)} · ${link(v.url,v.vcv)}<p>${t('Snapshot','সংগ্রহ')} 2026-12-16 · ${t('Generated','তৈরি')} ${generated} UTC</p>${exNames()[2]} · ${e(v.aggregate)}<h2>${e(context)}</h2>${summary}<p>${g?ruleDesc(g):''}</p>${matchRule()} ${priority()}<p>${fieldNames()[4]} · ${e(v.frequency)||blank()}</p>${caution()} ${t('Field presence cannot establish quality.','ঘরে তথ্য থাকলেই মান নিশ্চিত হয় না।')}<h2>${t('Source reports','মূল রিপোর্ট')}</h2>${reports}</html>`,'text/html;charset=utf-8');
}
function act(action){
 const [k,a]=action.split(':'),i=Number(a),L=labState();
 let top=false,focus=action;
 switch(k){
 case 'tab':S.tab=i;S.focus=false;top=true;break;
 case 'lang':S.lang=i;break;
 case 'start':resetDemo();S.step=1;top=true;focus='next';break;
 case 'exit':S.step=0;S.focus=false;resetDemo();top=true;break;
 case 'focus':S.focus=!S.focus;top=true;break;
 case 'prev':case 'next':S.step=Math.max(1,Math.min(9,S.step+(k==='prev'?-1:1)));top=true;break;
 case 'why':case 'compare':S[k]=!S[k];break;
 case 'flow':S.showFlow=!S.showFlow;break;
 case 'time':S[S.tab===0?'demoTime':'time']=i;break;
 case 'workflow':case 'section':case 'doc':S[k]=i;break;
 case 'answer':S.answer=i+1;break;
 case 'finding':S[S.tab===0?'finding':'outcome']=i;break;
 case 'quiz':L.answer=i+1;break;
 case 'strict':L.strict=!L.strict;L.answer=0;L.show=0;break;
 case 'mark':L.mark=i;break;
 case 'lablist':L.show=L.show===i?0:i;break;
 case 'explab':L.explain=!L.explain;break;
 case 'resetlab':S[S.tab===0?'lab':'exp']=cleanLab();top=true;break;
 case 'gene':S.genes=S.genes.includes(a)?S.genes.filter(x=>x!==a):[...S.genes,a];S.exp=cleanLab();break;
 case 'resetdash':resetDash();top=true;break;
 case 'frequency':S.doc=4;break;
 case 'missing':S.missing=!!i;break;
 case 'table':S.table=!S.table;break;
 case 'open':S.detail=a;S.gid=null;S.time=0;S.gap='';top=true;break;
 case 'results':S.detail=null;top=true;break;
 case 'try':resetSearch();S.q=a;top=true;break;
 case 'clear':S.q='';cleanSearch();focus='query';break;
 case 'reset':resetSearch();top=true;break;
 case 'forward':case 'backpage':S.page+=k==='forward'?1:-1;top=true;break;
 case 'download':download(a);return;
 }
 render(top,focus);
 if(k==='mark'||k==='lablist'||k==='compare'||k==='why'||k==='flow'||k==='explab'||k==='answer'){
  const target=root.querySelector('[data-a="'+action+'"]');
  if(target&&target.getBoundingClientRect().bottom>innerHeight-145)target.scrollIntoView({block:'center'});
 }
}
root.addEventListener('click',event=>{
 const b=event.target.closest('button[data-a]');
 if(b&&!b.disabled)act(b.dataset.a);
});
root.addEventListener('submit',event=>{event.preventDefault();cleanSearch();render(false,'query')});
root.addEventListener('input',event=>{
 if(event.target.dataset.k!=='query')return;
 S.q=event.target.value;cleanSearch();
 // Keep the search control mounted for IME composition and mobile keyboards.
 const form=event.target.form, tmp=document.createElement('template');
 tmp.innerHTML=explorer();
 while(form.nextElementSibling)form.nextElementSibling.remove();
 let node=tmp.content.querySelector('form').nextElementSibling;
 while(node){const next=node.nextElementSibling;form.parentElement.appendChild(node);node=next}
});
root.addEventListener('change',event=>{
 const k=event.target.dataset.k,value=event.target.value;
 if(!k||k==='query')return;
 if(k.startsWith('filter')){
  cleanSearch();S.advanced=true;
  if(value)S.filter[k.slice(6)]=value;else delete S.filter[k.slice(6)];
 }else if(k==='context'){S.gid=+value;S.time=0;S.gap=''}
 else S[k]=k==='distribution'?+value:value;
 render(false,k);
});
root.addEventListener('toggle',ev=>{if(ev.target.dataset.key==='filters')S.advanced=ev.target.open},true);
function keyboard(ev){
 if(!root.isConnected){document.removeEventListener('keydown',keyboard);return}
 if(ev.ctrlKey||ev.altKey||ev.metaKey||ev.shiftKey)return;
 const node=ev.composedPath()[0];
 if(node.closest?.('input,select,textarea,[contenteditable]'))return;
 const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],i=arrows.indexOf(ev.key);
 if(i>=0&&node.closest?.('.matrix')){
  const parent=node.parentElement,all=Array.from(parent.children),cols=getComputedStyle(parent).gridTemplateColumns.split(' ').length;
  ev.preventDefault();
  const next=all[all.indexOf(node)+[-1,1,-cols,cols][i]];
  if(next){act(next.dataset.a);root.querySelector('[data-a="'+next.dataset.a+'"]')?.scrollIntoView({block:'nearest'})}
 }else if(S.tab===0&&S.step){
  if(i===0&&S.step>1||i===1&&S.step<9){ev.preventDefault();act(i?'next':'prev')}
  if(ev.key==='Escape'&&S.focus)act('focus');
 }
}
document.addEventListener('keydown',keyboard);
if(!document.fonts.check('16px "GG Bengali"')||!Array.from(document.fonts).some(f=>f.family.includes('GG Bengali'))){
 const font=new FontFace('GG Bengali','url(data:font/ttf;base64,'+D.font+')',{unicodeRange:'U+0980-09FF'});
 document.fonts.add(font);font.load().catch(()=>{});
}
render();
root.dataset.ready='1';
