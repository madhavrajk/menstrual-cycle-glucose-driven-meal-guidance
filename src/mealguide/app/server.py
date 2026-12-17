"""Serve the tide app on this computer only.

    make app        # or: python -m mealguide.app.server [--port 8500] [--no-browser]

Static files come from app/, and /api/* runs the pipeline on synthetic data. Nothing a visitor
enters is written to disk.
"""

import argparse
import json
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from mealguide.app import api, service
from mealguide.paths import REPO_ROOT

STATIC = REPO_ROOT / "app"
MAX_BODY = 20_000
CSP = ("default-src 'self'; img-src 'self' data:; script-src 'self'; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src https://fonts.gstatic.com")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC), **kwargs)

    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)

    def do_POST(self):
        route = api.ROUTES.get(self.path)
        if route is None:
            return self._json(404, {"error": "not found"})
        size = int(self.headers.get("Content-Length") or 0)
        if size > MAX_BODY:
            return self._json(413, {"error": "request too large"})
        try:
            request = json.loads(self.rfile.read(size) or b"{}")
            if not isinstance(request, dict):
                raise ValueError("the request must be a JSON object")
            return self._json(200, route(request))
        except (ValueError, TypeError) as e:
            return self._json(400, {"error": str(e)})

    def _json(self, status: int, body: dict) -> None:
        data = json.dumps(body, allow_nan=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass  # the terminal shows the address and errors, not every request


def make_server(port: int = 0) -> ThreadingHTTPServer:
    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--port", type=int, default=8500)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    print("Preparing the synthetic data and models...", flush=True)
    for person in service.wearers():  # fit once, before any request
        view = service.outlook(person, service.days(person)[-1])
    service.meal_plan(service.DEFAULT_PROFILE, view.forecast)
    try:
        server = make_server(args.port)
    except OSError:
        raise SystemExit(f"Port {args.port} is in use. tide may already be running at "
                         f"http://localhost:{args.port}. Or choose another: --port 8600") from None
    url = f"http://localhost:{server.server_port}"
    print(f"tide is running at {url}  (Ctrl+C stops it)", flush=True)
    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
