
/* ==========================================
   J.A.R.V.I.S. - MAIN JAVASCRIPT ENGINE
   Version 1.0
   ========================================== */

// GET HTML ELEMENTS

const commandInput = document.getElementById("commandInput");
const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const chatArea = document.getElementById("chatArea");

const currentTime = document.getElementById("currentTime");
const currentDate = document.getElementById("currentDate");

const systemStatus = document.getElementById("systemStatus");
const voiceStatus = document.getElementById("voiceStatus");
const aiStatus = document.getElementById("aiStatus");

const connectionText = document.getElementById("connectionText");


// JARVIS CONFIGURATION

const JARVIS_NAME = "J.A.R.V.I.S.";

let isListening = false;


// INITIALIZATION

window.addEventListener("load", function () {

    systemStatus.textContent = "ONLINE";
    voiceStatus.textContent = "READY";

    aiStatus.textContent = "BASIC MODE";

    addMessage(
        "Systems are online. All basic modules are operational. How may I assist you, Sir?",
        "jarvis"
    );

    updateClock();

    setInterval(updateClock, 1000);

    checkVoiceSupport();

});


// LIVE CLOCK

function updateClock() {

    const now = new Date();

    currentTime.textContent =
        now.toLocaleTimeString("en-IN");

    currentDate.textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


// ADD CHAT MESSAGE

function addMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message");

    if (sender === "user") {
        messageDiv.classList.add("user-message");
    }

    const avatar = document.createElement("div");
    avatar.classList.add("message-avatar");

    avatar.textContent = sender === "user" ? "U" : "J";

    const content = document.createElement("div");
    content.classList.add("message-content");

    const name = document.createElement("span");

    name.textContent =
        sender === "user" ? "YOU" : JARVIS_NAME;

    const text = document.createElement("p");

    text.textContent = message;

    content.appendChild(name);
    content.appendChild(text);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    chatArea.appendChild(messageDiv);

    chatArea.scrollTop = chatArea.scrollHeight;

}


// JARVIS SPEAKING ENGINE

function speak(message) {

    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-IN";
    speech.rate = 0.92;
    speech.pitch = 0.85;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);

}


// JARVIS RESPONSE

function respond(message) {

    addMessage(message, "jarvis");

    speak(message);

}


// COMMAND PROCESSING

function processCommand(command) {

    const text = command.toLowerCase().trim();

    if (!text) {
        return;
    }

    addMessage(command, "user");

    let response = "";

    // GREETINGS

    if (
        text.includes("hello") ||
        text.includes("hi jarvis") ||
        text === "hi"
    ) {

        response = "Hello, Sir. JARVIS is at your service.";

    }

    // INTRODUCTION

    else if (
        text.includes("introduce yourself") ||
        text.includes("who are you")
    ) {

        response =
            "I am JARVIS, your personal artificial intelligence assistant. My systems are currently operating in basic mode.";

    }

    // TIME

    else if (text.includes("time")) {

        response =
            "The current time is " +
            new Date().toLocaleTimeString("en-IN");

    }

    // DATE

    else if (
        text.includes("date") ||
        text.includes("day")
    ) {

        response =
            "Today is " +
            new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

    }

    // SYSTEM STATUS

    else if (
        text.includes("system status") ||
        text.includes("system check") ||
        text.includes("status")
    ) {

        response =
            "Basic JARVIS website systems are operational. Desktop connection is not yet configured.";

    }

    // OPEN GOOGLE

    else if (text.includes("open google")) {

        window.open("https://www.google.com", "_blank");

        response = "Opening Google, Sir.";

    }

    // OPEN YOUTUBE

    else if (text.includes("open youtube")) {

        window.open("https://www.youtube.com", "_blank");

        response = "Opening YouTube, Sir.";

    }

    // OPEN GITHUB

    else if (text.includes("open github")) {

        window.open("https://github.com", "_blank");

        response = "Opening GitHub, Sir.";

    }

    // OPEN CHATGPT

    else if (text.includes("open chatgpt")) {

        window.open("https://chatgpt.com", "_blank");

        response = "Opening ChatGPT, Sir.";

    }

    // THANK YOU

    else if (
        text.includes("thank you") ||
        text.includes("thanks")
    ) {

        response = "Always happy to assist you, Sir.";

    }

    // SHUTDOWN MESSAGE

    else if (text.includes("goodbye")) {

        response = "Goodbye, Sir. JARVIS is standing by.";

    }

    // HELP

    else if (
        text.includes("help") ||
        text.includes("commands")
    ) {

        response =
            "You can ask me for the time, date, system status, or ask me to open Google, YouTube, GitHub and ChatGPT.";

    }

    // UNKNOWN COMMAND

    else {

        response =
            "I have received your command, Sir. However, my advanced AI intelligence module is not connected yet.";

    }

    setTimeout(function () {
        respond(response);
    }, 350);

}


// SEND BUTTON

function sendCommand() {

    const command = commandInput.value.trim();

    if (command === "") {
        return;
    }

    processCommand(command);

    commandInput.value = "";

    commandInput.focus();

}


sendBtn.addEventListener("click", sendCommand);


// ENTER KEY

commandInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        sendCommand();
    }

});


// VOICE RECOGNITION SUPPORT

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;


function checkVoiceSupport() {

    if (SpeechRecognition) {

        recognition = new SpeechRecognition();

        recognition.lang = "en-IN";

        recognition.continuous = false;

        recognition.interimResults = false;

        voiceStatus.textContent = "AVAILABLE";

        recognition.onstart = function () {

            isListening = true;

            micBtn.textContent = "🔴";

            voiceStatus.textContent = "LISTENING";

        };


        recognition.onresult = function (event) {

            const transcript =
                event.results[0][0].transcript;

            commandInput.value = transcript;

            sendCommand();

        };


        recognition.onerror = function () {

            respond("I could not understand that command, Sir.");

        };


        recognition.onend = function () {

            isListening = false;

            micBtn.textContent = "🎙";

            voiceStatus.textContent = "READY";

        };

    } else {

        voiceStatus.textContent = "UNSUPPORTED";

    }

}


// MICROPHONE BUTTON

micBtn.addEventListener("click", function () {

    if (!recognition) {

        respond(
            "Voice recognition is not supported in this browser. Please try a supported browser such as Chrome."
        );

        return;

    }

    if (isListening) {

        recognition.stop();

    } else {

        try {

            recognition.start();

        } catch (error) {

            console.log("Microphone error:", error);

        }

    }

});


// QUICK COMMANDS

const quickButtons =
    document.querySelectorAll(".quick-btn");

quickButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const command =
            button.getAttribute("data-command");

        commandInput.value = command;

        sendCommand();

    });

});


// SIDEBAR NAVIGATION

const menuButtons =
    document.querySelectorAll(".menu-item");

menuButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        menuButtons.forEach(function (item) {

            item.classList.remove("active");

        });

        button.classList.add("active");

        const id = button.id;

        if (id === "homeBtn") {

            respond("Dashboard is active, Sir.");

        }

        else if (id === "chatBtn") {

            respond("You are currently in the conversation module, Sir.");

        }

        else if (id === "systemBtn") {

            respond("Website systems are operational. Desktop integration is pending.");

        }

        else if (id === "settingsBtn") {

            respond("Settings module is under development, Sir.");

        }

    });

});


// INITIAL CONSOLE MESSAGE

console.log(
    "J.A.R.V.I.S. initialized successfully."
);

console.log(
    "Awaiting user commands..."
);
