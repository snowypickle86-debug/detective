
# ==========================================
# J.A.R.V.I.S. 3.0
# CLOUD BACKEND SERVER
# ==========================================

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import traceback

# Import the JARVIS AI brain
from ai_brain import ask_jarvis

# Render automatically provides the PORT variable.
HOST = "0.0.0.0"
PORT = int(os.environ.get("PORT", 8765))


class JarvisServer(BaseHTTPRequestHandler):

    # --------------------------------------
    # SEND JSON RESPONSE
    # --------------------------------------

    def send_json(self, data, status=200):

        response = json.dumps(data).encode("utf-8")

        self.send_response(status)

        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8"
        )

        self.send_header(
            "Content-Length",
            str(len(response))
        )

        self.send_header(
            "Access-Control-Allow-Origin",
            "*"
        )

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

    # --------------------------------------
    # HANDLE BROWSER PREFLIGHT REQUESTS
    # --------------------------------------

    def do_OPTIONS(self):

        self.send_response(204)

        self.send_header(
            "Access-Control-Allow-Origin",
            "*"
        )

        self.send_header(
            "Access-Control-Allow-Methods",
            "GET, POST, OPTIONS"
        )

        self.send_header(
            "Access-Control-Allow-Headers",
            "Content-Type"
        )

        self.end_headers()

    # --------------------------------------
    # HEALTH CHECK
    # --------------------------------------

    def do_GET(self):

        if self.path == "/health":

            self.send_json({
                "status": "online",
                "assistant": "J.A.R.V.I.S.",
                "version": "3.0",
                "message": "Cloud backend is running"
            })

        else:

            self.send_json({
                "error": "Page not found"
            }, 404)

    # --------------------------------------
    # RECEIVE CHAT MESSAGE
    # --------------------------------------

    def do_POST(self):

        if self.path != "/chat":

            self.send_json({
                "error": "Page not found"
            }, 404)

            return

        try:

            # Read request size
            content_length = int(
                self.headers.get("Content-Length", 0)
            )

            if content_length <= 0 or content_length > 10000:

                self.send_json({
                    "error": "Invalid message size"
                }, 400)

                return

            # Read message
            body = self.rfile.read(content_length)

            data = json.loads(
                body.decode("utf-8")
            )

            message = str(
                data.get("message", "")
            ).strip()

            if not message:

                self.send_json({
                    "error": "Message cannot be empty"
                }, 400)

                return

            # Ask the AI brain
            reply = ask_jarvis(message)

            # Send answer to website
            self.send_json({
                "assistant": "J.A.R.V.I.S.",
                "reply": str(reply),
                "status": "success"
            })

        except (json.JSONDecodeError, ValueError):

            self.send_json({
                "error": "Invalid request"
            }, 400)

        except Exception as error:

            print("JARVIS SERVER ERROR:")
            traceback.print_exc()

            self.send_json({
                "error": "JARVIS could not process your message"
            }, 500)

    # --------------------------------------
    # SERVER LOGS
    # --------------------------------------

    def log_message(self, format, *args):

        print("[JARVIS]", format % args)


# ==========================================
# START SERVER
# ==========================================

if __name__ == "__main__":

    print("----------------------------------")
    print(" J.A.R.V.I.S. 3.0 CLOUD SERVER")
    print("----------------------------------")

    print("Server starting...")
    print("Port:", PORT)

    server = ThreadingHTTPServer(
        (HOST, PORT),
        JarvisServer
    )

    try:

        print("JARVIS SERVER ONLINE")

        server.serve_forever()

    except KeyboardInterrupt:

        print("JARVIS SERVER STOPPED")

        server.server_close()
