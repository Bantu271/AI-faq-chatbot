"""
Chatbot Matching Engine (using Scikit-Learn TF-IDF and Cosine Similarity)
"""

import os
import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from preprocess import preprocess_text

class ChatbotEngine:
    def __init__(self, faq_path="faq.json"):
        self.faq_path = faq_path
        self.faqs = []
        self.vectorizer = TfidfVectorizer(tokenizer=preprocess_text, token_pattern=None)
        self.tfidf_matrix = None
        self.load_dataset()

    def load_dataset(self):
        """Loads FAQ questions and answers from JSON and trains the vectorizer."""
        # Look for faq.json in common paths
        paths_to_try = [
            self.faq_path,
            os.path.join(os.path.dirname(__file__), "faq.json"),
            os.path.join(os.path.dirname(__file__), "../faq.json")
        ]
        
        data = None
        for path in paths_to_try:
            if os.path.exists(path):
                with open(path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    break
        
        if data is None:
            raise FileNotFoundError(f"Could not find FAQ dataset file at any of the paths: {paths_to_try}")

        self.faqs = data
        questions = [item["question"] for item in self.faqs]
        
        # Fit and transform the FAQ questions into TF-IDF vectors
        self.tfidf_matrix = self.vectorizer.fit_transform(questions)

    def predict(self, query):
        """
        Processes a user query and returns the matching FAQ with highest cosine similarity.
        Returns fallback answer if similarity is below 0.40.
        """
        if not query.strip():
            return {
                "category": "General",
                "question": "",
                "answer": "Please ask a question!",
                "similarity": 0.0
            }

        # Vectorize user query using the pre-fitted vectorizer
        query_vector = self.vectorizer.transform([query])
        
        # Calculate cosine similarity with all FAQ vectors
        similarities = cosine_similarity(query_vector, self.tfidf_matrix).flatten()
        
        # Find index of the highest similarity score
        best_match_idx = np.argmax(similarities)
        highest_score = float(similarities[best_match_idx])
        
        # Threshold Check
        if highest_score < 0.40:
            return {
                "category": "Unmatched",
                "question": query,
                "answer": "Sorry, I couldn't find an appropriate answer. Please ask another question.",
                "similarity": highest_score
            }

        matched_faq = self.faqs[best_match_idx]
        return {
            "category": matched_faq.get("category", "General"),
            "question": matched_faq["question"],
            "answer": matched_faq["answer"],
            "similarity": highest_score
        }

if __name__ == "__main__":
    # Quick test of the chatbot engine
    bot = ChatbotEngine()
    test_query = "What is artificial intelligence?"
    result = bot.predict(test_query)
    print(f"Query: {test_query}")
    print(f"Matched Q: {result['question']}")
    print(f"Similarity Score: {result['similarity']:.4f}")
    print(f"Answer: {result['answer']}")
