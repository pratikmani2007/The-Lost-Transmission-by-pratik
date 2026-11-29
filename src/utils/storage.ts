import type {Language} from '../types';

const KEYS = {
  language: 'tlt_language_v1',
  fragments: 'tlt_fragments_v1',
  bestScore: 'tlt_runner_best_v1',
} as const;

export function loadSavedLanguage(): Language {
  try {
    const raw = window.localStorage.getItem(KEYS.language);
    if (raw === 'en' || raw === 'hi' || raw === 'or') {
      return raw;
    }
  } catch {
    // Storage may be unavailable in restricted contexts
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(KEYS.language, lang);
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function loadCollectedFragments(): string[] {
  try {
    const raw = window.localStorage.getItem(KEYS.fragments);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    // Ignore corrupted storage
  }
  return [];
}

export function saveCollectedFragments(ids: string[]): void {
  try {
    window.localStorage.setItem(KEYS.fragments, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadBestScore(): number {
  try {
    const raw = window.localStorage.getItem(KEYS.bestScore);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(KEYS.bestScore, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore storage errors
  }
}
