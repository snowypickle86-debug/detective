
"""
J.A.R.V.I.S. - Python Desktop Engine
Version: 1.0
Developer: DUS DON

Local desktop engine for the JARVIS project.
"""

import json
import webbrowser
import platform
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


# =====================================
# CONFIGURATION
# =====================================

HOST = "127.0.0.1"
PORT = 8765

JARVIS_NAME = "J.A.R.V.I.S."


# =====================================
# WEBSITE COMMANDS
# =====================================

WEBSITES = {
    "google": "https://www.google.com",
    "youtube": "https://www.youtube.com",
    "github": "https://github.com",
    "chatgpt": "https://chatgpt.com"
}


# =====================================
# JARVIS BRAIN
# =====================================

def process_command(command):

    command = command.lower().strip()

    if not command:
        return "Please provide a command, Sir."

    # GREETINGS

    if command in ["hi", "hello", "hey"]:
        return "Hello, Sir. JARVIS is at your service."

    # INTRODUCTION

    elif "who are you" in command:
        return (
            "I am JARVIS, your personal "
            "artificial intelligence assistant."
        )

    # TIME

    elif "time" in command:
        current_time = datetime.now().strftime("%I:%M %p")

        return f"The current time is {current_time}, Sir."

    # DATE

    elif "date" in command or "day" in command:

        current_date = datetime.now().strftime(
            "%A, %d %B %Y"
        )

        return f"Today is {current_date}, Sir."

    # SYSTEM INFORMATION

    elif "system status" in command or "system check" in command:

        computer = platform.system()
        version = platform.release()

        return (
            f"Your computer is running {computer}, "
            f"version {version}. "
            "The JARVIS desktop engine is operational."
        )

    # COMPUTER NAME

    elif "computer name" in command:

        return (
            "Your computer name is "
            + platform.node()
        )

    # OPEN WEBSITES

    elif command.startswith("open "):

        website_name = command.replace(
            "open ", "", 1
        ).strip()

        if website_name in WEBSITES:

            webbrowser.open(WEBSITES[website_name])

            return f"Opening {website_name}, Sir."

        return "Sorry, Sir. That website is not in my approved list."

    # GREETINGS AND THANKS

    elif "thank you" in command or "thanks" in command:

        return "Always happy to assist you, Sir."

    # GOODBYE

    elif "goodbye" in command:

        return "JARVIS is standing by, Sir."

    # UNKNOWN COMMAND

    else:

        return (
            "I received your command, Sir. "
            "My advanced AI module is not connected yet."
        )


# =====================================
# HTTP SERVER
# =====================================

class JarvisServer(BaseHTTPRequestHandler):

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


    # HANDLE BROWSER REQUESTS

    def do_OPTIONS(self):

        self.send_json({"status": "ok"})


    def do_GET(self):

        if self.path == "/health":

            self.send_json({
                "assistant": JARVIS_NAME,
                "status": "online",
                "engine": "Python Desktop Engine",
                "version": "1.0"
            })

        elif self.path == "/":

            self.send_json({
                "message": "Welcome to JARVIS Desktop Engine",
                "status": "running",
                "available_endpoint": [
                    "/health",
                    "/command"
                ]
            })

        else:

            self.send_json({
                "error": "Endpoint not found"
            }, 404)


    # HANDLE COMMAND REQUESTS

    def do_POST(self):

        if self.path != "/command":

            self.send_json({
                "error": "Endpoint not found"
            }, 404)

            return

        try:

            content_length = int(
                self.headers.get("Content-Length", 0)
            )

            if content_length <= 0 or content_length > 4096:

                self.send_json({
                    "error": "Invalid request size"
                }, 400)

                return

            raw_data = self.rfile.read(content_length)

            data = json.loads(raw_data.decode("utf-8"))

            command = data.get("command", "")

            if not isinstance(command, str):

                self.send_json({
                    "error": "Command must be text"
                }, 400)

                return

            if len(command) > 500:

                self.send_json({
                    "error": "Command is too long"
                }, 400)

                return

            response = process_command(command)

            self.send_json({
                "assistant": JARVIS_NAME,
                "command": command,
                "response": response,
                "status": "success"
            })

        except (ValueError, UnicodeDecodeError):

            self.send_json({
                "error": "Invalid JSON request"
            }, 400)

        except Exception:

            self.send_json({
                "error": "An internal error occurred"
            }, 500)


    # TERMINAL LOGGING

    def log_message(self, format, *args):

        print("[JARVIS]", format % args)


# =====================================
# START JARVIS
# =====================================

def start_jarvis():

    server = ThreadingHTTPServer(
        (HOST, PORT),
        JarvisServer
    )

    print("\n" + "=" * 45)

    print("       J.A.R.V.I.S. DESKTOP ENGINE")

    print("=" * 45)

    print("\nJARVIS is now ONLINE.")

    print(f"Server: http://{HOST}:{PORT}")

    print(f"Health: http://{HOST}:{PORT}/health")

    print("\nWaiting for commands...")

    print("Press CTRL + C to stop JARVIS.")

    print("=" * 45 + "\n")

    try:

        server.serve_forever()

    except KeyboardInterrupt:

        print("\nJARVIS is shutting down.")

    finally:

        server.server_close()

        print("Desktop engine stopped.")


# =====================================
# MAIN PROGRAM
# =====================================

if __name__ == "__main__":

    start_jarvis()
