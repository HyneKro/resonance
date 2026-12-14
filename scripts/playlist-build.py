"""Assemble the pinned playlist engine. Run via playlist-bundle.mjs."""
from pathlib import Path
import hashlib, json, os, re, shutil, subprocess, sys, tarfile, tempfile, zipfile

MODE, CACHE, TARGET = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
HERE = Path(__file__).resolve().parent
LOCK = json.loads((HERE / 'playlist-inputs.json').read_text('utf8'))
PY = '3.14.11'
QUICK = '2026-06-04'
ENGINE = '2026.12.12'
CERT = 'certifi-2026.11.20-py3-none-any.whl'


def text(name):
    return (CACHE / name).read_text('utf8')


def source_member(archive, member):
    with tarfile.open(CACHE / archive) as src:
        return src.extractfile(member).read().decode('utf8')


def notices(platform, license_dir, python_license):
    license_dir.mkdir(parents=True, exist_ok=True)
    sections = [
        'Resonance playlist downloads – ' + platform,
        'Only the components identified below are used. Original Resonance integration code is under ISC.',
        'yt-dlp ' + ENGINE + ' • official zipimport executable, unmodified • Unlicense',
        'https://github.com/yt-dlp/yt-dlp/releases/tag/' + ENGINE,
        text('Unlicense.txt'),
        'yt-dlp-ejs 0.9.0 • bundled JavaScript • Unlicense, MIT and ISC',
        source_member('yt_dlp_ejs-0.9.0.tar.gz', 'yt_dlp_ejs-0.9.0/LICENSE'),
        'CPython ' + PY + ' • https://www.python.org/downloads/release/python-31411/',
        python_license,
        'Expat', source_member('Python-3.14.11.tar.xz','Python-3.14.11/Modules/expat/COPYING'),
        'OpenSSL • https://openssl-library.org/', text('openssl.txt'),
        'Zstandard', text('zstd.txt'), 'LibTomMath', text('tommath.txt')
    ]
    # The upstream collection covers other distributions too. Extract relevant sections only.
    catalogue = text('THIRD_PARTY_LICENSES.txt')
    blocks = re.split(r'(?m)^-{80}\n(?=[^\n]{1,60} \| )', catalogue)
    for name in ['Meriyah','Astring','bzip2','libffi','SQLite','liblzma','mpdecimal','zlib']:
        sections.append(next(block for block in blocks if block.startswith(name + ' | ')))
    if platform == 'Windows':
        sections.extend(['Node.js 24.16.0 • https://nodejs.org/dist/v24.16.0/', text('LICENSE')])
    else:
        with zipfile.ZipFile(CACHE / CERT) as cert:
            sections.extend([
                'Android packaging uses the standard library without tests and desktop tools. '
                'Native modules use APK-specific file names linked to their original names at launch. '
                'CPython is unmodified. Android library inputs are listed in android.py from the PSF release.',
                'QuickJS ' + QUICK + ' • MIT • https://bellard.org/quickjs/ • interactive REPL omitted',
                source_member('quickjs-' + QUICK + '.tar.xz','quickjs-' + QUICK + '/LICENSE'),
                'certifi 2026.11.20 • unchanged Mozilla CA list under MPL 2.0. The PEM is its own source. '
                'Obtain it in the accompanying source bundle or from https://pypi.org/project/certifi/2026.11.20/',
                cert.read('certifi-2026.11.20.dist-info/licenses/LICENSE').decode('utf8'),text('MPL-2.0.txt')
            ])
    sections.append('Upstream inputs and source locations • SHA-256')
    sections.extend(x['url'] + '\n' + x['sha256'] for x in LOCK if x['platform'] in ('all','source',platform.lower()))
    (license_dir / 'Playlist-libraries.txt').write_text('\n\n'.join(sections)+'\n',encoding='utf8',newline='\n')


def windows():
    tools = TARGET / 'tools'
    tools.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(CACHE / ('python-'+PY+'-embed-amd64.zip')) as archive:
        archive.extractall(tools / 'python')
        notices('Windows',TARGET / 'public/licenses',archive.read('LICENSE.txt').decode('utf8'))
    for name in ['yt-dlp','node.exe']:
        shutil.copyfile(CACHE / name, tools / name)
    result = subprocess.check_output([tools/'python/python.exe', '-I','-B', tools/'yt-dlp','--ignore-config','--version'],text=True)
    if result.strip() != ENGINE:
        raise ValueError('Windows playlist engine version mismatch')


def android():
    ndk = Path(os.environ.get('ANDROID_NDK_HOME',CACHE/'android-ndk-r28c'))
    if '28.2.13676358' not in (ndk/'source.properties').read_text():
        raise ValueError('Use Android NDK r28c for the bundled Android launcher.')
    binaries = next((ndk/'toolchains/llvm/prebuilt').iterdir()) / 'bin'
    clang = binaries/('clang.exe' if os.name=='nt' else 'clang')
    if not clang.is_file():
        raise ValueError('Missing NDK clang')
    assets = TARGET/'assets/playlist'
    assets.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(CACHE/'yt-dlp',assets/'yt-dlp')
    with zipfile.ZipFile(CACHE/CERT) as cert:
        (assets/'roots.crt').write_bytes(cert.read('certifi/cacert.pem'))
    with tempfile.TemporaryDirectory(dir=CACHE) as td:
        tmp=Path(td)
        with tarfile.open(CACHE/('quickjs-'+QUICK+'.tar.xz')) as archive:
            archive.extractall(tmp,filter='data')
        js=tmp/('quickjs-'+QUICK)
        src=(js/'qjs.c').read_text('utf8')
        repl='js_std_eval_binary(ctx, qjsc_repl, qjsc_repl_size, 0);'
        if src.count(repl)!=1:
            raise ValueError('Review QuickJS CLI changes')
        (js/'qjs.c').write_text(src.replace(repl,'return 2;'),encoding='utf8')
        for abi,arch in [('arm64-v8a','aarch64'),('x86_64','x86_64')]:
            lib=TARGET/'jni'/abi
            lib.mkdir(parents=True,exist_ok=True)
            flags=[str(clang),'--target='+arch+'-linux-android29','-O2','-fPIE','-pie','-Wl,-z,max-page-size=16384','-Wl,-z,now','-Wl,-z,relro','-Wl,--build-id=sha1','-s']
            subprocess.run(flags+['-D_GNU_SOURCE','-DCONFIG_VERSION="'+QUICK+'"',
                'qjs.c','quickjs.c','dtoa.c','libregexp.c','libunicode.c','cutils.c','quickjs-libc.c',
                '-lm','-ldl','-o',lib/'libqjs.so'],cwd=js,check=True)
            stdlib=tmp/(arch+'.zip')
            with tarfile.open(CACHE/('python-'+PY+'-'+arch+'-linux-android.tar.gz')) as package, zipfile.ZipFile(stdlib,'w') as pyzip:
                for entry in package:
                    if not entry.isfile():
                        continue
                    name=entry.name.removeprefix('./').removeprefix('prefix/lib/')
                    if name in ('libpython3.14.so','libssl_python.so','libcrypto_python.so','libsqlite3_python.so'):
                        (lib/name).write_bytes(package.extractfile(entry).read())
                    if not name.startswith('python3.14/'):
                        continue
                    filename=name.removeprefix('python3.14/')
                    if filename=='LICENSE.txt':
                        psf=package.extractfile(entry).read().decode('utf8')
                    if filename.startswith('lib-dynload/') and filename.endswith('.so'):
                        module=Path(filename).name.split('.')[0]
                        if not module.startswith(('_test','xx','_xxtest','_ctypes_test')):
                            (lib/('librespy_'+module+'.so')).write_bytes(package.extractfile(entry).read())
                    elif filename.endswith('.py') and not filename.startswith('config-') and not set(filename.split('/')).intersection({'test','tests','idlelib','turtledemo','ensurepip','tkinter','venv'}):
                        # No native modules in the writable assets. Use only the selected ABI's sysconfig.
                        if not filename.startswith('_sysconfigdata_'):
                            pyzip.writestr(zipfile.ZipInfo(filename),package.extractfile(entry).read())
                        else:
                            (assets/(arch+'.py')).write_bytes(package.extractfile(entry).read())
                            (assets/(arch+'.txt')).write_text(filename,encoding='utf8')
            subprocess.run(flags+[HERE/'playlist-launcher.c','-L'+str(lib),'-lpython3.14','-o',lib/'libplaylist.so'],check=True)
            if abi=='arm64-v8a':
                shutil.copyfile(stdlib,assets/'stdlib.zip')
                notices('Android',TARGET/'assets/web/licenses',psf)
            elif stdlib.read_bytes()!=(assets/'stdlib.zip').read_bytes():
                with zipfile.ZipFile(stdlib) as a, zipfile.ZipFile(assets/'stdlib.zip') as b:
                    if set(a.namelist())!=set(b.namelist()) or any(a.read(name)!=b.read(name) for name in a.namelist()):
                        raise ValueError('Unexpected ABI differences in CPython standard library')
    checks={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in assets.iterdir() if p.name!='checks.json'}
    (assets/'checks.json').write_text(json.dumps(checks,sort_keys=True),encoding='utf8')


def source():
    TARGET.parent.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(TARGET,'x',zipfile.ZIP_DEFLATED) as out:
        for entry in LOCK:
            if entry['platform']=='source' or entry['name'].endswith(('.txt','.tar.xz','.tar.gz','.whl')) and 'linux-android' not in entry['name'] or entry['name']=='LICENSE':
                out.write(CACHE/entry['name'],'inputs/'+entry['name'])
        for name in ('playlist-inputs.json','playlist-build.py','playlist-bundle.mjs','playlist-launcher.c'):
            out.write(HERE/name,'scripts/'+name)
        for name in ('LICENSE','docs/LICENSING.md','docs/PLAYLIST-BUILD.md'):
            out.write(HERE.parent/name,name)
        commit=subprocess.check_output(['git','rev-parse','HEAD'],cwd=HERE.parent,text=True).strip()
        out.writestr('README.txt','Resonance playlist engine sources\nhttps://github.com/HyneKro/resonance/tree/'+commit+
            '\nSee docs/PLAYLIST-BUILD.md. Pinned upstream source archives and notices are under inputs. '
            'The lock file lists the SHA-256 values and original download locations for platform binaries.\n')


{'android':android,'windows':windows,'source':source}[MODE]()
