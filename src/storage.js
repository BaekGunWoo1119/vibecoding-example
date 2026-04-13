import { DEFAULT_SETTINGS, STORAGE_KEYS } from './config.js';

export function loadNickname() {
  return localStorage.getItem(STORAGE_KEYS.nickname) || 'Guest';
}

export function saveNickname(name) {
  localStorage.setItem(STORAGE_KEYS.nickname, name || 'Guest');
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function getLocalRanking() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ranking);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScoreToLocalRanking(entry) {
  const ranking = getLocalRanking();
  ranking.push({ ...entry, createdAt: Date.now() });
  ranking.sort((a, b) => b.score - a.score || a.createdAt - b.createdAt);
  const trimmed = ranking.slice(0, 20);
  localStorage.setItem(STORAGE_KEYS.ranking, JSON.stringify(trimmed));
  return trimmed;
}
