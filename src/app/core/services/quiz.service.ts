import { Injectable, computed, inject, signal } from '@angular/core';
import { ALL_GENERATION_IDS, getGenerationLabel } from '../constants/generations';
import { Pokemon } from '../models/pokemon.model';
import {
  Question,
  QuestionOption,
  QuestionType,
  QuizAnswer,
  QuizConfig,
  QuizState
} from '../models/quiz.model';
import { PokemonService } from './pokemon.service';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private pokemonService = inject(PokemonService);

  private _quizState = signal<QuizState | null>(null);
  readonly quizState = this._quizState.asReadonly();

  readonly currentQuestion = computed(() => {
    const state = this._quizState();
    if (!state || state.isComplete) return null;
    return state.questions[state.currentIndex];
  });

  readonly progress = computed(() => {
    const state = this._quizState();
    if (!state) return 0;
    return Math.round((state.currentIndex / state.totalQuestions) * 100);
  });

  startQuiz(config: QuizConfig): void {
    const questions = this.generateQuestions(config);
    this._quizState.set({
      questions,
      currentIndex: 0,
      score: 0,
      totalQuestions: questions.length,
      answers: [],
      isComplete: false
    });
  }

  submitAnswer(answer: string): boolean {
    const state = this._quizState();
    if (!state || state.isComplete) return false;

    const question = state.questions[state.currentIndex];
    const isCorrect = answer === question.correctAnswer;

    const quizAnswer: QuizAnswer = {
      question,
      selectedAnswer: answer,
      isCorrect
    };

    this._quizState.set({
      ...state,
      score: isCorrect ? state.score + 1 : state.score,
      answers: [...state.answers, quizAnswer]
    });

    return isCorrect;
  }

  nextQuestion(): void {
    const state = this._quizState();
    if (!state) return;

    const nextIndex = state.currentIndex + 1;
    if (nextIndex >= state.totalQuestions) {
      this._quizState.set({ ...state, isComplete: true });
    } else {
      this._quizState.set({ ...state, currentIndex: nextIndex });
    }
  }

  resetQuiz(): void {
    this._quizState.set(null);
  }

  private generateQuestions(config: QuizConfig): Question[] {
    const questions: Question[] = [];
    const types = config.questionTypes;
    const generations = config.generations.length ? config.generations : ALL_GENERATION_IDS;

    for (let i = 0; i < config.totalQuestions; i++) {
      const type = types[i % types.length];
      let question: Question | null = null;

      switch (type) {
        case QuestionType.SILHOUETTE:
          question = this.generateSilhouetteQuestion(generations);
          break;
        case QuestionType.TYPE_GUESS:
          question = this.generateTypeQuestion(generations);
          break;
        case QuestionType.STAT_COMPARE:
          question = this.generateStatCompareQuestion(generations);
          break;
        case QuestionType.POKEDEX_NUMBER:
          question = this.generatePokedexQuestion(generations);
          break;
        case QuestionType.GENERATION:
          question = this.generateGenerationQuestion(generations);
          break;
        case QuestionType.WHO_HAS_TYPE:
          question = this.generateWhoHasTypeQuestion(generations);
          break;
      }

      if (question) questions.push(question);
    }

    return this.shuffleArray(questions);
  }

  private generateSilhouetteQuestion(generations: number[]): Question {
    const pokemon = this.pokemonService.getRandomPokemon(4, [], generations);
    const correct = pokemon[0];

    const options: QuestionOption[] = this.shuffleArray(
      pokemon.map(p => ({ value: p.nameEs, label: p.nameEs }))
    );

    return {
      type: QuestionType.SILHOUETTE,
      prompt: 'Quien es ese Pokemon?',
      options,
      correctAnswer: correct.nameEs,
      pokemonInvolved: [correct.id],
      imageUrl: correct.spriteUrl
    };
  }

  private generateTypeQuestion(generations: number[]): Question {
    const [pokemon] = this.pokemonService.getRandomPokemon(1, [], generations);
    const correctType = pokemon.types[0].nameEs;

    const allTypes = this.pokemonService.getAllTypeNames();
    const distractors = allTypes
      .filter(t => !pokemon.types.some(pt => pt.nameEs === t))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options: QuestionOption[] = this.shuffleArray([
      { value: correctType, label: correctType },
      ...distractors.map(t => ({ value: t, label: t }))
    ]);

    return {
      type: QuestionType.TYPE_GUESS,
      prompt: `De que tipo es ${pokemon.nameEs}?`,
      options,
      correctAnswer: correctType,
      pokemonInvolved: [pokemon.id],
      imageUrl: pokemon.spriteUrl
    };
  }

  private generateStatCompareQuestion(generations: number[]): Question {
    const statNames = ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'];
    const statKey = statNames[Math.floor(Math.random() * statNames.length)];

    let pokemon: Pokemon[];
    let p1Stat: number;
    let p2Stat: number;

    do {
      pokemon = this.pokemonService.getRandomPokemon(2, [], generations);
      p1Stat = pokemon[0].stats.find(s => s.name === statKey)!.baseStat;
      p2Stat = pokemon[1].stats.find(s => s.name === statKey)!.baseStat;
    } while (p1Stat === p2Stat);

    const statNameEs = pokemon[0].stats.find(s => s.name === statKey)!.nameEs;
    const winner = p1Stat > p2Stat ? pokemon[0] : pokemon[1];

    const options: QuestionOption[] = this.shuffleArray([
      { value: pokemon[0].nameEs, label: pokemon[0].nameEs },
      { value: pokemon[1].nameEs, label: pokemon[1].nameEs }
    ]);

    return {
      type: QuestionType.STAT_COMPARE,
      prompt: `Cual tiene mas ${statNameEs}?`,
      options,
      correctAnswer: winner.nameEs,
      pokemonInvolved: [pokemon[0].id, pokemon[1].id],
      extraData: {
        statName: statNameEs,
        pokemon1: { name: pokemon[0].nameEs, sprite: pokemon[0].spriteUrl, value: p1Stat },
        pokemon2: { name: pokemon[1].nameEs, sprite: pokemon[1].spriteUrl, value: p2Stat }
      }
    };
  }

  private generatePokedexQuestion(generations: number[]): Question {
    const [pokemon] = this.pokemonService.getRandomPokemon(1, [], generations);
    const correctId = pokemon.id;

    const poolIds = this.getPokemonPool(generations)
      .map(p => p.id)
      .filter(id => id !== correctId);
    const distractors = this.shuffleArray(poolIds).slice(0, 3);

    const options: QuestionOption[] = this.shuffleArray([
      { value: String(correctId), label: `#${correctId}` },
      ...distractors.map(d => ({ value: String(d), label: `#${d}` }))
    ]);

    return {
      type: QuestionType.POKEDEX_NUMBER,
      prompt: `A que numero de Pokedex corresponde ${pokemon.nameEs}?`,
      options,
      correctAnswer: String(correctId),
      pokemonInvolved: [pokemon.id],
      imageUrl: pokemon.spriteUrl
    };
  }

  private generateGenerationQuestion(generations: number[]): Question {
    const [pokemon] = this.pokemonService.getRandomPokemon(1, [], generations);
    const correct = pokemon.generation;

    const distractors = this.shuffleArray(ALL_GENERATION_IDS.filter(g => g !== correct)).slice(0, 3);
    const options: QuestionOption[] = this.shuffleArray([
      { value: String(correct), label: `Gen ${getGenerationLabel(correct)}` },
      ...distractors.map(g => ({ value: String(g), label: `Gen ${getGenerationLabel(g)}` }))
    ]);

    return {
      type: QuestionType.GENERATION,
      prompt: `A que generacion pertenece ${pokemon.nameEs}?`,
      options,
      correctAnswer: String(correct),
      pokemonInvolved: [pokemon.id],
      imageUrl: pokemon.spriteUrl
    };
  }

  private generateWhoHasTypeQuestion(generations: number[]): Question {
    const pool = this.getPokemonPool(generations);
    const correct = pool[Math.floor(Math.random() * pool.length)];
    const selectedType = correct.types[Math.floor(Math.random() * correct.types.length)].nameEs;

    const distractors = this.shuffleArray(
      pool.filter(p => p.id !== correct.id && !p.types.some(t => t.nameEs === selectedType))
    ).slice(0, 3);

    const choices = this.shuffleArray([correct, ...distractors]);
    const options: QuestionOption[] = choices.map(p => ({ value: p.nameEs, label: p.nameEs }));

    return {
      type: QuestionType.WHO_HAS_TYPE,
      prompt: `Cual de estos Pokemon es tipo ${selectedType}?`,
      options,
      correctAnswer: correct.nameEs,
      pokemonInvolved: choices.map(p => p.id)
    };
  }

  private getPokemonPool(generations: number[]): Pokemon[] {
    const generationSet = new Set(generations);
    return this.pokemonService.pokemonList().filter(p => generationSet.has(p.generation));
  }

  private shuffleArray<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}
