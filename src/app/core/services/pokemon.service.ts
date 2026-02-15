import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, forkJoin } from 'rxjs';
import { Pokemon, PokeApiPokemon, PokeApiSpecies } from '../models/pokemon.model';
import { POKEMON_TYPES_ES, STAT_NAMES_ES } from '../constants/pokemon-types-es';

@Injectable({ providedIn: 'root' })
export class PokemonService {
  private http = inject(HttpClient);

  private _pokemonList = signal<Pokemon[]>([]);
  private _isLoading = signal(false);
  private _loadProgress = signal(0);
  private _isLoaded = signal(false);

  readonly pokemonList = this._pokemonList.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly loadProgress = this._loadProgress.asReadonly();
  readonly isLoaded = this._isLoaded.asReadonly();

  async loadAllPokemon(): Promise<void> {
    if (this._isLoaded() || this._isLoading()) return;

    this._isLoading.set(true);
    this._loadProgress.set(0);

    const BATCH_SIZE = 20;
    const allPokemon: Pokemon[] = [];

    try {
      for (let start = 1; start <= 649; start += BATCH_SIZE) {
        const end = Math.min(start + BATCH_SIZE - 1, 649);
        const ids = Array.from({ length: end - start + 1 }, (_, i) => start + i);

        const batch = await firstValueFrom(
          forkJoin(
            ids.map(id =>
              forkJoin({
                pokemon: this.http.get<PokeApiPokemon>(`https://pokeapi.co/api/v2/pokemon/${id}`),
                species: this.http.get<PokeApiSpecies>(`https://pokeapi.co/api/v2/pokemon-species/${id}`)
              })
            )
          )
        );

        for (const { pokemon, species } of batch) {
          allPokemon.push(this.transformPokemon(pokemon, species));
        }

        this._loadProgress.set(Math.round((allPokemon.length / 649) * 100));
      }

      this._pokemonList.set(allPokemon);
      this._isLoaded.set(true);
    } catch (error) {
      console.error('Error cargando datos de Pokemon:', error);
    } finally {
      this._isLoading.set(false);
    }
  }

  private transformPokemon(raw: PokeApiPokemon, species: PokeApiSpecies): Pokemon {
    const nameEs = species.names.find(n => n.language.name === 'es')?.name ?? raw.name;

    return {
      id: raw.id,
      name: raw.name,
      nameEs,
      types: raw.types.map(t => ({
        name: t.type.name,
        nameEs: POKEMON_TYPES_ES[t.type.name] ?? t.type.name
      })),
      stats: raw.stats.map(s => ({
        name: s.stat.name,
        nameEs: STAT_NAMES_ES[s.stat.name] ?? s.stat.name,
        baseStat: s.base_stat
      })),
      spriteUrl: raw.sprites.other['official-artwork'].front_default,
      spriteDefault: raw.sprites.front_default
    };
  }

  getRandomPokemon(count: number, exclude: number[] = []): Pokemon[] {
    const available = this._pokemonList().filter(p => !exclude.includes(p.id));
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  getPokemonById(id: number): Pokemon | undefined {
    return this._pokemonList().find(p => p.id === id);
  }

  getAllTypeNames(): string[] {
    const types = new Set<string>();
    this._pokemonList().forEach(p => p.types.forEach(t => types.add(t.nameEs)));
    return Array.from(types);
  }
}
