// Shared definitions for typical class and subclass features.
// Feature entries reference these with { ref: 'feature-id' } instead of
// repeating the same name and description at every level.
export const featureDictionary = {
  'ability-score-improvement': {
    name: 'Увеличение характеристик',
    description:
      'Вы получаете черту «Увеличение характеристик» или другую черту на ваш выбор, требованиям которой вы соответствуете.',
  },
  'subclass-feature': {
    name: 'Умение подкласса',
    description: 'Вы получаете умение выбранного подкласса.',
  },
};

export function resolveFeature(feature) {
  if (!feature || !feature.ref) return feature;
  const definition = featureDictionary[feature.ref];
  if (!definition) {
    console.warn(`[features] Unknown feature ref: ${feature.ref}`);
    return feature;
  }
  return {
    ...feature,
    name: feature.name || definition.name,
    description: feature.description || definition.description,
  };
}

export function resolveFeatures(features) {
  return Array.isArray(features) ? features.map(resolveFeature) : [];
}
