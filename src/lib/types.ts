export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ExampleSentence {
    de: string;
    en: string;
}

export interface Word {
    id: string;
    word: string;
    article?: string;
    partOfSpeech: string;
    definition: string;
    exampleSentence?: ExampleSentence;
    difficulty: Difficulty;
    context?: string;
}
