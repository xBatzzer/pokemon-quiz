import { Component, input, output } from '@angular/core';
import { Question } from '../../../../core/models/quiz.model';

@Component({
  selector: 'app-question-pokedex',
  template: `
    <div class="question-container">
      <h2 class="prompt">{{ question().prompt }}</h2>
      <div class="image-wrapper">
        <img [src]="question().imageUrl" class="pokemon-image" alt="Pokémon" />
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
  styleUrl: './question-pokedex.scss'
})
export class QuestionPokedex {
  question = input.required<Question>();
  revealed = input.required<boolean>();
  answerSelected = output<string>();

  selectedValue = '';

  selectAnswer(value: string): void {
    this.selectedValue = value;
    this.answerSelected.emit(value);
  }
}
