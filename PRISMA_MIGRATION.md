# Prisma Migration Guide

## 🎯 Goal

Replace in-memory storage with PostgreSQL using Prisma ORM.

---

## ✅ What's Been Prepared

### 1. Prisma Schema (Already Complete)
**File**: `prisma/schema.prisma`

```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String   @map("password_hash")
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  todos        Todo[]
}

model Todo {
  id          String   @id @default(uuid())
  title       String
  description String?
  completed   Boolean  @default(false)
  order       Int      @default(0)
  userId      String   @map("user_id")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  user        User     @relation(...)
}
```

### 2. Prisma Repositories (Created)
- ✅ `user-repository-prisma.ts` - User CRUD with Prisma
- ✅ `todo-repository-prisma.ts` - Todo CRUD with Prisma
- ✅ `prisma.ts` - Singleton Prisma client

### 3. Docker Setup (Already Complete)
**File**: `docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:16-alpine
    ports: ["5432:5432"]
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: todo_db
```

### 4. Environment (Already Complete)
**File**: `.env`

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_db?schema=public"
```

---

## 🔄 Migration Steps

### Step 1: Start Docker Desktop
```bash
# Open Docker Desktop application
# Or start Docker daemon
```

### Step 2: Start PostgreSQL
```bash
docker-compose up -d
```

### Step 3: Run Migrations
```bash
npx prisma migrate dev --name init
```

This will:
- Create `prisma/migrations/` folder
- Create tables in PostgreSQL
- Apply the schema

### Step 4: Switch Repositories
Update imports in services to use Prisma repositories:

**Before** (in-memory):
```typescript
import { UserRepository } from '@/entities/user/api/user-repository';
import { TodoRepository } from '@/entities/todo/api/todo-repository';
```

**After** (Prisma):
```typescript
import { UserRepositoryPrisma as UserRepository } from '@/entities/user/api/user-repository-prisma';
import { TodoRepositoryPrisma as TodoRepository } from '@/entities/todo/api/todo-repository-prisma';
```

### Step 5: Update Test Mocks
Unit tests should mock the Prisma repository, not use real DB.

---

## 🎨 Implementation Strategy

### Option A: Feature Flag (Recommended)
Create a config file to switch between in-memory and Prisma:

```typescript
// src/shared/config/db.ts
export const USE_PRISMA = process.env.USE_PRISMA === 'true';

export const UserRepository = USE_PRISMA
  ? UserRepositoryPrisma
  : UserRepositoryMemory;
```

**Benefits**:
- Easy to switch for testing
- Can keep in-memory for unit tests
- Gradual migration

### Option B: Direct Replace
Simply replace all imports to use Prisma repositories.

**Benefits**:
- Simpler
- Forces proper database usage
- Cleaner codebase

---

## 🧪 Testing After Migration

### Unit Tests
Should continue to work with mocked repositories or in-memory.

### E2E Tests
Will use real database, so we need to:
- Clear database before each test
- Or use transactions and rollback
- Or use separate test database

---

## ⚠️ Current Status

### ✅ Ready
- Prisma client generated
- Schema defined
- Repositories implemented
- Docker compose configured

### ⏸️ Waiting
- Docker daemon not running
- Need to start Docker Desktop
- Then can run migrations

---

## 🚀 Next Actions

1. **Start Docker Desktop** (manual step)
2. **Run `docker-compose up -d`**
3. **Run `npx prisma migrate dev --name init`**
4. **Update repository imports**
5. **Test with real database**

**Ready to proceed?** Let me know when Docker is running and I'll continue!

