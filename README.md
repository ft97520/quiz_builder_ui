# Quiz Builder UI

Клиентское веб приложение на базе Node.js и Vite для работы с серверным приложением Quiz Builder API.

## Ссылки

Веб интерфейс на GitHub Pages: https://ft97520.github.io/quiz_builder_ui/
Docker образ сервера: ghcr.io/ft97520/quiz_builder:latest

## Серверная часть

Запуск контейнера с сервером локально:

docker run -p 8000:8000 ghcr.io/ft97520/quiz_builder:latest

## Локальная разработка и проверки

npm ci
npm run lint
npm test
npm run build
