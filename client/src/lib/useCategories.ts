import { useCallback, useEffect, useState } from "react";
import { api, apiError } from "./api";
import type { Category } from "./types";

const CACHE_KEY = "chilldrop:categories:v1";
const CACHE_MAX_AGE_MS = 5 * 60 * 1000;

interface CategoryCache {
  categories: Category[];
  cachedAt: number;
}

interface CategoryState {
  categories: Category[] | null;
  cachedAt: number;
  error: string | null;
}

let memoryCache: CategoryCache | null = null;
let request: Promise<CategoryCache> | null = null;
const listeners = new Set<(cache: CategoryCache) => void>();

function isCategory(value: unknown): value is Category {
  if (!value || typeof value !== "object") return false;
  const category = value as Partial<Category>;
  return typeof category.id === "string"
    && typeof category.slug === "string"
    && typeof category.name === "string"
    && typeof category.productCount === "number";
}

function readCache(): CategoryCache | null {
  if (memoryCache) return memoryCache;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    if (
      stored
      && typeof stored === "object"
      && Array.isArray((stored as CategoryCache).categories)
      && (stored as CategoryCache).categories.every(isCategory)
      && Number.isFinite((stored as CategoryCache).cachedAt)
    ) {
      memoryCache = stored as CategoryCache;
      return memoryCache;
    }
  } catch {
    // The network request remains the source of truth when browser storage is unavailable or malformed.
  }
  return null;
}

function writeCache(cache: CategoryCache) {
  memoryCache = cache;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Keep the in-memory cache even if persistent browser storage is unavailable.
  }
  for (const listener of listeners) listener(cache);
}

function loadCategories(): Promise<CategoryCache> {
  if (!request) {
    request = api.get<{ categories: Category[] }>("/categories")
      .then(({ data }) => {
        const cache = { categories: data.categories, cachedAt: Date.now() };
        writeCache(cache);
        return cache;
      })
      .finally(() => { request = null; });
  }
  return request;
}

export function useCategories() {
  const [state, setState] = useState<CategoryState | null>(() => {
    const cache = readCache();
    return cache ? { ...cache, error: null } : null;
  });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const cached = readCache();
    const onCache = (cache: CategoryCache) => {
      if (active) setState({ ...cache, error: null });
    };
    listeners.add(onCache);

    if (cached && retry === 0 && Date.now() - cached.cachedAt < CACHE_MAX_AGE_MS) {
      setState({ ...cached, error: null });
      return () => {
        active = false;
        listeners.delete(onCache);
      };
    }

    loadCategories().catch((error: unknown) => {
      if (!active) return;
      const current = readCache();
      setState(current
        ? { ...current, error: apiError(error).message }
        : { categories: null, cachedAt: 0, error: apiError(error).message });
    });

    return () => {
      active = false;
      listeners.delete(onCache);
    };
  }, [retry]);

  const reload = useCallback(() => setRetry((value) => value + 1), []);
  const data = state ? state.categories : null;
  const error = state?.error ?? null;
  return { data, loading: data === null && error === null, error, reload };
}
