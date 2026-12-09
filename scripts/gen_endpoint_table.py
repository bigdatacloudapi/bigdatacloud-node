#!/usr/bin/env python3
"""Print the README endpoint table. Usage: gen_endpoint_table.py endpoints.json {camel|snake|pascal|pascalasync}"""
import json, re, sys
M=json.load(open(sys.argv[1])); style=sys.argv[2]
def conv(n):
    if style=='camel': return n
    parts=re.findall(r'[A-Z]?[a-z0-9]+|[A-Z]+(?![a-z])',n)
    if style=='snake': return '_'.join(p.lower() for p in parts)
    s=''.join(p[:1].upper()+p[1:] for p in parts)
    return s+('Async' if style=='pascalasync' else '')
print('| Group | Method | Endpoint | Docs |\n|---|---|---|---|')
for e in M['restEndpoints']:
    print(f"| {e['group']} | `{conv(e['canonicalMethod'])}` | `{e['path']}` | [docs](https://www.bigdatacloud.com{e['docsUrl'].replace('https://www.bigdatacloud.com','')}) |")
