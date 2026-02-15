import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GENERATIONS } from '../../core/constants/generations';
import { QuestionType, QuizConfig } from '../../core/models/quiz.model';
import { PokemonService } from '../../core/services/pokemon.service';
import { QuizService } from '../../core/services/quiz.service';
import { PokeballSpinner } from '../../shared/components/pokeball-spinner/pokeball-spinner';

@Component({
  selector: 'app-home',
  imports: [PokeballSpinner],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  protected readonly pokemonService = inject(PokemonService);
  private readonly quizService = inject(QuizService);
  private readonly router = inject(Router);

  protected readonly questionCounts = [10, 15, 20];
  protected readonly selectedCount = signal(10);

  protected readonly questionTypeOptions = [
    { value: QuestionType.SILHOUETTE, label: 'Quien es ese Pokemon?', checked: true },
    { value: QuestionType.TYPE_GUESS, label: 'De que tipo es?', checked: true },
    { value: QuestionType.STAT_COMPARE, label: 'Cual tiene mas...?', checked: true },
    { value: QuestionType.POKEDEX_NUMBER, label: 'Numero de Pokedex', checked: true },
    { value: QuestionType.GENERATION, label: 'A que generacion pertenece?', checked: true },
    { value: QuestionType.WHO_HAS_TYPE, label: 'Quien tiene este tipo?', checked: true }
  ];

  protected readonly selectedTypes = signal<QuestionType[]>([
    QuestionType.SILHOUETTE,
    QuestionType.TYPE_GUESS,
    QuestionType.STAT_COMPARE,
    QuestionType.POKEDEX_NUMBER,
    QuestionType.GENERATION,
    QuestionType.WHO_HAS_TYPE
  ]);

  protected readonly generationOptions = GENERATIONS;
  protected readonly selectedGenerations = signal<number[]>(this.generationOptions.map(g => g.id));

  async loadData(): Promise<void> {
    await this.pokemonService.loadAllPokemon();
  }

  toggleType(type: QuestionType): void {
    const current = this.selectedTypes();
    if (current.includes(type)) {
      if (current.length > 1) {
        this.selectedTypes.set(current.filter(t => t !== type));
      }
      return;
    }

    this.selectedTypes.set([...current, type]);
  }

  isTypeSelected(type: QuestionType): boolean {
    return this.selectedTypes().includes(type);
  }

  toggleGeneration(genId: number): void {
    const current = this.selectedGenerations();
    if (current.includes(genId)) {
      if (current.length > 1) {
        this.selectedGenerations.set(current.filter(g => g !== genId));
      }
      return;
    }

    this.selectedGenerations.set([...current, genId].sort((a, b) => a - b));
  }

  isGenerationSelected(genId: number): boolean {
    return this.selectedGenerations().includes(genId);
  }

  startQuiz(): void {
    const config: QuizConfig = {
      totalQuestions: this.selectedCount(),
      questionTypes: this.selectedTypes(),
      generations: this.selectedGenerations()
    };

    this.quizService.startQuiz(config);
    this.router.navigate(['/quiz']);
  }
}
