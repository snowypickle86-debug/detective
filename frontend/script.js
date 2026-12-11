
document.addEventListener("DOMContentLoaded", () => {
    console.log("J.A.R.V.I.S. 3.0 interface loaded successfully.");

    const clock = document.getElementById("clock");
    const date = document.getElementById("date");

    function updateClock() {
        const now = new Date();

        if (clock) {
            clock.textContent = now.toLocaleTimeString();
        }

        if (date) {
            date.textContent = now.toDateString().toUpperCase();
        }
    }

    updateClock();
    setInterval(updateClock, 1000);

    const chat = document.getElementById("chat");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("command");

    if (form && chat && input) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const message = input.value.trim();
            if (!message) return;

            const userMessage = document.createElement("div");
            userMessage.className = "chat-message";
            userMessage.textContent = "YOU: " + message;
            chat.appendChild(userMessage);

            const reply = document.createElement("div");
            reply.className = "chat-message jarvis-message";
            reply.textContent =
                "J.A.R.V.I.S.: Interface operational. AI backend connection is pending.";

            chat.appendChild(reply);

            input.value = "";
            chat.scrollTop = chat.scrollHeight;
        });
    }
});
