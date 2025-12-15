# 🧑‍💻 Frontend Engineer Task — TODO List

### 🎯 Objective

To build a simple TODO-list application using React.

⏱ **Time Limit:** 8 hours maximum — submit your code and documentation at the 8-hour mark, even if incomplete.
📦 **Submission:** Code must be hosted on GitHub, GitLab, or a similar platform.
We should be able to build and run your project on **Mac/Linux** with:

* Node.js v20+
* npm
* Docker installed

---

## 🛠 1. Technology

* **Project Initialization:** Use Vite or other bundler (TypeScript template recommended)
* **Language:** TypeScript is required for all components and logic
* **UI/UX:** Focus on functionality and clean code
  UI libraries (Material UI, Ant Design) or utility-first CSS (Tailwind CSS) are acceptable but not required

---

## ✅ 2. Must-Have Features (Required)

The application must support:

1️⃣ Display a list of TODO items
 → Each item must have a unique ID, title, and description

2️⃣ Add items to the list

3️⃣ Delete items from the list

4️⃣ Edit items

5️⃣ Support latest Chrome (Mac/Linux/Windows)

---

### 💾 Data Persistence

* Create a simple **Node.js/Express backend** to serve a REST API for the CRUD operations
  *or* utilize **Next.js** with server and client components
* Containerize your database
  — SQLite file, or a PostgreSQL/MongoDB container
  using a **docker-compose.yml** file for simple setup
  — Cloud-hosted DB also allowed
* Use a modern data-fetching/caching library like **React Query**, **SWR**,
  or **React’s use hook** in case of Next.js server components

---

## ⭐ 3. Extra Features (Bonus Points)

Implement any of these if time remains within the 8-hour limit:

| Feature          | Description                                                                         |
| ---------------- | ----------------------------------------------------------------------------------- |
| Ordering         | Drag and Drop to change item order                                                  |
| Filtering/Search | Filter by status (Complete/Incomplete) or search by title                           |
| Multi-User       | Basic login/logout where each user sees only their own TODO items (if backend used) |

---

## 📑 4. Submission Requirements

Your repository must include:

1. **Source Code**
2. **Setup instructions**, including:

   * Commands to install dependencies
   * How to run the dev server
   * How to run Docker / docker-compose if applicable
