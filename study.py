"""Read-only indexes and computations shared by every view."""
from core import APP, FIELDS, ORDER, TIERS, load, read, compare, Counter, defaultdict
import json, io, csv, html, base64
from datetime import datetime, timezone
from functools import lru_cache

MODES = {'Autosomal dominant inheritance', 'Autosomal recessive inheritance', 'Semidominant inheritance'}
VUS = 'Uncertain significance'
CATS = ['Exact agreement', 'Compatible', 'With uncertainty', 'Opposing']
QUICK = ['Opposing interpretations','Unanimous uncertainty','Missing inheritance','Exact agreement','Compatible differences','Differences involving VUS']
CASES = [('439071','C0010674',''),('17676','C2676676',''),('3736','C0745103','')]
SNAP = '16 December 2026'
esc = html.escape

def uid(g):
    return g['id'],g['cui'],g['inheritance']

def tally(groups):
    counts=Counter(g['result'] for g in groups)
    return dict(groups=len(groups), variants=len({g['id'] for g in groups}),
        reports=sum(g['n'] for g in groups), outcomes={c:counts[c] for c in CATS},
        all_vus=sum(g['all_vus'] for g in groups), any_vus=sum(g['any_vus'] for g in groups),
        opposing_vus=sum(g['any_vus'] and g['result']=='Opposing' for g in groups))

def experiment(groups,strict):
    # The exact inheritance value is already part of the group key.
    # Dropping entire strata therefore leaves all other member sets intact.
    kept,removed=[],[]
    for g in groups:
        (removed if strict and g['inheritance'] not in MODES else kept).append(g)
    return kept,removed

def csv_bytes(rows):
    stream=io.StringIO(newline='')
    writer=csv.DictWriter(stream,fieldnames=list(rows[0]))
    writer.writeheader()
    for row in rows:
        writer.writerow({k:("'"+v if isinstance(v,str) and v.lstrip().startswith(('=','+','-','@')) else v) for k,v in row.items()})
    return stream.getvalue().encode('utf-8-sig')

@lru_cache(maxsize=1)
def font():
    return base64.b64encode((APP/'fonts/Bangla.ttf').read_bytes()).decode()

class Study:
    def __init__(self):
        vs,ss,ev=load()
        self.variants={v['id']:v for v in vs}
        self.genes=sorted({v['gene'] for v in vs})
        self.subs=ss
        self.by_id=defaultdict(list)
        self.scvs={s['scv']:s for s in ss}
        self.evidence={s['scv']:s for s in ev}
        self.meta={s['scv']:s for s in read(APP/'source_audit.csv')}
        self.functional=read(APP/'functional_markers.csv')
        self.words=json.loads((APP/'templates.json').read_text(encoding='utf8'))
        self.audit=json.loads((APP/'verified_results.json').read_text(encoding='utf8'))
        self.groups,self.reasons=compare(ss)
        self.index={}
        self.contexts=defaultdict(list)
        self.search_text={v['id']:' '.join(v[k] for k in ('gene','vcv','name','hgvs','rcv','aggregate')).casefold() for v in vs}
        for s in ss:self.by_id[s['id']].append(s)
        for g in self.groups:
            rows=[self.scvs[x] for x in g['members'].split()]
            g['rows']=rows
            g['labels']=Counter(x['label'] for x in rows)
            g['all_vus']=g['n']>1 and g['labels'][VUS]==g['n']
            g['any_vus']=VUS in g['labels']
            self.index[uid(g)]=g
            self.contexts[g['id']].append(uid(g))
        self.comp=[g for g in self.groups if g['n']>1]
        self.years=sorted({s['evaluated'][:4] for s in ss if s['evaluated']},reverse=True)
        if tally(self.comp)!=self.audit['primary'] or len(vs)!=self.audit['variants'] or len(ss)!=self.audit['germline']:
            raise ValueError('Mismatched ClinVar files')

    def find(self,query='',aggregate='All',quick='All',year='All',field='All',mode='All',presence='Documented'):
        """Return variant -> matching contexts and submission IDs. Never recalculate a label on a subset."""
        q=query.strip().casefold()
        output={}
        for vid,v in self.variants.items():
            if aggregate!='All' and v['aggregate']!=aggregate:continue
            if q.isdigit() and q!=vid:continue
            whole=not q or q==vid or q in self.search_text[vid]
            rows=[s for s in self.by_id[vid] if
                (whole or any(q in s[k].casefold() for k in ('condition','matched','scv','raw_label'))) and
                (year=='All' or s['evaluated'].startswith(year)) and
                (field=='All' or bool(s[field].strip())==(presence=='Documented'))]
            if not rows:continue
            ids={s['scv'] for s in rows}
            keys=[]
            for key in self.contexts.get(vid,()):
                g=self.index[key]
                if not any(s['scv'] in ids for s in g['rows']):continue
                if mode=='Specific' and key[2] not in MODES:continue
                if mode=='Blank' and key[2]:continue
                if mode=='Explicit unknown' and (not key[2] or key[2] in MODES):continue
                if quick!='All':
                    if g['n']<2:continue
                    result=g['result']
                    if not [result=='Opposing',g['all_vus'],not key[2],result=='Exact agreement',result=='Compatible',result=='With uncertainty'][QUICK.index(quick)]:continue
                keys.append(key)
            if not keys and (quick!='All' or mode!='All'):continue
            output[vid]=(keys,rows)
        return output

    def bilingual(self,v,g):
        d=self.words
        def line(i):
            parts=[d['intro'][i].format(gene=v['gene'],id=v['id'],label=v['aggregate'])]
            if g:
                parts.append(d['all_vus' if g['all_vus'] else g['result']][i])
                if not g['inheritance']:parts.append(d['unspecified'][i])
                if g['result']=='Opposing' and g['any_vus']:parts.append(d['priority'][i])
            else:parts.append(d['no_context'][i])
            parts.append(d['frequency'][int(bool(v['frequency']))][i])
            return ' '.join(parts)
        return [line(0),line(1)]

    def export(self,v,g,rows,filters):
        now=datetime.now(timezone.utc).date().isoformat()
        context=(g['condition']+' · '+g['cui']+' · '+(g['inheritance'] or 'Unspecified inheritance')) if g else 'No matching eligible context'
        verdict=g['result'] if g else 'No comparison'
        n=g['n'] if g else 0
        en,bn=self.bilingual(v,g)
        data=[]
        for s in rows:
            data.append(dict(gene=v['gene'],variation_id=v['id'],vcv=v['vcv'],aggregate=v['aggregate'],context=context,
                eligible_organizations=n,comparison=verdict,scv=s['scv'],organization=s['submitter'],condition=s['condition'],
                reported=s['raw_label'],normalized=s['label'],inheritance=s['inheritance'],review=s['review'],evaluated=s['evaluated'],
                exclusion=self.reasons.get(s['scv'],''),**{name:self.evidence[s['scv']][name] for name in FIELDS.values()},
                population_frequency=v['frequency'] or 'Not recorded',source=v['url'],snapshot=SNAP,generated_utc=now))
        body=[]
        for rec in data:
            docs=' · '.join(k+' — '+rec[k] for k in FIELDS.values())
            body.append('<section><b>'+esc(rec['scv']+' · '+rec['organization'])+'</b><p>'+esc(rec['reported']+' · '+rec['review']+' · '+(rec['evaluated'] or 'Undated'))+'</p>'+esc(docs)+'<br>'+esc(rec['exclusion'])+'</section>')
        page=f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
        <title>GeneGuard · {esc(v['id'])}</title><style>@font-face{{font-family:BN;src:url(data:font/ttf;base64,{font()})}}
        body{{max-width:780px;margin:4% auto;padding:16px;color:#10243E;font:16px/1.6 Arial;overflow-wrap:anywhere}}
        h1,h2,a{{color:#086975}}section{{border-top:1px solid #bcd7df;padding:12px 0;break-inside:avoid}}[lang=bn]{{font-family:BN}}</style>
        <h1>GeneGuard · {v['gene']} {v['id']}</h1>{esc(v['name'])}<p>Snapshot {SNAP} · Generated {now} UTC</p>
        <a href="{esc(v['url'])}">ClinVar {esc(v['vcv'])}</a> · Aggregate {esc(v['aggregate'])}
        <p>Selection filters · {esc(filters)}</p><h2>{esc(verdict)}</h2>{esc(context)} · {n} eligible organizations
        <p>{esc(en)}</p><p lang="bn">{esc(bn)}</p>
        <p>Match current eligible germline reports by variant, mapped disease and identical inheritance. Remove repeated organizations. Opposing families take priority over mixed uncertainty. Compare all eligible members of the selected group, even when only one matched a search.</p>
        <p>Documentation does not establish evidence quality. Functional evidence was not systematically assessed. Education only. No medical advice or diagnosis.</p>
        <p lang="bn">{esc(self.words['caution'][1])}</p><h2>Source submissions</h2>Find each SCV in the linked variant record.{''.join(body)}</html>"""
        return page.encode('utf8'),csv_bytes(data)
