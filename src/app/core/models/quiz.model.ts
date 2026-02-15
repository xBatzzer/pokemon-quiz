export enum QuestionType {
  SILHOUETTE = 'silhouette',
  TYPE_GUESS = 'type_guess',
  STAT_COMPARE = 'stat_compare',
  POKEDEX_NUMBER = 'pokedex_number',
  GENERATION = 'generation',
  WHO_HAS_TYPE = 'who_has_type'
}

export interface QuestionOption {
  value: string;
  label: string;
}

export interface Question {
  type: QuestionType;
  prompt: string;
  options: QuestionOption[];
  correctAnswer: string;
  pokemonInvolved: number[];
  imageUrl?: string;
  extraData?: Record<string, any>;
}

export interface QuizState {
  questions: Question[];
  currentIndex: number;
  score: number;
  totalQuestions: number;
  answers: QuizAnswer[];
  isComplete: boolean;
}

export interface QuizAnswer {
  question: Question;
  selectedAnswer: string;
  isCorrect: boolean;
}

export interface QuizConfig {
  totalQuestions: number;
  questionTypes: QuestionType[];
  generations: number[];
}
