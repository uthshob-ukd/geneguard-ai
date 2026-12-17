import csv,io,unittest
from study import Study,CASES,QUICK,experiment,tally,uid,MODES
from core import compare,FIELDS

class TestStudy(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db=Study()

    def test_baseline(self):
        d=self.db
        self.assertEqual(tally(d.comp),d.audit['primary'])
        self.assertEqual(len(d.groups),d.audit['groups'])
        self.assertEqual(len(d.find()),len(d.variants))

    def test_sensitivity(self):
        d=self.db
        for strict in (False,True,False,True,False):
            active,excluded=experiment(d.comp,strict)
            replay,_=compare([x for x in d.subs if not strict or x['inheritance'] in MODES])
            self.assertEqual({uid(x):x['members'] for x in active},{uid(x):x['members'] for x in replay if x['n']>1})
            expected=d.audit['specific' if strict else 'primary']
            self.assertEqual(tally(active)['groups'],expected['groups'])
            self.assertEqual(tally(active)['outcomes'],{k:expected['outcomes'].get(k,0) for k in tally(active)['outcomes']})
            self.assertEqual(len(active)+len(excluded),len(d.comp))

    def test_search(self):
        d=self.db
        for name in d.genes:
            self.assertEqual(len(d.find('  '+name.lower()+' ')),20)
        for term in ['BRCA2','99999999999','<>!@#','**','SCV9999999999']:
            self.assertFalse(d.find(term))
        for key in CASES:
            v=d.variants[key[0]]
            for q in [key[0],v['vcv'],v['rcv'].split(' | ')[0],v['hgvs'].split(' | ')[0],d.index[key]['condition']]:
                self.assertTrue(q)
                self.assertIn(key[0],d.find(q))
            for s in d.index[key]['rows']:
                self.assertEqual(d.find(s['scv'])[key[0]][0],[key])
        self.assertFalse(d.find('17676',year='1994',mode='Specific'))
        self.assertEqual(d.find('17676',year='1994',field='evaluated')[CASES[1][0]][0],[CASES[1]])

    def test_filters(self):
        d=self.db
        for q,n in zip(QUICK,[2,6,131,101,51,18]):
            self.assertEqual(sum(len(k) for k,_ in d.find(quick=q).values()),n)
        for a in {v['aggregate'] for v in d.variants.values()}:
            self.assertTrue(all(d.variants[k]['aggregate']==a for k in d.find(aggregate=a)))
        for field in FIELDS:
            self.assertTrue(all(not s[field] for _,rows in d.find(field=field,presence='Missing').values() for s in rows))
        for s in d.subs:
            if s['scv'] in d.reasons:
                self.assertFalse(d.find(s['scv'])[s['id']][0])
                break

    def test_reports_and_context(self):
        d=self.db
        for g in d.groups:
            v=d.variants[g['id']]
            self.assertTrue(all((s['id'],s['matched'],s['inheritance'])==uid(g) for s in g['rows']))
            self.assertEqual(len({x['org'] for x in g['rows']}),g['n'])
            self.assertTrue(any('অ'<=c<='৿' for c in d.bilingual(v,g)[1]))
        for k in CASES:
            g=d.index[k]
            page,data=d.export(d.variants[k[0]],g,g['rows'],'<test>')
            self.assertIn('&lt;test&gt;',page.decode())
            rows=list(csv.DictReader(io.StringIO(data.decode('utf-8-sig'))))
            self.assertEqual([x['scv'] for x in rows],g['members'].split())
            self.assertTrue(all(k[1] in x['context'] for x in rows))
