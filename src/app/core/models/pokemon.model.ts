export interface Pokemon {
  id: number;
  name: string;
  nameEs: string;
  generation: number;
  types: PokemonType[];
  stats: PokemonStat[];
  spriteUrl: string;
  spriteDefault: string;
}

export interface PokemonType {
  name: string;
  nameEs: string;
}

export interface PokemonStat {
  name: string;
  nameEs: string;
  baseStat: number;
}

export interface PokeApiPokemon {
  id: number;
  name: string;
  types: { slot: number; type: { name: string; url: string } }[];
  stats: { base_stat: number; stat: { name: string; url: string } }[];
  sprites: {
    front_default: string;
    other: {
      'official-artwork': { front_default: string };
    };
  };
}

export interface PokeApiSpecies {
  id: number;
  name: string;
  names: { language: { name: string }; name: string }[];
}
