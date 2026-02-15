import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PokemonService } from '../../core/services/pokemon.service';
import { QuizService } from '../../core/services/quiz.service';
import { QuestionType, QuizConfig } from '../../core/models/quiz.model';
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
    { value: QuestionType.SILHOUETTE, label: '¿Quién es ese Pokémon?', checked: true },
    { value: QuestionType.TYPE_GUESS, label: '¿De qué tipo es?', checked: true },
    { value: QuestionType.STAT_COMPARE, label: '¿Cuál tiene más...?', checked: true },
    { value: QuestionType.POKEDEX_NUMBER, label: 'Número de Pokédex', checked: true }
  ];

  protected readonly selectedTypes = signal<QuestionType[]>([
    QuestionType.SILHOUETTE,
    QuestionType.TYPE_GUESS,
    QuestionType.STAT_COMPARE,
    QuestionType.POKEDEX_NUMBER
  ]);

  async loadData(): Promise<void> {
    await this.pokemonService.loadAllPokemon();
  }

  toggleType(type: QuestionType): void {
    const current = this.selectedTypes();
    if (current.includes(type)) {
      if (current.length > 1) {
        this.selectedTypes.set(current.filter(t => t !== type));
      }
    } else {
      this.selectedTypes.set([...current, type]);
    }
  }

  isTypeSelected(type: QuestionType): boolean {
    return this.selectedTypes().includes(type);
  }

  startQuiz(): void {
    const config: QuizConfig = {
      totalQuestions: this.selectedCount(),
      questionTypes: this.selectedTypes()
    };
    this.quizService.startQuiz(config);
    this.router.navigate(['/quiz']);
  }
}
