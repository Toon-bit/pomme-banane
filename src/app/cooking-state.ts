import type { Recipe } from './content.model';

/** Recettes en cours, par slug : date de début et cases cochées. */
export type CookingState = Record<string, { started: number; checked: string[] }>;

/** Lit l'état enregistré ; ignore tout ce qui n'a pas le bon format. */
export function parseState(text: string | null): CookingState {
  try {
    const data: unknown = JSON.parse(text ?? '{}');
    const state: CookingState = {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) return state;
    for (const [slug, value] of Object.entries(data)) {
      const { started, checked } = (value ?? {}) as { started?: unknown; checked?: unknown };
      if (typeof started === 'number' && Array.isArray(checked)) {
        state[slug] = { started, checked: checked.filter((key) => typeof key === 'string') };
      }
    }
    return state;
  } catch {
    return {};
  }
}

/** Repère d'une case : « ingredient-0-2 » est le 3e ingrédient du 1er groupe. */
export function checkboxKey(list: 'ingredient' | 'step', group: number, item: number): string {
  return `${list}-${group}-${item}`;
}

/** Nombre d'étapes cochées sur le total. */
export function stepProgress(recipe: Recipe, checked: string[]): { done: number; total: number } {
  const total = recipe.steps.reduce((sum, group) => sum + group.items.length, 0);
  const done = checked.filter((key) => key.startsWith('step-')).length;
  return { done: Math.min(done, total), total };
}
