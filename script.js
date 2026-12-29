let faqs = [];

// Load FAQ knowledge base
fetch("faqs.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Could not load FAQs");
        }
        return response.json();
    })
    .then(data => {
        faqs = data;
        console.log("InternGuide FAQs loaded successfully!");
    })
    .catch(error => {
        console.error(error);
    });


// Preprocess text
function preprocess(text) {
    return text
        .toLowerCase()
        .match(/\b[a-z]+\b/g) || [];
}


// Calculate TF-IDF vectors
function calculateVectors(documents) {

    const totalDocuments = documents.length;

    const wordCounts = documents.map(doc => {
        const counts = {};

        doc.forEach(word => {
            counts[word] = (counts[word] || 0) + 1;
        });

        return counts;
    });

    const allWords = [...new Set(documents.flat())];

    const vectors = [];

    wordCounts.forEach(counts => {

        const vector = {};

        allWords.forEach(word => {

            const tf = (counts[word] || 0) /
                Math.max(Object.values(counts).reduce((a, b) => a + b, 0), 1);

            const df = documents.filter(doc =>
                doc.includes(word)
            ).length;

            const idf = Math.log(
                (totalDocuments + 1) / (df + 1)
            ) + 1;

            vector[word] = tf * idf;

        });

        vectors.push(vector);

    });

    return vectors;
}


// Calculate cosine similarity
function cosineSimilarity(v1, v2) {

    let dotProduct = 0;

    for (const word in v1) {
        dotProduct += v1[word] * (v2[word] || 0);
    }

    const magnitude1 = Math.sqrt(
        Object.values(v1).reduce((sum, value) => sum + value * value, 0)
    );

    const magnitude2 = Math.sqrt(
        Object.values(v2).reduce((sum, value) => sum + value * value, 0)
    );

    if (magnitude1 === 0 || magnitude2 === 0) {
        return 0;
    }

    return dotProduct / (magnitude1 * magnitude2);
}


// Generate chatbot response
function getResponse(userQuestion) {

    if (faqs.length === 0) {
        return "Please wait while InternGuide loads its knowledge base.";
    }

    const processedQuestions = faqs.map(faq =>
        preprocess(faq.question)
    );

    const userWords = preprocess(userQuestion);

    const allDocuments = [userWords, ...processedQuestions];

    const allVectors = calculateVectors(allDocuments);

    const userVector = allVectors[0];

    const questionVectors = allVectors.slice(1);

    const scores = questionVectors.map(vector =>
        cosineSimilarity(userVector, vector)
    );

    const bestMatch = scores.indexOf(Math.max(...scores));

    if (scores[bestMatch] < 0.15) {
        return "I'm sorry, I couldn't understand your question. Please try asking about internships, resumes, applications or interviews.";
    }

    return faqs[bestMatch].answer;
}


// Display messages
function addMessage(message, className) {

    const chatBox = document.getElementById("chat-box");

    const messageElement = document.createElement("div");

    messageElement.className = className;

    messageElement.textContent = message;

    chatBox.appendChild(messageElement);

    chatBox.scrollTop = chatBox.scrollHeight;
}


// Send message
function sendMessage() {

    const input = document.getElementById("user-input");

    const message = input.value.trim();

    if (message === "") return;

    addMessage(message, "user-message");

    input.value = "";

    const response = getResponse(message);

    addMessage(response, "bot-message");
}


// Send button
document.getElementById("send-button")
    .addEventListener("click", sendMessage);


// Enter key
document.getElementById("user-input")
    .addEventListener("keypress", function(event) {

        if (event.key === "Enter") {
            sendMessage();
        }

    });
    