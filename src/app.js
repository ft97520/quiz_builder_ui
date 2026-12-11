import './style.css';
import {
  checkHealth,
  createQuiz,
  getQuiz,
  getSavedServerUrl,
  listQuizzes,
  saveServerUrl,
  submitQuiz,
} from './api.js';

const root = document.querySelector('#app');

let currentServerUrl = getSavedServerUrl();
let activeQuiz = null;

function renderShell() {
  root.innerHTML = `
    <main class="container">
      <section class="card">
        <h1>Quiz Builder UI</h1>
        <p class="muted">Клиентский интерфейс для работы с Quiz Builder API</p>
        <form id="server-form" class="row">
          <label for="server-url-input">Адрес сервера:</label>
          <input
            id="server-url-input"
            type="text"
            value="${escapeHtml(currentServerUrl)}"
            placeholder="http://localhost:8000"
          />
          <button type="submit">Сохранить</button>
          <button type="button" id="check-health-btn" class="secondary">Проверить /health</button>
          <button type="button" id="refresh-quizzes-btn" class="secondary">Обновить список</button>
        </form>
        <div id="server-status" class="status muted">Текущий адрес: ${escapeHtml(currentServerUrl)}</div>
      </section>

      <div class="grid-2">
        <section class="card">
          <h2>Список викторин</h2>
          <div id="quizzes-list" class="muted">Нажмите «Обновить список» после запуска сервера.</div>
        </section>

        <section class="card">
          <h2>Создать викторину</h2>
          <form id="create-quiz-form">
            <div class="question-box">
              <label for="quiz-title">Название викторины</label><br />
              <input id="quiz-title" type="text" required placeholder="Например: Основы Python" style="width:100%;margin-top:6px" />
            </div>
            <div class="question-box">
              <label for="q1-text">Вопрос 1</label><br />
              <input id="q1-text" type="text" required placeholder="Текст вопроса" style="width:100%;margin-top:6px;margin-bottom:8px" />
              <input id="q1-opt0" type="text" required placeholder="Вариант 0" style="width:100%;margin-bottom:6px" />
              <input id="q1-opt1" type="text" required placeholder="Вариант 1" style="width:100%;margin-bottom:6px" />
              <label for="q1-correct">Индекс правильного ответа (0 или 1):</label>
              <select id="q1-correct">
                <option value="0">0</option>
                <option value="1">1</option>
              </select>
            </div>
            <button type="submit">Создать викторину</button>
          </form>
          <div id="create-status" class="status"></div>
        </section>
      </div>

      <section class="card">
        <h2>Прохождение викторины</h2>
        <div id="active-quiz-container" class="muted">Выберите викторину из списка слева.</div>
        <div id="submit-result" class="status"></div>
      </section>
    </main>
  `;

  bindEvents();
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function setStatus(elementId, message, isError = false) {
  const el = document.querySelector(`#${elementId}`);
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? '#b91c1c' : '#18181b';
}

async function handleLoadQuizzes() {
  const listEl = document.querySelector('#quizzes-list');
  try {
    const quizzes = await listQuizzes(currentServerUrl);
    if (!Array.isArray(quizzes) || quizzes.length === 0) {
      listEl.innerHTML = '<p class="muted">Викторин пока нет.</p>';
      return;
    }

    listEl.innerHTML = quizzes
      .map(
        (quiz) => `
          <div class="quiz-item">
            <div>
              <strong>${escapeHtml(quiz.title ?? `Викторина #${quiz.id}`)}</strong>
              <div class="muted">ID: ${escapeHtml(quiz.id)}</div>
            </div>
            <button type="button" data-open-quiz="${escapeHtml(quiz.id)}">Пройти</button>
          </div>
        `,
      )
      .join('');

    listEl.querySelectorAll('[data-open-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => handleOpenQuiz(btn.dataset.openQuiz));
    });
  } catch (err) {
    listEl.innerHTML = `<p style="color:#b91c1c">Ошибка загрузки списка: ${escapeHtml(err.message)}</p>`;
  }
}

async function handleOpenQuiz(quizId) {
  const container = document.querySelector('#active-quiz-container');
  const resultEl = document.querySelector('#submit-result');
  resultEl.textContent = '';

  try {
    activeQuiz = await getQuiz(currentServerUrl, quizId);
    const questions = activeQuiz.questions || [];

    container.innerHTML = `
      <h3>${escapeHtml(activeQuiz.title ?? `Викторина #${activeQuiz.id}`)}</h3>
      <form id="take-quiz-form">
        ${questions
          .map(
            (q, qIdx) => `
              <div class="question-box">
                <div><strong>${qIdx + 1}. ${escapeHtml(q.prompt ?? q.text ?? '')}</strong></div>
                ${(q.options || [])
                  .map(
                    (opt, optIdx) => `
                      <label class="option-label">
                        <input
                          type="radio"
                          name="question_${qIdx}"
                          value="${optIdx}"
                          ${optIdx === 0 ? 'checked' : ''}
                        />
                        <span>${escapeHtml(opt)}</span>
                      </label>
                    `,
                  )
                  .join('')}
              </div>
            `,
          )
          .join('')}
        <button type="submit">Отправить ответы</button>
      </form>
    `;

    document.querySelector('#take-quiz-form')?.addEventListener('submit', handleSubmitQuiz);
  } catch (err) {
    container.innerHTML = `<p style="color:#b91c1c">Не удалось открыть викторину: ${escapeHtml(err.message)}</p>`;
  }
}

async function handleSubmitQuiz(event) {
  event.preventDefault();
  if (!activeQuiz) return;

  const form = event.currentTarget;
  const questions = activeQuiz.questions || [];
  const answers = questions.map((_, qIdx) => {
    const selected = form.querySelector(`input[name="question_${qIdx}"]:checked`);
    return selected ? Number(selected.value) : 0;
  });

  try {
    const res = await submitQuiz(currentServerUrl, activeQuiz.id, answers);
    setStatus('submit-result', `Результат: ${JSON.stringify(res)}`, false);
  } catch (err) {
    setStatus('submit-result', `Ошибка отправки: ${err.message}`, true);
  }
}

function bindEvents() {
  document.querySelector('#server-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.querySelector('#server-url-input');
    currentServerUrl = saveServerUrl(input.value);
    input.value = currentServerUrl;
    setStatus('server-status', `Адрес сохранён в localStorage: ${currentServerUrl}`, false);
  });

  document.querySelector('#check-health-btn')?.addEventListener('click', async () => {
    try {
      const data = await checkHealth(currentServerUrl);
      setStatus('server-status', `Сервер доступен (${currentServerUrl}): ${JSON.stringify(data)}`, false);
    } catch (err) {
      setStatus('server-status', `Ошибка подключения к ${currentServerUrl}: ${err.message}`, true);
    }
  });

  document.querySelector('#refresh-quizzes-btn')?.addEventListener('click', handleLoadQuizzes);

  document.querySelector('#create-quiz-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const title = document.querySelector('#quiz-title').value.trim();
    const qPrompt = document.querySelector('#q1-text').value.trim();
    const opt0 = document.querySelector('#q1-opt0').value.trim();
    const opt1 = document.querySelector('#q1-opt1').value.trim();
    const correctIndex = Number(document.querySelector('#q1-correct').value);

    const payload = {
      title,
      questions: [
        {
          prompt: qPrompt,
          options: [opt0, opt1],
          correct_index: correctIndex,
        },
      ],
    };

    try {
      const created = await createQuiz(currentServerUrl, payload);
      setStatus('create-status', `Создана викторина: ${created.title ?? created.id}`, false);
      form?.reset();
      await handleLoadQuizzes();
    } catch (err) {
      setStatus('create-status', `Ошибка создания: ${err.message}`, true);
    }
  });
}

renderShell();