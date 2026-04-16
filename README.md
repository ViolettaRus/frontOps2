# Статический сайт: Nginx + Docker Compose + HTTPS

Одна HTML-страница, CSS и JS без фреймворков. Раздача через Nginx в Docker.

## Локальный запуск (только HTTP)

```bash
docker compose up -d
```

Сайт: `http://localhost`

## Публикация в интернете с HTTPS (Let’s Encrypt)

Нужны: VPS или хостинг с Docker, домен, указывающий **A-записью** на IP сервера, открытые порты **80** и **443**.

### 1. Запуск Nginx

На сервере скопируйте проект и выполните:

```bash
docker compose up -d
```

Убедитесь, что сайт открывается по `http://ваш-домен`.

### 2. Выпуск сертификата (webroot)

Подставьте свой домен и email:

```bash
docker compose --profile cert run --rm certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  -d ваш-домен.ru \
  --email ваш@email.ru \
  --agree-tos \
  --no-eff-email
```

Сертификаты появятся в `./certbot/conf/live/ваш-домен.ru/`.

### 3. Включение HTTPS в Nginx

**Вариант А (одним файлом):** удалите текущий `nginx/conf.d/default.conf`, скопируйте `nginx/conf.d/production.conf.example` в `nginx/conf.d/default.conf`, замените все `YOUR_DOMAIN` на ваш домен.

**Вариант Б:** следуйте комментариям в `https.conf.example` и вручную объедините блоки с `default.conf`.

Проверка и перезапуск:

```bash
docker compose exec nginx nginx -t
docker compose restart nginx
```

Сайт должен открываться по `https://ваш-домен`.

Если на вашем компьютере порт 443 уже занят, остановите другой сервис на этом порту или временно уберите проброс `443:443` в `docker-compose.yml` до выкладки на сервер.

### Примечание про сертификат

Автообновление не настроено: перед проверкой задания при необходимости снова выполните `certbot certonly` (или настройте `cron`/`certbot renew` по документации certbot).

## Структура

| Путь | Назначение |
|------|------------|
| `public/` | `index.html`, `css/`, `js/` |
| `nginx/conf.d/` | Конфиги Nginx |
| `certbot/conf/`, `certbot/www/` | Данные Let’s Encrypt и webroot (не коммитятся) |
