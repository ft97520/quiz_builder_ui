# Quiz Builder UI

Клиентское веб-приложение на базе Node.js и Vite для работы с серверным приложением **Quiz Builder API**.

## Серверная часть (Docker-образ)

Образ сервера из лабораторной работы № 6:

`ghcr.io/ft97520/quiz_builder:latest`

Запуск контейнера с сервером локально:

```bash
docker run -p 8000:8000 ghcr.io/ft97520/quiz_builder:latest