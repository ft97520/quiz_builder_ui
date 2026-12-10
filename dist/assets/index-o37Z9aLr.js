(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const o of r)if(o.type==="childList")for(const s of o.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&i(s)}).observe(document,{childList:!0,subtree:!0});function n(r){const o={};return r.integrity&&(o.integrity=r.integrity),r.referrerPolicy&&(o.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?o.credentials="include":r.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(r){if(r.ep)return;r.ep=!0;const o=n(r);fetch(r.href,o)}})();const v="quiz_builder_server_url",h="http://localhost:8000";function y(t){const e=String(t??"").trim();return e?e.replace(/\/+$/,""):h}function g(t=globalThis.localStorage){try{const e=t==null?void 0:t.getItem(v);return y(e||h)}catch{return h}}function S(t,e=globalThis.localStorage){const n=y(t);return e==null||e.setItem(v,n),n}async function d(t,e,n={},i=globalThis.fetch){const r=`${y(t)}${e}`,o=await i(r,{headers:{"Content-Type":"application/json",...n.headers||{}},...n});if(!o.ok){const s=await o.text().catch(()=>"");throw new Error(`HTTP ${o.status}${s?`: ${s}`:""}`)}return o.json()}function $(t,e=globalThis.fetch){return d(t,"/health",{method:"GET"},e)}function T(t,e=globalThis.fetch){return d(t,"/quizzes",{method:"GET"},e)}function x(t,e,n=globalThis.fetch){return d(t,`/quizzes/${encodeURIComponent(e)}`,{method:"GET"},n)}function E(t,e,n=globalThis.fetch){return d(t,"/quizzes",{method:"POST",body:JSON.stringify(e)},n)}function L(t,e,n,i=globalThis.fetch){return d(t,`/quizzes/${encodeURIComponent(e)}/submit`,{method:"POST",body:JSON.stringify({answers:n})},i)}const w=document.querySelector("#app");let c=g(),a=null;function O(){w.innerHTML=`
    <main class="container">
      <section class="card">
        <h1>Quiz Builder UI</h1>
        <p class="muted">Клиентский интерфейс для работы с Quiz Builder API</p>
        <form id="server-form" class="row">
          <label for="server-url-input">Адрес сервера:</label>
          <input
            id="server-url-input"
            type="text"
            value="${u(c)}"
            placeholder="http://localhost:8000"
          />
          <button type="submit">Сохранить</button>
          <button type="button" id="check-health-btn" class="secondary">Проверить /health</button>
          <button type="button" id="refresh-quizzes-btn" class="secondary">Обновить список</button>
        </form>
        <div id="server-status" class="status muted">Текущий адрес: ${u(c)}</div>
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
  `,_()}function u(t){return String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function l(t,e,n=!1){const i=document.querySelector(`#${t}`);i&&(i.textContent=e,i.style.color=n?"#b91c1c":"#18181b")}async function b(){const t=document.querySelector("#quizzes-list");try{const e=await T(c);if(!Array.isArray(e)||e.length===0){t.innerHTML='<p class="muted">Викторин пока нет.</p>';return}t.innerHTML=e.map(n=>`
          <div class="quiz-item">
            <div>
              <strong>${u(n.title??`Викторина #${n.id}`)}</strong>
              <div class="muted">ID: ${u(n.id)}</div>
            </div>
            <button type="button" data-open-quiz="${u(n.id)}">Пройти</button>
          </div>
        `).join(""),t.querySelectorAll("[data-open-quiz]").forEach(n=>{n.addEventListener("click",()=>A(n.dataset.openQuiz))})}catch(e){t.innerHTML=`<p style="color:#b91c1c">Ошибка загрузки списка: ${u(e.message)}</p>`}}async function A(t){var i;const e=document.querySelector("#active-quiz-container"),n=document.querySelector("#submit-result");n.textContent="";try{a=await x(c,t);const r=a.questions||[];e.innerHTML=`
      <h3>${u(a.title??`Викторина #${a.id}`)}</h3>
      <form id="take-quiz-form">
        ${r.map((o,s)=>`
              <div class="question-box">
                <div><strong>${s+1}. ${u(o.text??o.prompt??"")}</strong></div>
                ${(o.options||[]).map((f,m)=>`
                      <label class="option-label">
                        <input
                          type="radio"
                          name="question_${s}"
                          value="${m}"
                          ${m===0?"checked":""}
                        />
                        <span>${u(f)}</span>
                      </label>
                    `).join("")}
              </div>
            `).join("")}
        <button type="submit">Отправить ответы</button>
      </form>
    `,(i=document.querySelector("#take-quiz-form"))==null||i.addEventListener("submit",Q)}catch(r){e.innerHTML=`<p style="color:#b91c1c">Не удалось открыть викторину: ${u(r.message)}</p>`}}async function Q(t){if(t.preventDefault(),!a)return;const e=t.currentTarget,i=(a.questions||[]).map((r,o)=>{const s=e.querySelector(`input[name="question_${o}"]:checked`);return s?Number(s.value):0});try{const r=await L(c,a.id,i);l("submit-result",`Результат: ${JSON.stringify(r)}`,!1)}catch(r){l("submit-result",`Ошибка отправки: ${r.message}`,!0)}}function _(){var t,e,n,i;(t=document.querySelector("#server-form"))==null||t.addEventListener("submit",r=>{r.preventDefault();const o=document.querySelector("#server-url-input");c=S(o.value),o.value=c,l("server-status",`Адрес сохранён в localStorage: ${c}`,!1)}),(e=document.querySelector("#check-health-btn"))==null||e.addEventListener("click",async()=>{try{const r=await $(c);l("server-status",`Сервер доступен (${c}): ${JSON.stringify(r)}`,!1)}catch(r){l("server-status",`Ошибка подключения к ${c}: ${r.message}`,!0)}}),(n=document.querySelector("#refresh-quizzes-btn"))==null||n.addEventListener("click",b),(i=document.querySelector("#create-quiz-form"))==null||i.addEventListener("submit",async r=>{r.preventDefault();const o=document.querySelector("#quiz-title").value.trim(),s=document.querySelector("#q1-text").value.trim(),f=document.querySelector("#q1-opt0").value.trim(),m=document.querySelector("#q1-opt1").value.trim(),q=Number(document.querySelector("#q1-correct").value),z={title:o,questions:[{text:s,options:[f,m],correct_index:q}]};try{const p=await E(c,z);l("create-status",`Создана викторина: ${p.title??p.id}`,!1),r.currentTarget.reset(),await b()}catch(p){l("create-status",`Ошибка создания: ${p.message}`,!0)}})}O();
