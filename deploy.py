"""Publish only the verified RTI website, without deleting other files."""
import os
import subprocess
import tempfile
from pathlib import Path
from hashlib import sha256

env = os.environ
root = Path('dist')
target = env.get('TARGET','').strip() or '.'
if '..' in target.split('/') or any(c in target for c in '\n\r"\\'):
    raise SystemExit('Ungültiger Zielordner')
files = sorted((p.relative_to(root) for p in root.rglob('*') if p.is_file()),
               key=lambda p: (str(p)=='index.html',p.suffix=='.html',str(p)))
assert Path('index.html') in files and Path('shop.html') in files
def sftp(commands):
    with tempfile.NamedTemporaryFile('w') as script:
        script.write('\n'.join(commands+['bye'])+'\n')
        script.flush()
        result=subprocess.run(['sshpass','-e','sftp','-oBatchMode=no','-oStrictHostKeyChecking=accept-new',
            '-oConnectTimeout=25','-P',env.get('HETZNER_PORT') or '22','-b',script.name,
            env['HETZNER_USER']+'@'+env['HETZNER_HOST']],capture_output=True,text=True)
    if result.returncode:
        print(result.stderr[-1200:])
        raise SystemExit('SFTP-Übertragung fehlgeschlagen')
    return result.stdout
start=[f'cd "{target}"']
if target=='.':
    listing=sftp(['ls -1']).splitlines()
    if 'rti' in listing:
        start=['cd "rti"']
    elif any(x in listing for x in ('public_html','htdocs','www','compakt','bt_bautenschutz')):
        raise SystemExit('Kein eindeutiges RTI-Verzeichnis. DEPLOY_PATH für das RTI-Webverzeichnis setzen.')
dirs=sorted(p.relative_to(root) for p in root.rglob('*') if p.is_dir())
cmd=start+[f'-mkdir "{d}"' for d in dirs]
with tempfile.TemporaryDirectory() as folder:
    for i,p in enumerate(files):
        tmp=f'{p}.rti-upload'
        cmd.extend([f'put "{root/p}" "{tmp}"',f'get "{tmp}" "{folder}/{i}"'])
    sftp(cmd)
    for i,p in enumerate(files):
        if sha256((root/p).read_bytes()).digest()!=sha256(Path(folder,str(i)).read_bytes()).digest():
            raise SystemExit('Prüfsumme abweichend: '+str(p))
    sftp(start+[f'rename "{p}.rti-upload" "{p}"' for p in files])
    sftp(start+[f'get "{p}" "{folder}/{p}"' for p in ['index.html','shop.html','produkte.html']])
    for p in ('index.html','shop.html','produkte.html'):
        if (root/p).read_bytes()!=Path(folder,p).read_bytes():
            raise SystemExit('Prüfung fehlgeschlagen: '+p)
print(f'{len(files)} Dateien auf Hetzner hochgeladen und geprüft.')
