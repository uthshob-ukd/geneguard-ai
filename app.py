"""GeneGuard exhibition interface. Visitor choices live only in session state."""
import streamlit as st
import pandas as pd
import math
from study import (APP, Study, CASES, CATS, QUICK, SNAP, TIERS, FIELDS, MODES, VUS,
                   Counter, uid, experiment, tally, csv_bytes, esc, font)

st.set_page_config(page_title='GeneGuard', layout='wide',initial_sidebar_state='auto')
@st.cache_resource
def snapshot():
    return Study()
@st.cache_data
def theme():
    return (APP/'style.css').read_text(encoding='utf8').replace('FONTDATA',font())
try:
    db=snapshot()
except Exception:
    st.error('Unable to verify the local snapshot. Restore the complete application package.')
    st.stop()
st.markdown('<style>'+theme()+'</style>',unsafe_allow_html=True)
d=db.words
S=st.session_state
HOME,VAR,COMPARE,GAPS,LANG,DASH,LAB,ABOUT,DEMO=pages=['Overview','Variant evidence','Disagreements','Evidence gaps','English & Bangla','Research dashboard','Interactive Research Lab','Methods & sources','Guided demo']
filters=dict(query='',aggregate='All',quick='All',year='All',field='All',mode='All',presence='Documented')
sections=['Dataset overview','Classification analysis','Evidence availability','Sensitivity analysis']
for k,v in dict(**filters,view=HOME,language='Both',vid='439071',context=CASES[0],strict=False,genes=[],step=0,section=sections[0],excluded=False,unit='Percent',missing='All').items():
    S.setdefault(k,v)

def setval(**kw):
    for k,v in kw.items():
        S[k]=v
        S.pop('_'+k,None)

def go(page,**kw):
    if page==HOME:kw={**filters,'context':CASES[0],'vid':'439071','missing':'All','step':0,**kw}
    if page==DEMO and kw.get('step',0)==3:kw.update(strict=False,genes=[],excluded=False)
    setval(view=page,**kw)

def change(k):
    S[k]=S['_'+k]
    if k=='view':
        if S.view==HOME:go(HOME)
        elif S.view==DEMO:go(DEMO,step=0)
    if k in filters or k=='vid':
        setval(context=None,missing='All')
        if k!='vid':setval(vid=None)
    if k=='strict':setval(excluded=False)

def control(k,label,options=None,kind='selectbox',**kwargs):
    # Widget keys may disappear between pages. Preserve durable values separately.
    key='_'+k
    if key not in S or S[key]!=S[k]:S[key]=S[k]
    if options is not None:kwargs['options']=options
    return getattr(st,kind)(label,key=key,on_change=change,args=(k,),**kwargs)

def button(label,fn,*args,primary=False,key=None,**kw):
    st.button(label,on_click=fn,args=args,kwargs=kw,key=key or label,
              width='stretch',type='primary' if primary else 'secondary')

def open_case(key):
    go(COMPARE,**{**filters,'query':key[0]},vid=key[0],context=key,missing='All')

def quick_find(name):
    go(COMPARE,**{**filters,'quick':name},vid=None,context=None,missing='All')

def html(s):st.markdown(s,unsafe_allow_html=True)
def tag(s):html('<div class="eyebrow">'+esc(s)+'</div>')
def pair(values,**kwargs):
    if S.language!='বাংলা':st.write(values[0].format(**kwargs))
    if S.language!='English':html('<div class="bn" lang="bn">'+esc(values[1].format(**kwargs))+'</div>')
def metrics(pairs):
    html('<div class="stats">'+''.join(f'<div class="stat"><b>{esc(str(val))}</b>{esc(key)}</div>' for key,val in pairs)+'</div>')
def pct(n,total):
    return f'{100*n/total:.1f}%' if total else '—'
colors={'Opposing':'#B42318','Compatible':'#236498','With uncertainty':'#B45309','Exact agreement':'#087F8C','U':'#B45309','B':'#157347','P':'#B42318'}
def bars(title,values,total,unit='Percent'):
    st.subheader(title)
    if not total:
        st.info('No eligible records in this selection. Percentages are undefined.')
        return
    st.caption(f"Denominator · {total:,}   /   "+('Scale 0–100%' if unit=='Percent' else f'Scale 0–{total:,}'))
    lines=[]
    for label,count in values.items():
        val=f'{count:,}  ·  {pct(count,total)}' if unit=='Count' else f'{pct(count,total)}  ·  {count:,}'
        lines.append(f'<div class="barlabel"><span>{esc(label)}</span><b>{val}</b></div><div class="track"><div style="width:{count*100/total}%;background:{colors.get(label,"#087F8C")}"></div></div>')
    html(''.join(lines))

def download(name,rows):
    if rows:st.download_button('Download '+name+' CSV',csv_bytes(rows),'GeneGuard_'+name.replace(' ','_')+'.csv','text/csv',on_click='ignore')

def group_name(key):
    g=db.index[key]
    return f"{g['cui']} · {g['inheritance'] or 'Blank'} · {g['result']} · {g['n']} reports"

def inspect_groups(groups,prefix):
    if not groups:return
    keys=[uid(g) for g in groups]
    key=st.selectbox('Inspect a comparison',keys,format_func=lambda x:db.variants[x[0]]['gene']+' '+x[0]+' · '+group_name(x),key=prefix+str(hash(tuple(keys))))
    st.write(db.index[key]['condition'])
    button('Open selected comparison',open_case,key,key=prefix+'open')

def gene_filter():
    control('genes','Filter by gene',db.genes,'multiselect',placeholder='All genes')
    ids={vid for vid,v in db.variants.items() if not S.genes or v['gene'] in S.genes}
    return ids,[g for g in db.comp if g['id'] in ids]

def lab(groups):
    tag('Post hoc sensitivity analysis')
    st.subheader('How does inheritance information affect comparison?')
    control('strict','Require specific documented inheritance',kind='toggle')
    strict=S.strict
    active,removed=experiment(groups,strict)
    n=len(groups)
    now=tally(active)
    orig=tally(groups)
    st.markdown('**'+('Specific documented inheritance only' if strict else 'Original research matching rules')+'**')
    st.caption(f"Starting set · {n} comparable groups in {', '.join(S.genes) or 'all genes'} · Full study {len(db.comp)} groups")
    metrics([('Comparable groups',len(active)),('Represented variants',now['variants']),('Retained',f'{len(active)} · {pct(len(active),n)}'),('Excluded',f'{len(removed)} · {pct(len(removed),n)}')])
    if strict:
        opp=sum(g['result']=='Opposing' for g in removed)
        pair(d['lab'],x=len(removed),n=n,o=opp)
        if opp:st.warning('The excluded opposing groups had blank inheritance. Their disagreements remain unresolved.')
    else:pair(d['original'])
    st.caption('This tests coverage. It cannot establish which labels are accurate. Gene filters apply before the restriction.')
    control('unit','Chart labels',['Percent','Count'],'radio',horizontal=True)
    bars('Active comparison outcomes',now['outcomes'],len(active),S.unit)
    rows=[dict(outcome=c,original=orig['outcomes'][c],original_total=n,active=now['outcomes'][c],active_total=len(active),
               active_percent=pct(now['outcomes'][c],len(active)),specific_only=strict,genes=', '.join(S.genes) or 'All') for c in CATS]
    if strict:
        st.caption('Original → restricted counts in this selection')
        for line in rows:st.write(f"{line['outcome']} · {line['original']} → {line['active']}")
    download('experiment',rows)
    if removed:
        control('excluded','Show excluded groups',kind='checkbox')
        if S.excluded:
            data=[dict(gene=db.variants[g['id']]['gene'],variant=g['id'],condition=g['condition'],MedGen=g['cui'],outcome=g['result'],reason=g['inheritance'] or 'Blank inheritance',SCVs=g['members']) for g in removed]
            st.caption(f"{len({g['id'] for g in removed})} affected variants. Some may also have retained groups. Open one in the original analysis.")
            st.dataframe(pd.DataFrame(data),hide_index=True,width='stretch')
            inspect_groups(removed,'excluded')
            download('exclusions',data)
    button('Reset experiment',setval,strict=False,genes=[],excluded=False,unit='Percent')

def dashboard():
    control('section','Research view',sections,'radio',horizontal=True)
    ids,gs=gene_filter()
    if S.section==sections[3]:
        lab(gs)
        return
    button('Reset dashboard',setval,genes=[],section=sections[0],strict=False,excluded=False)
    vs=[db.variants[i] for i in ids]
    ss=[s for s in db.subs if s['id'] in ids]
    st.caption('Selected genes · '+(', '.join(S.genes) or 'All')+'   /   '+SNAP)
    chart_rows=[]
    def chart(title,data,n):
        bars(title,data,n)
        chart_rows.extend(dict(genes=', '.join(S.genes) or 'All',measure=title,label=k,count=v,denominator=n,percentage=pct(v,n)) for k,v in data.items())
    if S.section==sections[0]:
        metrics([('Genes',len({v['gene'] for v in vs})),('Variants',len(vs)),('Germline submissions',f'{len(ss):,}')])
        st.write('We selected varied classifications and favored records with more submissions. These counts describe a teaching sample, not population rates.')
        chart('Variants per gene',Counter(sorted(v['gene'] for v in vs)),len(vs))
        chart('Submissions per gene',Counter(sorted(db.variants[s['id']]['gene'] for s in ss)),len(ss))
        chart('ClinVar aggregate by variant',Counter(sorted(v['aggregate'] for v in vs)),len(vs))
    elif S.section==sections[1]:
        t=tally(gs)
        metrics([('Comparable groups',len(gs)),('Represented variants',t['variants'])])
        chart('Comparison groups',t['outcomes'],len(gs))
        pair(d['vus'],u=t['all_vus'],e=t['outcomes'][CATS[0]],a=t['any_vus'])
        st.caption(f"{t['opposing_vus']} opposing groups include VUS. Multiple groups can share a variant.")
        inspect_groups([g for g in gs if g['all_vus']],'unanimous')
        with st.expander('Eligibility and singleton groups'):
            total=[g for g in db.groups if g['id'] in ids]
            st.write(f"{sum(g['n'] for g in total):,} eligible reports · {len(total)} groups · {len(total)-len(gs)} singletons set aside.")
    else:
        counts={v:sum(bool(s[k].strip()) for s in ss) for k,v in FIELDS.items()}
        counts['Specific inheritance']=sum(s['inheritance'] in MODES for s in ss)
        chart('Documented fields per submission',counts,len(ss))
        chart('Variant records',{'Population frequency':sum(bool(v['frequency']) for v in vs)},len(vs))
        chart('Comparable groups',{'Blank inheritance':sum(not g['inheritance'] for g in gs)},len(gs))
        st.write('Evaluation dates record when reports were assessed. Methods describe criteria. Comments are submitted text. PubMed IDs may cite guidelines. Population frequency describes a sampled population.')
        pair(d['caution'])
        st.caption('Functional evidence was not systematically assessed because structured information was insufficient for reliable automated evaluation.')
    download('dashboard',chart_rows)

def sources(v,s):
    meta=db.meta[s['scv']]
    st.markdown(f"**{s['scv']}** · [Find this SCV in ClinVar]({v['url']})")
    for name,value in [('Organization',s['submitter']),('Disease',s['condition']),('MedGen',s['cuis']),('Inheritance',s['inheritance']),('Submitted label',s['raw_label']),('Normalized tier',s['label']),('Review',s['review']),('Assertion',s['assertion']),('Evaluated',s['evaluated']),('Submitted',meta['submitted']),('Updated',s['updated']),('Assertion method',s['method']),('Comment',s['comment']),('Citation locations',meta['pmid_locations'])]:
        st.write(name+' · '+(value or 'Unavailable'))
    if s['pmids']:st.markdown('PubMed · '+' · '.join(f'[{i}](https://pubmed.ncbi.nlm.nih.gov/{i}/)' for i in s['pmids'].split(' | ') if i.isdigit()))

def timeline(v,g):
    st.subheader('Evaluation timeline')
    pair(d['timeline'])
    st.caption('Equal row spacing represents order only. Undated reports appear last. A later date does not establish correctness.')
    rows=sorted(g['rows'],key=lambda s:(s['evaluated'] or '9999',s['scv']))
    for s in rows:
        color=colors[TIERS[s['label']]]
        html(f"""<div class="wrap" style="border-left:4px solid {color};padding-left:13px"><b>{s['evaluated'] or 'Date unavailable'}</b> · <span style="color:{color};font-weight:650">{esc(s['raw_label'])}</span><br>{esc(s['submitter'])}<br><small>{esc(s['review'])}</small></div>""")
        with st.expander('Source · '+s['scv']):sources(v,s)

def identity(v):
    st.subheader(f"{v['gene']} · {v['id']}")
    st.write(v['name'])
    st.markdown(f"[ClinVar {v['vcv']}]({v['url']}) · Aggregate classification **{v['aggregate']}**")
    st.caption(v['review']+' · Variant record updated '+v['updated'])

def group_panel(v,g,show_timeline=False):
    if not g:
        pair(d['no_context'])
        st.caption('Use Variant evidence to inspect the matching reports or reset filters to check other contexts.')
        return
    rows=g['rows']
    orgs=len({s['org'] for s in rows})
    dist=' · '.join(f'{n} {lab}' for lab,n in g['labels'].items())
    tag('GeneGuard finding')
    st.subheader(g['result'])
    st.write(f"{g['condition']} · {g['cui']}")
    st.markdown(f"**{orgs} organizations** · {dist}")
    st.caption('Inheritance · '+(g['inheritance'] or 'Unspecified'))
    pair(db.bilingual(v,g))
    if show_timeline:timeline(v,g)
    st.subheader('How GeneGuard reached this result')
    family={'P':'pathogenic family','B':'benign family','U':'uncertain'}
    fam=', '.join(sorted({family[TIERS[k]] for k in g['labels']}))
    checks=[('Passed',f"One variant · {v['id']}"),('Passed','Mapped disease · '+g['cui']),
            ('Passed',f"{len(rows)} eligible current disease reports in this group"),
            ('Passed',f'{orgs} distinct organization IDs. Shared evidence remains possible.'),
            ('Passed' if g['inheritance'] in MODES else 'Information unavailable',g['inheritance'] or 'Inheritance field blank for every member'),
            ('Passed','Normalized tiers · '+dist),('Requires context',fam),
            ('Comparison completed' if orgs>1 else 'Requires context',g['result'])]
    with st.container(border=True):
        for status,detail in checks:
            col={'Passed':'#157347','Comparison completed':'#086977'}.get(status,'#9B4307')
            html(f'<div class="wrap"><span class="badge" style="color:{col}">{status}</span> · {esc(detail)}</div>')
    st.caption('GeneGuard uses its own comparison rules. It cannot determine which interpretation is clinically correct.')
    with st.expander('Why this rule was applied'):
        pair(d[g['result']])
        st.write('A benign-family label alongside a pathogenic-family label takes priority. Next check mixed VUS, then differences within one family, then identical labels. One report is insufficient.')
        st.caption('These comparisons include qualifying reports even if an expert panel determines the ClinVar summary.')
    with st.expander('Classification category definitions'):
        for c in CATS+['Insufficient']:
            st.markdown('**'+c+'**')
            pair(d[c])
    st.subheader('Individual submitted classifications')
    st.dataframe(pd.DataFrame([{'Submitted label':s['raw_label'],'Organization':s['submitter'],'Normalized':s['label'],'SCV':s['scv'],'Review':s['review'],'Evaluation':s['evaluated'] or 'Unavailable'} for s in rows]),hide_index=True,width='stretch')
    with st.expander('Source records involved'):
        record_picker(v,rows,'source')
    if not show_timeline and orgs>1:timeline(v,g)

def record_picker(v,rows,prefix):
    if not rows:
        st.caption('No submissions here.')
        return
    scv=st.selectbox('Inspect one submission',[s['scv'] for s in rows],format_func=lambda x:x+' · '+db.scvs[x]['submitter'],key=prefix+str(hash(tuple(s['scv'] for s in rows))))
    sources(v,db.scvs[scv])

def exclusions(v):
    rejected=[s for s in db.by_id[v['id']] if s['scv'] in db.reasons]
    with st.expander(f"Excluded submissions for this variant · {len(rejected)}"):
        st.caption('Eligible reports in other contexts form separate groups. They are not counted as exclusions.')
        if rejected:
            st.dataframe(pd.DataFrame([{'SCV':s['scv'],'Reason':db.reasons[s['scv']],'Organization':s['submitter']} for s in rejected]),hide_index=True)
            record_picker(v,rejected,'excluded-scv')

def glossary():
    with st.expander('Genetics glossary · শব্দার্থ'):
        term=st.selectbox('Scientific term',sorted(d['terms']))
        pair(d['terms'][term])
        st.caption('Prewritten explanations. Independent language review remains future work.')

def search_area():
    control('query','Find a variant',kind='text_input',placeholder='Gene, ID, disease, HGVS, VCV, RCV or SCV',max_chars=300)
    with st.expander('Advanced filters' if all(S[k]==v for k,v in filters.items() if k!='query') else 'Advanced filters · active'):
        control('aggregate','ClinVar aggregate · variant',['All']+sorted({v['aggregate'] for v in db.variants.values()}))
        control('quick','Comparison group',['All']+QUICK)
        control('mode','Group inheritance',['All','Specific','Blank','Explicit unknown'])
        control('year','Evaluation year · submission',['All']+db.years)
        control('field','Documentation · submission',['All']+list(FIELDS),format_func=lambda k:FIELDS.get(k,k))
        if S.field!='All':control('presence','Field status',['Documented','Missing'],'radio',horizontal=True)
        st.caption('Year and documentation must match the same report. A group is shown if it includes a match. Its comparison always includes all eligible members.')
    active=any(S[k]!=v for k,v in filters.items())
    if active or S.view!=HOME:
        a,b=st.columns(2)
        with a:button('Clear search',setval,query='',vid=None,context=None,missing='All')
        with b:button('Reset all filters',setval,**filters,context=None,vid=None,missing='All')
    if S.view==HOME and not active:return
    args={k:S[k] for k in filters}
    found=db.find(**args)
    count=len(found)
    if not count:
        st.warning(f"No match in this selection. GeneGuard covers {len(db.variants)} selected variants across {', '.join(db.genes)}. Other records may exist in ClinVar.")
        button('Return to all examples',go,HOME)
        return
    st.caption(f"{count} matching variant"+('s' if count!=1 else ''))
    if S.quick!='All':st.caption('Active group filter · '+S.quick)
    if S.vid not in found:setval(vid=next(iter(found)),context=None)
    vid=control('vid','Selected variant',list(found),format_func=lambda i:i+' · '+db.variants[i]['name'])
    keys,subset=found[vid]
    if S.context not in keys:setval(context=keys[0] if keys else None)
    if keys:control('context','Matched condition and inheritance',keys,format_func=group_name)
    g=db.index.get(S.context)
    v=db.variants[vid]
    if S.view==HOME:
        if g:st.write(g['condition'])
        button('Open comparison' if g else 'Inspect evidence',go,COMPARE if g else VAR,primary=True)
        button('Return to all examples',go,HOME)
        return
    identity(v)
    if g:st.caption('Selected context · '+g['condition']+' · '+g['cui']+' · '+(g['inheritance'] or 'Inheritance unspecified'))
    if S.view==VAR:
        st.write(v['type'])
        st.subheader(f'Matching submissions · {len(subset)} of {len(db.by_id[vid])}')
        st.caption('Variant-level matches include reports outside the selected group. Open Disagreements for group members.')
        st.dataframe(pd.DataFrame(subset)[['scv','raw_label','condition','submitter','evaluated','review']],hide_index=True)
        record_picker(v,subset,'variant')
        with st.expander('Condition accessions, HGVS and population frequencies'):
            for k in ['rcv','hgvs','frequency']:st.write(k.upper(),v[k] or 'Unavailable')
    elif S.view==COMPARE:
        group_panel(v,g)
    elif S.view==GAPS:
        st.subheader('Documentation in matching variant reports')
        st.caption(f"{db.audit['stats']['method_only']} submissions in the full snapshot cite PubMed only under assertion methods. A guideline citation may not concern this variant.")
        markers=[x['scv'] for x in db.functional if x['id']==vid]
        if markers:st.info('Separate observations outside the germline classification cohort · '+', '.join(markers))
        control('missing','Show records missing a field',['All']+list(FIELDS.values()))
        ev=[db.evidence[x['scv']] for x in subset if S.missing=='All' or db.evidence[x['scv']][S.missing]!='Documented']
        st.caption(f'{len(ev)} of {len(subset)} matching submission rows. This table filter does not change the comparison.')
        if ev:
            st.dataframe(pd.DataFrame(ev)[['scv',*FIELDS.values(),'Functional']],hide_index=True)
            download('documentation',ev)
        st.write('Functional studies may appear in prose. We could not assess them systematically. A citation, comment or method alone cannot establish evidence quality.')
    elif S.view==LANG:
        pair(db.bilingual(v,g))
        if g:
            for label in g['labels']:
                st.markdown('**'+label+'**')
                pair(d['terms'][label])
    exclusions(v)
    with st.expander('Download educational report'):
        st.caption('Covers the full selected comparison group or, if none qualifies, the matching submissions. Open HTML in a browser to print or save as PDF.')
        summary=' · '.join(f'{k} = {val}' for k,val in args.items() if val!=filters[k]) or 'No filters'
        report,table=db.export(v,g,g['rows'] if g else subset,summary)
        for label,data,fmt,mime in [('Print-friendly HTML',report,'html','text/html'),('Submission CSV',table,'csv','text/csv')]:
            st.download_button(label,data,f'GeneGuard_{vid}.{fmt}',mime,on_click='ignore')
    button('Return to all examples',go,HOME)

def demo():
    i=S.step
    st.progress((i+1)/4,text=f'Step {i+1} of 4 · '+['Agreement without certainty','Historical context','Opposing interpretations','Try the experiment'][i])
    with st.container(horizontal=True):
        if i:st.button('Previous',on_click=go,args=(DEMO,),kwargs={'step':i-1})
        st.button('Next' if i<3 else 'Finish demo',type='primary',on_click=go,args=(DEMO if i<3 else HOME,),kwargs={'step':i+1 if i<3 else 0})
        st.button('Restart demo',on_click=go,args=(DEMO,),kwargs={'step':0})
    if i==3:
        st.write('Switch on the requirement below. What happened to the opposing groups?')
        _,gs=gene_filter()
        lab(gs)
    else:
        key=CASES[i]
        g=db.index[key]
        v=db.variants[key[0]]
        pair(d['demo'+str(i+1)])
        identity(v)
        group_panel(v,g,i==1)
        button('Explore this variant',open_case,key)
    button('Open research dashboard',go,DASH,genes=[],section=sections[0])
    if i<3:button('Next step',go,DEMO,step=i+1,primary=True)
    button('Return home',go,HOME)

def home():
    svg=[]
    for i in range(22):
        a=50+34*math.sin(i*.38)
        y=6+8*i
        svg.append(f'<path d="M{a} {y} H{100-a}" stroke="#549aaf" stroke-width="1.6"/><circle cx="{a}" cy="{y}" r="3" fill="#83e1d7"/><circle cx="{100-a}" cy="{y}" r="3" fill="#e8f6ff"/>')
    intro=d['intro_lab'][S.language=='বাংলা']
    html(f"""<div class="hero"><svg aria-hidden="true" viewBox="0 0 100 180">{''.join(svg)}</svg>
    <div class="brand">Gene<span>Guard</span></div><h1>Explore genetic evidence.<br>Understand uncertainty.</h1><div class="ex">{intro}</div></div>""")
    search_area()
    a,b=st.columns(2)
    with a:button('Start Guided Demo',go,DEMO,step=0,primary=True)
    with b:button('Explore Research Findings',go,DASH,section=sections[0],genes=[])
    metrics([('Genetic variants',len(db.variants)),('Germline submissions',f'{len(db.subs):,}'),('Genes',len(db.genes)),('Comparable groups',len(db.comp))])
    st.caption('Fixed ClinVar sample · '+SNAP+' · '+', '.join(db.genes)+' · Education only')
    button('Try the inheritance experiment',go,LAB,strict=False,genes=[],excluded=False)
    st.subheader('Three records to explore')
    for col,key,desc in zip(st.columns(3),CASES,['Does agreement mean certainty?','Compare evaluation dates across organizations.','Read individual reports alongside the summary.']):
        with col.container(border=True):
            tag(db.variants[key[0]]['gene']+' / '+key[0])
            st.write(desc)
            button('Explore '+key[0],open_case,key)
    st.subheader('What can you explore?')
    st.caption('Open a matching group to inspect its classification, source reports and missing information.')
    cols=st.columns(2)
    for i,name in enumerate(QUICK):
        with cols[i%2]:button('Show '+name.lower().replace('vus','VUS'),quick_find,name)

def methods():
    st.subheader('When do submissions agree, and what does agreement tell us?')
    st.write('GeneGuard helps students trace disagreements to reports and compare what each record documents. Deterministic Python rules and editable English and Bangla templates explain the result. No model predicts a diagnosis.')
    st.subheader('Selection and preprocessing')
    st.write(f'We retrieved ClinVar XML on {SNAP}. We purposively selected 20 human variants per gene, cycling through summary labels and favoring larger submission sets. We retained versioned accessions and normalized the five supported tiers. The app searches only this snapshot.')
    st.write('Eligible current, unflagged germline disease assertions require an organization ID and one specific mapped MedGen disease. Match Variation ID, mapped disease and identical inheritance text. Blank matches blank. Explicit unknown values are separate. Remove every report of a repeated organization within a context. Compare at least two distinct organizations.')
    for c in CATS+['Insufficient']:
        st.markdown('**'+c+'**')
        pair(d[c])
    st.write('Opposing families take priority over mixed uncertainty. Our categories differ from ClinVar aggregation. The post hoc experiment keeps only autosomal dominant, autosomal recessive or semidominant groups. Exclusion cannot resolve disagreement.')
    st.subheader('Documentation and verification')
    st.write('Check the submitted evaluation date, assertion method, classification comment and numeric PubMed IDs anywhere in each submission. Frequency comes from the variant record. Public comment indicators link back to ClinVar. Field availability cannot measure evidence quality.')
    st.write('A separate XML and SQLite implementation reproduced group membership and outcomes. Software fixtures check edge cases. This is technical verification. Groups share variants and may share evidence. Results cannot estimate ClinVar-wide prevalence. Independent scientific and Bangla review and student comprehension testing remain future work.')
    st.markdown('[ClinVar identifiers](https://www.ncbi.nlm.nih.gov/clinvar/docs/identifiers/) · [Classifications](https://www.ncbi.nlm.nih.gov/clinvar/docs/clinsig/) · [Review status](https://www.ncbi.nlm.nih.gov/clinvar/docs/review_status/) · [Richards et al., ACMG/AMP](https://pubmed.ncbi.nlm.nih.gov/25741868/) · [Harrison et al., laboratory comparisons](https://pubmed.ncbi.nlm.nih.gov/28301460/)')
    st.caption('NCBI ClinVar contributors supply the records. NIH does not independently verify each submission. Online records can change. External links need internet.')

with st.sidebar:
    html('<div class="brand">Gene<span>Guard</span></div>')
    tag('Genomics / Teaching lab')
    control('view','Navigate',pages,'radio',label_visibility='collapsed')
    st.divider()
    st.caption('Fixed ClinVar dataset · '+SNAP)
    st.caption('Educational use only. No diagnosis or personal risk estimates.')
with st.container(horizontal=True,vertical_alignment='center'):
    if S.view!=HOME:st.button('Home',on_click=go,args=(HOME,))
    control('language','Explanation language',['English','বাংলা','Both'],'radio',horizontal=True,label_visibility='collapsed')
if S.view==HOME:home()
else:
    tag('GeneGuard / '+S.view)
    st.title({COMPARE:'Compare submissions',LAB:'Interactive Research Lab',LANG:'One record, two languages',ABOUT:'About the research'}.get(S.view,S.view))
    if S.view==DEMO:demo()
    elif S.view==LAB:
        _,gs=gene_filter()
        lab(gs)
    elif S.view==DASH:dashboard()
    elif S.view==ABOUT:methods()
    else:
        search_area()
        with st.container(horizontal=True):
            for name in [COMPARE,VAR,GAPS,LANG]:
                if name!=S.view:st.button(name,on_click=go,args=(name,))
glossary()
st.divider()
tag('GeneGuard · ClinVar teaching snapshot')
pair(d['caution'])
