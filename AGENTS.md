Basic instructions

1) Task itself described in [Task.md](./TASK.md)
2) Use Next.js as a framework and use TypeScript template
3) Use postgres database, and prisma library for queries and migrations
4) Split database access to separate application layer instead of using raw prisma queries directly into server component code
5) Strictly NO copy-paste! Similar code should be united into utils
6) Strictly NO "any" types and "as" casting. Use if structures, typeguards, and similar to narrow types correctly
7) use BDD and TDD concept: let's start with framework boilerplate, then write behaviour specs, then write tests for that specs, then step by step fix those tests implementing the functionality
8) Start with users functionality from scratch -- create User entity in database, use JWT tokens for auth process
10) ALWAYS prefer types over interfaces in TypeScript
11) Keep unit and component tests near files they are testing
12) Use BEM for components. 1 component === 1 block
13) Use feature-sliced design for architecture and file structure

Testing concept
What we must have before developing:
1) Playwright tests based on (all HTTP requests data should be mocked)
2) Unit tests for handlers (all database requests should be mocked)
3) Component tests

Use Page Objects for playwright tests
Beware jwt mocks! Think in advance how to exclude auth middleware in tests, to avoid comprehensive mocks

Database
- Start with javascript objects/arrays as database, but implement separate data layer in application (which we will mock in unit tests)
- We use postgres for db and prisma for orm and migrations
- database should be located in separate docker image locally, assuming cloud-hosted db in production (we won't implement production here, though)

Design and CSS
- Let's use Material UI as framework
- Prefer CSS over SCSS, if possible. If we have to use SCSS, avoid any comprehensive SCSS features like functions, loops, only nesting is allowed
- Simple selectors. Use BEM concepts for component. One component equals one BEM block. Use bem-cb-lite for BEM class generating

PLAN
1) Develop ROADMAP.md, where you prepare project functionality description, file structure, handlers and components specifications, database entities details and relationships
2) Write BDD Behaviour specs
3) Write project skeleton -- empty components and handlers to use in tests, database layer which utilizes plain javascript objects/arrays
4) Write Playwrite BDD tests, skip writing PageObjects yet
5) Develop to-do list of functionality, and develop features step by step, add Page Objects and check if playwrite tests become green. Be extremely aware of testability of all components, to avoid comprehensive
6) Write component and unit tests
7) Develop normal database layer
8) Dockerize database
9) Add playwrite screenshot tests

STOP AFTER EACH STEP OF THE PLAN SO I CAN REVIEW AND COMMIT CHANGES
