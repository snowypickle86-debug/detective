
/* ==========================================
   J.A.R.V.I.S. 2.0 - DESKTOP AI INTERFACE
   ========================================== */

const $ = (id) => document.getElementById(id);

const chatBox = $("chatBox");
const userInput = $("userInput");
const chatForm = $("chatForm");
const sendButton = $("sendButton");

// ==========================================
// 1. LIVE CLOCK AND DATE
// ==========================================

function updateClock() {
    const now = new Date();

    if ($("clock")) {
        $("clock").textContent = now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
    }

    if ($("date")) {
        $("date").textContent = now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }
}

updateClock();
setInterval(updateClock, 1000);

// ==========================================
// 2. CHAT SYSTEM
// ==========================================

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

function jarvisReply(message) {
    const text = message.toLowerCase().trim();

    if (
        text.includes("hello") ||
        text.includes("hi") ||
        text.includes("hey")
    ) {
        return "Hello! J.A.R.V.I.S. systems are online. How may I assist you?";
    }

    if (text.includes("your name") || text.includes("who are you")) {
        return "I am J.A.R.V.I.S., your personal desktop assistant interface.";
    }

    if (text.includes("time")) {
        return "The current time is " +
            new Date().toLocaleTimeString("en-IN");
    }

    if (text.includes("date")) {
        return "Today's date is " +
            new Date().toLocaleDateString("en-IN");
    }

    if (text.includes("joke")) {
        const jokes = [
            "Why did the computer go to the doctor? Because it had a virus!",
            "Why was the robot tired? It had a hard drive!",
            "I told my computer I needed a break. Now it won't stop sending me KitKat advertisements!"
        ];

        return jokes[Math.floor(Math.random() * jokes.length)];
    }

    if (text.includes("help")) {
        return "You can ask me about the time, date, my identity, or request a joke. More AI capabilities will be connected later.";
    }

    if (text.includes("system")) {
        return "The J.A.R.V.I.S. interface is running. Live hardware monitoring requires the Python desktop backend.";
    }

    if (text.includes("thank")) {
        return "You're welcome. Always ready to assist.";
    }

    return "I have received your message. My advanced AI brain is not connected yet. Please connect the Python AI backend to enable intelligent conversations.";
}

function sendMessage(message) {
    if (!message.trim()) return;

    addMessage("YOU", message, "user-message");

    if (userInput) {
        userInput.value = "";
    }

    setTimeout(() => {
        addMessage("J.A.R.V.I.S.", jarvisReply(message), "jarvis-message");
        addActivity("New conversation processed");
    }, 500);
}

if (chatForm) {
    chatForm.addEventListener("submit", (event) => {
        event.preventDefault();
        sendMessage(userInput.value);
    });
}

// ==========================================
// 3. QUICK ACTIONS
// ==========================================

document.querySelectorAll(".action-button").forEach((button) => {
    button.addEventListener("click", () => {
        const command = button.dataset.command;

        const commands = {
            time: "What is the time?",
            date: "What is today's date?",
            joke: "Tell me a joke",
            help: "Help",
            system: "System status",
            about: "Who are you?"
        };

        if (commands[command]) {
            sendMessage(commands[command]);
        }
    });
});

// ==========================================
// 4. ACTIVITY LOG
// ==========================================

function addActivity(message) {
    const log = $("activityLog");
    if (!log) return;

    const item = document.createElement("div");
    item.className = "activity-item";

    item.textContent =
        new Date().toLocaleTimeString("en-IN") +
        " — " + message;

    log.prepend(item);

    while (log.children.length > 6) {
        log.removeChild(log.lastElementChild);
    }
}

addActivity("J.A.R.V.I.S. interface initialized");
addActivity("Cyber interface loaded");
addActivity("Waiting for commands");

// ==========================================
// 5. SIMULATED VISUAL MONITORING
// ==========================================
// These are decorative demo values, NOT real
// CPU, RAM or network measurements.

function updateDemoMonitor() {
    const values = [
        ["cpuValue", "cpuBar"],
        ["ramValue", "ramBar"],
        ["networkValue", "networkBar"]
    ];

    values.forEach(([valueId, barId]) => {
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

// ==========================================
// 6. NAVIGATION BUTTONS
// ==========================================

document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-button").forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        const page = button.dataset.page;

        addActivity("Selected " + (page || "dashboard") + " section");

        if (page && page !== "dashboard") {
            addMessage(
                "J.A.R.V.I.S.",
                "The " + page + " module is not connected yet.",
                "jarvis-message"
            );
        }
    });
});

// ==========================================
// 7. VOICE BUTTON
// ==========================================

const voiceButton = $("voiceButton");
const voiceStatus = $("voiceStatus");

if (voiceButton) {
    voiceButton.addEventListener("click", () => {
        if (!("webkitSpeechRecognition" in window) &&
            !("SpeechRecognition" in window)) {

            if (voiceStatus) {
                voiceStatus.textContent =
                    "Voice recognition is not supported in this browser.";
            }

            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        const recognition = new SpeechRecognition();

        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        if (voiceStatus) {
            voiceStatus.textContent = "Listening...";
        }

        recognition.onresult = (event) => {
            const spokenText =
                event.results[0][0].transcript;

            if (userInput) {
                userInput.value = spokenText;
            }

            sendMessage(spokenText);

            if (voiceStatus) {
                voiceStatus.textContent =
                    "Command received successfully.";
            }
        };

        recognition.onerror = () => {
            if (voiceStatus) {
                voiceStatus.textContent =
                    "Voice recognition error. Please try again.";
            }
        };

        recognition.onend = () => {
            if (voiceStatus &&
                voiceStatus.textContent === "Listening...") {
                voiceStatus.textContent = "Voice session ended.";
            }
        };

        recognition.start();
    });
}

// ==========================================
// 8. INITIAL GREETING
// ==========================================

console.log("J.A.R.V.I.S. 2.0 interface initialized.");

