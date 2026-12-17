const exclusion=reason=>reason?t(e(reason),({
 'Repeated organization in context':'এই গ্রুপে প্রতিষ্ঠানটি একাধিকবার রিপোর্ট দিয়েছে',
 'Flagged':'রিপোর্টে সতর্কতা চিহ্ন আছে',
 'Outside five tiers':'নির্ধারিত পাঁচটি শ্রেণির বাইরে',
 'Other assertion':'অন্য ধরনের মূল্যায়ন',
 'Ambiguous or unspecified disease':'রোগের নাম অস্পষ্ট বা উল্লেখ নেই'
})[reason]||e(reason)):'';
const exNames=()=>[t('Gene','জিন'),t('Reported condition','রিপোর্টে লেখা রোগ'),t('ClinVar aggregate','ClinVar সারাংশ'),t('Reported classification','রিপোর্টের শ্রেণি'),t('Comparison outcome','তুলনার ফল'),t('Inheritance','বংশগতির ধরন'),t('Submission review','রিপোর্টের পর্যালোচনা'),t('Evaluation year','মূল্যায়নের বছর'),t('Documentation','নথিভুক্ত তথ্য'),t('Organizations in group','গ্রুপে প্রতিষ্ঠান'),t('Group type','গ্রুপের ধরন')];
const unique=(items,k)=>uniq(items.map(x=>x[k]).filter(Boolean)).sort().map(s=>[s,e(s)]);
function filterUI(){
 const lists=[unique(V,'gene'),unique(R,'condition'),unique(V,'aggregate'),unique(R,'raw_label'),
  [...cats().map((x,i)=>['c'+i,x]),['allV',t('Unanimous uncertainty','সবাই অনিশ্চিত')],['anyV',t('Includes a VUS','অন্তত একটি VUS')]],
  [['specific',t('Specific mode','ধরন জানা আছে')],['blank',t('Blank','খালি')],...unique(R,'inheritance')],
  unique(R,'review'),[['?',blank()],...uniq(R.map(x=>x.evaluated.slice(0,4)).filter(Boolean)).sort().reverse().map(y=>[y,y])],
  [...fields,'frequency'].flatMap((k,i)=>[['+'+k,t('Present','আছে')+' · '+fieldNames()[i]],['-'+k,t('Missing','নেই')+' · '+fieldNames()[i]]]),
  uniq(G.map(g=>g.rows.length)).sort((a,b)=>a-b).map(n=>[n,N(n)]),
  [['multiple',t('Comparable','তুলনাযোগ্য')],['one',t('Singleton','একটি রিপোর্ট')],['none',t('No eligible group','যোগ্য গ্রুপ নেই')]]];
 return `<details data-key="filters" ${S.advanced?'open':''}><summary>${t('Advanced filters','বিস্তারিত ফিল্টার')} · ${N(Object.keys(S.filter).length)}</summary><div>${grid(lists.map((ls,i)=>opts('filter'+i,exNames()[i],[['',t('All','সব')],...ls],S.filter[i]||'')).join(''),'three')}${small(t('Report filters must match one submission. The comparison always uses the full eligible group.','রিপোর্টের সব শর্ত একই রিপোর্টে মিলতে হবে। তুলনায় গ্রুপের সব যোগ্য রিপোর্ট থাকবে।'))}</div></details>`;
}
function find(){
 const q=S.q.trim().toLowerCase(),[gene,cond,agg,label,out,m,review,year,field,num,kind]=Array.from({length:11},(_,i)=>S.filter[i]);
 const hits=[];
 for(const v of V){
  if(gene&&v.gene!==gene||agg&&v.aggregate!==agg||/^\d+$/.test(q)&&v.id!==q)continue;
  const full=!q||v.id===q||['vcv','rcv','name','gene','hgvs','aggregate'].some(k=>v[k].toLowerCase().includes(q));
  const rows=v.rows.filter(s=>(full||['condition','submitter','scv','matched','raw_label'].some(k=>s[k].toLowerCase().includes(q)))&&(!cond||cond===s.condition)&&(!label||label===s.raw_label)&&(!review||review===s.review)&&(!year||(year==='?'?!s.evaluated:s.evaluated.startsWith(year)))&&(!field||Boolean(field.slice(1)==='frequency'?v.frequency:s[field.slice(1)])===(field[0]==='+')));
  if(!rows.length)continue;
  const gs=v.groups.filter(g=>g.rows.some(s=>rows.includes(s))&&(!out||'c'+g.c===out||g[out])&&(!m||(m==='blank'?!g.mode:m==='specific'?D.modes.includes(g.mode):g.mode===m))&&(!num||g.rows.length===+num)&&(!kind||(kind==='one'?g.c===4:kind==='multiple'&&g.c!==4)));
  if(kind==='none'&&v.groups.length||!gs.length&&(out||m||num||kind&&kind!=='none'))continue;
  hits.push({v,rows,gs});
 }
 return hits;
}
const ruleDesc=g=>!g?t('No eligible comparison matches these reports. No conclusion about harm follows.','এই রিপোর্টগুলোর সঙ্গে কোনো যোগ্য তুলনা মেলেনি। ক্ষতির বিষয়ে সিদ্ধান্ত নেওয়া যায় না।'):g.allV?t('Every organization reported uncertainty. The labels match, but we still do not know the effect.','সব প্রতিষ্ঠানই অনিশ্চিত মত দিয়েছে। শ্রেণি এক হলেও প্রভাব এখনো অজানা।'):t(...D.words[g.result])+(g.c===3&&g.anyV?' '+t(...D.words.priority):'');
const report=(s,expanded=false)=>{
 const meta=D.words,source=variants.get(s.id);
 const docs=fields.map((k,i)=>fieldNames()[i]+' · '+(s[k]?t('Recorded','আছে'):blank()));
 const body=small([s.scv,e(s.review),t('Submitted','জমা')+' '+(s.submitted||blank()),t('Updated','হালনাগাদ')+' '+(s.updated||blank())].join(' · '))+
 `<p>${e(s.condition)} · ${e(s.cuis)} · ${s.inheritance?e(s.inheritance):blank()}</p>`+
 small(docs.join(' / '))+'<p>'+e(s.method)+' '+e(s.pmid_locations)+'</p>'+small(t('Normalized label','সমন্বিত শ্রেণি')+' · '+(e(s.label)||blank()))+
 (s.reason?call(t('Excluded','বাদ')+' · '+exclusion(s.reason),true):'')+
 link(source.url,source.vcv+' · '+s.scv)+' '+s.pmids.split(' | ').filter(x=>/^\d+$/.test(x)).map(x=>link('https://pubmed.ncbi.nlm.nih.gov/'+x+'/','PubMed '+x)).join(' ');
 return el('listrow',el('',`<b>${e(s.submitter)}</b><p>${submitted(s)} · ${s.evaluated||blank()}</p>`+(expanded?body:details(t('Details and source','বিস্তারিত ও উৎস')+' · '+s.scv,body))));
};
function explorer(){
 const hits=find();
 const hit=hits.find(h=>h.v.id===S.detail);
 if(hit)return detail(hit);
 const pagers=row(btn('backpage',t('Previous','আগের পাতা'),' ',S.page?'':'disabled')+small(N(S.page+1)+' / '+N(Math.ceil(hits.length/6)))+btn('forward',t('Next','পরের পাতা'),' ',(S.page+1)*6>=hits.length?'disabled':''));
 const total=hits.length;
 return '<h1>'+nav()[1]+'</h1>'+small(t('Search our selected ClinVar snapshot. Try a gene, condition, organization, Variation ID, HGVS, VCV, RCV or SCV.','নমুনায় জিন, রোগ, প্রতিষ্ঠানের নাম, Variation ID, HGVS, VCV, RCV বা SCV দিয়ে খুঁজুন।'))+
 `<form class="search"><label>${t('Find a variant','ভ্যারিয়েন্ট খুঁজুন')}<input type="search" data-k="query" list="examples" autocomplete="off" maxlength="250" placeholder="CFTR, 17676, OMIM…" value="${e(S.q)}"></label><datalist id="examples">${[...genes,...V.map(v=>v.id),...uniq(R.map(s=>s.condition).filter(Boolean))].map(s=>'<option value="'+e(s)+'"></option>').join('')}</datalist><button class="primary">${icon('search')}${t('Search','খুঁজুন')}</button>${btn('clear',t('Clear search','অনুসন্ধান মুছুন'))}${btn('reset',t('Reset filters','ফিল্টার সরান'))}</form>`+
 row(small(t('Try','উদাহরণ'))+['CFTR','439071','3736','17676','OMIM'].map(x=>btn('try:'+x,x,'link')).join(''))+
 filterUI()+el('spread','<b role="status">'+N(total)+' '+t(total===1?'matching variant':'matching variants','টি ভ্যারিয়েন্ট মিলেছে')+'</b>'+btn('table',S.table?t('Card view','কার্ডে দেখুন'):t('Table view','সারণি দেখুন')))+
 (!total?call(t('No matches in this teaching sample. Other records may exist in ClinVar. Clear the search and filters or try a featured example.','এই নমুনায় কোনো মিল নেই। ClinVar-এ আরও রেকর্ড থাকতে পারে। ফিল্টার সরিয়ে উদাহরণগুলো দেখুন।')+row(btn('reset',t('Show all variants','সব ভ্যারিয়েন্ট দেখুন'))),true):
 (S.table?table([t('Variant','ভ্যারিয়েন্ট'),exNames()[2],exNames()[1],t('Reports','রিপোর্ট'),labels()[0],t('Open','খুলুন')],hits.map(({v,gs,rows})=>[e(v.name),e(v.aggregate),e(gs[0]?.condition||rows[0].condition),v.rows.length,count(gs,g=>g.c!==4),btn('open:'+v.id,v.id)])):
 grid(hits.slice(S.page*6,S.page*6+6).map(({v,gs,rows})=>{const g=gs[0];return panel(el('spread',`<h2>${v.gene} · ${v.id}</h2>`+(g?badge(g):chip(4,t('No comparison','তুলনা নেই'))))+
 small(e(v.name))+'<p>'+e(g?.condition||rows[0].condition||'—')+' · '+(g?mode(g):e(rows[0].scv))+'</p>'+small(t('ClinVar aggregate','ClinVar সারাংশ')+' · '+e(v.aggregate))+
 small(t('Reports for variant','ভ্যারিয়েন্টের রিপোর্ট')+' · '+N(v.rows.length)+' / '+t('Matching contexts','মিলে যাওয়া প্রেক্ষাপট')+' · '+N(gs.length)+' / '+t('Comparable','তুলনাযোগ্য')+' · '+N(count(gs,x=>x.c!==4)))+
 btn('open:'+v.id,t('Inspect variant','বিস্তারিত দেখুন')+' '+icon('right'),'link'))}).join(''))+pagers));
}
function detail({v,gs,rows}){
 const g=gs.find(x=>x.i===S.gid)||gs[0];
 const list=g?g.rows:rows;
 const missing=list.filter(s=>!S.gap||!s[S.gap]);
 const rejected=v.rows.filter(s=>s.reason);
 const markers=D.markers.filter(s=>s.id===v.id);
 return row(btn('results',icon('left')+t('Return to results','ফলাফলে ফিরুন'))+link(v.url,v.vcv))+
 `<h1>${v.gene} · ${v.id}</h1><p>${e(v.name)} · ${e(v.type)}</p>`+
 small(t('ClinVar aggregate','ClinVar সারাংশ')+' · '+e(v.aggregate)+' · '+e(v.review)+' · '+v.updated)+
 (g?panel(small(t('Each context uses one disease ID and one inheritance entry. Switch contexts to compare different sets of reports.','একটি রোগের নম্বর ও এক ধরনের বংশগতির তথ্য দিয়ে গ্রুপ হয়। অন্য গ্রুপ দেখতে প্রেক্ষাপট বদলান।'))+
 opts('context',t('Comparison context','তুলনার প্রেক্ষাপট'),gs.map(x=>[x.i,e(x.condition)+' · '+x.cui+' · '+mode(x)+' · '+cats()[x.c]+' ('+x.rows.length+')']),g.i)+
 `<p>${symptom(g)}</p>`+el('spread',badge(g)+small(N(g.rows.length)+' '+t('eligible organizations','যোগ্য প্রতিষ্ঠান')))+
 row(uniq(list.map(s=>s.raw_label)).map(k=>chip(labColor(list.find(x=>x.raw_label===k)),N(count(list,x=>x.raw_label===k))+' '+e(k))).join(''))+
 call(ruleDesc(g))+(!g.mode?small(t('These reports do not specify inheritance.','এই রিপোর্টগুলোতে রোগটির বংশগতির ধরন উল্লেখ করা হয়নি।')):'')+
 details(t('How GeneGuard reached this result','GeneGuard কীভাবে ফল পেল'),matchRule()+' '+priority()+small(t('The full group is compared even if only one report matched your search.','অনুসন্ধানে একটিমাত্র রিপোর্ট মিললেও পুরো গ্রুপের তুলনা দেখানো হয়।')))):call(ruleDesc(null)))+
 row(btn('download:html',t('Print-friendly HTML','প্রিন্টের জন্য HTML'),'primary')+btn('download:csv',t('Submission CSV','রিপোর্ট CSV')))+
 details(t('Individual reports in this selection','এই নির্বাচনের রিপোর্ট')+' · '+N(list.length),list.map(s=>report(s)).join(''))+
 details(t('Documentation and missing information','তথ্য ও ঘাটতি'),table([t('Field','তথ্য'),t('Recorded','আছে'),t('Missing','নেই')],fields.map((f,i)=>[fieldNames()[i],N(count(list,s=>s[f])),N(count(list,s=>!s[f]))]))+
 small(t('A citation may describe a method. A missing field does not mean evidence is absent. We could not assess functional studies systematically.','উদ্ধৃতি কোনো পদ্ধতি নিয়ে হতে পারে। খালি ঘর মানেই প্রমাণ নেই এমন নয়। কার্যগত গবেষণা নিয়মিতভাবে যাচাই করা যায়নি।'))+
 (markers.length?small(t('Outside the classification sample','শ্রেণি বিশ্লেষণের বাইরে')+' · '+markers.map(s=>s.scv).join(', ')):'')+
 opts('gap',t('Reports missing a field','যে রিপোর্টে তথ্য নেই'),[['',t('All','সব')],...fields.map((f,i)=>[f,fieldNames()[i]])],S.gap||'')+small(N(missing.length)+' / '+N(list.length))+row(btn('download:gaps',t('Documentation CSV','তথ্যের CSV'),'',''+(missing.length?'':'disabled')))+small(missing.map(x=>x.scv).join(', ')),'gap')+
 (g&&g.rows.length>1?details(t('Evaluation timeline','মূল্যায়নের সময়রেখা'),timeline(g),'timeline'):'')+
 details(t('Variant records and excluded reports','ভ্যারিয়েন্টের তথ্য ও বাদ পড়া রিপোর্ট'),small('RCV · '+e(v.rcv)+'<br>HGVS · '+e(v.hgvs)+'<br>'+fieldNames()[4]+' · '+(e(v.frequency)||blank()))+
 details(t('Matching submissions','মিলে যাওয়া রিপোর্ট')+' · '+N(rows.length),rows.map(x=>report(x)).join(''))+
 details(t('Excluded for this variant','এই ভ্যারিয়েন্টে বাদ')+' · '+N(rejected.length),rejected.map(x=>report(x)).join('')||blank()))+small(t('Source links need internet. Reports reflect the archived snapshot.','উৎসের লিংক খুলতে ইন্টারনেট লাগে। এখানে সংরক্ষিত রিপোর্ট ব্যবহার করা হয়েছে।'));
}
