"""Static server for the scene (Vite's native Rollup binary is blocked by this machine's Application Control policy):
serves web/ with public/ as the URL root for data, like Vite did. Pure JS modules via the import map in index.html.
    python -X utf8 -I serve.py 54340
"""
import http.server, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split("?")[0].split("#")[0].lstrip("/")
        for base in (ROOT, ROOT / "public"):
            f = (base / p) if p else base / "index.html"
            if f.exists(): return str(f)
        return str(ROOT / p)
    def log_message(self, *a): pass
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".ttf": "font/ttf"}
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 54340), H).serve_forever()
