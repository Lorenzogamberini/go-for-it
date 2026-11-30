"""Local static server without caching (development only). Usage: python3 scripts/serve.py [port]"""
import sys, os, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *a): pass
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
print(f"Go For It -> http://localhost:{port}", flush=True)
ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=root)).serve_forever()
