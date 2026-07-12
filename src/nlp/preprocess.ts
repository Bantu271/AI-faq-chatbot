/**
 * Text Preprocessing Module for FAQ Chatbot (TypeScript equivalent of NLTK preprocessor)
 */

// A list of standard English stopwords
export const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "arent",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "cant",
  "cannot", "could", "couldnt", "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", "during",
  "each", "few", "for", "from", "further", "had", "hadnt", "has", "hasnt", "have", "havent", "having",
  "he", "hed", "hell", "hes", "her", "here", "heres", "hers", "herself", "him", "himself", "his", "how",
  "hows", "i", "id", "ill", "im", "ive", "if", "in", "into", "is", "isnt", "it", "its", "itself", "lets",
  "me", "more", "most", "mustnt", "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only",
  "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same", "shant", "she", "shed",
  "shell", "shes", "should", "shouldnt", "so", "some", "such", "than", "that", "thats", "the", "their",
  "theirs", "them", "themselves", "then", "there", "theres", "these", "they", "theyd", "theyll", "theyre",
  "theyve", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "wasnt",
  "we", "wed", "well", "were", "weve", "werent", "what", "whats", "when", "whens", "where", "wheres",
  "which", "while", "who", "whos", "whom", "why", "whys", "with", "wont", "would", "wouldnt", "you",
  "youd", "youll", "youre", "youve", "your", "yours", "yourself", "yourselves"
]);

/**
 * Removes punctuation and converts text to lowercase.
 */
export function cleanText(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^\w\s\-\']/g, "") // Remove punctuation except hyphens and single quotes
    .replace(/\s+/g, " ")       // Normalize spaces
    .trim();
}

/**
 * Splits text into individual words (tokens).
 */
export function tokenize(text: string): string[] {
  const cleaned = cleanText(text);
  if (!cleaned) return [];
  return cleaned.split(" ");
}

/**
 * Filters out stop words from a list of tokens.
 */
export function removeStopwords(tokens: string[]): string[] {
  return tokens.filter(token => !STOPWORDS.has(token));
}

/**
 * Simple Rule-Based Lemmatizer / Stemmer to normalize words in TypeScript.
 * It handles plural forms, standard suffixes (-ing, -ed, -es, -s, -ly, -tion, -ment, -al, -ness).
 */
export function lemmatizeWord(word: string): string {
  if (word.length <= 2) return word;

  let stem = word;

  // Handle common suffixes step-by-step
  if (stem.endsWith("sses")) {
    stem = stem.slice(0, -2); // caresses -> caress
  } else if (stem.endsWith("ies")) {
    stem = stem.slice(0, -3) + "i"; // families -> famili
  } else if (stem.endsWith("ss")) {
    // Keep ss (caress)
  } else if (stem.endsWith("s") && !stem.endsWith("us") && !stem.endsWith("is") && !stem.endsWith("as")) {
    stem = stem.slice(0, -1); // machines -> machine, networks -> network
  }

  // Handle -ed, -ing, -ly
  if (stem.endsWith("eed")) {
    if (stem.length > 4) stem = stem.slice(0, -1); // agreed -> agree
  } else if (stem.endsWith("ing")) {
    stem = stem.slice(0, -3);
    if (stem.endsWith("at") || stem.endsWith("bl") || stem.endsWith("iz")) {
      stem += "e"; // simulating -> simulate
    }
  } else if (stem.endsWith("ed")) {
    stem = stem.slice(0, -2);
    if (stem.endsWith("at") || stem.endsWith("bl") || stem.endsWith("iz")) {
      stem += "e"; // created -> create
    }
  } else if (stem.endsWith("ly")) {
    stem = stem.slice(0, -2); // deeply -> deep
  }

  // Common nominal/adjectival derivations
  if (stem.endsWith("ational")) {
    stem = stem.slice(0, -7) + "ate"; // relational -> relate
  } else if (stem.endsWith("tional")) {
    stem = stem.slice(0, -6) + "tion"; // conditional -> condition
  } else if (stem.endsWith("izer")) {
    stem = stem.slice(0, -1); // optimizer -> optimize
  } else if (stem.endsWith("alli") || stem.endsWith("al")) {
    stem = stem.replace(/(alli|al)$/, ""); // basically -> basic, optimal -> optim
  } else if (stem.endsWith("iveness")) {
    stem = stem.slice(0, -5); // effectiveness -> effective
  } else if (stem.endsWith("ment")) {
    stem = stem.slice(0, -4); // environment -> environ
  }

  return stem;
}

/**
 * Performs complete text preprocessing: clean, tokenize, remove stopwords, and lemmatize.
 */
export function preprocessText(text: string): string[] {
  const tokens = tokenize(text);
  const filtered = removeStopwords(tokens);
  return filtered.map(lemmatizeWord);
}
