
/* =====================================
   JARVIS SETTINGS ENGINE
===================================== */

const defaults = {
    voiceEnabled: true,
    speechSpeed: 1,
    speechPitch: 0.9,
    voiceLanguage: "en-IN",
    advancedAI: true,
    detailedResponses: false,
    conversationMemory: false,
    interfaceTheme: "cyan",
    animations: true,
    confirmActions: true
};

function getSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("jarvisSettings")
        );

        return { ...defaults, ...(saved || {}) };
    } catch {
        return { ...defaults };
    }
}

function applySettings(settings) {
    Object.keys(defaults).forEach(key => {
        const element = document.getElementById(key);

        if (!element) return;

        if (element.type === "checkbox") {
            element.checked = settings[key];
        } else {
            element.value = settings[key];
        }
    });

    document.getElementById("speedValue").textContent =
        Number(settings.speechSpeed).toFixed(1);

    document.getElementById("pitchValue").textContent =
        Number(settings.speechPitch).toFixed(1);

    applyTheme(settings.interfaceTheme);
    applyAnimations(settings.animations);
}

function collectSettings() {
    const settings = {};

    Object.keys(defaults).forEach(key => {
        const element = document.getElementById(key);

        if (!element) return;

        settings[key] =
            element.type === "checkbox"
                ? element.checked
                : element.type === "range"
                    ? Number(element.value)
                    : element.value;
    });

    return settings;
}

function saveSettings() {
    const settings = collectSettings();

    localStorage.setItem(
        "jarvisSettings",
        JSON.stringify(settings)
    );

    showMessage("Settings saved successfully!");
}

function applyTheme(theme) {
    const themes = {
        cyan: "#00eaff",
        blue: "#008cff",
        green: "#00ff9d",
        red: "#ff4560"
    };

    document.documentElement.style.setProperty(
        "--cyan",
        themes[theme] || themes.cyan
    );
}

function applyAnimations(enabled) {
    document.body.classList.toggle(
        "animations-disabled",
        !enabled
    );
}

function showMessage(message) {
    const element =
        document.getElementById("settingsMessage");

    element.textContent = message;

    setTimeout(() => {
        element.textContent = "";
    }, 3000);
}

// LOAD SAVED SETTINGS

applySettings(getSettings());

// SAVE BUTTON

document.getElementById("saveSettings")
    .addEventListener("click", saveSettings);

// RESET BUTTON

document.getElementById("resetSettings")
    .addEventListener("click", () => {
        localStorage.removeItem("jarvisSettings");
        applySettings(defaults);
        showMessage("Settings reset to defaults.");
    });

// LIVE THEME PREVIEW

document.getElementById("interfaceTheme")
    .addEventListener("change", event => {
        applyTheme(event.target.value);
    });

// LIVE ANIMATION PREVIEW

document.getElementById("animations")
    .addEventListener("change", event => {
        applyAnimations(event.target.checked);
    });

// SPEECH SPEED

document.getElementById("speechSpeed")
    .addEventListener("input", event => {
        document.getElementById("speedValue")
            .textContent = Number(event.target.value).toFixed(1);
    });

// SPEECH PITCH

document.getElementById("speechPitch")
    .addEventListener("input", event => {
        document.getElementById("pitchValue")
            .textContent = Number(event.target.value).toFixed(1);
    });

// VOICE TEST

document.getElementById("testVoice")
    .addEventListener("click", () => {
        const settings = collectSettings();

        if (!settings.voiceEnabled) {
            showMessage("Enable Voice Assistant first.");
            return;
        }

        const speech =
            new SpeechSynthesisUtterance(
                "Hello Sir. JARVIS voice system is operational."
            );

        speech.rate = settings.speechSpeed;
        speech.pitch = settings.speechPitch;
        speech.lang = settings.voiceLanguage;

        speechSynthesis.cancel();
        speechSynthesis.speak(speech);
    });

// MICROPHONE TEST

document.getElementById("testMicrophone")
    .addEventListener("click", async () => {
        try {
            const stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: true
                });

            stream.getTracks().forEach(track => track.stop());

            showMessage("Microphone permission granted.");
        } catch (error) {
            showMessage("Microphone permission unavailable.");
        }
    });
