// Shared definitions for typical class and subclass features.
// Feature entries reference these with { ref: 'feature-id' } instead of
// repeating the same name and description at every level.
export const featureDictionary = {
  'ability-score-improvement': {
    name: 'Ability Score Improvement',
    description:
      'You gain the Ability Score Improvement feat or another feat of your choice for which you qualify.',
  },
  'subclass-feature': {
    name: 'Subclass feature',
    description: 'You gain a feature from your chosen subclass.',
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
