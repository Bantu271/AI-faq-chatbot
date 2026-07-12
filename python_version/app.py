"""
Flask Backend Application for NLP FAQ Chatbot
"""

import os
from flask import Flask, request, jsonify, render_template
from chatbot import ChatbotEngine

app = Flask(__name__)

# Initialize Chatbot Engine
# It will load the dataset and fit the TF-IDF Vectorizer on startup
try:
    chatbot = ChatbotEngine()
except Exception as e:
    print(f"Error initializing chatbot engine: {e}")
    chatbot = None

@app.route("/", methods=["GET"])
def index():
    """Serves the main Chatbot interface."""
    # Since we have static templates, we try to render index.html
    try:
        return render_template("index.html")
    except Exception:
        return jsonify({
            "status": "online",
            "message": "AI FAQ Chatbot API is running successfully. Please POST to /chat."
        })

@app.route("/chat", methods=["POST"])
def chat():
    """
    Handles user queries.
    Accepts JSON body: { "message": "your question" }
    Returns JSON response with matched answer and confidence metrics.
    """
    if chatbot is None:
        return jsonify({
            "error": "Chatbot engine failed to initialize. Please check server logs."
        }), 500

    data = request.get_json() or {}
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({
            "error": "No message provided."
        }), 400

    try:
        # Predict matching FAQ using preprocessor + TF-IDF + Cosine Similarity
        result = chatbot.predict(user_message)
        
        # Return exact scikit-learn match response
        return jsonify({
            "answer": result["answer"],
            "category": result["category"],
            "matched_question": result["question"],
            "similarity_score": result["similarity"]
        })
    except Exception as e:
        return jsonify({
            "error": f"An error occurred while processing your request: {str(e)}"
        }), 500

if __name__ == "__main__":
    # Run the Flask app on Port 5000 (default for local Python testing)
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
