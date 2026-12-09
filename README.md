# Карпатські маршрути

Вебсервіс планування туристичних маршрутів українськими Карпатами.

- Темна схема вершин за масивами, профіль найвищих вершин і перелік масивів; наведення показує відомості про вершину.
- Сторінка вершини: карта Mapy.com, пішохідний маршрут від вибраного місця, пропозиція походу масивом.
- Плани походів: створення, редагування, видалення; зберігаються в браузері (`localStorage`).

## Вимоги

Node.js 20.19+ або 22.12+, npm, Git.

## Запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Адреса: http://localhost:5173

У `.env.local` вставте ключ: `VITE_MAPY_API_KEY=ваш_ключ`. Ключ отримують безкоштовно на https://developer.mapy.com (розділ API keys). Без ключа карта Mapy.com не показується. Після зміни `.env.local` перезапустіть `npm run dev`.

Ключ потрапляє в клієнтську збірку, тому в панелі Mapy.com його обмежують за адресами сайту (`localhost` і адреса GitHub Pages).

## Змінні середовища

| Змінна | Призначення |
| --- | --- |
| `VITE_MAPY_API_KEY` | Ключ Mapy.com для карти й маршрутів |
| `VITE_DATA_SOURCE` | `mock` (типово) або `api` |
| `VITE_API_BASE_URL` | Адреса REST API для режиму `api`; без секретів |
| `VITE_MOCK_DELAY_MS` | Затримка mock-сервісу в мс (типово 600) |

Mock-плани зберігаються під ключем `carpathian.plans.v1` у `localStorage`. Щоб почати спочатку, видаліть цей ключ у DevTools → Application → Local Storage.

## Тести й перевірки

```bash
npm run test:run
npm run lint
```

## Збірка й публікація

```bash
npm run build
npm run preview
```

Публікація на GitHub Pages виконується workflow `.github/workflows/deploy.yml` після push у гілку `main`. У репозиторії: Settings → Pages → Source: GitHub Actions; Settings → Secrets and variables → Actions → Variables → `VITE_MAPY_API_KEY`.

**Живе посилання:** https://ponckin8888003.github.io/carpathian-routes-coursework/

Сайт відкривається після першого успішного запуску workflow (вкладка Actions). Базовий шлях збірки береться з назви репозиторію автоматично.

## Структура

```
src/
  components/   layout, navigation, map, peaks, plans, ui
  context/      контексти вибору вершини й планів
  data/         peaks.js, massifs.js, plans.js
  domain/       planValidation, selectPlans, hikeSuggestion
  hooks/        usePeakFilters, usePlans, useGeocodedPlace …
  pages/        сторінки маршрутів
  providers/    PeakSelectionProvider, PlansProvider
  services/     planService (mock/api), mapyService
docs/           project-plan.md, component-architecture.md
```

Докладніше: [docs/project-plan.md](docs/project-plan.md), [docs/component-architecture.md](docs/component-architecture.md).

## Джерела й обмеження

Висоти вершин — з відкритих довідників, перед використанням звіряйте з картою. Положення вершин на головній схемі схематичне. Набір із 39 вершин восьми масивів у трьох областях (Закарпатська, Івано-Франківська, Львівська) неповний: надійного джерела зі 100 вершинами й координатами не знайдено, нові вершини дописують у `src/data/peaks.js`. Маршрути й карта — Mapy.com (© Seznam.cz a.s. та інші). REST-адаптер планів підготовлено за контрактом із `docs/project-plan.md`; реальний сервер не підключено.

## Карта Карпат

Контури областей у `src/data/geo.js` намальовано вручну за орієнтовними координатами. Для точних меж підставте GeoJSON областей у масиви `belt`, `lvivZakBorder`, `lvivIfBorder`, `zakIfBorder`. Клік на вершині лише закріплює її в картці, перехід на сторінку вершини — посиланням у картці.

## Бронювання й режим адміністратора

- Користувач бронює похід зі сторінки вершини й бачить свої бронювання в розділі «Мої походи». Вони зберігаються в `localStorage` (ключ `carpathian.plans.v1`) і лишаються після закриття вкладки. Початковий список порожній.
- Редагування та видалення доступні лише в режимі адміністратора: посилання «Вхід для адміністратора» внизу сторінки або комбінація Ctrl + Shift + A. Навчальні дані для входу: логін `admin`, пароль `123`. Перевірка виконується в браузері, тому це розмежування інтерфейсу, а не захист даних.
- Якщо Mapy.com не знаходить вершину за назвою, карта показує центр її масиву, а для вершин із відомими координатами пошук не потрібен.

## Ключ Mapy.com: налаштування

1. На https://developer.mapy.com створіть ключ API.
2. У налаштуваннях ключа додайте дозволені адреси: `localhost`, `127.0.0.1` і `ponckin8888003.github.io` (для опублікованої версії). Без цього сервіс може відхиляти запити з браузера.
3. Запишіть ключ у файл `.env.local` у корені проєкту: `VITE_MAPY_API_KEY=ваш_ключ`.
4. **Перезапустіть `npm run dev`**: Vite читає змінні середовища лише при запуску.
5. Для GitHub Pages: Settings → Secrets and variables → Actions → Variables → створіть `VITE_MAPY_API_KEY`.

Розташування вершини шукає сам Mapy.com за назвою (кілька варіантів запиту, результат має лежати в межах Карпат). Клік на позначку вершини відкриває вікно з посиланням на сайт Mapy.com, таке саме посилання є під картою. Якщо якусь вершину не знайдено, додайте її точні координати у `src/data/peakCoords.js`.
