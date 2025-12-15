# 🗺️ TODO List Application - Project Roadmap

## 📋 Project Overview

A multi-user TODO list application built with Next.js, TypeScript, PostgreSQL, and Prisma. Users can register, login, and manage their personal TODO items with full CRUD operations.

---

## 🎯 Core Features

### Authentication (Multi-User Support)
- User registration with email and password
- User login with JWT token authentication
- Logout functionality
- Protected routes for authenticated users only
- Each user sees only their own TODO items

### TODO Management
- Display list of TODO items for authenticated user
- Add new TODO items with title and description
- Edit existing TODO items
- Delete TODO items
- Each TODO has: ID, title, description, completion status, timestamps

### Bonus Features (if time permits)
- Drag & Drop ordering
- Filtering by completion status
- Search by title

---

## 🏗️ Architecture & File Structure

Using **Feature-Sliced Design** methodology:

```
todo-ostride/
├── .env.example                    # Environment variables template
├── .env                            # Local environment (gitignored)
├── docker-compose.yml              # PostgreSQL container setup
├── prisma/
│   ├── schema.prisma               # Database schema
│   └── migrations/                 # Database migrations
├── package.json
├── tsconfig.json
├── next.config.js
├── playwright.config.ts            # Playwright configuration
├── README.md                       # Setup instructions
├── ROADMAP.md                      # This file
├── TASK.md                         # Original task
├── AGENTS.md                       # Development instructions
├── specs/
│   └── behaviour.feature           # BDD specifications
├── tests/
│   ├── e2e/                        # Playwright tests
│   │   ├── auth.spec.ts
│   │   ├── todos.spec.ts
│   │   └── page-objects/           # Page Objects (added in step 5)
│   └── fixtures/                   # Test fixtures and mocks
└── src/
    ├── app/                        # Next.js App Router
    │   ├── layout.tsx              # Root layout
    │   ├── page.tsx                # Home/Login page
    │   ├── register/
    │   │   └── page.tsx            # Registration page
    │   ├── todos/
    │   │   └── page.tsx            # TODO list page (protected)
    │   └── api/                    # API routes
    │       ├── auth/
    │       │   ├── register/
    │       │   │   └── route.ts
    │       │   ├── login/
    │       │   │   └── route.ts
    │       │   └── logout/
    │       │       └── route.ts
    │       └── todos/
    │           ├── route.ts        # GET all, POST new
    │           └── [id]/
    │               └── route.ts    # GET, PUT, DELETE by ID
    ├── entities/                   # Feature-Sliced Design: Entities
    │   ├── user/
    │   │   ├── model/
    │   │   │   └── types.ts        # User types
    │   │   └── api/
    │   │       └── user-repository.ts
    │   └── todo/
    │       ├── model/
    │       │   └── types.ts        # Todo types
    │       └── api/
    │           └── todo-repository.ts
    ├── features/                   # Feature-Sliced Design: Features
    │   ├── auth/
    │   │   ├── ui/
    │   │   │   ├── LoginForm/
    │   │   │   │   ├── LoginForm.tsx
    │   │   │   │   ├── LoginForm.test.tsx
    │   │   │   │   └── LoginForm.module.css
    │   │   │   └── RegisterForm/
    │   │   │       ├── RegisterForm.tsx
    │   │   │       ├── RegisterForm.test.tsx
    │   │   │       └── RegisterForm.module.css
    │   │   ├── lib/
    │   │   │   ├── auth.ts         # JWT utilities
    │   │   │   ├── auth.test.ts
    │   │   │   └── password.ts     # Password hashing
    │   │   └── api/
    │   │       ├── auth-service.ts # Auth business logic
    │   │       └── auth-service.test.ts
    │   └── todo-management/
    │       ├── ui/
    │       │   ├── TodoList/
    │       │   │   ├── TodoList.tsx
    │       │   │   ├── TodoList.test.tsx
    │       │   │   └── TodoList.module.css
    │       │   ├── TodoItem/
    │       │   │   ├── TodoItem.tsx
    │       │   │   ├── TodoItem.test.tsx
    │       │   │   └── TodoItem.module.css
    │       │   ├── TodoForm/
    │       │   │   ├── TodoForm.tsx
    │       │   │   ├── TodoForm.test.tsx
    │       │   │   └── TodoForm.module.css
    │       │   └── TodoEditModal/
    │       │       ├── TodoEditModal.tsx
    │       │       ├── TodoEditModal.test.tsx
    │       │       └── TodoEditModal.module.css
    │       └── api/
    │           ├── todo-service.ts  # Todo business logic
    │           └── todo-service.test.ts
    ├── shared/                     # Feature-Sliced Design: Shared
    │   ├── ui/                     # Shared UI components
    │   │   ├── Button/
    │   │   │   ├── Button.tsx
    │   │   │   ├── Button.test.tsx
    │   │   │   └── Button.module.css
    │   │   ├── Input/
    │   │   │   ├── Input.tsx
    │   │   │   ├── Input.test.tsx
    │   │   │   └── Input.module.css
    │   │   └── Modal/
    │   │       ├── Modal.tsx
    │   │       ├── Modal.test.tsx
    │   │       └── Modal.module.css
    │   ├── lib/
    │   │   ├── bem.ts              # BEM class name helper (bem-cn-lite)
    │   │   ├── validation.ts       # Validation utilities
    │   │   ├── validation.test.ts
    │   │   ├── fetch-utils.ts      # API fetch utilities
    │   │   └── fetch-utils.test.ts
    │   └── types/
    │       └── api.ts              # Common API types
    └── widgets/                    # Feature-Sliced Design: Widgets
        ├── Header/
        │   ├── Header.tsx
        │   ├── Header.test.tsx
        │   └── Header.module.css
        └── Layout/
            ├── Layout.tsx
            ├── Layout.test.tsx
            └── Layout.module.css
```

---

## 🗄️ Database Schema

### Entities and Relationships

#### User Entity
- `id`: UUID (Primary Key)
- `email`: String (Unique, Not Null)
- `passwordHash`: String (Not Null)
- `createdAt`: DateTime (Default: now)
- `updatedAt`: DateTime (Auto-update)

**Relations:**
- One-to-Many with Todo (one user has many todos)

#### Todo Entity
- `id`: UUID (Primary Key)
- `title`: String (Not Null)
- `description`: String (Nullable)
- `completed`: Boolean (Default: false)
- `order`: Integer (Default: 0, for drag-drop ordering)
- `userId`: UUID (Foreign Key → User.id, Not Null)
- `createdAt`: DateTime (Default: now)
- `updatedAt`: DateTime (Auto-update)

**Relations:**
- Many-to-One with User (many todos belong to one user)

**Indexes:**
- `userId` for fast querying of user's todos
- Compound index on `(userId, order)` for ordering

---

## 🔌 API Handlers Specification

### Authentication Endpoints

#### POST `/api/auth/register`
**Purpose:** Register a new user

**Request Body:**
```typescript
{
  email: string;      // Valid email format
  password: string;   // Min 8 characters
}
```

**Response (201):**
```typescript
{
  user: {
    id: string;
    email: string;
  };
  token: string;      // JWT token
}
```

**Errors:**
- 400: Invalid email or password format
- 409: User already exists

#### POST `/api/auth/login`
**Purpose:** Authenticate existing user

**Request Body:**
```typescript
{
  email: string;
  password: string;
}
```

**Response (200):**
```typescript
{
  user: {
    id: string;
    email: string;
  };
  token: string;      // JWT token
}
```

**Errors:**
- 400: Missing credentials
- 401: Invalid credentials

#### POST `/api/auth/logout`
**Purpose:** Logout user (client-side token removal)

**Headers:**
- `Authorization: Bearer <token>`

**Response (200):**
```typescript
{
  message: string;
}
```

### TODO Endpoints

#### GET `/api/todos`
**Purpose:** Get all todos for authenticated user

**Headers:**
- `Authorization: Bearer <token>`

**Query Parameters:**
- `completed?: boolean` (optional, for filtering)
- `search?: string` (optional, search in title)

**Response (200):**
```typescript
{
  todos: Array<{
    id: string;
    title: string;
    description: string | null;
    completed: boolean;
    order: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
  }>;
}
```

**Errors:**
- 401: Unauthorized

#### POST `/api/todos`
**Purpose:** Create a new todo

**Headers:**
- `Authorization: Bearer <token>`

**Request Body:**
```typescript
{
  title: string;              // Required, min 1 char
  description?: string;       // Optional
}
```

**Response (201):**
```typescript
{
  todo: {
    id: string;
    title: string;
    description: string | null;
    completed: boolean;
    order: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
}
```

**Errors:**
- 400: Invalid input
- 401: Unauthorized

#### GET `/api/todos/[id]`
**Purpose:** Get single todo by ID

**Headers:**
- `Authorization: Bearer <token>`

**Response (200):**
```typescript
{
  todo: {
    id: string;
    title: string;
    description: string | null;
    completed: boolean;
    order: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
}
```

**Errors:**
- 401: Unauthorized
- 403: Forbidden (todo belongs to another user)
- 404: Todo not found

#### PUT `/api/todos/[id]`
**Purpose:** Update existing todo

**Headers:**
- `Authorization: Bearer <token>`

**Request Body:**
```typescript
{
  title?: string;
  description?: string;
  completed?: boolean;
  order?: number;
}
```

**Response (200):**
```typescript
{
  todo: {
    id: string;
    title: string;
    description: string | null;
    completed: boolean;
    order: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
}
```

**Errors:**
- 400: Invalid input
- 401: Unauthorized
- 403: Forbidden (todo belongs to another user)
- 404: Todo not found

#### DELETE `/api/todos/[id]`
**Purpose:** Delete a todo

**Headers:**
- `Authorization: Bearer <token>`

**Response (200):**
```typescript
{
  message: string;
}
```

**Errors:**
- 401: Unauthorized
- 403: Forbidden (todo belongs to another user)
- 404: Todo not found

---

## 🎨 Components Specification

### BEM Convention
Each component = 1 BEM block. Use `bem-cn-lite` for class generation.

### Shared Components

#### Button
**Block:** `button`

**Props:**
```typescript
{
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  children: React.ReactNode;
}
```

**BEM Elements:**
- `button__content`

**BEM Modifiers:**
- `button--primary`, `button--secondary`, `button--danger`
- `button--small`, `button--medium`, `button--large`
- `button--disabled`

#### Input
**Block:** `input`

**Props:**
```typescript
{
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
}
```

**BEM Elements:**
- `input__label`
- `input__field`
- `input__error`

**BEM Modifiers:**
- `input--error`
- `input--disabled`

#### Modal
**Block:** `modal`

**Props:**
```typescript
{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}
```

**BEM Elements:**
- `modal__overlay`
- `modal__container`
- `modal__header`
- `modal__title`
- `modal__close-button`
- `modal__content`

**BEM Modifiers:**
- `modal--open`

### Feature Components

#### LoginForm
**Block:** `login-form`

**Props:** None (controlled internally)

**BEM Elements:**
- `login-form__title`
- `login-form__field`
- `login-form__error`
- `login-form__submit`
- `login-form__link`

**State:**
- email, password, error, loading

**Actions:**
- handleSubmit: POST to `/api/auth/login`, store token, redirect to `/todos`

#### RegisterForm
**Block:** `register-form`

**Props:** None (controlled internally)

**BEM Elements:**
- `register-form__title`
- `register-form__field`
- `register-form__error`
- `register-form__submit`
- `register-form__link`

**State:**
- email, password, confirmPassword, error, loading

**Actions:**
- handleSubmit: POST to `/api/auth/register`, store token, redirect to `/todos`

#### TodoList
**Block:** `todo-list`

**Props:**
```typescript
{
  todos: Todo[];
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
}
```

**BEM Elements:**
- `todo-list__header`
- `todo-list__items`
- `todo-list__empty`

**BEM Modifiers:**
- `todo-list--loading`

#### TodoItem
**Block:** `todo-item`

**Props:**
```typescript
{
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: (completed: boolean) => void;
}
```

**BEM Elements:**
- `todo-item__checkbox`
- `todo-item__content`
- `todo-item__title`
- `todo-item__description`
- `todo-item__actions`
- `todo-item__button`

**BEM Modifiers:**
- `todo-item--completed`

#### TodoForm
**Block:** `todo-form`

**Props:**
```typescript
{
  onSubmit: (data: { title: string; description: string }) => void;
}
```

**BEM Elements:**
- `todo-form__field`
- `todo-form__textarea`
- `todo-form__submit`

**State:**
- title, description, loading

#### TodoEditModal
**Block:** `todo-edit-modal`

**Props:**
```typescript
{
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, data: Partial<Todo>) => void;
}
```

**BEM Elements:**
- Uses Modal component internally
- `todo-edit-modal__form`
- `todo-edit-modal__field`
- `todo-edit-modal__actions`

### Widget Components

#### Header
**Block:** `header`

**Props:**
```typescript
{
  user: { email: string } | null;
  onLogout?: () => void;
}
```

**BEM Elements:**
- `header__logo`
- `header__nav`
- `header__user`
- `header__logout`

#### Layout
**Block:** `layout`

**Props:**
```typescript
{
  children: React.ReactNode;
}
```

**BEM Elements:**
- `layout__header`
- `layout__main`
- `layout__footer`

---

## 🧪 Testing Strategy

### Phase 1: BDD Behaviour Specs (Step 2)
Write `.feature` files describing user scenarios in Gherkin syntax.

### Phase 2: Test Skeleton (Step 3)
Create empty components and handlers with type signatures.

### Phase 3: Playwright E2E Tests (Step 4)
Write end-to-end tests with mocked HTTP requests. No Page Objects yet.

### Phase 4: Implementation with Page Objects (Step 5)
Implement features, add Page Objects, make tests green.

### Phase 5: Unit & Component Tests (Step 6)
Add unit tests for services/utilities and component tests.

### Phase 6: Database Layer (Step 7)
Replace in-memory data layer with Prisma queries.

### Phase 7: Docker (Step 8)
Create docker-compose.yml for PostgreSQL.

### Phase 8: Screenshot Tests (Step 9)
Add visual regression tests with Playwright.

---

## 🔒 Security Considerations

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with HS256 algorithm
- JWT secret stored in environment variables
- Token expiration: 7 days
- HTTPS only in production (not implemented yet)
- SQL injection prevention via Prisma parameterized queries
- XSS prevention via React's automatic escaping

---

## 🚀 Technology Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript 5+
- **Database:** PostgreSQL 16+
- **ORM:** Prisma 5+
- **UI Library:** Material UI 5+
- **CSS:** CSS Modules with BEM methodology
- **BEM Helper:** bem-cn-lite
- **Authentication:** JWT (jsonwebtoken, bcrypt)
- **Testing:** Playwright, Vitest, React Testing Library
- **Containerization:** Docker, Docker Compose
- **Package Manager:** npm

---

## 📦 Development Dependencies

```json
{
  "dependencies": {
    "next": "14.2.19",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "@mui/material": "5.16.9",
    "@emotion/react": "11.13.5",
    "@emotion/styled": "11.13.5",
    "@prisma/client": "5.22.0",
    "bcrypt": "5.1.1",
    "jsonwebtoken": "9.0.2",
    "bem-cn-lite": "4.1.0"
  },
  "devDependencies": {
    "@types/node": "20.17.9",
    "@types/react": "18.3.12",
    "@types/bcrypt": "5.0.2",
    "@types/jsonwebtoken": "9.0.7",
    "typescript": "5.7.2",
    "prisma": "5.22.0",
    "@playwright/test": "1.49.1",
    "vitest": "1.6.0",
    "@testing-library/react": "14.3.1",
    "@testing-library/jest-dom": "6.6.3"
  }
}
```

---

## 🎯 Success Criteria

- ✅ Users can register and login
- ✅ Users can create, read, update, delete todos
- ✅ Each user sees only their own todos
- ✅ All Playwright tests pass
- ✅ All unit tests pass
- ✅ All component tests pass
- ✅ Database runs in Docker
- ✅ Application follows BDD/TDD principles
- ✅ Code follows feature-sliced design
- ✅ Components use BEM methodology
- ✅ No TypeScript `any` types or `as` casting
- ✅ No code duplication (DRY principle)

---

## 📝 Notes

- Start with in-memory data layer (JavaScript objects/arrays)
- Replace with Prisma in step 7
- Mock database layer in unit tests
- Mock HTTP requests in Playwright tests
- Consider JWT token exclusion strategy for tests
- Material UI to be used but styled with BEM-based CSS modules where needed

