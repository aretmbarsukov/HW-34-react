# HW-34-react — Книга контактів

React + Redux Toolkit. Контакти зберігаються на бекенді [mockapi.io](https://mockapi.io/) (ресурс `contacts`).

- Деплой: https://aretmbarsukov.github.io/HW-34-react/

## Запуск

1. `cp .env.example .env` і вкажіть `REACT_APP_API_URL` (базовий URL mockapi, без `/contacts`).
2. `npm install`
3. `npm start`

## Деплой на GitHub Pages

Settings → Secrets and variables → Actions → **Variables** → `REACT_APP_API_URL`.
Workflow `.github/workflows/deploy.yml` збирає проєкт і публікує гілку `gh-pages`.
