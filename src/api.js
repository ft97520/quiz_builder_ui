const STORAGE_KEY = 'quiz_builder_server_url';
export const DEFAULT_SERVER_URL = 'http://localhost:8000';

export function normalizeBaseUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return DEFAULT_SERVER_URL;
  return trimmed.replace(/\/+$/, '');
}

export function normalizeUrl(url) {
  return normalizeBaseUrl(url);
}

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof localStorage !== 'undefined') return localStorage;
  return null;
}

export function getSavedServerUrl(storage) {
  const targetStorage = resolveStorage(storage);
  try {
    const raw = targetStorage ? targetStorage.getItem(STORAGE_KEY) : '';
    return normalizeBaseUrl(raw || DEFAULT_SERVER_URL);
  } catch {
    return DEFAULT_SERVER_URL;
  }
}

export function saveServerUrl(url, storage) {
  const normalized = normalizeBaseUrl(url);
  const targetStorage = resolveStorage(storage);
  try {
    if (targetStorage) {
      targetStorage.setItem(STORAGE_KEY, normalized);
    }
  } catch {
    // ignore storage errors
  }
  return normalized;
}

async function request(baseUrl, path, options = {}, fetchImpl = fetch) {
  const url = `${normalizeBaseUrl(baseUrl)}${path}`;
  const response = await fetchImpl(url, {
    method: 'GET',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text || response.statusText}`);
  }

  return response.json();
}

export function checkHealth(baseUrl, fetchImpl = fetch) {
  return request(baseUrl, '/health', { method: 'GET' }, fetchImpl);
}

export function listQuizzes(baseUrl, fetchImpl = fetch) {
  return request(baseUrl, '/quizzes', { method: 'GET' }, fetchImpl);
}

export function createQuiz(baseUrl, payload, fetchImpl = fetch) {
  return request(
    baseUrl,
    '/quizzes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    fetchImpl,
  );
}

export function getQuiz(baseUrl, quizId, fetchImpl = fetch) {
  return request(baseUrl, `/quizzes/${quizId}`, { method: 'GET' }, fetchImpl);
}

export function submitQuiz(baseUrl, quizId, answers, fetchImpl = fetch) {
  return request(
    baseUrl,
    `/quizzes/${quizId}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ answers }),
    },
    fetchImpl,
  );
}