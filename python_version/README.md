# AI FAQ Chatbot using NLP & Cosine Similarity

This is a professional, complete Natural Language Processing (NLP) mini-project showcasing an AI-powered FAQ Chatbot. The chatbot matches user questions to a pre-defined dataset of Frequently Asked Questions (FAQs) using **TF-IDF Vectorization** and **Cosine Similarity**. 

The app includes an advanced preprocessing pipeline to understand user intent even when questions are phrased differently.

---

## 🚀 Features

* **Advanced Text Preprocessing**: Utilizes NLTK for lowercase conversion, punctuation removal, stopword removal, tokenization, and WordNet lemmatization.
* **TF-IDF Vector Space Model**: Converts documents (FAQs) and user queries into high-dimensional numerical vectors.
* **Cosine Similarity Matcher**: Evaluates the semantic similarity between the query vector and the dataset matrix to retrieve the highest-scoring question.
* **Smart Threshold Filtering**: Filters out poor matches (similarity score < 0.40) to maintain quality and return an elegant fallback.
* **Modern Flask Web Service**: Serves the matching engine via lightweight and modular REST APIs (`GET /` and `POST /chat`).
* **Interactive Frontend (React/JS integration)**: Displays typing animations, local chat history, text-to-speech, speech-to-text, dark mode, and an FAQ lookup search engine.

---

## 🛠️ Technology Stack

* **Language**: Python 3.8+
* **Framework**: Flask (Python)
* **NLP Libraries**: NLTK (Natural Language Toolkit)
* **Machine Learning**: Scikit-Learn
* **Mathematics & Matrices**: NumPy, Pandas

---

## 📂 Project Structure

```text
FAQ_Chatbot/
│
├── app.py              # Flask server routes and entry point
├── chatbot.py          # TF-IDF fitting, Cosine Similarity matching engine
├── preprocess.py       # NLTK preprocessing pipeline (tokenization, stemming)
├── requirements.txt    # Python library dependencies list
├── faq.json            # Dataset containing 60+ FAQs across 6 categories
└── README.md           # Documentation guide
```

---

## 📐 Algorithmic Details

### 1. Preprocessing Pipeline (`preprocess.py`)
1. **Lowercase Conversion**: Standardizes casing so terms like "AI" and "ai" map to the same token.
2. **Punctuation Stripping**: Strips special symbols to avoid matching noise.
3. **Tokenization**: Splits continuous sentences into individual words.
4. **Stopword Filtering**: Removes frequent English function words (e.g., "is", "the", "at", "which") that do not carry semantic content.
5. **Lemmatization**: Reduces words to their base morphological dictionary forms (e.g., "simulating", "simulates" $\rightarrow$ "simulate").

### 2. TF-IDF & Cosine Similarity Matrix (`chatbot.py`)
* **Term Frequency (TF)**: Frequency of term $t$ in document $d$.
* **Inverse Document Frequency (IDF)**: Measures how informative a term is across the corpus:
  $$IDF(t) = \ln\left(\frac{1 + N}{1 + DF(t)}\right) + 1$$
* **Cosine Similarity**: Measures the cosine of the angle between query vector $\vec{Q}$ and FAQ vector $\vec{D}$:
  $$\text{CosineSimilarity}(\vec{Q}, \vec{D}) = \frac{\vec{Q} \cdot \vec{D}}{\|\vec{Q}\|_2 \|\vec{D}\|_2}$$

---

## 🏁 Installation & Run Guide

### 1. Clone or Extract
Ensure all python files (`app.py`, `chatbot.py`, `preprocess.py`, `faq.json`) are in the same directory.

### 2. Create a Virtual Environment (Optional but recommended)
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the Flask Server
```bash
python app.py
```
By default, the server runs on `http://127.0.0.1:5000/`. You can send POST requests to `http://127.0.0.1:5000/chat` with JSON body:
```json
{
  "message": "What is machine learning?"
}
```

---

## 👨‍💻 Author
Created as an NLP showcase project.
Licensed under the Apache-2.0 License.
