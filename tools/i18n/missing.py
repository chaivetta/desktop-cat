"""Lists every English text in the game (tables, CatI18n.t / tx calls, the city facts) into tools/i18n/en.json,
then prints, for each language pack in src/lang, the texts it does not have yet.
Needs: pip install playwright && playwright install chromium; node with acorn (run static-keys.js first).
"""
import json,re
from playwright.sync_api import sync_playwright
import os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS=r"""() => {
 const out={}; const add=(k,tr,ctx)=>{ if(CatI18n.DERIVED.has(k)) return; if(!(k in out)) out[k]={tr:tr,ctx:ctx,n:0}; out[k].n++; };
 const walk=(en,tr,ctx)=>{
   if(typeof en==='string'){ add(en, typeof tr==='string'?tr:'', ctx); return; }
   if(typeof en==='function'){ add('ƒ'+en.toString(), typeof tr==='function'?tr.toString():'', ctx); return; }
   if(en&&typeof en==='object') for(const k of Object.keys(en)) walk(en[k], tr&&typeof tr==='object'?tr[k]:undefined, ctx+'.'+k);
 };
 CatI18n.ALL.forEach((o,i)=>walk(o.en,o.tr,'t'+i));
 for(const [id,f] of Object.entries(CatWorldFacts.all)) add(f[1], f[0], 'fact.'+id);
 return out;
}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None,args=["--allow-file-access-from-files"])
    pg=b.new_page()
    pg.goto("file://"+os.path.join(ROOT,"src","index.html")); pg.wait_for_timeout(2500)
    r=pg.evaluate(JS); b.close()
st=json.load(open(os.path.join(os.path.dirname(__file__),'static.json')))
for k,v in st.items(): r.setdefault(k,{'tr':'','ctx':v['ctx'],'n':1})
for g in ["{0} flag rug","From the market in {0}, in the flag's colours","From {0}'s kitchen · {1}","{0} ({1})","Shopping","World","Rewards","Fun","Settings","Market","Inventory","Paw Path","Cards","Park","Events","Progress"]: r.setdefault(g,{'tr':'','ctx':'hub','n':1})
# drop what never needs translating: no letters, or ids/colors
def skip(k):
    if k.startswith('ƒ'): return False
    if not re.search(r'[A-Za-zÀ-ÿ]',k): return True
    if re.fullmatch(r'#[0-9a-fA-F]{3,8}( #[0-9a-fA-F]{3,8})*',k): return True
    return False
keep={k:v for k,v in r.items() if not skip(k)}
json.dump(keep,open(os.path.join(os.path.dirname(__file__),'en.json'),'w'),ensure_ascii=False,indent=0)
fn=[k for k in keep if k.startswith('ƒ')]; facts=[k for k,v in keep.items() if v['ctx'].startswith('fact')]
print(len(r),len(keep),'fns',len(fn),'facts',len(facts),'chars',sum(len(k) for k in keep))

import glob
for f in sorted(glob.glob(os.path.join(ROOT,"src","lang","*.js"))):
    t=open(f,encoding="utf8").read(); body=t[t.index("{"):t.rindex("}")+1]; pack=json.loads(body)
    miss=[k for k in keep if k not in pack]
    print(os.path.basename(f), "missing", len(miss), "(names the same in English are fine)")
