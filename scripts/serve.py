#!/usr/bin/env python3
"""Serve only AIF LAB's public files; never expose the workspace directory."""
import argparse
import mimetypes
import unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_NAMES = ('index.html', 'styles.css', 'app.js', 'questions.js', 'favicon.svg')
PUBLIC = {'/' + name: ROOT / name for name in PUBLIC_NAMES}
PUBLIC['/'] = ROOT / 'index.html'
SOURCE = next((ROOT / 'AIF-C01').glob('*.md'), None)
if SOURCE:
    PUBLIC[unicodedata.normalize('NFC', '/' + SOURCE.relative_to(ROOT).as_posix())] = SOURCE


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond(body=True)

    def do_HEAD(self):
        self.respond(body=False)

    def respond(self, body):
        route = unicodedata.normalize('NFC', unquote(urlsplit(self.path).path))
        path = PUBLIC.get(route)
        if path is None or not path.is_file():
            self.send_error(404)
            return
        payload = path.read_bytes()
        content_type = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
        if path.suffix == '.md':
            content_type = 'text/plain'
        self.send_response(200)
        self.send_header('Content-Type', content_type + '; charset=utf-8')
        self.send_header('Content-Length', str(len(payload)))
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if body:
            self.wfile.write(payload)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='AIF LABの公開用ファイルだけを配信します。')
    parser.add_argument('--port', type=int, default=8080)
    parser.add_argument('--lan', action='store_true', help='同一LANのスマホからの接続を許可')
    args = parser.parse_args()
    host = '0.0.0.0' if args.lan else '127.0.0.1'
    server = ThreadingHTTPServer((host, args.port), Handler)
    print(f'AIF LAB: http://127.0.0.1:{args.port}', flush=True)
    if args.lan:
        print(f'スマホからは http://<PCのLAN内IPアドレス>:{args.port} へアクセス。', flush=True)
    print('終了: Ctrl+C', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
