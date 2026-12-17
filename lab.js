function lab(groups,demoMode=false){
 const L=demoMode?S.lab:S.exp, kept=L.strict?groups.filter(g=>g.keep):groups, removed=groups.filter(g=>!kept.includes(g));
 const before=stats(groups),after=stats(kept),n=removed.length,opp=count(removed,g=>g.c===3);
 const mark=groups.find(g=>g.i===L.mark);
 const info=t('Inheritance describes how a condition can pass through a family. Two blank entries can hide different inheritance patterns.','পরিবারে এক প্রজন্ম থেকে পরের প্রজন্মে রোগটি কীভাবে যেতে পারে, সেটিই বংশগতির ধরন। দুটো খালি ঘরের আড়ালে ভিন্ন ধরন থাকতে পারে।');
 const headline=t('Require documented inheritance information','বংশগতির ধরন উল্লেখ থাকা আবশ্যক করুন');
 const result=L.strict?call(`<b>${N(n)} / ${N(groups.length)} · ${pct(n,groups.length)}</b> ${t('of comparable groups excluded','তুলনাযোগ্য গ্রুপ বাদ পড়েছে')} · ${N(kept.length)} (${pct(kept.length,groups.length)}) ${t('retained','রয়েছে')}`,true):'';
 const resolution=(opp===2&&groups.length===C.length?t('No. Both opposing groups were excluded because they lacked the required inheritance information. Their disagreements remain unresolved.','না। বিপরীত মতের দুটি গ্রুপেই বংশগতির ধরন লেখা ছিল না। গ্রুপ দুটি বাদ পড়েছে, কিন্তু মতভেদের সমাধান হয়নি।'):t('Excluding groups does not resolve any differences. Opposing groups excluded','গ্রুপ বাদ দিলেই অমিল মেটে না। বাদ পড়া বিপরীত মতের গ্রুপ')+' · '+N(opp));
 const gridHTML=el('matrix',groups.map((g,i)=>{const label=plain('#'+(g.i+1)+' · '+symptom(g)+' · '+cats()[g.c]+(L.strict&&!g.keep?' · '+t('Excluded','বাদ'):''));return btn('mark:'+g.i,signs[g.c],'c'+g.c+(L.strict&&!g.keep?' dim':'')+(g===mark?' sel':''),`aria-label="${e(label)}" title="${e(label)}" tabindex="${(mark?mark===g:i===0)?0:-1}"`)}).join(''));
 const legend=row(cats().slice(0,4).map((x,i)=>chip(i,signs[i]+' '+x)).join(''));
 const list=L.show===1?removed:kept;
 return small(t('Post hoc sensitivity analysis · This tests coverage, not clinical accuracy.','মূল বিশ্লেষণের পর করা পরীক্ষা। কোন গ্রুপ তুলনা করা যায় সেটাই দেখা হচ্ছে, চিকিৎসাগত নির্ভুলতা নয়।'))+
 `<p>${info}</p>`+row(btn('strict', (L.strict?'✓ ':'')+headline,L.strict?'on':'primary','aria-pressed="'+L.strict+'"')+btn('resetlab',t('Reset experiment','পরীক্ষা আবার শুরু'))+small(L.strict?t('Faded squares are excluded.','ফিকে ঘরগুলো বাদ গেছে।'):t('Original matching rules','মূল নিয়ম')))+
 grid(el('',legend+gridHTML+small(t('One square per group. Select a square or use the arrow keys. Positions stay fixed.','প্রতি ঘরে একটি গ্রুপ। ক্লিক করুন বা তীর চিহ্নের কী চাপুন। ঘরের অবস্থান বদলাবে না।'))+(mark?call(groupLine(mark,L.strict)):''))+
 el('',table([t('Measure','পরিমাপ'),t('Original','মূল'),L.strict?t('Restricted','শর্ত দিয়ে'):t('Current','বর্তমান')],labels().slice(0,6).map((x,i)=>[x,N(before[i]),'<b>'+N(after[i])+'</b>']))+result))+
 (L.strict?panel('<h3>'+t('Did we resolve the disagreements?','মতভেদের কি সমাধান হলো?')+'</h3>'+tabs([t('Yes','হ্যাঁ'),t('No','না')],L.answer-1,'quiz')+
 (L.answer?(L.answer===2?t('Correct. ','ঠিক বলেছেন। '):t('Look at the excluded groups. ','বাদ পড়া গ্রুপগুলো দেখুন। ')):'')+
 (L.answer?resolution:details(t('Reveal explanation','ব্যাখ্যা দেখুন'),resolution))):'')+
 row((L.strict?btn('lablist:1',t('Inspect excluded groups','বাদ পড়া গ্রুপ দেখুন')):'')+btn('lablist:2',t('View retained groups','রাখা গ্রুপ দেখুন'))+btn('explab',t('Explain the experiment','পরীক্ষাটি বুঝুন'))+btn('download:lab',t('Download comparison CSV','তুলনার CSV নিন')))+
 (L.explain?call(t('We keep groups with documented autosomal dominant, autosomal recessive or semidominant inheritance. No labels are changed. Reset brings every group back.','অটোসোমাল ডমিন্যান্ট, অটোসোমাল রিসেসিভ বা সেমিডমিন্যান্ট লেখা গ্রুপ রাখা হয়। কোনো শ্রেণি বদলায় না। আবার শুরু করলে সব গ্রুপ ফিরে আসে।')):'')+
 (L.show?panel(tag((L.show===1?t('Excluded · no specific mode','বাদ · নির্দিষ্ট ধরন নেই'):t('Retained','রয়েছে'))+' · '+N(list.length))+
 btn('download:groups',t('Download groups CSV','গ্রুপের CSV নিন'))+`<div style="max-height:370px;overflow:auto">${list.map(g=>el('listrow',el('',groupLine(g,L.strict)))).join('')}</div>`):'')+sourceNote();
}
function groupLine(g,strict=false){
 return '#'+(g.i+1)+' · '+symptom(g)+' '+badge(g)+' · '+N(g.rows.length)+' '+t('organizations','প্রতিষ্ঠান')+(strict&&!g.keep?' · '+t('Excluded','বাদ'):'')+details(t('Organizations and reported labels','প্রতিষ্ঠান ও শ্রেণি'),g.rows.map(s=>'<p>'+e(s.submitter)+' '+submitted(s)+'</p>').join(''));
}
const sourceNote=()=>small(t('Source · ClinVar snapshot, 16 December 2026. See Methods & Sources. These selected records cannot establish rates across ClinVar.','উৎস · ১৬ ডিসেম্বর ২০২৬ এর ClinVar নমুনা। পদ্ধতি ও উৎস দেখুন। এই নমুনা থেকে পুরো ClinVar-এর হার জানা যায় না।'));
function bars(values,total,labels,sel,action){
 return values.map((v,i)=>btn(action+':'+i,`<span class="spread"><span>${labels[i]}</span><b>${N(v)} / ${N(total)} · ${pct(v,total)}</b></span><span class="track"><i style="width:${total?v/total*100:0}%"></i></span>`,'chart c'+(action==='finding'?i:0)+(sel===i?' sel':''),'aria-pressed="'+(sel===i)+'"')).join('');
}
function discover(gs,demoMode){
 const a=stats(gs).slice(2),u=count(gs,g=>g.allV),excluded=count(gs,g=>!g.keep),i=demoMode?S.finding:S.outcome;
 const subset=gs.filter(g=>g.c===i);
 const texts=[t('All eligible reports use the same label. They can agree on uncertainty.','সবার শ্রেণি একই হলেও তা অনিশ্চয়তার কথাও বলতে পারে।'),t('Labels point in the same direction but differ in certainty, such as pathogenic and likely pathogenic.','মতের দিক এক হলেও নিশ্চয়তার মাত্রা ভিন্ন। যেমন Pathogenic ও Likely pathogenic।'),t('A VUS occurs with a different label, without opposing families.','অনিশ্চিত মতের সঙ্গে অন্য শ্রেণিও আছে, তবে বিপরীত দুই পক্ষ নেই।'),t('Benign and pathogenic families occur together. This takes priority even when uncertainty also appears.','রোগের পক্ষে ও বিপক্ষে মত একসঙ্গে আছে। অনিশ্চিত মত থাকলেও বিপরীত মতকে আগে গোনা হয়।')];
 return grid(panel('<h2>'+t('How do reports compare?','রিপোর্টগুলোর মত কতটা মেলে?')+'</h2>'+small(t('Choose a bar. Each group counts once.','একটি বার বেছে নিন। একেকটি গ্রুপ একবার গোনা হয়েছে।'))+bars(a,gs.length,cats(),i,'finding')+call(texts[i]))+
 panel(tag(t('Beyond agreement','মিলের আড়ালে'))+el('number',N(u)+' / '+N(a[0])+' · '+pct(u,a[0]))+t('exact agreements were entirely uncertain.','একই শ্রেণির গ্রুপের সব মতই অনিশ্চিত ছিল।')+
 `<p>${N(count(gs,g=>g.anyV))} / ${N(gs.length)} ${t('groups contained at least one VUS.','গ্রুপে অন্তত একটি VUS ছিল।')}</p>`+
 el('number',N(excluded)+' / '+N(gs.length)+' · '+pct(excluded,gs.length))+t('excluded when specific inheritance was required.','বংশগতির ধরন আবশ্যক করায় বাদ পড়েছে।')+
 call(t('Agreement need not mean certainty. Labs can disagree. Missing information changes what we can compare.','একমত হলেও নিশ্চয়তা নাও থাকতে পারে। ল্যাবে ল্যাবে অমিল হতে পারে। তথ্যের ঘাটতি তুলনার সুযোগ বদলে দেয়।'))))+
 sourceNote()+details(t('Inspect this category','এই শ্রেণির গ্রুপ দেখুন')+' · '+N(subset.length),subset.map(g=>el('listrow',el('',groupLine(g)))).join('')||blank())+
 details(t('Unanimous VUS groups','সবাই অনিশ্চিত এমন গ্রুপ')+' · '+N(u)+' / '+N(a[0])+' · '+pct(u,a[0])+' '+cats()[0]+'<span class="track c2"><i style="width:'+(a[0]?100*u/a[0]:0)+'%"></i></span>',gs.filter(g=>g.allV).map(g=>el('listrow',el('',groupLine(g)))).join('')||blank());
}
const scope=()=>{const vs=V.filter(v=>!S.genes.length||S.genes.includes(v.gene));return {vs,rs:vs.flatMap(v=>v.rows),gs:C.filter(g=>vs.includes(g.v)),all:vs.flatMap(v=>v.groups)}};
const measures=({vs,rs,gs,all})=>[[uniq(vs.map(v=>v.gene)).length,t('Genes','জিন')],[vs.length,t('Variants','ভ্যারিয়েন্ট')],[rs.length,t('Germline submissions','জার্মলাইন রিপোর্ট')],[all.reduce((n,g)=>n+g.rows.length,0),t('Eligible reports','যোগ্য রিপোর্ট')],[all.length,t('Initial groups','প্রাথমিক গ্রুপ')],[all.length-gs.length,t('Singletons','এক রিপোর্টের গ্রুপ')],[gs.length,labels()[0]],[stats(gs)[1],labels()[1]]];
const docs=(vs,rs)=>[...fields.map(f=>count(rs,s=>s[f])),count(vs,v=>v.frequency)];
const distNames=()=>[t('Genes by variant','জিন অনুযায়ী ভ্যারিয়েন্ট'),t('ClinVar aggregate by variant','ভ্যারিয়েন্টের সামগ্রিক শ্রেণি'),t('Reports by organization','প্রতিষ্ঠান অনুযায়ী রিপোর্ট'),t('Reports by evaluation year','মূল্যায়নের বছর অনুযায়ী রিপোর্ট'),t('Comparable groups by MedGen condition','রোগ অনুযায়ী তুলনাযোগ্য গ্রুপ'),t('Reports by gene','জিন অনুযায়ী রিপোর্ট')];
function dist({vs,rs,gs}){
 const items=[()=>vs.map(v=>v.gene),()=>vs.map(v=>v.aggregate),()=>rs.map(s=>s.submitter),()=>rs.map(s=>s.evaluated.slice(0,4)||'—'),()=>gs.map(g=>g.cui+' · '+g.condition),()=>rs.map(s=>variants.get(s.id).gene)][S.distribution]();
 const map=new Map();items.forEach(k=>map.set(k,(map.get(k)||0)+1));
 return [...map].sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k,n,items.length,pct(n,items.length)]);
}
const sections=()=>[t('Dataset','নমুনা'),t('Agreement','মতের মিল'),t('Documentation','নথিভুক্ত তথ্য'),t('Research lab','গবেষণাগার'),t('Distributions','বণ্টন')];
function dashboard(){
 const data=scope(),{vs,gs,rs}=data;
 const heading=el('spread','<h1>'+nav()[2]+'</h1>'+btn('resetdash',t('Reset Dashboard','সব ফিল্টার সরান')))+row(genes.map(g=>btn('gene:'+g,g,S.genes.includes(g)?'on':'','aria-pressed="'+S.genes.includes(g)+'"')).join('')+small(S.genes.length?t('Exploratory selection','বাছাই করা অংশের ফল')+' · '+S.genes.join(', '):t('Full study · select one or more genes to explore','পুরো নমুনা · দেখতে এক বা একাধিক জিন বাছুন')))+tabs(sections(),S.section,'section');
 let body='';
 if(S.section===0){
  const a=measures(data);
  body=numberRow(a.slice(0,4))+numberRow(a.slice(4))+panel('<h2>'+t('How do comparison groups differ by gene?','জিনভেদে তুলনার ফল কেমন?')+'</h2>'+table([t('Gene','জিন'),...labels().slice(0,6)],genes.filter(x=>vs.some(v=>v.gene===x)).map(x=>[x,...stats(gs.filter(g=>g.v.gene===x)).map(N)]))+small(t('Counts refer to groups for each gene. One variant can have several conditions. Only groups with two or more distinct organizations qualify.','প্রতিটি জিনের গ্রুপ আলাদা করে গোনা হয়েছে। একই ভ্যারিয়েন্ট একাধিক রোগের সঙ্গে মেলানো যায়। তুলনায় অন্তত দুই প্রতিষ্ঠান লাগে।')));
 }else if(S.section===1)body=discover(gs,false);
 else if(S.section===2){
  let nums=docs(vs,rs).map((n,i)=>S.missing?(i===4?vs:rs).length-n:n);
  body=tabs([t('Documented','তথ্য আছে'),t('Missing','তথ্য নেই')],+S.missing,'missing')+
  grid(panel('<h2>'+t('Submission fields','রিপোর্টের তথ্য')+'</h2>'+bars(nums.slice(0,4),rs.length,fieldNames(),S.doc,'doc'))+
  panel('<h2>'+t('Variant field','ভ্যারিয়েন্টের তথ্য')+'</h2>'+bars([nums[4]],vs.length,[fieldNames()[4]],S.doc-4,'frequency')+
  call([t('When the submitter evaluated the label.','জমাদাতা কখন মূল্যায়ন করেছেন।'),t('Which criteria the submitter described.','জমাদাতা কোন নিয়ম ব্যবহার করেছেন।'),t('A citation may concern a guideline rather than the variant.','উদ্ধৃতিটি শুধু নির্দেশিকা নিয়েও হতে পারে।'),t('The report includes a classification comment.','শ্রেণি নিয়ে মন্তব্যের ঘরটি দেখা হয়েছে।'),t('Frequency describes a sampled population.','নমুনাভুক্ত জনগোষ্ঠীতে পরিবর্তনটির হার।')][S.doc])+
  small(t('A filled field cannot establish quality or clinical validity. A blank one does not rule out other evidence.','তথ্য লেখা থাকলেই তা নির্ভরযোগ্য বা চিকিৎসার জন্য যথেষ্ট হয় না। খালি থাকলেও অন্যত্র প্রমাণ থাকতে পারে।'))));
 }else if(S.section===3)return heading+lab(gs);
 else{
  let a=dist(data);
  body=panel(opts('distribution',t('Group records by','তথ্য সাজান'),distNames().map((x,i)=>[i,x]),S.distribution)+small(t('Sorted by count. The dash marks an unknown year. These counts reflect the selection procedure.','সংখ্যার ক্রমে সাজানো। ড্যাশ মানে বছর জানা নেই। নমুনা বাছাইয়ের প্রভাব রয়েছে।'))+table([distNames()[S.distribution],t('Count','সংখ্যা'),t('Total','মোট'),'%'],a.map(([k,n,total,p])=>[e(k),N(n),N(total),p+el('track','<i style="width:'+100*n/total+'%"></i>')])));
 }
 return heading+body+row(btn('download:dashboard',t('Download results CSV','ফলাফল CSV নিন'))+sourceNote());
}
