# Динамика — сайт грузоперевозок (dinamika-cargo.ru)

Статический SEO-сайт на GitHub Pages (ветка **main-secure**). ~2300 страниц: 48 городов × кластеры + 1264 маршрута.
Подробности концепции — [PRD.md](PRD.md), задачи — [tasks.md](tasks.md), SEO — [strategy.md](strategy.md).

## Готчи (важное, неочевидное)
- Деплой только с ветки **main-secure**, не main. Push: `git push origin main-secure`. Живёт через 1-2 мин.
- Python-скрипты на GitHub Pages не работают — только статика. Скрипты генерации запускаются локально.
- Ссылки на папки — всегда абсолютные (`/regions/`), иначе ломаются на вложенных страницах.
- Домен dinamika-cargo.ru → GitHub Pages. VPS (82.22.47.114) — отдельная машина для серверной логики (см. заявки).

## Приём заявок (свой сервис на VPS)
Формы НЕ шлют напрямую в Telegram — раньше так было, токен светился в публичном коде, а почта терялась через Web3Forms. Сейчас:
- Все формы → `POST https://agentiks.ru/dinamika/api/lead` → сервис на VPS → Telegram + почта kontekst-rt@yandex.ru + лог каждой заявки.
- Токен бота и SMTP-пароль живут только на сервере (`/home/deploy/dinamika-forms/.env`), в публичный код не попадают.
- Сервис: pm2 root `dinamika-forms` (под pm2-watchdog Отто), порт 3100. Логи: `sudo pm2 logs dinamika-forms` или `/home/deploy/dinamika-forms/logs/`.
- Подробно — README в папке сервиса на VPS: `/home/deploy/dinamika-forms/README.md`.
- Формы на сайте: `assets/js/forms-handler.js` (все callback), `thank-you.html` (дополнение), `calculator-new.html` (калькулятор).

**Проверка форм:** `python3 audit_forms.py` — статический аудит всех форм (отправка в сервис, поле телефона, нет ли старого токена/Web3Forms). Прогонять после правок форм.
- Без настоящей заявки готовым сценарием: `node tenderplan/playwright/dinamika-cargo/lead-check.mjs` из папки Отто (поля запроса и визит: страница входа, откуда, время, страницы; код визита `assets/js/visit.js`).
- Живая проверка: заявка с телефоном `+7 000 000-00-00` и `?utm_source=TEST` в адресе, итог в `logs/<дата>.log` сервиса (`submit.done`, telegram/mail). Виды: callback (главная), detailed (главная), calculator (нужен выбор машины, иначе кнопки расчёта нет), additional (`thank-you.html`). Без настоящей заявки: в Playwright подменить ответ `**/dinamika/api/lead` (`route.fulfill` с `Access-Control-Allow-Origin: *`, OPTIONS тоже), правку страницы до выкладки проверять на домене сайта, отдав локальный файл тем же `route` вместо живого HTML.
- Метрика: счётчик 103783702 на аккаунте Петра, ключ `DINAMIKA_METRIKA_TOKEN` в `~/.env.global` (`YANDEX_METRIKA_TOKEN` там от ventklimate, к сайту не подходит). Своих целей в коде нет. Цель «Формы» (505660607) = нажатие «Отправить», не доставка; метрика `goal505660607visits` сходится с заявками в логах сервиса (+20% лишних). Цель «Заявка» (thank-you.html) для подсчёта не годится: на страницу заходят напрямую.

## SEO-аналитика и генерация
- GSC: `python3 gsc_analytics.py` · Яндекс: `python3 yandex_webmaster.py` · дашборд: `python3 generate_dashboard.py`
- Генераторы страниц: `generate_cluster_pages.py`, `generate_cargo_pages.py`, `generate_city_pages.py`, `generate_route_pages.py` (см. CLAUDE.md).
