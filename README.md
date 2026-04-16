# frontOps2: статический сайт, Nginx, Docker Compose, HTTPS

## Цель репозитория

Репозиторий создан в рамках учебной практики по **фронтенду и DevOps**: показать полный путь от статической вёрстки до **публикации сайта в интернете** с использованием контейнеров и **защищённого соединения (HTTPS)** через Let’s Encrypt.

Здесь нет SPA-фреймворков — только HTML, CSS и JavaScript, чтобы сфокусироваться на инфраструктуре: как раздавать файлы, как подключить SSL и как это воспроизводимо запускать на сервере.

## Какая задача решается

**Проблема:** нужно выложить простой статический сайт так, чтобы он был доступен по домену по **HTTPS**, без ручной настройки веб-сервера «с нуля» на хостинге без Docker.

**Функциональные требования, которые закрывает проект:**

| Требование | Как реализовано |
|------------|-----------------|
| Раздача статики (HTML, CSS, JS) | Образ `nginx`, корень — смонтированная папка `public/` |
| Локальная проверка без домена | `docker compose up`, сайт на `http://localhost` |
| Выпуск SSL-сертификата для домена | Профиль `cert`, certbot в режиме `--webroot`, каталог `certbot/www` для проверки ACME |
| Подключение сертификата к Nginx | Монтирование `certbot/conf` в контейнер nginx, пример конфига для HTTPS |

Итог: один репозиторий описывает и **локальный запуск**, и **сценарий выкладки на VPS** с HTTPS.

## Структура репозитория и взаимодействие частей

```text
frontOps2/
├── public/                 # Статика сайта (то, что отдаёт браузеру Nginx)
│   ├── index.html
│   ├── css/
│   └── js/
├── nginx/conf.d/           # Конфигурация виртуальных хостов Nginx
│   ├── default.conf          # HTTP + webroot для ACME (активный конфиг)
│   ├── https.conf.example    # Подсказки по блоку HTTPS
│   └── production.conf.example  # Пример объединённого прод-конфига
├── certbot/
│   ├── conf/               # Сертификаты Let’s Encrypt (содержимое не в git)
│   └── www/                # Webroot для challenge (не в git)
├── docker-compose.yml      # Сервисы nginx и certbot (профиль cert)
└── README.md
```

**Как всё связано:**

1. **Docker Compose** поднимает контейнер **nginx**: порты 80/443, в контейнер монтируются `public/`, `nginx/conf.d/`, а также `certbot/conf` и `certbot/www` (для уже выпущенного сертификата и для проверки Let’s Encrypt).
2. **Пользователь** открывает в браузере сайт; Nginx отдаёт файлы из `public/`.
3. **Certbot** (при `docker compose --profile cert run …`) пишет challenge в `certbot/www`, Nginx для пути `/.well-known/acme-challenge/` отдаёт их из того же webroot — так проходит проверка домена и выпускается сертификат в `certbot/conf`.

```mermaid
flowchart LR
  subgraph host["Хост / VPS"]
    DC["docker-compose"]
    NG["nginx\n:80 / :443"]
    CB["certbot\nprofile cert"]
  end
  P["public/"]
  CF["certbot/conf"]
  WW["certbot/www"]
  U["Браузер / Let's Encrypt"]

  DC --> NG
  DC --> CB
  P --> NG
  CF --> NG
  WW --> NG
  CB --> CF
  CB --> WW
  U <--> NG
```

## Как запускать и проверять

### Локально (только HTTP)

Нужны установленные [Docker](https://docs.docker.com/get-docker/) и Docker Compose.

```bash
docker compose up -d
```

**Проверка:** откройте в браузере `http://localhost` — должна загрузиться страница с заголовком вроде «Приложение по HTTPS» и блоками про Nginx, Docker и SSL.

**Остановка:**

```bash
docker compose down
```

### Проверка конфигурации Nginx без перезапуска «вслепую»

```bash
docker compose exec nginx nginx -t
```

Ожидается сообщение об успешной проверке синтаксиса.

### Публикация с HTTPS (Let’s Encrypt)

Нужны: VPS или хостинг с Docker, **домен с A-записью** на IP сервера, открытые порты **80** и **443**.

#### 1. Запуск Nginx на сервере

Скопируйте проект на сервер и выполните:

```bash
docker compose up -d
```

Убедитесь, что сайт открывается по `http://ваш-домен`.

#### 2. Выпуск сертификата (webroot)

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

#### 3. Включение HTTPS в Nginx

**Вариант А (одним файлом):** удалите текущий `nginx/conf.d/default.conf`, скопируйте `nginx/conf.d/production.conf.example` в `nginx/conf.d/default.conf`, замените все `YOUR_DOMAIN` на ваш домен.

**Вариант Б:** следуйте комментариям в `https.conf.example` и вручную объедините блоки с `default.conf`.

Проверка и перезапуск:

```bash
docker compose exec nginx nginx -t
docker compose restart nginx
```

**Проверка:** сайт должен открываться по `https://ваш-домен` без предупреждений о недоверенном сертификате (после успешного выпуска).

Если на вашем компьютере порт 443 уже занят, остановите другой сервис на этом порту или временно уберите проброс `443:443` в `docker-compose.yml` до выкладки на сервер.

### Примечание про сертификат

Автообновление в репозитории не настроено: перед проверкой задания при необходимости снова выполните `certbot certonly` (или настройте `cron` / `certbot renew` по [документации certbot](https://eff-certbot.readthedocs.io/)).

---

Синтаксис разметки в этом файле соответствует возможностям GitHub: заголовки, списки, таблицы, блоки кода и диаграммы Mermaid — см. [основы форматирования на GitHub](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax).
