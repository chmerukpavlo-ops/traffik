# Traffic MVP

Простий MVP для affiliate traffic команди на Next.js + Prisma + PostgreSQL.

## Stack

- Next.js 16 (App Router)
- TypeScript
- TailwindCSS 4
- Prisma ORM
- PostgreSQL
- next-intl (uk/ru/en)

## Локалізація

Публічні сторінки та адмінка працюють через префікс `/{locale}/...` (наприклад `/uk/dashboard`, `/en/admin`). Локаль визначається `next-intl` через `proxy.ts`: спочатку cookie `NEXT_LOCALE`, потім `Accept-Language`, fallback — `uk`. API маршрути лишаються без префікса (`/api/...`) і після POST редіректять на локалізований URL.

## Швидкий старт

1) Встановити залежності:

```bash
npm install
```

2) Підняти PostgreSQL (Docker):

```bash
docker run --name traffic-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_DB=traffic_mvp \
  -p 5432:5432 \
  -d postgres:16
```

3) Налаштувати `.env`:

```bash
cp .env.example .env
```

`.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/traffic_mvp?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret-at-least-32-characters"
```

4) Міграції + генерація клієнта:

```bash
npm run prisma:migrate -- --name init
npm run prisma:generate
```

5) (Опційно) Заповнити тестовими даними:

```bash
npm run prisma:seed
```

6) Запустити dev:

```bash
npm run dev
```

Відкрийте `http://localhost:3000` — буде редірект на локаль (`/uk`).

## Тестові користувачі (тільки локально)

Після `npm run prisma:seed`:

- Admin: `admin@traffic.local` / `admin12345`
- User: `user1@traffic.local` / `user12345`
- User: `user2@traffic.local` / `user12345`

## Корисні команди

- `npm run dev` — локальний запуск
- `npm run lint` — ESLint
- `npm run build` — production build
- `npm run prisma:migrate` — міграції Prisma
- `npm run prisma:generate` — Prisma Client
- `npm run prisma:seed` — локальні seed-дані
- `npm run prisma:studio` — Prisma Studio

## Troubleshooting

- Якщо після зміни `prisma/schema.prisma` з'являються runtime-помилки виду `Unknown argument ...` у Prisma-запитах:
  1) `npm run prisma:generate`
  2) `npx prisma migrate dev` (локально)
  3) перезапустіть `npm run dev`
- Якщо `/[locale]/stats` порожня після оновлень, виконайте `npm run prisma:seed`, щоб заповнити демо-статистику з прив'язкою до оферів.

## MVP сутності

- `User` (`USER` / `ADMIN`)
- `Offer`
- `LinkRequest`
- `Stats`
- `Withdrawal`
