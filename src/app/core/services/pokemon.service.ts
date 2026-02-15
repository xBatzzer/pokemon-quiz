import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, forkJoin } from 'rxjs';
import { Pokemon, PokeApiPokemon, PokeApiSpecies } from '../models/pokemon.model';
import { POKEMON_TYPES_ES, STAT_NAMES_ES } from '../constants/pokemon-types-es';
import { getGeneration, MAX_POKEMON_ID } from '../constants/generations';

interface PokemonCachePayload {
  version: number;
  maxPokemonId: number;
  savedAt: number;
  pokemon: Pokemon[];
}

@Injectable({ providedIn: 'root' })
export class PokemonService {
  private static readonly CACHE_KEY = 'pokemon-quiz:pokemon-cache';
  private static readonly CACHE_VERSION = 1;
  private static readonly CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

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

    const cached = this.readCache();
    if (cached) {
      this._pokemonList.set(cached);
      this._isLoaded.set(true);
      this._loadProgress.set(100);
      return;
    }

    this._isLoading.set(true);
    this._loadProgress.set(0);

    const BATCH_SIZE = 20;
    const allPokemon: Pokemon[] = [];

    try {
      for (let start = 1; start <= MAX_POKEMON_ID; start += BATCH_SIZE) {
        const end = Math.min(start + BATCH_SIZE - 1, MAX_POKEMON_ID);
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

        this._loadProgress.set(Math.round((allPokemon.length / MAX_POKEMON_ID) * 100));
      }

      this._pokemonList.set(allPokemon);
      this._isLoaded.set(true);
      this.writeCache(allPokemon);
    } catch (error) {
      console.error('Error cargando datos de Pokemon:', error);

      const staleCache = this.readCache(true);
      if (staleCache) {
        this._pokemonList.set(staleCache);
        this._isLoaded.set(true);
        this._loadProgress.set(100);
      }
    } finally {
      this._isLoading.set(false);
    }
  }

  private readCache(allowStale = false): Pokemon[] | null {
    if (!this.hasLocalStorage()) return null;

    try {
      const raw = localStorage.getItem(PokemonService.CACHE_KEY);
      if (!raw) return null;

      const payload = JSON.parse(raw) as PokemonCachePayload;
      if (!this.isValidCachePayload(payload, allowStale)) return null;

      return payload.pokemon;
    } catch {
      return null;
    }
  }

  private writeCache(pokemon: Pokemon[]): void {
    if (!this.hasLocalStorage()) return;

    try {
      const payload: PokemonCachePayload = {
        version: PokemonService.CACHE_VERSION,
        maxPokemonId: MAX_POKEMON_ID,
        savedAt: Date.now(),
        pokemon
      };
      localStorage.setItem(PokemonService.CACHE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore cache write errors (quota/private mode)
    }
  }

  private isValidCachePayload(payload: PokemonCachePayload, allowStale: boolean): boolean {
    if (!payload || !Array.isArray(payload.pokemon)) return false;
    if (payload.version !== PokemonService.CACHE_VERSION) return false;
    if (payload.maxPokemonId !== MAX_POKEMON_ID) return false;
    if (payload.pokemon.length < MAX_POKEMON_ID) return false;
    if (allowStale) return true;

    const age = Date.now() - payload.savedAt;
    return age <= PokemonService.CACHE_TTL_MS;
  }

  private hasLocalStorage(): boolean {
    return typeof localStorage !== 'undefined';
  }

  private transformPokemon(raw: PokeApiPokemon, species: PokeApiSpecies): Pokemon {
    const nameEs = species.names.find(n => n.language.name === 'es')?.name ?? raw.name;

    return {
      id: raw.id,
      name: raw.name,
      nameEs,
      generation: getGeneration(raw.id),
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

  getRandomPokemon(count: number, exclude: number[] = [], generations?: number[]): Pokemon[] {
    let available = this._pokemonList().filter(p => !exclude.includes(p.id));
    if (generations?.length) {
      available = available.filter(p => generations.includes(p.generation));
    }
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
