# TODO List Application

A multi-user TODO list application built with Next.js, TypeScript, PostgreSQL, and Prisma.

## 🚀 Prerequisites

- Node.js v20+ (specified in `.nvmrc`)
- npm
- Docker and Docker Compose

## 📦 Installation

1. Install Node.js dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Start PostgreSQL database:

```bash
docker-compose up -d
```

4. Run Prisma migrations:

```bash
npm run prisma:migrate
```

5. Generate Prisma client:

```bash
npm run prisma:generate
```

## 🏃 Running the Application

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## 🧪 Testing

### Run Unit and Component Tests

```bash
npm test
```

### Run E2E Tests

```bash
npm run test:e2e
```

### Run E2E Tests with UI

```bash
npm run test:e2e:ui
```

## 🗄️ Database

### View Database (Prisma Studio)

```bash
npm run prisma:studio
```

### Stop Database

```bash
docker-compose down
```

### Reset Database

```bash
docker-compose down -v
npm run prisma:migrate
```

## 🏗️ Project Structure

Built using Feature-Sliced Design methodology:

- `src/app/` - Next.js App Router (pages and API routes)
- `src/entities/` - Business entities (User, Todo)
- `src/features/` - Features (auth, todo-management)
- `src/shared/` - Shared components and utilities
- `src/widgets/` - Composite components (Header, Layout)
- `tests/` - E2E tests with Playwright
- `specs/` - BDD specifications

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run unit tests
- `npm run test:e2e` - Run E2E tests
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run migrations
- `npm run prisma:studio` - Open Prisma Studio

## 📝 License

MIT

