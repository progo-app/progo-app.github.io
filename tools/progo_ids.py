#!/usr/bin/env python3
"""PROGO permanent question IDs: hub publishing helper.

  python3 -I tools/progo_ids.py add <folder>               wire ids.js, admin corrections and the even-coverage Study shuffle into <folder>/index.html (safe to run again)
  python3 -I tools/progo_ids.py check <old.html> <new.html> before replacing a live page: which questions lose progress

Run from the repo root. Needs node (uses ids.js itself, so IDs match the browser exactly).
Rules: never edit or delete any <folder>/ids-legacy.js. Every page must load ../ids.js and call progoRemap right
after `const D=...`. A question's permanent ID comes from its text + options, so changing those resets that one
question's progress; answers, order, topics, adding and deleting are all safe.
"""
import json, re, subprocess, sys, os

DEC = json.JSONDecoder()

def load_d(html):
    i = html.index('const D=') + len('const D=')
    d, end = DEC.raw_decode(html, i)
    return d, i, end

def layout(d):
    p = '/tmp/progo_ids_D.json'
    json.dump(d, open(p, 'w'))
    js = "global.window={};require(process.argv[1]);process.stdout.write(window.progoLayout(require(process.argv[2])))"
    return subprocess.run(['node', '-e', js, os.path.abspath('ids.js'), p], capture_output=True, text=True, check=True).stdout

def prefix(html):
    m = re.search(r"localStorage\.(?:getItem|setItem)\('([a-z0-9]+):'\+", html)
    if not m: sys.exit('Could not find the storage prefix in the page.')
    return m.group(1) + ':'

# Study mode: with several topics chosen, new cards come from the least-covered topic (random card inside it);
# with one topic chosen, cards keep their order.
FN=("function pgFresh(fresh,p){if(!fresh.length)return null;var tp={};p.forEach(function(id){var l=id.split('_')[0];(tp[l]=tp[l]||{n:0,f:[]}).n++});"
"var ls=Object.keys(tp);if(ls.length<2)return fresh[0];fresh.forEach(function(id){var t=tp[id.split('_')[0]];if(t)t.f.push(id)});"
"var best=null,bv=9;ls.forEach(function(l){var t=tp[l];if(!t.f.length)return;var v=1-t.f.length/t.n+Math.random()*1e-6;if(v<bv){bv=v;best=l}});"
"if(!best)return fresh[0];var f=tp[best].f;return f[Math.floor(Math.random()*f.length)]}\n")
OLD='cur=due[0]||fresh[0]||null;'
def patch(f):
    s=open(f,encoding='utf-8').read()
    if 'function pgFresh(' in s: return 'already'
    if s.count(OLD)!=1 or s.count('function next(){')!=1: return 'SKIPPED (unexpected layout)'
    s=s.replace(OLD,'cur=due[0]||pgFresh(fresh,p)||null;').replace('function next(){',FN+'function next(){',1)
    open(f,'w',encoding='utf-8').write(s);return 'patched'

def add(folder):
    f = os.path.join(folder, 'index.html')
    print(folder + ': study shuffle ' + patch(f))
    s = open(f, encoding='utf-8').read()
    if 'progoRemap' not in s:
        d, i, end = load_d(s)
        if s[end] not in ';,': sys.exit('Unexpected text after const D.')
        s = s[:end] + ',__pgr=(window.progoRemap&&progoRemap(D,' + json.dumps(prefix(s)) + '),0)' + s[end:]
        tags = '<script src="../ids.js"></script>'
        if os.path.exists(os.path.join(folder, 'ids-legacy.js')):
            tags += '<script src="ids-legacy.js"></script>'
        k = s.index('<script>const D=') if '<script>const D=' in s else s.rindex('<script>', 0, i)
        s = s[:k] + tags + s[k:]
        print(folder + ': permanent IDs wired (' + str(sum(len(v) for v in d.values())) + ' questions)')
    else:
        print(folder + ': permanent IDs already wired')
    if 'progoOverApply(' not in s and 'const ORIG=' in s:
        st = 'ST' if 'const ORIG=ST.map' in s else 'null'
        p = re.search(r'progoRemap\(D,("[a-z0-9]+:")\)', s).group(1)
        s = s.replace('const ORIG=', 'window.progoOverApply&&progoOverApply(D,' + st + ',' + p + ');\n' + 'const ORIG=', 1)
        print(folder + ': admin corrections hook added')
    if 'Good to know</h3><ul>' in s and '<b>Study activity.</b>' not in s:
        s = s.replace('Good to know</h3><ul>', 'Good to know</h3><ul>' + "<li><b>Study activity.</b> What you answer here and how long you study is saved to help improve PROGO. If you're signed in, it's saved with your account.</li>", 1)
        print(folder + ': Study activity line added to the Guide')
    open(f, 'w', encoding='utf-8').write(s)

def check(old, new):
    def parse(lay):
        out = {}
        for part in lay.split(';'):
            l, _, ids = part.partition('=')
            for j, x in enumerate(ids.split('.') if ids else []):
                out[x] = (l, j)
        return out
    od, _, _ = load_d(open(old, encoding='utf-8').read())
    nd, _, _ = load_d(open(new, encoding='utf-8').read())
    o, n = parse(layout(od)), parse(layout(nd))
    lost = [o[x] for x in o if x not in n]
    added = [n[x] for x in n if x not in o]
    moved = sum(1 for x in o if x in n and o[x] != n[x])
    print('kept:', len(o) - len(lost), '| moved (progress follows):', moved, '| added:', len(added), '| removed or text/options changed (progress resets):', len(lost))
    for l, j in lost[:40]:
        print('  reset:', l + '_' + str(j), '-', od[l][j][0][:90])

if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'add': add(sys.argv[2].rstrip('/'))
    elif len(sys.argv) == 4 and sys.argv[1] == 'check': check(sys.argv[2], sys.argv[3])
    else: sys.exit(__doc__)
