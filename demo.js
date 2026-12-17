function dna(){
 let marks='',paths=['',''];
 for(let i=0;i<=36;i++){
  let x=34+i*10,y=42*Math.cos(i*Math.PI/12);
  [y,-y].forEach((dy,k)=>paths[k]+=(i?'L':'M')+x+' '+(75+dy));
  if(i%2===0)marks+=`<path d="M${x} ${75+y}v${-2*y}" stroke="${i===24?'#be6805':'#88b6c1'}" stroke-width="${i===24?7:3}"/>`;
 }
 return marks+paths.map((p,i)=>`<path d="${p}" stroke="${i?'#087970':'#265e91'}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
}
function plate(){
 return el('plate',`<svg viewBox="0 0 430 292" role="img" aria-label="CFTR 439071 · ${cf.rows.length} VUS"><g>${dna()}</g><g stroke="#7a9fb1" stroke-width="2" fill="none"><path d="M274 128V156H49M274 156H381"/></g>${cf.rows.map((s,i)=>`<g transform="translate(${49+i*83},156)"><title>${e(s.submitter)}</title><path stroke="#7a9fb1" stroke-width="2" d="M0 0v23"/><rect x="-30" y="23" width="60" height="85" rx="8" fill="white" stroke="#90b7bf"/><path stroke="#8baab9" stroke-width="3" d="M-17 38h34m-34 8h23"/><circle cy="67" r="14" fill="#fff0cc"/><text y="74" text-anchor="middle" fill="#8a4501" font-size="21" font-weight="700">?</text><text y="99" text-anchor="middle" font-size="14" font-weight="600" fill="#864606">VUS</text></g>`).join('')}</svg>`+el('center',t('One DNA variant. Five reports. One open question.','একটি ভ্যারিয়েন্ট। পাঁচটি রিপোর্ট। প্রশ্নটি এখনো খোলা।'))+small(t('CFTR 439071 · VUS means uncertain significance. DNA shown schematically.','CFTR 439071 · VUS মানে প্রভাব এখনো অনিশ্চিত। ডিএনএ চিত্রটি প্রতীকী।')));
}
function home(){
 const title=t('Can five laboratories agree and <em>still be uncertain?</em>','পাঁচটি ল্যাব একমত হলেও কি <em>অনিশ্চয়তা থেকে যায়?</em>');
 const route=(i,ic,title,desc)=>btn('tab:'+i,icon(ic,26)+'<span>'+title+'<small>'+desc+'</small></span>');
 return el('hero',el('',tag(t('GeneGuard  /  Interactive exhibition','GeneGuard  /  অংশগ্রহণমূলক প্রদর্শনী'))+`<h1>${title}</h1><p>${t('A small change in DNA can lead to different reports. Follow three real examples and see how missing details change what we can compare.','ডিএনএর একই পরিবর্তন নিয়ে রিপোর্টে ভিন্ন মত থাকতে পারে। তিনটি বাস্তব উদাহরণে দেখুন, তথ্যের ঘাটতি কীভাবে তুলনাকে প্রভাবিত করে।')}</p>`+btn('start',icon('play')+t('Start Exhibition Demo','প্রদর্শনী শুরু করুন'),'primary')+small(t('9 steps · 4–5 minutes · No genetics background needed','৯টি ধাপ · ৪–৫ মিনিট · আগে থেকে জেনেটিকস জানার প্রয়োজন নেই')))+plate())+
 grid(route(1,'search',t('Explore Genetic Variants','জেনেটিক ভ্যারিয়েন্ট খুঁজুন'),t('Search by gene, condition or report','জিন, রোগ বা রিপোর্ট দিয়ে খুঁজুন'))+route(2,'chart',t('View Research Findings','গবেষণার ফল দেখুন'),t('Explore the data and change one rule','তথ্য দেখুন ও একটি নিয়ম বদলে পরীক্ষা করুন')),'route')+
 small(t('A Bilingual Computational Framework for Analyzing Genetic Variant Classification Disagreements and Evidence Gaps','জেনেটিক ভ্যারিয়েন্টের শ্রেণি নিয়ে মতভেদ ও প্রমাণের ঘাটতি বিশ্লেষণের দ্বিভাষিক কম্পিউটারভিত্তিক পদ্ধতি।'));
}
const stages=()=>[
 t('Why can genetic reports be confusing?','জেনেটিক রিপোর্ট বুঝতে অসুবিধা হয় কেন?'),
 t('How does GeneGuard help?','GeneGuard কীভাবে সাহায্য করে?'),
 t('From genetic reports to comparable groups','রিপোর্ট থেকে তুলনাযোগ্য গ্রুপ তৈরি'),
 t('Agreement does not guarantee certainty','একমত হলেও অনিশ্চয়তা থাকতে পারে'),
 t('When organizations disagree','প্রতিষ্ঠানগুলোর মত যখন বিপরীত'),
 t('Explore historical interpretations','ভিন্ন সময়ের মূল্যায়ন'),
 t('What happens when important information is missing?','গুরুত্বপূর্ণ তথ্য না থাকলে কী হয়?'),
 t('What we discovered','গবেষণায় যা দেখা গেল'),
 t('What comes next?','এরপর কী করা যায়?')];
function demo(){
 const i=S.step;
 const controls=el('demoNav',el('spread',row(btn('prev',icon('left')+t('Previous','আগের ধাপ'),' ',i===1?'disabled':'')+`<b>${N(i)} / ${N(9)}</b>`+(i<9?btn('next',t('Next','পরের ধাপ')+icon('right'),'primary'):''))+row(btn('focus',S.focus?t('Show tabs','ট্যাব দেখান'):t('Focus mode','শুধু প্রদর্শনী'),'link')+(i<9?btn('start',t('Restart demonstration','আবার শুরু'),'link'):'')+btn('exit',t('Exit demonstration','প্রদর্শনী শেষ'),'link')))+el('stepbar',stages().map((_,n)=>'<i class="'+(n<i?'past':'')+'"></i>').join('')));
 const views=[problem,solution,process,certainty,opposition,()=>caseHeader(br)+timeline(br,true),()=>lab(C,true),()=>discover(C,true),finish];
 return controls+`<h1>${stages()[i-1]}</h1>`+views[i-1]();
}
function problem(){
 return grid(el('',`<p>${t('DNA carries genetic information. A difference in its sequence is called a genetic variant. Different laboratories can interpret the same change differently.','ডিএনএতে বংশগতির তথ্য থাকে। ডিএনএর ক্রমে কোনো পার্থক্যকে জেনেটিক ভ্যারিয়েন্ট বলা হয়। একই পরিবর্তন নিয়ে ল্যাবগুলোর মত আলাদা হতে পারে।')}</p>`+tag(t('Illustration only · hypothetical reports','বোঝার জন্য কাল্পনিক রিপোর্ট')))+el('plate','<svg style="max-height:110px" viewBox="0 0 430 145">'+dna()+'</svg>'))+
 grid(['Pathogenic','Benign','Uncertain significance'].map((name,i)=>el('panel report c'+[3,0,2][i],tag(t('Lab','ল্যাব')+' '+('ABC'[i]))+`<strong>${name}</strong>${t(...D.words.terms[name])}`)).join(''),'three')+
 btn('why',t('If laboratories reach different conclusions, how can someone understand the evidence?','ল্যাবগুলোর মত ভিন্ন হলে প্রমাণ বুঝব কীভাবে?'),'primary')+
 (S.why?call(t('Check that reports concern the same change and disease. Look for missing details. Technical words and language barriers make comparison harder, so we explain each decision in two languages.','আগে দেখুন পরিবর্তন ও রোগ একই কি না। কোন তথ্য নেই তা খুঁজুন। জটিল শব্দ আর ভাষার বাধা কমাতে আমরা দুই ভাষায় প্রতিটি সিদ্ধান্ত বুঝিয়ে বলি।')):'');
}
function flow(items){
 return el('flow',items.map((x,i)=>'<div>'+tag(String(i+1).padStart(2,'0')+(i+1<items.length?' →':''))+x+'</div>').join(''));
}
function solution(){
 const labels=[t('Variant Evidence Explorer','ভ্যারিয়েন্টের তথ্য'),t('Disagreement Detector','মতভেদ শনাক্তকরণ'),t('Evidence Gap and Uncertainty Checker','তথ্যের ঘাটতি ও অনিশ্চয়তা'),t('Bilingual Scientific Explanations','দুই ভাষায় ব্যাখ্যা')];
 const samples=[t('Open CFTR 439071 to see the disease, the submitting organizations and their reports.','CFTR 439071 খুলে রোগ, জমাদাতা ও তাদের রিপোর্ট দেখতে পারবেন।'),t('LDLR 3736 has reports on opposite sides. The comparison flags that difference without choosing a winner.','LDLR 3736 নিয়ে বিপরীত মত আছে। কোন পক্ষ ঠিক তা ধরে না নিয়ে আমরা অমিল দেখাই।'),t('The LDLR group has no recorded inheritance mode. An empty field does not prove that research is missing.','LDLR গ্রুপে বংশগতির ধরন লেখা নেই। ঘর খালি মানেই গবেষণা হয়নি এমন নয়।'),t('A VUS means we still cannot tell what the change means for this condition.','VUS মানে এই রোগে পরিবর্তনটির ভূমিকা এখনো নিশ্চিত নয়।')];
 return flow([t('ClinVar submissions','ClinVar রিপোর্ট'),t('Organize reports','তথ্য সাজানো'),t('Apply matching rules','নিয়ম মেনে তুলনা'),t('Check missing fields','তথ্যের ঘাটতি যাচাই'),t('Explain in two languages','দুই ভাষায় ব্যাখ্যা')])+panel(tag(t('Choose a feature to see an example','উদাহরণ দেখতে একটি বেছে নিন'))+tabs(labels,S.workflow,'workflow')+call(samples[S.workflow]))+small(caution());
}
function process(){
 return call(t('Think of comparing exam marks. The subject and assessment must match. Sharing a gene alone is not enough to compare reports.','পরীক্ষার নম্বর তুলনা করতে বিষয় ও মূল্যায়নের ধরন মিলতে হয়। একইভাবে শুধু জিন মিললেই দুটি রিপোর্ট তুলনা করা যায় না।'))+
 numberRow([[genes.length,t('Genes','জিন')],[V.length,t('Selected variants','বাছাই করা ভ্যারিয়েন্ট')],[R.length,t('Germline reports','জার্মলাইন রিপোর্ট')],[G.reduce((n,g)=>n+g.rows.length,0),t('Eligible reports','যোগ্য রিপোর্ট')]])+
 small(genes.join(' · '))+flow([t('Start with','শুরুতে')+' <strong>'+N(G.length)+'</strong>'+t('matched groups','মেলানো গ্রুপ'),t('Set aside','বাদ')+' <strong>'+N(G.length-C.length)+'</strong>'+t('one-report groups','একটি রিপোর্টের গ্রুপ'),'<strong>'+N(C.length)+'</strong>'+labels()[0],'<strong>'+N(stats(C)[1])+'</strong>'+labels()[1]])+
 btn('flow',t('How did we match them?','কীভাবে মেলানো হয়েছে?'))+(S.showFlow?call(matchRule()+ ' '+t('A gene is a stretch of DNA. A variant is a sequence difference. Each submission is one report from an organization. A comparison group brings matching reports together.','জিন ডিএনএর একটি অংশ। ভ্যারিয়েন্ট হলো ক্রমের পার্থক্য। একটি প্রতিষ্ঠানের জমা দেওয়া প্রতিটি রিপোর্ট একটি সাবমিশন। মিল থাকা রিপোর্টগুলো নিয়ে একটি গ্রুপ।')):'');
}
const caseHeader=g=>el('spread',el('',tag(g.v.gene+' / '+g.id)+'<b>'+e(g.condition)+'</b> · '+g.cui)+badge(g));
function certainty(){
 const answers=[t('Yes, it is harmless.','হ্যাঁ, এটি ক্ষতিকর নয়।'),t('Yes, it causes disease.','হ্যাঁ, এটি রোগের কারণ।'),t('We still cannot determine that.','এখনো নিশ্চিত করে বলা যায় না।')];
 const feedback=[t('Uncertainty does not establish that the variant is harmless.','অনিশ্চয়তা থেকে এটিকে ক্ষতিহীন বলা যায় না।'),t('Uncertainty does not establish that it causes disease either.','অনিশ্চয়তা থেকে এটিকে রোগের কারণও বলা যায় না।'),t('Exactly. Agreement can reflect shared uncertainty.','ঠিক বলেছেন। সবাই একই অনিশ্চয়তার কথা বলতে পারে।')];
 return caseHeader(cf)+el('flow',cf.rows.map(s=>'<div>'+chip(2,'VUS')+'<small>'+e(s.submitter)+'</small></div>').join(''))+
 panel('<h3>'+t('If all five organizations agree, does that mean the variant is harmless?','পাঁচটি প্রতিষ্ঠান একমত হলেই কি ভ্যারিয়েন্টটি ক্ষতিহীন?')+'</h3>'+tabs(answers,S.answer-1,'answer')+(S.answer?call(feedback[S.answer-1],S.answer!==3):'')+t('VUS means uncertain significance. Scientists do not yet have enough evidence to determine whether this genetic variant contributes to the condition.','VUS মানে প্রভাব অনিশ্চিত। এই জিনগত পরিবর্তনটি রোগের সঙ্গে সম্পর্কিত কি না, তা নিশ্চিতভাবে বলার মতো পর্যাপ্ত প্রমাণ এখনো নেই।'))+
 details(t('Inspect the five reports','পাঁচটি রিপোর্ট দেখুন'),cf.rows.map(s=>report(s)).join(''));
}
function opposition(){
 const families=[ld.rows.filter(s=>s.label.toLowerCase().includes('pathogenic')),ld.rows.filter(s=>s.label.toLowerCase().includes('benign'))];
 return caseHeader(ld)+grid(families.map((a,i)=>el('panel report c'+(i?0:3),tag(t('Reported classifications','রিপোর্টের শ্রেণি'))+`<h2>${N(a.length)} · ${e(a[0].raw_label)}</h2>${e(a[0].submitter)}${small(a[0].evaluated||blank())}`+(a.length>1?small(t('and','এবং আরও')+' '+N(a.length-1)+' '+t('other organizations','প্রতিষ্ঠান')):''))).join(''))+
 call(t('A pathogenic-family label and a benign-family label appear together. GeneGuard flags opposition. Counting votes cannot tell us which organization is correct.','একই গ্রুপে রোগের পক্ষে ও বিপক্ষে মত থাকায় GeneGuard বিপরীত মত দেখায়। ভোট গুনে সঠিক সিদ্ধান্ত জানা যায় না।'))+
 row(btn('compare',t('Compare the Evidence','প্রমাণ তুলনা করুন'),'primary')+small(mode(ld)))+
 (S.compare?grid(families.map(a=>panel(a.map(s=>report(s)).join(''))).join('')):'');
}
function timeline(g,inDemo=false){
 const sorted=g.rows.slice().sort((a,b)=>(a.evaluated||'z').localeCompare(b.evaluated||'z'));
 const k=Math.min(inDemo?S.demoTime:S.time,sorted.length-1);
 const names=['OMIM','BIC','University of Michigan','Counsyl','ENIGMA','Lund University'];
 return call(t('These reports come from different organizations at different times. They cannot show how a single laboratory changed its opinion. A newer report is not automatically correct.','আলাদা প্রতিষ্ঠান ভিন্ন সময়ে রিপোর্ট দিয়েছে। একই ল্যাব মত বদলেছে কি না, তা এ থেকে বোঝা যায় না। পরের রিপোর্ট হলেই সেটি বেশি নির্ভুল এমন নয়।'))+
 grid(el('',small(t('Select an evaluation date. Spacing shows order only.','মূল্যায়নের তারিখ বেছে নিন। সারির দূরত্ব সময়ের ব্যবধান বোঝায় না।'))+`<div style="max-height:366px;overflow:auto;padding:4px">${sorted.map((s,i)=>btn('time:'+i,`<span class="spread"><span>${s.evaluated||blank()} · ${g===br?names[i]:e(s.submitter)}</span>${submitted(s)}</span>`,'chart c'+labColor(s)+(k===i?' sel':''))).join('')}</div>`)+panel(tag(t('Selected report','বাছাই করা রিপোর্ট'))+report(sorted[k],true)));
}
function finish(){
 return grid(panel(tag(t('Available today','এখন যা করা যায়'))+`<h2>${t('Trace each comparison','প্রতিটি তুলনা যাচাই')}</h2>${t('Explore the fixed teaching sample, compare submitted reports, check missing fields and read bilingual explanations.','বাছাই করা নমুনায় রিপোর্ট তুলনা করুন, তথ্যের ঘাটতি খুঁজুন ও দুই ভাষায় ব্যাখ্যা পড়ুন।')}`)+panel(tag(t('Future work','ভবিষ্যৎ পরিকল্পনা'))+t('Expand the dataset to more variants and conditions. Investigate other evidence sources. Seek independent genetics and Bangla review. Test student understanding in classrooms and improve multilingual access.','আরও ভ্যারিয়েন্ট, রোগ ও প্রমাণের উৎস যুক্ত করা। জেনেটিকস ও বাংলা ভাষার স্বাধীন বিশেষজ্ঞদের মত নেওয়া। শ্রেণিকক্ষে শিক্ষার্থীরা কতটা বুঝছেন তা যাচাই করা এবং আরও ভাষায় শেখার সুযোগ তৈরি করা।')))+call(t('GeneGuard — Making genetic evidence easier to understand.','GeneGuard — জিনগত তথ্য ও প্রমাণ বোঝার সহজ উপায়।'))+row(btn('start',t('Restart Demonstration','আবার শুরু করুন'),'primary')+btn('tab:1',t('Explore Variants','ভ্যারিয়েন্ট দেখুন'))+btn('tab:2',t('Explore Research Findings','গবেষণার ফল দেখুন')));
}
