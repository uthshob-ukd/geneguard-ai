import csv,json
from collections import defaultdict,Counter
from pathlib import Path

APP=Path(__file__).resolve().parent
ROOT=APP.parent
DATA=APP/'data'
RESULT=ROOT/'04_Experiments'/'Results'
def read(path):
    with path.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def save(path,rows):
    path.parent.mkdir(exist_ok=True,parents=True)
    with path.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
def load():
    return tuple(read(DATA/(t+'.csv')) for t in ('variants','submissions','evidence'))
TIERS={'Pathogenic':'P','Likely pathogenic':'P','Uncertain significance':'U','Benign':'B','Likely benign':'B'}
ORDER=['Opposing','With uncertainty','Compatible','Exact agreement','Insufficient']
def classify(labels):
    if len(labels)<2:return ORDER[-1]
    kinds={TIERS[x] for x in labels}
    if {'P','B'}<=kinds:return ORDER[0]
    if len(kinds)>1:return ORDER[1]
    return ORDER[2] if len(set(labels))>1 else ORDER[3]
def exclusion(s):
    if s['status']!='current':return 'Inactive'
    if s['assertion']!='variation to disease':return 'Other assertion'
    if not s['org']:return 'No organization ID'
    if not s['label']:return 'No classification'
    if s['label'] not in TIERS:return 'Outside five tiers'
    if 'flagged' in s['review'].lower():return 'Flagged'
    if not s['matched']:return 'Ambiguous or unspecified disease'
    return ''
def compare(subs):
    bins=defaultdict(list)
    reasons={}
    for s in subs:
        reason=exclusion(s)
        if reason:reasons[s['scv']]=reason
        else:bins[s['id'],s['matched'],s['inheritance']].append(s)
    groups=[]
    for (vid,cui,mode),rows in bins.items():
        counts=Counter(x['org'] for x in rows)
        kept=[]
        for s in rows:
            if counts[s['org']]>1:reasons[s['scv']]='Repeated organization in context'
            else:kept.append(s)
        if kept:
            groups.append(dict(id=vid,cui=cui,condition=kept[0]['condition'],inheritance=mode,n=len(kept),
                result=classify([s['label'] for s in kept]),members=' '.join(s['scv'] for s in kept)))
    return sorted(groups,key=lambda g:(ORDER.index(g['result']),-g['n'])), reasons
DOC='Documented'
ND='Not documented in field'
UA='Unable to assess'
FIELDS={'pmids':'PubMed ID','method':'Assertion method','comment':'Classification comment','evaluated':'Evaluation date'}
def assess(s):
    return dict(id=s['id'],scv=s['scv'],**{v:DOC if s[k].strip() else ND for k,v in FIELDS.items()},Functional=UA)
def search(vs,ss,q):
    q=q.strip().casefold()
    if q.isdigit():return [v for v in vs if v['id']==q]
    extra={s['id'] for s in ss if q in s['scv'].casefold()} if q.startswith('scv') else set()
    return [v for v in vs if v['id'] in extra or any(q in v[k].casefold() for k in ('gene','name','vcv','rcv','hgvs'))]
def explain(v,g):
    d=json.loads((APP/'templates.json').read_text(encoding='utf8'))
    key=g['result'] if g else 'Excluded'
    return [d['intro'][i].format(gene=v['gene'],id=v['id'],label=v['aggregate'])+' '+d[key][i]+' '+d['frequency'][int(bool(v['frequency']))][i] for i in range(2)]
