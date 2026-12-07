# Project Board

A polished, beginner-friendly Kanban board built with Next.js, React, TypeScript, and browser local storage. It needs no API key or backend.

## Features

- Add, edit, and delete tasks
- Drag tasks between columns
- Search tasks
- Filter by priority
- Save tasks in `localStorage`
- Responsive layout for desktop and mobile

## Run locally

### 1. Install Node.js

Install the LTS version from https://nodejs.org.

### 2. Download the project

```bash
git clone https://github.com/ozoezer/project-board.git
cd project-board
```

### 3. Install and start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Beginner concepts

- **Components** are reusable UI functions.
- **State** with `useState` keeps values displayed and updated.
- **Effects** with `useEffect` synchronize tasks with browser storage.
- **Props** pass information into components.
- **Events** handle clicks, typing, submissions, and drag-and-drop.
- **TypeScript types** describe what task objects contain.
