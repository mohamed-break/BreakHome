"""Builds a release of Break Home from app/ (run it from anywhere: python3 build/build.py).
Write what is new for users in app/js/changes.js first: TVs show it after the update.

dist/BreakHome-Tizen5-and-newer.wgt   for 2019 TVs and later ("t5")
dist/BreakHome-Tizen3-and-4.wgt       the same app adjusted for Chromium 47/56, the engine of 2017 and 2018 TVs ("t3")
release/<version>/t5.json, t3.json    the app's code in one file: what an installed TV downloads
release/version.json                  what every TV reads to see whether there is something new

The version comes from app/config.xml. A push to main publishes the release to every TV.
Files outside the code bundle (js/boot.js, service/, config.xml, icon.png) reach a TV only by installing the package again.
If a release cannot work without such a change, raise SHELL in js/boot.js: older installs are then told to install by hand."""
import shutil,os,re,zipfile,json,hashlib,tempfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=R+'/app';T=tempfile.mkdtemp();D=T+'/t3'
JS=['net','prayer','sky','music','news','home','changes','app']
sha=lambda b:hashlib.sha256(b).hexdigest()
rd=lambda p:open(p,encoding='utf-8').read()
def ed(f,*prs):
    t=rd(f'{D}/{f}')
    for a,b in prs: assert t.count(a)==1,(f,t.count(a),a[:80]); t=t.replace(a,b)
    open(f'{D}/{f}','w',encoding='utf-8').write(t)
shutil.copytree(S,D)
# no custom properties before Chromium 49: give every such value directly
ed('js/app.js',
 ("""class="tc" style="--tc:' +""","""class="tc" style="' + (S.tint ? 'color:' : 'x:') +"""),
 (";--rb:linear-gradient",";' + (S.tint ? 'background:' : 'x:') + 'linear-gradient"),
 ("box.setProperty('--ts', sz + 'px'); ",""),
 ("el('apps').innerHTML = h;","el('apps').innerHTML = h; [].forEach.call(el('apps').children, function (x) { x.style.width = x.style.height = sz + 'px'; });"),
 ("if (typeof S.motion !== 'number') S.motion = S.calm ? 0 : 2;","if (typeof S.motion !== 'number') S.motion = S.calm ? 0 : 1;"))
ed('js/music.js',("cx.style.setProperty('--sh', (lng === 'ar' ? sh : -sh) + 'px');","var ks = el('mrollk') || document.head.appendChild(document.createElement('style')); ks.id = 'mrollk'; ks.textContent = '@keyframes mroll{from{transform:translateX(0)}to{transform:translateX(' + (lng === 'ar' ? sh : -sh) + 'px)}}';"))
ed('css/style.css',("width:var(--ts,144px);height:var(--ts,144px)","width:144px;height:144px"),("@keyframes mroll{from{transform:translateX(0)}to{transform:translateX(var(--sh,0))}}",""),(".tint .tc{color:var(--tc)}",""),(".tint .rb i{background:var(--rb)}",""))
# margin-inline-* needs Chromium 69: the engine's older names for the same thing
t=rd(D+'/css/style.css');t,n=re.subn(r'(margin|padding|border)-inline-(start|end):',r'-webkit-\1-\2:',t);t=re.sub(r'unicode-bidi: ?(isolate|plaintext)',r'unicode-bidi:-webkit-\1',t);assert n>=15 and 'var(' not in t and '-inline-' not in t.replace('inline-block','').replace('inline-flex',''),n
open(D+'/css/style.css','w').write(t)
for f in [j+'.js' for j in JS]:
    j=rd(f'{D}/js/{f}');assert "setProperty('--" not in j and 'inline-start' not in j and 'inline-end' not in j,f
ed('config.xml',('required_version="5.0"','required_version="3.0"'),('    <icon src="icon.png"/>','    <feature name="http://tizen.org/feature/web.service"/>\n    <icon src="icon.png"/>'))

V=re.search(r'<widget[^>]* version="([\d.]+)"',rd(S+'/config.xml')).group(1);SHELL=int(re.search(r"SHELL = (\d+)",rd(S+'/js/boot.js')).group(1))
assets={os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/'):0 for d,_,fs in os.walk(S) for f in fs if re.search(r'(photos|sounds|fonts)/?$',d) and not f.endswith('.txt')}
for p in assets: assets[p]=sha(open(f'{S}/{p}','rb').read())
CH=json.loads(rd(S+'/js/changes.js').split('window.CHANGES =',1)[1].strip().rstrip(';'))
assert CH[0]['v']==V and CH[0]['en'] and len(CH[0]['en'])==len(CH[0]['ar']),'app/js/changes.js needs an entry for '+V
notes={l:' '.join(CH[0][l]) for l in('en','ar')}
rel=f'{R}/release/{V}';os.makedirs(rel,exist_ok=True);os.makedirs(R+'/dist',exist_ok=True)
man={'v':V,'shell':SHELL,'notes':notes,'ed':{}}
for e,src,out in (('t5',S,'BreakHome-Tizen5-and-newer.wgt'),('t3',D,'BreakHome-Tizen3-and-4.wgt')):
    h=rd(src+'/index.html');body=h[h.index('<body>')+6:h.index('<script')].strip()
    code={'v':V,'html':body,'css':rd(src+'/css/style.css'),'js':[[j+'.js',rd(f'{src}/js/{j}.js')] for j in JS]}
    raw=json.dumps(code,ensure_ascii=False,separators=(',',':')).encode();open(f'{rel}/{e}.json','wb').write(raw)
    man['ed'][e]={'code':{'u':f'release/{V}/{e}.json','sha':sha(raw),'size':len(raw)},'assets':assets}
    W=f'{T}/w-{e}';os.makedirs(W+'/js')
    for p in list(assets)+['config.xml','icon.png','CREDITS.txt','fonts/OFL-LICENSE.txt','service/index.js','js/boot.js']: os.makedirs(os.path.dirname(f'{W}/{p}'),exist_ok=True);shutil.copy(f'{src}/{p}',f'{W}/{p}')
    base=json.dumps({'v':V,'ed':e,'assets':assets,'code':code},ensure_ascii=False,separators=(',',':')).replace('\u2028','\\u2028').replace('\u2029','\\u2029')
    open(W+'/js/base.js','w',encoding='utf-8').write('window.BASE='+base+';\n')
    open(W+'/index.html','w',encoding='utf-8').write('<!DOCTYPE html>\n<html lang="en" dir="ltr">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Break Home</title>\n<style>html{background:#0b1530}</style>\n<script src="js/base.js"></script>\n<script src="js/boot.js"></script>\n</head>\n<body>\n<div id="root">'+body+'</div>\n<script src="$WEBAPIS/webapis/webapis.js"></script>\n<script>Boot.run();</script>\n</body>\n</html>\n')
    f=f'{R}/dist/{out}'
    if os.path.exists(f): os.remove(f)
    with zipfile.ZipFile(f,'w',zipfile.ZIP_DEFLATED) as z:
        for d,_,fs in os.walk(W):
            for n in sorted(fs): q=os.path.join(d,n);z.write(q,os.path.relpath(q,W))
    print(out,os.path.getsize(f),'code',len(raw))
    if os.environ.get('KEEP'): shutil.rmtree(f"{os.environ['KEEP']}/{e}",ignore_errors=True);shutil.copytree(W,f"{os.environ['KEEP']}/{e}")
json.dump(man,open(R+'/release/version.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
old=sorted((d for d in os.listdir(R+'/release') if re.match(r'\d',d)),key=lambda v:[int(x) for x in v.split('.')])
for d in old[:-5]: shutil.rmtree(f'{R}/release/{d}')
shutil.rmtree(T);print('release',V,'shell',SHELL)
