import { categories } from '../config/categories.js';
import { getSortOptions } from './sorting.js';

export const LIST_VIEW_STORAGE_KEY = 'listViewPreferences';

export const defaultListViewState = {
  search: '',
  filters: {},
  sortField: 'name',
  sortDirection: 'asc',
  showFavorites: false,
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeFilterState(state) {
  if (!isPlainObject(state)) return null;

  const result = {};
  for (const key of ['include', 'exclude']) {
    const values = state[key];
    if (values === undefined) {
      result[key] = [];
    } else if (Array.isArray(values)) {
      result[key] = values.filter((value) => typeof value === 'string');
    } else {
      return null;
    }
  }

  if (result.include.length === 0 && result.exclude.length === 0) return null;
  return result;
}

export function normalizeListViewState(value, category) {
  const result = { ...defaultListViewState };
  if (!isPlainObject(value)) return result;

  if (typeof value.search === 'string') result.search = value.search;
  if (typeof value.showFavorites === 'boolean') result.showFavorites = value.showFavorites;
  if (value.sortDirection === 'asc' || value.sortDirection === 'desc') {
    result.sortDirection = value.sortDirection;
  }

  const sortFields = getSortOptions(category).map((option) => option.field);
  if (sortFields.includes(value.sortField)) result.sortField = value.sortField;

  if (isPlainObject(value.filters)) {
    const filters = {};
    for (const [field, state] of Object.entries(value.filters)) {
      const normalized = normalizeFilterState(state);
      if (normalized) filters[field] = normalized;
    }
    result.filters = filters;
  }

  return result;
}

const readParamValues = (params, name) => {
  const values = params.getAll(name);
  if (values.length === 0) return null;
  return values.map((entry) => entry.trim()).filter(Boolean);
};

export function viewFromSearchParams(savedView, searchParams, category) {
  const result = normalizeListViewState(savedView, category);
  const params = searchParams instanceof URLSearchParams
    ? searchParams
    : new URLSearchParams(searchParams ?? '');

  if (params.has('search')) result.search = params.get('search') ?? '';

  if (params.has('sort')) {
    const sortField = params.get('sort');
    if (getSortOptions(category).some((option) => option.field === sortField)) {
      result.sortField = sortField;
    }
  }

  if (params.has('dir')) {
    const direction = params.get('dir');
    if (direction === 'asc' || direction === 'desc') result.sortDirection = direction;
  }

  if (params.has('favorites')) {
    const value = (params.get('favorites') ?? '').toLowerCase();
    result.showFavorites = value !== '0' && value !== 'false';
  }

  const filters = { ...result.filters };
  for (const field of categories[category]?.filters ?? []) {
    const includeValues = readParamValues(params, field);
    const excludeValues = readParamValues(params, `exclude_${field}`);
    if (includeValues === null && excludeValues === null) continue;

    const current = filters[field] ?? { include: [], exclude: [] };
    const next = {
      include: includeValues ?? current.include,
      exclude: excludeValues ?? current.exclude,
    };
    if (next.include.length === 0 && next.exclude.length === 0) delete filters[field];
    else filters[field] = next;
  }
  result.filters = filters;

  return result;
}

export function searchParamsFromView(view, category) {
  const normalized = normalizeListViewState(view, category);
  const params = new URLSearchParams();

  if (normalized.search) params.set('search', normalized.search);
  if (normalized.sortField !== defaultListViewState.sortField) {
    params.set('sort', normalized.sortField);
  }
  if (normalized.sortDirection !== defaultListViewState.sortDirection) {
    params.set('dir', normalized.sortDirection);
  }
  if (normalized.showFavorites) params.set('favorites', '1');

  for (const [field, state] of Object.entries(normalized.filters)) {
    for (const value of state.include) params.append(field, value);
    for (const value of state.exclude) params.append(`exclude_${field}`, value);
  }

  return params;
}

export function loadListViewPreferences(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== 'function') return {};

  let raw;
  try {
    raw = storage.getItem(LIST_VIEW_STORAGE_KEY);
  } catch {
    return {};
  }
  if (raw == null) return {};

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!isPlainObject(parsed)) return {};

  const preferences = {};
  for (const [category, value] of Object.entries(parsed)) {
    preferences[category] = normalizeListViewState(value, category);
  }
  return preferences;
}

export function saveListViewPreferences(preferences, storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    storage.setItem(LIST_VIEW_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Storage can be unavailable or full; the list still works in memory.
  }
}
