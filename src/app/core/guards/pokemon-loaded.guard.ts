import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PokemonService } from '../services/pokemon.service';

export const pokemonLoadedGuard: CanActivateFn = () => {
  const pokemonService = inject(PokemonService);
  const router = inject(Router);

  if (pokemonService.isLoaded()) {
    return true;
  }
  return router.createUrlTree(['/']);
};
