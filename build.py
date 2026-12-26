from pathlib import Path as P
import zipfile,json,shutil
def read(n):return P(n).read_text()
p=P('dist/mechanica')
p.mkdir(exist_ok=True,parents=True)
report=json.loads(read('experiments/report.json'))
for row in report["summary"]:row.pop("meanMs")
core=read('src/core.js')
code='\n'.join([core,read('src/verify.js'),read('src/examples.js'),read('src/format.js'),
 'const measured='+json.dumps(report,separators=(',',':'))+';', 'const workerText='+json.dumps(core+'\n'+read('src/worker.js'))+';',read('web/app.js')])
assert '</script' not in code
(p/'index.html').write_text(read('web/template.html').replace('/*CODE*/',code))
(p/'.nojekyll').write_bytes(b'')
shutil.copyfile('NOTICE.txt',p/'NOTICE.txt')
with zipfile.ZipFile('dist/mechanica-pages.zip','w') as z:
 for name in ('.nojekyll','index.html','NOTICE.txt'):
  z.writestr(zipfile.ZipInfo(name,(2026,12,27,0,0,0)),(p/name).read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
