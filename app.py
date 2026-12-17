"""Streamlit shell. Only the public snapshot is sent to each visitor."""
import json
import streamlit as st
from study import APP, Study, CASES, MODES, uid, font, experiment, tally

st.set_page_config(page_title="GeneGuard", layout="wide", initial_sidebar_state="collapsed")

@st.cache_data(show_spinner=False)
def public_model():
    db = Study()
    retained, _ = experiment(db.comp, True)
    keys = {uid(g) for g in retained}
    if tally(retained)['groups'] != db.audit['specific']['groups']:
        raise ValueError('Snapshot mismatch')
    groups = [dict(id=g['id'], cui=g['cui'], condition=g['condition'], mode=g['inheritance'],
                   result=g['result'], keep=uid(g) in keys, allV=g['all_vus'], anyV=g['any_vus'],
                   members=g['members'].split()) for g in db.groups]
    subs = [dict(s, comment=bool(s['comment']), reason=db.reasons.get(s['scv'],''),
                 **{k:v for k,v in db.meta[s['scv']].items() if k!='scv'}) for s in db.subs]
    model = dict(variants=list(db.variants.values()), subs=subs, groups=groups,
                 cases=[db.groups.index(db.index[key]) for key in CASES],
                 words=db.words, markers=db.functional, modes=sorted(MODES), font=font())
    return json.dumps(model,ensure_ascii=False,separators=(',',':'))

def asset(name):
    return (APP/name).read_text(encoding='utf8')

try:
    model=public_model()
except (ValueError,KeyError,OSError,IndexError):
    st.error("Could not verify the study files. Restore the complete release. / গবেষণার ফাইল যাচাই করা যায়নি। সম্পূর্ণ প্যাকেজটি আবার খুলুন।")
    st.stop()

st.html("""<style>.stMainBlockContainer{max-width:100%!important;padding:0!important}
header[data-testid=stHeader]{display:none!important}.stMain{background:#f5f8fb}</style>""")
# Component source is local. Dataset text is passed as data, never executable code.
source = '\n'.join(asset(x+'.js') for x in ['ui','demo','lab','explorer','methods','events'])
portal=st.components.v2.component("geneguard.portal",html='<div id="gg-root"></div>',
        css=asset('style.css'), js='export default function(component){\n'+source+'\n}')
portal(data=model,key='exhibition')
