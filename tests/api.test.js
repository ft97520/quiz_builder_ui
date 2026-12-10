import { describe, expect, it, vi } from 'vitest';
import {
  checkHealth,
  createQuiz,
  DEFAULT_SERVER_URL,
  getQuiz,
  getSavedServerUrl,
  listQuizzes,
  normalizeBaseUrl,
  saveServerUrl,
  submitQuiz,
} from '../src/api.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };
}

describe('Server URL storage and normalization', () => {
  it('returns default URL when storage is empty', () => {
    const storage = createMemoryStorage();
    expect(getSavedServerUrl(storage)).toBe(DEFAULT_SERVER_URL);
  });

  it('normalizes trailing slashes and persists URL in localStorage', () => {
    const storage = createMemoryStorage();
    const saved = saveServerUrl('http://localhost:8000///', storage);
    expect(saved).toBe('http://localhost:8000');
    expect(getSavedServerUrl(storage)).toBe('http://localhost:8000');
  });

  it('normalizes empty input to default URL', () => {
    expect(normalizeBaseUrl('   ')).toBe(DEFAULT_SERVER_URL);
  });
});

describe('Quiz API client', () => {
  it('checks health endpoint', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });

    const res = await checkHealth('http://localhost:8000', mockFetch);
    expect(res).toEqual({ status: 'ok' });
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8000/health',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('lists quizzes, creates quiz, gets quiz and submits answers', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 1, title: 'Demo Quiz' }],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 2, title: 'New Quiz' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 2,
          title: 'New Quiz',
          questions: [{ text: '2+2?', options: ['3', '4'], correct_index: 1 }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ score: 1, total: 1 }),
      });

    const quizzes = await listQuizzes('http://localhost:8000/', mockFetch);
    expect(quizzes).toHaveLength(1);

    const created = await createQuiz('http://localhost:8000', { title: 'New Quiz', questions: [] }, mockFetch);
    expect(created.id).toBe(2);

    const quiz = await getQuiz('http://localhost:8000', 2, mockFetch);
    expect(quiz.title).toBe('New Quiz');

    const result = await submitQuiz('http://localhost:8000', 2, [1], mockFetch);
    expect(result).toEqual({ score: 1, total: 1 });
  });

  it('throws error on non-OK HTTP response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      text: async () => 'Not Found',
    });

    await expect(getQuiz('http://localhost:8000', 999, mockFetch)).rejects.toThrow('HTTP 404');
  });
});