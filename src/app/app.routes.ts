import { Routes } from '@angular/router';
import { pokemonLoadedGuard } from './core/guards/pokemon-loaded.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then(m => m.Home),
    title: 'Pokémon Quiz - Inicio'
  },
  {
    path: 'quiz',
    loadComponent: () => import('./features/quiz/quiz').then(m => m.Quiz),
    canActivate: [pokemonLoadedGuard],
    title: 'Pokémon Quiz - Jugar'
  },
  {
    path: 'results',
    loadComponent: () => import('./features/results/results').then(m => m.Results),
    title: 'Pokémon Quiz - Resultados'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
