import { Component, input } from '@angular/core';

@Component({
  selector: 'app-score-bar',
  template: `
    <div class="score-bar">
      <span class="question-count">Pregunta {{ currentQuestion() + 1 }} de {{ totalQuestions() }}</span>
      <div class="progress-track">
        <div class="progress-fill" [style.width.%]="((currentQuestion()) / totalQuestions()) * 100"></div>
      </div>
      <span class="score">Puntuación: {{ score() }}</span>
    </div>
  `,
  styles: [`
    .score-bar {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem 1.5rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      justify-content: center;
    }

    .question-count {
      font-weight: 600;
      color: var(--pk-blue);
      font-size: 0.95rem;
      white-space: nowrap;
    }

    .progress-track {
      flex: 1;
      min-width: 100px;
      height: 8px;
      background: var(--pk-gray);
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--pk-blue), var(--pk-blue-light));
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .score {
      font-weight: 700;
      color: var(--pk-red);
      font-size: 0.95rem;
      white-space: nowrap;
    }
  `]
})
export class ScoreBar {
  currentQuestion = input.required<number>();
  totalQuestions = input.required<number>();
  score = input.required<number>();
}
