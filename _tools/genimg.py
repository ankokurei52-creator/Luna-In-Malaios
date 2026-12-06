import os, sys, json, base64, urllib.request
# usage: python genimg.py <out.png> "<prompt>"   (key comes from env vars, never printed)
out, prompt = sys.argv[1], sys.argv[2]
req = urllib.request.Request(os.environ['ANTHROPIC_BASE_URL'].rstrip('/') + '/v1/images/generations',
    data=json.dumps({'model': 'jam-image', 'prompt': prompt}).encode(),
    headers={'Authorization': 'Bearer ' + os.environ['ANTHROPIC_AUTH_TOKEN'], 'Content-Type': 'application/json'})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except Exception as e:
    body = getattr(e, 'read', lambda: b'')().decode(errors='replace')
    print('ERROR', type(e).__name__, body[:500]); sys.exit(1)
if not r.get('data'):
    print('ERROR no data:', json.dumps(r)[:500]); sys.exit(1)
open(out, 'wb').write(base64.b64decode(r['data'][0]['b64_json'])); print('saved', out)
