"""
Preprocessing Module for FAQ Chatbot (using NLTK)
"""

import string
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Download required NLTK resources
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet')

# Initialize lemmatizer and stop words set
lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))

def clean_text(text):
    """
    Converts text to lowercase and removes punctuation.
    """
    if not text:
        return ""
    # Lowercase conversion
    text = text.lower()
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    return text.strip()

def tokenize(text):
    """
    Splits text into individual words using NLTK's word_tokenize.
    """
    cleaned = clean_text(text)
    if not cleaned:
        return []
    return word_tokenize(cleaned)

def remove_stopwords(tokens):
    """
    Filters out English stopwords from a list of tokens.
    """
    return [token for token in tokens if token not in stop_words]

def lemmatize(tokens):
    """
    Performs lemmatization on a list of tokens.
    """
    return [lemmatizer.lemmatize(token) for token in tokens]

def preprocess_text(text):
    """
    Executes the full pipeline: clean -> tokenize -> remove stopwords -> lemmatize
    """
    tokens = tokenize(text)
    filtered = remove_stopwords(tokens)
    return lemmatize(filtered)
