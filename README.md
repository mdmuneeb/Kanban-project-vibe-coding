# Meridian

Meridian is a clean, in-memory Kanban project management web application built with Next.js, TypeScript, Tailwind CSS, and dnd-kit.

## Project Plan and Success Criteria

### Phase 1: Planning and Scaffolding
- [x] Define architecture, design system, and phased checklist in this README.
- [x] Scaffold Next.js App Router project with TypeScript and Tailwind CSS in `frontend/`.
- [x] Install core UI, drag-and-drop, unit testing, and Playwright dependencies.

### Phase 2: Core State and Unit Testing
- [x] Model a single board with 5 fixed, renamable columns and cards (title, details, responsible person).
- [x] Seed realistic initial dummy data with no persistence and no authentication.
- [x] Write and pass unit tests for board state transitions and UI components.

### Phase 3: UI and Theme Implementation
- [x] Build a vibrant 3-color high-contrast palette (Indigo, Coral, Teal) with Day and Night modes.
- [x] Implement column renaming, card creation, card deletion, and smooth drag-and-drop between columns.
- [x] Ensure zero extra features (no search, no archive, no login) and zero emojis.

### Phase 4: Integration Testing and Verification
- [x] Write and pass Playwright end-to-end tests covering dummy data, theme toggle, column rename, add/delete card, and drag-and-drop.
- [x] Run production build (`npm run build`) with zero errors.
- [x] Fix any defects discovered during testing and confirm live server availability.

## Tech Stack
- Framework: Next.js (App Router, TypeScript)
- Styling: Tailwind CSS
- Drag and Drop: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- Icons: `lucide-react`
- Unit Testing: Vitest, React Testing Library
- Integration Testing: Playwright

## Execution

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:3000` in your browser.

### Testing

```powershell
cd frontend
npm.cmd test
npm.cmd run test:e2e
```
