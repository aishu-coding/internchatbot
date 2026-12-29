function sendMessage() {
    const input = document.getElementById("user-input");
    const message = input.value.trim();

    if (message === "") return;

    const chatBox = document.getElementById("chat-box");

    // Display user's message
    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;
    chatBox.appendChild(userMessage);

    input.value = "";

    // Get chatbot response from Flask
    fetch("/get?msg=" + encodeURIComponent(message))
        .then(response => response.json())
        .then(data => {
            const botMessage = document.createElement("div");
            botMessage.className = "bot-message";
            botMessage.textContent = data.response;

            chatBox.appendChild(botMessage);
            chatBox.scrollTop = chatBox.scrollHeight;
        })
        .catch(() => {
            const errorMessage = document.createElement("div");
            errorMessage.className = "bot-message";
            errorMessage.textContent =
                "Sorry, something went wrong. Please try again.";

            chatBox.appendChild(errorMessage);
        });

    chatBox.scrollTop = chatBox.scrollHeight;
}

// Send message when Enter is pressed
document.getElementById("user-input").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});