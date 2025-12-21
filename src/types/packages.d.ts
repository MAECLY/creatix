/**
 * Type declarations for packages without TypeScript support
 */

// LDA Topic Modeling
declare module 'lda' {
  interface LDATerm {
    term: string;
    probability: number;
  }

  type LDATopic = LDATerm[];

  function lda(
    documents: string[],
    numTopics: number,
    numTerms: number
  ): LDATopic[];

  export = lda;
}

// Text Readability
declare module 'text-readability' {
  interface Readability {
    fleschReadingEase(text: string): number;
    fleschKincaidGrade(text: string): number;
    smogIndex(text: string): number;
    colemanLiauIndex(text: string): number;
    automatedReadabilityIndex(text: string): number;
    daleChallReadabilityScore(text: string): number;
    difficultWords(text: string): number;
    linsearWriteFormula(text: string): number;
    gunningFog(text: string): number;
    textStandard(text: string, floatOutput?: boolean): string | number;
    syllableCount(text: string, lang?: string): number;
    lexiconCount(text: string, removePunctuation?: boolean): number;
    sentenceCount(text: string): number;
    charCount(text: string, ignoreSpaces?: boolean): number;
    letterCount(text: string, ignoreSpaces?: boolean): number;
    polysyllabCount(text: string): number;
    monosyllabCount(text: string): number;
  }

  const readability: Readability;
  export default readability;
}
