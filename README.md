# portfolio-romank
My portfolio Roman Kaptar


## Запуск

Потрібен Node.js 20 або новіший. Встановлювати залежності не треба.

```powershell
npm run dev
```

Сайт відкриється на http://localhost:3000. Після змін у `public/` просто оновіть сторінку; після змін у `src/server.js` сервер перезапуститься сам.

- `npm start` — звичайний запуск без автоперезапуску
- `Ctrl+C` — зупинити сервер
- `$env:PORT=4000; npm run dev` — запуск на іншому порту

## Структура

- `src/server.js` — локальний сервер
- `public/` — сам сайт (HTML, CSS, JS, зображення); саме ця папка публікується на GitHub Pages
