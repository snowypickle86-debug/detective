
/* ==========================================
   J.A.R.V.I.S. ADVANCED AI SYSTEM
   Website-to-Python Connection
========================================== */

const JARVIS_SERVER = "http://127.0.0.1:8765";

let isListening = false;
let recognition = null;
let isConnected = false;

// ==========================================
// PAGE ELEMENTS
// ==========================================

const chatMessages =
    document.getElementById("chatMessages");

const userInput =
    document.getElementById("userInput");

const sendButton =
    document.getElementById("sendButton");

const micButton =
    document.getElementById("micButton");

const statusElement =
    document.getElementById("systemStatus");

// ==========================================
// CHAT MESSAGE DISPLAY
// ==========================================

function addMessage(message, sender = "jarvis") {

    if (!chatMessages) {
        console.error("Chat area not found!");
        return;
    }

    const messageDiv = document.createElement("div");

    messageDiv.className =
        sender === "user"
            ? "message user-message"
            : "message jarvis-message";

    const text = document.createElement("p");
    text.textContent = message;

    messageDiv.appendChild(text);
    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop =
        chatMessages.scrollHeight;
}

// ==========================================
// VOICE OUTPUT
// ==========================================

function speak(text) {

    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 0.9;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
}

// ==========================================
// SERVER CONNECTION CHECK
// ==========================================

async function checkConnection() {

    try {

        const response = await fetch(
            `${JARVIS_SERVER}/health`
        );

        if (!response.ok) {
            throw new Error("Server unavailable");
        }

        const data = await response.json();

        isConnected = data.status === "online";

        updateConnectionStatus(
            isConnected
                ? "AI SERVER CONNECTED"
                : "SERVER OFFLINE"
        );

    } catch (error) {

        isConnected = false;

        updateConnectionStatus(
            "PYTHON SERVER NOT CONNECTED"
        );

    }
}

function updateConnectionStatus(message) {

    if (statusElement) {
        statusElement.textContent = message;
    }

    console.log("JARVIS:", message);
}

// ==========================================
// SEND MESSAGE TO PYTHON AI SERVER
// ==========================================

async function sendToAI(question) {

    try {

        const response = await fetch(
            `${JARVIS_SERVER}/command`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    command: question
                })
            }
        );

        if (!response.ok) {
            throw new Error(
                "Server returned " + response.status
            );
        }

        const data = await response.json();

        if (data.response) {
            return data.response;
        }

        if (data.answer) {
            return data.answer;
        }

        if (data.message) {
            return data.message;
        }

        return "Sorry Sir, I received an empty response.";

    } catch (error) {

        console.error("AI Connection Error:", error);

        return "Sir, I cannot connect to my Python AI server. Please make sure jarvis.py is running.";
    }
}

// ==========================================
// MAIN CHAT FUNCTION
// ==========================================

async function sendMessage() {

    if (!userInput) return;

    const question = userInput.value.trim();

    if (question === "") return;

    addMessage(question, "user");

    userInput.value = "";

    addMessage("Processing your request...", "jarvis");

    const loadingMessage =
        chatMessages.lastElementChild;

    if (sendButton) {
        sendButton.disabled = true;
    }

    const answer = await sendToAI(question);

    if (loadingMessage) {
        loadingMessage.querySelector("p").textContent =
            answer;
    } else {
        addMessage(answer, "jarvis");
    }

    speak(answer);

    if (sendButton) {
        sendButton.disabled = false;
    }

    userInput.focus();
}

// ==========================================
// BUTTON EVENTS
// ==========================================

if (sendButton) {
    sendButton.addEventListener(
        "click",
        sendMessage
    );
}

if (userInput) {

    userInput.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {
                sendMessage();
            }

        }
    );

}

// ==========================================
// VOICE RECOGNITION
// ==========================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function() {

        isListening = true;

        if (micButton) {
            micButton.textContent = "🔴";
        }

        updateConnectionStatus("LISTENING...");

    };

    recognition.onresult = function(event) {

        const transcript =
            event.results[0][0].transcript;

        if (userInput) {
            userInput.value = transcript;
            sendMessage();
        }

    };

    recognition.onerror = function(event) {

        console.error(
            "Voice recognition error:",
            event.error
        );

        updateConnectionStatus(
            "VOICE RECOGNITION ERROR"
        );

    };

    recognition.onend = function() {

        isListening = false;

        if (micButton) {
            micButton.textContent = "🎙";
        }

        checkConnection();

    };

}

if (micButton) {

    micButton.addEventListener(
        "click",
        function() {

            if (!recognition) {

                addMessage(
                    "Voice recognition is not supported in this browser.",
                    "jarvis"
                );

                return;
            }

            if (isListening) {
                recognition.stop();
            } else {
                recognition.start();
            }

        }
    );

}

// ==========================================
// QUICK COMMANDS
// ==========================================

function runQuickCommand(command) {

    if (userInput) {
        userInput.value = command;
        sendMessage();
    }

}

// ==========================================
// CLOCK AND DATE
// ==========================================

function updateClock() {

    const now = new Date();

    const clock =
        document.getElementById("clock");

    const date =
        document.getElementById("date");

    if (clock) {
        clock.textContent =
            now.toLocaleTimeString("en-IN");
    }

    if (date) {
        date.textContent =
            now.toDateString();
    }

}

setInterval(updateClock, 1000);
updateClock();

// ==========================================
// START JARVIS
// ==========================================

window.addEventListener("load", function() {

    checkConnection();

    setInterval(checkConnection, 5000);

    addMessage(
        "JARVIS online. Checking AI intelligence connection...",
        "jarvis"
    );

});

// ==========================================
// EXPOSE QUICK COMMAND FUNCTION
// ==========================================

window.runQuickCommand = runQuickCommand;
window.sendMessage = sendMessage;

