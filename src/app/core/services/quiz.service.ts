import { Injectable, inject, signal, computed } from '@angular/core';
import { PokemonService } from './pokemon.service';
import { Question, QuestionOption, QuestionType, QuizAnswer, QuizConfig, QuizState } from '../models/quiz.model';
import { Pokemon } from '../models/pokemon.model';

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

    for (let i = 0; i < config.totalQuestions; i++) {
      const type = types[i % types.length];
      let question: Question | null = null;

      switch (type) {
        case QuestionType.SILHOUETTE:
          question = this.generateSilhouetteQuestion();
          break;
        case QuestionType.TYPE_GUESS:
          question = this.generateTypeQuestion();
          break;
        case QuestionType.STAT_COMPARE:
          question = this.generateStatCompareQuestion();
          break;
        case QuestionType.POKEDEX_NUMBER:
          question = this.generatePokedexQuestion();
          break;
      }

      if (question) questions.push(question);
    }

    return this.shuffleArray(questions);
  }

  private generateSilhouetteQuestion(): Question {
    const pokemon = this.pokemonService.getRandomPokemon(4);
    const correct = pokemon[0];

    const options: QuestionOption[] = this.shuffleArray(
      pokemon.map(p => ({ value: p.nameEs, label: p.nameEs }))
    );

    return {
      type: QuestionType.SILHOUETTE,
      prompt: '¿Quién es ese Pokémon?',
      options,
      correctAnswer: correct.nameEs,
      pokemonInvolved: [correct.id],
      imageUrl: correct.spriteUrl
    };
  }

  private generateTypeQuestion(): Question {
    const [pokemon] = this.pokemonService.getRandomPokemon(1);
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
      prompt: `¿De qué tipo es ${pokemon.nameEs}?`,
      options,
      correctAnswer: correctType,
      pokemonInvolved: [pokemon.id],
      imageUrl: pokemon.spriteUrl
    };
  }

  private generateStatCompareQuestion(): Question {
    const statNames = ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'];
    const statKey = statNames[Math.floor(Math.random() * statNames.length)];

    let pokemon: Pokemon[];
    let p1Stat: number;
    let p2Stat: number;

    do {
      pokemon = this.pokemonService.getRandomPokemon(2);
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
      prompt: `¿Cuál tiene más ${statNameEs}?`,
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

  private generatePokedexQuestion(): Question {
    const [pokemon] = this.pokemonService.getRandomPokemon(1);
    const correctId = pokemon.id;

    const distractors = new Set<number>();
    while (distractors.size < 3) {
      const offset = Math.floor(Math.random() * 30) - 15;
      let distractor = correctId + offset;
      if (distractor < 1) distractor = Math.floor(Math.random() * 649) + 1;
      if (distractor > 649) distractor = Math.floor(Math.random() * 649) + 1;
      if (distractor !== correctId) distractors.add(distractor);
    }

    const options: QuestionOption[] = this.shuffleArray([
      { value: String(correctId), label: `#${correctId}` },
      ...Array.from(distractors).map(d => ({ value: String(d), label: `#${d}` }))
    ]);

    return {
      type: QuestionType.POKEDEX_NUMBER,
      prompt: `¿A qué número de Pokédex corresponde ${pokemon.nameEs}?`,
      options,
      correctAnswer: String(correctId),
      pokemonInvolved: [pokemon.id],
      imageUrl: pokemon.spriteUrl
    };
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
