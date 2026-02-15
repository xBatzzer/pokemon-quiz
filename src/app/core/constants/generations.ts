export interface Generation {
  id: number;
  label: string;
  range: [number, number];
}

export const GENERATIONS: Generation[] = [
  { id: 1, label: 'Gen I (Kanto)', range: [1, 151] },
  { id: 2, label: 'Gen II (Johto)', range: [152, 251] },
  { id: 3, label: 'Gen III (Hoenn)', range: [252, 386] },
  { id: 4, label: 'Gen IV (Sinnoh)', range: [387, 493] },
  { id: 5, label: 'Gen V (Unova)', range: [494, 649] },
  { id: 6, label: 'Gen VI (Kalos)', range: [650, 721] },
  { id: 7, label: 'Gen VII (Alola)', range: [722, 809] },
  { id: 8, label: 'Gen VIII (Galar/Hisui)', range: [810, 905] },
  { id: 9, label: 'Gen IX (Paldea)', range: [906, 1025] }
];

export const ALL_GENERATION_IDS = GENERATIONS.map(g => g.id);
export const MAX_POKEMON_ID = GENERATIONS[GENERATIONS.length - 1].range[1];

export function getGeneration(pokemonId: number): number {
  for (const gen of GENERATIONS) {
    if (pokemonId >= gen.range[0] && pokemonId <= gen.range[1]) {
      return gen.id;
    }
  }

  return GENERATIONS[GENERATIONS.length - 1].id;
}

export function getGenerationLabel(genId: number): string {
  const romanNumerals = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  return romanNumerals[genId] ?? String(genId);
}
