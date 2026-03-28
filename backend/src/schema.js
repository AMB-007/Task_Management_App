import { execute } from './db.js';

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS tasks (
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
  )`,
  `CREATE TABLE IF NOT EXISTS notes (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content LONGTEXT NOT NULL,
    linked_task_id VARCHAR(50) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_notes_task
      FOREIGN KEY (linked_task_id) REFERENCES tasks(id)
      ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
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
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    id INT PRIMARY KEY,
    dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
    focus_mode BOOLEAN NOT NULL DEFAULT FALSE,
    notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    default_study_duration INT NOT NULL DEFAULT 25,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `INSERT INTO settings (
    id,
    dark_mode,
    focus_mode,
    notifications_enabled,
    default_study_duration
  ) VALUES (1, FALSE, FALSE, TRUE, 25)
  ON DUPLICATE KEY UPDATE id = id`,
];

export async function ensureSchema() {
  for (const statement of schemaStatements) {
    await execute(statement);
  }
}
