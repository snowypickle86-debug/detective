
/* =====================================
   J.A.R.V.I.S. 2.0
   Python Backend Connection
   ===================================== */

const $ = (id) => document.getElementById(id);

const chatBox = $("chatBox");
const userInput = $("userInput");
const chatForm = $("chatForm");
const sendButton = $("sendButton");

const BACKEND_URL = "http://127.0.0.1:8765";

// =====================================
// CLOCK
// =====================================

function updateClock() {
    const now = new Date();

    if ($("clock")) {
        $("clock").textContent =
            now.toLocaleTimeString("en-IN");
    }

    if ($("date")) {
        $("date").textContent =
            now.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    }
}

updateClock();
setInterval(updateClock, 1000);

// =====================================
// CHAT DISPLAY
// =====================================

function addMessage(sender, message, type) {
    if (!chatBox) return;

    const messageElement = document.createElement("div");
    messageElement.className = "message " + type;

    const author = document.createElement("span");
    author.className = "message-author";
    author.textContent = sender;

    const content = document.createElement("div");
    content.textContent = message;

    messageElement.appendChild(author);
    messageElement.appendChild(content);

    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// =====================================
// CONNECT TO PYTHON BACKEND
// =====================================

async function sendMessage(message) {
    message = message.trim();

    if (!message) return;

    addMessage("YOU", message, "user-message");

    userInput.value = "";

    if (sendButton) {
        sendButton.disabled = true;
        sendButton.textContent = "WAIT...";
    }

    try {
        const response = await fetch(
            BACKEND_URL + "/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: message
                })
            }
        );

        if (!response.ok) {
            throw new Error("Server returned " + response.status);
        }

        const data = await response.json();

        addMessage(
            "J.A.R.V.I.S.",
            data.reply || "I received an empty response.",
            "jarvis-message"
        );

        addActivity("Python backend responded");

    } catch (error) {
        addMessage(
            "J.A.R.V.I.S.",
            "I cannot connect to the Python server. Please make sure backend/server.py is running on your PC.",
            "jarvis-message"
        );

        addActivity("Backend connection failed");

        console.error("JARVIS connection error:", error);

    } finally {
        if (sendButton) {
            sendButton.disabled = false;
            sendButton.textContent = "SEND";
        }
    }
}

if (chatForm) {
    chatForm.addEventListener("submit", function(event) {
        event.preventDefault();
        sendMessage(userInput.value);
    });
}

// =====================================
// QUICK ACTIONS
// =====================================

document.querySelectorAll(".action-button").forEach(button => {
    button.addEventListener("click", function() {
        const commands = {
            time: "What is the time?",
            date: "What is today's date?",
            joke: "Tell me a joke",
            help: "Help me",
            system: "Show system status",
            about: "Who are you?"
        };

        const command = commands[this.dataset.command];

        if (command) {
            sendMessage(command);
        }
    });
});

// =====================================
// ACTIVITY LOG
// =====================================

function addActivity(message) {
    const log = $("activityLog");

    if (!log) return;

    const item = document.createElement("div");
    item.className = "activity-item";

    item.textContent =
        new Date().toLocaleTimeString("en-IN") +
        " - " + message;

    log.prepend(item);

    while (log.children.length > 6) {
        log.removeChild(log.lastElementChild);
    }
}

// =====================================
// DEMO MONITOR VALUES
// =====================================

function updateDemoMonitor() {
    const monitors = [
        ["cpuValue", "cpuBar"],
        ["ramValue", "ramBar"],
        ["networkValue", "networkBar"]
    ];

    monitors.forEach(([valueId, barId]) => {
        const value = Math.floor(Math.random() * 35) + 20;

        if ($(valueId)) {
            $(valueId).textContent = value + "%";
        }

        if ($(barId)) {
            $(barId).style.width = value + "%";
        }
    });
}

updateDemoMonitor();
setInterval(updateDemoMonitor, 3000);

// =====================================
// NAVIGATION
// =====================================

document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", function() {
        document.querySelectorAll(".nav-button").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        const page = this.dataset.page;

        addActivity("Selected " + (page || "dashboard"));
    });
});

// =====================================
// VOICE RECOGNITION
// =====================================

const voiceButton = $("voiceButton");
const voiceStatus = $("voiceStatus");

if (voiceButton) {
    voiceButton.addEventListener("click", function() {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            voiceStatus.textContent =
                "Voice recognition is not supported in this browser.";
            return;
        }

        const recognition = new SpeechRecognition();

        recognition.lang = "en-IN";
        recognition.continuous = false;

        voiceStatus.textContent = "Listening...";

        recognition.onresult = function(event) {
            const spokenMessage =
                event.results[0][0].transcript;

            sendMessage(spokenMessage);
            voiceStatus.textContent = "Command received.";
        };

        recognition.onerror = function() {
            voiceStatus.textContent = "Voice recognition failed.";
        };

        recognition.start();
    });
}

// =====================================
// CHECK PYTHON SERVER
// =====================================

async function checkBackend() {
    const statusElement = $("coreStatus");

    try {
        const response = await fetch(
            BACKEND_URL + "/health"
        );

        if (!response.ok) {
            throw new Error("Server unavailable");
        }

        const data = await response.json();

        if (statusElement) {
            statusElement.textContent =
                data.status === "online"
                ? "PYTHON BACKEND CONNECTED"
                : "BACKEND OFFLINE";
        }

        addActivity("Python backend connected");

    } catch (error) {
        if (statusElement) {
            statusElement.textContent =
                "WAITING FOR PYTHON BACKEND";
        }

        console.log("Python backend is not connected.");
    }
}

checkBackend();

// =====================================
// STARTUP
// =====================================

console.log("J.A.R.V.I.S. interface loaded.");
