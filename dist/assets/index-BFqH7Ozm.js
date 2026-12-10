(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))s(r);new MutationObserver(r=>{for(const n of r)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&s(i)}).observe(document,{childList:!0,subtree:!0});function o(r){const n={};return r.integrity&&(n.integrity=r.integrity),r.referrerPolicy&&(n.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?n.credentials="include":r.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(r){if(r.ep)return;r.ep=!0;const n=o(r);fetch(r.href,n)}})();const b="quiz_builder_server_url",h="http://localhost:8000";function y(t){const e=String(t??"").trim();return e?e.replace(/\/+$/,""):h}function q(t){return typeof localStorage<"u"?localStorage:null}function S(t){const e=q();try{const o=e?e.getItem(b):"";return y(o||h)}catch{return h}}function $(t,e){const o=y(t),s=q();try{s&&s.setItem(b,o)}catch{}return o}async function d(t,e,o={},s=fetch){const r=`${y(t)}${e}`,n=await s(r,{method:"GET",...o,headers:{"Content-Type":"application/json",...o.headers||{}}});if(!n.ok){const i=await n.text();throw new Error(`HTTP ${n.status}: ${i||n.statusText}`)}return n.json()}function x(t,e=fetch){return d(t,"/health",{method:"GET"},e)}function E(t,e=fetch){return d(t,"/quizzes",{method:"GET"},e)}function L(t,e,o=fetch){return d(t,"/quizzes",{method:"POST",body:JSON.stringify(e)},o)}function T(t,e,o=fetch){return d(t,`/quizzes/${e}`,{method:"GET"},o)}function w(t,e,o,s=fetch){return d(t,`/quizzes/${e}/submit`,{method:"POST",body:JSON.stringify({answers:o})},s)}const O=document.querySelector("#app");let c=S(),l=null;function A(){O.innerHTML=`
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
  `,_()}function u(t){return String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function a(t,e,o=!1){const s=document.querySelector(`#${t}`);s&&(s.textContent=e,s.style.color=o?"#b91c1c":"#18181b")}async function v(){const t=document.querySelector("#quizzes-list");try{const e=await E(c);if(!Array.isArray(e)||e.length===0){t.innerHTML='<p class="muted">Викторин пока нет.</p>';return}t.innerHTML=e.map(o=>`
          <div class="quiz-item">
            <div>
              <strong>${u(o.title??`Викторина #${o.id}`)}</strong>
              <div class="muted">ID: ${u(o.id)}</div>
            </div>
            <button type="button" data-open-quiz="${u(o.id)}">Пройти</button>
          </div>
        `).join(""),t.querySelectorAll("[data-open-quiz]").forEach(o=>{o.addEventListener("click",()=>Q(o.dataset.openQuiz))})}catch(e){t.innerHTML=`<p style="color:#b91c1c">Ошибка загрузки списка: ${u(e.message)}</p>`}}async function Q(t){var s;const e=document.querySelector("#active-quiz-container"),o=document.querySelector("#submit-result");o.textContent="";try{l=await T(c,t);const r=l.questions||[];e.innerHTML=`
      <h3>${u(l.title??`Викторина #${l.id}`)}</h3>
      <form id="take-quiz-form">
        ${r.map((n,i)=>`
              <div class="question-box">
                <div><strong>${i+1}. ${u(n.prompt??n.text??"")}</strong></div>
                ${(n.options||[]).map((f,m)=>`
                      <label class="option-label">
                        <input
                          type="radio"
                          name="question_${i}"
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
    `,(s=document.querySelector("#take-quiz-form"))==null||s.addEventListener("submit",P)}catch(r){e.innerHTML=`<p style="color:#b91c1c">Не удалось открыть викторину: ${u(r.message)}</p>`}}async function P(t){if(t.preventDefault(),!l)return;const e=t.currentTarget,s=(l.questions||[]).map((r,n)=>{const i=e.querySelector(`input[name="question_${n}"]:checked`);return i?Number(i.value):0});try{const r=await w(c,l.id,s);a("submit-result",`Результат: ${JSON.stringify(r)}`,!1)}catch(r){a("submit-result",`Ошибка отправки: ${r.message}`,!0)}}function _(){var t,e,o,s;(t=document.querySelector("#server-form"))==null||t.addEventListener("submit",r=>{r.preventDefault();const n=document.querySelector("#server-url-input");c=$(n.value),n.value=c,a("server-status",`Адрес сохранён в localStorage: ${c}`,!1)}),(e=document.querySelector("#check-health-btn"))==null||e.addEventListener("click",async()=>{try{const r=await x(c);a("server-status",`Сервер доступен (${c}): ${JSON.stringify(r)}`,!1)}catch(r){a("server-status",`Ошибка подключения к ${c}: ${r.message}`,!0)}}),(o=document.querySelector("#refresh-quizzes-btn"))==null||o.addEventListener("click",v),(s=document.querySelector("#create-quiz-form"))==null||s.addEventListener("submit",async r=>{r.preventDefault();const n=document.querySelector("#quiz-title").value.trim(),i=document.querySelector("#q1-text").value.trim(),f=document.querySelector("#q1-opt0").value.trim(),m=document.querySelector("#q1-opt1").value.trim(),g=Number(document.querySelector("#q1-correct").value),z={title:n,questions:[{prompt:i,options:[f,m],correct_index:g}]};try{const p=await L(c,z);a("create-status",`Создана викторина: ${p.title??p.id}`,!1),r.currentTarget.reset(),await v()}catch(p){a("create-status",`Ошибка создания: ${p.message}`,!0)}})}A();
