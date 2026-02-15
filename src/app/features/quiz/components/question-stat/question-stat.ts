import { Component, input, output } from '@angular/core';
import { Question } from '../../../../core/models/quiz.model';

@Component({
  selector: 'app-question-stat',
  template: `
    <div class="question-container">
      <h2 class="prompt">{{ question().prompt }}</h2>
      <div class="pokemon-comparison">
        <div class="pokemon-card">
          <img [src]="question().extraData?.['pokemon1']?.sprite" alt="Pokémon 1" class="pokemon-image" />
          <span class="pokemon-name">{{ question().extraData?.['pokemon1']?.name }}</span>
          @if (revealed()) {
            <span class="stat-value">{{ question().extraData?.['pokemon1']?.value }}</span>
          }
        </div>
        <span class="vs">VS</span>
        <div class="pokemon-card">
          <img [src]="question().extraData?.['pokemon2']?.sprite" alt="Pokémon 2" class="pokemon-image" />
          <span class="pokemon-name">{{ question().extraData?.['pokemon2']?.name }}</span>
          @if (revealed()) {
            <span class="stat-value">{{ question().extraData?.['pokemon2']?.value }}</span>
          }
        </div>
      </div>
      <div class="options">
        @for (option of question().options; track option.value) {
          <button class="option-btn"
                  [class.correct]="revealed() && option.value === question().correctAnswer"
                  [class.incorrect]="revealed() && selectedValue === option.value && option.value !== question().correctAnswer"
                  [disabled]="revealed()"
                  (click)="selectAnswer(option.value)">
            {{ option.label }}
          </button>
        }
      </div>
    </div>
  `,
  styleUrl: './question-stat.scss'
})
export class QuestionStat {
  question = input.required<Question>();
  revealed = input.required<boolean>();
  answerSelected = output<string>();

  selectedValue = '';

  selectAnswer(value: string): void {
    this.selectedValue = value;
    this.answerSelected.emit(value);
  }
}
