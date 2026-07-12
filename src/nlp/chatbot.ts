/**
 * AI FAQ Chatbot Core Engine
 * Implements TF-IDF Vectorization and Cosine Similarity matching
 */

import { preprocessText } from "./preprocess.js";
import faqsData from "../../faq.json" with { type: "json" };

export interface FAQItem {
  category: string;
  question: string;
  answer: string;
}

export interface MatchResult {
  category: string;
  question: string;
  answer: string;
  similarity: number;
}

export class ChatbotEngine {
  private faqs: FAQItem[] = faqsData;
  private vocabulary: string[] = [];
  private vocabIndexMap: Map<string, number> = new Map();
  private idf: number[] = [];
  private faqVectors: number[][] = []; // Precomputed L2-normalized TF-IDF vectors for all FAQs

  constructor() {
    this.initialize();
  }

  /**
   * Initializes the TF-IDF vectorizer by preprocessing FAQs and calculating IDF values.
   */
  private initialize() {
    const N = this.faqs.length;
    const preprocessedFaqs: string[][] = [];
    const dfMap: Map<string, number> = new Map();

    // 1. Preprocess each FAQ question and count document frequency
    for (const faq of this.faqs) {
      const terms = preprocessText(faq.question);
      preprocessedFaqs.push(terms);

      // Count unique terms per question for DF calculation
      const uniqueTerms = new Set(terms);
      for (const term of uniqueTerms) {
        dfMap.set(term, (dfMap.get(term) || 0) + 1);
      }
    }

    // 2. Build vocabulary
    this.vocabulary = Array.from(dfMap.keys());
    this.vocabulary.forEach((term, index) => {
      this.vocabIndexMap.set(term, index);
    });

    // 3. Calculate IDF using Scikit-Learn standard smooth formula:
    // idf(t) = ln((1 + N) / (1 + df(t))) + 1
    const vocabSize = this.vocabulary.length;
    this.idf = new Array(vocabSize).fill(0);
    for (let i = 0; i < vocabSize; i++) {
      const term = this.vocabulary[i];
      const df = dfMap.get(term) || 0;
      this.idf[i] = Math.log((1 + N) / (1 + df)) + 1;
    }

    // 4. Build L2-normalized TF-IDF vectors for each FAQ question
    for (let docIdx = 0; docIdx < N; docIdx++) {
      const terms = preprocessedFaqs[docIdx];
      const vector = this.createTfidfVector(terms);
      this.faqVectors.push(this.l2Normalize(vector));
    }
  }

  /**
   * Creates a raw TF-IDF vector from a list of preprocessed terms.
   */
  private createTfidfVector(terms: string[]): number[] {
    const vector = new Array(this.vocabulary.length).fill(0);

    // Compute Term Frequency (TF): occurrences of each term in this text
    const tfMap: Map<string, number> = new Map();
    for (const term of terms) {
      tfMap.set(term, (tfMap.get(term) || 0) + 1);
    }

    // Compute TF-IDF: TF * IDF
    tfMap.forEach((count, term) => {
      const vocabIdx = this.vocabIndexMap.get(term);
      if (vocabIdx !== undefined) {
        // Scikit-learn standard TF-IDF uses raw term count as TF, or log TF
        // Here we use raw count to match simple TF-IDF
        vector[vocabIdx] = count * this.idf[vocabIdx];
      }
    });

    return vector;
  }

  /**
   * Normalizes a vector to unit length (L2 Normalization).
   */
  private l2Normalize(vector: number[]): number[] {
    let sumSq = 0;
    for (const val of vector) {
      sumSq += val * val;
    }
    const norm = Math.sqrt(sumSq);

    if (norm === 0) return vector;

    return vector.map(val => val / norm);
  }

  /**
   * Calculates the dot product of two vectors (which is Cosine Similarity if both are L2 normalized).
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
    }
    return dotProduct;
  }

  /**
   * Predicts the most similar FAQ for a given user query.
   * Returns the best match and similarity score.
   */
  public predict(query: string): MatchResult {
    // 1. Preprocess query
    const queryTerms = preprocessText(query);

    // If query is empty after preprocessing
    if (queryTerms.length === 0) {
      return {
        category: "General",
        question: "",
        answer: "Sorry, I couldn't understand your question. Could you try rephrasing it or typing more clearly?",
        similarity: 0.0
      };
    }

    // 2. Vectorize and L2-normalize query
    const rawQueryVector = this.createTfidfVector(queryTerms);
    const queryVector = this.l2Normalize(rawQueryVector);

    // 3. Compute similarity with all precomputed FAQ vectors
    let bestIndex = -1;
    let highestSimilarity = -1;

    for (let docIdx = 0; docIdx < this.faqs.length; docIdx++) {
      const sim = this.cosineSimilarity(queryVector, this.faqVectors[docIdx]);
      if (sim > highestSimilarity) {
        highestSimilarity = sim;
        bestIndex = docIdx;
      }
    }

    // 4. Return results
    if (bestIndex === -1 || highestSimilarity < 0.40) {
      return {
        category: "Unmatched",
        question: query,
        answer: "Sorry, I couldn't find an appropriate answer. Please ask another question.",
        similarity: highestSimilarity >= 0 ? highestSimilarity : 0.0
      };
    }

    const matchedFaq = this.faqs[bestIndex];
    return {
      category: matchedFaq.category,
      question: matchedFaq.question,
      answer: matchedFaq.answer,
      similarity: highestSimilarity
    };
  }

  /**
   * Returns all available FAQs.
   */
  public getAllFaqs(): FAQItem[] {
    return this.faqs;
  }
}

// Export a single singleton instance of the engine
export const chatbotEngine = new ChatbotEngine();
