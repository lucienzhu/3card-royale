#!/bin/sh
# macOS preview for the extracted V3 distribution, served only on loopback.
set -eu
cd "$(dirname "$0")"
test -f ./standalone.js
if command -v node >/dev/null 2>&1; then
  exec node serve.cjs 7333 --chrome
fi
exec python3 - <<'PY'
import http.server
import subprocess

class Preview(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map,
                          **{'.mjs':'text/javascript','.wasm':'application/wasm'})
    def list_directory(self, path):
        self.send_error(404)

with http.server.ThreadingHTTPServer(('127.0.0.1', 7333), Preview) as server:
    url = 'http://127.0.0.1:7333/'
    print('深圳花牌 · 3Card Royale', url, '   Control+C 停止', flush=True)
    subprocess.run(['open', '-a', 'Google Chrome', url])
    server.serve_forever()
PY
