# Optional public deployment/README check; not a CI network dependency.
from pathlib import Path
import json,re,urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT=Path(__file__).resolve().parents[1]
MAX_README_BYTES=2*1024*1024
class NoRedirect(urllib.request.HTTPRedirectHandler):
    """A recorded canonical Pages or raw README URL should not need redirects."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
OPENER=urllib.request.build_opener(NoRedirect())
def read(url, *, body=False):
    req=urllib.request.Request(url,headers={'User-Agent':'EngineeringLab-deployment-check'})
    with OPENER.open(req,timeout=20) as response:
        if response.geturl()!=url: raise ValueError('unexpected URL')
        payload=response.read(MAX_README_BYTES+1) if body else b''
        if len(payload)>MAX_README_BYTES: raise ValueError('README too large')
        return response.status,payload
def check(record,reader=read):
    if not isinstance(record,dict):return '(invalid record)',False,'invalid recorded URL/branch'
    name=record.get('name','(invalid record)')
    branch=record.get('branch')
    url=record.get('demo')
    if not isinstance(name,str) or not re.fullmatch(r'[A-Za-z0-9_-]+',name) or branch not in ('main','gh-pages') or url!=f'https://bsse23-060.github.io/{name}/':
        return str(name),False,'invalid recorded URL/branch'
    try:
        status,_=reader(url)
        readme_status,readme=reader(f'https://raw.githubusercontent.com/bsse23-060/{name}/{branch}/README.md',body=True)
        present=bool(re.search(re.escape(url.encode())+rb'(?=$|[\s)>\]"\'\x60])',readme))
        return name,status==200 and readme_status==200 and present,f'HTTP {status}; README HTTP {readme_status}; README link: {present}'
    except Exception as exc:
        return name,False,f'unverified ({type(exc).__name__})'
if __name__=='__main__':
    entries=json.loads((ROOT/'deployments.json').read_text(encoding='utf-8'))
    with ThreadPoolExecutor(max_workers=3) as pool:
        results=list(pool.map(check,entries))
    for name,ok,detail in results: print(f'{name}: {"OK" if ok else "CHECK"} - {detail}')
    print(f'{sum(ok for _,ok,_ in results)}/{len(results)} verified')
    raise SystemExit(0 if all(ok for _,ok,_ in results) else 1)
