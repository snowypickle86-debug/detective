
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json

HOST = "127.0.0.1"
PORT = 8765


class JarvisServer(BaseHTTPRequestHandler):

    def send_json(self, data, status=200):
        response = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header(
            "Access-Control-Allow-Methods",
            "GET, POST, OPTIONS"
        )
        self.send_header(
            "Access-Control-Allow-Headers",
            "Content-Type"
        )
        self.end_headers()

        self.wfile.write(response)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        if self.path == "/health":
            self.send_json({
                "status": "online",
                "assistant": "J.A.R.V.I.S.",
                "message": "Python backend connected"
            })
        else:
            self.send_json({
                "error": "Unknown endpoint"
            }, 404)

    def do_POST(self):
        if self.path == "/chat":
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length)

            try:
                data = json.loads(body.decode("utf-8"))
                message = data.get("message", "")

                reply = (
                    "I received your message: " + str(message) +
                    ". My AI brain will be connected in the next stage."
                )

                self.send_json({
                    "assistant": "J.A.R.V.I.S.",
                    "reply": reply,
                    "status": "success"
                })

            except (json.JSONDecodeError, AttributeError):
                self.send_json({
                    "error": "Invalid request"
                }, 400)

        else:
            self.send_json({
                "error": "Unknown endpoint"
            }, 404)

    def log_message(self, format, *args):
        print("[JARVIS]", format % args)


if __name__ == "__main__":
    print("-----------------------------------")
    print("       J.A.R.V.I.S. BACKEND")
    print("-----------------------------------")
    print("Server starting...")
    print("Address: http://127.0.0.1:8765")
    print("Status: http://127.0.0.1:8765/health")
    print("Press CTRL + C to stop.")
    print("-----------------------------------")

    server = ThreadingHTTPServer((HOST, PORT), JarvisServer)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nJ.A.R.V.I.S. shutting down...")
        server.server_close()
