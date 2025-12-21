/**
 * Topic Modeling Utility
 *
 * Uses LDA (Latent Dirichlet Allocation) to discover topics in comments.
 */

import lda from 'lda';

export interface TopicResult {
  id: number;
  name: string;
  keywords: { term: string; probability: number }[];
  percentage: number;
}

/**
 * Clean and prepare text for topic modeling
 */
function preprocessText(text: string): string {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, '') // Remove URLs
    .replace(/[^\w\s]/g, ' ')       // Remove punctuation
    .replace(/\d+/g, '')            // Remove numbers
    .replace(/\s+/g, ' ')           // Normalize whitespace
    .trim();
}

/**
 * Extract topics from comments using LDA
 */
export function detectTopics(
  texts: string[],
  options: {
    numTopics?: number;
    numTerms?: number;
  } = {}
): TopicResult[] {
  const { numTopics = 5, numTerms = 6 } = options;

  if (texts.length < 5) {
    return [];
  }

  // Prepare documents - each sentence becomes a document
  const documents: string[] = [];

  texts.forEach(text => {
    // Split into sentences
    const sentences = text
      .split(/[.!?]+/)
      .map(s => preprocessText(s))
      .filter(s => s.length > 10); // Skip very short sentences

    documents.push(...sentences);
  });

  if (documents.length < numTopics) {
    return [];
  }

  try {
    // Run LDA
    const result = lda(documents, numTopics, numTerms);

    // Process results
    const topics: TopicResult[] = result.map((topic, index) => {
      // Generate a name from top 2 terms
      const topTerms = topic.slice(0, 2).map(t => t.term);
      const name = topTerms.join(' & ');

      return {
        id: index + 1,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        keywords: topic.map(t => ({
          term: t.term,
          probability: Math.round(t.probability * 100) / 100,
        })),
        percentage: Math.round((1 / numTopics) * 100), // Equal distribution initially
      };
    });

    return topics;
  } catch (error) {
    console.error('Topic modeling error:', error);
    return [];
  }
}

/**
 * Get questions/common queries from comments
 */
export function extractCommonQuestions(texts: string[]): string[] {
  const questionPatterns = [
    /\b(how\s+(?:do|can|to)\s+\w+[^.!?]*\?)/gi,
    /\b(what\s+(?:is|are|was|were)\s+[^.!?]*\?)/gi,
    /\b(why\s+(?:is|are|do|does|did)\s+[^.!?]*\?)/gi,
    /\b(when\s+(?:is|are|will|did)\s+[^.!?]*\?)/gi,
    /\b(can\s+(?:you|i|we|someone)\s+[^.!?]*\?)/gi,
  ];

  const questions: string[] = [];

  texts.forEach(text => {
    questionPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        questions.push(...matches.map(q => q.trim()));
      }
    });
  });

  // Deduplicate and return top questions
  const uniqueQuestions = [...new Set(questions)];
  return uniqueQuestions.slice(0, 10);
}
