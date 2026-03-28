# Study Planner

A full-stack study planner with:

- React + Vite frontend
- Express + MySQL backend
- MySQL-backed tasks, notes, sessions, and settings
- Separate `frontend` and `backend` folders

The app now saves data to MySQL through the backend API. It no longer depends on `localStorage` for the main app data.

## Project Structure

```text
Task Management/
  backend/
    src/
      db.js
      schema.js
      server.js
    .env
    .env.example
    package.json
  frontend/
    src/
    package.json
    vite.config.js
  README.md
```

## Requirements

- Node.js installed
- MySQL server running locally
- MySQL Workbench or any MySQL client

## Database Setup

If you already created the `study_planner` database, the backend can create the tables automatically on startup.

If you want to create everything manually in MySQL Workbench, run this:

```sql
CREATE DATABASE IF NOT EXISTS study_planner
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE study_planner;

CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  subject VARCHAR(120) NOT NULL DEFAULT 'General',
  deadline DATE NOT NULL,
  estimated_duration INT NOT NULL DEFAULT 25,
  actual_duration INT NOT NULL DEFAULT 0,
  priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  status ENUM('pending', 'in-progress', 'completed') NOT NULL DEFAULT 'pending',
  tags JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notes (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content LONGTEXT NOT NULL,
  linked_task_id VARCHAR(50) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_notes_task
    FOREIGN KEY (linked_task_id) REFERENCES tasks(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(50) PRIMARY KEY,
  task_id VARCHAR(50) NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NULL,
  duration INT NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_task
    FOREIGN KEY (task_id) REFERENCES tasks(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS settings (
  id INT PRIMARY KEY,
  dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
  focus_mode BOOLEAN NOT NULL DEFAULT FALSE,
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  default_study_duration INT NOT NULL DEFAULT 25,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO settings (
  id,
  dark_mode,
  focus_mode,
  notifications_enabled,
  default_study_duration
) VALUES (1, FALSE, FALSE, TRUE, 25)
ON DUPLICATE KEY UPDATE id = id;
```

## Backend Environment File

Create or update `backend/.env` using this format:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=study_planner
PORT=5000
```

## Install Dependencies

If you open this project on a fresh machine:

### Frontend

```powershell
cd "c:\Vscode\Task Management\frontend"
npm install
```

### Backend

```powershell
cd "c:\Vscode\Task Management\backend"
npm install
```

## Run The Project

Start the backend first:

```powershell
cd "c:\Vscode\Task Management\backend"
npm.cmd run dev
```

Then start the frontend:

```powershell
cd "c:\Vscode\Task Management\frontend"
npm.cmd run dev
```

Open:

```text
http://localhost:5173
```

## Build Commands

### Frontend build

```powershell
cd "c:\Vscode\Task Management\frontend"
npm.cmd run build
```

### Backend start

```powershell
cd "c:\Vscode\Task Management\backend"
npm.cmd run start
```

## What The Backend Does

- Connects to MySQL using `backend/.env`
- Creates the database if it does not exist
- Creates missing tables automatically
- Serves API routes from `backend/src/server.js`

Main routes:

- `GET /api/health`
- `GET /api/bootstrap`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/notes`
- `POST /api/notes`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`
- `GET /api/sessions`
- `POST /api/sessions`
- `GET /api/settings`
- `PUT /api/settings`
- `POST /api/import`
- `DELETE /api/data`

## Frontend Notes

- Frontend API calls are handled in `frontend/src/lib/api.js`
- Shared app state is handled in `frontend/src/hooks/usePlanner.js`
- The app root is wrapped with the provider in `frontend/src/main.jsx`

## Real-Time Note

The app is now database-backed and persists changes immediately through the backend API.

If you want true live multi-user realtime later, the next upgrade would be:

- Socket.IO or WebSockets on the backend
- live frontend subscriptions to task, note, and session updates

## Verified

- Backend started successfully
- MySQL connection worked
- `GET /api/health` returned `200`
- `GET /api/bootstrap` returned the expected initial app state
- Frontend build passed
