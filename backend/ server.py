
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os


HOST = "0.0.0.0"
PORT = int(os.environ.get("PORT", 8765))


class JarvisServer(BaseHTTPRequestHandler):

    def send_json(self, data, status=200):
        response = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(response)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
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
                "message": "Cloud Python backend connected"
            })
        else:
            self.send_json({"error": "Page not found"}, 404)

    def do_POST(self):
        if self.path != "/chat":
            self.send_json({"error": "Page not found"}, 404)
            return

        try:
            length = int(self.headers.get("Content-Length", 0))

            if length <= 0 or length > 10000:
                self.send_json({"error": "Invalid message size"}, 400)
                return

            body = self.rfile.read(length)
            data = json.loads(body.decode("utf-8"))

            message = str(data.get("message", "")).strip()

            if not message:
                self.send_json({"error": "Message is empty"}, 400)
                return

            reply = (
                "I received your message: " + message +
                ". Your J.A.R.V.I.S. cloud backend is working. "
                "The real AI brain will be connected next."
            )

            self.send_json({
                "assistant": "J.A.R.V.I.S.",
                "reply": reply,
                "status": "success"
            })

        except (json.JSONDecodeError, ValueError):
            self.send_json({"error": "Invalid request"}, 400)

        except Exception as error:
            print("Server error:", error)
            self.send_json({"error": "Internal server error"}, 500)

    def log_message(self, format, *args):
        print("[JARVIS]", format % args)


if __name__ == "__main__":

    print("J.A.R.V.I.S. cloud backend starting...")
    print("Listening on port:", PORT)

    server = ThreadingHTTPServer((HOST, PORT), JarvisServer)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("J.A.R.V.I.S. shutting down.")
        server.server_close()
