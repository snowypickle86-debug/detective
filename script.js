
/* =========================================
   J.A.R.V.I.S. 3.0
   MAIN JAVASCRIPT SYSTEM
========================================= */

// IMPORTANT:
// We will replace this URL with your actual
// Render backend URL after deployment.

const BACKEND_URL = "https://YOUR-RENDER-URL.onrender.com";


// =========================================
// 1. BASIC SYSTEM
// =========================================

const $ = (id) => document.getElementById(id);

function addActivity(message) {
    const activityList = $("activity-list");

    if (!activityList) return;

    const item = document.createElement("div");
    item.className = "activity-item";

    const dot = document.createElement("span");
    dot.className = "activity-dot";

    const text = document.createElement("p");
    text.textContent = message;

    const time = document.createElement("small");
    time.textContent = new Date().toLocaleTimeString();

    item.append(dot, text, time);
    activityList.prepend(item);

    // Keep only the latest 8 activities.
    while (activityList.children.length > 8) {
        activityList.lastElementChild.remove();
    }
}


// =========================================
// 2. LIVE CLOCK
// =========================================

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
            }).toUpperCase();
    }
}

updateClock();
setInterval(updateClock, 1000);


// =========================================
// 3. SIDEBAR NAVIGATION
// =========================================

const navigationButtons =
    document.querySelectorAll(".nav-item");

const pages =
    document.querySelectorAll(".page");

navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

        const pageName = button.dataset.page;

        pages.forEach(page => {
            page.classList.remove("active");
        });

        navigationButtons.forEach(nav => {
            nav.classList.remove("active");
        });

        const selectedPage = $(pageName);

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        button.classList.add("active");

        const titles = {
            dashboard: "COMMAND CENTRE",
            assistant: "AI ASSISTANT",
            tasks: "TASK MANAGER",
            monitor: "SYSTEM MONITOR",
            voice: "VOICE CONTROL",
            memory: "MEMORY CENTRE",
            settings: "SYSTEM SETTINGS"
        };

        if ($("page-title")) {
            $("page-title").textContent =
                titles[pageName] || "J.A.R.V.I.S.";
        }

        addActivity("Opened " + pageName + " module.");
    });

});


// =========================================
// 4. CHAT MESSAGE DISPLAY
// =========================================

function showMessage(containerId, sender, message) {

    const container = $(containerId);

    if (!container) return;

    const messageBox = document.createElement("div");

    messageBox.className =
        sender === "user"
            ? "message user-message"
            : "message jarvis-message";

    const label = document.createElement("span");
    label.className = "message-label";

    label.textContent =
        sender === "user" ? "COMMANDER" : "J.A.R.V.I.S.";

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    messageBox.append(label, paragraph);

    container.appendChild(messageBox);
    container.scrollTop = container.scrollHeight;
}


// =========================================
// 5. SEND MESSAGE TO BACKEND
// =========================================

async function askJarvis(message, containerId = "chat-messages") {

    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    showMessage(containerId, "user", cleanMessage);

    addActivity("New message received.");

    const status = $("chat-status");

    if (status) {
        status.textContent = "J.A.R.V.I.S. IS THINKING...";
    }

    try {

        if (
            BACKEND_URL.includes("YOUR-RENDER-URL")
        ) {
            throw new Error(
                "Backend URL has not been configured yet."
            );
        }

        const response = await fetch(
            BACKEND_URL + "/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: cleanMessage
                })
            }
        );

        if (!response.ok) {
            throw new Error(
                "Backend returned error " + response.status
            );
        }

        const data = await response.json();

        if (!data.reply) {
            throw new Error("No reply received from JARVIS.");
        }

        showMessage(containerId, "jarvis", data.reply);

        if (status) {
            status.textContent = "BACKEND CONNECTION ACTIVE";
        }

        if ($("core-status")) {
            $("core-status").textContent = "RESPONDING";
        }

        speakResponse(data.reply);

        addActivity("JARVIS generated a response.");

    } catch (error) {

        console.error("JARVIS ERROR:", error);

        const errorMessage =
            "I cannot connect to my cloud backend yet. " +
            "Please check the backend deployment and URL.";

        showMessage(containerId, "jarvis", errorMessage);

        if (status) {
            status.textContent = "BACKEND CONNECTION ERROR";
        }

        addActivity("Backend connection failed.");

    } finally {

        if ($("core-status")) {
            $("core-status").textContent = "STANDBY";
        }

    }
}


// =========================================
// 6. DASHBOARD CHAT FORM
// =========================================

if ($("chat-form")) {

    $("chat-form").addEventListener("submit", event => {

        event.preventDefault();

        const input = $("user-input");
        const message = input.value.trim();

        if (!message) return;

        input.value = "";

        askJarvis(message, "chat-messages");

    });

}


// =========================================
// 7. FULL AI ASSISTANT CHAT
// =========================================

if ($("assistant-form")) {

    $("assistant-form").addEventListener("submit", event => {

        event.preventDefault();

        const input = $("assistant-input");
        const message = input.value.trim();

        if (!message) return;

        input.value = "";

        askJarvis(message, "assistant-chat");

    });

}


// =========================================
// 8. QUICK ACTIONS
// =========================================

document.querySelectorAll(".action-button")
.forEach(button => {

    button.addEventListener("click", () => {

        const message = button.dataset.action;

        askJarvis(message, "chat-messages");

    });

});


// =========================================
// 9. VOICE OUTPUT
// =========================================

function speakResponse(message) {

    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(message);

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 0.9;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);

}


// =========================================
// 10. VOICE INPUT
// =========================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {

        if ($("voice-status")) {
            $("voice-status").textContent =
                "LISTENING TO COMMAND...";
        }

        addActivity("Voice recognition started.");

    };

    recognition.onresult = event => {

        const transcript =
            event.results[0][0].transcript;

        if ($("user-input")) {
            $("user-input").value = transcript;
        }

        if ($("voice-status")) {
            $("voice-status").textContent =
                "COMMAND RECEIVED";
        }

        askJarvis(transcript, "chat-messages");

    };

    recognition.onerror = event => {

        console.error("VOICE ERROR:", event.error);

        if ($("voice-status")) {
            $("voice-status").textContent =
                "VOICE RECOGNITION ERROR";
        }

        addActivity("Voice recognition error.");

    };

    recognition.onend = () => {

        if (
            $("voice-status") &&
            $("voice-status").textContent ===
            "LISTENING TO COMMAND..."
        ) {
            $("voice-status").textContent =
                "VOICE SYSTEM STANDBY";
        }

    };

}


// Dashboard microphone

if ($("voice-button")) {

    $("voice-button").addEventListener("click", () => {

        startVoiceRecognition();

    });

}


// Voice control page microphone

if ($("big-mic")) {

    $("big-mic").addEventListener("click", () => {

        startVoiceRecognition();

    });

}


function startVoiceRecognition() {

    if (!recognition) {

        alert(
            "Your browser does not support voice recognition. " +
            "Please try Google Chrome."
        );

        return;

    }

    try {

        recognition.start();

    } catch (error) {

        console.log("Voice recognition is already running.");

    }

}


// =========================================
// 11. TASK MANAGER
// =========================================

const tasks = [];

function renderTasks() {

    const taskList = $("task-list");

    if (!taskList) return;

    taskList.innerHTML = "";

    if (tasks.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "muted";
        emptyMessage.textContent = "No tasks added yet.";

        taskList.appendChild(emptyMessage);

        return;

    }

    tasks.forEach((task, index) => {

        const item = document.createElement("div");
        item.className =
            "task-item" +
            (task.completed ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {

            task.completed = checkbox.checked;

            renderTasks();

        });

        const text = document.createElement("span");
        text.textContent = task.text;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "×";
        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", () => {

            tasks.splice(index, 1);

            renderTasks();

            addActivity("Task deleted.");

        });

        item.append(checkbox, text, deleteButton);

        taskList.appendChild(item);

    });

}


if ($("task-form")) {

    $("task-form").addEventListener("submit", event => {

        event.preventDefault();

        const input = $("task-input");
        const text = input.value.trim();

        if (!text) return;

        tasks.push({
            text: text,
            completed: false
        });

        input.value = "";

        renderTasks();

        addActivity("New task added.");

    });

}

renderTasks();


// =========================================
// 12. BACKEND HEALTH CHECK
// =========================================

async function checkBackend() {

    if (
        BACKEND_URL.includes("YOUR-RENDER-URL")
    ) {

        updateConnectionStatus(
            false,
            "URL NOT SET"
        );

        return;

    }

    try {

        const response = await fetch(
            BACKEND_URL + "/health"
        );

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        const data = await response.json();

        if (data.status === "online") {

            updateConnectionStatus(
                true,
                "CONNECTED"
            );

        } else {

            throw new Error("Unexpected backend status");

        }

    } catch (error) {

        console.error("HEALTH CHECK:", error);

        updateConnectionStatus(
            false,
            "DISCONNECTED"
        );

    }

}


function updateConnectionStatus(online, message) {

    const status = $("connection-status");

    if (status) {
        status.textContent = message;
        status.style.color =
            online ? "#00ffad" : "#ff7373";
    }

    if ($("backend-monitor")) {
        $("backend-monitor").textContent =
            online ? "CONNECTED" : "OFFLINE";
    }

    if ($("brain-monitor")) {
        $("brain-monitor").textContent =
            online ? "BACKEND ONLINE" : "NOT CONNECTED";
    }

    if ($("network-value")) {
        $("network-value").textContent =
            online ? "CONNECTED" : "OFFLINE";
    }

    if ($("chat-status")) {
        $("chat-status").textContent =
            online
                ? "CLOUD BACKEND CONNECTED"
                : "WAITING FOR BACKEND";
    }

    if ($("core-status")) {
        $("core-status").textContent =
            online ? "STANDBY" : "OFFLINE";
    }

    const liveIndicator =
        document.querySelector(".live-indicator");

    if (liveIndicator) {
        liveIndicator.innerHTML =
            online
                ? '<span class="status-dot"></span> SYSTEM ONLINE'
                : '<span class="status-dot" style="background:#ff7373"></span> BACKEND OFFLINE';
    }

}


checkBackend();

setInterval(checkBackend, 30000);


// =========================================
// 13. SYSTEM INTERFACE INITIALIZATION
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    addActivity("J.A.R.V.I.S. 3.0 interface loaded.");

    console.log(
        "J.A.R.V.I.S. 3.0 interface initialized."
    );

});


// =========================================
// END OF J.A.R.V.I.S. 3.0 SCRIPT
// =========================================
