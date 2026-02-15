import { Component, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';

@Component({
  selector: 'app-results',
  templateUrl: './results.html',
  styleUrl: './results.scss'
})
export class Results {
  private readonly quizService = inject(QuizService);
  private readonly router = inject(Router);

  protected readonly state = this.quizService.quizState;

  protected readonly percentage = computed(() => {
    const s = this.state();
    if (!s || s.totalQuestions === 0) return 0;
    return Math.round((s.score / s.totalQuestions) * 100);
  });

  protected readonly rating = computed(() => {
    const pct = this.percentage();
    if (pct >= 90) return { title: '¡Maestro Pokémon!', emoji: '🏆' };
    if (pct >= 70) return { title: '¡Entrenador Experto!', emoji: '⭐' };
    if (pct >= 50) return { title: '¡Buen intento!', emoji: '👍' };
    return { title: '¡Sigue entrenando!', emoji: '💪' };
  });

  playAgain(): void {
    this.quizService.resetQuiz();
    this.router.navigate(['/']);
  }
}
