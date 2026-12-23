"""ElevenLabs music and sound beds. No key here: the network proxy adds it. Raw takes are cached so nothing is paid for twice.
upload(file) -> song id; make(name, chunks, ref=...) -> raw mp3 path. A ledger of seconds bought is kept beside the takes."""
import os, json, hashlib, subprocess, sys, time
RAW = os.environ.get('MUSIC_RAW', os.path.expanduser('~/music-raw')); os.makedirs(RAW, exist_ok=True); API = 'https://api.elevenlabs.io/v1/'
def _curl(args, out):
    for i in range(5):
        r = subprocess.run(['curl', '-sS', '-m', '280', '-D', out + '.h', '-o', out, '-w', '%{http_code}', *args], stdout=subprocess.PIPE, text=True); code = r.stdout.strip()
        if code == '200': return dict(l.split(': ', 1) for l in open(out + '.h').read().replace('\r', '').splitlines() if ': ' in l)
        msg = open(out, 'rb').read(400).decode('utf8', 'replace') if os.path.exists(out) else ''
        if code in ('429', '500', '502', '503', '000') and i < 4: time.sleep(5 * 2 ** i); continue
        if os.path.exists(out): os.remove(out)
        raise RuntimeError(f'HTTP {code} {msg}')
def _log(kind, name, secs): open(RAW + '/ledger.tsv', 'a').write(f'{kind}\t{name}\t{secs:.1f}\n')
def secs_of(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], stdout=subprocess.PIPE, text=True).stdout)
def upload(f):
    k = f'{RAW}/up-{hashlib.sha1(open(f, "rb").read()).hexdigest()[:16]}.json'
    if not os.path.exists(k): _curl(['-F', f'file=@{f};type=audio/mpeg', API + 'music/upload'], k); _log('upload', os.path.basename(f), secs_of(f))
    return json.load(open(k))['song_id']
def make(name, chunks, seed=7, take=0):
    """chunks = [dict(secs, text, plus=[styles], minus=[styles], ref=(song, a, b) secs, hold='low|medium|high|xhigh')]"""
    cs = []
    for c in chunks:
        d = dict(text=c.get('text', '[Instrumental]'), duration_ms=int(c['secs'] * 1000), positive_styles=c['plus'], negative_styles=c.get('minus', []), context_adherence=c.get('adhere', 'high'))
        if c.get('ref'): s, a, b = c['ref']; d['conditioning_ref'] = dict(song_id=s, range=dict(start_ms=int(a * 1000), end_ms=int(b * 1000))); d['condition_strength'] = c.get('hold', 'high')
        cs.append(d)
    body = json.dumps(dict(model_id='music_v2_5', composition_plan=dict(chunks=cs), seed=seed + take, store_for_inpainting=True), sort_keys=True)
    f = f'{RAW}/{name}-{hashlib.sha1(body.encode()).hexdigest()[:10]}.mp3'
    if not os.path.exists(f):
        open(f + '.json', 'w').write(body); h = _curl(['-H', 'Content-Type: application/json', '-d', '@' + f + '.json', API + 'music?output_format=mp3_44100_192'], f)
        json.dump({k: v for k, v in h.items() if k.lower() in ('song-id',)}, open(f + '.id', 'w')); _log('music', name, secs_of(f))
    return f
def credits(): return json.loads(subprocess.run(['curl', '-sS', API + 'user/subscription'], stdout=subprocess.PIPE).stdout)['character_count']
