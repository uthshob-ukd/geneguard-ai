import streamlit as st
import pandas as pd
import html,base64
from core import *

st.set_page_config(page_title='GeneGuard AI',layout='wide',initial_sidebar_state='auto')
@st.cache_data
def font():
    return base64.b64encode((APP/'fonts/Bangla.ttf').read_bytes()).decode()
st.markdown('<style>@font-face{font-family:GGbn;src:url(data:font/ttf;base64,'+font()+') format("truetype");font-display:swap;unicode-range:U+0980-09FF}</style>',unsafe_allow_html=True)
st.markdown("""<style>
[data-testid=stAppDeployButton]{display:none} [data-testid=stMainBlockContainer]{max-width:1290px;padding:3.4rem 3.2rem}
[data-testid=stSidebarUserContent]{padding-top:2.6rem}
h1,h2,h3{letter-spacing:-.035em!important;color:#10243e!important}
h1{font-size:2.25rem!important}h2{font-size:1.5rem!important}
.k{color:#087582;font:700 12px 'Segoe UI';letter-spacing:1.7px;text-transform:uppercase;margin-bottom:8px}
.logo{font:700 26px 'Segoe UI';color:#10243e;letter-spacing:-1px;margin-bottom:5px}
.logo b{color:#087F8C}.bn{font:20px/1.65 GGbn,'Nirmala UI',sans-serif;color:#10243e}
.call{background:#edf8f8;border-left:4px solid #087f8c;padding:17px 22px;border-radius:3px 12px 12px 3px;margin:5px 0 10px}
[data-testid=stMetric]{border-top:3px solid #087f8c;padding:12px 5px}
[data-testid=stRadio] label p{font-family:GGbn,Arial,sans-serif}@media(max-width:760px){h1{font-size:1.7rem!important}.bn{font-size:18px}.call{overflow-wrap:anywhere}[data-testid=stMainBlockContainer]{padding:3.5rem 1rem}}
</style>""",unsafe_allow_html=True)
def block(s,cl='k'):st.markdown(f'<div class="{cl}">{html.escape(s)}</div>',unsafe_allow_html=True)
@st.cache_resource
def snapshot():
    v,s,e=load()
    g,r=compare(s)
    return v,s,e,g,r,json.loads((APP/'templates.json').read_text(encoding='utf8'))
try:vs,ss,es,groups,reasons,d=snapshot()
except Exception:
    st.error('Cannot read the snapshot. Restore the complete application and dataset folders, then restart.');st.stop()
pages=['Overview','Variant evidence','Disagreements','Evidence gaps','English & Bangla','Research dashboard','Methods & sources']
def jump(id):
    st.session_state.lookup=id
    st.session_state.filterlabel='All'
    st.session_state.page=pages[2]
with st.sidebar:
    st.markdown('<div class="logo">GeneGuard <b>AI</b></div>',unsafe_allow_html=True)
    st.caption('GENOMICS   /   TEACHING LAB')
    page=st.radio('Navigate',pages,key='page',label_visibility='collapsed')
    st.divider()
    block('Local ClinVar snapshot')
    st.caption('16 December 2026  ·  Fixed dataset')
    st.info('For education only. No diagnosis, treatment or personal risk estimates.')
idx=pages.index(page)
audit=json.loads((APP/'verified_results.json').read_text(encoding='utf8'))
summary=audit['primary']
if len(vs)!=audit['variants'] or len(ss)!=audit['germline'] or Counter(x['result'] for x in groups if x['n']>1)!=summary['outcomes']:
    st.error('Dataset and summary versions differ. Restore the complete release.');st.stop()
if idx>0:st.caption('Education only. No diagnosis or personal risk assessment.')
block('GeneGuard AI   /   '+page)
st.title(['Explore genetic evidence. Understand uncertainty.','Variant evidence','Compare submissions','What does the record document?','One record, two languages','Research dashboard','Methods and sources'][idx])
if idx==0:
    st.write('Explore a teaching sample of 20 variants each from BRCA1, CFTR, LDLR, MYH7 and PAH. Search these records only. No diagnosis or personal risk assessment. Use the menu to change views.')
    for col,(key,val) in zip(st.columns(4),[('Variants',len(vs)),('Germline submissions',len(ss)),('Genes',len(set(v['gene'] for v in vs))),('Comparable groups',sum(g['n']>1 for g in groups))]):col.metric(key,f'{val:,}')
if idx<5:
    a,b=st.columns([1.6,1])
    q=a.text_input('Find a variant',placeholder='Gene, Variation ID, HGVS, VCV, RCV or SCV',key='lookup')
    f=b.selectbox('ClinVar germline classification',['All']+sorted({v['aggregate'] for v in vs}),key='filterlabel')
    matches=[v for v in search(vs,ss,q) if f=='All' or v['aggregate']==f]
    if not matches:
        st.warning('No matching local variant. Clear the search or change the classification filter.');st.stop()
    matches.sort(key=lambda v:v['id']!='3736')
    choices={v['id']:v for v in matches}
    if idx==0:
        if q or f!='All':
            st.caption(f'{len(matches)} matching variants')
            for v in matches:st.button(v['id']+'  ·  '+v['name'],on_click=jump,args=(v['id'],))
        else:
            st.subheader('Three records to explore')
            for col,vid,tag,desc in zip(st.columns(3),['17676','439071','3736'],['Different dates','Shared uncertainty','Opposing labels'],['Read six reports from different organizations.','See five reports agree on uncertainty.','Compare the summary with eleven reports.']):
                with col.container(border=True):
                    block(tag)
                    st.subheader(choices[vid]['gene']+'   /   '+vid)
                    st.write(desc)
                    st.button('Explore '+vid,on_click=jump,args=(vid,),type='primary')
            st.caption('Purposive teaching sample. Counts describe these records only. External source links need internet.')
        st.stop()
    vid=st.selectbox(f'Variant  ·  {len(matches)} found',list(choices),format_func=lambda i:i+'  /  '+choices[i]['name'],key='selected')
    v=choices[vid]
    subs=[s for s in ss if s['id']==vid]
    ev=[e for e in es if e['id']==vid]
    gs=[g for g in groups if g['id']==vid]
    st.markdown(f"**{v['gene']}**　 [{v['vcv']}]({v['url']})　 ClinVar aggregate　 **{v['aggregate']}**")
    if idx in (2,4):
        g=st.selectbox('Matched condition and inheritance',gs,format_func=lambda x:f"{x['condition']}  /  {x['inheritance'] or 'inheritance unspecified'}  /  {x['result']}",key='group') if gs else None
def table(rows,cols):
    if rows:st.dataframe(pd.DataFrame(rows)[cols].rename(columns={'raw_label':'Reported label','scv':'SCV','condition':'Condition','submitter':'Submitter','review':'Review','evaluated':'Evaluated','reason':'Reason','inheritance':'Inheritance'}),hide_index=True,width='stretch',height=min(355,len(rows)*36+40))
    else:st.caption('No records in this subset.')
if idx==1:
    st.caption(f"{v['type']}  ·  {v['review']}  ·  Updated {v['updated']}")
    st.subheader(f'ClinVar submissions ({len(subs)})')
    table(subs,['scv','raw_label','condition','submitter','evaluated','review'])
    s=st.selectbox('Inspect one submission',subs,format_func=lambda x:x['scv']+'  /  '+x['submitter'])
    meta=next(z for z in read(APP/'source_audit.csv') if z['scv']==s['scv'])
    st.caption('Submission date '+(meta['submitted'] or '—')+'  /  PubMed locations: '+(meta['pmid_locations'] or '—'))
    for key in ['condition','cuis','assertion','raw_label','inheritance','review','method','evaluated','updated','comment']:
        st.write('**'+({'cuis':'MedGen IDs','raw_label':'Reported label'}.get(key,key.title()))+'**  '+(s[key] or '—'))
    st.markdown('PubMed IDs  '+('  '.join(f'[{i}](https://pubmed.ncbi.nlm.nih.gov/{i}/)' for i in s['pmids'].split(' | ') if i) or '—'))
    st.caption('A dash means the selected field is empty.')
    with st.expander('Condition accessions, HGVS and population frequencies'):
        for k in ['rcv','hgvs','frequency']:st.write(k.upper(),v[k] or '—')
elif idx==2:
    if g:
        keep=[s for s in subs if s['scv'] in g['members'].split()]
        st.subheader('GeneGuard finding  /  '+g['result'])
        st.caption(f"{g['cui']}  ·  {g['n']} organizations  ·  "+'   /   '.join(f'{n} {k}' for k,n in Counter(s['label'] for s in keep).items()))
        ordered=sorted(keep,key=lambda s:['Benign','Likely benign','Uncertain significance','Likely pathogenic','Pathogenic'].index(s['label']))
        for col,s in zip(st.columns(2),[ordered[0],ordered[-1]][:min(len(keep),2)]):
            with col.container(border=True):
                block(s['scv'])
                st.subheader(s['raw_label'])
                st.write(s['submitter'])
                st.caption('Evaluated '+(s['evaluated'] or '—'))
        labels={x['label'] for x in keep}
        txt=d[g['result']][0]
        if g['n']>1 and labels=={'Uncertain significance'}:txt=d['all_vus'][0]
        if 'Uncertain significance' in labels and g['result']=='Opposing':txt+=' A VUS is also present. Opposition takes priority.'
        block(txt,'call')
        st.caption('Inheritance is blank in all these submissions. Different inheritance contexts may be hidden.' if not g['inheritance'] else 'Matched field: '+g['inheritance'])
        with st.expander('Why this result?'):
            st.write('Current germline disease reports share Variation ID '+vid+' and MedGen '+g['cui']+'. We accept five normalized tiers, exclude flagged records and remove repeated organization IDs within this context.')
            st.write('One organization → insufficient. Otherwise check in order: opposing families, VUS plus another tier, within-family difference, exact agreement.')
            st.write('Source labels: '+', '.join(sorted(labels)))
            st.caption('Dates belong to different submitters. They do not show a single laboratory changing its mind.')
        keep.sort(key=lambda x:x['evaluated'] or '9999')
        table(keep,['scv','raw_label','submitter','review','evaluated'])
    else:st.info(d['Excluded'][0])
    with st.expander('Other submissions and exclusions'):
        table([dict(s,reason=reasons.get(s['scv'],'Different condition or inheritance group')) for s in subs if not g or s['scv'] not in g['members'].split()],['scv','reason','condition','inheritance','raw_label'])
    st.caption('Compare five germline tiers within one MedGen disease and inheritance stratum. Unknown inheritance can hide differences. ClinVar applies separate review rules.')
elif idx==3:
    block('Population frequency  /  variant')
    st.write(v['frequency'] or 'Not documented in the structured allele frequency list.')
    st.subheader('Documentation in retrieved ClinVar records')
    st.caption(f"{audit['stats']['method_only']} submissions cite PubMed only under assertion methods. A citation can point to a guideline.")
    func=[x for x in read(APP/'functional_markers.csv') if x['id']==vid]
    if func:st.info('Separate functional observation records outside the classification sample: '+', '.join(x['scv'] for x in func)+'. Their scientific strength has not been assessed.')
    st.caption('Each row is one germline submission. A blank field cannot establish that scientific evidence is absent.')
    options=['All']+list(FIELDS.values())
    field=st.selectbox('Show records missing a field',options)
    table([x for x in ev if field=='All' or x[field]==ND],['scv',*FIELDS.values(),'Functional'])
    st.write('Functional studies may appear in prose. We leave their presence unassessed. A PubMed ID may cite guidelines. A comment or method alone cannot establish evidence quality.')
elif idx==4:
    lang=st.radio('Display',['Both','English','বাংলা'],horizontal=True)
    def pair(values):
        if lang!='বাংলা':st.write(values[0])
        if lang!='English':block(values[1],'bn call')
    pair(explain(v,g))
    if g and not g['inheritance']:pair(d['unspecified'])
    if g and g['n']>1 and all(x['label']=='Uncertain significance' for x in subs if x['scv'] in g['members'].split()):pair(d['all_vus'])
    st.subheader('Genetics glossary')
    term=st.selectbox('Scientific term',list(d['terms']),index=7)
    pair(d['terms'][term])
    st.caption('Fixed educational templates based on ClinVar and ACMG/AMP terminology. Independent Bangla review pending. See Methods and sources.')
elif idx==5:
    block(f"Full sample • {summary['all_vus']} of {summary['outcomes']['Exact agreement']} exact groups were entirely VUS. {summary['any_vus']} groups included a VUS. Requiring documented inheritance excluded {audit['excluded_pct']}% of groups, including both opposing cases. The differences remain unresolved.",'call')
    pick=st.multiselect('Filter sample by gene',sorted({v['gene'] for v in vs}))
    ids={v['id'] for v in vs if not pick or v['gene'] in pick}
    for title,rows,k in [('ClinVar classifications by variant',vs,'aggregate'),('GeneGuard groups including singletons',groups,'result')]:
        counts=Counter(x[k] for x in rows if x['id'] in ids)
        st.subheader(f'{title}  (n = {sum(counts.values())})')
        st.bar_chart(pd.DataFrame({'Count':counts}),horizontal=True,color='#087F8C')
    rows=[x for x in es if x['id'] in ids]
    st.subheader(f'Documented fields across {len(rows)} SCVs')
    st.bar_chart(pd.DataFrame({'Count':{x:sum(r[x]==DOC for r in rows) for x in FIELDS.values()}}),horizontal=True,color='#087F8C')
    st.caption('Hover for counts. A variant can have multiple groups. Sampling favors label diversity and higher submission counts.')
else:
    st.write('This learning tool uses deterministic Python rules and editable language templates. It has no trained model. The snapshot samples 20 variants per gene across five genes, cycling through aggregate labels and favoring larger submission counts.')
    st.subheader('How comparisons work')
    st.write('Group current, unflagged germline disease assertions by Variation ID, single mapped MedGen disease and identical inheritance text. Blank matches blank. Explicit unknown terms remain distinct. Exclude repeated organizations within a group and nonstandard labels. Two distinct organizations are required.')
    for k in ORDER:st.write('**'+k+'**  '+d[k][0])
    st.write('Opposition takes priority over a difference involving uncertainty. We include eligible lower-review submissions even when an expert panel determines the ClinVar summary. No clinical judgement or individual risk follows from these counts.')
    st.subheader('Field definitions')
    st.write('Check nonempty SCV assertion method, evaluation date, classification comment and numeric PubMed citation anywhere in the submission. Read population frequency separately from the VCV simple allele. Free text is preserved without inferring functional results.')
    st.markdown('[ClinVar classifications](https://www.ncbi.nlm.nih.gov/clinvar/docs/clinsig/)　 [Review status](https://www.ncbi.nlm.nih.gov/clinvar/docs/review_status/)　 [ACMG/AMP](https://pubmed.ncbi.nlm.nih.gov/25741868/)　 [Laboratory comparisons](https://pubmed.ncbi.nlm.nih.gov/28301460/)')
    st.caption('Educational use only. No clinical validation or learner outcomes. NIH does not independently verify submitted information. Records may change after retrieval.')
