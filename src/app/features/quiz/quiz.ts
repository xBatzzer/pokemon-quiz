import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';
import { QuestionType } from '../../core/models/quiz.model';
import { ScoreBar } from './components/score-bar/score-bar';
import { QuestionSilhouette } from './components/question-silhouette/question-silhouette';
import { QuestionType as QuestionTypeComponent } from './components/question-type/question-type';
import { QuestionStat } from './components/question-stat/question-stat';
import { QuestionPokedex } from './components/question-pokedex/question-pokedex';

@Component({
  selector: 'app-quiz',
  imports: [ScoreBar, QuestionSilhouette, QuestionTypeComponent, QuestionStat, QuestionPokedex],
  templateUrl: './quiz.html',
  styleUrl: './quiz.scss'
})
export class Quiz {
  protected readonly quizService = inject(QuizService);
  private readonly router = inject(Router);

  protected readonly QuestionType = QuestionType;
  protected readonly answerRevealed = signal(false);
  protected readonly feedbackCorrect = signal<boolean | null>(null);
  protected readonly feedbackAnswer = signal('');

  onAnswer(answer: string): void {
    if (this.answerRevealed()) return;

    const isCorrect = this.quizService.submitAnswer(answer);
    this.answerRevealed.set(true);
    this.feedbackCorrect.set(isCorrect);

    const state = this.quizService.quizState();
    if (!isCorrect && state) {
      const question = state.questions[state.currentIndex];
      this.feedbackAnswer.set(question.correctAnswer);
    }

    setTimeout(() => {
      this.quizService.nextQuestion();
      this.answerRevealed.set(false);
      this.feedbackCorrect.set(null);
      this.feedbackAnswer.set('');

      const updatedState = this.quizService.quizState();
      if (updatedState?.isComplete) {
        this.router.navigate(['/results']);
      }
    }, 1800);
  }
}
