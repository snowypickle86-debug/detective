
# ==========================================
# J.A.R.V.I.S. 2.0
# LOCAL WINDOWS PC SERVER
# ==========================================

import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Project folder (one level above backend)
PROJECT_ROOT = Path(__file__).resolve().parent.parent

HOST = "127.0.0.1"
PORT = 8765


class JarvisHandler(SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PROJECT_ROOT), **kwargs)

    def send_json(self, data, status=200):
        response = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

        self.wfile.write(response)

    def do_GET(self):

        if self.path == "/api/status":
            self.send_json({
                "success": True,
                "assistant": "J.A.R.V.I.S. 2.0",
                "status": "ONLINE",
                "message": "Python server is running."
            })
            return

        super().do_GET()

    def do_POST(self):

        if self.path != "/api/chat":
            self.send_json({
                "success": False,
                "error": "Unknown API endpoint."
            }, 404)
            return

        try:
            content_length = int(
                self.headers.get("Content-Length", 0)
            )

            if content_length <= 0 or content_length > 10000:
                self.send_json({
                    "success": False,
                    "error": "Invalid message size."
                }, 400)
                return

            raw_data = self.rfile.read(content_length)
            data = json.loads(raw_data.decode("utf-8"))

            message = str(data.get("message", "")).strip()

            if not message:
                self.send_json({
                    "success": False,
                    "error": "Please enter a message."
                }, 400)
                return

            # Temporary response.
            # We will connect the AI brain in the next step.
            reply = (
                "I received your message: "
                + message
                + ". My Python connection is working. "
                "My advanced AI brain is not connected yet."
            )

            self.send_json({
                "success": True,
                "reply": reply
            })

        except (ValueError, json.JSONDecodeError):
            self.send_json({
                "success": False,
                "error": "Invalid JSON message."
            }, 400)

        except Exception:
            self.send_json({
                "success": False,
                "error": "The server could not process your request."
            }, 500)


# ==========================================
# START SERVER
# ==========================================

if __name__ == "__main__":

    server = ThreadingHTTPServer(
        (HOST, PORT),
        JarvisHandler
    )

    print("=" * 45)
    print("       J.A.R.V.I.S. 2.0 SERVER")
    print("=" * 45)
    print("STATUS: ONLINE")
    print("ADDRESS: http://127.0.0.1:8765")
    print("Press CTRL + C to stop the server.")
    print("=" * 45)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nJ.A.R.V.I.S. server shutting down...")
    finally:
        server.server_close()
