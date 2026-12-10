
# ============================================
# J.A.R.V.I.S. - AI CONNECTED PYTHON SERVER
# ============================================

import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from ai_brain import ask_jarvis

HOST = "127.0.0.1"
PORT = 8765


class JarvisHandler(BaseHTTPRequestHandler):

    def send_json(self, data, status=200):

        response = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()

        self.wfile.write(response)

    def do_OPTIONS(self):
        self.send_json({"status": "ok"})

    def do_GET(self):

        if self.path == "/health":

            self.send_json({
                "status": "online",
                "ai": "connected",
                "assistant": "JARVIS"
            })

        else:
            self.send_json({
                "error": "Endpoint not found"
            }, 404)

    def do_POST(self):

        if self.path != "/command":
            self.send_json({
                "error": "Endpoint not found"
            }, 404)
            return

        try:

            length = int(self.headers.get("Content-Length", 0))

            if length <= 0 or length > 10000:
                self.send_json({
                    "error": "Invalid message size"
                }, 400)
                return

            body = self.rfile.read(length)
            data = json.loads(body.decode("utf-8"))

            question = data.get("command", "")

            if not isinstance(question, str) or not question.strip():
                self.send_json({
                    "error": "Please enter a message"
                }, 400)
                return

            print("\nUSER:", question)

            # Send the message to the AI brain
            answer = ask_jarvis(question.strip())

            print("JARVIS:", answer)

            self.send_json({
                "response": answer
            })

        except Exception as error:

            print("SERVER ERROR:", error)

            self.send_json({
                "error": "JARVIS could not process your request."
            }, 500)

    def log_message(self, format, *args):
        print("[JARVIS SERVER]", format % args)


# ============================================
# START SERVER
# ============================================

if __name__ == "__main__":

    print("=" * 45)
    print("       J.A.R.V.I.S. AI SYSTEM")
    print("=" * 45)
    print("Starting Python server...")
    print("Address: http://127.0.0.1:8765")
    print("AI endpoint: /command")
    print("Status endpoint: /health")
    print("=" * 45)

    try:

        server = ThreadingHTTPServer(
            (HOST, PORT),
            JarvisHandler
        )

        print("JARVIS SERVER ONLINE")
        print("Waiting for your messages...\n")

        server.serve_forever()

    except KeyboardInterrupt:
        print("\nJARVIS SERVER STOPPED.")

    except OSError as error:
        print("Could not start server:", error)
