# Optional public deployment/README check; not a CI network dependency.
from pathlib import Path
import json,re,urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT=Path(__file__).resolve().parents[1]
def check(record):
    name=record['name']
    branch=record['branch']
    url=record['demo']
    if not re.fullmatch(r'[A-Za-z0-9_-]+',name) or branch not in ('main','gh-pages') or url!=f'https://bsse23-060.github.io/{name}/':
        return name,False,'invalid recorded URL/branch'
    try:
        def read(url):
            req=urllib.request.Request(url,headers={'User-Agent':'EngineeringLab-deployment-check'})
            with urllib.request.urlopen(req,timeout=20) as response:
                return response.status,response.read()
        status,_=read(url)
        _,readme=read(f'https://raw.githubusercontent.com/bsse23-060/{name}/{branch}/README.md')
        present=url.encode() in readme
        return name,status==200 and present,f'HTTP {status}; README link: {present}'
    except Exception as exc:
        return name,False,f'unverified ({type(exc).__name__})'
if __name__=='__main__':
    entries=json.loads((ROOT/'deployments.json').read_text(encoding='utf-8'))
    with ThreadPoolExecutor(max_workers=3) as pool:
        results=list(pool.map(check,entries))
    for name,ok,detail in results: print(f'{name}: {"OK" if ok else "CHECK"} - {detail}')
    print(f'{sum(ok for _,ok,_ in results)}/{len(results)} verified')
    raise SystemExit(0 if all(ok for _,ok,_ in results) else 1)
