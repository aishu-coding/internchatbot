import json
import re
import math
from collections import Counter

# Load internship FAQs
with open("faqs.json", "r", encoding="utf-8") as file:
    faqs = json.load(file)


# Preprocess text
def preprocess(text):
    text = text.lower()
    words = re.findall(r'\b[a-z]+\b', text)
    return words


# Store FAQ questions
questions = [faq["question"] for faq in faqs]

processed_questions = [preprocess(q) for q in questions]


# Calculate TF-IDF vectors
def calculate_vectors(documents):
    total_documents = len(documents)
    word_counts = [Counter(doc) for doc in documents]

    all_words = set(word for doc in documents for word in doc)

    vectors = []

    for counts in word_counts:
        vector = {}

        for word in all_words:
            tf = counts[word] / max(sum(counts.values()), 1)
            df = sum(1 for doc in documents if word in doc)
            idf = math.log((total_documents + 1) / (df + 1)) + 1

            vector[word] = tf * idf

        vectors.append(vector)

    return vectors


question_vectors = calculate_vectors(processed_questions)


# Calculate cosine similarity
def cosine_similarity(v1, v2):
    dot_product = sum(v1[w] * v2.get(w, 0) for w in v1)

    magnitude1 = math.sqrt(sum(x * x for x in v1.values()))
    magnitude2 = math.sqrt(sum(x * x for x in v2.values()))

    if magnitude1 == 0 or magnitude2 == 0:
        return 0

    return dot_product / (magnitude1 * magnitude2)


# Generate chatbot response
def get_response(user_question):

    user_words = preprocess(user_question)

    user_vector = calculate_vectors(
        [user_words] + processed_questions
    )[0]

    scores = [
        cosine_similarity(user_vector, vector)
        for vector in question_vectors
    ]

    best_match = scores.index(max(scores))

    if scores[best_match] < 0.15:
        return "I'm sorry, I couldn't understand your question. Please try asking about internships, resumes, applications or interviews."

    return faqs[best_match]["answer"]