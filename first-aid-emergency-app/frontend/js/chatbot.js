async function sendMessage() {
    const input = document.getElementById("user-input");
    const message = input.value.trim();
    if (!message) return;

    const chatBox = document.getElementById("chat-box");

    // User message
    chatBox.innerHTML += `<div class="message user"><b>You:</b> ${message}</div>`;
    input.value = "";

    // Send to backend
    const response = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
    });

    const data = await response.json();

    // Bot message
    chatBox.innerHTML += `<div class="message bot"><b>Bot:</b><pre>${data.reply}</pre></div>`;
    chatBox.scrollTop = chatBox.scrollHeight;
}
function startVoice() {
    if (!('webkitSpeechRecognition' in window)) {
        alert("Voice recognition not supported in this browser");
        return;
    }

    const recognition = new webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();

    recognition.onresult = function(event) {
        document.getElementById("user-input").value =
            event.results[0][0].transcript;
        sendMessage();
    };
}
