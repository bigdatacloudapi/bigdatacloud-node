#!/usr/bin/env python3
"""BigDataCloud SDK coverage check (copy into every SDK repo as scripts/sdk_coverage_check.py).

Usage:  python3 scripts/sdk_coverage_check.py --manifest endpoints.json --src src [--src lib ...] [--docs README.md --docs examples]
        [--passthrough]   (for thin wrappers such as the MCP server: skip the response-field check)
Exit code 0 = pass, 1 = failures. Python 3.8+, standard library only. Language-agnostic text matching, so it is a floor, not a proof:
it catches a missing endpoint, a missing/misnamed query parameter, a missing documented response field, a banned endpoint/field,
a missing x-bdc-key header, query-string keys, and banned example IPs. Behavioural correctness is covered by the unit tests.
"""
import argparse, hashlib, json, os, re, sys
SKIP={'node_modules','.git','dist','build','target','vendor','__pycache__','.venv','venv','bin','obj','coverage','.gradle'}
TESTY=re.compile(r'(^|/)(tests?|spec|__tests__|testdata|fixtures)(/|$)|(_test\.go|\.test\.[jt]sx?|\.spec\.[jt]sx?|Test\.java|Tests?\.cs|_spec\.rb|_test\.py|test_[^/]*\.py)$')
EXT={'.ts','.js','.mjs','.cjs','.py','.php','.cs','.java','.kt','.go','.rb','.rs','.swift','.dart'}
BANNED_FIELDS=['isKnownAsDatacenter','isKnownAsBot','isBlacklistedAaTools']
# Checked tokens are stored as SHA-256 hex digests.
IP_TOKEN=re.compile(r'(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?!\d)')
PATH_TOKEN=re.compile(r'/data/[A-Za-z0-9_-]+')
BANNED_IP_DIGESTS=frozenset({
    '838c4c2573848f58e74332341a7ca6bc5cd86a8aec7d644137d53b4d597f10f5',
    'f1412386aa8db2579aff2636cb9511cacc5fd9880ecab60c048508fbe26ee4d9',
    '4fc492f8e0b42c2b1f908d57ebfe039bd8747150889fd13e6ee58c9db403667c',
})
BANNED_PATH_DIGESTS=frozenset({
    '8fcde09883523c33d16fe48760f57eab49722c2d621358859eb22f5870b4735a',
})
def digest(token): return hashlib.sha256(token.encode('utf-8')).hexdigest()
def has_banned_ip(text):
    for m in IP_TOKEN.finditer(text):
        parts=m.group(0).split('.')
        for n in range(1,len(parts)+1):
            if digest('.'.join(parts[:n])) in BANNED_IP_DIGESTS: return True
    return False
def has_banned_path(text):
    for m in PATH_TOKEN.finditer(text):
        tok=m.group(0)
        for n in range(1,len(tok)+1):
            if digest(tok[:n]) in BANNED_PATH_DIGESTS: return True
    return False
def walk(paths, exts=None, include_tests=False):
    for p in paths:
        if os.path.isfile(p): yield p; continue
        for r,d,f in os.walk(p):
            d[:]=[x for x in d if x not in SKIP]
            for n in f:
                fp=os.path.join(r,n)
                if exts and os.path.splitext(n)[1].lower() not in exts: continue
                if not include_tests and TESTY.search(fp.replace(os.sep,'/')): continue
                yield fp
def read(paths, **kw):
    out=[]
    for fp in walk(paths, **kw):
        try: out.append((fp,open(fp,encoding='utf-8',errors='ignore').read()))
        except OSError: pass
    return out
def norm(s): return re.sub(r'[^a-z0-9]','',s.lower())
def flat(fields,prefix=''):
    for f in fields:
        yield f['name']
        if f.get('fields'): yield from flat(f['fields'])
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--manifest',required=True); ap.add_argument('--src',action='append',required=True)
    ap.add_argument('--docs',action='append',default=[]); ap.add_argument('--passthrough',action='store_true')
    a=ap.parse_args(); M=json.load(open(a.manifest)); fails=[]; warns=[]
    src=read(a.src,exts=EXT); blob='\n'.join(t for _,t in src); nblob=norm(blob)
    if not src: print('No source files found under',a.src); return 1
    for e in M['restEndpoints']:
        if e['id'] not in blob: fails.append(f"endpoint missing: {e['id']} ({e['canonicalMethod']})"); continue
        for p in e['params']:
            if not re.search(r'(?<![A-Za-z0-9])'+re.escape(p['name'])+r'(?![A-Za-z0-9])',blob) and norm(p['name']) not in nblob:
                fails.append(f"param missing: {e['id']}.{p['name']}")
        if not a.passthrough:
            for fn in set(flat(e['responseFields'])):
                if norm(fn) not in nblob: fails.append(f"response field not modelled: {e['id']} -> {fn}")
    for x in M['excludedFromSdks']:
        slug=x['path'].split('/')[-1]
        if re.search(r'["\'/`]'+re.escape(slug)+r'["\'`?]',blob): fails.append(f"excluded endpoint present: {x['path']}")
    for b in BANNED_FIELDS:
        if norm(b) in nblob: fails.append(f"banned (non-existent) field present: {b}")
    if 'x-bdc-key' not in blob.lower(): fails.append("header x-bdc-key not found in source")
    if re.search(r'[?&]key=',blob): fails.append("query-string key (?key= / &key=) found in source")
    qk=re.compile(r"""(?<![\w-])["']?key["']?\s*(?::|=>|=|,)\s*(?:self\.|this\.|@|\$this->|c\.|client\.)?_?\w*api_?[Kk]ey""")
    for fp,t in src:
        for i,line in enumerate(t.split('\n'),1):
            if qk.search(line): fails.append(f"key looks like a query parameter at {fp}:{i}: {line.strip()[:90]}")
    if 'BIGDATACLOUD_API_KEY' not in blob: warns.append("env var BIGDATACLOUD_API_KEY not referenced in source")
    public=set()
    for e in M['restEndpoints']:
        if e.get('id'): public.add(e['id'])
        tail=(e.get('path') or '').rstrip('/').split('/')[-1]
        if tail: public.add(tail)
    path_lit=re.compile(r'/(?:data|graphql)/([A-Za-z0-9][A-Za-z0-9_-]*)')
    seen=set()
    for fp,t in read(a.docs+a.src,include_tests=True):
        if os.path.abspath(fp) in seen: continue
        seen.add(os.path.abspath(fp))
        if os.path.splitext(fp)[1].lower() in EXT|{'.md','.txt','.json','.yml','.yaml','.toml'} and os.path.basename(fp)!='endpoints.json':
            if has_banned_ip(t): fails.append(f"banned example IP in {fp}")
            if re.search(r'[?&]key=',t) and fp.lower().endswith(('.md','.txt')): fails.append(f"query-string key shown in docs: {fp}")
            if has_banned_path(t): fails.append(f"non-public endpoint path referenced in {fp}")
            for slug in path_lit.findall(t):
                if slug not in public: fails.append(f"non-public endpoint path /data or /graphql/{slug} in {fp}")
    fails=list(dict.fromkeys(fails))
    for w in warns: print('WARN:',w)
    for f in fails: print('FAIL:',f)
    print(f"{len(M['restEndpoints'])} endpoints checked, {len(fails)} failure(s), {len(warns)} warning(s)")
    return 1 if fails else 0
if __name__=='__main__': sys.exit(main())
