#!/usr/bin/env python3
"""Generate one synthetic JSON fixture per endpoint from endpoints.json (every documented field present, plus one unknown field
`zzUnknownFutureField` to prove passthrough). Usage: gen_fixtures.py endpoints.json out_dir"""
import json, sys, os
def val(f):
    t=f['type'].lower()
    kids=f.get('fields')
    if t.startswith('array'):
        return [ {k['name']:val(k) for k in kids} ] if kids else ['example']
    if t.startswith('object') or kids: return {k['name']:val(k) for k in (kids or [])}
    if t.startswith('bool'): return False
    if t.startswith('int'): return 1
    if t.startswith('num') or t.startswith('float') or t.startswith('double'): return 1.5
    return 'example'
M=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
for e in M['restEndpoints']:
    body={f['name']:val(f) for f in e['responseFields']}
    body['zzUnknownFutureField']='kept-by-passthrough'
    json.dump(body,open(os.path.join(out,e['id']+'.json'),'w'),indent=2)
print(len(M['restEndpoints']),'fixtures ->',out)
